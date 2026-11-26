/**
 * Constructor de Contexto Territorial y Ground Truth — ANDES CLIMA (Entrega 2)
 *
 * Consolida las 29 localidades únicas desde Supabase + módulo Sequías (ERA5),
 * consulta pronósticos de hasta 14 días en Open-Meteo, evalúa criticidad
 * exclusivamente mediante ClimateRiskService / ClimateRiskEngine y ventanas
 * ERA5 (30/60/90 días), verifica aprobación técnica e institucional de
 * recomendaciones y puebla el contrato determinístico `ContenidoBoletinV2`.
 *
 * Restricciones:
 * - No modifica ClimateRiskEngine ni reglas de criticidad.
 * - No activa Gemini (solo construye GroundTruthContext determinístico).
 * - No inventa datos ni usa valores de demostración ante vacíos.
 */

import { getSupabaseAdminClient } from '../../lib/supabase';
import { OpenMeteoClient, type OpenMeteoResult, type PronosticoNormalizadoDia } from '../open-meteo.service';
import { ClimateRiskService } from '../climate-risk.service';
import type { ClimateRiskOutput, FenomenoClimatico, PronosticoInput } from '../climate-risk-engine';
import { getDroughtEvaluations, type DroughtEvaluationsPayload } from '../../api/v1/drought';
import type { LocationDTO } from '../../../lib/api/types';
import { getDroughtLocationDTOs } from '../../../lib/monitoring-utils';
import { FEN_LOCALITY_RISK } from '../../../data/fen-risk-policy';
import {
  MATRIX_RECOMMENDATIONS_V5,
  resolveTerritoryKey,
  type MatrixRecommendationV5,
} from '../../../lib/recommendations-v5';
import {
  SourceIngestionService,
  type CuratedEnfenComunicado,
  type StoredPublicationRecord,
} from './source-ingestion.service';
import type {
  BoletinAgendaItemV2,
  BoletinEnfenBloqueV2,
  BoletinEstacionMapaV2,
  BoletinFilaTerritorialV2,
  BoletinKpiV2,
  BoletinMacroRegionV2,
  BoletinNoticiaV2,
  ComparativoPrecipitacionMacrozonaV2,
  ContenidoBoletinV2,
  EvolucionSequiaItemV2,
  HallazgoQuincenaPortadaV2,
  IndicadorClimaPeriodoV2,
  LocalidadEvaluadaTrace,
  PerspectivaMacrozonaV2,
  PhenomenonName,
  RankingTerritorialItemV2,
  VentanaAtencionV2,
} from '../../../lib/boletin-contract-v2';
import {
  MACROZONAS_EDITORIALES_CONFIG,
  resolveMacrozonaEditorial,
  type MacrozonaEditorialId,
} from '../../../lib/macrozone-editorial-config';
import {
  getQuincenaActual,
  type ContenidoBoletin,
  type FechaCorte,
  type HallazgoClave,
  type HorizonteMeteorologico,
  type NoticiaRelevante,
  type PeriodoEditorial,
  type PrioridadAgenda,
  type RadarLocalidad,
} from '../../../lib/boletines-store';
import type { Macroregion, RiskLevel } from '../../../lib/climate-data';

async function fetchNewsArticleEnrichment(
  url: string,
  timeoutMs = 2800
): Promise<{ imagen?: string; extracto?: string }> {
  if (!url || !/^https?:\/\//i.test(url) || url.includes('#aviso-')) return {};
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ANDES-CLIMA/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return {};
    const html = (await res.text()).slice(0, 90000);
    const ogMatch =
      /<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]+content=["']([^"']+)["']/i.exec(html) ||
      /<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)["']/i.exec(html);
    const rawImg = ogMatch?.[1]?.trim();
    let imagen: string | undefined;
    if (rawImg && !/google\.com|gstatic\.com|favicon|logo/i.test(rawImg)) {
      imagen = new URL(rawImg, res.url || url).toString();
    }

    const descMatch =
      /<meta[^>]+(?:property|name)=["'](?:og:description|description)["'][^>]+content=["']([^"']+)["']/i.exec(html) ||
      /<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:description|description)["']/i.exec(html);
    const metaDesc = descMatch?.[1]?.replace(/\s+/g, ' ').trim();

    const pMatches = Array.from(html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi))
      .map((m) => (m[1] || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim())
      .filter((txt) => txt.length >= 70 && !/cookie|suscr[ií]bete|derechos reservados|javascript/i.test(txt));

    const bodySnippet = pMatches.slice(0, 2).join(' ');
    const extracto =
      bodySnippet.length >= 100
        ? bodySnippet.slice(0, 420)
        : metaDesc && metaDesc.length >= 60
          ? metaDesc.slice(0, 320)
          : undefined;

    return {
      ...(imagen ? { imagen } : {}),
      ...(extracto ? { extracto } : {}),
    };
  } catch {
    return {};
  }
}

export interface BuildContextInput {
  periodo?: string;
  desde?: string; // YYYY-MM-DD
  hasta?: string; // YYYY-MM-DD
  tipo?: 'Quincenal' | 'Extraordinario';
  fechaReferencia?: Date;
  diasPronostico?: number; // hasta 14
  maxSeleccionadasPublicacion?: number;
}

export interface ContextBuilderDeps {
  fetchApiLocations?: () => Promise<LocationDTO[]>;
  fetchForecast?: (
    localidadId: string,
    lat: number,
    longitud: number,
    dias: number
  ) => Promise<OpenMeteoResult | null>;
  evaluateRisk?: (
    localidadId: string,
    fenomeno: FenomenoClimatico,
    pronostico: PronosticoInput
  ) => Promise<ClimateRiskOutput>;
  fetchDroughtEvaluations?: () => Promise<DroughtEvaluationsPayload>;
  /**
   * Registro explícito de IDs de recomendaciones con aprobación técnica e
   * institucional verificada (ej. desde acta/BD de gobernanza). Si se provee,
   * solo se publican recomendaciones cuyo ID figure en este conjunto.
   */
  verifiedApprovalIds?: Set<string>;
  fetchApprovedPublications?: () => Promise<StoredPublicationRecord[]>;
}

export interface GroundTruthContext {
  periodo: string;
  periodoEditorial: PeriodoEditorial;
  horizonteMeteorologico: HorizonteMeteorologico;
  fechaCorteDatos: FechaCorte;
  fechaGeneracion: string;
  localidadesEvaluadas: number;
  radarTerritorial: RadarLocalidad[];
  noticiasRelevantes: NoticiaRelevante[];
  hallazgosClave: HallazgoClave[];
  implicanciasAgenda: PrioridadAgenda[];
  contenidoBaseCompleto: ContenidoBoletin;
  v2: ContenidoBoletinV2;
  advertenciaTemporal?: string;
}

function normalizePhenomenon(raw?: string | null): PhenomenonName | null {
  if (!raw) return null;
  const low = raw.toLowerCase();
  if (low.includes('helada')) return 'Heladas';
  if (low.includes('lluvia')) return 'Lluvias';
  if (low.includes('sequ')) return 'Sequías';
  return null;
}

function toFenomenoEngine(fen: PhenomenonName): FenomenoClimatico | null {
  if (fen === 'Heladas') return 'Heladas';
  if (fen === 'Lluvias') return 'Lluvias';
  return null;
}

function mapDroughtCodeToRiskLevel(code?: string): RiskLevel {
  switch (code) {
    case 'CRITICAMENTE_ESCASA':
      return 'Muy alto';
    case 'ESCASA':
      return 'Alto';
    case 'LIGERAMENTE_BAJA':
      return 'Moderado';
    case 'NORMAL':
      return 'Bajo';
    case 'ABUNDANTE':
    case 'EXCESIVA':
      return 'Muy bajo';
    case 'DATOS_INSUFICIENTES':
      return 'Datos insuficientes';
    default:
      return 'Sin datos';
  }
}

function riskPriorityScore(nivel: string): number {
  switch (nivel) {
    case 'Muy alto':
      return 5;
    case 'Alto':
      return 4;
    case 'Moderado':
    case 'Medio':
      return 3;
    case 'Bajo':
      return 2;
    case 'Muy bajo':
      return 1;
    default:
      return 0;
  }
}

function resolveMacroregion(loc: LocationDTO): Macroregion {
  const z = (loc.zona || '').toLowerCase();
  if (z.includes('selva') || z.includes('oriente')) return 'Selva';
  if (z.includes('costa')) return 'Costa';
  return 'Altoandino';
}

function resolveMacroZoneGroup(loc: LocationDTO): 'Sierra Norte' | 'Sierra Centro' | 'Sierra Sur y Selva' {
  const d = (loc.departamento || '').toLowerCase();
  if (d.includes('cajamarca') || d.includes('amazonas') || d.includes('piura') || d.includes('lambayeque')) {
    return 'Sierra Norte';
  }
  if (d.includes('junin') || d.includes('junín') || d.includes('huanuco') || d.includes('huánuco') || d.includes('huancavelica') || d.includes('pasco')) {
    return 'Sierra Centro';
  }
  return 'Sierra Sur y Selva';
}

/**
 * Verificación explícita de aprobación técnica e institucional.
 * No asume que los atributos locales de MATRIX_RECOMMENDATIONS_V5
 * (`aprobadoProduccion`, `estadoPiloto`, `estadoValidacion`) representan
 * por sí solos una aprobación institucional real: exige una fuente
 * institucional verificable (`verifiedApprovalIds`). Si no existe fuente
 * conectada, mantiene todas las recomendaciones como pendientes.
 */
export function verifyRecommendationApproval(
  rec: MatrixRecommendationV5 | null,
  verifiedApprovalIds?: Set<string>
): { approved: boolean; reason: string } {
  if (!rec) {
    return { approved: false, reason: 'Sin recomendación en matriz' };
  }
  if (!verifiedApprovalIds) {
    return {
      approved: false,
      reason: 'Sin fuente institucional verificable de aprobación conectada',
    };
  }
  const inRegistry = verifiedApprovalIds.has(rec.id);
  const matrixFlagsOk =
    rec.aprobadoProduccion === true &&
    rec.estadoPiloto === 'Validado Piloto V5' &&
    Boolean(rec.estadoValidacion && rec.estadoValidacion.trim().length > 0);

  return {
    approved: inRegistry && matrixFlagsOk,
    reason:
      inRegistry && matrixFlagsOk
        ? 'Verificada en registro institucional y matriz V5'
        : 'No figura en registro institucional de aprobación verificado',
  };
}

function findMatchingMatrixRecommendation(
  fenomeno: PhenomenonName,
  nivelRiesgo: string,
  loc: LocationDTO
): MatrixRecommendationV5 | null {
  const nivelNorm: MatrixRecommendationV5['nivel'] =
    nivelRiesgo === 'Muy alto'
      ? 'Muy alto'
      : nivelRiesgo === 'Alto'
        ? 'Alto'
        : nivelRiesgo === 'Moderado' || nivelRiesgo === 'Medio'
          ? 'Moderado'
          : 'Bajo / Muy bajo';

  const territory = resolveTerritoryKey({
    id: loc.id,
    departamento: loc.departamento,
    zona: loc.zona ?? null,
    altitud: loc.altitud ?? null,
  });

  const candidates = MATRIX_RECOMMENDATIONS_V5.filter(
    (r) => r.fenomeno === fenomeno && r.nivel === nivelNorm
  );
  if (candidates.length === 0) return null;

  const byTerritory = candidates.find((r) => {
    const t = r.territoriosCompatibles.toLowerCase();
    if (territory === 'altiplano') return t.includes('altiplano') || t.includes('puno') || t.includes('altoandina');
    if (territory === 'selva') return t.includes('selva');
    return t.includes('sierra') || t.includes('valle') || t.includes('todos');
  });

  return byTerritory || candidates[0] || null;
}

async function defaultFetchApiLocations(): Promise<LocationDTO[]> {
  const supabase = getSupabaseAdminClient();
  const { data: rows, error } = await supabase
    .from('localidades')
    .select('id, nombre, departamento, provincia, distrito, latitud, longitud, altitud_msnm, altitud_estado, zona, oficina, fenomeno_principal, fenomeno_secundario')
    .eq('activo', true)
    .order('departamento', { ascending: true })
    .order('nombre', { ascending: true });

  if (error) {
    throw new Error(`Error consultando localidades en Supabase: ${error.message}`);
  }

  return (rows || []).map((loc: any) => ({
    id: loc.id,
    nombre: loc.nombre,
    slug: loc.id,
    departamento: loc.departamento,
    provincia: loc.provincia,
    distrito: loc.distrito,
    latitud: Number(loc.latitud),
    longitud: Number(loc.longitud),
    altitud: loc.altitud_msnm,
    altitud_estado: loc.altitud_estado || 'Pendiente de validación',
    zona: loc.zona,
    oficina: loc.oficina,
    fenomeno_principal: loc.fenomeno_principal,
    fenomeno_secundario: loc.fenomeno_secundario,
  }));
}

export interface ConsolidatedLocation {
  dto: LocationDTO;
  fenomenosAsignados: PhenomenonName[];
  fromApi: boolean;
  fromDrought: boolean;
}

export class ContextBuilderService {
  /**
   * Determina automáticamente el período editorial quincenal si no se provee.
   */
  static getPeriodoEditorialAutomatico(
    refDate = new Date(),
    tipo: 'Quincenal' | 'Extraordinario' = 'Quincenal'
  ): PeriodoEditorial {
    const q = getQuincenaActual(refDate);
    return {
      desde: q.desde,
      hasta: q.hasta,
      etiqueta: q.etiqueta,
      tipo,
    };
  }

  /**
   * Calcula el horizonte del pronóstico meteorológico numérico (hasta 14 días desde fecha de corte).
   */
  static getHorizonteMeteorologico(fechaCorte = new Date(), diasPronostico = 14): HorizonteMeteorologico {
    const safeDays = Math.max(1, Math.min(14, Math.trunc(diasPronostico)));
    const pad = (n: number) => String(n).padStart(2, '0');
    const desde = `${fechaCorte.getFullYear()}-${pad(fechaCorte.getMonth() + 1)}-${pad(fechaCorte.getDate())}`;

    const fechaFin = new Date(fechaCorte.getTime() + safeDays * 24 * 60 * 60 * 1000);
    const hasta = `${fechaFin.getFullYear()}-${pad(fechaFin.getMonth() + 1)}-${pad(fechaFin.getDate())}`;

    const meses = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
    ];
    const etiquetaDesde = `${fechaCorte.getDate()} de ${meses[fechaCorte.getMonth()]}`;
    const etiquetaHasta = `${fechaFin.getDate()} de ${meses[fechaFin.getMonth()]}`;

    return {
      desde,
      hasta,
      diasValidos: safeDays,
      advertenciaCoherencia: `El pronóstico numérico Open-Meteo cubre del ${etiquetaDesde} al ${etiquetaHasta} (${safeDays} días). Las fechas previas del período editorial corresponden a observaciones o archivo ERA5.`,
    };
  }

  /**
   * Consolida localidades de API (Heladas/Lluvias) + Sequías (ERA5) sin duplicados,
   * conservando todos los fenómenos asignados a cada oficina/localidad.
   */
  static consolidateLocations(
    apiLocations: LocationDTO[],
    droughtLocations: LocationDTO[]
  ): ConsolidatedLocation[] {
    const map = new Map<string, ConsolidatedLocation>();

    const addFen = (list: PhenomenonName[], f: PhenomenonName | null) => {
      if (f && !list.includes(f)) list.push(f);
    };

    for (const loc of apiLocations) {
      const fens: PhenomenonName[] = [];
      addFen(fens, normalizePhenomenon(loc.fenomeno_principal));
      addFen(fens, normalizePhenomenon(loc.fenomeno_secundario));
      if (fens.length === 0) fens.push('Heladas');

      map.set(loc.id, {
        dto: loc,
        fenomenosAsignados: fens,
        fromApi: true,
        fromDrought: false,
      });
    }

    for (const dLoc of droughtLocations) {
      const existing = map.get(dLoc.id);
      if (existing) {
        addFen(existing.fenomenosAsignados, 'Sequías');
        existing.fromDrought = true;
      } else {
        map.set(dLoc.id, {
          dto: dLoc,
          fenomenosAsignados: ['Sequías'],
          fromApi: false,
          fromDrought: true,
        });
      }
    }

    return Array.from(map.values());
  }

  /**
   * Construye el contexto factual objetivo y ContenidoBoletinV2 con datos reales.
   * Mantiene Gemini desactivado.
   */
  static async buildContext(
    inputOrPeriodo: string | BuildContextInput,
    deps: ContextBuilderDeps = {}
  ): Promise<GroundTruthContext> {
    const input: BuildContextInput =
      typeof inputOrPeriodo === 'string' ? { periodo: inputOrPeriodo } : inputOrPeriodo;

    const hoy = input.fechaReferencia || new Date();
    const diasPronostico = Math.max(1, Math.min(14, input.diasPronostico ?? 14));
    const maxSeleccionadas = input.maxSeleccionadasPublicacion ?? 12;
    const pad = (n: number) => String(n).padStart(2, '0');

    // 1. Resolver Período Editorial
    let periodoEditorial: PeriodoEditorial;
    if (input.desde && input.hasta) {
      const meses = [
        'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
        'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
      ];
      const parse = (s: string) => {
        const [y, m, d] = s.split('-');
        return `${parseInt(d || '1', 10)} de ${meses[parseInt(m || '1', 10) - 1]} ${y}`;
      };
      periodoEditorial = {
        desde: input.desde,
        hasta: input.hasta,
        etiqueta: `${parse(input.desde)} – ${parse(input.hasta)}`,
        tipo: input.tipo || (input.periodo?.includes('Extraordinario') ? 'Extraordinario' : 'Quincenal'),
      };
    } else {
      periodoEditorial = this.getPeriodoEditorialAutomatico(hoy, input.tipo || 'Quincenal');
    }

    // 2. Validación de coherencia temporal
    const fechaInicioEditorial = new Date(periodoEditorial.desde);
    const fechaFinEditorial = new Date(periodoEditorial.hasta);
    const diasDiferenciaFuturo = (fechaInicioEditorial.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24);
    const diasDiferenciaPasado = (hoy.getTime() - fechaFinEditorial.getTime()) / (1000 * 60 * 60 * 24);

    let advertenciaTemporal: string | undefined;
    if (diasDiferenciaPasado > 60) {
      throw new Error(
        `INFORMACION_HISTORICA_NO_DISPONIBLE: No existen registros observados de estaciones para el período ${periodoEditorial.etiqueta}.`
      );
    }
    if (diasDiferenciaFuturo > 14) {
      advertenciaTemporal = `PERIODO_FUERA_DE_HORIZONTE: El período solicitado (${periodoEditorial.etiqueta}) inicia a más de 14 días de la fecha de corte.`;
    }

    // 3. Horizonte Meteorológico (hasta 14 días) y Fecha de Corte
    const horizonteMeteorologico = this.getHorizonteMeteorologico(hoy, diasPronostico);
    const fechaCorteDatos: FechaCorte = {
      timestamp: hoy.toISOString(),
      fechaLegible: `${pad(hoy.getDate())}/${pad(hoy.getMonth() + 1)}/${hoy.getFullYear()} ${pad(hoy.getHours())}:${pad(hoy.getMinutes())} UTC`,
      descripcion: 'Corte de Open-Meteo (14d), ERA5 Sequías (30/60/90d), ClimateRiskEngine y avisos oficiales',
    };

    // 4. Obtener catálogo consolidado de 29 localidades únicas + datos ERA5 Sequías
    const fetchApiLocations = deps.fetchApiLocations ?? defaultFetchApiLocations;
    const fetchDroughtEvaluations = deps.fetchDroughtEvaluations ?? getDroughtEvaluations;
    const fetchForecast =
      deps.fetchForecast ??
      ((id: string, lat: number, lon: number, d: number) =>
        OpenMeteoClient.getForecast(id, lat, lon, false, d).catch(() => null));
    const evaluateRisk =
      deps.evaluateRisk ??
      ((id: string, fen: FenomenoClimatico, pron: PronosticoInput) =>
        ClimateRiskService.evaluateLocationRisk(id, fen, pron));

    const [apiLocations, droughtPayload] = await Promise.all([
      fetchApiLocations(),
      fetchDroughtEvaluations(),
    ]);

    const droughtDtos = getDroughtLocationDTOs(droughtPayload.data);
    const consolidated = this.consolidateLocations(apiLocations, droughtDtos);

    // 5. Consultar Open-Meteo 14 días en paralelo para todas las localidades únicas
    const forecastResults = await Promise.all(
      consolidated.map(async (item) => {
        const res = await fetchForecast(
          item.dto.id,
          item.dto.latitud,
          item.dto.longitud,
          diasPronostico
        );
        return { id: item.dto.id, forecast: res };
      })
    );
    const forecastById = new Map(forecastResults.map((r) => [r.id, r.forecast]));

    // 6. Evaluar criticidad por fenómeno (ClimateRiskService / ERA5) sin alterar reglas
    interface EvaluatedEntry {
      loc: ConsolidatedLocation;
      fenomeno: PhenomenonName;
      nivelRiesgo: RiskLevel;
      estadoDato: 'Disponible' | 'Sin datos' | 'No calibrado';
      indicadorFisico: string;
      fechaCritica: string;
      tmin14d: number | null;
      tmax14d: number | null;
      ppt14dMm: number | null;
      vientoMax14dKmh: number | null;
      anomaliaSequia30dPct: number | null;
      fuente: string;
    }

    const evaluatedEntries: EvaluatedEntry[] = [];
    const estacionesMapa: BoletinEstacionMapaV2[] = [];
    const tracesByLocId = new Map<string, LocalidadEvaluadaTrace>();

    for (const item of consolidated) {
      const loc = item.dto;
      const forecast = forecastById.get(loc.id) ?? null;
      const dias: PronosticoNormalizadoDia[] = forecast?.dias ?? [];

      const tmins = dias.map((d) => d.temperaturaMin).filter((v): v is number => v !== null);
      const tmaxs = dias.map((d) => d.temperaturaMax).filter((v): v is number => v !== null);
      const ppts = dias.map((d) => d.precipitacionSum).filter((v): v is number => v !== null);
      const winds = dias.map((d) => d.velocidadVientoMax).filter((v): v is number => v !== null);

      const tmin14d = tmins.length > 0 ? Number(Math.min(...tmins).toFixed(1)) : null;
      const tmax14d = tmaxs.length > 0 ? Number(Math.max(...tmaxs).toFixed(1)) : null;
      const ppt14dMm = ppts.length > 0 ? Number(ppts.reduce((a, b) => a + b, 0).toFixed(1)) : null;
      const vientoMax14dKmh = winds.length > 0 ? Number(Math.max(...winds).toFixed(1)) : null;

      const droughtLoc = droughtPayload.data[loc.id];
      const w30 = droughtLoc?.windows?.['30'];
      const w60 = droughtLoc?.windows?.['60'];
      const w90 = droughtLoc?.windows?.['90'];
      const anomaliaSequia30dPct = w30 ? w30.anomaliaPorcentual : null;

      estacionesMapa.push({
        localidadId: loc.id,
        nombre: loc.nombre,
        depto: loc.departamento,
        oficina: loc.oficina || `Oficina ${loc.nombre}`,
        lat: loc.latitud,
        lng: loc.longitud,
        tmin14d,
        tmax14d,
        ppt14dMm,
        vientoMax14dKmh,
        anomaliaSequia30dPct,
      });

      let bestEstadoDato: 'Disponible' | 'Sin datos' | 'No calibrado' = 'Sin datos';

      for (const fen of item.fenomenosAsignados) {
        if (fen === 'Sequías') {
          if (!w30) {
            evaluatedEntries.push({
              loc: item,
              fenomeno: 'Sequías',
              nivelRiesgo: 'Sin datos',
              estadoDato: 'Sin datos',
              indicadorFisico: 'Sin datos ERA5 disponibles',
              fechaCritica: droughtPayload.cutoffDate || 'N/D',
              tmin14d,
              tmax14d,
              ppt14dMm,
              vientoMax14dKmh,
              anomaliaSequia30dPct: null,
              fuente: droughtPayload.source,
            });
            continue;
          }

          const nivel = mapDroughtCodeToRiskLevel(w30.clasificacion?.codigo);
          const estadoDato: 'Disponible' | 'Sin datos' =
            nivel === 'Datos insuficientes' || nivel === 'Sin datos' ? 'Sin datos' : 'Disponible';
          if (estadoDato === 'Disponible') bestEstadoDato = 'Disponible';

          const summary30 = `30d: ${w30.acumuladoObservadoMm}mm (${w30.anomaliaPorcentual}%)`;
          const summary60 = w60 ? ` · 60d: ${w60.anomaliaPorcentual}%` : '';
          const summary90 = w90 ? ` · 90d: ${w90.anomaliaPorcentual}%` : '';

          evaluatedEntries.push({
            loc: item,
            fenomeno: 'Sequías',
            nivelRiesgo: nivel,
            estadoDato,
            indicadorFisico: `${summary30}${summary60}${summary90}`,
            fechaCritica: `Corte ERA5 ${w30.fechaCorte}`,
            tmin14d,
            tmax14d,
            ppt14dMm,
            vientoMax14dKmh,
            anomaliaSequia30dPct: w30.anomaliaPorcentual,
            fuente: droughtPayload.source,
          });
          continue;
        }

        // Heladas o Lluvias -> evaluar estrictamente con ClimateRiskService / ClimateRiskEngine
        const fenEngine = toFenomenoEngine(fen);
        if (!fenEngine || dias.length === 0) {
          evaluatedEntries.push({
            loc: item,
            fenomeno: fen,
            nivelRiesgo: 'Sin datos',
            estadoDato: 'Sin datos',
            indicadorFisico: 'Sin pronóstico Open-Meteo disponible',
            fechaCritica: 'N/D',
            tmin14d,
            tmax14d,
            ppt14dMm,
            vientoMax14dKmh,
            anomaliaSequia30dPct,
            fuente: 'Open-Meteo',
          });
          continue;
        }

        const pronosticoInput: PronosticoInput = {
          ...(dias[0]?.fecha ? { fecha: dias[0].fecha } : {}),
          fuente: 'Open-Meteo',
          valores: {
            temperature_2m_min: tmin14d,
            temperature_2m_max: tmax14d,
            precipitation_sum: ppt14dMm,
            wind_speed_10m_max: vientoMax14dKmh,
            temperaturaMin: tmin14d,
            precipitacionSum: ppt14dMm,
            Tmin: tmin14d,
            Precipitacion_acumulada: ppt14dMm,
          },
        };

        let riskOut: ClimateRiskOutput | null = null;
        try {
          riskOut = await evaluateRisk(loc.id, fenEngine, pronosticoInput);
        } catch {
          riskOut = null;
        }

        if (!riskOut) {
          evaluatedEntries.push({
            loc: item,
            fenomeno: fen,
            nivelRiesgo: 'Sin datos',
            estadoDato: 'Sin datos',
            indicadorFisico:
              fen === 'Heladas'
                ? `Tmin ${tmin14d !== null ? `${tmin14d} °C` : 'N/D'}`
                : `Ppt ${ppt14dMm !== null ? `${ppt14dMm} mm` : 'N/D'}`,
            fechaCritica: 'N/D',
            tmin14d,
            tmax14d,
            ppt14dMm,
            vientoMax14dKmh,
            anomaliaSequia30dPct,
            fuente: 'Open-Meteo',
          });
          continue;
        }

        const nivelRiesgo = (
          riskOut.codigoResultado === 'NO_CALIBRATED_RULE'
            ? 'No calibrado'
            : riskOut.nivelRiesgo
        ) as RiskLevel;
        const estadoDato: 'Disponible' | 'Sin datos' | 'No calibrado' =
          riskOut.codigoResultado === 'NO_CALIBRATED_RULE' ||
            nivelRiesgo === 'No calibrado' ||
            nivelRiesgo === 'Regla no calibrada'
            ? 'No calibrado'
            : riskOut.codigoResultado === 'DATOS_INSUFICIENTES' ||
              nivelRiesgo === 'Datos insuficientes' ||
              nivelRiesgo === 'Sin datos'
              ? 'Sin datos'
              : 'Disponible';

        if (estadoDato === 'Disponible') {
          bestEstadoDato = 'Disponible';
        } else if (estadoDato === 'No calibrado' && bestEstadoDato === 'Sin datos') {
          bestEstadoDato = 'No calibrado';
        }

        // Fecha crítica física en la ventana de 14 días
        let fechaCritica = 'Sin evento crítico';
        if (fen === 'Heladas' && tmins.length > 0) {
          const minDay = dias.reduce((best, cur) =>
            (cur.temperaturaMin ?? 999) < (best.temperaturaMin ?? 999) ? cur : best
          );
          fechaCritica = minDay.fecha;
        } else if (fen === 'Lluvias' && ppts.length > 0) {
          const maxDay = dias.reduce((best, cur) =>
            (cur.precipitacionSum ?? -1) > (best.precipitacionSum ?? -1) ? cur : best
          );
          fechaCritica = maxDay.fecha;
        }

        const indicadorFisico =
          fen === 'Heladas'
            ? `Tmin14d: ${tmin14d !== null ? `${tmin14d} °C` : 'N/D'}`
            : `Ppt14d: ${ppt14dMm !== null ? `${ppt14dMm} mm` : 'N/D'}`;

        evaluatedEntries.push({
          loc: item,
          fenomeno: fen,
          nivelRiesgo,
          estadoDato,
          indicadorFisico,
          fechaCritica,
          tmin14d,
          tmax14d,
          ppt14dMm,
          vientoMax14dKmh,
          anomaliaSequia30dPct,
          fuente: 'Open-Meteo / ClimateRiskEngine',
        });
      }

      tracesByLocId.set(loc.id, {
        localidadId: loc.id,
        nombre: loc.nombre,
        oficina: loc.oficina || `Oficina ${loc.nombre}`,
        fenomenosAsignados: [...item.fenomenosAsignados],
        estadoDato: bestEstadoDato,
        incluidaEnPublicacion: false,
      });
    }

    // 7. Seleccionar localidades prioritarias para publicación (diferenciando evaluadas vs publicadas)
    const sortedEntries = [...evaluatedEntries].sort(
      (a, b) => riskPriorityScore(b.nivelRiesgo) - riskPriorityScore(a.nivelRiesgo)
    );

    const selectedEntries: EvaluatedEntry[] = [];
    const selectedLocIds = new Set<string>();
    for (const entry of sortedEntries) {
      if (selectedEntries.length >= maxSeleccionadas) break;
      if (entry.estadoDato !== 'Disponible') continue;
      if (selectedLocIds.has(entry.loc.dto.id)) continue;
      selectedEntries.push(entry);
      selectedLocIds.add(entry.loc.dto.id);
      const trace = tracesByLocId.get(entry.loc.dto.id);
      if (trace) trace.incluidaEnPublicacion = true;
    }

    const localidadesEvaluadasTrace = Array.from(tracesByLocId.values());
    const trazabilidadPorFenomeno = {
      Heladas: {
        evaluadas: localidadesEvaluadasTrace.filter((t) => t.fenomenosAsignados.includes('Heladas')).length,
        publicadasIds: selectedEntries.filter((e) => e.fenomeno === 'Heladas').map((e) => e.loc.dto.id),
      },
      Lluvias: {
        evaluadas: localidadesEvaluadasTrace.filter((t) => t.fenomenosAsignados.includes('Lluvias')).length,
        publicadasIds: selectedEntries.filter((e) => e.fenomeno === 'Lluvias').map((e) => e.loc.dto.id),
      },
      Sequias: {
        evaluadas: localidadesEvaluadasTrace.filter((t) => t.fenomenosAsignados.includes('Sequías')).length,
        publicadasIds: selectedEntries.filter((e) => e.fenomeno === 'Sequías').map((e) => e.loc.dto.id),
      },
    };

    // 8. Construir filas territoriales de Página 4 con verificación explícita de aprobación institucional real
    const bloqueosFuentes: string[] = [];
    let resolvedApprovalIds = deps.verifiedApprovalIds;
    if (!resolvedApprovalIds) {
      try {
        const supabase = getSupabaseAdminClient();
        const { data: recRows, error: recErr } = await supabase
          .from('v_recomendaciones_vigentes_aprobadas')
          .select('recomendacion_id');

        if (recErr) {
          bloqueosFuentes.push(`recomendaciones_aprobaciones no disponible (${recErr.message})`);
        } else {
          resolvedApprovalIds = new Set(
            (recRows ?? [])
              .map((r: { recomendacion_id?: string }) => r.recomendacion_id)
              .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          );
        }
      } catch (err: any) {
        bloqueosFuentes.push(`recomendaciones_aprobaciones no accesible (${err?.message || 'sin conexión'})`);
      }
    }

    const filasTerritoriales: BoletinFilaTerritorialV2[] = selectedEntries.map((e) => {
      const loc = e.loc.dto;
      const fenPolicy = FEN_LOCALITY_RISK[loc.id];
      const exposicionFen = fenPolicy?.nivelRiesgo ?? 'No especificado';

      const recMatch = findMatchingMatrixRecommendation(e.fenomeno, e.nivelRiesgo, loc);
      const approval = verifyRecommendationApproval(recMatch, resolvedApprovalIds);

      return {
        localidadId: loc.id,
        nombre: loc.nombre,
        depto: loc.departamento,
        oficina: loc.oficina || `Oficina ${loc.nombre}`,
        fenomeno: e.fenomeno,
        nivelRiesgo: e.nivelRiesgo,
        exposicionFen,
        indicadorFisico: e.indicadorFisico,
        fechaCritica: e.fechaCritica,
        cultivoSistema: recMatch?.sistemaProductivo || 'Por especificar según cartera local',
        ...(recMatch?.actividad ? { etapaFenologica: recMatch.actividad } : {}),
        recomendacionId: approval.approved && recMatch ? recMatch.id : null,
        estadoAprobacionRecomendacion: approval.approved ? 'Aprobada' : 'Pendiente de aprobacion',
        recomendacionAprobada: approval.approved && recMatch ? recMatch.recomendacionADN : null,
        narrativaRecomendacion: null,
        pautaFenVisita: approval.approved && recMatch ? recMatch.verificacionADN : null,
      };
    });

    // 9. Publicaciones persistidas y aprobadas desde `fuentes_publicaciones` + bloque ENFEN
    let enfenCurado: CuratedEnfenComunicado | null = SourceIngestionService.getCuratedEnfenComunicado(hoy);
    let noticiasV2: BoletinNoticiaV2[] = [];
    let noticiasRelevantes: NoticiaRelevante[] = [];

    const esModoTestInyectado = Boolean(deps.fetchApiLocations) && !deps.fetchApprovedPublications;
    if (esModoTestInyectado) {
      const publicaciones = await SourceIngestionService.getTopPublications(
        { desde: periodoEditorial.desde, hasta: periodoEditorial.hasta },
        hoy
      );
      noticiasV2 = publicaciones.map((p) => ({
        id: p.id,
        categoria: p.categoria || 'Actualidad Climática',
        tipoFuente: p.tipoFuente || 'OFICIAL',
        fuente: p.fuente,
        titular: p.titular,
        fechaPublicacion: p.fechaPublicacion,
        vigenciaFuente: p.vigenciaFuente,
        proximaRevisionEditorial: p.proximaRevisionEditorial,
        estadoRevision: p.estadoRevision,
        resumen: p.resumen,
        relevanciaAgro: p.relevanciaAgro,
        enlaceOficial: p.enlaceOficial,
        ...(p.imagen ? { imagen: p.imagen } : {}),
      }));
      noticiasRelevantes = publicaciones.map((p) => ({
        id: p.id,
        titular: p.titular,
        fuente: p.fuente,
        fechaPublicacion: p.fechaPublicacion,
        periodoVigencia: p.periodoVigencia,
        fechaConsulta: p.fechaConsulta,
        estadoVigencia: p.estadoVigencia,
        fecha: p.fechaPublicacion,
        resumen: p.resumen,
        relevanciaAgro: p.relevanciaAgro,
        enlaceOficial: p.enlaceOficial,
      }));
    } else {
      let storedApprovedPubs: StoredPublicationRecord[] = [];
      try {
        const rawApproved = deps.fetchApprovedPublications
          ? await deps.fetchApprovedPublications()
          : await SourceIngestionService.getPublicationsForBulletin(8, undefined, hoy);
        storedApprovedPubs = SourceIngestionService.filterFreshPublicationsForBulletin(rawApproved, hoy);
      } catch (pubErr: any) {
        bloqueosFuentes.push(`fuentes_publicaciones no disponible (${pubErr?.message || 'sin conexión'})`);
        storedApprovedPubs = [];
      }

      const freshApprovedEnfen = storedApprovedPubs.find((p) => p.institucionId === 'enfen') ?? null;
      if (freshApprovedEnfen && (!enfenCurado || freshApprovedEnfen.fechaPublicacion >= enfenCurado.fechaPublicacion)) {
        const metaEnfen = (freshApprovedEnfen.rawMetadata || {}) as Record<string, unknown>;
        const estadoEnfen =
          typeof metaEnfen['estadoAlerta'] === 'string' && metaEnfen['estadoAlerta'].trim()
            ? metaEnfen['estadoAlerta'].trim()
            : 'Oficial vigente';
        enfenCurado = {
          comunicado: freshApprovedEnfen.titulo,
          estado: estadoEnfen,
          fechaPublicacion: freshApprovedEnfen.fechaPublicacion,
          vigenciaFuente: freshApprovedEnfen.vigenciaFuente,
          proximaRevisionEditorial: freshApprovedEnfen.proximaRevisionEditorial,
          estadoRevision: 'Vigente',
          resumen: freshApprovedEnfen.resumenEditorial || freshApprovedEnfen.resumenFuente,
          enlaceOficial: freshApprovedEnfen.enlaceOriginal,
        };
      }

      const enrichments = deps.fetchApiLocations
        ? storedApprovedPubs.map(() => ({} as { imagen?: string; extracto?: string }))
        : await Promise.all(
            storedApprovedPubs.map(async (p) => {
              const meta = (p.rawMetadata || {}) as Record<string, unknown>;
              const existingImg = typeof meta['imagenUrl'] === 'string' ? meta['imagenUrl'] : undefined;
              const fetched = await fetchNewsArticleEnrichment(p.enlaceOriginal);
              return {
                ...(existingImg ? { imagen: existingImg } : fetched.imagen ? { imagen: fetched.imagen } : {}),
                ...(fetched.extracto ? { extracto: fetched.extracto } : {}),
              };
            })
          );

      noticiasV2 = storedApprovedPubs.map((p, idx) => {
        const meta = (p.rawMetadata || {}) as Record<string, unknown>;
        const esPrensa =
          Boolean(meta['esFuenteEditorialEspecializada']) ||
          p.institucionId.startsWith('agroperu') ||
          p.institucionId === 'prensa_nacional';
        const enr = enrichments[idx] || {};
        const imgUrl = enr.imagen;
        const rawResumen = (p.resumenEditorial || p.resumenFuente || '').replace(/^Cobertura de [^:]+:\s*/i, '').trim();
        const needsBetterResumen =
          rawResumen.toLowerCase() === p.titulo.trim().toLowerCase() || rawResumen.length < 75;
        const resumenFinal =
          needsBetterResumen && enr.extracto
            ? enr.extracto
            : needsBetterResumen
              ? `${p.titulo}. Nota publicada por ${p.institucionNombre} para el seguimiento climático y agropecuario de las zonas monitoreadas.`
              : rawResumen;
        return {
          id: p.id,
          categoria: meta['esCoyunturaEconomica'] ? 'Economía y Productos' : p.tipoDocumento || 'Actualidad Climática',
          tipoFuente: esPrensa ? 'PRENSA' : 'OFICIAL',
          fuente: p.institucionNombre,
          titular: p.titulo,
          fechaPublicacion: p.fechaPublicacion,
          vigenciaFuente: p.vigenciaFuente,
          proximaRevisionEditorial: p.proximaRevisionEditorial,
          estadoRevision: p.estadoRevision === 'Requiere revision' ? 'Requiere revision' : 'Vigente',
          resumen: resumenFinal,
          relevanciaAgro:
            Array.isArray(p.relevanciaMotivos) &&
            p.relevanciaMotivos.length > 0 &&
            !/\(\+\d+\)|Documento rector|Estado temporal activo/i.test(p.relevanciaMotivos.join(' '))
              ? p.relevanciaMotivos.join(' · ')
              : 'Información de interés para el seguimiento preventivo en campo.',
          enlaceOficial: p.enlaceOriginal,
          ...(imgUrl ? { imagen: imgUrl } : {}),
        };
      });

      noticiasRelevantes = storedApprovedPubs.map((p) => ({
        id: p.id,
        titular: p.titulo,
        fuente: p.institucionNombre,
        fechaPublicacion: p.fechaPublicacion,
        periodoVigencia: p.vigenciaFuente ? `Vigente hasta ${p.vigenciaFuente}` : 'Sin vencimiento definido por fuente',
        fechaConsulta: p.fechaConsulta,
        estadoVigencia: p.estadoVigencia as NoticiaRelevante['estadoVigencia'],
        fecha: p.fechaPublicacion,
        resumen: p.resumenEditorial || p.resumenFuente,
        relevanciaAgro:
          Array.isArray(p.relevanciaMotivos) && p.relevanciaMotivos.length > 0
            ? p.relevanciaMotivos.join(' · ')
            : 'Publicación aprobada con trazabilidad documental.',
        enlaceOficial: p.enlaceOriginal,
      }));
    }

    const bloqueEnfen: BoletinEnfenBloqueV2 | null = enfenCurado
      ? {
        comunicado: enfenCurado.comunicado,
        estado: enfenCurado.estado,
        fechaPublicacion: enfenCurado.fechaPublicacion,
        vigenciaFuente: enfenCurado.vigenciaFuente,
        proximaRevisionEditorial: enfenCurado.proximaRevisionEditorial,
        estadoRevision: enfenCurado.estadoRevision,
        resumen: enfenCurado.resumen,
        enlaceOficial: enfenCurado.enlaceOficial,
      }
      : null;

    // 10. KPIs cuantitativos reales desde Open-Meteo + ENFEN + ERA5
    const allTmins = estacionesMapa.filter((s) => s.tmin14d !== null);
    const allPpts = estacionesMapa.filter((s) => s.ppt14dMm !== null);
    const allWinds = estacionesMapa.filter((s) => s.vientoMax14dKmh !== null && s.vientoMax14dKmh !== undefined);

    const minStation =
      allTmins.length > 0
        ? allTmins.reduce((a, b) => ((a.tmin14d ?? 999) < (b.tmin14d ?? 999) ? a : b))
        : null;
    const minPpt = allPpts.length > 0 ? Math.min(...allPpts.map((s) => s.ppt14dMm!)) : null;
    const maxPpt = allPpts.length > 0 ? Math.max(...allPpts.map((s) => s.ppt14dMm!)) : null;
    const maxWindStation =
      allWinds.length > 0
        ? allWinds.reduce((a, b) => ((a.vientoMax14dKmh ?? -1) > (b.vientoMax14dKmh ?? -1) ? a : b))
        : null;

    const kpis: BoletinKpiV2[] = [
      {
        id: 'tsm',
        etiqueta: 'Estado ENFEN',
        valor: enfenCurado ? enfenCurado.estado : 'Sin datos',
        localidad: 'Pacífico Costero',
        fuente: enfenCurado ? enfenCurado.comunicado : 'Sin comunicado vigente',
        horizonte: enfenCurado ? `Pub. ${enfenCurado.fechaPublicacion}` : 'N/D',
        estadoTono: 'neutro',
      },
      {
        id: 'lluvia',
        etiqueta: `Lluvia ${diasPronostico} días`,
        valor: minPpt !== null && maxPpt !== null ? `${minPpt} – ${maxPpt} mm` : 'Sin datos',
        localidad: `${allPpts.length} estaciones con dato`,
        fuente: 'Open-Meteo',
        horizonte: `${horizonteMeteorologico.desde} a ${horizonteMeteorologico.hasta}`,
        estadoTono: maxPpt !== null && maxPpt >= 60 ? 'alerta' : 'normal',
      },
      {
        id: 'tmin',
        etiqueta: 'T. Mínima Extrema',
        valor: minStation ? `${minStation.tmin14d} °C` : 'Sin datos',
        localidad: minStation ? `${minStation.nombre} (${minStation.depto || ''})` : 'Sin estaciones con dato',
        fuente: 'Open-Meteo',
        horizonte: `Horizonte ${diasPronostico}d`,
        estadoTono: minStation && (minStation.tmin14d ?? 99) < 0 ? 'critico' : 'normal',
      },
      {
        id: 'viento',
        etiqueta: 'Viento Máximo',
        valor: maxWindStation ? `${maxWindStation.vientoMax14dKmh} km/h` : 'Sin datos',
        localidad: maxWindStation ? maxWindStation.nombre : 'Sin estaciones con dato',
        fuente: 'Open-Meteo',
        horizonte: `Horizonte ${diasPronostico}d`,
        estadoTono: 'neutro',
      },
    ];

    // 11. Síntesis macro-regional determinística (sin Gemini)
    const macroGroups: Array<'Sierra Norte' | 'Sierra Centro' | 'Sierra Sur y Selva'> = [
      'Sierra Norte',
      'Sierra Centro',
      'Sierra Sur y Selva',
    ];
    const resumenMacroRegiones: BoletinMacroRegionV2[] = macroGroups.map((group) => {
      const groupEntries = evaluatedEntries.filter((e) => resolveMacroZoneGroup(e.loc.dto) === group);
      const validGroup = groupEntries.filter((e) => e.estadoDato === 'Disponible');
      if (validGroup.length === 0) {
        return {
          macroRegion: group,
          nivelAgregado: 'Sin datos',
          oficinasClave: groupEntries.slice(0, 3).map((e) => e.loc.dto.oficina || `Oficina ${e.loc.dto.nombre}`),
          sintesis: 'Sin evaluaciones meteorológicas disponibles para esta macro-región.',
          accionADN: 'Verificar conectividad de fuentes antes de emitir pauta.',
        };
      }
      const maxEntry = validGroup.reduce((a, b) =>
        riskPriorityScore(b.nivelRiesgo) > riskPriorityScore(a.nivelRiesgo) ? b : a
      );
      const oficinasClave = Array.from(
        new Set(validGroup.map((e) => e.loc.dto.oficina || `Oficina ${e.loc.dto.nombre}`))
      ).slice(0, 3);
      return {
        macroRegion: group,
        nivelAgregado:
          riskPriorityScore(maxEntry.nivelRiesgo) >= 4
            ? 'Riesgo Alto'
            : riskPriorityScore(maxEntry.nivelRiesgo) === 3
              ? 'Alerta Moderada'
              : 'Favorable',
        oficinasClave,
        sintesis: `Mayor nivel observado en ${maxEntry.loc.dto.nombre} (${maxEntry.fenomeno}: ${maxEntry.nivelRiesgo}, ${maxEntry.indicadorFisico}).`,
        accionADN:
          riskPriorityScore(maxEntry.nivelRiesgo) >= 4
            ? `Priorizar seguimiento preventivo en ${oficinasClave.join(', ')}.`
            : `Mantener monitoreo regular en ${oficinasClave.join(', ')}.`,
      };
    });

    // 12. Radar territorial (retrocompatible) y Agenda determinística
    const radarTerritorial: RadarLocalidad[] = selectedEntries.map((e) => ({
      localidadId: e.loc.dto.id,
      nombre: e.loc.dto.nombre,
      region: e.loc.dto.departamento,
      provincia: e.loc.dto.provincia,
      macroregion: resolveMacroregion(e.loc.dto),
      oficina: e.loc.dto.oficina || `Oficina ${e.loc.dto.nombre}`,
      fenomeno: e.fenomeno,
      nivelRiesgo: e.nivelRiesgo,
      fechaCritica: e.fechaCritica,
      tipoFechaCritica: e.fenomeno === 'Sequías' ? 'Ventana quincenal' : 'Pronóstico dinámico 72h',
      indicador: e.indicadorFisico,
      fuente: e.fuente,
    }));

    const agendaSeguimiento: BoletinAgendaItemV2[] = selectedEntries.slice(0, 3).map((e, idx) => ({
      prioridad: idx + 1,
      territorio: `${e.loc.dto.nombre} (${e.loc.dto.departamento})`,
      accion: `Seguimiento de ${e.fenomeno} (${e.nivelRiesgo} · ${e.indicadorFisico}) en ${e.loc.dto.oficina}.`,
      plazo: e.fechaCritica,
    }));

    const implicanciasAgenda = agendaSeguimiento.map((a, idx) => ({
      prioridad: `Prioridad ${a.prioridad}`,
      territorio: a.territorio,
      plazo: a.plazo,
      accionSugerida: a.accion,
      oficinas: [selectedEntries[idx]?.loc.dto.oficina || `Oficina ${selectedEntries[idx]?.loc.dto.nombre || 'Regional'}`],
    }));

    const hallazgosClave: HallazgoClave[] = [];
    if (minStation) {
      hallazgosClave.push({
        tipo: 'pronostico',
        titulo: `Mínima térmica proyectada en ${minStation.nombre}`,
        descripcion: `Open-Meteo proyecta hasta ${minStation.tmin14d} °C en los próximos ${diasPronostico} días.`,
      });
    }
    const topDrought = evaluatedEntries
      .filter((e) => e.fenomeno === 'Sequías' && e.estadoDato === 'Disponible')
      .sort((a, b) => riskPriorityScore(b.nivelRiesgo) - riskPriorityScore(a.nivelRiesgo))[0];
    const maxRainStation = [...estacionesMapa]
      .filter((e) => typeof e.ppt14dMm === 'number')
      .sort((a, b) => (b.ppt14dMm ?? 0) - (a.ppt14dMm ?? 0))[0];
    if (topDrought) {
      hallazgosClave.push({
        tipo: 'hecho',
        titulo: `Monitoreo ERA5 de sequías al ${droughtPayload.cutoffDate}`,
        descripcion: `${topDrought.loc.dto.nombre}: ${topDrought.nivelRiesgo} (${topDrought.indicadorFisico}).`,
      });
    }

    const codigoBoletin = `BOL-${periodoEditorial.desde.replace(/-/g, '')}`;
    const localidadesSinDatos = localidadesEvaluadasTrace.filter((t) => t.estadoDato === 'Sin datos').length;
    const localidadesNoCalibradas = localidadesEvaluadasTrace.filter((t) => t.estadoDato === 'No calibrado').length;

    // 13. Construcción determinística de Perspectivas por Macrozona (Fase C — estados epistémicos separados)
    const macrozonaIdsOrder: MacrozonaEditorialId[] = ['sur_altoandino', 'centro', 'norte'];
    const rawMacroCalc = macrozonaIdsOrder.map((mId) => {
      const cfg = MACROZONAS_EDITORIALES_CONFIG[mId];
      const locsInMacro = consolidated.filter(
        (cLoc) => resolveMacrozonaEditorial({ id: cLoc.dto.id, departamento: cLoc.dto.departamento, zona: cLoc.dto.zona }).macrozonaId === mId
      );
      const locIdsSet = new Set(locsInMacro.map((l) => l.dto.id));
      const pendientesConfirmacion = locsInMacro
        .filter(
          (l) =>
            resolveMacrozonaEditorial({ id: l.dto.id, departamento: l.dto.departamento, zona: l.dto.zona })
              .estadoAsignacion === 'pendiente_confirmacion'
        )
        .map((l) => l.dto.nombre);

      const estacionesMacro = estacionesMapa.filter((e) => locIdsSet.has(e.localidadId));
      const tracesMacro = localidadesEvaluadasTrace.filter((t) => locIdsSet.has(t.localidadId));
      const evalsMacro = evaluatedEntries.filter((e) => locIdsSet.has(e.loc.dto.id));

      const conCrit = tracesMacro.filter((t) => t.estadoDato === 'Disponible').length;
      const sinCrit = tracesMacro.filter((t) => t.estadoDato === 'Sin datos').length;
      const noCalib = tracesMacro.filter((t) => t.estadoDato === 'No calibrado').length;

      const pptsMacro = estacionesMacro.filter((e): e is BoletinEstacionMapaV2 & { ppt14dMm: number } => typeof e.ppt14dMm === 'number');
      const tminsMacro = estacionesMacro.filter((e): e is BoletinEstacionMapaV2 & { tmin14d: number } => typeof e.tmin14d === 'number');
      const heladasLocIds = new Set(
        locsInMacro
          .filter((l) =>
            resolveMacrozonaEditorial({ id: l.dto.id, departamento: l.dto.departamento, zona: l.dto.zona }).evaluaHeladasAltoandinas
          )
          .map((l) => l.dto.id)
      );
      const heladasEstaciones = tminsMacro.filter((e) => heladasLocIds.has(e.localidadId));

      const minPptM = pptsMacro.length > 0 ? Math.min(...pptsMacro.map((x) => x.ppt14dMm)) : null;
      const maxPptStationM =
        pptsMacro.length > 0 ? pptsMacro.reduce((a, b) => (b.ppt14dMm > a.ppt14dMm ? b : a)) : null;
      const minPptStationM =
        pptsMacro.length > 0 ? pptsMacro.reduce((a, b) => (b.ppt14dMm < a.ppt14dMm ? b : a)) : null;
      const coldestHeladaM =
        heladasEstaciones.length > 0
          ? heladasEstaciones.reduce((a, b) => (b.tmin14d < a.tmin14d ? b : a))
          : tminsMacro.length > 0
            ? tminsMacro.reduce((a, b) => (b.tmin14d < a.tmin14d ? b : a))
            : null;

      const droughtEvalsM = evalsMacro
        .filter((e) => e.fenomeno === 'Sequías' && e.estadoDato === 'Disponible')
        .sort((a, b) => riskPriorityScore(b.nivelRiesgo) - riskPriorityScore(a.nivelRiesgo));

      const maxCritScore = evalsMacro.reduce(
        (acc, cur) => (cur.estadoDato === 'Disponible' ? Math.max(acc, riskPriorityScore(cur.nivelRiesgo)) : acc),
        0
      );

      // Condición observada / anomalía histórica vs pronóstico (sin mezclar estados)
      const condicionObservada =
        droughtEvalsM.length > 0
          ? `OBSERVADO / ANOMALÍA HISTÓRICA (ERA5 corte ${droughtPayload.cutoffDate}, 1991–2020): ${droughtEvalsM
            .slice(0, 3)
            .map((d) => `${d.loc.dto.nombre} en nivel ${d.nivelRiesgo} (${d.indicadorFisico})`)
            .join('; ')}.`
          : `OBSERVADO / ANOMALÍA HISTÓRICA: Sin estación ni serie ERA5 calibrada de déficit hídrico en ${cfg.nombre} (${locsInMacro.length} localidades).`;

      const resumenLluvias =
        maxPptStationM && minPptStationM && minPptM !== null
          ? `Pronóstico a ${diasPronostico} días: lluvias entre ${minPptM} mm (${minPptStationM.nombre}) y ${maxPptStationM.ppt14dMm} mm (${maxPptStationM.nombre}) en ${pptsMacro.length}/${locsInMacro.length} localidades.`
          : `Sin pronóstico de lluvias disponible en ${cfg.nombre}.`;

      const superavitSur = droughtEvalsM.filter((d) => (d.anomaliaSequia30dPct ?? 0) >= 0);
      const resumenSequias =
        mId === 'sur_altoandino'
          ? droughtEvalsM.length > 0
            ? `Registro histórico (30/60/90 d): llovió menos de lo normal en ${droughtEvalsM
              .slice(0, 3)
              .map((d) => `${d.loc.dto.nombre} (${d.nivelRiesgo}, ${d.anomaliaSequia30dPct}% en 30 d)`)
              .join(', ')}${superavitSur.length > 0
                ? `; sin falta de lluvia en ${superavitSur
                  .slice(0, 2)
                  .map((s) => `${s.loc.dto.nombre} (+${s.anomaliaSequia30dPct}%)`)
                  .join(' y ')}`
                : ''
            }.`
            : 'Sin datos históricos vigentes para el Sur Altoandino.'
          : `Sin historial de sequía calibrado para ${cfg.nombre}.`;

      const resumenHeladas =
        heladasLocIds.size > 0 && coldestHeladaM
          ? `Pronóstico a ${diasPronostico} días (en ${heladasLocIds.size} loc. altas): mínima de ${coldestHeladaM.tmin14d} °C en ${coldestHeladaM.nombre} (puntaje de heladas: ${evalsMacro.some((e) => e.fenomeno === 'Heladas' && e.estadoDato === 'Disponible') ? 'Disponible' : 'sin regla calibrada'
          }).`
          : undefined;

      const localidadesSeguimiento =
        droughtEvalsM.length > 0
          ? droughtEvalsM.slice(0, 4).map((d) => `${d.loc.dto.nombre} (${d.fenomeno}: ${d.nivelRiesgo})`)
          : pptsMacro
            .slice()
            .sort((a, b) => b.ppt14dMm - a.ppt14dMm)
            .slice(0, 4)
            .map((p) => `${p.nombre} (PRONOSTICADO: ${p.ppt14dMm} mm / ${diasPronostico}d)`);

      const sistemasRespaldados = Array.from(
        new Set(
          filasTerritoriales
            .filter((f) => locIdsSet.has(f.localidadId) && f.cultivoSistema && !f.cultivoSistema.includes('Por especificar'))
            .map((f) => f.cultivoSistema)
        )
      ).slice(0, 2);

      const implicanciasAgropecuarias =
        sistemasRespaldados.length > 0
          ? `Exposición potencial en sistemas registrados (${sistemasRespaldados.join('; ')}); requiere seguimiento preventivo de disponibilidad hídrica y forraje sin implicar daño consumado.`
          : maxPptStationM && maxPptStationM.ppt14dMm >= 120
            ? `Los acumulados pronosticados en ${maxPptStationM.nombre} (${maxPptStationM.ppt14dMm} mm) justifican seguimiento preventivo de drenaje y transitabilidad rural, sin reporte de daños observados.`
            : null;

      const limitacionesParts: string[] = [];
      if (sinCrit > 0) {
        limitacionesParts.push(`${sinCrit} de ${locsInMacro.length} localidades aún sin puntaje de riesgo calibrado`);
      }
      if (noCalib > 0) {
        limitacionesParts.push(`${noCalib} con regla por calibrar`);
      }
      if (mId !== 'sur_altoandino') {
        limitacionesParts.push('sin historial de sequía calibrado');
      }
      if (pendientesConfirmacion.length > 0) {
        limitacionesParts.push(`zona por confirmar en: ${pendientesConfirmacion.join(', ')}`);
      }

      const jaujaEst = mId === 'centro' ? estacionesMacro.find((e) => e.localidadId === 'jauja') : undefined;
      const perspectivaPeriodo =
        mId === 'sur_altoandino' && droughtEvalsM.length > 0
          ? `En el Sur Altoandino llovió menos de lo normal en ${droughtEvalsM
            .slice(0, 2)
            .map((d) => `${d.loc.dto.nombre} (${d.nivelRiesgo})`)
            .join(' y ')}${superavitSur[0] ? `, mientras en ${superavitSur[0].loc.dto.nombre} no faltó lluvia (+${superavitSur[0].anomaliaSequia30dPct}% en 30 d)` : ''
          }. Para los próximos ${diasPronostico} días se esperan entre ${minPptM ?? 'N/D'} y ${maxPptStationM?.ppt14dMm ?? 'N/D'} mm${coldestHeladaM ? ` y noches frías de hasta ${coldestHeladaM.tmin14d} °C en ${coldestHeladaM.nombre}` : ''}.`
          : mId === 'centro' && maxPptStationM && minPptStationM && minPptM !== null
            ? `En Centro (próximos ${diasPronostico} días), las lluvias más fuertes van hacia Selva Central (${maxPptStationM.nombre}: ${maxPptStationM.ppt14dMm} mm), mucho más que en sierra y valles como ${jaujaEst && jaujaEst.ppt14dMm !== null
              ? `Jauja (${jaujaEst.ppt14dMm} mm${jaujaEst.tmin14d !== null ? `, mín. ${jaujaEst.tmin14d} °C` : ''}) y `
              : ''
            }${minPptStationM.nombre} (${minPptM} mm); aún sin puntaje de riesgo calibrado.`
            : mId === 'norte' && maxPptStationM && minPptStationM && minPptM !== null
              ? `En Norte (próximos ${diasPronostico} días) hay marcada diferencia entre ${minPptStationM.nombre} (${minPptM} mm) y ${maxPptStationM.nombre} (${maxPptStationM.ppt14dMm} mm); no indica sequía y el puntaje de riesgo aún está sin calibrar.`
              : maxPptStationM && minPptM !== null
                ? `En ${cfg.nombre}, para los próximos ${diasPronostico} días se prevén lluvias de ${minPptM} mm (${minPptStationM?.nombre}) a ${maxPptStationM.ppt14dMm} mm (${maxPptStationM.nombre}); puntaje de riesgo por calibrar.`
                : `Sin datos suficientes para describir ${cfg.nombre} en este corte.`;

      const indicadoresRespaldo: string[] = [];
      if (droughtEvalsM[0]) {
        indicadoresRespaldo.push(
          `[ANOMALÍA HISTÓRICA · ERA5] ${droughtEvalsM[0].loc.dto.nombre}: ${droughtEvalsM[0].indicadorFisico}`
        );
      }
      if (maxPptStationM && minPptStationM) {
        indicadoresRespaldo.push(
          `[PRONOSTICADO · Open-Meteo ${diasPronostico}d] Lluvia: ${minPptStationM.ppt14dMm} mm (${minPptStationM.nombre}) a ${maxPptStationM.ppt14dMm} mm (${maxPptStationM.nombre})`
        );
      }
      if (coldestHeladaM && heladasLocIds.size > 0) {
        indicadoresRespaldo.push(
          `[PRONOSTICADO · Open-Meteo ${diasPronostico}d] T. mín.: ${coldestHeladaM.tmin14d} °C (${coldestHeladaM.nombre})`
        );
      }

      return {
        maxCritScore,
        maxPptVal: maxPptStationM?.ppt14dMm ?? 0,
        comparativo: {
          macrozonaId: mId,
          nombre: cfg.nombre,
          fenomenosPrioritarios: cfg.fenomenosPrioritarios,
          estadoPronostico:
            locsInMacro.length === 0 ? 'No evaluado' : pptsMacro.length > 0 ? 'Disponible' : 'Sin datos',
          localidadesConPronostico: pptsMacro.length,
          totalLocalidades: locsInMacro.length,
          minimo: minPptStationM ? { nombre: minPptStationM.nombre, mm: minPptStationM.ppt14dMm } : null,
          maximo: maxPptStationM ? { nombre: maxPptStationM.nombre, mm: maxPptStationM.ppt14dMm } : null,
          estadoCriticidad:
            locsInMacro.length === 0 ? 'No evaluado' : conCrit > 0 ? 'Disponible' : noCalib > 0 ? 'No calibrado' : 'Sin datos',
          localidadesConCriticidad: conCrit,
        } satisfies ComparativoPrecipitacionMacrozonaV2,
        item: {
          macrozonaId: mId,
          nombre: cfg.nombre,
          esFocoPrincipal: false,
          fenomenosPrioritarios: cfg.fenomenosPrioritarios,
          condicionObservada,
          perspectivaPeriodo,
          resumenLluvias,
          resumenSequias,
          ...(resumenHeladas ? { resumenHeladas } : {}),
          indicadoresRespaldo,
          localidadesSeguimiento,
          implicanciasAgropecuarias,
          limitacionesInformacion:
            limitacionesParts.length > 0
              ? limitacionesParts.join(' · ')
              : 'Cobertura completa para los fenómenos priorizados.',
          estadisticasCobertura: {
            totalLocalidades: locsInMacro.length,
            conCriticidadCalculada: conCrit,
            conPronosticoDisponible: pptsMacro.length,
            sinDatosCriticidad: sinCrit,
            noCalibradas: noCalib,
            pendientesConfirmacionMacrozona: pendientesConfirmacion,
          },
        } satisfies PerspectivaMacrozonaV2,
      };
    });

    const bestMacroIdx = rawMacroCalc.reduce(
      (bestIdx, cur, idx, arr) =>
        cur.maxCritScore > arr[bestIdx]!.maxCritScore ||
          (cur.maxCritScore === arr[bestIdx]!.maxCritScore && cur.maxPptVal > arr[bestIdx]!.maxPptVal)
          ? idx
          : bestIdx,
      0
    );
    const perspectivasMacrozona: PerspectivaMacrozonaV2[] = rawMacroCalc.map((entry, idx) => ({
      ...entry.item,
      esFocoPrincipal: idx === bestMacroIdx,
    }));
    const focoMacro = perspectivasMacrozona[bestMacroIdx] ?? perspectivasMacrozona[0]!;

    // Indicadores seleccionados con trazabilidad epistémica para Bloque B1 (Clima)
    // ===== Página 2 (cierre editorial): contenido determinístico diferenciado por macrozona =====
    const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const fmtDiaCorto = (iso: string | null | undefined): string => {
      const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
      if (!m) return iso ?? 'N/D';
      return `${Number(m[3])} ${MESES_CORTOS[Number(m[2]) - 1] ?? m[2]}`;
    };
    const fmtPct = (n: number | null | undefined): string =>
      n === null || n === undefined ? 'N/D' : `${n > 0 ? '+' : ''}${n}%`;
    const macroDeEntry = (e: EvaluatedEntry) =>
      resolveMacrozonaEditorial({ id: e.loc.dto.id, departamento: e.loc.dto.departamento, zona: e.loc.dto.zona });
    const macroDeEstacion = (e: BoletinEstacionMapaV2) =>
      resolveMacrozonaEditorial({ id: e.localidadId, departamento: e.depto });

    const periodoPronostico = `${fmtDiaCorto(horizonteMeteorologico.desde)} – ${fmtDiaCorto(horizonteMeteorologico.hasta)} (${diasPronostico} d)`;
    const comparativoPrecipitacion: ComparativoPrecipitacionMacrozonaV2[] = rawMacroCalc.map((r) => r.comparativo);
    const compFoco = comparativoPrecipitacion.find((c) => c.macrozonaId === focoMacro.macrozonaId);

    const entradasFoco = evaluatedEntries
      .filter((e) => e.estadoDato === 'Disponible' && macroDeEntry(e).macrozonaId === focoMacro.macrozonaId)
      .sort((a, b) => riskPriorityScore(b.nivelRiesgo) - riskPriorityScore(a.nivelRiesgo));
    // Para narrar el foco solo se citan localidades con macrozona confirmada y déficit observado (anomalía < 0)
    const focoDeficit = entradasFoco.filter(
      (e) =>
        e.fenomeno === 'Sequías' &&
        macroDeEntry(e).estadoAsignacion === 'confirmada' &&
        (e.anomaliaSequia30dPct ?? 0) < 0
    );
    const estFoco = estacionesMapa.filter((e) => macroDeEstacion(e).macrozonaId === focoMacro.macrozonaId);
    const estFocoTmin =
      estFoco
        .filter((e): e is BoletinEstacionMapaV2 & { tmin14d: number } => typeof e.tmin14d === 'number')
        .sort((a, b) => a.tmin14d - b.tmin14d)[0] ?? null;
    const estFocoViento =
      estFoco
        .filter(
          (e): e is BoletinEstacionMapaV2 & { vientoMax14dKmh: number } => typeof e.vientoMax14dKmh === 'number'
        )
        .sort((a, b) => b.vientoMax14dKmh - a.vientoMax14dKmh)[0] ?? null;

    // Ranking Top 5 (solo localidades con criticidad calculada por ClimateRiskEngine / ERA5; nunca se rellena con "Sin datos")
    const rankingTop5: RankingTerritorialItemV2[] = selectedEntries
      .filter((e) => e.estadoDato === 'Disponible')
      .slice(0, 5)
      .map((e, i) => {
        const m = macroDeEntry(e);
        return {
          posicion: i + 1,
          localidadId: e.loc.dto.id,
          nombre: e.loc.dto.nombre,
          departamento: e.loc.dto.departamento,
          fenomeno: e.fenomeno,
          nivelRiesgo: e.nivelRiesgo,
          indicadorCorto:
            e.fenomeno === 'Sequías'
              ? `30 d ${fmtPct(e.anomaliaSequia30dPct)}`
              : e.fenomeno === 'Heladas'
                ? `Tmin ${e.tmin14d ?? 'N/D'} °C`
                : `Ppt ${e.ppt14dMm ?? 'N/D'} mm`,
          tipoEvidencia: e.fenomeno === 'Sequías' ? ('ANOMALIA_HISTORICA' as const) : ('PRONOSTICADO' as const),
          fuente: e.fuente,
          macrozonaId: m.macrozonaId,
          asignacionPendiente: m.estadoAsignacion === 'pendiente_confirmacion',
        };
      });

    // Evolución de déficit ERA5 a 30/60/90 d (solo donde existe serie válida)
    const evolucionSequia: EvolucionSequiaItemV2[] = evaluatedEntries
      .filter((e) => e.fenomeno === 'Sequías' && e.estadoDato === 'Disponible')
      .sort((a, b) => riskPriorityScore(b.nivelRiesgo) - riskPriorityScore(a.nivelRiesgo))
      .slice(0, 4)
      .map((e) => {
        const w = droughtPayload.data[e.loc.dto.id]?.windows;
        return {
          localidadId: e.loc.dto.id,
          nombre: e.loc.dto.nombre,
          nivelRiesgo: e.nivelRiesgo,
          d30: w?.['30']?.anomaliaPorcentual ?? null,
          d60: w?.['60']?.anomaliaPorcentual ?? null,
          d90: w?.['90']?.anomaliaPorcentual ?? null,
          asignacionPendiente: macroDeEntry(e).estadoAsignacion === 'pendiente_confirmacion',
        };
      });

    // Ventana de atención: fenómeno, localidades y horizonte temporal
    const ventanaAtencion: VentanaAtencionV2 | null =
      focoDeficit.length > 0
        ? {
          fenomeno: 'Sequías',
          macrozonaNombre: focoMacro.nombre,
          localidades: focoDeficit.slice(0, 3).map((e) => e.loc.dto.nombre),
          indicador: `Histórico 30 d: ${fmtPct(focoDeficit[0]!.anomaliaSequia30dPct)} en ${focoDeficit[0]!.loc.dto.nombre}`,
          tipoEvidencia: 'ANOMALIA_HISTORICA',
          horizonte: { desde: horizonteMeteorologico.desde, hasta: horizonteMeteorologico.hasta },
          corteObservacion: droughtPayload.cutoffDate ?? null,
        }
        : compFoco?.maximo
          ? {
            fenomeno: 'Lluvias',
            macrozonaNombre: focoMacro.nombre,
            localidades: [compFoco.maximo.nombre],
            indicador: `Pronóstico ${diasPronostico} d: ${compFoco.maximo.mm} mm en ${compFoco.maximo.nombre}`,
            tipoEvidencia: 'PRONOSTICADO',
            horizonte: { desde: horizonteMeteorologico.desde, hasta: horizonteMeteorologico.hasta },
            corteObservacion: null,
          }
          : null;

    // Indicadores B1 (valor, unidad, ámbito, periodo, fuente y condición epistémica)
    const indicadoresClimaClave: IndicadorClimaPeriodoV2[] = [];
    const tminRef = estFocoTmin
      ? { nombre: estFocoTmin.nombre, v: estFocoTmin.tmin14d }
      : minStation && minStation.tmin14d !== null
        ? { nombre: minStation.nombre, v: minStation.tmin14d }
        : null;
    if (tminRef) {
      indicadoresClimaClave.push({
        id: 'tmin_prevista',
        etiqueta: 'Temperatura mínima',
        valor: `${tminRef.v}`,
        unidad: '°C',
        ambitoTerritorial: tminRef.nombre,
        periodoReferencia: periodoPronostico,
        fuente: 'Open-Meteo',
        tipoEvidencia: 'PRONOSTICADO',
      });
    }
    if (compFoco?.maximo) {
      indicadoresClimaClave.push({
        id: 'lluvia_prevista_14d',
        etiqueta: 'Lluvia acumulada',
        valor: `${compFoco.maximo.mm}`,
        unidad: 'mm',
        ambitoTerritorial: compFoco.maximo.nombre,
        periodoReferencia: periodoPronostico,
        fuente: 'Open-Meteo',
        tipoEvidencia: 'PRONOSTICADO',
      });
    }
    const vientoRef = estFocoViento
      ? { nombre: estFocoViento.nombre, v: estFocoViento.vientoMax14dKmh }
      : maxWindStation && typeof maxWindStation.vientoMax14dKmh === 'number'
        ? { nombre: maxWindStation.nombre, v: maxWindStation.vientoMax14dKmh }
        : null;
    if (vientoRef) {
      indicadoresClimaClave.push({
        id: 'viento_max_14d',
        etiqueta: 'Viento máximo',
        valor: `${vientoRef.v}`,
        unidad: 'km/h',
        ambitoTerritorial: vientoRef.nombre,
        periodoReferencia: periodoPronostico,
        fuente: 'Open-Meteo',
        tipoEvidencia: 'PRONOSTICADO',
      });
    }
    const eraRef = focoDeficit[0] ?? (topDrought && topDrought.anomaliaSequia30dPct !== null ? topDrought : null);
    if (eraRef && eraRef.anomaliaSequia30dPct !== null) {
      indicadoresClimaClave.push({
        id: 'anomalia_era5_30d',
        etiqueta: eraRef.anomaliaSequia30dPct < 0 ? 'Déficit de lluvia 30 d' : 'Anomalía de lluvia 30 d',
        valor: `${eraRef.anomaliaSequia30dPct > 0 ? '+' : ''}${eraRef.anomaliaSequia30dPct}`,
        unidad: '%',
        ambitoTerritorial: eraRef.loc.dto.nombre,
        periodoReferencia: `Corte ${fmtDiaCorto(droughtPayload.cutoffDate)} vs 1991–2020`,
        fuente: 'ECMWF ERA5',
        tipoEvidencia: 'ANOMALIA_HISTORICA',
      });
    }

    const senamhiVigente = noticiasV2.find((n) => n.fuente.toUpperCase().includes('SENAMHI') && n.estadoRevision === 'Vigente');
    const notaOficialEnfen = enfenCurado ? `ENFEN (${enfenCurado.comunicado}): ${enfenCurado.estado}` : null;
    const notaOficialSenamhi = senamhiVigente ? `SENAMHI (${senamhiVigente.titular})` : null;

    // Bloque A: mensaje clave centrado en la macrozona foco (diferenciando ERA5, Open-Meteo, ClimateRiskEngine y perspectiva oficial)
    const nombresDeficit = focoDeficit.slice(0, 2).map((e) => e.loc.dto.nombre);
    const tituloMensajeClave =
      focoDeficit.length > 0
        ? `${focoMacro.nombre}: menos lluvia de lo normal en ${nombresDeficit.join(' y ')}`
        : compFoco?.maximo
          ? `${focoMacro.nombre}: lluvias de hasta ${compFoco.maximo.mm} mm en ${compFoco.maximo.nombre}`
          : `${focoMacro.nombre}: faltan datos para dar una conclusión`;
    const sintesisPanorama =
      focoDeficit.length > 0
        ? `En el ${focoMacro.nombre}, el registro histórico (vs. promedio 1991–2020) muestra que llovió menos de lo normal en ${focoDeficit
          .slice(0, 2)
          .map((e) => `${e.loc.dto.nombre} (riesgo ${e.nivelRiesgo}, ${fmtPct(e.anomaliaSequia30dPct)} en 30 d)`)
          .join(' y ')}${compFoco?.minimo && compFoco.maximo
            ? `, y para los próximos ${diasPronostico} días se esperan entre ${compFoco.minimo.mm} y ${compFoco.maximo.mm} mm`
            : ''
        }${notaOficialEnfen ? `; ${notaOficialEnfen}` : ''}. Conviene revisar con los clientes su reserva y acceso a agua; por ahora no hay daños reportados.`
        : compFoco?.minimo && compFoco.maximo
          ? `En el ${focoMacro.nombre}, el pronóstico a ${diasPronostico} días prevé lluvias de ${compFoco.minimo.mm} mm (${compFoco.minimo.nombre}) a ${compFoco.maximo.mm} mm (${compFoco.maximo.nombre})${notaOficialEnfen ? ` (${notaOficialEnfen})` : ''
          }. Esta zona aún no tiene puntaje de riesgo calibrado; vigilar drenajes y avisos oficiales sin asumir pérdidas.`
          : `En el ${focoMacro.nombre} no hay datos suficientes para dar una conclusión; revisar fuentes oficiales antes de orientar a clientes.`;

    // Bloque B: tres claves
    const partesClima: string[] = [];
    if (compFoco?.minimo && compFoco.maximo) {
      partesClima.push(
        `Pronóstico a ${diasPronostico} días: lluvias de ${compFoco.minimo.mm} a ${compFoco.maximo.mm} mm en ${focoMacro.nombre}`
      );
    }
    if (estFocoTmin) partesClima.push(`mínima de ${estFocoTmin.tmin14d} °C en ${estFocoTmin.nombre}`);
    const claveClima =
      (partesClima.length > 0
        ? `${partesClima.join(' y ')}.`
        : `Sin pronóstico disponible para ${focoMacro.nombre}.`) +
      (focoDeficit[0]
        ? ` Histórico: ${fmtPct(focoDeficit[0].anomaliaSequia30dPct)} en 30 d (${focoDeficit[0].loc.dto.nombre}).`
        : '') +
      (notaOficialEnfen || notaOficialSenamhi
        ? ` Oficial: ${[notaOficialEnfen, notaOficialSenamhi].filter(Boolean).join(' · ')}.`
        : '');
    const sistemasFoco = Array.from(
      new Set(
        filasTerritoriales
          .filter(
            (f) =>
              resolveMacrozonaEditorial({ id: f.localidadId, departamento: f.depto }).macrozonaId === focoMacro.macrozonaId &&
              f.cultivoSistema &&
              !f.cultivoSistema.includes('Por especificar')
          )
          .map((f) => f.cultivoSistema)
      )
    ).slice(0, 2);
    const claveImpacto =
      focoDeficit.length > 0
        ? `La menor lluvia frente a lo normal puede ajustar el agua disponible${sistemasFoco.length > 0
          ? ` para ${sistemasFoco.join(' y ')}`
          : ' en campo y pastos'
        } en ${nombresDeficit.join(' y ')}. Es una alerta preventiva; no hay daños confirmados.`
        : compFoco?.maximo
          ? `Las lluvias previstas (hasta ${compFoco.maximo.mm} mm en ${compFoco.maximo.nombre}) podrían complicar drenajes y caminos rurales. Es prevención; no hay daños confirmados.`
          : 'Faltan datos para estimar posibles efectos en campo en este corte.';
    const claveOportunidad = ventanaAtencion
      ? `Del ${fmtDiaCorto(ventanaAtencion.horizonte.desde)} al ${fmtDiaCorto(ventanaAtencion.horizonte.hasta)}, seguir de cerca ${ventanaAtencion.fenomeno} en ${ventanaAtencion.localidades.join(' y ')} (${ventanaAtencion.indicador}): revisar reservas de agua y comparar con el pronóstico.`
      : 'Sin ventana prioritaria definida por falta de datos validados.';

    // Bloque E: orientaciones específicas (qué, dónde, qué fenómeno, qué indicador) — informativas, no aprobadas
    const evoRef = evolucionSequia.find((e) => e.localidadId === focoDeficit[0]?.loc.dto.id) ?? null;
    const localidadesConDatos = localidadesEvaluadasTrace.filter((t) => t.estadoDato === 'Disponible').length;
    const nombresRanking = rankingTop5.slice(0, 3).map((r) => r.nombre);
    const accionesAdn: NonNullable<ContenidoBoletinV2['pagina2Ejecutivo']['accionesAdn']> = [
      {
        categoria: 'agua',
        titulo: 'Gestión del recurso hídrico',
        detalle:
          focoDeficit.length > 0
            ? `Revisar cuánta agua tienen guardada y cómo la usan en ${nombresDeficit.join(' y ')}, donde llovió menos de lo normal en el registro histórico.`
            : compFoco?.maximo
              ? `Revisar canales, drenajes y fuentes de agua en ${compFoco.maximo.nombre}, donde se esperan las lluvias más altas del ${focoMacro.nombre}.`
              : 'Verificar disponibilidad de agua en las localidades con seguimiento activo.',
        justificacionTerritorial: focoDeficit.length > 0 ? nombresDeficit.join(', ') : (compFoco?.maximo?.nombre ?? focoMacro.nombre),
        fenomenosRelacionados: focoDeficit.length > 0 ? ['Sequías'] : ['Lluvias'],
        ...(evoRef
          ? {
            indicadorRespaldo: `Histórico · ${evoRef.nombre}: 30 d ${fmtPct(evoRef.d30)} · 60 d ${fmtPct(evoRef.d60)} · 90 d ${fmtPct(evoRef.d90)}`,
          }
          : compFoco?.maximo
            ? { indicadorRespaldo: `Pronóstico ${periodoPronostico}: ${compFoco.maximo.mm} mm (${compFoco.maximo.nombre})` }
            : {}),
        esAprobadaInstitucional: false,
      },
      {
        categoria: 'proteccion',
        titulo: 'Protección de cultivos y ganado',
        detalle: tminRef
          ? `Recomendar resguardo para cultivos y animales ante noches frías de ${tminRef.v} °C en ${tminRef.nombre}${compFoco?.maximo ? ` y limpiar acequias donde se esperan hasta ${compFoco.maximo.mm} mm (${compFoco.maximo.nombre})` : ''
          }.`
          : 'Recomendar cuidados preventivos para cultivos y ganado según el pronóstico.',
        justificacionTerritorial:
          tminRef && compFoco?.maximo && tminRef.nombre !== compFoco.maximo.nombre
            ? `${tminRef.nombre} y ${compFoco.maximo.nombre}`
            : (tminRef?.nombre ?? focoMacro.nombre),
        fenomenosRelacionados: ['Heladas', 'Lluvias'],
        ...(tminRef
          ? {
            indicadorRespaldo: `Pronóstico ${periodoPronostico}: Tmin ${tminRef.v} °C (${tminRef.nombre})${compFoco?.maximo ? ` · Ppt ${compFoco.maximo.mm} mm (${compFoco.maximo.nombre})` : ''
              }`,
          }
          : {}),
        esAprobadaInstitucional: false,
      },
      {
        categoria: 'seguimiento',
        titulo: 'Seguimiento territorial',
        detalle:
          nombresRanking.length > 0
            ? `Priorizar visitas en ${nombresRanking.join(', ')} viendo cómo evoluciona la falta de lluvia a 30/60/90 d, y revisar las ${localidadesSinDatos} localidades sin puntaje.`
            : 'Mantener visitas en localidades con datos y completar la información faltante.',
        justificacionTerritorial: nombresRanking.length > 0 ? nombresRanking.join(', ') : 'Cobertura general',
        fenomenosRelacionados: Array.from(new Set(rankingTop5.slice(0, 3).map((r) => r.fenomeno))),
        indicadorRespaldo: `Top ${rankingTop5.length} del periodo · ${localidadesConDatos} con datos · ${localidadesSinDatos} sin puntaje`,
        esAprobadaInstitucional: false,
      },
    ];

    // Bloque F: cierre ejecutivo (no repite el mensaje clave: conecta macrozona, fenómenos, otras macrozonas y ventana)
    const otroMax = comparativoPrecipitacion
      .filter((c) => c.macrozonaId !== focoMacro.macrozonaId && c.maximo)
      .sort((a, b) => b.maximo!.mm - a.maximo!.mm)[0];
    const enSintesis = `${focoMacro.nombre} concentra la prioridad de seguimiento${focoDeficit.length > 0 ? ` por la menor lluvia frente a lo normal (${nombresDeficit.join(', ')})` : ''
      }${otroMax?.maximo
        ? `, mientras en ${otroMax.nombre} se esperan hasta ${otroMax.maximo.mm} mm en ${otroMax.maximo.nombre}, aún sin puntaje calibrado`
        : ''
      }. Se sugiere acompañar a los clientes expuestos${ventanaAtencion
        ? ` del ${fmtDiaCorto(ventanaAtencion.horizonte.desde)} al ${fmtDiaCorto(ventanaAtencion.horizonte.hasta)}`
        : ''
      } y revisar las localidades sin datos.`;


    const topPortadaFila = filasTerritoriales[0] ?? null;

    // Selección de 2 a 3 hallazgos base para portada ("Lo que debemos saber esta quincena"),
    // priorizando Puno y sin repetir el mismo par localidad+fenómeno de la tarjeta destacada.
    const portadaHallazgosQuincena: HallazgoQuincenaPortadaV2[] = [];

    const otrasSequias = evaluatedEntries.filter(
      (e) =>
        e.fenomeno === 'Sequías' &&
        e.estadoDato === 'Disponible' &&
        (e.nivelRiesgo === 'Muy alto' || e.nivelRiesgo === 'Alto' || e.nivelRiesgo === 'Moderado' || e.nivelRiesgo === 'Bajo') &&
        !(topPortadaFila && topPortadaFila.fenomeno === 'Sequías' && topPortadaFila.localidadId === e.loc.dto.id)
    );
    const sequiasPuno = otrasSequias.filter((e) => e.loc.dto.departamento.toLowerCase() === 'puno');
    const sequiasTarget = sequiasPuno.length > 0 ? sequiasPuno : otrasSequias;
    if (sequiasTarget.length > 0) {
      const locsStr = sequiasTarget.slice(0, 3).map((e) => e.loc.dto.nombre).join(', ');
      const esPuno = sequiasPuno.length > 0;
      portadaHallazgosQuincena.push({
        id: 'hallazgo-sequias',
        fenomeno: 'Sequías',
        titulo: 'Déficit de lluvias persistente',
        resumenCorto: `En ${locsStr}${esPuno ? ' (Puno)' : ''} continúa la falta de lluvias frente al promedio histórico de los últimos 30 a 90 días.`,
        localidades: sequiasTarget.slice(0, 3).map((e) => e.loc.dto.nombre),
        esPuno,
      });
    }

    const estacionesConLluvia = estacionesMapa
      .filter(
        (s) =>
          s.ppt14dMm !== null &&
          !(topPortadaFila && topPortadaFila.fenomeno === 'Lluvias' && topPortadaFila.localidadId === s.localidadId)
      )
      .sort((a, b) => (b.ppt14dMm ?? 0) - (a.ppt14dMm ?? 0));
    const lluviasPuno = estacionesConLluvia.filter((s) => (s.depto || '').toLowerCase() === 'puno');
    const lluviasTarget = lluviasPuno.length > 0 ? lluviasPuno : estacionesConLluvia;
    if (lluviasTarget.length > 0) {
      const ppts = lluviasTarget.map((s) => s.ppt14dMm!);
      const minLluvia = Number(Math.min(...ppts).toFixed(1));
      const maxLluvia = Number(Math.max(...ppts).toFixed(1));
      const esPuno = lluviasPuno.length > 0;
      const tituloLluvia =
        maxLluvia < 45
          ? 'Lluvias por debajo de lo habitual'
          : maxLluvia >= 90
            ? 'Lluvias intensas en pronóstico'
            : 'Lluvias moderadas previstas';
      const resumenLluvia =
        esPuno
          ? `Para los próximos ${diasPronostico} días se estiman acumulados de ${minLluvia} a ${maxLluvia} mm en zonas de Puno.`
          : `Para los próximos ${diasPronostico} días se prevén acumulados de hasta ${maxLluvia} mm en ${lluviasTarget[0]!.nombre}.`;
      portadaHallazgosQuincena.push({
        id: 'hallazgo-lluvias',
        fenomeno: 'Lluvias',
        titulo: tituloLluvia,
        resumenCorto: resumenLluvia,
        localidades: lluviasTarget.slice(0, 3).map((s) => s.nombre),
        esPuno,
      });
    }

    const estacionesConMinima = estacionesMapa
      .filter(
        (s) =>
          s.tmin14d !== null &&
          !(topPortadaFila && topPortadaFila.fenomeno === 'Heladas' && topPortadaFila.localidadId === s.localidadId)
      )
      .sort((a, b) => (a.tmin14d ?? 99) - (b.tmin14d ?? 99));
    const heladasPuno = estacionesConMinima.filter((s) => (s.depto || '').toLowerCase() === 'puno' && (s.tmin14d ?? 99) <= 5);
    const heladasTarget = heladasPuno.length > 0 ? heladasPuno : estacionesConMinima.filter((s) => (s.tmin14d ?? 99) <= 5);
    if (heladasTarget.length > 0) {
      const topFrio = heladasTarget[0]!;
      const esPuno = (topFrio.depto || '').toLowerCase() === 'puno';
      portadaHallazgosQuincena.push({
        id: 'hallazgo-heladas',
        fenomeno: 'Heladas',
        titulo: 'Temperaturas mínimas que requieren atención',
        resumenCorto: `Se estiman mínimas de hasta ${topFrio.tmin14d} °C en ${topFrio.nombre}${esPuno ? ' (Puno)' : ''} durante los próximos ${diasPronostico} días.`,
        localidades: heladasTarget.slice(0, 2).map((s) => s.nombre),
        esPuno,
      });
    }

    const portadaHallazgosFinal = portadaHallazgosQuincena.slice(0, 3);
    const portadaEnfoquePrincipal = portadaHallazgosFinal.some((h) => h.esPuno) ? 'Puno' : null;

    // Selección de 1 noticia para "Actualidad del campo":
    // prioriza noticias de afectación/impacto real (sequías, inundaciones, inflación, crisis, plagas, pérdidas, vías),
    // AGROPERÚ Informa y temática de Puno/agro, desplazando notas protocolares o de celebración comercial.
    const noticiaActualidadCampo =
      noticiasV2
        .filter(
          (n) =>
            n.estadoRevision === 'Vigente' &&
            Boolean(n.titular && n.fuente && n.fechaPublicacion && n.enlaceOficial)
        )
        .map((n) => {
          const texto = `${n.titular} ${n.resumen} ${n.relevanciaAgro} ${n.fuente}`.toLowerCase();
          let score = 0;
          if (n.fuente.toLowerCase().includes('agroper') || n.enlaceOficial.toLowerCase().includes('agroperu.pe')) {
            score += 90;
          }
          if (/(sequ[ií]a|inundaci[oó]n|desborde|huaico|inflaci[oó]n|encarecimiento|alza de precio|alerta roja|alerta naranja|crisis|emergencia|estragos|p[eé]rdida|da[ñn]o|plaga|mosca|huelga|paro|bloqueo|carretera|escasez|desabastecimiento|aniego|helada|el ni[ñn]o)/.test(texto)) {
            score += 120;
          }
          if (/(puno|altiplano|macusani|az[aá]ngaro|ayaviri|juliaca|coasa|sandia|asillo|lampa|melgar|carabaya)/.test(texto)) {
            score += 50;
          }
          if (/(agro|agric|ganad|alpaca|ovino|vacuno|cultiv|papa|quinua|arroz|fruta|caf[eé]|ap[ií]col|riego|agua|sanidad|mercado|helada|sequ[ií]a|lluvia|clima|adaptaci[oó]n|siembra)/.test(texto)) {
            score += 30;
          }
          if (/(exportaciones superan|r[eé]cord|capacit[oó]|certificados|taller|convenio|inaugur[oó]|firm[oó]|reconocimiento|aniversario)/.test(texto)) {
            score -= 60;
          }
          if (n.tipoFuente === 'OFICIAL' && n.fuente.toUpperCase().includes('SENAMHI') && n.resumen.length < 90) {
            score -= 25;
          }
          return { n, score };
        })
        .sort((a, b) => b.score - a.score || b.n.fechaPublicacion.localeCompare(a.n.fechaPublicacion))[0]?.n ?? null;

    const punoStations = estacionesMapa.filter((s) => (s.depto || '').toLowerCase() === 'puno');
    const punoConLluvia = punoStations.filter((s) => s.ppt14dMm !== null).sort((a, b) => (a.ppt14dMm ?? 0) - (b.ppt14dMm ?? 0));
    const punoConFrio = punoStations.filter((s) => s.tmin14d !== null).sort((a, b) => (a.tmin14d ?? 99) - (b.tmin14d ?? 99));
    const sinDatoCountP3 = estacionesMapa.length - allPpts.length;

    const p3InterpretacionLluvias = (() => {
      if (!maxRainStation) return 'Sin datos disponibles de lluvias previstas para este periodo.';
      const minPuno = punoConLluvia[0];
      const maxPuno = punoConLluvia[punoConLluvia.length - 1];
      if (minPuno && maxPuno && minPuno.localidadId !== maxPuno.localidadId) {
        return `Las mayores lluvias se esperan en ${maxRainStation.nombre} (${maxRainStation.ppt14dMm} mm en ${diasPronostico} días). En Puno, los acumulados previstos varían entre ${minPuno.ppt14dMm} mm (${minPuno.nombre}) y ${maxPuno.ppt14dMm} mm (${maxPuno.nombre}).`;
      }
      return `La mayor cantidad de lluvia prevista se concentra en ${maxRainStation.nombre} (${maxRainStation.ppt14dMm} mm en los próximos ${diasPronostico} días), mientras que ${minPpt !== null ? `otras localidades esperan desde ${minPpt} mm` : 'el resto presenta valores variables'}.`;
    })();

    const p3InterpretacionTemperaturas = (() => {
      if (!minStation) return 'Sin datos disponibles de temperatura mínima para este periodo.';
      const friasPuno = punoConFrio.filter((s) => (s.tmin14d ?? 99) <= 2).slice(0, 3);
      if (friasPuno.length > 0) {
        const lista = friasPuno.map((s) => `${s.nombre} (${s.tmin14d} °C)`).join(', ');
        return `Las noches más frías de los próximos ${diasPronostico} días se esperan en ${lista}. Conviene seguir de cerca estas localidades durante las madrugadas.`;
      }
      return `La temperatura más baja prevista es de ${minStation.tmin14d} °C en ${minStation.nombre} durante los próximos ${diasPronostico} días.`;
    })();

    const punoSequias = evaluatedEntries
      .filter((e) => e.fenomeno === 'Sequías' && e.estadoDato === 'Disponible' && e.loc.dto.departamento.toLowerCase() === 'puno')
      .sort((a, b) => riskPriorityScore(b.nivelRiesgo) - riskPriorityScore(a.nivelRiesgo));
    const locsSecasPuno = punoSequias
      .filter((e) => e.nivelRiesgo === 'Muy alto' || e.nivelRiesgo === 'Alto' || e.nivelRiesgo === 'Moderado')
      .slice(0, 3)
      .map((e) => e.loc.dto.nombre);

    const p3ImplicanciasRurales = {
      agua:
        locsSecasPuno.length > 0
          ? `En localidades de Puno como ${locsSecasPuno.join(', ')} las lluvias de los últimos 30 a 90 días estuvieron por debajo de lo habitual; si esta situación continúa, podría reducirse el agua para riego, reservas y bebida de animales.`
          : 'Conviene observar la evolución de reservorios, manantes y fuentes de agua para riego y consumo animal según las lluvias de los próximos días.',
      cultivos:
        punoConLluvia.length > 0
          ? `Ante lluvias previstas variables en Puno (${punoConLluvia[0]!.nombre}: ${punoConLluvia[0]!.ppt14dMm} mm), se sugiere observar la humedad del suelo, el avance del calendario de siembra y la necesidad de riego complementario.`
          : 'Conviene verificar la humedad efectiva del terreno y el desarrollo de los cultivos según la regularidad de las lluvias.',
      ganaderia:
        punoConFrio.length > 0
          ? `En zonas altas como ${punoConFrio.slice(0, 2).map((s) => s.nombre).join(' y ')} (mínimas previstas desde ${punoConFrio[0]!.tmin14d} °C), conviene vigilar la recuperación de pastos naturales, el acceso a agua y el resguardo nocturno del ganado.`
          : 'Conviene monitorear la disponibilidad de pastos, agua para el ganado y medidas de resguardo ante noches frías.',
    };

    const v2: ContenidoBoletinV2 = {
      schemaVersion: '2.0',
      metadatos: {
        codigo: codigoBoletin,
        tipo: periodoEditorial.tipo === 'Extraordinario' ? 'Extraordinario' : 'Quincenal',
        periodoEditorial: {
          desde: periodoEditorial.desde,
          hasta: periodoEditorial.hasta,
          etiqueta: periodoEditorial.etiqueta,
        },
        horizontePronostico: {
          desde: horizonteMeteorologico.desde,
          hasta: horizonteMeteorologico.hasta,
          dias: diasPronostico,
        },
        fechaCorteDatos: fechaCorteDatos.fechaLegible,
        cobertura: {
          totalEvaluadas: localidadesEvaluadasTrace.length,
          seleccionadasPublicacion: selectedEntries.length,
          criterioSeleccion: `Top ${maxSeleccionadas} localidades con datos disponibles ordenadas por nivel de criticidad (sin datos: ${localidadesSinDatos}, no calibradas: ${localidadesNoCalibradas}).`,
          trazabilidadPorFenomeno,
          localidadesEvaluadas: localidadesEvaluadasTrace,
        },
      },
      pagina1Portada: {
        numeroEdicion: codigoBoletin,
        subtituloPeriodo: `${periodoEditorial.desde} al ${periodoEditorial.hasta}`,
        titular: 'Perspectivas agroclimáticas',
        bajada: '',
        ejesTematicos: portadaHallazgosFinal.map((h) => ({
          tema: h.titulo,
          resumenCorto: h.resumenCorto,
        })),
        hallazgosQuincena: portadaHallazgosFinal,
        enfoquePrincipal: portadaEnfoquePrincipal,
        noticiaDestacada: noticiaActualidadCampo,
      },
      pagina2Ejecutivo: {
        tituloMensajeClave,
        sintesisPanorama,
        directrizAgencias: `Apoya a tus clientes con estas acciones: • Priorizar visitas preventivas en ${topDrought ? `${topDrought.loc.dto.nombre} (${topDrought.nivelRiesgo})` : 'localidades priorizadas del sur'
          } • Revisar drenajes y protección de cultivos en zonas de lluvia fuerte${maxRainStation ? ` como ${maxRainStation.nombre}` : ''
          } • Consultar los avisos vigentes de SENAMHI/INIA antes de emitir pauta.`,
        indicadoresClimaClave,
        perspectivasMacrozona,
        tresClaves: {
          clima: claveClima,
          impactoAgropecuario: claveImpacto,
          oportunidadPrevencion: claveOportunidad,
        },
        accionesAdn,
        enSintesis,
        rankingTop5,
        comparativoPrecipitacion,
        evolucionSequia,
        ...(ventanaAtencion ? { ventanaAtencion } : {}),
        hallazgosClave: hallazgosClave.map((h) => ({
          tipo: h.tipo,
          titulo: h.titulo,
          descripcion: h.descripcion,
        })),
        kpis,
        resumenMacroRegiones,
      },
      pagina3Clima: {
          notaMetodologica: `Pronóstico de ${diasPronostico} días (${horizonteMeteorologico.desde} al ${horizonteMeteorologico.hasta}) y seguimiento de lluvias observadas al ${droughtPayload.cutoffDate}.`,
          resumenCondiciones: {
            temperaturas: minStation
              ? `${minStation.tmin14d} °C en ${minStation.nombre} (${horizonteMeteorologico.desde} al ${horizonteMeteorologico.hasta})`
              : 'Sin datos térmicos disponibles.',
            precipitacion: maxRainStation
              ? `Hasta ${maxRainStation.ppt14dMm} mm en ${maxRainStation.nombre} (${horizonteMeteorologico.desde} al ${horizonteMeteorologico.hasta})`
              : 'Sin datos de lluvia disponibles.',
            vientos: maxWindStation
              ? `Hasta ${maxWindStation.vientoMax14dKmh} km/h en ${maxWindStation.nombre}`
              : 'Sin datos de viento disponibles.',
            coberturaLluvias: `${allPpts.length} de ${estacionesMapa.length} localidades con datos${sinDatoCountP3 > 0 ? ` (${sinDatoCountP3} sin datos)` : ''}`,
          },
          estacionesMapa,
          bloqueEnfen,
          interpretacionLluvias: p3InterpretacionLluvias,
          interpretacionTemperaturas: p3InterpretacionTemperaturas,
          implicanciasRurales: p3ImplicanciasRurales,
        },
        pagina4Impacto: {
          resumenPastillas: {
            cultivosClave:
              filasTerritoriales.length > 0
                ? Array.from(new Set(filasTerritoriales.map((f) => f.cultivoSistema))).slice(0, 2).join(' · ')
                : 'Sin dato disponible',
            etapaFenologica: `${filasTerritoriales.length} localidades priorizadas`,
            focoAtencion: selectedEntries[0]
              ? `${selectedEntries[0].loc.dto.nombre} (${selectedEntries[0].nivelRiesgo})`
              : 'Sin foco crítico',
            sectorPecuario: `Corte ERA5 ${droughtPayload.cutoffDate}`,
          },
          filasTerritoriales,
          pautasGenerales: filasTerritoriales
            .filter((f) => f.estadoAprobacionRecomendacion === 'Aprobada' && f.recomendacionAprobada)
            .slice(0, 4)
            .map((f) => `${f.oficina}: ${f.recomendacionAprobada}`),
        },
        pagina5Actualidad: {
          noticias: noticiasV2,
          agendaSeguimiento,
        },
      };

      const contenidoBaseCompleto: ContenidoBoletin = {
        titulo: v2.pagina1Portada.titular,
        bajada: v2.pagina1Portada.bajada,
        periodo: periodoEditorial.etiqueta,
        periodoEditorial,
        horizonteMeteorologico,
        fechaCorteDatos,
        hallazgosClave,
        radarTerritorial,
        noticiasRelevantes,
        implicanciasAgenda,
        resumenEjecutivo: {
          panorama: v2.pagina2Ejecutivo.sintesisPanorama,
          fenomenosClave: `Heladas (${trazabilidadPorFenomeno.Heladas.evaluadas}) | Lluvias (${trazabilidadPorFenomeno.Lluvias.evaluadas}) | Sequías (${trazabilidadPorFenomeno.Sequias.evaluadas})`,
          territoriosAtencion:
            selectedEntries.slice(0, 4).map((e) => `${e.loc.dto.nombre} (${e.nivelRiesgo})`).join(', ') ||
            'Sin territorios prioritarios registrados',
          mensajeNegocio: v2.pagina2Ejecutivo.directrizAgencias,
        },
        contextoNacional: {
          enfen: enfenCurado ? `${enfenCurado.comunicado}: ${enfenCurado.estado}` : 'Sin comunicado ENFEN vigente',
          senamhi:
            noticiasRelevantes.find((p) => p.fuente.includes('SENAMHI'))?.titular ||
            'Sin aviso SENAMHI registrado',
          cenepred: 'Evaluación territorial determinística según exposición registrada',
          midagri:
            noticiasRelevantes.find((p) => p.fuente.includes('MIDAGRI'))?.titular ||
            'Sin reporte MIDAGRI registrado',
          sintesis: v2.pagina3Clima.notaMetodologica,
        },
        escenarioTerritorio: {
          altoandino: {
            resumen: resumenMacroRegiones[2]?.sintesis || 'Sin datos disponibles',
            fenomenos: 'Heladas y Sequías (ERA5)',
            impactosAgro: resumenMacroRegiones[2]?.accionADN || 'Sin pauta disponible',
            fuentes: ['Open-Meteo', 'ERA5', 'ClimateRiskEngine'],
          },
          costa: {
            resumen: enfenCurado?.resumen || 'Sin comunicado ENFEN vigente',
            fenomenos: enfenCurado?.estado || 'Sin datos',
            impactosAgro: 'Seguimiento costero sujeto a comunicados oficiales ENFEN',
            fuentes: ['ENFEN'],
          },
          selva: {
            resumen: resumenMacroRegiones[0]?.sintesis || 'Sin datos disponibles',
            fenomenos: 'Lluvias',
            impactosAgro: resumenMacroRegiones[0]?.accionADN || 'Sin pauta disponible',
            fuentes: ['Open-Meteo', 'ClimateRiskEngine'],
          },
        },
        alertas: selectedEntries.slice(0, 6).map((e) => ({
          id: `alt-${e.loc.dto.id}-${e.fenomeno}`,
          localidad: e.loc.dto.nombre,
          fenomeno: e.fenomeno,
          nivel: e.nivelRiesgo,
          horizonte: e.fechaCritica,
          indicador: e.indicadorFisico,
          deteccion: fechaCorteDatos.fechaLegible,
          fuente: e.fuente,
          explicacion: `${e.fenomeno}: ${e.nivelRiesgo} (${e.indicadorFisico})`,
          estado: (riskPriorityScore(e.nivelRiesgo) >= 4 ? 'Alerta activa' : 'En seguimiento') as
            | 'Alerta activa'
            | 'En seguimiento',
          nuevaDesdeUltimoBoletin: riskPriorityScore(e.nivelRiesgo) >= 4,
        })),
        focalizacionAtencion: {
          analisis: v2.metadatos.cobertura.criterioSeleccion,
          oficinasPrioritarias: selectedEntries.slice(0, 5).map((e) => ({
            oficina: e.loc.dto.oficina || `Oficina ${e.loc.dto.nombre}`,
            localidad: e.loc.dto.nombre,
            region: e.loc.dto.departamento,
            nivelRiesgo: e.nivelRiesgo,
            fenomenoPrincipal: e.fenomeno,
          })),
        },
        recomendacionesOficina: filasTerritoriales
          .filter((f) => f.estadoAprobacionRecomendacion === 'Aprobada' && f.recomendacionAprobada)
          .map((f) => ({
            oficina: `${f.oficina} (${f.depto || ''})`,
            territorio: f.fenomeno,
            situacion: `${f.nivelRiesgo} (${f.indicadorFisico})`,
            acciones: [f.recomendacionAprobada!],
          })),
        impactosPorFenomeno: [],
        recomendacionesPersonalizadasTexto:
          'Solo se publican recomendaciones con aprobación técnica e institucional verificada.',
        oportunidadesAcompanamiento: [],
        conclusiones: {
          riesgosPrincipales: selectedEntries.slice(0, 3).map((e) => `${e.loc.dto.nombre}: ${e.fenomeno} (${e.nivelRiesgo})`),
          territoriosAtencion: selectedEntries.slice(0, 4).map((e) => `${e.loc.dto.nombre} (${e.loc.dto.departamento})`),
          accionesClave: v2.pagina4Impacto.pautasGenerales ?? [],
        },
        v2,
      };

      return {
        periodo: periodoEditorial.etiqueta,
        periodoEditorial,
        horizonteMeteorologico,
        fechaCorteDatos,
        fechaGeneracion: hoy.toISOString(),
        localidadesEvaluadas: localidadesEvaluadasTrace.length,
        radarTerritorial,
        noticiasRelevantes,
        hallazgosClave,
        implicanciasAgenda,
        contenidoBaseCompleto,
        v2,
        ...(advertenciaTemporal ? { advertenciaTemporal } : {}),
      };
    }
  }

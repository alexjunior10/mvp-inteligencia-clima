/**
 * Normalizador, Deduplicador y Clasificador Territorial de Fuentes Oficiales — ANDES CLIMA
 * Entregable 3A
 *
 * Responsabilidades:
 * 1. Canonicalizar URLs (normaliza protocolo, host, trailing slash, orden de query params y remueve tracking).
 * 2. Generar hash determinístico de deduplicación combinando URL canónica, institución, título y fecha de publicación.
 * 3. Distinguir fecha de publicación, fecha de consulta, vigencia definida por fuente y próxima revisión editorial.
 * 4. Cruzar publicaciones contra múltiples fenómenos y las 29 localidades únicas monitoreadas.
 * 5. Calcular relevancia sin confundirla jamás con aprobación editorial (toda publicación nueva inicia 'Pendiente').
 */

import crypto from 'node:crypto';
import { DROUGHT_ERA5_DATA } from '../../../data/drought-era5-data';
import { SourceRegistryService } from './source-registry.service';

export type TipoDocumentoFuente =
  | 'Aviso'
  | 'Comunicado'
  | 'Escenario de riesgo'
  | 'Reporte de emergencia'
  | 'Boletin tecnico'
  | 'Nota oficial';

export type EstadoVigenciaPublicacion =
  | 'Vigente'
  | 'Vencido'
  | 'Historico'
  | 'Sin vencimiento definido';

export type EstadoRevisionPublicacion =
  | 'Pendiente'
  | 'Aprobada'
  | 'Rechazada'
  | 'Requiere revision';

export type FenomenoPublicacion = 'Heladas' | 'Lluvias' | 'Sequías' | 'ENSO/FEN';

export interface LocationMatchSeed {
  id: string;
  nombre: string;
  departamento: string;
  provincia?: string;
}

export interface RawExternalPublicationInput {
  institucionId: string;
  institucionNombre?: string;
  titulo: string;
  enlaceOriginal: string;
  tipoDocumento: TipoDocumentoFuente;
  fechaPublicacion: string; // YYYY-MM-DD o DD/MM/YYYY
  fechaConsulta?: string; // ISO
  vigenciaFuente?: string | null; // null si la fuente no define vencimiento
  proximaRevisionEditorial?: string; // YYYY-MM-DD
  ambitoTerritorial: string;
  resumenFuente: string;
  fenomenosExplicitos?: FenomenoPublicacion[];
  localidadesExplicitas?: string[];
  nivelAlertaTexto?: string;
  rawMetadata?: Record<string, unknown>;
}

export interface NormalizedPublicationRecord {
  institucionId: string;
  institucionNombre: string;
  titulo: string;
  enlaceOriginal: string;
  urlCanonica: string;
  hashDedup: string;
  tipoDocumento: TipoDocumentoFuente;
  fenomenos: FenomenoPublicacion[];
  ambitoTerritorial: string;
  localidadesRelacionadas: string[];
  fechaPublicacion: string; // YYYY-MM-DD
  fechaConsulta: string; // ISO
  vigenciaFuente: string | null; // YYYY-MM-DD | null
  proximaRevisionEditorial: string; // YYYY-MM-DD
  estadoVigencia: EstadoVigenciaPublicacion;
  estadoRevision: EstadoRevisionPublicacion; // Siempre 'Pendiente' al ingresar
  resumenFuente: string;
  relevanciaScore: number;
  relevanciaMotivos: string[];
  rawMetadata?: Record<string, unknown>;
}

/**
 * Catálogo base de respaldo para matching territorial (incluye las 15 localidades de Sequías +
 * las localidades base de Heladas/Lluvias que completan las 29 únicas).
 */
export const DEFAULT_29_LOCATION_SEEDS: LocationMatchSeed[] = (() => {
  const map = new Map<string, LocationMatchSeed>();
  const baseHeladasLluvias: LocationMatchSeed[] = [
    { id: 'ayaviri', nombre: 'Ayaviri', departamento: 'Puno', provincia: 'Melgar' },
    { id: 'azangaro', nombre: 'Azángaro', departamento: 'Puno', provincia: 'Azángaro' },
    { id: 'asillo', nombre: 'Asillo', departamento: 'Puno', provincia: 'Azángaro' },
    { id: 'los_morochucos', nombre: 'Los Morochucos', departamento: 'Ayacucho', provincia: 'Cangallo' },
    { id: 'pampas', nombre: 'Pampas', departamento: 'Huancavelica', provincia: 'Tayacaja' },
    { id: 'jauja', nombre: 'Jauja', departamento: 'Junín', provincia: 'Jauja' },
    { id: 'tarma', nombre: 'Tarma', departamento: 'Junín', provincia: 'Tarma' },
    { id: 'panao', nombre: 'Panao', departamento: 'Huánuco', provincia: 'Pachitea' },
    { id: 'aucayacu', nombre: 'Aucayacu', departamento: 'Huánuco', provincia: 'Leoncio Prado' },
    { id: 'jaen', nombre: 'Jaén', departamento: 'Cajamarca', provincia: 'Jaén' },
    { id: 'san_miguel', nombre: 'San Miguel', departamento: 'Cajamarca', provincia: 'San Miguel' },
    { id: 'pichanaki', nombre: 'Pichanaki', departamento: 'Junín', provincia: 'Chanchamayo' },
    { id: 'satipo', nombre: 'Satipo', departamento: 'Junín', provincia: 'Satipo' },
    { id: 'huancayo', nombre: 'Huancayo', departamento: 'Junín', provincia: 'Huancayo' },
    { id: 'huancavelica', nombre: 'Huancavelica', departamento: 'Huancavelica', provincia: 'Huancavelica' },
    { id: 'oxapampa', nombre: 'Oxapampa', departamento: 'Pasco', provincia: 'Oxapampa' },
    { id: 'quillabamba', nombre: 'Quillabamba', departamento: 'Cusco', provincia: 'La Convención' },
  ];

  for (const loc of baseHeladasLluvias) {
    map.set(loc.id, loc);
  }
  for (const d of Object.values(DROUGHT_ERA5_DATA)) {
    if (!map.has(d.info.id)) {
      map.set(d.info.id, {
        id: d.info.id,
        nombre: d.info.distrito,
        departamento: d.info.departamento,
        provincia: d.info.provincia,
      });
    }
  }
  return Array.from(map.values());
})();

export function normalizePlainText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeIsoDate(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const isoPrefix = /^(\d{4}-\d{2}-\d{2})T/.exec(trimmed);
  if (isoPrefix) return isoPrefix[1]!;
  const dm = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (dm) return `${dm[3]}-${dm[2]}-${dm[1]}`;
  return null;
}

/**
 * Canonicaliza una URL para evitar falsos duplicados por variaciones menores
 * (http vs https, www., trailing slash, parámetros de tracking utm_*, orden de query).
 */
export function canonicalizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  try {
    const u = new URL(trimmed);
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    const path = u.pathname.replace(/\/+$/, '') || '/';
    const cleanParams = new URLSearchParams();

    const entries = Array.from(u.searchParams.entries())
      .filter(([k]) => !/^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$)/i.test(k))
      .sort(([a], [b]) => a.localeCompare(b));

    for (const [k, v] of entries) {
      cleanParams.append(k, v);
    }
    const qs = cleanParams.toString();
    return `https://${host}${path}${qs ? `?${qs}` : ''}`;
  } catch {
    return trimmed.toLowerCase().replace(/\/+$/, '');
  }
}

/**
 * Genera el hash SHA-256 de deduplicación usando URL canónica, institución,
 * título normalizado y fecha de publicación ISO.
 */
export function computePublicationDedupHash(input: {
  institucionId: string;
  titulo: string;
  urlOriginal: string;
  fechaPublicacion: string;
}): string {
  const urlCanonica = canonicalizeUrl(input.urlOriginal);
  const inst = normalizePlainText(input.institucionId);
  const tituloNorm = normalizePlainText(input.titulo);
  const fechaIso = normalizeIsoDate(input.fechaPublicacion) || input.fechaPublicacion.trim();

  const payload = `${inst}|${urlCanonica}|${tituloNorm}|${fechaIso}`;
  return crypto.createHash('sha256').update(payload).digest('hex');
}

/**
 * Clasifica el estado de vigencia temporal sin inventar vencimientos.
 */
export function classifyValidityStatus(input: {
  fechaPublicacion: string;
  vigenciaFuente: string | null;
  fechaReferencia?: Date;
}): EstadoVigenciaPublicacion {
  const ref = input.fechaReferencia ?? new Date();
  const refIso = ref.toISOString().slice(0, 10);
  const pubIso = normalizeIsoDate(input.fechaPublicacion);
  const vigIso = normalizeIsoDate(input.vigenciaFuente);

  if (vigIso) {
    return refIso <= vigIso ? 'Vigente' : 'Vencido';
  }

  if (pubIso) {
    const pubDate = new Date(`${pubIso}T12:00:00Z`);
    const ageDays = (ref.getTime() - pubDate.getTime()) / (1000 * 60 * 60 * 24);
    if (ageDays > 60) {
      return 'Historico';
    }
  }

  return 'Sin vencimiento definido';
}

/**
 * Detecta múltiples fenómenos y cruza el ámbito territorial contra las 29 localidades únicas.
 */
export function matchLocalitiesAndPhenomena(input: {
  titulo: string;
  resumen: string;
  ambitoTerritorial: string;
  catalogo29?: LocationMatchSeed[];
  fenomenosExplicitos?: FenomenoPublicacion[];
  localidadesExplicitas?: string[];
}): { localidadesRelacionadas: string[]; fenomenos: FenomenoPublicacion[] } {
  const corpus = normalizePlainText(`${input.titulo} ${input.ambitoTerritorial} ${input.resumen}`);
  const seeds = input.catalogo29 ?? DEFAULT_29_LOCATION_SEEDS;

  const locSet = new Set<string>(input.localidadesExplicitas ?? []);
  for (const loc of seeds) {
    const nombreNorm = normalizePlainText(loc.nombre);
    const deptoNorm = normalizePlainText(loc.departamento);
    const provNorm = loc.provincia ? normalizePlainText(loc.provincia) : '';

    if (
      (nombreNorm && corpus.includes(nombreNorm)) ||
      (provNorm && corpus.includes(provNorm)) ||
      (deptoNorm && corpus.includes(deptoNorm))
    ) {
      locSet.add(loc.id);
    }
  }

  const fenSet = new Set<FenomenoPublicacion>(input.fenomenosExplicitos ?? []);
  if (/(helada|bajas temperaturas|descenso de temperatura|frio nocturno|friaje)/.test(corpus)) {
    fenSet.add('Heladas');
  }
  if (/(lluvia|precipitacion|huaico|desborde|inundacion|granizo|tormenta)/.test(corpus)) {
    fenSet.add('Lluvias');
  }
  if (/(sequia|deficit hidrico|estres hidrico|escasez hidrica|ausencia de lluvias)/.test(corpus)) {
    fenSet.add('Sequías');
  }
  if (/(el nino|la nina|enfen|enso|tsm|nino costero)/.test(corpus)) {
    fenSet.add('ENSO/FEN');
  }

  return {
    localidadesRelacionadas: Array.from(locSet),
    fenomenos: Array.from(fenSet),
  };
}

export type PilarEditorialAndesClima =
  | 'Amenazas climáticas'
  | 'Impacto agropecuario'
  | 'Prevención y respuesta'
  | 'Investigación y adaptación'
  | 'Baja relevancia / No prioritaria';

export interface ClasificacionEditorialAndesClima {
  pilar: PilarEditorialAndesClima;
  relevancia: 'Alta' | 'Media' | 'Baja';
  justificacion: string;
}

/**
 * Clasifica una publicación según los 4 ejes editoriales de ANDES CLIMA
 * sin aprobarla automáticamente.
 */
export function classifyAndesClimaRelevancia(
  titulo: string,
  resumen = '',
  institucion = ''
): ClasificacionEditorialAndesClima {
  const texto = normalizePlainText(`${titulo} ${resumen}`);
  const inst = normalizePlainText(institucion);

  // Descartar explícitamente notas sin vínculo agroclimático ni productivo
  if (
    /(sismo de magnitud|red sismica|sensibilizo a estudiantes|instituciones educativas|transparencia|reglamento de organizacion|tupa|descarga de aguas residuales en el mar)/.test(
      texto
    ) &&
    !/(agro|cultivo|ganad|helada|sequia|lluvia|riego|el nino)/.test(texto)
  ) {
    return {
      pilar: 'Baja relevancia / No prioritaria',
      relevancia: 'Baja',
      justificacion: 'Nota institucional o evento no agroclimático sin incidencia directa en cartera rural.',
    };
  }

  if (
    /(aviso meteorologico|incremento de temperatura|descenso de temperatura|precipitaciones|lluvias intensas|helada|friaje|sequia|deficit hidrico|viento|llovizna|fenomeno el nino|enfen|anomalia termica)/.test(
      texto
    ) ||
    inst.includes('senamhi')
  ) {
    return {
      pilar: 'Amenazas climáticas',
      relevancia: 'Alta',
      justificacion: 'Reporta eventos, avisos meteorológicos o amenazas físicas con incidencia directa en el territorio.',
    };
  }

  if (
    /(prevencion|preparacion|barreras dinamicas|cobertizos|fitotoldos|maquinaria|descolmatacion|gestion del riesgo|emergencia|consejo de recursos hidricos|defensa civil|alerta|monitoreo de quebradas|sistemas de monitoreo|uso del agua para riego|estacion hidroclimatologica)/.test(
      texto
    )
  ) {
    return {
      pilar: 'Prevención y respuesta',
      relevancia: 'Alta',
      justificacion: 'Acciones de prevención, infraestructura de mitigación o preparación frente a eventos extremos.',
    };
  }

  if (
    /(investigacion|mapa de fertilidad|mapa nacional de fertilidad|suelos|bacterias|regenerar|variedades|semilla|tecnologia|innovacion|agrobiodiversidad|laboratorios|mejoramiento|genetica|fibra de alpaca|riego tecnificado)/.test(
      texto
    ) ||
    inst.includes('inia')
  ) {
    return {
      pilar: 'Investigación y adaptación',
      relevancia: 'Media',
      justificacion: 'Aporta conocimiento técnico, adaptación productiva o herramientas de resiliencia agraria.',
    };
  }

  if (
    /(agricultor|productor|cultivo|cosecha|papa|quinua|cafe|cacao|palta|arroz|maiz|ganad|pecuari|leche|queso|alpaca|ovino|vacuno|alimentos|mercados mayoristas|agro|campana agricola|credito agrario|financiamiento rural)/.test(
      texto
    )
  ) {
    return {
      pilar: 'Impacto agropecuario',
      relevancia: 'Media',
      justificacion: 'Informa sobre desempeño productivo, abastecimiento o cadenas agropecuarias relevantes para ADN.',
    };
  }

  return {
    pilar: 'Baja relevancia / No prioritaria',
    relevancia: 'Baja',
    justificacion: 'Sin relación directa comprobable con amenazas climáticas, producción agropecuaria o prevención.',
  };
}

/**
 * Calcula puntaje de relevancia para el boletín sin descartar información nacional clave.
 * Nunca implica aprobación editorial automática.
 */
export function computeRelevanceScore(input: {
  localidadesRelacionadas: string[];
  alcanceNacional: boolean;
  estadoVigencia: EstadoVigenciaPublicacion;
  fenomenos: FenomenoPublicacion[];
  nivelAlertaTexto?: string;
}): { score: number; motivos: string[] } {
  let score = 0;
  const motivos: string[] = [];

  if (input.localidadesRelacionadas.length > 0) {
    score += 40;
    motivos.push(`Impacta ${input.localidadesRelacionadas.length} localidad(es) monitoreada(s) (+40)`);
  }
  if (input.alcanceNacional) {
    score += 30;
    motivos.push('Documento rector de alcance nacional (+30)');
  }
  if (input.estadoVigencia === 'Vigente' || input.estadoVigencia === 'Sin vencimiento definido') {
    score += 20;
    motivos.push(`Estado temporal activo: ${input.estadoVigencia} (+20)`);
  }
  if (input.fenomenos.length > 0) {
    score += 5;
    motivos.push(`Relacionado con fenómenos: ${input.fenomenos.join(', ')} (+5)`);
  }
  if (input.nivelAlertaTexto && /(rojo|naranja|muy alto|alto|emergencia)/i.test(input.nivelAlertaTexto)) {
    score += 10;
    motivos.push('Contiene nivel de alerta elevado o emergencia (+10)');
  }

  return { score, motivos };
}

/**
 * Normaliza una publicación externa preservando trazabilidad completa e inicializando
 * invariablemente `estadoRevision: 'Pendiente'` para revisión editorial humana.
 */
export function normalizeExternalPublication(
  raw: RawExternalPublicationInput,
  refDate = new Date(),
  catalogo29: LocationMatchSeed[] = DEFAULT_29_LOCATION_SEEDS
): NormalizedPublicationRecord {
  const sourceMeta = SourceRegistryService.getSourceById(raw.institucionId);
  const institucionNombre = raw.institucionNombre || sourceMeta?.siglas || raw.institucionId.toUpperCase();
  const urlCanonica = canonicalizeUrl(raw.enlaceOriginal);
  const fechaPublicacionIso = normalizeIsoDate(raw.fechaPublicacion) || refDate.toISOString().slice(0, 10);
  const vigenciaFuenteIso = normalizeIsoDate(raw.vigenciaFuente ?? null);
  const fechaConsulta = raw.fechaConsulta || refDate.toISOString();

  const proximaRevisionDefault = new Date(refDate.getTime() + 14 * 86400 * 1000).toISOString().slice(0, 10);
  const proximaRevisionEditorial =
    normalizeIsoDate(raw.proximaRevisionEditorial) || vigenciaFuenteIso || proximaRevisionDefault;

  const hashDedup = computePublicationDedupHash({
    institucionId: raw.institucionId,
    titulo: raw.titulo,
    urlOriginal: raw.enlaceOriginal,
    fechaPublicacion: fechaPublicacionIso,
  });

  const estadoVigencia = classifyValidityStatus({
    fechaPublicacion: fechaPublicacionIso,
    vigenciaFuente: vigenciaFuenteIso,
    fechaReferencia: refDate,
  });

  const { localidadesRelacionadas, fenomenos } = matchLocalitiesAndPhenomena({
    titulo: raw.titulo,
    resumen: raw.resumenFuente,
    ambitoTerritorial: raw.ambitoTerritorial,
    catalogo29,
    ...(raw.fenomenosExplicitos ? { fenomenosExplicitos: raw.fenomenosExplicitos } : {}),
    ...(raw.localidadesExplicitas ? { localidadesExplicitas: raw.localidadesExplicitas } : {}),
  });

  const alcanceNacional =
    Boolean(sourceMeta?.alcanceNacional) || /nacional|peru|costa y sierra/i.test(raw.ambitoTerritorial);

  const { score, motivos } = computeRelevanceScore({
    localidadesRelacionadas,
    alcanceNacional,
    estadoVigencia,
    fenomenos,
    ...(raw.nivelAlertaTexto ? { nivelAlertaTexto: raw.nivelAlertaTexto } : {}),
  });

  return {
    institucionId: raw.institucionId,
    institucionNombre,
    titulo: raw.titulo.trim(),
    enlaceOriginal: raw.enlaceOriginal.trim(),
    urlCanonica,
    hashDedup,
    tipoDocumento: raw.tipoDocumento,
    fenomenos,
    ambitoTerritorial: raw.ambitoTerritorial.trim(),
    localidadesRelacionadas,
    fechaPublicacion: fechaPublicacionIso,
    fechaConsulta,
    vigenciaFuente: vigenciaFuenteIso,
    proximaRevisionEditorial,
    estadoVigencia,
    estadoRevision: 'Pendiente', // Invariante: toda nueva publicación requiere revisión editorial humana
    resumenFuente: raw.resumenFuente.trim(),
    relevanciaScore: score,
    relevanciaMotivos: motivos,
    ...(raw.rawMetadata ? { rawMetadata: raw.rawMetadata } : {}),
  };
}

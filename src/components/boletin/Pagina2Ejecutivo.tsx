import React, { useMemo } from "react";
import {
  CloudRain,
  Sprout,
  ShieldCheck,
  MapPin,
  Users,
  Droplets,
  CalendarCheck2,
  Lightbulb,
  Sun,
  BarChart3,
  Mountain,
} from "lucide-react";
import { geoMercator, geoPath } from "d3-geo";
import { BoletinHeaderInterior } from "./BoletinHeaderInterior";
import { BoletinFooter } from "./BoletinFooter";
import { FlorAndina } from "./FlorAndina";
import peruDepartments from "@/data/peru-departments.json";
import type { Boletin } from "@/lib/boletines-store";
import type { PerspectivaMacrozonaV2 } from "@/lib/boletin-contract-v2";
import type { RiskLevel } from "@/lib/climate-data";
import {
  MACROZONAS_EDITORIALES_CONFIG,
  resolveMacrozonaEditorial,
  type MacrozonaEditorialId,
} from "@/lib/macrozone-editorial-config";

interface Pagina2Props {
  boletin: Boletin;
  editable?: boolean;
  onChange?: (campo: string, valor: any) => void;
  totalPaginas?: number;
}

function getRiskOrder(nivel: string): number {
  const n = nivel.toLowerCase();
  if (n.includes("muy alto") || n.includes("crític")) return 5;
  if (n.includes("alto")) return 4;
  if (n.includes("medio") || n.includes("moderado")) return 3;
  if (n.includes("muy bajo")) return 1;
  if (n.includes("bajo")) return 2;
  return 0;
}

function getRiskPalette(nivel: string): {
  bg: string;
  text: string;
  bar: string;
  barPct: number;
} {
  const n = nivel.toLowerCase();
  if (n.includes("muy alto") || n.includes("crític")) {
    return { bg: "#FFC4E1", text: "#8C0A3E", bar: "#FF287A", barPct: 92 };
  }
  if (n.includes("alto")) {
    return { bg: "#FFE4D6", text: "#9A3412", bar: "#F97316", barPct: 74 };
  }
  if (n.includes("medio") || n.includes("moderado")) {
    return { bg: "#FAE2B5", text: "#78350F", bar: "#EAB308", barPct: 56 };
  }
  if (n.includes("sin datos") || n.includes("no calibrado")) {
    return { bg: "#F1F5F9", text: "#475569", bar: "#94A3B8", barPct: 18 };
  }
  return { bg: "#D7E6CE", text: "#14532D", bar: "#009C00", barPct: 38 };
}

function IlustracionImpactoAgro() {
  return (
    <svg viewBox="0 0 64 42" className="w-14 h-9 shrink-0" aria-hidden="true">
      <ellipse cx="22" cy="30" rx="11" ry="7" fill="#D9A05B" stroke="#8C5A2B" strokeWidth="1.2" />
      <ellipse cx="34" cy="32" rx="9" ry="6" fill="#E6B87D" stroke="#8C5A2B" strokeWidth="1.2" />
      <circle cx="19" cy="29" r="1" fill="#8C5A2B" />
      <circle cx="25" cy="31" r="1" fill="#8C5A2B" />
      <path d="M44 35 V15 M44 25 C38 22 36 16 39 12 C43 14 45 19 44 25 Z M44 21 C50 18 52 12 49 8 C45 10 43 15 44 21 Z" fill="#009C00" stroke="#007A00" strokeWidth="1" />
    </svg>
  );
}

function MiniIlustracionAccion({ categoria }: { categoria: "agua" | "proteccion" | "seguimiento" }) {
  if (categoria === "agua") {
    return (
      <svg viewBox="0 0 58 38" className="w-13 h-9 shrink-0" aria-hidden="true">
        <rect x="10" y="12" width="38" height="20" rx="4" fill="#EAF8FF" stroke="#003462" strokeWidth="1.3" />
        <rect x="8" y="9" width="42" height="4" rx="2" fill="#00C8FF" />
        <path d="M13 23 Q21 19 29 23 T45 23" fill="none" stroke="#0086B8" strokeWidth="2" strokeLinecap="round" />
        <path d="M29 15 C27 18 26 19.5 26 20.5 a3 3 0 0 0 6 0 c0-1-1-2.5-3-5.5z" fill="#003462" />
      </svg>
    );
  }
  if (categoria === "proteccion") {
    return (
      <svg viewBox="0 0 58 38" className="w-13 h-9 shrink-0" aria-hidden="true">
        <path d="M4 33 Q29 28 54 33" fill="none" stroke="#009C00" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M14 31 V19 M14 24 C10 22 8 18 10 15 C13 16 15 19 14 24 Z" fill="#009C00" />
        <rect x="27" y="19" width="16" height="9" rx="3" fill="#FAE2B5" stroke="#8C5A2B" strokeWidth="1.2" />
        <path d="M27 21 L24 13 L28 13 L30 19" fill="#FAE2B5" stroke="#8C5A2B" strokeWidth="1.2" strokeLinejoin="round" />
        <line x1="30" y1="28" x2="30" y2="32" stroke="#8C5A2B" strokeWidth="1.6" />
        <line x1="40" y1="28" x2="40" y2="32" stroke="#8C5A2B" strokeWidth="1.6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 58 38" className="w-13 h-9 shrink-0" aria-hidden="true">
      <path d="M8 30 C16 22 26 31 36 19 C42 13 47 14 51 16" fill="none" stroke="#FFD000" strokeWidth="2.8" strokeLinecap="round" strokeDasharray="3.5 2.5" />
      <circle cx="9" cy="29" r="3" fill="#003462" />
      <path d="M41 7 a6.5 6.5 0 0 1 6.5 6.5 c0 4.5-6.5 11.5-6.5 11.5 s-6.5-7-6.5-11.5 A6.5 6.5 0 0 1 41 7 z" fill="#FF287A" />
      <circle cx="41" cy="13.5" r="2.2" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * PÁGINA 2: PANORAMA EJECUTIVO Y PERSPECTIVA AGROCLIMÁTICA TERRITORIAL
 * Rediseño editorial conforme a Referencia A y Manual de Identidad 2021 de Caja Los Andes.
 * 6 bloques interrelacionados:
 * A. Mensaje clave del periodo (protagonista visual con fotografía rural peruana)
 * B. 3 Claves del periodo (B1 Clima con unidad/ámbito/estado epistémico · B2 Impacto · B3 Oportunidad)
 * C. Perspectiva agroclimática por macrozona (Sur Altoandino, Centro, Norte — diferenciadas)
 * D. Foco territorial (Mapa D3 geográfico real de Perú + Ranking Top 5 + Cobertura explícita)
 * E. ¿Qué recomendamos al ADN? (Gestión hídrica, Protección cultivos/ganado, Seguimiento territorial)
 * F. En síntesis (Franja azul institucional de cierre)
 */
export function Pagina2Ejecutivo({ boletin, totalPaginas = 6 }: Pagina2Props) {
  const c = boletin.contenido;
  const v2 = c.v2?.pagina2Ejecutivo;
  const v2Meta = c.v2?.metadatos;
  const cobertura = v2Meta?.cobertura;

  const periodoLabel =
    v2Meta?.periodoEditorial?.etiqueta ||
    c.periodoEditorial?.etiqueta ||
    c.periodo ||
    "Período sin especificar";
  const edicionLabel =
    c.v2?.pagina1Portada?.numeroEdicion ||
    v2Meta?.codigo ||
    boletin.numero ||
    "Sin edición";

  const locEvaluadas = cobertura?.localidadesEvaluadas ?? [];
  const totalEvaluadas = cobertura?.totalEvaluadas ?? locEvaluadas.length;
  const conDatosCount = locEvaluadas.filter((l) => l.estadoDato === "Disponible").length;
  const sinDatosCount = locEvaluadas.filter((l) => l.estadoDato === "Sin datos").length;
  const noCalibradasCount = locEvaluadas.filter((l) => l.estadoDato === "No calibrado").length;

  const estaciones = c.v2?.pagina3Clima?.estacionesMapa ?? [];
  const filasTerritoriales = c.v2?.pagina4Impacto?.filasTerritoriales ?? [];
  const kpis = v2?.kpis ?? [];

  // BLOQUE A: Mensaje clave del periodo
  const tituloMensajeClave =
    v2?.tituloMensajeClave ||
    (filasTerritoriales[0]
      ? `${filasTerritoriales[0].nombre}: atención prioritaria en ${filasTerritoriales[0].fenomeno}`
      : "Panorama agroclimático territorial del periodo");
  const mensajeClave =
    v2?.sintesisPanorama ||
    c.resumenEjecutivo?.panorama ||
    "Sin síntesis ejecutiva disponible para este período.";

  // BLOQUE B: 3 Claves del periodo (siempre compacto en 2 métricas principales + franja secundaria opcional)
  const { indicadoresB1, indicadoresSecundarios } = useMemo(() => {
    if (v2?.indicadoresClimaClave && v2.indicadoresClimaClave.length > 0) {
      return {
        indicadoresB1: v2.indicadoresClimaClave.slice(0, 4),
        indicadoresSecundarios: [] as Array<{ id: string; etiqueta: string; valor: string; unidad?: string | undefined }>,
      };
    }
    const mapped = kpis.map((k) => ({
      id: k.id,
      etiqueta: k.etiqueta,
      valor: k.valor,
      unidad: k.unidad,
      ambitoTerritorial: k.localidad,
      periodoReferencia: k.horizonte,
      fuente: k.fuente,
      tipoEvidencia: "PRONOSTICADO" as const,
    }));
    const priorityIds = new Set(["tmin", "lluvia"]);
    const primarios = mapped.filter((m) => priorityIds.has(m.id));
    const principales = (primarios.length > 0 ? primarios : mapped).slice(0, 2);
    const principalesIds = new Set(principales.map((p) => p.id));
    const secundarios = mapped.filter((m) => !principalesIds.has(m.id));
    return {
      indicadoresB1: principales,
      indicadoresSecundarios: secundarios,
    };
  }, [v2?.indicadoresClimaClave, kpis]);

  const claveImpacto =
    v2?.tresClaves?.impactoAgropecuario ||
    "Exposición potencial diferenciada en pastos, cultivos y disponibilidad hídrica, sin confirmar daños consumados.";

  const claveOportunidad =
    v2?.tresClaves?.oportunidadPrevencion ||
    "Priorizar el monitoreo de lluvias y disponibilidad hídrica en localidades con mayor criticidad.";

  // BLOQUE C: Perspectiva agroclimática por macrozona (usa perspectivasMacrozona o deriva en vivo desde estaciones/filas si es un boletín antiguo)
  const perspectivas: PerspectivaMacrozonaV2[] = useMemo(() => {
    if (v2?.perspectivasMacrozona && v2.perspectivasMacrozona.length > 0) {
      return v2.perspectivasMacrozona;
    }

    if ((v2?.resumenMacroRegiones?.length ?? 0) > 0 && (estaciones.length > 0 || filasTerritoriales.length > 0)) {
      const order: MacrozonaEditorialId[] = ["sur_altoandino", "centro", "norte"];
      const built = order.map((mId) => {
        const cfg = MACROZONAS_EDITORIALES_CONFIG[mId];
        const ests = estaciones.filter(
          (e) => resolveMacrozonaEditorial({ id: e.localidadId, departamento: e.depto }).macrozonaId === mId
        );
        const filasM = filasTerritoriales.filter(
          (f) => resolveMacrozonaEditorial({ id: f.localidadId, departamento: f.depto }).macrozonaId === mId
        );
        const tracesM = locEvaluadas.filter(
          (t) => resolveMacrozonaEditorial({ id: t.localidadId }).macrozonaId === mId
        );
        const ppts = ests.filter((e) => typeof e.ppt14dMm === "number");
        const tmins = ests.filter((e) => typeof e.tmin14d === "number");
        const minPptEst = ppts.length > 0 ? ppts.reduce((a, b) => (b.ppt14dMm! < a.ppt14dMm! ? b : a)) : null;
        const maxPptEst = ppts.length > 0 ? ppts.reduce((a, b) => (b.ppt14dMm! > a.ppt14dMm! ? b : a)) : null;
        const minTminEst = tmins.length > 0 ? tmins.reduce((a, b) => (b.tmin14d! < a.tmin14d! ? b : a)) : null;

        const sequiaRows = filasM
          .filter((f) => f.fenomeno === "Sequías")
          .sort((a, b) => getRiskOrder(b.nivelRiesgo) - getRiskOrder(a.nivelRiesgo));
        const topSeq = sequiaRows[0];

        const totalLocs = Math.max(tracesM.length, ests.length, mId === "sur_altoandino" ? 15 : mId === "centro" ? 12 : 2);
        const conCrit = tracesM.filter((t) => t.estadoDato === "Disponible").length || filasM.length;
        const sinCrit = Math.max(0, totalLocs - conCrit);

        return {
          macrozonaId: mId,
          nombre: cfg.nombre,
          esFocoPrincipal: mId === "sur_altoandino" ? sequiaRows.length > 0 : false,
          fenomenosPrioritarios: cfg.fenomenosPrioritarios,
          condicionObservada: topSeq
            ? `Histórico de sequías: ${topSeq.nombre} (${topSeq.nivelRiesgo}, ${topSeq.indicadorFisico}).`
            : `Sin historial de sequía calibrado en ${cfg.nombre}.`,
          perspectivaPeriodo:
            mId === "sur_altoandino" && topSeq
              ? `En ${cfg.nombre} destaca ${topSeq.nombre} (${topSeq.nivelRiesgo} en Sequías)${
                  minPptEst && maxPptEst
                    ? `, con lluvias pronosticadas entre ${minPptEst.ppt14dMm} mm (${minPptEst.nombre}) y ${maxPptEst.ppt14dMm} mm (${maxPptEst.nombre})`
                    : ""
                }${minTminEst ? ` y mínima de ${minTminEst.tmin14d} °C.` : "."}`
              : minPptEst && maxPptEst
                ? `Pronóstico a 14 días prevé lluvias entre ${minPptEst.ppt14dMm} mm (${minPptEst.nombre}) y ${maxPptEst.ppt14dMm} mm (${maxPptEst.nombre})${
                    minTminEst ? `, con mínima de ${minTminEst.tmin14d} °C en ${minTminEst.nombre}` : ""
                  }; aún sin puntaje de riesgo calibrado.`
                : "En seguimiento meteorológico.",
          resumenLluvias:
            minPptEst && maxPptEst
              ? `Pronóstico (14 d): lluvias entre ${minPptEst.ppt14dMm} mm (${minPptEst.nombre}) y ${maxPptEst.ppt14dMm} mm (${maxPptEst.nombre}) en ${ppts.length}/${totalLocs} loc.`
              : "Sin pronóstico de lluvias disponible.",
          resumenSequias: topSeq
            ? `Histórico de sequías: ${sequiaRows
                .slice(0, 3)
                .map((r) => `${r.nombre} (${r.nivelRiesgo})`)
                .join(", ")}.`
            : "Sin historial de sequía calibrado.",
          indicadoresRespaldo: [],
          localidadesSeguimiento:
            sequiaRows.length > 0
              ? sequiaRows.slice(0, 3).map((r) => `${r.nombre} (${r.nivelRiesgo})`)
              : maxPptEst
                ? [maxPptEst.nombre, ...(minPptEst && minPptEst !== maxPptEst ? [minPptEst.nombre] : [])]
                : [],
          implicanciasAgropecuarias: null,
          limitacionesInformacion:
            sinCrit > 0
              ? `${sinCrit} de ${totalLocs} localidades aún sin puntaje de riesgo calibrado.`
              : "Cobertura histórica de sequías disponible; heladas y lluvias por calibrar.",
          estadisticasCobertura: {
            totalLocalidades: totalLocs,
            conCriticidadCalculada: conCrit,
            conPronosticoDisponible: ppts.length,
            sinDatosCriticidad: sinCrit,
            noCalibradas: 0,
            pendientesConfirmacionMacrozona: [],
          },
        } satisfies PerspectivaMacrozonaV2;
      });
      if (!built.some((b) => b.esFocoPrincipal) && built[0]) {
        built[0].esFocoPrincipal = true;
      }
      return built;
    }

    return (v2?.resumenMacroRegiones ?? []).map((m, idx) => ({
      macrozonaId: m.macroRegion.toLowerCase().includes("norte")
        ? "norte"
        : m.macroRegion.toLowerCase().includes("centro")
          ? "centro"
          : "sur_altoandino",
      nombre: m.macroRegion,
      esFocoPrincipal: idx === 2 || m.nivelAgregado === "Riesgo Alto",
      fenomenosPrioritarios: m.macroRegion.toLowerCase().includes("sur") ? ["Lluvias", "Sequías"] : ["Lluvias"],
      condicionObservada: m.sintesis,
      perspectivaPeriodo: m.sintesis,
      resumenLluvias: m.sintesis,
      resumenSequias: m.accionADN,
      indicadoresRespaldo: [],
      localidadesSeguimiento: m.oficinasClave,
      implicanciasAgropecuarias: null,
      limitacionesInformacion: "Basado en síntesis macro-regional disponible.",
      estadisticasCobertura: {
        totalLocalidades: 0,
        conCriticidadCalculada: 0,
        conPronosticoDisponible: 0,
        sinDatosCriticidad: 0,
        noCalibradas: 0,
        pendientesConfirmacionMacrozona: [],
      },
    }));
  }, [v2?.perspectivasMacrozona, v2?.resumenMacroRegiones, estaciones, filasTerritoriales, locEvaluadas]);

  const macroFoco = perspectivas.find((p) => p.esFocoPrincipal) ?? perspectivas[0];
  const macroSecundarias = perspectivas.filter((p) => p !== macroFoco);

  // BLOQUE D: Top 5 localidades válidas desde ClimateRiskEngine / filasTerritoriales (sin inventar ni rellenar con "Sin datos")
  const rankingTop5 = useMemo(() => {
    if (v2?.rankingTop5 && v2.rankingTop5.length > 0) {
      return v2.rankingTop5.slice(0, 5).map((r) => ({
        id: r.localidadId,
        nombre: r.nombre,
        depto: r.departamento,
        fenomeno: r.fenomeno,
        nivel: r.nivelRiesgo as RiskLevel | string,
        indicador: r.indicadorCorto,
      }));
    }

    const validFilas = filasTerritoriales
      .filter((f) => {
        const n = f.nivelRiesgo.toLowerCase();
        return !n.includes("sin datos") && !n.includes("no calibrado");
      })
      .sort((a, b) => getRiskOrder(b.nivelRiesgo) - getRiskOrder(a.nivelRiesgo))
      .slice(0, 5)
      .map((f) => ({
        id: f.localidadId,
        nombre: f.nombre,
        depto: f.depto || "",
        fenomeno: f.fenomeno,
        nivel: f.nivelRiesgo as RiskLevel | string,
        indicador: f.indicadorFisico,
      }));

    if (validFilas.length > 0) return validFilas;

    return (c.radarTerritorial ?? [])
      .filter((r) => !String(r.nivelRiesgo).toLowerCase().includes("sin datos"))
      .slice(0, 5)
      .map((r) => ({
        id: r.localidadId,
        nombre: r.nombre,
        depto: r.region || "",
        fenomeno: r.fenomeno,
        nivel: r.nivelRiesgo,
        indicador: r.indicador,
      }));
  }, [v2?.rankingTop5, filasTerritoriales, c.radarTerritorial]);

  // BLOQUE D: Mapa D3 geográfico real de Perú (misma proyección confiable de Pagina3Clima)
  const mapSvgW = 192;
  const mapSvgH = 186;
  const { deptPaths, plottedStations, topLabelCallouts } = useMemo(() => {
    const proj = geoMercator()
      .center([-75.2, -9.3])
      .scale(665)
      .translate([mapSvgW / 2 - 14, mapSvgH / 2 + 2]);
    const pathGen = geoPath().projection(proj);

    const focusDeptSet = new Set(
      rankingTop5.map((r) => r.depto.toUpperCase()).filter(Boolean)
    );

    const depts = ((peruDepartments as any).features || []).map((feat: any) => {
      const name = String(feat.properties?.NOMBDEP || feat.properties?.name || "").toUpperCase();
      return {
        name,
        isFocusDept: focusDeptSet.has(name),
        path: pathGen(feat) || "",
      };
    });

    const rankById = new Map(rankingTop5.map((r, i) => [r.id.toLowerCase(), { rank: i + 1, ...r }]));
    const rankByName = new Map(rankingTop5.map((r, i) => [r.nombre.toLowerCase(), { rank: i + 1, ...r }]));
    const traceMap = new Map(locEvaluadas.map((t) => [t.localidadId.toLowerCase(), t]));

    const pts = estaciones
      .filter((e) => Number.isFinite(e.lat) && Number.isFinite(e.lng))
      .map((e) => {
        const xy = proj([e.lng, e.lat]);
        if (!xy) return null;
        const rInfo =
          rankById.get(e.localidadId.toLowerCase()) || rankByName.get(e.nombre.toLowerCase());
        const trace = traceMap.get(e.localidadId.toLowerCase());
        const tieneCriticidad = trace ? trace.estadoDato === "Disponible" : Boolean(rInfo);
        const color = rInfo
          ? getRiskPalette(String(rInfo.nivel)).bar
          : tieneCriticidad
            ? "#009C00"
            : "#94A3B8";
        return {
          id: e.localidadId,
          nombre: e.nombre,
          x: xy[0],
          y: xy[1],
          rank: rInfo?.rank ?? null,
          nivel: rInfo?.nivel ?? (tieneCriticidad ? "Bajo" : "Sin datos"),
          color,
          tieneCriticidad,
        };
      })
      .filter((p): p is NonNullable<typeof p> => Boolean(p));

    // Etiquetas no superpuestas a la derecha para Top 5
    const topPts = pts
      .filter((p) => p.rank !== null)
      .sort((a, b) => a.y - b.y);
    const callouts = topPts.map((p, idx) => {
      const targetY = Math.max(15, Math.min(mapSvgH - 14, 72 + idx * 20));
      return {
        ...p,
        labelX: 132,
        labelY: targetY,
      };
    });

    return {
      deptPaths: depts,
      plottedStations: pts,
      topLabelCallouts: callouts,
    };
  }, [estaciones, rankingTop5, locEvaluadas]);

  // BLOQUE E: ¿Qué recomendamos al ADN?
  const accionesAdn =
    v2?.accionesAdn && v2.accionesAdn.length > 0
      ? v2.accionesAdn.slice(0, 3)
      : [
          {
            categoria: "agua" as const,
            titulo: "Gestión del recurso hídrico",
            detalle: `Verificar disponibilidad y almacenamiento de agua en ${
              rankingTop5
                .slice(0, 3)
                .map((r) => r.nombre)
                .join(", ") || "localidades priorizadas"
            }.`,
            esAprobadaInstitucional: false,
          },
          {
            categoria: "proteccion" as const,
            titulo: "Protección de cultivos y ganado",
            detalle:
              "Considerar medidas preventivas en campo ante episodios de lluvias intensas o descensos térmicos previstos.",
            esAprobadaInstitucional: false,
          },
          {
            categoria: "seguimiento" as const,
            titulo: "Seguimiento territorial",
            detalle: `Priorizar visitas y monitoreo en las localidades del ranking según evolución de indicadores.`,
            esAprobadaInstitucional: false,
          },
        ];
  const hayRecomendacionesAprobadas =
    accionesAdn.length > 0 && accionesAdn.every((a) => Boolean(a.esAprobadaInstitucional));

  // BLOQUE F: En síntesis
  const enSintesisTexto =
    v2?.enSintesis ||
    c.resumenEjecutivo?.mensajeNegocio ||
    "Mantener vigilancia activa diferenciada por macrozona y acompañar preventivamente a los productores expuestos.";

  return (
    <section className="hoja-a4 flex flex-col justify-between bg-white relative overflow-hidden select-none">
      {/* Cabecera Institucional */}
      <BoletinHeaderInterior
        pagina={2}
        totalPaginas={totalPaginas}
        edicion={edicionLabel}
        periodo={periodoLabel}
      />

      {/* Cuerpo Editorial de 6 Bloques */}
      <div className="flex-1 flex flex-col justify-between py-0.5 space-y-1.5 min-h-0">
        {/* Título de Sección */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <span
              className="size-7 rounded-full flex items-center justify-center font-black text-white text-xs shrink-0"
              style={{ backgroundColor: "#00C8FF" }}
            >
              2
            </span>
            <div>
              <h2
                className="text-base print:text-[15px] font-black tracking-tight leading-none"
                style={{
                  color: "#003462",
                  fontFamily: "var(--font-heading, 'Haptic', 'Outfit', sans-serif)",
                }}
              >
                Panorama Ejecutivo
              </h2>
              <p className="text-[11.5px] print:text-[10.2px] text-[#5C5C58] font-medium mt-0.5">
                Síntesis climática, foco territorial y orientaciones clave para Riesgos y ADN
              </p>
            </div>
          </div>
          <FlorAndina size={15} color="#FFD000" />
        </div>

        {/* BLOQUE A: MENSAJE CLAVE DEL PERIODO */}
        <div
          className="relative rounded-xl overflow-hidden shrink-0 grid grid-cols-[1.78fr_1fr] min-h-[78px] border border-[#003462]/15"
          style={{ backgroundColor: "#003462" }}
        >
          <div className="px-3 py-2 flex items-center gap-2.5 z-10">
            <div className="shrink-0 flex flex-col items-center justify-center text-center w-[70px] pr-2 border-r border-white/20">
              <span className="size-6 rounded-full bg-white/15 flex items-center justify-center mb-1">
                <Sprout className="size-3.5 text-[#FFD000]" />
              </span>
              <span className="text-[10.2px] font-extrabold leading-tight text-white">
                Mensaje clave del periodo
              </span>
            </div>
            <div className="min-w-0 space-y-0.5">
              <div
                className="text-[11.5px] print:text-[11px] font-black leading-snug"
                style={{ color: "#FFD000" }}
              >
                {tituloMensajeClave}
              </div>
              <p className="text-[9.6px] print:text-[9.2px] text-white/95 leading-snug line-clamp-4">
                {mensajeClave}
              </p>
            </div>
          </div>

          <div className="relative min-h-[78px] bg-[#00284D]">
            <img
              src="/images/boletin/hero-agricultor-riego.jpg"
              alt="Productor agropecuario peruano en parcela altoandina"
              className="w-full h-full object-cover object-center"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = "/images/boletin/asesor-persona-rural.png";
              }}
            />
            <div className="absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-[#003462] via-[#003462]/60 to-transparent" />
          </div>
        </div>

        {/* BLOQUE B: 3 CLAVES DEL PERIODO */}
        <div className="shrink-0 space-y-1">
          <div className="flex items-center gap-1.5">
            <BarChart3 className="size-3.5 text-[#0086B8]" />
            <h3 className="text-[12px] font-black uppercase tracking-wide text-[#003462]">
              3 Claves del periodo
            </h3>
          </div>

          <div className="grid grid-cols-3 gap-2 items-stretch">
            {/* B1. Clima (Indicadores con unidad, ámbito, periodo y condición epistémica) */}
            <div className="rounded-xl p-2 bg-[#EAF8FF] border border-[#BDE8FB] flex flex-col justify-between space-y-1">
              <div className="flex items-center gap-1.5">
                <span
                  className="size-5 rounded-full flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: "#00C8FF" }}
                >
                  <CloudRain className="size-3" />
                </span>
                <span className="text-[12px] font-black text-[#003462]">Clima</span>
              </div>
              {indicadoresB1.length >= 3 ? (
                <div className="grid grid-cols-2 gap-1 flex-1">
                  {indicadoresB1.map((ind) => (
                    <div
                      key={ind.id}
                      className="rounded-lg bg-white/90 px-1.5 py-1 flex flex-col justify-between"
                    >
                      <div className="flex items-baseline justify-between gap-1">
                        <span className="text-[12px] font-black text-[#003462] tabular-nums leading-none">
                          {ind.valor}
                          {ind.unidad ? ` ${ind.unidad}` : ""}
                        </span>
                        <span className="text-[8.5px] font-bold uppercase text-[#0086B8]">
                          {ind.tipoEvidencia === "ANOMALIA_HISTORICA" ? "Histórico" : "Pron."}
                        </span>
                      </div>
                      <div className="text-[9px] font-bold text-[#1F2328] leading-tight mt-0.5">
                        {ind.etiqueta} · {ind.ambitoTerritorial}
                      </div>
                      <div className="text-[8.5px] text-[#5C5C58] leading-tight">
                        {ind.periodoReferencia}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-1 flex-1 flex flex-col justify-center">
                  {indicadoresB1.length > 0 ? (
                    indicadoresB1.map((ind) => (
                      <div
                        key={ind.id}
                        className="rounded-lg bg-white/90 px-2 py-1 flex items-center justify-between gap-2"
                      >
                        <div className="text-[13.5px] print:text-[11.5px] font-black text-[#003462] tabular-nums leading-none shrink-0">
                          {ind.valor}
                          {ind.unidad ? ` ${ind.unidad}` : ""}
                        </div>
                        <div className="min-w-0 text-right">
                          <div className="text-[10.8px] font-bold text-[#1F2328] leading-tight">
                            {ind.etiqueta} ({ind.ambitoTerritorial})
                          </div>
                          <div className="text-[9.8px] text-[#5C5C58] leading-tight">
                            {ind.tipoEvidencia === "ANOMALIA_HISTORICA" ? "Histórico" : "Pronóstico"} · {ind.periodoReferencia}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg bg-white/85 px-2 py-1.5 text-[10.8px] text-[#64748B]">
                      Sin indicadores meteorológicos cuantitativos registrados para este período.
                    </div>
                  )}
                </div>
              )}
              {indicadoresSecundarios.length > 0 && (
                <div className="pt-1 border-t border-[#BDE8FB] flex flex-wrap items-center justify-between gap-x-2 text-[10.2px] text-[#003462]">
                  {indicadoresSecundarios.map((sec) => (
                    <span key={sec.id} className="font-semibold">
                      <span className="text-[#5C5C58] font-medium">{sec.etiqueta}:</span>{" "}
                      <strong>
                        {sec.valor}
                        {sec.unidad ? ` ${sec.unidad}` : ""}
                      </strong>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* B2. Impacto agropecuario + Evolución ERA5 30/60/90d (solo si hay serie válida) */}
            <div
              className="rounded-xl p-2 border border-[#F2D399] flex flex-col justify-between space-y-1"
              style={{ backgroundColor: "rgba(250, 226, 181, 0.48)" }}
            >
              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  className="size-5 rounded-full flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: "#D97706" }}
                >
                  <Sprout className="size-3" />
                </span>
                <span className="text-[12px] font-black text-[#003462]">Impacto agropecuario</span>
              </div>
              <div className="flex-1 flex items-center gap-2">
                <IlustracionImpactoAgro />
                <p className="text-[9.8px] print:text-[10.8px] text-[#1F2328] leading-snug">
                  {claveImpacto}
                </p>
              </div>
              {v2?.evolucionSequia && v2.evolucionSequia.length > 0 && (
                <div className="rounded-lg bg-white/80 px-2 py-1 border border-[#F2D399]/70 space-y-0.5">
                  <div className="text-[9.8px] font-black uppercase text-[#9A3412] tracking-wide">
                    Evolución de sequía (30 / 60 / 90 d)
                  </div>
                  {v2.evolucionSequia.slice(0, 2).map((ev) => (
                    <div key={ev.localidadId} className="flex items-center justify-between gap-1 text-[8.8px] tabular-nums">
                      <span className="font-bold text-[#003462] truncate">{ev.nombre}</span>
                      <span className="text-[#475569] shrink-0">
                        {ev.d30 ?? "N/D"}% · {ev.d60 ?? "N/D"}% · {ev.d90 ?? "N/D"}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* B3. Oportunidad + Ventana de atención */}
            <div
              className="rounded-xl p-2 border border-[#B8D4A8] flex flex-col justify-between space-y-1"
              style={{ backgroundColor: "rgba(215, 230, 206, 0.58)" }}
            >
              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  className="size-5 rounded-full flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: "#009C00" }}
                >
                  <ShieldCheck className="size-3" />
                </span>
                <span className="text-[12px] font-black text-[#003462]">Oportunidad</span>
              </div>
              <div className="flex-1 flex items-center gap-2">
                <CalendarCheck2 className="size-6 text-[#009C00] shrink-0" />
                <p className="text-[9.8px] print:text-[10.8px] text-[#1F2328] leading-snug">
                  {claveOportunidad}
                </p>
              </div>
              {v2?.ventanaAtencion && (
                <div className="rounded-lg bg-white/80 px-2 py-1 border border-[#B8D4A8]/80 text-[9.8px] text-[#14532D] leading-tight">
                  <strong className="uppercase">Ventana ({v2.ventanaAtencion.fenomeno}):</strong>{" "}
                  {v2.ventanaAtencion.horizonte.desde} a {v2.ventanaAtencion.horizonte.hasta} ·{" "}
                  {v2.ventanaAtencion.localidades.slice(0, 2).join(", ")}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* BLOQUE C: PERSPECTIVA AGROCLIMÁTICA POR MACROZONA */}
        <div className="rounded-xl border border-[#DCE8F2] bg-[#FAFDFE] p-1.5 shrink-0 space-y-1">
          <div className="flex items-center justify-between gap-2 border-b border-[#E5EEF5] pb-0.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <Mountain className="size-3.5 text-[#003462] shrink-0" />
              <h3 className="text-[11px] font-black text-[#003462] truncate">
                Perspectiva agroclimática por macrozona
              </h3>
              {macroFoco && (
                <span
                  className="rounded-full px-2 py-0.5 text-[9px] font-extrabold text-[#003462] shrink-0"
                  style={{ backgroundColor: "#FFD000" }}
                >
                  Foco: {macroFoco.nombre}
                </span>
              )}
            </div>
            {macroFoco && (
              <div className="flex items-center gap-2 text-[9px] text-[#5C5C58] shrink-0">
                <span>Prioritarios:</span>
                {macroFoco.fenomenosPrioritarios.map((f) => (
                  <span key={f} className="inline-flex items-center gap-0.5 font-bold text-[#003462]">
                    {f === "Sequías" ? (
                      <Sun className="size-2.5 text-[#D97706]" />
                    ) : (
                      <CloudRain className="size-2.5 text-[#0086B8]" />
                    )}
                    {f}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Macrozona foco principal + sub-tarjetas Lluvias / Sequías */}
          {macroFoco ? (
            <div className="grid grid-cols-[1.3fr_1fr_1fr] gap-1.5 items-stretch">
              <div className="text-[9.2px] text-[#1F2328] leading-tight pr-1 flex flex-col justify-between">
                <p className="line-clamp-3">{macroFoco.perspectivaPeriodo}</p>
                <div className="text-[8.5px] text-[#5C5C58] mt-0.5 truncate">
                  <strong>Seguimiento:</strong>{" "}
                  {macroFoco.localidadesSeguimiento.slice(0, 3).join(", ") || "N/D"}
                </div>
              </div>

              <div className="rounded-lg bg-[#EAF8FF] px-2 py-1 flex items-start gap-1.5">
                <CloudRain className="size-3 text-[#0086B8] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-[9.5px] font-black text-[#003462]">Lluvias</div>
                  <p className="text-[8.8px] text-[#334155] leading-tight mt-0.5 line-clamp-3">
                    {macroFoco.resumenLluvias || "Sin datos pluviométricos."}
                  </p>
                </div>
              </div>

              <div
                className="rounded-lg px-2 py-1 flex items-start gap-1.5"
                style={{ backgroundColor: "rgba(250, 226, 181, 0.55)" }}
              >
                <Sun className="size-3 text-[#D97706] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-[9.5px] font-black text-[#003462]">Sequías</div>
                  <p className="text-[8.8px] text-[#334155] leading-tight mt-0.5 line-clamp-3">
                    {macroFoco.resumenSequias || "Sin serie calibrada."}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg bg-[#F8FAFC] px-2.5 py-1.5 text-[9px] text-[#64748B]">
              Sin síntesis macro-regional registrada para este período.
            </div>
          )}

          {/* Centro y Norte diferenciados en banda compacta */}
          {macroSecundarias.length > 0 && (
            <div className="grid grid-cols-2 gap-1.5 pt-0.5 border-t border-[#E5EEF5]">
              {macroSecundarias.map((pm) => (
                <div key={pm.macrozonaId} className="rounded-lg bg-white border border-[#E5EEF5] px-2 py-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[9.5px] font-black text-[#003462]">
                      {pm.nombre} · {pm.fenomenosPrioritarios.join("/")}
                    </span>
                    <span className="text-[8.5px] font-semibold text-[#5C5C58] tabular-nums">
                      {pm.estadisticasCobertura.totalLocalidades > 0
                        ? `Pronóstico: ${pm.estadisticasCobertura.conPronosticoDisponible}/${pm.estadisticasCobertura.totalLocalidades} loc.`
                        : "Sin datos"}
                    </span>
                  </div>
                  <p className="text-[8.8px] text-[#334155] leading-tight line-clamp-2">
                    {pm.perspectivaPeriodo}
                  </p>
                  <p className="text-[8px] text-[#64748B] leading-tight truncate">
                    <em>Limitación:</em> {pm.limitacionesInformacion}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Comparativo de precipitación pronosticada entre macrozonas (misma variable/fuente Open-Meteo) */}
          {v2?.comparativoPrecipitacion && v2.comparativoPrecipitacion.some((c) => c.maximo) && (
            <div className="pt-1 border-t border-[#E5EEF5] grid grid-cols-3 gap-2">
              {(() => {
                const maxGlobal = Math.max(
                  ...v2.comparativoPrecipitacion.map((c) => c.maximo?.mm ?? 0),
                  1
                );
                return v2.comparativoPrecipitacion.map((comp) => {
                  const pct = comp.maximo ? Math.min(100, Math.round((comp.maximo.mm / maxGlobal) * 100)) : 0;
                  return (
                    <div key={comp.macrozonaId} className="space-y-0.5">
                      <div className="flex items-center justify-between gap-1 text-[9.8px]">
                        <span className="font-bold text-[#003462] truncate">{comp.nombre}</span>
                        <span className="tabular-nums text-[#334155] shrink-0">
                          {comp.minimo && comp.maximo
                            ? `${comp.minimo.mm}–${comp.maximo.mm} mm`
                            : comp.estadoPronostico}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: "#0086B8" }}
                        />
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          )}
        </div>

        {/* BLOQUE D (Foco territorial) + BLOQUE E (¿Qué recomendamos al ADN?) */}
        <div className="flex-1 min-h-[248px] grid grid-cols-[1.16fr_1fr] gap-2 overflow-hidden">
          {/* BLOQUE D: FOCO TERRITORIAL (Mapa real Perú + Top 5 + Cobertura) */}
          <div className="rounded-xl border border-[#DCE8F2] bg-white p-2 flex flex-col justify-between min-h-0 overflow-hidden">
            <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#E5EEF5]">
              <div className="flex items-center gap-1.5">
                <span
                  className="size-5 rounded-full flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: "#003462" }}
                >
                  <MapPin className="size-3" />
                </span>
                <div>
                  <h3 className="text-[11.5px] font-black text-[#003462] leading-none">
                    {rankingTop5[0]?.fenomeno ? `Foco territorial: ${rankingTop5[0].fenomeno}` : "Foco territorial: Sequías"}
                  </h3>
                  <p className="text-[9px] text-[#5C5C58] mt-0.5">
                    Localidades con mayor atención del periodo
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-[182px_1fr] gap-2 items-stretch py-0.5 min-h-0">
              {/* Mapa geográfico real del Perú con departamentos y marcadores */}
              <div className="h-full flex flex-col justify-between min-h-0">
                <svg
                  viewBox={`0 0 ${mapSvgW} ${mapSvgH}`}
                  className="w-full max-h-[164px] my-auto"
                  aria-label="Mapa territorial real del Perú con criticidad"
                >
                  {deptPaths.map((d: { name: string; isFocusDept: boolean; path: string }, i: number) => (
                    <path
                      key={`dep-${i}`}
                      d={d.path}
                      fill={d.isFocusDept ? "#FEF3C7" : "#F1F5F9"}
                      stroke="#64748B"
                      strokeWidth="0.55"
                      strokeLinejoin="round"
                    />
                  ))}

                  {/* Estaciones evaluadas fuera del Top 5 (diferenciando con datos vs sin datos) */}
                  {plottedStations
                    .filter((p) => p.rank === null)
                    .map((p) => (
                      <circle
                        key={p.id}
                        cx={p.x}
                        cy={p.y}
                        r={2.2}
                        fill={p.tieneCriticidad ? p.color : "#FFFFFF"}
                        stroke={p.tieneCriticidad ? "#FFFFFF" : "#64748B"}
                        strokeWidth={0.8}
                      />
                    ))}

                  {/* Líneas guía y etiquetas limpias sin superposición para Top 5 */}
                  {topLabelCallouts.map((cItem) => (
                    <g key={`call-${cItem.id}`}>
                      <line
                        x1={cItem.x}
                        y1={cItem.y}
                        x2={cItem.labelX}
                        y2={cItem.labelY}
                        stroke={cItem.color}
                        strokeWidth={0.9}
                      />
                      <circle
                        cx={cItem.x}
                        cy={cItem.y}
                        r={4.2}
                        fill={cItem.color}
                        stroke="#FFFFFF"
                        strokeWidth={1.1}
                      />
                      <rect
                        x={cItem.labelX}
                        y={cItem.labelY - 7}
                        width={54}
                        height={14}
                        rx={3.5}
                        fill={cItem.color}
                      />
                      <text
                        x={cItem.labelX + 27}
                        y={cItem.labelY + 2.5}
                        textAnchor="middle"
                        className="text-[10.2px] font-bold fill-white"
                      >
                        {cItem.nombre}
                      </text>
                    </g>
                  ))}

                  {/* Escala gráfica */}
                  <g transform={`translate(10, ${mapSvgH - 12})`}>
                    <rect x="0" y="0" width="22" height="2" fill="#003462" />
                    <rect x="22" y="0" width="22" height="2" fill="#94A3B8" />
                    <text x="0" y="-3" className="text-[7.5px] fill-slate-600 font-semibold">0</text>
                    <text x="20" y="-3" className="text-[7.5px] fill-slate-600 font-semibold">100</text>
                    <text x="40" y="-3" className="text-[7.5px] fill-slate-600 font-semibold">200 km</text>
                  </g>
                </svg>

                {/* Leyenda compacta de criticidad + Sin datos */}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9.8px] text-[#475569] pt-0.5">
                  <span className="inline-flex items-center gap-0.5">
                    <span className="size-1.5 rounded-full bg-[#FF287A]" /> Muy alto
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <span className="size-1.5 rounded-full bg-[#F97316]" /> Alto
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <span className="size-1.5 rounded-full bg-[#EAB308]" /> Mod.
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <span className="size-1.5 rounded-full bg-[#009C00]" /> Bajo
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <span className="size-1.5 rounded-full border border-slate-500 bg-white" /> Sin datos
                  </span>
                </div>
              </div>

              {/* Ranking Top 5 real desde ClimateRiskEngine / ERA5 */}
              <div className="h-full flex flex-col justify-between py-0.5">
                <div className="text-[10px] font-black text-[#003462]">
                  Top {rankingTop5.length} de localidades
                </div>

                {rankingTop5.length > 0 ? (
                  <div className="flex-1 flex flex-col justify-around py-0.5">
                    {rankingTop5.map((item, idx) => {
                      const st = getRiskPalette(String(item.nivel));
                      return (
                        <div key={`${item.id}-${idx}`} className="space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className="size-4 rounded-full flex items-center justify-center text-[9px] font-black text-white shrink-0"
                                style={{ backgroundColor: st.bar }}
                              >
                                {idx + 1}
                              </span>
                              <div className="min-w-0">
                                <div className="text-[10px] font-extrabold text-[#111111] truncate leading-tight">
                                  {item.nombre}
                                </div>
                                <div className="text-[8.2px] text-[#5C5C58] leading-tight truncate">
                                  {item.fenomeno}
                                  {item.indicador ? ` · ${item.indicador}` : ""}
                                </div>
                              </div>
                            </div>
                            <span
                              className="rounded-full px-1.5 py-0.5 text-[8.5px] font-extrabold shrink-0"
                              style={{ backgroundColor: st.bg, color: st.text }}
                            >
                              {item.nivel}
                            </span>
                          </div>
                          <div className="h-1 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${st.barPct}%`, backgroundColor: st.bar }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-lg bg-[#F8FAFC] p-2 text-[9px] text-[#64748B]">
                    Sin datos de criticidad disponibles para rankear.
                  </div>
                )}
              </div>
            </div>

            <div className="pt-1 border-t border-[#E5EEF5] flex items-center justify-between text-[8.2px] text-[#5C5C58] tabular-nums shrink-0">
              <span>
                Evaluadas: {totalEvaluadas} · Con datos: {conDatosCount} · Sin datos: {sinDatosCount}
                {noCalibradasCount > 0 ? ` · No calibradas: ${noCalibradasCount}` : ""}
              </span>
              <span>Fuente: Registro histórico y pronóstico</span>
            </div>
          </div>

          {/* BLOQUE E: ¿QUÉ RECOMENDAMOS AL ADN? */}
          <div className="rounded-xl border border-[#DCE8F2] bg-white p-2 flex flex-col justify-between min-h-0 overflow-hidden">
            <div className="flex items-center justify-between gap-1.5 pb-1 border-b border-[#E5EEF5] shrink-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="size-5 rounded-full flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: "#00C8FF" }}
                >
                  <Users className="size-3" />
                </span>
                <h3 className="text-[11px] font-black text-[#003462] truncate">
                  ¿Qué recomendamos al ADN?
                </h3>
              </div>
              <span
                className="rounded-full px-2 py-0.5 text-[8.5px] font-extrabold shrink-0"
                style={{
                  backgroundColor: hayRecomendacionesAprobadas ? "#D7E6CE" : "#FAE2B5",
                  color: hayRecomendacionesAprobadas ? "#14532D" : "#78350F",
                }}
              >
                {hayRecomendacionesAprobadas ? "Recomendación aprobada" : "Orientación informativa"}
              </span>
            </div>

            <div className="flex-1 flex flex-col justify-between gap-1 py-0.5 min-h-0 overflow-hidden">
              {accionesAdn.slice(0, 3).map((acc, idx) => (
                <div
                  key={`${acc.categoria}-${idx}`}
                  className="flex-1 rounded-lg border border-[#EEF2F6] bg-[#FAFBFD] px-2 py-1 flex items-center justify-between gap-1.5 min-h-0 overflow-hidden"
                >
                  <div className="flex items-start gap-1.5 min-w-0">
                    <span
                      className="size-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                      style={{
                        backgroundColor:
                          acc.categoria === "agua"
                            ? "#EAF8FF"
                            : acc.categoria === "proteccion"
                              ? "#D7E6CE"
                              : "#FFC4E1",
                        color:
                          acc.categoria === "agua"
                            ? "#003462"
                            : acc.categoria === "proteccion"
                              ? "#009C00"
                              : "#8C0A3E",
                      }}
                    >
                      {acc.categoria === "agua" ? (
                        <Droplets className="size-2.5" />
                      ) : acc.categoria === "proteccion" ? (
                        <Sprout className="size-2.5" />
                      ) : (
                        <MapPin className="size-2.5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[9.8px] font-black text-[#003462] leading-tight">
                        {acc.titulo}
                      </div>
                      <p className="text-[8.8px] text-[#334155] leading-[1.2] mt-0.5 line-clamp-2">
                        {acc.detalle}
                      </p>
                      {(acc.justificacionTerritorial || acc.indicadorRespaldo) && (
                        <div className="text-[7.8px] text-[#003462]/80 font-semibold leading-tight mt-0.5 truncate">
                          {[acc.justificacionTerritorial, acc.indicadorRespaldo].filter(Boolean).join(" · ")}
                        </div>
                      )}
                    </div>
                  </div>
                  <MiniIlustracionAccion categoria={acc.categoria} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* BLOQUE F: EN SÍNTESIS */}
        <div
          className="rounded-xl px-3 py-1.5 shrink-0 flex items-center gap-3 text-white"
          style={{ backgroundColor: "#003462" }}
        >
          <div className="flex items-center gap-1.5 shrink-0 pr-3 border-r border-white/25">
            <Lightbulb className="size-4 text-[#FFD000]" />
            <span className="text-[11.5px] font-black tracking-tight text-[#FFD000]">
              En síntesis
            </span>
          </div>
          <p className="text-[10.5px] print:text-[10px] leading-snug text-white/95 flex-1">
            {enSintesisTexto}
          </p>
          <FlorAndina size={13} color="#00C8FF" />
        </div>
      </div>

      {/* Pie Institucional */}
      <BoletinFooter
        pagina={2}
        totalPaginas={totalPaginas}
        periodo={periodoLabel}
      />
    </section>
  );
}

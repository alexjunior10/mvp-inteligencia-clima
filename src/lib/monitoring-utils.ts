import type { ClimateRiskDTO, LocationDTO, WeatherForecastDayDTO } from "@/lib/api/types";
import { DROUGHT_ERA5_DATA, type LocalityData as DroughtLocalityData } from "@/data/drought-era5-data";
import {
  formatCondicionMeteorologica,
  formatContextoTemporal,
  getPrioridadOrden,
} from "@/lib/risk-utils";
import { getPopupRecommendationV5 } from "@/lib/recommendations-v5";

export type MonitoringPhenomenon = "Heladas" | "Lluvias" | "Sequías";

export interface PhenomenonMetricPair {
  label: string;
  value: string;
}

export interface MonitoringEvaluation {
  locality: LocationDTO;
  phenomenon: MonitoringPhenomenon;
  nivel: string; // "Muy alto" | "Alto" | "Moderado" | "Bajo" | "Muy bajo" | "Sin monitoreo" | "No calibrado"
  isMonitored: boolean;
  statusLabel: string;
  finding: string;
  metrics: [PhenomenonMetricPair, PhenomenonMetricPair];
  horizonLabel: string;
  updatedAtLabel: string;
  sourceLabel: string;
  apiRisk?: ClimateRiskDTO;
  droughtData?: DroughtLocalityData;
  droughtWindowDays?: 30 | 60 | 90;
}

function titleCase(str: string): string {
  return str
    .toLowerCase()
    .split(" ")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

/**
 * Devuelve exclusivamente las oficinas/localidades contempladas en el módulo
 * de Sequías (15 localidades de Puno y Cusco con serie ERA5 calibrada).
 */
export function getDroughtLocationDTOs(
  dataset: Record<string, DroughtLocalityData> = DROUGHT_ERA5_DATA
): LocationDTO[] {
  return Object.values(dataset).map((d) => {
    const nombre = titleCase(d.info.distrito);
    const depto = titleCase(d.info.departamento);
    const prov = titleCase(d.info.provincia);
    return {
      id: d.info.id,
      nombre,
      slug: d.info.id,
      departamento: depto,
      provincia: prov,
      distrito: nombre,
      latitud: d.info.lat,
      longitud: d.info.lon,
      altitud: d.info.altitud_msnm,
      altitud_estado: "Validada IGN",
      zona: depto === "Cusco" ? "Sur: Cusco" : "Sur: Altiplano Puno",
      oficina: `Oficina ${nombre}`,
      fenomeno_principal: "Sequías",
      fenomeno_secundario: null,
    };
  });
}

function mapDroughtCodeToNivel(code?: string): string {
  switch (code) {
    case "CRITICAMENTE_ESCASA":
      return "Muy alto";
    case "ESCASA":
      return "Alto";
    case "LIGERAMENTE_BAJA":
      return "Moderado";
    case "NORMAL":
      return "Bajo";
    case "ABUNDANTE":
    case "EXCESIVA":
      return "Muy bajo";
    case "DATOS_INSUFICIENTES":
      return "Sin datos";
    default:
      return "Sin monitoreo";
  }
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return "En horizonte";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const meses = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "sep.", "oct.", "nov.", "dic."];
  const m = parseInt(parts[1], 10) - 1;
  return `${parts[2]} ${meses[m] || parts[1]}`;
}

export function getMonitoringEvaluation(
  loc: LocationDTO,
  phenomenon: MonitoringPhenomenon,
  apiRisks: ClimateRiskDTO[] = [],
  droughtWindowDays: 30 | 60 | 90 = 30,
  droughtDataset: Record<string, DroughtLocalityData> = DROUGHT_ERA5_DATA
): MonitoringEvaluation {
  if (phenomenon === "Sequías") {
    const droughtLoc = droughtDataset[loc.id];
    if (!droughtLoc) {
      return {
        locality: loc,
        phenomenon,
        nivel: "Sin monitoreo",
        isMonitored: false,
        statusLabel: "Sin monitoreo para Sequías",
        finding: "Esta oficina no cuenta con serie calibrada ERA5 para monitoreo de sequías.",
        metrics: [
          { label: "Acumulado observado", value: "N/D" },
          { label: "Vs. normal histórica", value: "No calibrado" },
        ],
        horizonLabel: `Ventana ${droughtWindowDays} días`,
        updatedAtLabel: "No disponible",
        sourceLabel: "ECMWF ERA5 (1991–2020)",
      };
    }

    const win = droughtLoc.windows[String(droughtWindowDays) as "30" | "60" | "90"];
    const code = win.clasificacion.codigo;
    const isInsuf = code === "DATOS_INSUFICIENTES" || win.estadoCalculo !== "EXITOSO";
    const nivel = isInsuf ? "Sin datos" : mapDroughtCodeToNivel(code);
    const anomSign = win.anomaliaPorcentual >= 0 ? "+" : "";

    const finding = isInsuf
      ? "Serie satelital incompleta en la ventana activa; cálculo bloqueado por control de calidad."
      : win.anomaliaPorcentual <= -20
      ? `Déficit de precipitación respecto a la normal histórica (${win.normalClimatologicaMm} mm).`
      : win.anomaliaPorcentual >= 20
      ? `Superávit de precipitación respecto a la normal histórica (${win.normalClimatologicaMm} mm).`
      : `Precipitación dentro del comportamiento histórico esperado (${win.normalClimatologicaMm} mm).`;

    return {
      locality: loc,
      phenomenon,
      nivel,
      isMonitored: !isInsuf,
      statusLabel: win.clasificacion.etiquetaAmigable,
      finding,
      metrics: [
        { label: `Acumulado ${droughtWindowDays} días`, value: `${win.acumuladoObservadoMm} mm` },
        { label: "Déficit vs. histórico", value: `${anomSign}${win.anomaliaPorcentual}%` },
      ],
      horizonLabel: `Ventana retrospectiva ${droughtWindowDays} días`,
      updatedAtLabel: `${win.fechaCorte} (corte D-${win.latenciaDias})`,
      sourceLabel: "ECMWF ERA5 (1991–2020)",
      droughtData: droughtLoc,
      droughtWindowDays,
    };
  }

  // Heladas o Lluvias desde API oficial
  const matchingRisk = apiRisks.find(
    (r) => r.fenomeno?.toLowerCase() === phenomenon.toLowerCase()
  );

  const codigo = matchingRisk?.codigo_resultado || matchingRisk?.codigoResultado;
  const rawNivel = matchingRisk?.nivel_riesgo_etiqueta || matchingRisk?.nivelRiesgo;

  const noCalibrated =
    !matchingRisk ||
    codigo === "NO_CALIBRATED_RULE" ||
    codigo === "NO_DATA" ||
    rawNivel === "No calibrado" ||
    rawNivel === "Sin datos";

  if (noCalibrated) {
    return {
      locality: loc,
      phenomenon,
      nivel: codigo === "NO_CALIBRATED_RULE" || rawNivel === "No calibrado" ? "No calibrado" : "Sin monitoreo",
      isMonitored: false,
      statusLabel:
        codigo === "NO_CALIBRATED_RULE"
          ? `Sin regla calibrada para ${phenomenon}`
          : `Sin monitoreo para ${phenomenon}`,
      finding: `No existen umbrales calibrados o evaluación operativa de ${phenomenon.toLowerCase()} para esta oficina.`,
      metrics:
        phenomenon === "Heladas"
          ? [
              { label: "Temp. mínima prevista", value: "N/D" },
              { label: "Mayor criticidad", value: "No calibrado" },
            ]
          : [
              { label: "Precipitación prevista", value: "N/D" },
              { label: "Mayor criticidad", value: "No calibrado" },
            ],
      horizonLabel: "Próximos 7 días",
      updatedAtLabel: "Pendiente de calibración",
      sourceLabel: "Open-Meteo + Matriz Riesgos",
      apiRisk: matchingRisk,
    };
  }

  const nivel = rawNivel || "Sin datos";
  const cond = formatCondicionMeteorologica(matchingRisk);
  const ctx = formatContextoTemporal(matchingRisk);
  const vals = matchingRisk.valores_utilizados || {};

  if (phenomenon === "Heladas") {
    const tminVal = vals["tmin"] !== undefined && vals["tmin"] !== null ? `${Number(vals["tmin"]).toFixed(1)} °C` : cond?.valor || "N/D";
    const fechaCrit = formatShortDate(matchingRisk.fecha_critica || matchingRisk.fechaCritica);
    const esRiesgo = nivel === "Muy alto" || nivel === "Alto" || nivel === "Moderado";

    const finding = esRiesgo
      ? "Se proyectan temperaturas mínimas que podrían afectar cultivos sensibles."
      : "Temperaturas mínimas dentro de rangos estables para el horizonte de 7 días.";

    return {
      locality: loc,
      phenomenon,
      nivel,
      isMonitored: true,
      statusLabel: nivel,
      finding,
      metrics: [
        { label: "Temp. mínima prevista", value: tminVal },
        { label: "Mayor criticidad", value: fechaCrit },
      ],
      horizonLabel: "Próximos 7 días",
      updatedAtLabel: formatShortDate(matchingRisk.fecha_evaluacion) || "Actualizado hoy",
      sourceLabel: "Open-Meteo Oficial",
      apiRisk: matchingRisk,
    };
  }

  // Lluvias
  const precipVal =
    vals["precipitacion_acumulada"] !== undefined && vals["precipitacion_acumulada"] !== null
      ? `${Number(vals["precipitacion_acumulada"]).toFixed(1)} mm`
      : cond?.valor || "N/D";
  const fechaCrit = ctx.fechaTexto || formatShortDate(matchingRisk.fecha_critica || matchingRisk.fechaCritica);
  const esRiesgo = nivel === "Muy alto" || nivel === "Alto" || nivel === "Moderado";

  const finding = esRiesgo
    ? "Se esperan precipitaciones acumuladas elevadas en el periodo analizado."
    : "Precipitaciones acumuladas previstas dentro de rangos habituales en 7 días.";

  return {
    locality: loc,
    phenomenon,
    nivel,
    isMonitored: true,
    statusLabel: nivel,
    finding,
    metrics: [
      { label: "Precipitación acumulada", value: precipVal },
      { label: "Mayor criticidad", value: fechaCrit },
    ],
    horizonLabel: "Próximos 7 días",
    updatedAtLabel: formatShortDate(matchingRisk.fecha_evaluacion) || "Actualizado hoy",
    sourceLabel: "Open-Meteo Oficial",
    apiRisk: matchingRisk,
  };
}

export function sortEvaluationsByPriority(list: MonitoringEvaluation[]): MonitoringEvaluation[] {
  return list.slice().sort((a, b) => {
    // Monitored first, then priority order (1 Muy alto -> 5 Muy bajo -> 6 Sin datos/Sin monitoreo)
    if (a.isMonitored !== b.isMonitored) return a.isMonitored ? -1 : 1;
    const ordA = getPrioridadOrden(a.nivel);
    const ordB = getPrioridadOrden(b.nivel);
    if (ordA !== ordB) return ordA - ordB;

    const scoreA = a.apiRisk?.score ?? (a.droughtData ? 100 - a.droughtData.windows[String(a.droughtWindowDays || 30) as "30" | "60" | "90"].anomaliaPorcentual : 0);
    const scoreB = b.apiRisk?.score ?? (b.droughtData ? 100 - b.droughtData.windows[String(b.droughtWindowDays || 30) as "30" | "60" | "90"].anomaliaPorcentual : 0);
    if (scoreA !== scoreB) return scoreB - scoreA;
    return a.locality.nombre.localeCompare(b.locality.nombre);
  });
}

export interface OfficeRecommendations {
  resumenSituacion: string;
  paraAsesor: string[];
  paraCliente: string[];
}

export function buildOfficeRecommendations(
  evalData: MonitoringEvaluation,
  forecastDays: WeatherForecastDayDTO[] = []
): OfficeRecommendations {
  const { phenomenon, nivel, isMonitored, locality, apiRisk, droughtData, droughtWindowDays = 30 } = evalData;

  if (!isMonitored) {
    return {
      resumenSituacion: `La oficina ${locality.oficina || locality.nombre} (${locality.departamento}) no cuenta actualmente con reglas calibradas o datos operativos para evaluar ${phenomenon.toLowerCase()}.`,
      paraAsesor: [
        "Confirmar con el área técnica si esta localidad requiere calibración de umbrales para este fenómeno.",
        "Durante visitas regulares, recabar observaciones locales de campo como referencia cualitativa sin asumir alerta automática.",
      ],
      paraCliente: [
        "Mantener prácticas preventivas habituales según el calendario agrícola de la zona.",
      ],
    };
  }

  const esCritico = nivel === "Muy alto" || nivel === "Alto";
  const esModerado = nivel === "Moderado";
  const popupV5 = getPopupRecommendationV5(phenomenon, nivel, locality);

  if (phenomenon === "Heladas") {
    const tmin = apiRisk?.valores_utilizados?.["tmin"];
    const tminTxt = tmin !== undefined && tmin !== null ? `${Number(tmin).toFixed(1)} °C` : "valores bajo cero";
    return {
      resumenSituacion: esCritico
        ? `Durante los próximos 7 días se proyectan temperaturas mínimas de hasta ${tminTxt} en ${locality.nombre}. Esta condición puede generar estrés térmico o daño por congelamiento en cultivos sensibles y crías de ganado en campo.`
        : esModerado
        ? `Se prevén descensos térmicos moderados (${tminTxt}) en ${locality.nombre}. Conviene mantener vigilancia preventiva sobre parcelas en etapas fenológicas sensibles.`
        : `Las temperaturas mínimas previstas (${tminTxt}) se mantienen dentro de rangos manejables para ${locality.nombre} durante los próximos 7 días.`,
      paraAsesor: [popupV5.consejoADN],
      paraCliente: [...popupV5.consejosProductor],
    };
  }

  if (phenomenon === "Lluvias") {
    const precip = apiRisk?.valores_utilizados?.["precipitacion_acumulada"];
    const precipTxt = precip !== undefined && precip !== null ? `${Number(precip).toFixed(1)} mm` : "niveles elevados";
    return {
      resumenSituacion: esCritico
        ? `Durante el periodo analizado se proyectan precipitaciones acumuladas elevadas (${precipTxt}) en ${locality.nombre}. Esta condición podría incrementar la exposición de los productores a problemas de anegamiento, deslizamientos o dificultades de acceso.`
        : esModerado
        ? `Se esperan lluvias moderadas (${precipTxt}) en ${locality.nombre} durante los próximos 7 días. Se recomienda seguimiento preventivo en zonas bajas o de drenaje lento.`
        : `Las precipitaciones proyectadas (${precipTxt}) se mantienen dentro de rangos habituales para ${locality.nombre} en los próximos 7 días.`,
      paraAsesor: [popupV5.consejoADN],
      paraCliente: [...popupV5.consejosProductor],
    };
  }

  // Sequías
  const win = droughtData?.windows[String(droughtWindowDays) as "30" | "60" | "90"];
  const obs = win?.acumuladoObservadoMm ?? 0;
  const norm = win?.normalClimatologicaMm ?? 0;
  const anom = win?.anomaliaPorcentual ?? 0;

  return {
    resumenSituacion: esCritico
      ? `En la ventana retrospectiva de ${droughtWindowDays} días se registró un acumulado de ${obs} mm frente a una normal histórica de ${norm} mm (${anom}%). Este déficit hídrico prolongado puede retrasar siembras en secano o reducir la disponibilidad de pastos naturales.`
      : esModerado
      ? `Se observa un déficit leve en los últimos ${droughtWindowDays} días (${obs} mm vs. ${norm} mm esperados; ${anom}%). Es recomendable vigilar la evolución de la humedad en suelo y pastizales.`
      : `El acumulado pluviométrico de los últimos ${droughtWindowDays} días (${obs} mm frente a ${norm} mm normales) se ubica dentro o por encima del rango histórico esperado.`,
    paraAsesor: [popupV5.consejoADN],
    paraCliente: [...popupV5.consejosProductor],
  };
}

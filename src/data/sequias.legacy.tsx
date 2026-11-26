import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  Droplets,
  AlertTriangle,
  Info,
  Calendar,
  Layers,
  MapPin,
  TrendingDown,
  TrendingUp,
  Minus,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Database,
  ShieldAlert,
  Compass,
  Sprout,
  CloudRain,
  SunMedium,
  Clock,
  HelpCircle,
  FileCheck,
  CheckCircle,
  ArrowRight,
  Scale,
} from "lucide-react";
import {
  DEPT_PATHS,
  CATEGORIES,
  LOCALITIES_DEMO,
  METADATA_PILOTO,
} from "@/data/sequias-demo";

export const Route = createFileRoute("/sequias")({
  component: SequiasModuleComponent,
});

/**
 * Traduce la categoría técnica a lenguaje de negocio comprensible para
 * asesores de crédito y analistas de Caja Los Andes, sin modificar los
 * umbrales ni la lógica estadística existente.
 */
function getBusinessInterpretation(catId: string, percentile: number, anomalyPct: number) {
  switch (catId) {
    case "DEFICIT_EXTREMO":
      return {
        headline: "Lluvia excepcionalmente baja frente a años anteriores",
        badge: "Déficit extremo",
        colorClass: "text-red-700 bg-red-50 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/60",
        explanation: "El acumulado se ubica en el 10% de años más secos registrados en este período.",
        signal: "La precipitación acumulada registra un déficit pluviométrico extremo frente a los registros históricos.",
      };
    case "DEFICIT_SEVERO":
      return {
        headline: "Lluvia marcadamente inferior a la referencia histórica",
        badge: "Déficit severo",
        colorClass: "text-orange-700 bg-orange-50 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-900/60",
        explanation: "El acumulado se sitúa por debajo del 20% de los años históricos comparables.",
        signal: "La precipitación acumulada registra un déficit pluviométrico severo respecto a su climatología habitual.",
      };
    case "DEFICIT_MODERADO":
      return {
        headline: "Lluvia inferior a la referencia histórica",
        badge: "Déficit moderado",
        colorClass: "text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60",
        explanation: "El acumulado se ubica por debajo del rango habitual de precipitaciones.",
        signal: "La precipitación acumulada muestra un déficit pluviométrico moderado frente a la mediana histórica.",
      };
    case "RANGO_NORMAL":
      return {
        headline: "Lluvia dentro del rango habitual",
        badge: "Rango habitual",
        colorClass: "text-slate-700 bg-slate-100 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
        explanation: "El acumulado se encuentra dentro del rango típico esperado para este período del año.",
        signal: "La precipitación acumulada se mantuvo dentro de los valores típicos para la época evaluada.",
      };
    case "SUPERAVIT_MODERADO":
      return {
        headline: "Lluvia moderadamente superior a lo habitual",
        badge: "Superávit moderado",
        colorClass: "text-teal-700 bg-teal-50 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-900/60",
        explanation: "El acumulado superó la mediana climatológica de los últimos 30 años.",
        signal: "La precipitación acumulada estuvo por encima de la mediana histórica sin alcanzar niveles extremos.",
      };
    case "SUPERAVIT_ALTO":
      return {
        headline: "Lluvia excepcionalmente alta para la época",
        badge: "Superávit alto",
        colorClass: "text-blue-700 bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/60",
        explanation: "El acumulado se ubica entre el 20% de años con mayor precipitación registrada.",
        signal: "La precipitación acumulada fue significativamente superior al promedio histórico.",
      };
    default:
      return {
        headline: "No hay datos suficientes para evaluar",
        badge: "Sin datos",
        colorClass: "text-muted-foreground bg-muted border-border",
        explanation: "Información histórica insuficiente para emitir un diagnóstico.",
        signal: "Datos no disponibles para emitir una señal climática.",
      };
  }
}

/**
 * Frase dinámica objetiva basada exclusivamente en los datos disponibles
 * para mostrar debajo del gráfico.
 */
function getChartSummary(anomalyPct: number, percentile: number) {
  if (percentile <= 10) {
    return "En el período evaluado, la precipitación acumulada fue excepcionalmente baja frente a los registros históricos de los últimos 30 años.";
  }
  if (percentile <= 20) {
    return "En el período evaluado, la precipitación acumulada estuvo marcadamente por debajo de la mediana histórica, situándose en zona de déficit severo.";
  }
  if (percentile <= 40) {
    return "En el período evaluado, la precipitación acumulada estuvo por debajo de la mediana histórica para la misma época del calendario.";
  }
  if (percentile <= 60) {
    return "En el período evaluado, la precipitación acumulada fue similar a la mediana histórica de referencia.";
  }
  return "En el período evaluado, la precipitación acumulada estuvo por encima de la mediana histórica.";
}

export function SequiasModuleComponent() {
  const [submodulo, setSubmodulo] = useState<"deficit" | "vegetacion" | "balance" | "integrada">("deficit");
  const [region, setRegion] = useState<"TODAS" | "PUNO" | "CUSCO">("TODAS");
  const [localityId, setLocalityId] = useState<string>("azangaro");
  const [windowDays, setWindowDays] = useState<30 | 60 | 90>(30);
  const [showMethodology, setShowMethodology] = useState<boolean>(false);
  const [showBannerDetails, setShowBannerDetails] = useState<boolean>(false);
  const [showPercentileHelp, setShowPercentileHelp] = useState<boolean>(false);
  const [chartHover, setChartHover] = useState<{
    date: string;
    day: number;
    accumObs: number;
    accumNorm: number;
    thresholdP20: number;
    thresholdP10: number;
    x: number;
    y: number;
  } | null>(null);

  // Filtrado de localidades por región
  const filteredLocalities = useMemo(() => {
    if (region === "TODAS") return LOCALITIES_DEMO;
    return LOCALITIES_DEMO.filter((l) => l.departamento.toUpperCase() === region);
  }, [region]);

  // Localidad activa
  const activeLocality = useMemo(() => {
    return (
      filteredLocalities.find((l) => l.id === localityId) ||
      filteredLocalities[0] ||
      LOCALITIES_DEMO[0]
    );
  }, [filteredLocalities, localityId]);

  // Datos de la ventana activa
  const winKey = String(windowDays) as "30" | "60" | "90";
  const activeWinData = activeLocality.windows[winKey];
  const activeCategory =
    CATEGORIES[activeWinData.catId as keyof typeof CATEGORIES] ||
    CATEGORIES.RANGO_NORMAL;

  // Interpretación en lenguaje de negocio
  const businessInterp = useMemo(() => {
    return getBusinessInterpretation(
      activeWinData.catId,
      activeWinData.percentile,
      activeWinData.anomalyPct
    );
  }, [activeWinData]);

  // Manejo de cambio de región
  const handleRegionChange = (newReg: "TODAS" | "PUNO" | "CUSCO") => {
    setRegion(newReg);
    const newFiltered =
      newReg === "TODAS"
        ? LOCALITIES_DEMO
        : LOCALITIES_DEMO.filter((l) => l.departamento.toUpperCase() === newReg);
    if (!newFiltered.some((l) => l.id === localityId) && newFiltered.length > 0) {
      setLocalityId(newFiltered[0].id);
    }
  };

  // Cálculo de escalas y fechas para el gráfico SVG
  const chartSeries = activeWinData.chartData;
  const startDateStr = chartSeries[0]?.date ? `${chartSeries[0].date.replace("-", "/")}/2025` : "01/12/2025";
  const endDateStr = chartSeries[chartSeries.length - 1]?.date ? `${chartSeries[chartSeries.length - 1].date.replace("-", "/")}/2025` : "31/12/2025";

  const chartWidth = 840;
  const chartHeight = 310;
  const padding = { top: 22, right: 35, bottom: 40, left: 55 };
  const plotW = chartWidth - padding.left - padding.right;
  const plotH = chartHeight - padding.top - padding.bottom;

  const maxVal = Math.max(
    ...chartSeries.map((d: any) =>
      Math.max(d.accumObs, d.accumNorm, d.thresholdP20, d.thresholdP10 || 0)
    )
  ) * 1.15;

  const xScale = (i: number) => padding.left + (i / (chartSeries.length - 1)) * plotW;
  const yScale = (val: number) => padding.top + plotH - (val / maxVal) * plotH;

  // Path SVG de curva observada
  const obsPath = chartSeries.reduce(
    (acc: string, d: any, i: number) =>
      `${acc} ${i === 0 ? "M" : "L"} ${xScale(i)},${yScale(d.accumObs)}`,
    ""
  );

  // Área bajo la curva observada
  const obsAreaPath = `${obsPath} L ${xScale(chartSeries.length - 1)},${padding.top + plotH} L ${xScale(0)},${padding.top + plotH} Z`;

  // Path de normal climatológica (P50)
  const normalPath = chartSeries.reduce(
    (acc: string, d: any, i: number) =>
      `${acc} ${i === 0 ? "M" : "L"} ${xScale(i)},${yScale(d.accumNorm)}`,
    ""
  );

  // Path de umbral P20
  const p20Path = chartSeries.reduce(
    (acc: string, d: any, i: number) =>
      `${acc} ${i === 0 ? "M" : "L"} ${xScale(i)},${yScale(d.thresholdP20)}`,
    ""
  );

  // Polígono de déficit P10-P20
  const deficitAreaPoints =
    chartSeries
      .map((d: any, i: number) => `${xScale(i)},${yScale(d.thresholdP20)}`)
      .join(" ") +
    " " +
    [...chartSeries]
      .reverse()
      .map(
        (d: any, i: number) =>
          `${xScale(chartSeries.length - 1 - i)},${yScale(d.thresholdP10)}`
      )
      .join(" ");

  return (
    <div className="space-y-4 pb-10">
      {/* 1. ENCABEZADO SUPERIOR COMPACTO */}
      <div className="rounded-xl border border-border/80 bg-card px-5 py-3.5 shadow-xs space-y-2">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Droplets className="size-5 text-brand-blue" />
                Sequías
              </h1>
              <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                Piloto Interno Histórico (1991–2020)
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Monitoreo del déficit de precipitación para la gestión preventiva del riesgo agropecuario.
            </p>
          </div>

          {/* Metadatos agrupados en una sola línea secundaria compacta */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            <span className="font-medium text-foreground">
              Fuente: <span className="text-muted-foreground">SENAMHI PISCOp v3.0 (1991–2020)</span>
            </span>
            <span className="text-border">•</span>
            <span>
              Corte histórico: <strong className="text-foreground">31/12/2025</strong>
            </span>
            <span className="text-border">•</span>
            <span>
              Cobertura: <strong className="text-foreground">15 localidades</strong> (Puno y Cusco)
            </span>
          </div>
        </div>

        {/* Aviso de Gobernanza Compacto con enlace a limitaciones */}
        <div className="rounded-md border border-amber-200/80 bg-amber-50/70 px-3 py-1.5 text-xs text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              Información histórica hasta el 31/12/2025. No representa una alerta operativa actual ni confirma daños agrícolas.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowBannerDetails(!showBannerDetails)}
            className="text-[11px] font-semibold underline text-amber-800 hover:text-amber-950 dark:text-amber-300 dark:hover:text-amber-100 self-start sm:self-auto cursor-pointer"
          >
            {showBannerDetails ? "Ocultar limitaciones" : "Ver limitaciones"}
          </button>
        </div>

        {/* Desglose ampliado de limitaciones al hacer clic */}
        {showBannerDetails && (
          <div className="rounded-md border border-amber-300 bg-amber-500/10 p-2.5 text-[11px] text-amber-900 dark:text-amber-200 space-y-1">
            <p>
              <strong>Alcance metodológico:</strong> Serie retrospectiva que no realiza inferencias para 2026 ni constituye declaratoria oficial de emergencia o siniestro agronómico. Las alertas operativas permanecen deshabilitadas. ERA5 de contraste (QA) conservado exclusivamente en la sección metodológica para control de calidad.
            </p>
          </div>
        )}
      </div>

      {/* NAVEGACIÓN ENTRE SUBMÓDULOS (COMPACTA) */}
      <div className="flex flex-wrap border-b border-border text-xs gap-1">
        <button
          type="button"
          onClick={() => setSubmodulo("deficit")}
          className={`flex items-center gap-2 border-b-2 px-3.5 py-1.5 font-semibold transition-colors ${
            submodulo === "deficit"
              ? "border-brand-blue text-brand-blue font-bold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Droplets className="size-3.5" />
          <span>1. Déficit de Precipitación</span>
          <span className="rounded-full bg-sky-100 px-1.5 py-0.2 text-[9px] font-bold text-sky-800 dark:bg-sky-950 dark:text-sky-300">
            Activo
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubmodulo("vegetacion")}
          className={`flex items-center gap-2 border-b-2 px-3.5 py-1.5 font-semibold transition-colors ${
            submodulo === "vegetacion"
              ? "border-brand-blue text-brand-blue font-bold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Sprout className="size-3.5" />
          <span>2. Vegetación (NDVI/VCI)</span>
          <span className="rounded-full bg-muted px-1.5 py-0.2 text-[9px] font-bold text-muted-foreground">
            Fase 2
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubmodulo("balance")}
          className={`flex items-center gap-2 border-b-2 px-3.5 py-1.5 font-semibold transition-colors ${
            submodulo === "balance"
              ? "border-brand-blue text-brand-blue font-bold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <CloudRain className="size-3.5" />
          <span>3. Balance Hídrico (ET₀)</span>
          <span className="rounded-full bg-muted px-1.5 py-0.2 text-[9px] font-bold text-muted-foreground">
            Fase 2
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubmodulo("integrada")}
          className={`flex items-center gap-2 border-b-2 px-3.5 py-1.5 font-semibold transition-colors ${
            submodulo === "integrada"
              ? "border-brand-blue text-brand-blue font-bold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Layers className="size-3.5" />
          <span>4. Evaluación Integrada</span>
          <span className="rounded-full bg-amber-100 px-1.5 py-0.2 text-[9px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            Bloqueado
          </span>
        </button>
      </div>

      {submodulo === "deficit" ? (
        <>
        {/* 2. FILTROS Y CONTROLES UNIFICADOS */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-2.5 shadow-xs">
          <div className="flex flex-wrap items-center gap-3">
            {/* Selector de Región */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-semibold text-muted-foreground">Región:</span>
              <select
                value={region}
                onChange={(e) => handleRegionChange(e.target.value as any)}
                className="rounded-md border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground focus:border-brand-blue focus:outline-none"
              >
                <option value="TODAS">Todas las Regiones (15 localidades)</option>
                <option value="PUNO">Puno (10 localidades)</option>
                <option value="CUSCO">Cusco (5 localidades)</option>
              </select>
            </div>

            {/* Selector de Localidad */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-semibold text-muted-foreground">Localidad:</span>
              <select
                value={localityId}
                onChange={(e) => setLocalityId(e.target.value)}
                className="rounded-md border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground focus:border-brand-blue focus:outline-none"
              >
                {filteredLocalities.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.distrito} ({loc.provincia}, {loc.departamento}) — {loc.altitud} msnm
                  </option>
                ))}
              </select>
            </div>

            {/* Selector de Ventana */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-semibold text-muted-foreground">Ventana:</span>
              <div className="inline-flex rounded-md border border-border bg-muted/40 p-0.5">
                {[30, 60, 90].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setWindowDays(days as any)}
                    className={`rounded px-2.5 py-0.5 text-xs font-semibold transition-colors ${
                      windowDays === days
                        ? "bg-background text-brand-blue shadow-xs font-bold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {days} días
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
              <Calendar className="size-3 text-muted-foreground" />
              Período evaluado: <strong className="text-foreground">{startDateStr} al {endDateStr}</strong>
            </span>
          </div>
        </div>

        {/* 3. TARJETAS PRINCIPALES (LENGUAJE DE NEGOCIO PRIMERO) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Tarjeta 1: Lluvia Acumulada */}
          <div className="rounded-xl border border-border bg-card p-4 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Lluvia acumulada
              </span>
              <span className="rounded border border-emerald-300 bg-emerald-50 px-1.5 py-0.2 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                PISCO (Corte 31/12/2025)
              </span>
            </div>
            <div className="my-2 flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold tracking-tight text-foreground">
                {activeWinData.accumObs.toFixed(1)}
              </span>
              <span className="text-sm font-semibold text-muted-foreground">mm</span>
            </div>
            <div className="space-y-1 border-t border-border/50 pt-2 text-xs">
              <p className="text-muted-foreground">
                Ventana de <strong>{windowDays} días</strong> evaluada para {activeLocality.distrito}.
              </p>
              <div className="flex items-center gap-1.5 text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                <Clock className="size-3" />
                <span>Datos recientes 2026 no disponibles</span>
              </div>
            </div>
          </div>

          {/* Tarjeta 2: Referencia Histórica */}
          <div className="rounded-xl border border-border bg-card p-4 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Referencia histórica
              </span>
              <span className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.2 text-[10px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                Período 1991–2020
              </span>
            </div>
            <div className="my-2 flex items-baseline justify-between">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold tracking-tight text-foreground">
                  {activeWinData.accumNorm.toFixed(1)}
                </span>
                <span className="text-sm font-semibold text-muted-foreground">mm</span>
              </div>
              <div>
                {activeWinData.anomalyPct !== null &&
                activeWinData.anomalyPct !== undefined &&
                isFinite(activeWinData.anomalyPct) ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold ${
                      activeWinData.anomalyPct < -20
                        ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                        : activeWinData.anomalyPct > 20
                        ? "bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {activeWinData.anomalyPct < 0 ? (
                      <TrendingDown className="size-3.5" />
                    ) : (
                      <TrendingUp className="size-3.5" />
                    )}
                    {activeWinData.anomalyPct > 0 ? "+" : ""}
                    {activeWinData.anomalyPct.toFixed(1)}%
                  </span>
                ) : null}
              </div>
            </div>
            <div className="space-y-1 border-t border-border/50 pt-2 text-xs">
              <p className="text-foreground font-medium">
                {activeWinData.anomalyPct < 0
                  ? `La lluvia acumulada fue ${Math.abs(activeWinData.anomalyPct).toFixed(1)}% inferior a la mediana histórica.`
                  : activeWinData.anomalyPct > 0
                  ? `La lluvia acumulada fue ${activeWinData.anomalyPct.toFixed(1)}% superior a la mediana histórica.`
                  : "La lluvia acumulada fue igual a la mediana histórica."}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Referencia de lluvia para períodos históricos comparables (P50).
              </p>
            </div>
          </div>

          {/* Tarjeta 3: Interpretación del Resultado */}
          <div className="rounded-xl border border-border bg-card p-4 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                ¿Qué significa?
              </span>
              <span className={`rounded-md border px-1.5 py-0.2 text-[10px] font-bold ${businessInterp.colorClass}`}>
                {businessInterp.badge}
              </span>
            </div>
            <div className="my-1.5 space-y-1">
              <h3 className="text-lg font-bold tracking-tight text-foreground leading-snug">
                {businessInterp.headline}
              </h3>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span>Posición histórica: <strong>percentil {Math.round(activeWinData.percentile)}</strong> (P{Math.round(activeWinData.percentile)})</span>
                <button
                  type="button"
                  onClick={() => setShowPercentileHelp(!showPercentileHelp)}
                  title="Ver explicación del percentil"
                  className="text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <HelpCircle className="size-3.5" />
                </button>
              </div>
            </div>
            <div className="space-y-1 border-t border-border/50 pt-2 text-xs">
              <p className="text-muted-foreground leading-normal">
                {businessInterp.explanation}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 italic">
                * Diagnóstico pluviométrico retrospectivo; no confirma daño en cultivo ni alerta oficial.
              </p>
            </div>
          </div>
        </div>

        {/* Modal / Caja de ayuda explicativa de percentiles (accesible bajo demanda) */}
        {showPercentileHelp && (
          <div className="rounded-lg border border-sky-200 bg-sky-50/80 p-3 text-xs text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200 flex items-start justify-between gap-3 shadow-xs">
            <div className="space-y-1">
              <p className="font-bold flex items-center gap-1.5 text-sky-950 dark:text-sky-100">
                <Info className="size-4 text-sky-700 dark:text-sky-400" />
                ¿Cómo interpretar el percentil?
              </p>
              <p className="leading-relaxed">
                El percentil compara la lluvia observada con los valores históricos de períodos equivalentes. Un percentil bajo significa que se registró menos lluvia que en buena parte de los períodos históricos comparables. Por sí solo, no confirma una sequía agrícola ni un daño económico.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPercentileHelp(false)}
              className="text-xs font-bold text-sky-700 hover:text-sky-950 dark:text-sky-300 dark:hover:text-white cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* 4. GRÁFICO REFINADO DE COMPARACIÓN DE PRECIPITACIÓN */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
            <div>
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <TrendingDown className="size-4 text-brand-blue" />
                Comparación de Precipitación vs Climatología Histórica
              </h3>
              <p className="text-xs text-muted-foreground">
                {activeLocality.distrito} ({activeLocality.provincia}, {activeLocality.departamento}) • Ventana retrospectiva de {windowDays} días ({startDateStr} al {endDateStr})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
                Datos recientes 2026: No disponibles aún
              </span>
              <span className="rounded border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                Serie 2025: SENAMHI PISCOp v3.0
              </span>
            </div>
          </div>

          {/* Leyenda limpia y explicativa */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <span className="h-0.5 w-4 bg-sky-600 rounded-full" /> Observado PISCO (2025)
              </span>
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-slate-500" /> Normal Histórica PISCO (P50)
              </span>
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <span className="h-2.5 w-3.5 rounded-xs border border-red-300 bg-red-100 dark:bg-red-950/40" /> Rango histórico de referencia (P10–P20)
              </span>
            </div>
            <span className="text-xs font-mono font-semibold text-muted-foreground">Unidad: mm</span>
          </div>

          {/* Canvas SVG del Gráfico */}
          <div className="relative mt-2 h-[310px] w-full">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="h-full w-full overflow-visible select-none"
            >
              <defs>
                <linearGradient id="chartObsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Ejes y Cuadrícula Y */}
              {[0, 1, 2, 3, 4].map((step) => {
                const val = (maxVal / 4) * step;
                const y = yScale(val);
                return (
                  <g key={step}>
                    <line
                      x1={padding.left}
                      x2={chartWidth - padding.right}
                      y1={y}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                    <text
                      x={padding.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="text-[10px] font-mono fill-slate-400"
                    >
                      {Math.round(val)}
                    </text>
                  </g>
                );
              })}

              {/* Eje X (Fechas) */}
              {chartSeries
                .filter((_: any, idx: number) => idx % Math.max(1, Math.floor(chartSeries.length / 6)) === 0)
                .map((d: any) => {
                  const idx = chartSeries.indexOf(d);
                  const x = xScale(idx);
                  return (
                    <g key={d.date}>
                      <line
                        x1={x}
                        x2={x}
                        y1={padding.top + plotH}
                        y2={padding.top + plotH + 4}
                        stroke="#cbd5e1"
                      />
                      <text
                        x={x}
                        y={padding.top + plotH + 16}
                        textAnchor="middle"
                        className="text-[10px] font-sans fill-slate-500"
                      >
                        {d.date}
                      </text>
                    </g>
                  );
                })}

              {/* Zona de déficit sombreada (P10 - P20) */}
              <polygon points={deficitAreaPoints} fill="rgba(239, 68, 68, 0.08)" />

              {/* Línea P20 */}
              <path d={p20Path} fill="none" stroke="#f87171" strokeWidth="1.2" strokeDasharray="3 3" />

              {/* Línea Mediana Climatológica PISCO P50 */}
              <path d={normalPath} fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" />

              {/* Área observada */}
              <path d={obsAreaPath} fill="url(#chartObsGrad)" />

              {/* Línea observada PISCO 2025 */}
              <path d={obsPath} fill="none" stroke="#0284c7" strokeWidth="2.8" strokeLinecap="round" />

              {/* Crosshair al hacer hover */}
              {chartHover && (
                <g pointerEvents="none">
                  <line
                    x1={chartHover.x}
                    x2={chartHover.x}
                    y1={padding.top}
                    y2={padding.top + plotH}
                    stroke="#0f172a"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                  <circle
                    cx={chartHover.x}
                    cy={chartHover.y}
                    r="5.5"
                    fill="#0284c7"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                </g>
              )}

              {/* Capa invisible para capturar eventos del ratón */}
              <rect
                x={padding.left}
                y={padding.top}
                width={plotW}
                height={plotH}
                fill="transparent"
                className="cursor-crosshair"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const mouseX = ((e.clientX - rect.left) / rect.width) * chartWidth;
                  const relX = (mouseX - padding.left) / plotW;
                  const idx = Math.max(
                    0,
                    Math.min(chartSeries.length - 1, Math.round(relX * (chartSeries.length - 1)))
                  );
                  const d = chartSeries[idx];
                  setChartHover({
                    date: d.date,
                    day: d.day,
                    accumObs: d.accumObs,
                    accumNorm: d.accumNorm,
                    thresholdP20: d.thresholdP20,
                    thresholdP10: d.thresholdP10,
                    x: xScale(idx),
                    y: yScale(d.accumObs),
                  });
                }}
                onMouseLeave={() => setChartHover(null)}
              />
            </svg>

            {/* Tooltip flotante al hacer hover */}
            {chartHover && (
              <div
                className="pointer-events-none absolute z-20 rounded-md bg-navy px-3 py-2 text-[11px] text-white shadow-lg space-y-0.5"
                style={{
                  left: `${Math.min(chartHover.x + 10, chartWidth - 170)}px`,
                  top: `${Math.max(10, chartHover.y - 75)}px`,
                }}
              >
                <p className="font-bold border-b border-white/20 pb-0.5">
                  Fecha: {chartHover.date} (Día {chartHover.day} de {windowDays})
                </p>
                <p>Observado PISCO: <strong>{chartHover.accumObs.toFixed(1)} mm</strong></p>
                <p>Normal PISCO (P50): <strong>{chartHover.accumNorm.toFixed(1)} mm</strong></p>
                <p>Umbral Déficit (P20): <strong>{chartHover.thresholdP20.toFixed(1)} mm</strong></p>
                <p>
                  Diferencia vs P50:{" "}
                  <strong>
                    {chartHover.accumObs >= chartHover.accumNorm ? "+" : ""}
                    {(chartHover.accumObs - chartHover.accumNorm).toFixed(1)} mm
                  </strong>
                </p>
              </div>
            )}
          </div>

          {/* Lectura contextual dinámica debajo del gráfico */}
          <div className="rounded-md border border-border/70 bg-muted/20 px-3.5 py-2 text-xs text-foreground flex items-center justify-between">
            <span className="font-medium text-slate-800 dark:text-slate-200">
              📊 {getChartSummary(activeWinData.anomalyPct, activeWinData.percentile)}
            </span>
            <span className="text-[11px] text-muted-foreground italic">
              Serie con corte al 31/12/2025
            </span>
          </div>

          {/* Leyenda Secundaria: Escala de Referencia Climatológica (Compacta) */}
          <div className="rounded-lg border border-border/70 bg-muted/15 p-3 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="text-[11px] font-bold text-foreground">
                Escala de Referencia Climatológica (Distribución Empírica 1991–2020)
              </span>
              <span className="text-[10px] text-muted-foreground">
                Cálculo ECDF Type 7 • Guía analítica para clasificar la magnitud del déficit
              </span>
            </div>

            {/* 6 Bandas discretas como leyenda horizontal */}
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-1 text-center">
              <div className="rounded px-2 py-1 text-white text-[11px]" style={{ backgroundColor: "#dc2626" }}>
                <p className="font-bold">Déficit Extremo</p>
                <p className="text-[9px] opacity-90 font-mono">P ≤ 10</p>
              </div>
              <div className="rounded px-2 py-1 text-white text-[11px]" style={{ backgroundColor: "#ea580c" }}>
                <p className="font-bold">Déficit Severo</p>
                <p className="text-[9px] opacity-90 font-mono">10 &lt; P ≤ 20</p>
              </div>
              <div className="rounded px-2 py-1 text-white text-[11px]" style={{ backgroundColor: "#d97706" }}>
                <p className="font-bold">Déficit Moderado</p>
                <p className="text-[9px] opacity-90 font-mono">20 &lt; P ≤ 40</p>
              </div>
              <div className="rounded px-2 py-1 text-white text-[11px]" style={{ backgroundColor: "#64748b" }}>
                <p className="font-bold">Rango Normal</p>
                <p className="text-[9px] opacity-90 font-mono">40 &lt; P ≤ 60</p>
              </div>
              <div className="rounded px-2 py-1 text-white text-[11px]" style={{ backgroundColor: "#0d9488" }}>
                <p className="font-bold">Superávit Mod.</p>
                <p className="text-[9px] opacity-90 font-mono">60 &lt; P ≤ 80</p>
              </div>
              <div className="rounded px-2 py-1 text-white text-[11px]" style={{ backgroundColor: "#2563eb" }}>
                <p className="font-bold">Superávit Alto</p>
                <p className="text-[9px] opacity-90 font-mono">80 &lt; P ≤ 100</p>
              </div>
            </div>

            <p className="text-[10px] text-muted-foreground leading-normal">
              <strong>Nota metodológica:</strong> Los umbrales P10 y P20 corresponden a sequía meteorológica retrospectiva. No deben interpretarse como alertas operativas inmediatas ni daño agronómico directo hasta contrastar con humedad de suelo o vigor satelital.
            </p>
          </div>
        </div>

        {/* 5. SECCIÓN OPERATIVA: ¿QUÉ SIGNIFICA PARA LA GESTIÓN? */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 border-b border-border/60 pb-2.5">
            <Scale className="size-4 text-brand-blue" />
            <h3 className="text-sm font-bold text-foreground">
              ¿Qué significa para la gestión?
            </h3>
            <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
              Guía de Decisión Prudente
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
            {/* Bloque 1: Señal Climática */}
            <div className="rounded-lg border border-border/70 bg-muted/15 p-3.5 space-y-1.5">
              <span className="text-[10px] font-bold text-brand-blue uppercase tracking-wider">
                1. Señal Climática
              </span>
              <p className="font-semibold text-foreground">
                {businessInterp.signal}
              </p>
              <p className="text-muted-foreground text-[11px] leading-relaxed">
                El indicador refleja la posición del acumulado de {windowDays} días frente a 30 años de registros históricos oficiales de SENAMHI.
              </p>
            </div>

            {/* Bloque 2: Qué falta validar */}
            <div className="rounded-lg border border-border/70 bg-muted/15 p-3.5 space-y-1.5">
              <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                2. Qué falta validar
              </span>
              <p className="font-semibold text-foreground">
                El déficit de lluvia no confirma por sí solo daño agrícola
              </p>
              <ul className="text-muted-foreground text-[11px] space-y-0.5 list-disc list-inside">
                <li>Disponibilidad de información climática reciente 2026.</li>
                <li>Etapa fenológica y requerimiento hídrico del cultivo.</li>
                <li>Nivel de exposición de la cartera agropecuaria local.</li>
                <li>Reporte de campo o indicadores satelitales (NDVI).</li>
              </ul>
            </div>

            {/* Bloque 3: Siguiente paso sugerido */}
            <div className="rounded-lg border border-border/70 bg-muted/15 p-3.5 space-y-1.5">
              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                3. Siguiente paso sugerido
              </span>
              <p className="font-semibold text-foreground">
                Recomendación informativa prudente
              </p>
              <p className="text-muted-foreground text-[11px] leading-relaxed">
                Al tratarse de datos históricos al corte 31/12/2025, no corresponde emitir una recomendación de intervención basada en condiciones actuales. Cuando se habiliten datos recientes, ante un déficit persistente, validar con la agencia antes de escalar a Riesgos.
              </p>
              <p className="text-[10px] text-slate-500 italic">
                * No genera bloqueos de crédito ni comunicaciones automáticas a clientes.
              </p>
            </div>
          </div>
        </div>

        {/* 6. MAPA TERRITORIAL Y CATÁLOGO DE 15 LOCALIDADES */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/60 pb-3 gap-2">
            <div>
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <Compass className="size-4 text-brand-blue" />
                Mapa Territorial del Piloto (15 Localidades)
              </h3>
              <p className="text-xs text-muted-foreground">
                Puno (10 localidades) y Cusco (5 localidades) • Haz clic en un marcador o en el catálogo para inspeccionar la localidad
              </p>
            </div>
            <span className="rounded border border-border bg-muted/60 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
              Grilla SENAMHI 0.1°
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Canvas SVG del Mapa (8 cols) */}
            <div className="lg:col-span-8 relative h-[420px] w-full overflow-hidden rounded-lg border border-border/80 bg-slate-50 dark:bg-slate-950/40">
              <svg viewBox="0 0 640 540" className="h-full w-full select-none">
                {/* Departamentos */}
                {Object.entries(DEPT_PATHS).map(([deptName, pathData]) => {
                  const isTarget = deptName === "PUNO" || deptName === "CUSCO";
                  return (
                    <path
                      key={deptName}
                      d={pathData}
                      className={`transition-colors duration-200 ${
                        isTarget
                          ? "fill-slate-200/80 stroke-slate-400/80 dark:fill-slate-800/80 dark:stroke-slate-600"
                          : "fill-slate-100/50 stroke-slate-300/40 dark:fill-slate-900/40 dark:stroke-slate-800"
                      }`}
                      strokeWidth={isTarget ? 1.4 : 1}
                    />
                  );
                })}

                {/* Lago Titicaca */}
                <path
                  d="M 485,355 C 500,345 525,350 545,365 C 565,380 585,410 575,445 C 565,475 540,490 520,480 C 500,470 480,445 475,415 C 470,385 470,365 485,355 Z"
                  fill="#bae6fd"
                  stroke="#38bdf8"
                  strokeWidth="1.2"
                  opacity="0.8"
                />

                {/* Rótulos */}
                <text x="240" y="200" textAnchor="middle" className="text-[11px] font-extrabold fill-slate-500/70 tracking-widest pointer-events-none">
                  CUSCO
                </text>
                <text x="440" y="260" textAnchor="middle" className="text-[11px] font-extrabold fill-slate-500/70 tracking-widest pointer-events-none">
                  PUNO
                </text>
                <text x="530" y="420" textAnchor="middle" className="text-[8px] font-bold fill-sky-700 pointer-events-none">
                  LAGO TITICACA
                </text>

                {/* Marcadores de Localidades */}
                {LOCALITIES_DEMO.map((loc) => {
                  const isSelected = loc.id === localityId;
                  const matchesRegion =
                    region === "TODAS" || loc.departamento.toUpperCase() === region;
                  const locWinData = loc.windows[winKey];
                  const cat =
                    CATEGORIES[locWinData.catId as keyof typeof CATEGORIES] ||
                    CATEGORIES.RANGO_NORMAL;

                  return (
                    <g
                      key={loc.id}
                      onClick={() => setLocalityId(loc.id)}
                      className="cursor-pointer transition-transform duration-150"
                      opacity={matchesRegion ? 1 : 0.25}
                      pointerEvents={matchesRegion ? "auto" : "none"}
                    >
                      {/* Pulso de selección */}
                      {isSelected && (
                        <circle
                          cx={loc.svgX}
                          cy={loc.svgY}
                          r="16"
                          fill="none"
                          stroke={cat.color}
                          strokeWidth="2"
                          opacity="0.6"
                        >
                          <animate
                            attributeName="r"
                            values="8;18;8"
                            dur="2s"
                            repeatCount="indefinite"
                          />
                        </circle>
                      )}

                      {/* Punto */}
                      <circle
                        cx={loc.svgX}
                        cy={loc.svgY}
                        r={isSelected ? 7.5 : 5.5}
                        fill={cat.color}
                        stroke="#ffffff"
                        strokeWidth={isSelected ? 3 : 2}
                      />

                      {/* Texto de localidad */}
                      <text
                        x={loc.svgX + (loc.id === "moho" ? -42 : 9)}
                        y={loc.svgY + 3.5}
                        className="text-[9.5px] font-bold fill-slate-900 pointer-events-none"
                        style={{
                          paintOrder: "stroke",
                          stroke: "#ffffff",
                          strokeWidth: "2.5px",
                        }}
                      >
                        {loc.distrito}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="absolute bottom-2 right-2 rounded bg-background/80 px-2 py-0.5 text-[9px] text-muted-foreground backdrop-blur-sm">
                Geometría oficial IGN/INEI • Proyección Mercator local
              </div>
            </div>

            {/* Panel Selector Rápido de las 15 Localidades (4 cols) */}
            <div className="lg:col-span-4 rounded-lg border border-border bg-muted/10 p-3 space-y-3 h-[420px] flex flex-col justify-between overflow-hidden">
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Catálogo Piloto ({filteredLocalities.length} localidades)
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Selecciona una localidad para actualizar indicadores y gráficos:
                </p>
              </div>

              <div className="flex-1 overflow-y-auto space-y-1 pr-1 text-xs">
                {filteredLocalities.map((loc) => {
                  const isSelected = loc.id === localityId;
                  const locWin = loc.windows[winKey];
                  const interp = getBusinessInterpretation(locWin.catId, locWin.percentile, locWin.anomalyPct);
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => setLocalityId(loc.id)}
                      className={`w-full flex items-center justify-between rounded-md px-2.5 py-1.5 text-left transition-all ${
                        isSelected
                          ? "bg-brand-blue text-white font-semibold shadow-xs"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <div className="truncate pr-2">
                        <span className="block truncate">{loc.distrito}</span>
                        <span className={`text-[10px] ${isSelected ? "text-white/80" : "text-muted-foreground"}`}>
                          {loc.provincia}, {loc.departamento} ({loc.altitud}m)
                        </span>
                      </div>
                      <div className="shrink-0 flex items-center gap-1">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                            isSelected ? "bg-white/20 text-white" : interp.colorClass
                          }`}
                        >
                          {interp.badge} (P{Math.round(locWin.percentile)})
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-border/60 pt-2 text-[10px] text-muted-foreground flex items-center justify-between">
                <span>Total piloto: 15 localidades</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">100% integradas</span>
              </div>
            </div>
          </div>
        </div>

        {/* 7. FICHA TÉCNICA Y METODOLOGÍA DESPLEGABLES */}
        <div className="rounded-xl border border-border bg-card shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={() => setShowMethodology(!showMethodology)}
            className="w-full flex items-center justify-between p-4 text-left transition-colors hover:bg-muted/30 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Database className="size-4 text-brand-blue" />
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Metodología y calidad de los datos
                </h3>
                <p className="text-xs text-muted-foreground">
                  Detalles de la grilla SENAMHI PISCOp v3.0, algoritmos de cálculo, contraste técnico ERA5 y limitaciones (Clic para {showMethodology ? "ocultar" : "desplegar"})
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-brand-blue">
              <span>{showMethodology ? "Ocultar detalles" : "Ver metodología"}</span>
              {showMethodology ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
            </div>
          </button>

          {showMethodology && (
            <div className="border-t border-border p-5 space-y-4 bg-muted/10">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {/* Columna 1: Georreferenciación & Celda SENAMHI */}
                <div className="rounded-lg border border-border/70 bg-card p-4 space-y-2 text-xs">
                  <h4 className="font-bold uppercase tracking-wider text-muted-foreground">
                    1. Georreferenciación & Celda PISCO
                  </h4>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Distrito / Provincia</span>
                    <span className="font-bold text-foreground">{activeLocality.distrito} / {activeLocality.provincia}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Departamento</span>
                    <span className="font-bold text-foreground">{activeLocality.departamento}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Código UBIGEO</span>
                    <span className="font-mono font-bold text-foreground">{activeLocality.ubigeo}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Altitud Oficial</span>
                    <span className="font-mono font-bold text-foreground">{activeLocality.altitud.toLocaleString()} m.s.n.m.</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Centroide Distrital</span>
                    <span className="font-mono text-foreground">{activeLocality.lat.toFixed(3)}°, {activeLocality.lon.toFixed(3)}°</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">Celda PISCO (0.1°)</span>
                    <span className="font-mono text-foreground font-semibold">
                      {(activeLocality as any).celdaPisco
                        ? `${(activeLocality as any).celdaPisco.lat}°, ${(activeLocality as any).celdaPisco.lon}° (${(activeLocality as any).celdaPisco.distKm} km)`
                        : "Grilla SENAMHI"}
                    </span>
                  </div>
                </div>

                {/* Columna 2: Diagnóstico Detallado de Ventana */}
                <div className="rounded-lg border border-border/70 bg-card p-4 space-y-2 text-xs">
                  <h4 className="font-bold uppercase tracking-wider text-muted-foreground">
                    2. Diagnóstico Detallado ({windowDays}d)
                  </h4>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Acumulado Observado 2025</span>
                    <span className="font-mono font-bold text-foreground">{activeWinData.accumObs.toFixed(1)} mm</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Mediana Histórica P50</span>
                    <span className="font-mono font-bold text-foreground">{activeWinData.accumNorm.toFixed(1)} mm</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Umbral Severo (P20)</span>
                    <span className="font-mono text-foreground">{chartSeries[chartSeries.length - 1]?.thresholdP20.toFixed(1)} mm</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Umbral Extremo (P10)</span>
                    <span className="font-mono text-foreground">{chartSeries[chartSeries.length - 1]?.thresholdP10.toFixed(1)} mm</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Anomalía Porcentual</span>
                    <span className="font-mono font-bold text-foreground">
                      {activeWinData.anomalyPct !== null &&
                      activeWinData.anomalyPct !== undefined &&
                      isFinite(activeWinData.anomalyPct)
                        ? `${activeWinData.anomalyPct > 0 ? "+" : ""}${activeWinData.anomalyPct.toFixed(1)}%`
                        : "N/D"}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">Muestra Climatológica</span>
                    <span className="font-semibold text-foreground">N = {activeWinData.sampleSize} años (1991–2020)</span>
                  </div>
                </div>

                {/* Columna 3: Contraste ERA5 & Gobernanza */}
                <div className="rounded-lg border border-border/70 bg-card p-4 space-y-2 text-xs">
                  <h4 className="font-bold uppercase tracking-wider text-muted-foreground">
                    3. Contraste ERA5 & Gobernanza
                  </h4>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Fuente Histórica Oficial</span>
                    <span className="font-semibold text-foreground">SENAMHI PISCOp v3.0</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Algoritmo de Percentil</span>
                    <span className="font-semibold text-foreground">ECDF Type 7 Continuo</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Fuente de Contraste</span>
                    <span className="font-semibold text-slate-600 dark:text-slate-300">ERA5 de contraste (QA)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Sesgo Volumétrico ERA5</span>
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {(activeWinData as any).era5Contraste
                        ? `${(activeWinData as any).era5Contraste.sesgoVolumetricoPct > 0 ? "+" : ""}${(activeWinData as any).era5Contraste.sesgoVolumetricoPct}%`
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground">Correlación Ventana (r)</span>
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {(activeWinData as any).era5Contraste
                        ? `r = ${(activeWinData as any).era5Contraste.correlacionVentana}`
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">Alertas Operativas</span>
                    <span className="font-semibold text-muted-foreground">Deshabilitadas (Piloto)</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-border/50 pt-2 text-[11px] text-muted-foreground space-y-1">
                <p>
                  <strong>Limitaciones técnicas documentadas:</strong> (1) El día 29 de febrero cuenta con muestra reducida $N=8$ observaciones históricas (años bisiestos) y porta la bandera técnica BAJA_MUESTRA_N8. (2) En las localidades de transición a selva (Coasa, Sandia y Macusani), la orografía andina induce sobreestimación sistemática en ERA5, por lo que PISCO es la única referencia volumétrica válida. (3) No se mezclan precipitaciones de PISCO y ERA5.
                </p>
              </div>
            </div>
          )}
        </div>
        </>
      ) : submodulo === "vegetacion" ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 shadow-sm text-center space-y-3">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <Sprout className="size-6" />
          </div>
          <h3 className="text-base font-bold text-foreground">
            Submódulo 2: Estado de la Vegetación (NDVI / VCI)
          </h3>
          <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
            Pendiente de Desarrollo • Planificado para Fase 2
          </span>
          <p className="mx-auto max-w-xl text-xs text-muted-foreground leading-relaxed">
            Este componente incorporará el monitoreo satelital de vigor vegetal mediante imágenes Sentinel-2 y MODIS para evaluar el estrés de biomasa en pastizales altoandinos y cultivos de secano. Por principio de gobernanza, no se muestran datos ficticios hasta conectar la fuente calibrada.
          </p>
        </div>
      ) : submodulo === "balance" ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 shadow-sm text-center space-y-3">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
            <CloudRain className="size-6" />
          </div>
          <h3 className="text-base font-bold text-foreground">
            Submódulo 3: Balance Hídrico y Evapotranspiración (ET₀)
          </h3>
          <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
            Pendiente de Desarrollo • Planificado para Fase 2
          </span>
          <p className="mx-auto max-w-xl text-xs text-muted-foreground leading-relaxed">
            Cálculo de Evapotranspiración de Referencia (FAO-56 Penman-Monteith) y balance entre precipitación y demanda atmosférica. En la etapa actual, el déficit de precipitación es el único componente implementado.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 shadow-sm text-center space-y-3">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            <Layers className="size-6" />
          </div>
          <h3 className="text-base font-bold text-foreground">
            Submódulo 4: Evaluación Integrada Multicriterio
          </h3>
          <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            Bloqueado hasta Validación Agronómica
          </span>
          <p className="mx-auto max-w-xl text-xs text-muted-foreground leading-relaxed">
            Integración ponderada entre déficit pluviométrico, estrés de vegetación y balance hídrico. No se combinan variables en un índice sintético hasta contar con la metodología, pesos y validación empírica aprobada con Caja Los Andes.
          </p>
        </div>
      )}
    </div>
  );
}

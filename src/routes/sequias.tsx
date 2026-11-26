import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import {
  Droplets,
  Calendar,
  MapPin,
  Info,
  Search,
  Check,
  ChevronDown,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  HelpCircle,
  X,
  Sprout,
  CloudRain,
  Sun,
  Wind,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
} from "lucide-react";
import {
  FEN_LOCALITY_RISK,
  getFenPolicyProfile,
  type FenRiskLevel,
} from "@/data/fen-risk-policy";
import {
  DROUGHT_ERA5_DATA,
  MAP_GEOMETRIES,
  type LocalityData,
  type ChartPoint,
} from "@/data/drought-era5-data";
import { DROUGHT_SEASONAL_BALANCE_7D } from "@/data/drought-seasonal-balance";
import { useDroughtData, useDroughtBalance7d } from "@/hooks/use-api";
import {
  DetailedRecommendationsV5,
  type SupplementalRecommendationContext,
} from "@/components/DetailedRecommendationsV5";

export const Route = createFileRoute("/sequias")({
  component: SequiasModuleComponent,
});

const BASE_VB = { x: 0, y: 0, w: 640, h: 540 };

const LABEL_CONFIG: Record<string, { dx: number; dy: number; anchor: "start" | "end" | "middle" }> = {
  macusani: { dx: -11, dy: 3.5, anchor: "end" },
  coasa: { dx: 11, dy: 3.5, anchor: "start" },
  ayaviri: { dx: 0, dy: 14, anchor: "middle" },
  asillo: { dx: 0, dy: -12, anchor: "middle" },
  azangaro: { dx: 11, dy: 12, anchor: "start" },
  putina: { dx: 11, dy: -5, anchor: "start" },
  taraco: { dx: -11, dy: 4, anchor: "end" },
  huancane: { dx: 11, dy: -4, anchor: "start" },
  moho: { dx: 11, dy: 12, anchor: "start" },
  sandia: { dx: 11, dy: 3.5, anchor: "start" },
  santo_tomas: { dx: -11, dy: 3.5, anchor: "end" },
  livitaca: { dx: 0, dy: -11, anchor: "middle" },
  espinar: { dx: -11, dy: 3.5, anchor: "end" },
  sicuani: { dx: 11, dy: -3, anchor: "start" },
  ocongate: { dx: 11, dy: 3.5, anchor: "start" },
};

function mapCodigoToNivelV5(codigo: string): "Muy alto" | "Alto" | "Moderado" | "Bajo / Muy bajo" {
  if (codigo === "CRITICAMENTE_ESCASA") return "Muy alto";
  if (codigo === "ESCASA") return "Alto";
  if (codigo === "LIGERAMENTE_BAJA") return "Moderado";
  return "Bajo / Muy bajo";
}

function getPastelStatusStyle(codigo: string): {
  bg: string;
  text: string;
  heatHex: string;
  dotHex: string;
} {
  switch (codigo) {
    case "CRITICAMENTE_ESCASA":
      return { bg: "bg-[#FDEBEC]", text: "text-[#9F2F2D]", heatHex: "#DC2626", dotHex: "#B91C1C" };
    case "ESCASA":
      return { bg: "bg-[#FBF3DB]", text: "text-[#956400]", heatHex: "#EA580C", dotHex: "#C2410C" };
    case "LIGERAMENTE_BAJA":
      return { bg: "bg-[#FBF3DB]/70", text: "text-[#956400]", heatHex: "#EAB308", dotHex: "#CA8A04" };
    case "NORMAL":
      return { bg: "bg-[#EDF3EC]", text: "text-[#346538]", heatHex: "#22C55E", dotHex: "#15803D" };
    case "ABUNDANTE":
    case "EXCESIVA":
      return { bg: "bg-[#E1F3FE]", text: "text-[#1F6C9F]", heatHex: "#0284C7", dotHex: "#0369A1" };
    default:
      return { bg: "bg-[#F4F3EF]", text: "text-[#6B6E72]", heatHex: "#9CA3AF", dotHex: "#6B7280" };
  }
}

function getRetroPercentileBand(codigo: string): string {
  switch (codigo) {
    case "CRITICAMENTE_ESCASA":
      return "Entre los años más secos registrados";
    case "ESCASA":
      return "Muy por debajo de lo habitual";
    case "LIGERAMENTE_BAJA":
      return "Algo por debajo de lo habitual";
    case "NORMAL":
      return "Dentro del rango habitual";
    case "ABUNDANTE":
      return "Por encima de lo habitual";
    case "EXCESIVA":
      return "Entre los años más lluviosos";
    default:
      return "Sin referencia histórica suficiente";
  }
}

export function SequiasModuleComponent() {
  const { data: droughtApi, isFetching: fetchingDrought } = useDroughtData();
  const droughtData = droughtApi?.data || DROUGHT_ERA5_DATA;

  const [localityId, setLocalityId] = useState<string>("azangaro");
  const [windowDays, setWindowDays] = useState<30 | 60 | 90>(30);
  const [chartTab, setChartTab] = useState<"deficit" | "balance7d">("deficit");
  const [officeSearch, setOfficeSearch] = useState<string>("");
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [showWindowGuide, setShowWindowGuide] = useState<boolean>(false);
  const [showEvapGuide, setShowEvapGuide] = useState<boolean>(false);
  const [showFenGuide, setShowFenGuide] = useState<boolean>(false);
  const [showQuestionsPopover, setShowQuestionsPopover] = useState<boolean>(false);
  const [fenChecklist, setFenChecklist] = useState<Record<string, boolean>>({});
  const [hoveredBalanceDay, setHoveredBalanceDay] = useState<string | null>(null);
  const recommendationsRef = useRef<HTMLDivElement>(null);
  const questionsPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showQuestionsPopover) return;
    const handleOutside = (e: MouseEvent) => {
      if (questionsPopoverRef.current && !questionsPopoverRef.current.contains(e.target as Node)) {
        setShowQuestionsPopover(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [showQuestionsPopover]);
  const [mapFilter, setMapFilter] = useState<"TODAS" | "DEFICIT" | "PUNO" | "CUSCO">("TODAS");

  // Viewport SVG (Zoom & Pan)
  const [viewBox, setViewBox] = useState(BASE_VB);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [panStartVb, setPanStartVb] = useState(BASE_VB);
  const [hoverLocality, setHoverLocality] = useState<{ id: string; x: number; y: number } | null>(null);
  const [hoverChartPoint, setHoverChartPoint] = useState<ChartPoint | null>(null);

  const mapSvgRef = useRef<SVGSVGElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const locParam = params.get("localidad")?.trim().toLowerCase();
    const winParam = params.get("ventana")?.trim();
    if (locParam && droughtData[locParam]) {
      setLocalityId(locParam);
    }
    if (winParam === "30" || winParam === "60" || winParam === "90") {
      setWindowDays(Number(winParam) as 30 | 60 | 90);
    }
  }, [droughtData]);

  const allLocalities = useMemo(() => Object.values(droughtData), [droughtData]);

  const activeLocality: LocalityData = useMemo(() => {
    return droughtData[localityId] || droughtData["azangaro"] || allLocalities[0]!;
  }, [localityId, droughtData, allLocalities]);

  const activeWindowData = useMemo(() => {
    return activeLocality.windows[String(windowDays) as "30" | "60" | "90"];
  }, [activeLocality, windowDays]);

  // Pronóstico 7 días de Lluvia vs Evapotranspiración (ET0) desde Open-Meteo
  const { data: balance7d, isLoading: loadingBalance7d } = useDroughtBalance7d(
    activeLocality.info.lat,
    activeLocality.info.lon
  );

  const balance7dSummary = useMemo(() => {
    if (!balance7d || balance7d.netBalance7d === null || balance7d.totalEt07d === null) {
      return null;
    }
    const net = balance7d.netBalance7d;
    const et0 = balance7d.totalEt07d;
    const rain = balance7d.totalRain7d ?? 0;

    // Comparación estacional equivalente (ventanas 7d del mismo mes en 2017-2026)
    const monthIdx = new Date().getMonth(); // 0..11
    const seasonal = DROUGHT_SEASONAL_BALANCE_7D[activeLocality.info.id]?.[monthIdx] || {
      p10: -35,
      p25: -25,
      p50: -15,
      p75: -3,
    };

    const rangePositionText =
      net < seasonal.p10
        ? "Zona crítica (muy por debajo de lo habitual en este mes)."
        : net < seasonal.p25
        ? "Zona seca (por debajo del rango habitual de este mes)."
        : net <= seasonal.p75
        ? "Rango habitual del mes (comportamiento normal para esta época)."
        : "Zona favorable (lluvias previstas compensan mejor la evaporación de este mes).";

    const rainQual =
      rain >= 25
        ? "Lluvias frecuentes / importantes"
        : rain >= 8
        ? "Lluvias ligeras a moderadas"
        : "Lluvias muy escasas";

    if (net >= 0 || net >= seasonal.p75) {
      return {
        pillText: "Próximos 7 días: Balance favorable para la época",
        pillClass: "bg-[#EDF3EC] text-[#346538] border-[#346538]/20",
        seasonal,
        rangePositionText,
        qualitativeForecast: `${rainQual} que ayudan a compensar la evaporación atmosférica de esta semana.`,
        verdictTitle: "Perspectiva próximos 7 días: Condiciones atmosféricas favorables",
        verdictTone: "alivio" as const,
        verdictDetail: "Las lluvias previstas para los próximos 7 días compensan mejor la evaporación que lo habitual en este mes.",
        context: {
          label: "Perspectiva próximos 7 días — Balance Atmosférico Referencial",
          detail: "Las lluvias previstas superan o compensan la demanda evaporativa habitual de este mes. Puede contribuir a atenuar el estrés superficial; verificar en campo.",
          tone: "alivio",
        } as SupplementalRecommendationContext,
      };
    }

    if (net < seasonal.p10) {
      return {
        pillText: "Próximos 7 días: Demanda de evaporación crítica",
        pillClass: "bg-[#FDEBEC] text-[#9F2F2D] border-[#9F2F2D]/20",
        seasonal,
        rangePositionText,
        qualitativeForecast: `${rainQual} frente a una demanda de evaporación atmosférica mucho más alta de lo habitual.`,
        verdictTitle: "Perspectiva próximos 7 días: Semana más seca y evaporativa de lo habitual",
        verdictTone: "agravamiento" as const,
        verdictDetail: "La demanda evaporativa atmosférica supera ampliamente a las lluvias previstas, ubicándose en el tramo más seco del mes.",
        context: {
          label: "Perspectiva próximos 7 días — Balance Atmosférico Referencial",
          detail: "La demanda evaporativa prevista supera ampliamente a las lluvias de la semana. Condición atmosférica desfavorable que puede acentuar el déficit.",
          tone: "agravamiento",
        } as SupplementalRecommendationContext,
      };
    }

    if (net < seasonal.p25) {
      return {
        pillText: "Próximos 7 días: Más seco de lo habitual",
        pillClass: "bg-[#FBF3DB] text-[#956400] border-[#956400]/20",
        seasonal,
        rangePositionText,
        qualitativeForecast: `${rainQual} frente a una evaporación atmosférica algo mayor a lo normal del mes.`,
        verdictTitle: "Perspectiva próximos 7 días: Semana ligeramente más seca de lo habitual",
        verdictTone: "agravamiento" as const,
        verdictDetail: "La demanda evaporativa supera a la lluvia prevista, ubicándose por debajo del rango normal de este mes.",
        context: {
          label: "Perspectiva próximos 7 días — Balance Atmosférico Referencial",
          detail: "La evaporación atmosférica prevista supera a las lluvias de la semana; sin señales de alivio en los próximos 7 días.",
          tone: "agravamiento",
        } as SupplementalRecommendationContext,
      };
    }

    return {
      pillText: "Próximos 7 días: Comportamiento habitual del mes",
      pillClass: "bg-[#FBF3DB]/70 text-[#956400] border-[#956400]/20",
      seasonal,
      rangePositionText,
      qualitativeForecast: `${rainQual} acompañadas de evaporación atmosférica normal para esta época del año.`,
      verdictTitle: "Perspectiva próximos 7 días: Comportamiento habitual para este mes",
      verdictTone: "neutro" as const,
      verdictDetail: "La relación entre lluvia y demanda evaporativa está dentro del rango normal esperado para esta época.",
      context: {
        label: "Perspectiva próximos 7 días — Balance Atmosférico Referencial",
        detail: "Comportamiento atmosférico dentro del rango habitual de este mes. No revierte un déficit acumulado previo, pero tampoco representa un extremo adicional.",
        tone: "neutro",
      } as SupplementalRecommendationContext,
    };
  }, [balance7d, activeLocality.info.id]);

  const filteredOffices = useMemo(() => {
    const q = officeSearch.trim().toLowerCase();
    if (!q) return allLocalities;
    return allLocalities.filter(
      (l) =>
        l.info.distrito.toLowerCase().includes(q) ||
        l.info.departamento.toLowerCase().includes(q) ||
        l.info.provincia.toLowerCase().includes(q)
    );
  }, [allLocalities, officeSearch]);

  const visibleMapLocalities = useMemo(() => {
    return allLocalities.filter((l) => {
      const win = l.windows[String(windowDays) as "30" | "60" | "90"];
      if (mapFilter === "DEFICIT") return win && win.clasificacion.nivelAlerta > 0;
      if (mapFilter === "PUNO") return l.info.departamento.toUpperCase() === "PUNO";
      if (mapFilter === "CUSCO") return l.info.departamento.toUpperCase() === "CUSCO";
      return true;
    });
  }, [allLocalities, windowDays, mapFilter]);

  const summaryCounts = useMemo(() => {
    let deficit = 0;
    for (const l of allLocalities) {
      const win = l.windows[String(windowDays) as "30" | "60" | "90"];
      if (win && win.clasificacion.nivelAlerta > 0) deficit++;
    }
    return { total: allLocalities.length, deficit };
  }, [allLocalities, windowDays]);

  const animateViewBox = useCallback(
    (target: { x: number; y: number; w: number; h: number }) => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      const start = { ...viewBox };
      const t0 = performance.now();
      const duration = 260;

      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const ease = 1 - Math.pow(1 - p, 3);
        setViewBox({
          x: start.x + (target.x - start.x) * ease,
          y: start.y + (target.y - start.y) * ease,
          w: start.w + (target.w - start.w) * ease,
          h: start.h + (target.h - start.h) * ease,
        });
        if (p < 1) animFrameRef.current = requestAnimationFrame(step);
      };
      animFrameRef.current = requestAnimationFrame(step);
    },
    [viewBox]
  );

  const handleZoom = (factor: number) => {
    const newW = Math.max(160, Math.min(BASE_VB.w, viewBox.w * factor));
    const newH = newW * (BASE_VB.h / BASE_VB.w);
    const cx = viewBox.x + viewBox.w / 2;
    const cy = viewBox.y + viewBox.h / 2;
    const x = Math.max(0, Math.min(BASE_VB.w - newW, cx - newW / 2));
    const y = Math.max(0, Math.min(BASE_VB.h - newH, cy - newH / 2));
    animateViewBox({ x, y, w: newW, h: newH });
  };

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest(".map-pin")) return;
    setIsPanning(true);
    setPanStart({ x: e.clientX, y: e.clientY });
    setPanStartVb(viewBox);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isPanning || !mapSvgRef.current) return;
    const rect = mapSvgRef.current.getBoundingClientRect();
    const dx = ((e.clientX - panStart.x) / rect.width) * panStartVb.w;
    const dy = ((e.clientY - panStart.y) / rect.height) * panStartVb.h;
    setViewBox({
      x: Math.max(0, Math.min(BASE_VB.w - panStartVb.w, panStartVb.x - dx)),
      y: Math.max(0, Math.min(BASE_VB.h - panStartVb.h, panStartVb.y - dy)),
      w: panStartVb.w,
      h: panStartVb.h,
    });
  };

  const statusStyle = getPastelStatusStyle(activeWindowData.clasificacion.codigo);
  const anomalia = activeWindowData.anomaliaPorcentual;
  const nivelV5 = mapCodigoToNivelV5(activeWindowData.clasificacion.codigo);

  // Datos de gráfico acumulado
  const chartPoints = activeWindowData.chartSeries || [];
  const maxChartY = useMemo(() => {
    let maxVal = activeWindowData.normalClimatologicaMm || 50;
    for (const pt of chartPoints) {
      if (pt.accumObs > maxVal) maxVal = pt.accumObs;
      if (pt.accumNorm > maxVal) maxVal = pt.accumNorm;
    }
    return Math.ceil(maxVal * 1.12);
  }, [chartPoints, activeWindowData.normalClimatologicaMm]);

  const toChartX = (idx: number) => {
    if (chartPoints.length <= 1) return 44;
    return 44 + (idx / (chartPoints.length - 1)) * 416;
  };
  const toChartY = (val: number) => {
    return 190 - (val / Math.max(1, maxChartY)) * 165;
  };

  const obsPath = chartPoints
    .map((pt, i) => `${i === 0 ? "M" : "L"}${toChartX(i).toFixed(1)},${toChartY(pt.accumObs).toFixed(1)}`)
    .join(" ");
  const normPath = chartPoints
    .map((pt, i) => `${i === 0 ? "M" : "L"}${toChartX(i).toFixed(1)},${toChartY(pt.accumNorm).toFixed(1)}`)
    .join(" ");
  const p20Path = chartPoints
    .map((pt, i) => `${i === 0 ? "M" : "L"}${toChartX(i).toFixed(1)},${toChartY(pt.thresholdP20).toFixed(1)}`)
    .join(" ");

  const v5LocationContext = useMemo(
    () => ({
      id: activeLocality.info.id,
      departamento: activeLocality.info.departamento,
      zona: activeLocality.info.departamento === "Puno" ? "Sierra" : "Sierra",
      altitud: activeLocality.info.altitud_msnm,
    }),
    [activeLocality]
  );

  return (
    <div className="w-full space-y-4 pb-10">
      {/* A. ENCABEZADO */}
      <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#FBF3DB] text-[#956400] dark:bg-amber-950 dark:text-amber-300">
                <Droplets className="size-4" />
              </span>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111111] dark:text-foreground">
                Módulo Sequías
              </h1>
              <span className="inline-flex items-center rounded-full bg-[#FBF3DB] text-[#956400] dark:bg-amber-950 dark:text-amber-300 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                Monitoreo Observado
              </span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Comparación de la lluvia reciente frente a lo que suele llover en esta época en Puno y Cusco.
            </p>
          </div>

          <div className="flex items-center">
            {(() => {
              const fenInfo = FEN_LOCALITY_RISK[activeLocality.info.id];
              const fenLevel: FenRiskLevel = fenInfo?.nivelRiesgo ?? "No especificado";
              const isVeryHigh = fenLevel === "Muy Alto";
              const isHigh = fenLevel === "Alto";
              return (
                <button
                  type="button"
                  onClick={() => setShowFenGuide(true)}
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    isVeryHigh
                      ? "border-[#F5C2C7] bg-[#FDEBEC] text-[#9F2F2D] hover:bg-[#FADBD8]"
                      : isHigh
                      ? "border-[#FDE68A] bg-[#FBF3DB] text-[#956400] hover:bg-[#F9EBBF]"
                      : "border-[#EAEAEA] bg-[#F7F6F3] text-foreground hover:bg-[#EAEAEA]/60"
                  }`}
                >
                  <ShieldCheck className="size-4 shrink-0" />
                  <span>Guía de Visita y Criterio FEN · {fenLevel}</span>
                </button>
              );
            })()}
          </div>
        </div>
      </div>

      {/* B. SELECTOR ÚNICO DE OFICINA + VENTANA (30/60/90D) + CONTEXTO */}
      <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
              Seleccionar oficina / distrito (Puno y Cusco)
            </label>

            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className="w-full flex items-center justify-between gap-2 rounded-lg border border-[#EAEAEA] dark:border-border bg-background px-3 py-2 text-left text-sm font-semibold text-foreground hover:border-[#1F6C9F]/60 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <MapPin className="size-4 text-[#1F6C9F] shrink-0" />
                <span>
                  {activeLocality.info.distrito}{" "}
                  <span className="font-normal text-muted-foreground">
                    — {activeLocality.info.departamento} ({activeLocality.info.provincia})
                  </span>
                </span>
              </span>
              <ChevronDown className="size-4 text-muted-foreground shrink-0" />
            </button>

            {dropdownOpen && (
              <div className="absolute z-30 mt-1.5 w-full rounded-xl border border-[#EAEAEA] dark:border-border bg-card shadow-sm overflow-hidden">
                <div className="p-2 border-b border-[#EAEAEA] dark:border-border bg-[#F7F6F3] dark:bg-muted/20">
                  <div className="relative">
                    <Search className="size-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={officeSearch}
                      onChange={(e) => setOfficeSearch(e.target.value)}
                      placeholder="Buscar distrito, provincia o departamento..."
                      autoFocus
                      className="w-full rounded-md border border-[#EAEAEA] dark:border-border bg-card pl-8 pr-3 py-1.5 text-xs text-foreground outline-none focus:ring-1 focus:ring-[#1F6C9F]"
                    />
                  </div>
                </div>
                <div className="max-h-60 overflow-y-auto divide-y divide-[#EAEAEA]/60 dark:divide-border/40">
                  {filteredOffices.map((loc) => {
                    const w = loc.windows[String(windowDays) as "30" | "60" | "90"];
                    const st = getPastelStatusStyle(w.clasificacion.codigo);
                    const isSel = loc.info.id === activeLocality.info.id;
                    return (
                      <button
                        key={loc.info.id}
                        type="button"
                        onClick={() => {
                          setLocalityId(loc.info.id);
                          setDropdownOpen(false);
                          setOfficeSearch("");
                        }}
                        className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-[#F7F6F3] dark:hover:bg-muted/50 cursor-pointer ${
                          isSel ? "bg-[#E1F3FE]/50 dark:bg-sky-950/30 font-semibold" : ""
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {isSel ? (
                            <Check className="size-3.5 text-[#1F6C9F] shrink-0" />
                          ) : (
                            <span className="size-3.5 shrink-0" />
                          )}
                          <div className="truncate">
                            <span className="text-foreground">{loc.info.distrito}</span>
                            <span className="text-muted-foreground ml-1.5">
                              ({loc.info.departamento} · {loc.info.provincia})
                            </span>
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${st.bg} ${st.text}`}>
                          {w.clasificacion.etiquetaAmigable}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Selector de Ventana 30 / 60 / 90 días */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Ventana de análisis observado
              </span>
              <button
                type="button"
                onClick={() => setShowWindowGuide(true)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1F6C9F] hover:underline cursor-pointer"
              >
                <HelpCircle className="size-3.5" />
                <span>¿Cómo leer 30, 60 y 90 días?</span>
              </button>
            </div>
            <div className="inline-flex rounded-lg border border-[#EAEAEA] dark:border-border bg-[#F7F6F3] dark:bg-muted/30 p-0.5">
              {([
                { d: 30, hint: "Corto plazo: lluvias recientes para siembras y germinación" },
                { d: 60, hint: "Mediano plazo: persistencia de déficit en desarrollo de campaña" },
                { d: 90, hint: "Largo plazo: impacto acumulado en pastos, bofedales y ganado" },
              ] as const).map(({ d, hint }) => (
                <button
                  key={d}
                  type="button"
                  title={hint}
                  onClick={() => setWindowDays(d)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    windowDays === d
                      ? "bg-[#111111] text-white"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {d} días
                </button>
              ))}
            </div>
            <p className="text-[10.5px] text-muted-foreground mt-1">
              {windowDays === 30
                ? "Corto plazo: ideal para evaluar arranque de siembras y lluvias recientes."
                : windowDays === 60
                ? "Mediano plazo: muestra si la falta de lluvia ya es persistente en campaña."
                : "Largo plazo: útil para ganadería, pastos, reservas de forraje y agua."}
            </p>
          </div>

          {/* CTA directo a Recomendaciones Dinámicas */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={() =>
                recommendationsRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#111111] bg-card px-3.5 py-2 text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
            >
              <span>Ver recomendaciones</span>
              <ArrowDown className="size-3.5 shrink-0" />
            </button>
          </div>
        </div>

        {/* Lectura rápida comparativa 30d / 60d / 90d en 1 línea + Próximos 7d ET0 */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EAEAEA] dark:border-border text-[11px] text-muted-foreground">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-foreground">Tendencia multi-ventana:</span>
            {([30, 60, 90] as const).map((wKey) => {
              const wObj = activeLocality.windows[String(wKey) as "30" | "60" | "90"];
              const st = getPastelStatusStyle(wObj.clasificacion.codigo);
              return (
                <button
                  key={wKey}
                  type="button"
                  onClick={() => setWindowDays(wKey)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 border cursor-pointer transition-colors ${
                    windowDays === wKey
                      ? "border-[#111111]/30 font-semibold"
                      : "border-[#EAEAEA] opacity-80 hover:opacity-100"
                  } ${st.bg} ${st.text}`}
                >
                  <span>{wKey} días:</span>
                  <span className="font-mono">
                    {wObj.anomaliaPorcentual > 0 ? "+" : ""}
                    {wObj.anomaliaPorcentual.toFixed(0)}%
                  </span>
                </button>
              );
            })}
          </div>

          {balance7dSummary && (
            <button
              type="button"
              onClick={() => setChartTab("balance7d")}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium cursor-pointer transition-opacity hover:opacity-90 ${balance7dSummary.pillClass}`}
              title="Ver detalle de Balance Hídrico 7 días (Lluvia vs. ET0)"
            >
              <span>{balance7dSummary.pillText}</span>
            </button>
          )}
        </div>
      </div>

      {/* C. INDICADORES PRINCIPALES */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-4 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Lluvia observada ({windowDays} días)
          </span>
          <div className="my-1.5 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold font-mono tracking-tight text-[#111111] dark:text-foreground">
              {activeWindowData.acumuladoObservadoMm.toFixed(1)}
            </span>
            <span className="text-xs font-medium text-muted-foreground">mm</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Equivale a ~{Math.round(activeWindowData.acumuladoObservadoMm)} litros por m² en {windowDays} días.
          </p>
        </div>

        <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-4 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Normal climática esperada
          </span>
          <div className="my-1.5 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold font-mono tracking-tight text-[#111111] dark:text-foreground">
              {activeWindowData.normalClimatologicaMm.toFixed(1)}
            </span>
            <span className="text-xs font-medium text-muted-foreground">mm</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Promedio histórico (1991–2020) esperado para esta época.
          </p>
        </div>

        <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-4 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Anomalía hídrica
          </span>
          <div className="my-1.5 flex items-center gap-2">
            {anomalia < 0 ? (
              <TrendingDown className="size-5 text-[#9F2F2D]" />
            ) : (
              <TrendingUp className="size-5 text-[#346538]" />
            )}
            <span
              className={`text-3xl font-bold font-mono tracking-tight ${
                anomalia <= -30
                  ? "text-[#9F2F2D]"
                  : anomalia < 0
                  ? "text-[#956400]"
                  : "text-[#346538]"
              }`}
            >
              {anomalia > 0 ? "+" : ""}
              {anomalia.toFixed(1)}%
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Diferencia acumulada respecto a lo normal ({(activeWindowData.acumuladoObservadoMm - activeWindowData.normalClimatologicaMm).toFixed(1)} mm).
          </p>
        </div>

        <div ref={questionsPopoverRef} className="relative">
          <button
            type="button"
            onClick={() => setShowQuestionsPopover((o) => !o)}
            className={`w-full h-full text-left minimal-card rounded-xl border border-[#EAEAEA] dark:border-border ${statusStyle.bg} p-4 flex flex-col justify-between cursor-pointer hover:border-[#111111]/30 transition-colors`}
            aria-expanded={showQuestionsPopover}
          >
            <span className={`text-[11px] font-bold uppercase tracking-wider ${statusStyle.text}`}>
              Déficit de precipitación ({windowDays} días)
            </span>
            <div className="my-1.5 flex items-center gap-2">
              <span className={`text-xl font-bold tracking-tight ${statusStyle.text}`}>
                {activeWindowData.clasificacion.etiquetaAmigable}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">
                {getRetroPercentileBand(activeWindowData.clasificacion.codigo)}
              </span>
              <span className={`inline-flex items-center gap-1 font-semibold shrink-0 ${statusStyle.text}`}>
                <span>3 preguntas</span>
                <ChevronDown
                  className={`size-3.5 transition-transform ${showQuestionsPopover ? "rotate-180" : ""}`}
                />
              </span>
            </div>
          </button>

          {/* Burbuja flotante con las 3 preguntas clave para el ADN */}
          {showQuestionsPopover && (
            <div className="absolute right-0 top-full mt-2 z-40 w-[330px] sm:w-[430px] rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-4 shadow-md space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-2">
                <span className="text-xs font-bold text-foreground">
                  Diagnóstico rápido en 3 preguntas — {activeLocality.info.distrito}
                </span>
                <button
                  type="button"
                  onClick={() => setShowQuestionsPopover(false)}
                  className="rounded p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label="Cerrar resumen"
                >
                  <X className="size-3.5" />
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <div className="rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-2.5 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    1. ¿Llueve menos de lo habitual? ({windowDays} días)
                  </span>
                  <p className="text-foreground leading-relaxed">
                    {anomalia <= -20 ? (
                      <>
                        <strong>Sí.</strong> Llovió mucho menos de lo normal para esta época del año (
                        <strong>{activeWindowData.clasificacion.etiquetaAmigable}</strong>).
                      </>
                    ) : anomalia < 0 ? (
                      <>
                        <strong>Ligeramente menos.</strong> Las lluvias acumuladas están un poco por
                        debajo de lo habitual para esta época.
                      </>
                    ) : (
                      <>
                        <strong>No.</strong> Las lluvias acumuladas están dentro o por encima de lo
                        normal para esta época del año.
                      </>
                    )}
                  </p>
                </div>

                <div className="rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-2.5 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    2. ¿Qué se espera en los próximos 7 días?
                  </span>
                  <p className="text-foreground leading-relaxed">
                    {balance7dSummary
                      ? balance7dSummary.qualitativeForecast
                      : "Consultando pronóstico de lluvia y demanda evaporativa atmosférica..."}
                  </p>
                </div>

                <div className="rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-2.5 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    3. ¿Mejora, se mantiene o podría agravarse?
                  </span>
                  <p className="text-foreground leading-relaxed">
                    {balance7dSummary ? (
                      anomalia >= 0 ? (
                        balance7dSummary.verdictTone === "agravamiento" ? (
                          <>
                            <strong>Atención preventiva.</strong> El acumulado previo es bueno, pero la
                            próxima semana viene más seca de lo habitual.
                          </>
                        ) : (
                          <>
                            <strong>Condiciones favorables.</strong> No hay déficit de lluvia acumulado y
                            la próxima semana se mantiene estable.
                          </>
                        )
                      ) : balance7dSummary.verdictTone === "alivio" ? (
                        <>
                          <strong>Posible alivio parcial.</strong> Se esperan lluvias más favorables que
                          lo habitual para este mes; verificar recuperación en campo.
                        </>
                      ) : balance7dSummary.verdictTone === "agravamiento" ? (
                        <>
                          <strong>Podría agravarse.</strong> La demanda de evaporación supera a las
                          lluvias previstas en una semana más seca de lo normal.
                        </>
                      ) : (
                        <>
                          <strong>Se mantiene el déficit.</strong> La próxima semana será normal para la
                          época, sin lluvias suficientes para revertir lo acumulado.
                        </>
                      )
                    ) : (
                      "Evaluando tendencia combinada..."
                    )}
                  </p>
                </div>
              </div>

              <p className="text-[10.5px] text-muted-foreground leading-snug pt-1 border-t border-[#EAEAEA]">
                <strong>Nota aclaratoria:</strong> Se diferencia la lluvia caída de la demanda de evaporación del aire. Ninguno de estos indicadores mide directamente cuánta humedad queda dentro del suelo.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* D. MAPA DE CALOR TIPO SENAMHI (7 COLS) + CURVA ACUMULADA (5 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* MAPA DE CALOR TERRITORIAL ESTILO SENAMHI */}
        <div className="minimal-card lg:col-span-7 rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAEAEA] dark:border-border pb-2.5">
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-foreground">
                Mapa de Calor Territorial (Puno y Cusco)
              </h2>
              <p className="text-xs text-muted-foreground">
                Superficie de severidad hídrica ({windowDays} días) · Clic en una localidad para inspeccionarla
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {(
                [
                  { id: "TODAS", label: "Todas" },
                  { id: "DEFICIT", label: "Con déficit" },
                  { id: "PUNO", label: "Puno" },
                  { id: "CUSCO", label: "Cusco" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setMapFilter(f.id)}
                  className={`px-2 py-1 rounded-md border font-medium cursor-pointer transition-colors ${
                    mapFilter === f.id
                      ? "bg-[#111111] text-white border-[#111111]"
                      : "bg-card text-muted-foreground border-[#EAEAEA] hover:text-foreground"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div
            ref={mapContainerRef}
            className="relative rounded-lg border border-[#EAEAEA] dark:border-border bg-[#F7F6F3] dark:bg-slate-900/50 overflow-hidden select-none"
          >
            {/* Controles de zoom discretos */}
            <div className="absolute right-2.5 top-2.5 z-10 flex items-center gap-1 rounded-lg border border-[#EAEAEA] bg-white/90 px-1.5 py-1 backdrop-blur-xs">
              <button
                type="button"
                onClick={() => handleZoom(0.75)}
                className="p-1 rounded hover:bg-[#F7F6F3] text-foreground cursor-pointer"
                title="Acercar"
              >
                <ZoomIn className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleZoom(1.3)}
                className="p-1 rounded hover:bg-[#F7F6F3] text-foreground cursor-pointer"
                title="Alejar"
              >
                <ZoomOut className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => animateViewBox(BASE_VB)}
                className="p-1 rounded hover:bg-[#F7F6F3] text-foreground cursor-pointer"
                title="Restablecer vista"
              >
                <RotateCcw className="size-3.5" />
              </button>
            </div>

            <svg
              ref={mapSvgRef}
              viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
              className="w-full h-[360px] sm:h-[400px] cursor-grab active:cursor-grabbing"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={() => setIsPanning(false)}
              onMouseLeave={() => setIsPanning(false)}
            >
              <defs>
                <clipPath id="punoCuscoClip">
                  <path d={MAP_GEOMETRIES.deptPaths.CUSCO} />
                  <path d={MAP_GEOMETRIES.deptPaths.PUNO} />
                </clipPath>
                <filter id="senamhiBlur" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="24" />
                </filter>
                {visibleMapLocalities.map((loc) => {
                  const win = loc.windows[String(windowDays) as "30" | "60" | "90"];
                  const st = getPastelStatusStyle(win.clasificacion.codigo);
                  return (
                    <radialGradient key={`hg_${loc.info.id}`} id={`hg_${loc.info.id}`}>
                      <stop offset="0%" stopColor={st.heatHex} stopOpacity="0.68" />
                      <stop offset="55%" stopColor={st.heatHex} stopOpacity="0.32" />
                      <stop offset="100%" stopColor={st.heatHex} stopOpacity="0" />
                    </radialGradient>
                  );
                })}
              </defs>

              {/* Departamentos vecinos de contexto */}
              <path d={MAP_GEOMETRIES.deptPaths.APURIMAC} fill="#EFECE6" stroke="#DFDCD5" strokeWidth="0.9" />
              <path d={MAP_GEOMETRIES.deptPaths.AREQUIPA} fill="#EFECE6" stroke="#DFDCD5" strokeWidth="0.9" />
              <path d={MAP_GEOMETRIES.deptPaths["MADRE DE DIOS"]} fill="#EFECE6" stroke="#DFDCD5" strokeWidth="0.9" />
              <path d={MAP_GEOMETRIES.deptPaths.MOQUEGUA} fill="#EFECE6" stroke="#DFDCD5" strokeWidth="0.9" />
              <path d={MAP_GEOMETRIES.deptPaths.TACNA} fill="#EFECE6" stroke="#DFDCD5" strokeWidth="0.9" />

              {/* Base territorial Cusco y Puno */}
              <path d={MAP_GEOMETRIES.deptPaths.CUSCO} fill="#FFFFFF" stroke="#D4D4D0" strokeWidth="1.2" />
              <path d={MAP_GEOMETRIES.deptPaths.PUNO} fill="#FFFFFF" stroke="#D4D4D0" strokeWidth="1.2" />

              {/* Capa continua de calor tipo Monitor de Sequías SENAMHI */}
              <g clipPath="url(#punoCuscoClip)" filter="url(#senamhiBlur)">
                {visibleMapLocalities.map((loc) => (
                  <circle
                    key={`heat_${loc.info.id}`}
                    cx={loc.info.svgX}
                    cy={loc.info.svgY}
                    r={68}
                    fill={`url(#hg_${loc.info.id})`}
                  />
                ))}
              </g>

              {/* Lago Titicaca */}
              <path
                d={MAP_GEOMETRIES.lakeTiticacaPath}
                fill="#D6ECFA"
                stroke="#7FB8DC"
                strokeWidth="1"
              />

              {/* Límites departamentales nítidos */}
              <path d={MAP_GEOMETRIES.deptPaths.CUSCO} fill="none" stroke="#9E9E98" strokeWidth="1.1" />
              <path d={MAP_GEOMETRIES.deptPaths.PUNO} fill="none" stroke="#9E9E98" strokeWidth="1.1" />

              {/* Rótulos departamentales */}
              <text x="155" y="180" fontSize="11" fontWeight="700" fill="#6B6E72" letterSpacing="2">
                CUSCO
              </text>
              <text x="410" y="210" fontSize="11" fontWeight="700" fill="#6B6E72" letterSpacing="2">
                PUNO
              </text>

              {/* Pines interactivos */}
              {visibleMapLocalities.map((loc) => {
                const win = loc.windows[String(windowDays) as "30" | "60" | "90"];
                const st = getPastelStatusStyle(win.clasificacion.codigo);
                const isSel = loc.info.id === activeLocality.info.id;
                const isCriticalSeasonal =
                  win.clasificacion.codigo === "CRITICAMENTE_ESCASA" ||
                  win.clasificacion.codigo === "ESCASA";
                const lbl = LABEL_CONFIG[loc.info.id] || { dx: 10, dy: 4, anchor: "start" };

                return (
                  <g
                    key={loc.info.id}
                    className="map-pin cursor-pointer"
                    onClick={() => setLocalityId(loc.info.id)}
                    onMouseEnter={(e) => {
                      const rect = mapContainerRef.current?.getBoundingClientRect();
                      if (rect) {
                        setHoverLocality({
                          id: loc.info.id,
                          x: e.clientX - rect.left,
                          y: e.clientY - rect.top,
                        });
                      }
                    }}
                    onMouseLeave={() => setHoverLocality(null)}
                  >
                    {isCriticalSeasonal && (
                      <circle
                        cx={loc.info.svgX}
                        cy={loc.info.svgY}
                        r={9}
                        fill="none"
                        stroke={win.clasificacion.codigo === "CRITICAMENTE_ESCASA" ? "#B91C1C" : "#C2410C"}
                        strokeWidth="1.2"
                        strokeDasharray="2.5 2"
                        opacity="0.85"
                      />
                    )}
                    {isSel && (
                      <circle
                        cx={loc.info.svgX}
                        cy={loc.info.svgY}
                        r={12}
                        fill="none"
                        stroke="#111111"
                        strokeWidth="1.8"
                      />
                    )}
                    <circle
                      cx={loc.info.svgX}
                      cy={loc.info.svgY}
                      r={isSel ? 6 : 4.5}
                      fill={st.dotHex}
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                    />
                    <text
                      x={loc.info.svgX + lbl.dx}
                      y={loc.info.svgY + lbl.dy}
                      textAnchor={lbl.anchor}
                      fontSize={isSel ? "10.5" : "9"}
                      fontWeight={isSel ? "700" : "600"}
                      fill="#1F2328"
                      stroke="#FFFFFF"
                      strokeWidth="3"
                      paintOrder="stroke"
                    >
                      {loc.info.distrito}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Tooltip flotante */}
            {hoverLocality && droughtData[hoverLocality.id] && (
              <div
                className="pointer-events-none absolute z-20 rounded-lg border border-[#EAEAEA] bg-white px-2.5 py-1.5 text-[11px] shadow-sm"
                style={{
                  left: Math.min(hoverLocality.x + 12, 340),
                  top: Math.max(hoverLocality.y - 38, 10),
                }}
              >
                <p className="font-semibold text-[#111111]">
                  {droughtData[hoverLocality.id]!.info.distrito}
                </p>
                <p className="text-muted-foreground font-mono">
                  {droughtData[hoverLocality.id]!.windows[String(windowDays) as "30" | "60" | "90"].acumuladoObservadoMm.toFixed(1)} mm ·{" "}
                  {droughtData[hoverLocality.id]!.windows[String(windowDays) as "30" | "60" | "90"].clasificacion.etiquetaAmigable}
                </p>
              </div>
            )}
          </div>

          {/* Barra de leyenda horizontal compacta con línea de criticidad estacional */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-muted-foreground pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex flex-wrap items-center gap-2.5 rounded-md border border-[#F5C2C7] bg-[#FDEBEC]/60 px-2 py-0.5 text-[#9F2F2D]">
                <span className="font-semibold">Crítico para esta época:</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#B91C1C] ring-1 ring-dashed ring-[#B91C1C] ring-offset-1" /> Críticamente escasa
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#C2410C] ring-1 ring-dashed ring-[#C2410C] ring-offset-1" /> Escasa
                </span>
              </div>
              <span className="h-3.5 w-px bg-[#D4D4D4] hidden sm:inline-block" aria-hidden="true" />
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-[#CA8A04]" /> Ligeramente baja
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-[#15803D]" /> Normal
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-[#0369A1]" /> Abundante
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-[#6B7280]" /> Sin datos
              </span>
            </div>
            <span>Mapa referencial de lluvia (no mide humedad directa del suelo)</span>
          </div>
        </div>

        {/* CURVA DE EVOLUCIÓN ACUMULADA / BALANCE HÍDRICO 7D (5 COLS) */}
        <div className="minimal-card lg:col-span-5 rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-4 flex flex-col justify-between space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EAEAEA] dark:border-border pb-2.5">
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-foreground">
                {chartTab === "deficit"
                  ? `Evolución Acumulada (${windowDays} días)`
                  : "Balance Hídrico Próximos 7 Días"}
              </h2>
              <p className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>
                  {chartTab === "deficit"
                    ? `${activeLocality.info.distrito}: Lluvia real observada vs. Normal (1991–2020)`
                    : `${activeLocality.info.distrito}: Lluvia prevista frente a evaporación del ambiente`}
                </span>
                {chartTab === "balance7d" && (
                  <button
                    type="button"
                    onClick={() => setShowEvapGuide(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1F6C9F] hover:underline cursor-pointer"
                  >
                    <HelpCircle className="size-3.5" />
                    ¿Qué es la demanda de evaporación?
                  </button>
                )}
              </p>
            </div>
            <div className="inline-flex rounded-md border border-[#EAEAEA] dark:border-border bg-[#F7F6F3] dark:bg-muted/30 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setChartTab("deficit")}
                className={`px-2 py-1 rounded font-medium cursor-pointer transition-colors ${
                  chartTab === "deficit" ? "bg-[#111111] text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Déficit ({windowDays} días)
              </button>
              <button
                type="button"
                onClick={() => setChartTab("balance7d")}
                className={`px-2 py-1 rounded font-medium cursor-pointer transition-colors ${
                  chartTab === "balance7d" ? "bg-[#111111] text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Evaporación del agua
              </button>
            </div>
          </div>

          {chartTab === "deficit" ? (
            <>
              <div className="relative flex-1 flex items-center justify-center">
                {chartPoints.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-12">Serie acumulada no disponible.</p>
                ) : (
                  <svg viewBox="0 0 480 220" className="w-full h-auto">
                    {/* Líneas guía horizontales */}
                    {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                      const yVal = 190 - frac * 165;
                      const mmVal = Math.round(frac * maxChartY);
                      return (
                        <g key={frac}>
                          <line x1="44" y1={yVal} x2="460" y2={yVal} stroke="#EAEAEA" strokeWidth="1" />
                          <text x="38" y={yVal + 3} textAnchor="end" fontSize="9" fill="#6B6E72">
                            {mmVal}
                          </text>
                        </g>
                      );
                    })}

                    {/* Línea P20 (Escasa) */}
                    {p20Path && (
                      <path d={p20Path} fill="none" stroke="#EA580C" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.6" />
                    )}

                    {/* Línea Normal climática */}
                    {normPath && (
                      <path d={normPath} fill="none" stroke="#15803D" strokeWidth="1.8" strokeDasharray="5 4" />
                    )}

                    {/* Línea Observada real */}
                    {obsPath && (
                      <path d={obsPath} fill="none" stroke="#1F6C9F" strokeWidth="2.5" />
                    )}

                    {/* Puntos interactivos invisibles para hover */}
                    {chartPoints.map((pt, i) => (
                      <circle
                        key={pt.day}
                        cx={toChartX(i)}
                        cy={toChartY(pt.accumObs)}
                        r={6}
                        fill="transparent"
                        className="cursor-crosshair"
                        onMouseEnter={() => setHoverChartPoint(pt)}
                        onMouseLeave={() => setHoverChartPoint(null)}
                      />
                    ))}

                    {/* Etiquetas eje X */}
                    {chartPoints.length > 1 && (
                      <>
                        <text x="44" y="208" fontSize="9" fill="#6B6E72" textAnchor="start">
                          {chartPoints[0]!.date}
                        </text>
                        <text x="252" y="208" fontSize="9" fill="#6B6E72" textAnchor="middle">
                          {chartPoints[Math.floor(chartPoints.length / 2)]!.date}
                        </text>
                        <text x="460" y="208" fontSize="9" fill="#6B6E72" textAnchor="end">
                          {chartPoints[chartPoints.length - 1]!.date}
                        </text>
                      </>
                    )}
                  </svg>
                )}
              </div>

              {/* Detalle del punto o leyenda del gráfico */}
              <div className="rounded-lg border border-[#EAEAEA] dark:border-border bg-[#F7F6F3] dark:bg-muted/30 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                {hoverChartPoint ? (
                  <span className="font-mono text-foreground">
                    <strong>{hoverChartPoint.fullDate}:</strong> Obs {hoverChartPoint.accumObs.toFixed(1)} mm · Normal {hoverChartPoint.accumNorm.toFixed(1)} mm
                  </span>
                ) : (
                  <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-0.5 bg-[#1F6C9F] inline-block" /> Observado
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-0.5 border-t-2 border-dashed border-[#15803D] inline-block" /> Normal 1991–2020
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-0.5 border-t border-dashed border-[#EA580C] inline-block" /> Nivel de escasez
                    </span>
                  </div>
                )}
              </div>

              {/* Diagnóstico breve de lluvias */}
              <div className="rounded-lg border border-[#EAEAEA] dark:border-border px-3 py-2 flex items-start gap-2 text-xs text-muted-foreground">
                <AlertTriangle className="size-3.5 text-[#956400] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-foreground">Lectura de lluvias:</strong>{" "}
                  {activeWindowData.clasificacion.diagnostico || activeWindowData.clasificacion.etiquetaAmigable}
                </span>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col justify-between space-y-3">
              {loadingBalance7d ? (
                <p className="text-xs text-muted-foreground py-12 text-center">
                  Consultando pronóstico de evaporación y lluvia (7 días)...
                </p>
              ) : !balance7d || balance7d.days.length === 0 ? (
                <p className="text-xs text-muted-foreground py-12 text-center">
                  Pronóstico de balance para los próximos 7 días no disponible temporalmente.
                </p>
              ) : (
                <>
                  {/* 1. Diagnóstico directo arriba */}
                  {balance7dSummary && (
                    <div
                      className={`rounded-lg border border-[#EAEAEA] px-3 py-2.5 text-xs space-y-0.5 ${
                        balance7dSummary.verdictTone === "agravamiento"
                          ? "bg-[#FDEBEC]/80 text-[#9F2F2D]"
                          : balance7dSummary.verdictTone === "alivio"
                          ? "bg-[#EDF3EC]/80 text-[#346538]"
                          : "bg-[#FBF3DB]/70 text-[#956400]"
                      }`}
                    >
                      <div className="font-bold">{balance7dSummary.verdictTitle}</div>
                      <p className="text-[11px] opacity-90">{balance7dSummary.verdictDetail}</p>
                    </div>
                  )}

                  {/* 2. KPIs compactos */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-2">
                      <span className="block text-[10px] uppercase font-bold text-muted-foreground">Lluvia prevista (7 días)</span>
                      <strong className="text-sm font-mono text-[#1F6C9F]">
                        {balance7d.totalRain7d !== null ? `${balance7d.totalRain7d} mm` : "N/D"}
                      </strong>
                    </div>
                    <div className="rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-2">
                      <span className="block text-[10px] uppercase font-bold text-muted-foreground">Demanda evaporación</span>
                      <strong className="text-sm font-mono text-[#956400]">
                        {balance7d.totalEt07d !== null ? `${balance7d.totalEt07d} mm` : "N/D"}
                      </strong>
                    </div>
                    <div className="rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-2">
                      <span className="block text-[10px] uppercase font-bold text-muted-foreground">Balance acumulado (7 días)</span>
                      <strong
                        className={`text-sm font-mono ${
                          (balance7d.netBalance7d ?? 0) >= 0 ? "text-[#346538]" : "text-[#9F2F2D]"
                        }`}
                      >
                        {balance7d.netBalance7d !== null
                          ? `${balance7d.netBalance7d > 0 ? "+" : ""}${balance7d.netBalance7d} mm`
                          : "N/D"}
                      </strong>
                    </div>
                  </div>

                  {/* 3. Escala exacta de percentiles estacionales (7d del mismo mes 2017-2026) */}
                  {balance7dSummary?.seasonal && balance7d.netBalance7d !== null && (() => {
                    const s = balance7dSummary.seasonal;
                    const val = balance7d.netBalance7d;
                    const minG = Math.min(s.p10 - 10, val - 4);
                    const maxG = Math.max(s.p75 + 10, val + 4);
                    const pct = (v: number) => Math.max(0, Math.min(100, ((v - minG) / Math.max(1, maxG - minG)) * 100));
                    const p10Pct = pct(s.p10);
                    const p25Pct = pct(s.p25);
                    const p50Pct = pct(s.p50);
                    const p75Pct = pct(s.p75);
                    const markerPct = pct(val);

                    const zoneStatus =
                      val < s.p10
                        ? {
                            label: "Alerta: Muy seco para este mes",
                            badgeClass: "bg-[#FDEBEC] text-[#9F2F2D] border-[#F5C2C7]",
                            isAlert: true,
                          }
                        : val < s.p25
                        ? {
                            label: "Precaución: Algo seco",
                            badgeClass: "bg-[#FBF3DB] text-[#956400] border-[#FDE68A]",
                            isAlert: false,
                          }
                        : val <= s.p75
                        ? {
                            label: "Normal del mes",
                            badgeClass: "bg-[#F7F6F3] text-[#111111] border-[#D4D4D4]",
                            isAlert: false,
                          }
                        : {
                            label: "Favorable",
                            badgeClass: "bg-[#EDF3EC] text-[#346538] border-[#B7DFB9]",
                            isAlert: false,
                          };

                    return (
                      <div className="rounded-lg border border-[#EAEAEA] bg-[#FBFBFA] p-3 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                          <span className="font-semibold text-foreground">
                            Posición frente a lo habitual en este mes
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${zoneStatus.badgeClass}`}
                          >
                            {zoneStatus.isAlert && <AlertTriangle className="size-3 shrink-0" />}
                            Situación evaluada: {zoneStatus.label}
                          </span>
                        </div>

                        <div className="relative pt-2 pb-5">
                          <div className="relative h-3.5 w-full rounded-full overflow-hidden flex border border-[#DCDAD3]">
                            <div
                              className="h-full bg-[#FADBD8] border-r border-white"
                              style={{ width: `${p10Pct}%` }}
                              title="Muy seco respecto a lo habitual de este mes"
                            />
                            <div
                              className="h-full bg-[#FDEBD0] border-r border-white"
                              style={{ width: `${Math.max(0, p25Pct - p10Pct)}%` }}
                              title="Algo más seco que lo habitual de este mes"
                            />
                            <div
                              className="h-full bg-[#E6E4DD] border-r border-white"
                              style={{ width: `${Math.max(0, p75Pct - p25Pct)}%` }}
                              title="Dentro de lo habitual para este mes"
                            />
                            <div
                              className="h-full bg-[#D5EBD6] flex-1"
                              title="Más húmedo o favorable que lo habitual"
                            />
                          </div>

                          {/* Marcadores cualitativos de referencia */}
                          {[
                            { label: "Muy seco", pos: p10Pct / 2 },
                            { label: "Algo seco", pos: (p10Pct + p25Pct) / 2 },
                            { label: "Normal del mes", pos: p50Pct },
                            { label: "Favorable", pos: (p75Pct + 100) / 2 },
                          ].map((tk) => (
                            <div
                              key={tk.label}
                              className="absolute top-2 flex flex-col items-center pointer-events-none"
                              style={{ left: `${Math.max(7, Math.min(93, tk.pos))}%`, transform: "translateX(-50%)" }}
                            >
                              <div className="h-3.5 w-px bg-transparent" />
                              <span className="text-[9.5px] font-medium text-muted-foreground whitespace-nowrap mt-1">
                                {tk.label}
                              </span>
                            </div>
                          ))}

                          {/* Marcador exacto Situación evaluada */}
                          <div
                            className="absolute top-1 flex flex-col items-center"
                            style={{ left: `${markerPct}%`, transform: "translateX(-50%)" }}
                            title={`Situación evaluada: ${zoneStatus.label} (${val > 0 ? "+" : ""}${val.toFixed(1)} mm)`}
                          >
                            <div
                              className={`size-4 rounded-full border-2 border-white shadow-xs ${
                                zoneStatus.isAlert ? "bg-[#B91C1C]" : "bg-[#111111]"
                              }`}
                            />
                          </div>
                        </div>

                        <p className="text-[11px] text-foreground leading-snug">
                          <strong>Resultado:</strong> {balance7dSummary.rangePositionText}
                        </p>
                      </div>
                    );
                  })()}

                  {/* 4. Comparativo diario Lluvia vs Evaporación con valores visibles y hover inmediato */}
                  <div className="rounded-lg border border-[#EAEAEA] bg-[#FBFBFA] p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                      <span className="font-semibold text-foreground">
                        Comparativo diario: Lluvia vs. Evaporación
                      </span>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <span className="size-2 rounded-xs bg-[#1F6C9F]" /> Lluvia prevista
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="size-2 rounded-xs bg-[#D97706]" /> Demanda de evaporación
                        </span>
                      </div>
                    </div>

                    {(() => {
                      const maxV = Math.max(
                        8,
                        ...balance7d.days.map((x) => Math.max(x.lluviaMm ?? 0, x.et0Mm ?? 0))
                      );
                      const activeHoverDay = balance7d.days.find((d) => d.fecha === hoveredBalanceDay);

                      return (
                        <>
                          <div className="space-y-1.5">
                            {balance7d.days.map((d) => {
                              const rain = d.lluviaMm ?? 0;
                              const evap = d.et0Mm ?? 0;
                              const rainPct = Math.max(rain > 0 ? 4 : 1.5, (rain / maxV) * 100);
                              const evapPct = Math.max(evap > 0 ? 4 : 1.5, (evap / maxV) * 100);
                              const rainWins = rain >= evap;
                              const isHovered = hoveredBalanceDay === d.fecha;

                              return (
                                <div
                                  key={d.fecha}
                                  onMouseEnter={() => setHoveredBalanceDay(d.fecha)}
                                  onMouseLeave={() => setHoveredBalanceDay(null)}
                                  className={`grid grid-cols-[44px_1fr_92px] items-center gap-2 rounded-md px-1.5 py-1 transition-colors cursor-default ${
                                    isHovered ? "bg-[#F2F1EC]" : "hover:bg-[#F7F6F3]"
                                  }`}
                                >
                                  <span className="text-[10.5px] font-mono font-medium text-muted-foreground">
                                    {d.fecha.slice(5)}
                                  </span>

                                  <div className="space-y-1">
                                    <div className="flex items-center gap-1.5">
                                      <div className="h-2 flex-1 rounded-full bg-[#EAEAEA]/70 overflow-hidden">
                                        <div
                                          className="h-full rounded-full bg-[#1F6C9F]"
                                          style={{ width: `${rainPct}%` }}
                                        />
                                      </div>
                                      <span className="w-11 text-right text-[10px] font-mono text-[#1F6C9F]">
                                        {rain.toFixed(1)} mm
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                      <div className="h-2 flex-1 rounded-full bg-[#EAEAEA]/70 overflow-hidden">
                                        <div
                                          className="h-full rounded-full bg-[#D97706]"
                                          style={{ width: `${evapPct}%` }}
                                        />
                                      </div>
                                      <span className="w-11 text-right text-[10px] font-mono text-[#956400]">
                                        {evap.toFixed(1)} mm
                                      </span>
                                    </div>
                                  </div>

                                  <div className="text-right">
                                    <span
                                      className={`inline-block rounded px-1.5 py-0.5 text-[9.5px] font-semibold ${
                                        rainWins
                                          ? "bg-[#EDF3EC] text-[#346538]"
                                          : "bg-[#FBF3DB] text-[#956400]"
                                      }`}
                                    >
                                      {rainWins ? "Gana lluvia" : "Gana evap."}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="rounded-md border border-[#EAEAEA] bg-white px-2.5 py-1.5 text-[10.5px] text-muted-foreground min-h-[28px] flex items-center justify-between gap-2">
                            {activeHoverDay ? (
                              <span>
                                <strong className="text-foreground">{activeHoverDay.fecha}:</strong>{" "}
                                Lluvia <strong className="text-[#1F6C9F]">{(activeHoverDay.lluviaMm ?? 0).toFixed(1)} mm</strong> ({(activeHoverDay.lluviaMm ?? 0).toFixed(1)} L/m²) · Evaporación{" "}
                                <strong className="text-[#956400]">{(activeHoverDay.et0Mm ?? 0).toFixed(1)} mm</strong> ({(activeHoverDay.et0Mm ?? 0).toFixed(1)} L/m²)
                              </span>
                            ) : (
                              <span>
                                Pase el cursor sobre cualquier día para ver el detalle en mm (litros por m²).
                              </span>
                            )}
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* E. RECOMENDACIONES AGROCLIMÁTICAS (MATRIZ V5) */}
      <div ref={recommendationsRef} className="scroll-mt-4">
        <DetailedRecommendationsV5
          phenomenon="Sequías"
          nivel={nivelV5}
          localityName={activeLocality.info.distrito}
          location={v5LocationContext}
          supplementalContext={balance7dSummary?.context ?? null}
        />
      </div>

      {/* F. INFORMACIÓN COMPLEMENTARIA */}
      <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-4 space-y-2.5 text-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Info className="size-3.5 text-[#1F6C9F]" />
          Información complementaria e institucional
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-lg border border-[#EAEAEA] dark:border-border bg-[#F7F6F3] dark:bg-muted/20 p-3 space-y-1">
            <span className="text-[10.5px] font-bold uppercase text-muted-foreground block">
              Referencia climática
            </span>
            <p className="text-muted-foreground leading-relaxed">
              Compara la lluvia observada consolidada de los últimos días frente al promedio de 30 años de historia climática (1991–2020).
            </p>
          </div>
          <div className="rounded-lg border border-[#EAEAEA] dark:border-border bg-[#F7F6F3] dark:bg-muted/20 p-3 space-y-1">
            <span className="text-[10.5px] font-bold uppercase text-muted-foreground block">
              Uso de ventanas (30, 60 y 90 días)
            </span>
            <p className="text-muted-foreground leading-relaxed">
              <strong>30 días</strong> refleja humedad superficial y siembras; <strong>60 a 90 días</strong> refleja impacto acumulado en pastos, bofedales y reservas.
            </p>
          </div>
          <div className="rounded-lg border border-[#EAEAEA] dark:border-border bg-[#F7F6F3] dark:bg-muted/20 p-3 space-y-1">
            <span className="text-[10.5px] font-bold uppercase text-muted-foreground block">
              Navegación rápida
            </span>
            <div className="flex flex-wrap gap-3 pt-0.5">
              <Link to="/" className="font-semibold text-[#1F6C9F] hover:underline">
                Centro de Monitoreo →
              </Link>
              <Link to="/mapa" className="font-semibold text-[#1F6C9F] hover:underline">
                Mapa Multifenómeno →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL GUÍA LÚDICA DE VENTANAS (30, 60 Y 90 DÍAS) */}
      {showWindowGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setShowWindowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="window-guide-title"
        >
          <div
            className="max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-xl border border-[#EAEAEA] bg-card p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EAEAEA] pb-3">
              <div>
                <h2 id="window-guide-title" className="text-base font-bold text-foreground">
                  ¿Cómo leer 30, 60 y 90 días en campo?
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Cada plazo responde a una etapa distinta del cultivo, del pasto y del agua disponible en la zona.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWindowGuide(false)}
                className="rounded-md border border-[#EAEAEA] p-1 text-muted-foreground hover:text-foreground hover:bg-[#F7F6F3] cursor-pointer"
                aria-label="Cerrar guía"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-3.5 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex size-7 items-center justify-center rounded-md bg-[#EDF3EC] text-[#346538]">
                    <Sprout className="size-4" />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-foreground">30 días</div>
                    <div className="text-[11px] font-medium text-[#346538]">El arranque (semilla)</div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Muestra si la capa superficial del terreno tuvo lluvia reciente. Es la ventana clave para siembras, germinación y rebrote temprano.
                </p>
              </div>

              <div className="rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-3.5 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex size-7 items-center justify-center rounded-md bg-[#E1F3FE] text-[#1F6C9F]">
                    <CloudRain className="size-4" />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-foreground">60 días</div>
                    <div className="text-[11px] font-medium text-[#1F6C9F]">La campaña en marcha (planta)</div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Mide si la lluvia acompañó el crecimiento del cultivo y de los pastos cultivados durante los últimos dos meses de campaña.
                </p>
              </div>

              <div className="rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-3.5 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex size-7 items-center justify-center rounded-md bg-[#FBF3DB] text-[#956400]">
                    <Droplets className="size-4" />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-foreground">90 días</div>
                    <div className="text-[11px] font-medium text-[#956400]">La reserva de la zona (ganado y agua)</div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Refleja la carga acumulada en tres meses: bofedales, manantiales, abrevaderos y pastos naturales para ganado vacuno y ovino.
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-[#EAEAEA] bg-card p-3.5 space-y-2">
              <div className="text-xs font-bold text-foreground">Guía rápida de combinaciones</div>
              <div className="grid grid-cols-1 gap-2 text-xs">
                <div className="rounded-md border border-[#EAEAEA] bg-[#FBF3DB]/60 px-3 py-2 text-[#956400]">
                  <strong className="text-foreground">30 días en déficit + 90 días normal:</strong>{" "}
                  Falta lluvia reciente, aunque la zona todavía conserva reserva de meses anteriores. Vigilar siembras nuevas.
                </div>
                <div className="rounded-md border border-[#EAEAEA] bg-[#FDEBEC]/70 px-3 py-2 text-[#9F2F2D]">
                  <strong className="text-foreground">30, 60 y 90 días en déficit:</strong>{" "}
                  Sequía sostenida en todo el trimestre. Priorizar protección de forraje, agua para ganado y evaluación crediticia prudente.
                </div>
                <div className="rounded-md border border-[#EAEAEA] bg-[#EDF3EC]/70 px-3 py-2 text-[#346538]">
                  <strong className="text-foreground">90 días en déficit + 30 días normal:</strong>{" "}
                  Lluvia reciente que empieza a aliviar la superficie, pero los bofedales y reservas aún necesitan más semanas de recuperación.
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowWindowGuide(false)}
                className="rounded-md bg-[#111111] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2A2A2A] cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL GUÍA MINIMALISTA DE DEMANDA DE EVAPORACIÓN */}
      {showEvapGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setShowEvapGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="evap-guide-title"
        >
          <div
            className="max-w-xl w-full max-h-[90vh] overflow-y-auto rounded-xl border border-[#EAEAEA] bg-card p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EAEAEA] pb-3">
              <div>
                <h2 id="evap-guide-title" className="text-base font-bold text-foreground">
                  ¿Qué es la demanda de evaporación?
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Guía rápida para entender el balance de los próximos 7 días sin términos técnicos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEvapGuide(false)}
                className="rounded-md border border-[#EAEAEA] p-1 text-muted-foreground hover:text-foreground hover:bg-[#F7F6F3] cursor-pointer"
                aria-label="Cerrar guía"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg border border-[#EAEAEA] bg-[#E1F3FE]/70 p-4 flex flex-col items-center text-center space-y-2">
                <div className="inline-flex size-11 items-center justify-center rounded-lg bg-white border border-[#EAEAEA] text-[#1F6C9F]">
                  <CloudRain className="size-6" />
                </div>
                <div className="text-xs font-bold text-[#1F6C9F]">
                  Agua que entra (Lluvia prevista)
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Lo que aporta la lluvia en los próximos 7 días.
                </p>
              </div>

              <div className="rounded-lg border border-[#EAEAEA] bg-[#FBF3DB]/80 p-4 flex flex-col items-center text-center space-y-2">
                <div className="inline-flex items-center gap-1.5 h-11 px-3 rounded-lg bg-white border border-[#EAEAEA] text-[#956400]">
                  <Sun className="size-4" />
                  <Wind className="size-4" />
                  <ArrowUp className="size-4" />
                  <Sprout className="size-4" />
                </div>
                <div className="text-xs font-bold text-[#956400]">
                  Agua que seca el ambiente (Evaporación)
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Lo que el sol, el viento y las plantas tienden a secar.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-foreground">¿Cómo leer el resultado?</div>
              <div className="space-y-1.5 text-xs">
                <div className="rounded-md border border-[#EAEAEA] bg-[#FDEBEC]/75 px-3 py-2 text-[#9F2F2D]">
                  <strong>Gana la evaporación</strong> — El ambiente seca más rápido de lo que llueve. Cuidar agua y vigilar siembras.
                </div>
                <div className="rounded-md border border-[#EAEAEA] bg-[#F7F6F3] px-3 py-2 text-[#956400]">
                  <strong>Equilibrio</strong> — Lo que llueve y lo que se seca es parecido; la situación se mantiene.
                </div>
                <div className="rounded-md border border-[#EAEAEA] bg-[#EDF3EC]/80 px-3 py-2 text-[#346538]">
                  <strong>Gana la lluvia</strong> — Cae más agua de la que se seca; da un respiro temporal en superficie.
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-[#EAEAEA]">
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Nota: Es una referencia de qué tan rápido seca el ambiente (sol y viento). No mide la humedad dentro del suelo ni el consumo específico de un cultivo según su etapa de crecimiento.
              </p>
              <button
                type="button"
                onClick={() => setShowEvapGuide(false)}
                className="shrink-0 rounded-md bg-[#111111] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2A2A2A] cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL GUÍA DE VISITA Y CRITERIO FEN POR OFICINA */}
      {showFenGuide && (() => {
        const fenOffice = FEN_LOCALITY_RISK[activeLocality.info.id];
        const fenLevel: FenRiskLevel = fenOffice?.nivelRiesgo ?? "No especificado";
        const profile = getFenPolicyProfile(fenLevel);
        const isVeryHigh = fenLevel === "Muy Alto";
        const isHigh = fenLevel === "Alto";
        const hasDeficit = activeWindowData.anomaliaPorcentual < -10;

        const visitMessage = hasDeficit
          ? `"La lluvia reciente viene por debajo de lo habitual en ${activeLocality.info.distrito}; venimos antes para ayudarte a cuidar tu campaña, revisar tu reserva de agua o forraje y armar un crédito que no te ahorque."`
          : `"Aunque la lluvia viene estable en ${activeLocality.info.distrito}, por prevención FEN venimos a ayudarte a proteger tu campaña con seguro y respaldo para que sigas operando sin sobresaltos."`;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
            onClick={() => setShowFenGuide(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="fen-guide-title"
          >
            <div
              className="max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-xl border border-[#EAEAEA] bg-card p-5 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#EAEAEA] pb-3">
                <div className="space-y-2">
                  <h2 id="fen-guide-title" className="text-base font-bold text-foreground">
                    Guía de Visita y Criterio FEN — {activeLocality.info.distrito}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 border ${
                        isVeryHigh
                          ? "bg-[#FDEBEC] text-[#9F2F2D] border-[#F5C2C7]"
                          : isHigh
                          ? "bg-[#FBF3DB] text-[#956400] border-[#FDE68A]"
                          : "bg-[#F7F6F3] text-foreground border-[#EAEAEA]"
                      }`}
                    >
                      {profile.tierLabel}
                      {fenOffice ? ` · ${fenOffice.region}` : ""}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-[#FBF3DB] text-[#956400] border border-[#FDE68A] px-2.5 py-0.5">
                      Clima reciente ({windowDays} días): {activeWindowData.clasificacion.etiquetaAmigable}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFenGuide(false)}
                  className="rounded-md border border-[#EAEAEA] p-1 text-muted-foreground hover:text-foreground hover:bg-[#F7F6F3] cursor-pointer"
                  aria-label="Cerrar guía FEN"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-4 space-y-2.5">
                  <div className="text-xs font-bold text-foreground">
                    Reglas de crédito ({fenOffice ? fenOffice.oficina : activeLocality.info.distrito})
                  </div>
                  <ul className="space-y-1.5 text-xs text-muted-foreground list-disc pl-4 leading-relaxed">
                    {profile.rulesSummary.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[#EAEAEA] bg-card p-4 space-y-2.5">
                  <div className="text-xs font-bold text-foreground">
                    Checklist en visita preventiva
                  </div>
                  <div className="space-y-2">
                    {profile.checklistItems.map((item) => {
                      const checked = Boolean(fenChecklist[item.id]);
                      return (
                        <label
                          key={item.id}
                          className="flex items-start gap-2.5 text-xs text-foreground cursor-pointer select-none"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setFenChecklist((prev) => ({
                                ...prev,
                                [item.id]: !prev[item.id],
                              }))
                            }
                            className="mt-0.5 size-3.5 rounded border-[#D4D4D4] accent-[#111111] cursor-pointer"
                          />
                          <span className={checked ? "text-muted-foreground line-through" : ""}>
                            {item.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-[#D5EBD6] bg-[#EDF3EC]/75 p-4 space-y-2">
                <div className="text-xs font-bold text-[#346538]">
                  ¿Cómo ayudar al cliente hoy? (Sin esperar a reprogramar)
                </div>
                <ol className="space-y-1.5 text-xs text-[#2B532E] list-decimal pl-4 leading-relaxed">
                  {profile.valueActions.map((act) => (
                    <li key={act.title}>
                      <strong>{act.title}:</strong> {act.detail}
                    </li>
                  ))}
                  <li>
                    <strong>Mensaje de visita:</strong> {visitMessage}
                  </li>
                </ol>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-[#EAEAEA]">
                <p className="text-[11px] text-muted-foreground">
                  Referencia: Medidas preventivas FEN para cartera agropecuaria (uso de apoyo para el ADN en campo).
                </p>
                <button
                  type="button"
                  onClick={() => setShowFenGuide(false)}
                  className="shrink-0 rounded-md bg-[#111111] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2A2A2A] cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

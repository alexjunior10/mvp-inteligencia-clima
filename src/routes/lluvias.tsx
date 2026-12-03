import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { useLocations, useAllLocationsRisks, useWeatherForecast } from "@/hooks/use-api";
import {
  CloudRain,
  Calendar,
  AlertTriangle,
  MapPin,
  Info,
  Droplets,
  Loader2,
  Search,
  RefreshCw,
  Wind,
  Clock,
  Cloud,
  Check,
  ChevronDown,
  AlertCircle,
} from "lucide-react";
import {
  mapEstadoEvaluacionInstitucional,
  getNivelColorClass,
  formatCondicionMeteorologica,
  formatFechaCritica,
} from "@/lib/risk-utils";
import type { LocationDTO, ClimateRiskDTO } from "@/lib/api/types";
import { DetailedRecommendationsV5 } from "@/components/DetailedRecommendationsV5";

export const Route = createFileRoute("/lluvias")({
  component: LluviasModuleComponent,
});

function formatDiaFechaEs(isoDate: string, idx?: number): string {
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate.slice(5);
  const fechaCorta = d
    .toLocaleDateString("es-PE", { day: "2-digit", month: "short" })
    .replace(".", "");
  if (idx === 0) return `Hoy · ${fechaCorta}`;
  const diaSemana = d.toLocaleDateString("es-PE", { weekday: "short" }).replace(".", "");
  const cap = diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1);
  return `${cap} ${fechaCorta}`;
}

function describeRainIntensity(mm: number | null | undefined): {
  label: string;
  badgeClass: string;
} {
  if (mm === null || mm === undefined) {
    return { label: "Sin dato", badgeClass: "text-muted-foreground bg-muted/40" };
  }
  if (mm < 1) {
    return { label: "Sin lluvia relevante", badgeClass: "text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-800" };
  }
  if (mm < 5) {
    return { label: "Lluvia ligera", badgeClass: "text-sky-700 bg-sky-100/80 dark:text-sky-300 dark:bg-sky-950/60" };
  }
  if (mm < 15) {
    return { label: "Lluvia moderada", badgeClass: "text-blue-700 bg-blue-100/80 dark:text-blue-300 dark:bg-blue-950/60" };
  }
  if (mm < 30) {
    return { label: "Lluvia fuerte", badgeClass: "text-indigo-800 bg-indigo-100 dark:text-indigo-200 dark:bg-indigo-950/60" };
  }
  return { label: "Lluvia muy intensa", badgeClass: "text-red-700 bg-red-100 dark:text-red-300 dark:bg-red-950/60" };
}

function getCriticidadCardStyle(nivel: string): { border: string; bg: string; label: string } {
  if (nivel === "Muy alto") {
    return {
      border: "border-[#EAEAEA] dark:border-border",
      bg: "bg-[#FDEBEC]/75 dark:bg-red-950/20",
      label: "text-[#9F2F2D] dark:text-red-400",
    };
  }
  if (nivel === "Alto") {
    return {
      border: "border-[#EAEAEA] dark:border-border",
      bg: "bg-[#FBF3DB]/80 dark:bg-orange-950/20",
      label: "text-[#956400] dark:text-orange-400",
    };
  }
  if (nivel === "Moderado") {
    return {
      border: "border-[#EAEAEA] dark:border-border",
      bg: "bg-[#FBF3DB]/55 dark:bg-amber-950/20",
      label: "text-[#956400] dark:text-amber-400",
    };
  }
  return {
    border: "border-[#EAEAEA] dark:border-border",
    bg: "bg-[#EDF3EC]/70 dark:bg-emerald-950/15",
    label: "text-[#346538] dark:text-emerald-400",
  };
}

export function LluviasModuleComponent() {
  const { data: allLocations = [], isLoading: loadingLocations } = useLocations();
  const { data: allRisks = {}, isLoading: loadingRisks } = useAllLocationsRisks(allLocations);

  // Filtrar EXCLUSIVAMENTE las oficinas que forman parte del ámbito de evaluación de Lluvias
  const lluviasLocations = useMemo(() => {
    return allLocations.filter(
      (l) =>
        l.fenomeno_principal?.toLowerCase().includes("lluvia") ||
        l.fenomeno_secundario?.toLowerCase().includes("lluvia")
    );
  }, [allLocations]);

  const [selectedLocId, setSelectedLocId] = useState<string>("");
  const [officeSearch, setOfficeSearch] = useState<string>("");
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);

  // Leer parámetro ?localidad= de la URL si pertenece al ámbito de Lluvias
  useEffect(() => {
    if (typeof window === "undefined" || lluviasLocations.length === 0) return;
    const locParam = new URLSearchParams(window.location.search)
      .get("localidad")
      ?.trim()
      .toLowerCase();
    if (locParam && lluviasLocations.some((l) => l.id === locParam)) {
      setSelectedLocId(locParam);
    }
  }, [lluviasLocations]);

  const activeLocId = useMemo(() => {
    if (selectedLocId && lluviasLocations.some((l) => l.id === selectedLocId)) {
      return selectedLocId;
    }
    return lluviasLocations[0]?.id ?? "";
  }, [selectedLocId, lluviasLocations]);

  const activeLoc: LocationDTO | undefined = useMemo(
    () => lluviasLocations.find((l) => l.id === activeLocId) || lluviasLocations[0],
    [lluviasLocations, activeLocId]
  );

  const filteredOffices = useMemo(() => {
    const q = officeSearch.trim().toLowerCase();
    if (!q) return lluviasLocations;
    return lluviasLocations.filter(
      (l) =>
        l.nombre.toLowerCase().includes(q) ||
        (l.oficina && l.oficina.toLowerCase().includes(q)) ||
        l.departamento.toLowerCase().includes(q) ||
        l.provincia.toLowerCase().includes(q)
    );
  }, [lluviasLocations, officeSearch]);

  // Pronóstico meteorológico Open-Meteo (7 días) para la oficina seleccionada
  const {
    data: forecast,
    isLoading: loadingForecast,
    isFetching: fetchingForecast,
    isError: forecastError,
    dataUpdatedAt: forecastUpdatedAt,
    refetch: refetchForecast,
  } = useWeatherForecast(activeLocId, 7);

  const forecastDays = forecast?.data || [];

  // Helpers seguros para soportar camelCase o snake_case desde Open-Meteo / backend
  const getPrecip = (d: any): number | null => d?.precipitacion ?? null;
  const getProb = (d: any): number | null => d?.probabilidad_precipitacion_max ?? null;
  const getHoras = (d: any): number | null => d?.horas_precipitacion ?? null;
  const getNube = (d: any): number | null => d?.nubosidadPromedio ?? d?.nubosidad ?? null;

  // Acumulado total 7 días (sin inventar ceros si faltan datos)
  const locTotalPrecip = useMemo(() => {
    if (forecastDays.length === 0) return null;
    let sum = 0;
    let hasAny = false;
    for (const d of forecastDays) {
      const p = getPrecip(d);
      if (p !== null && p !== undefined) {
        sum += p;
        hasAny = true;
      }
    }
    return hasAny ? sum : null;
  }, [forecastDays]);

  // Pico máximo diario en el horizonte de 7 días
  const maxRainDay = useMemo(() => {
    if (forecastDays.length === 0) return null;
    let max = -1;
    let target: (typeof forecastDays)[number] | null = null;
    for (const d of forecastDays) {
      const p = getPrecip(d);
      if (p !== null && p !== undefined && p > max) {
        max = p;
        target = d;
      }
    }
    return target;
  }, [forecastDays]);

  // Evaluación institucional determinística para Lluvias de la oficina seleccionada
  const activeLocRisk: ClimateRiskDTO | undefined = useMemo(() => {
    const risks = allRisks[activeLocId] || [];
    return risks.find(
      (r) =>
        r.fenomeno?.toLowerCase().includes("lluvia") ||
        r.fenomeno?.toLowerCase().includes("precipita")
    );
  }, [allRisks, activeLocId]);

  const nivelRiesgo =
    activeLocRisk?.nivel_riesgo_etiqueta || activeLocRisk?.nivelRiesgo || "Sin evaluar";
  const evalStatus = mapEstadoEvaluacionInstitucional(
    activeLocRisk?.codigo_resultado || activeLocRisk?.codigoResultado,
    activeLocRisk?.genera_alerta ?? activeLocRisk?.generaAlerta
  );
  const fechaCriticaRaw =
    activeLocRisk?.fecha_critica ||
    activeLocRisk?.fechaCritica ||
    activeLocRisk?.fecha_pico_diario ||
    maxRainDay?.fecha;
  const isPeakDerivedDate =
    !activeLocRisk?.fecha_critica && !activeLocRisk?.fechaCritica && Boolean(fechaCriticaRaw);
  const fechaCriticaLabel = fechaCriticaRaw
    ? formatFechaCritica(fechaCriticaRaw).fechaFormateada
    : "Sin fecha crítica";

  const hasValidEvaluation = Boolean(
    activeLocRisk &&
      activeLocRisk.codigo_resultado !== "SIN_MONITOREO" &&
      activeLocRisk.codigo_resultado !== "NO_CALIBRADO" &&
      nivelRiesgo !== "Sin evaluar" &&
      nivelRiesgo !== "Sin datos" &&
      nivelRiesgo !== "No calibrado"
  );

  const lastUpdatedLabel = useMemo(() => {
    if (!forecastUpdatedAt) return "Pendiente";
    return new Date(forecastUpdatedAt).toLocaleString("es-PE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [forecastUpdatedAt]);

  const evaluadasCount = useMemo(() => {
    return lluviasLocations.filter((l) => {
      const r = (allRisks[l.id] || []).find((x) =>
        x.fenomeno?.toLowerCase().includes("lluvia")
      );
      return r && r.nivel_riesgo_etiqueta && r.nivel_riesgo_etiqueta !== "Sin evaluar";
    }).length;
  }, [lluviasLocations, allRisks]);

  const criticidadStyle = getCriticidadCardStyle(nivelRiesgo);

  return (
    <div className="w-full space-y-4 pb-10">
      {/* A. ENCABEZADO */}
      <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#E1F3FE] text-[#1F6C9F] dark:bg-blue-950 dark:text-blue-300">
                <CloudRain className="size-4" />
              </span>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111111] dark:text-foreground">
                Módulo Lluvias
              </h1>
              <span className="inline-flex items-center rounded-full bg-[#E1F3FE] text-[#1F6C9F] dark:bg-blue-950 dark:text-blue-300 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                Ámbito Institucional
              </span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Seguimiento meteorológico de precipitaciones previstas, criticidad determinística y orientación preventiva por oficina.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#EAEAEA] dark:border-border bg-[#F7F6F3] dark:bg-muted/40 px-2.5 py-1.5 font-medium text-foreground">
              <MapPin className="size-3.5 text-[#1F6C9F]" />
              {loadingRisks ? "..." : `${evaluadasCount} de ${lluviasLocations.length}`} oficinas evaluadas
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#EAEAEA] dark:border-border bg-[#F7F6F3] dark:bg-muted/40 px-2.5 py-1.5 font-medium text-foreground">
              <Calendar className="size-3.5 text-muted-foreground" />
              Pronóstico 7 días
            </span>
            <button
              type="button"
              onClick={() => refetchForecast()}
              disabled={fetchingForecast || !activeLocId}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#EAEAEA] dark:border-border bg-card hover:bg-[#F7F6F3] dark:hover:bg-secondary px-2.5 py-1.5 font-medium text-foreground transition-colors cursor-pointer disabled:opacity-50"
              title="Actualizar pronóstico desde Open-Meteo"
            >
              <RefreshCw className={`size-3.5 text-[#1F6C9F] ${fetchingForecast ? "animate-spin" : ""}`} />
              <span>Actualizado: {lastUpdatedLabel}</span>
            </button>
          </div>
        </div>
      </div>

      {/* B. SELECTOR ÚNICO DE OFICINA / LOCALIDAD CON BUSCADOR */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-xl">
            <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
              Seleccionar oficina / localidad (ámbito de Lluvias)
            </label>

            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              disabled={loadingLocations || lluviasLocations.length === 0}
              className="w-full flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2 text-left text-sm font-bold text-foreground hover:border-brand-blue/60 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <MapPin className="size-4 text-brand-blue shrink-0" />
                {activeLoc ? (
                  <span>
                    {activeLoc.oficina || `Oficina ${activeLoc.nombre}`}{" "}
                    <span className="font-normal text-muted-foreground">
                      — {activeLoc.departamento} ({activeLoc.provincia})
                    </span>
                  </span>
                ) : (
                  <span>Cargando oficinas...</span>
                )}
              </span>
              <ChevronDown className="size-4 text-muted-foreground shrink-0" />
            </button>

            {dropdownOpen && (
              <div className="absolute z-30 mt-1.5 w-full rounded-xl border border-border bg-card shadow-xl overflow-hidden">
                <div className="p-2 border-b border-border bg-muted/20">
                  <div className="relative">
                    <Search className="size-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={officeSearch}
                      onChange={(e) => setOfficeSearch(e.target.value)}
                      placeholder="Buscar oficina, departamento o provincia..."
                      autoFocus
                      className="w-full rounded-md border border-border bg-background pl-8 pr-3 py-1.5 text-xs text-foreground outline-none focus:ring-1 focus:ring-brand-blue"
                    />
                  </div>
                </div>
                <div className="max-h-60 overflow-y-auto divide-y divide-border/40">
                  {filteredOffices.length === 0 ? (
                    <div className="p-3 text-xs text-muted-foreground text-center">
                      No se encontraron oficinas en el ámbito de Lluvias.
                    </div>
                  ) : (
                    filteredOffices.map((loc) => {
                      const r = (allRisks[loc.id] || []).find((x) =>
                        x.fenomeno?.toLowerCase().includes("lluvia")
                      );
                      const niv = r?.nivel_riesgo_etiqueta || r?.nivelRiesgo || "Sin evaluar";
                      const isSel = loc.id === activeLocId;
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => {
                            setSelectedLocId(loc.id);
                            setDropdownOpen(false);
                            setOfficeSearch("");
                          }}
                          className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-muted/50 cursor-pointer ${
                            isSel ? "bg-blue-50/70 dark:bg-blue-950/30 font-bold" : ""
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {isSel ? (
                              <Check className="size-3.5 text-brand-blue shrink-0" />
                            ) : (
                              <span className="size-3.5 shrink-0" />
                            )}
                            <div className="truncate">
                              <span className="text-foreground">{loc.oficina || loc.nombre}</span>
                              <span className="text-muted-foreground ml-1.5">
                                ({loc.departamento} · {loc.provincia})
                              </span>
                            </div>
                          </div>
                          <span className={`text-[11px] font-bold shrink-0 ${getNivelColorClass(niv)}`}>
                            {niv}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Contexto territorial de la oficina seleccionada */}
          {activeLoc && (
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground bg-blue-50/70 dark:bg-blue-950/25 rounded-lg px-3.5 py-2.5 border border-blue-200/70 dark:border-blue-900/50">
              <div>
                <span className="block text-[10px] uppercase font-bold text-blue-800/80 dark:text-blue-300/80">
                  Departamento / Provincia
                </span>
                <strong className="text-foreground">
                  {activeLoc.departamento} • {activeLoc.provincia}
                </strong>
              </div>
              <div className="h-6 w-px bg-blue-200/80 dark:bg-blue-800/60 hidden sm:block" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-blue-800/80 dark:text-blue-300/80">
                  Altitud
                </span>
                <strong className="text-foreground font-mono">
                  {activeLoc.altitud !== null ? `${activeLoc.altitud} msnm` : "Pendiente"}
                </strong>
              </div>
              <div className="h-6 w-px bg-blue-200/80 dark:bg-blue-800/60 hidden sm:block" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-blue-800/80 dark:text-blue-300/80">
                  Coordenadas
                </span>
                <strong className="text-foreground font-mono">
                  {activeLoc.latitud.toFixed(3)}°, {activeLoc.longitud.toFixed(3)}°
                </strong>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* C. INDICADORES PRINCIPALES */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-4 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Lluvia total en 7 días
          </span>
          <div className="my-1.5 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold font-mono tracking-tight text-[#111111] dark:text-foreground">
              {loadingForecast
                ? "..."
                : forecastError || locTotalPrecip === null
                ? "N/D"
                : locTotalPrecip.toFixed(1)}
            </span>
            {locTotalPrecip !== null && !loadingForecast && !forecastError && (
              <span className="text-xs font-medium text-muted-foreground">mm</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {locTotalPrecip !== null && !loadingForecast && !forecastError
              ? `Equivale a ~${Math.round(locTotalPrecip)} litros por m² en la semana.`
              : "Dato no disponible en Open-Meteo."}
          </p>
        </div>

        <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-4 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Día más lluvioso (pico diario)
          </span>
          <div className="my-1.5 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold font-mono tracking-tight text-[#111111] dark:text-foreground">
              {loadingForecast
                ? "..."
                : forecastError || !maxRainDay || maxRainDay.precipitacion === null
                ? "N/D"
                : maxRainDay.precipitacion.toFixed(1)}
            </span>
            {maxRainDay && maxRainDay.precipitacion !== null && !loadingForecast && !forecastError && (
              <span className="text-xs font-medium text-muted-foreground">mm/día</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {maxRainDay && maxRainDay.precipitacion !== null
              ? `${describeRainIntensity(maxRainDay.precipitacion).label} · Previsto el ${formatDiaFechaEs(maxRainDay.fecha)} (1 mm = 1 L/m²)`
              : "Dato no disponible en Open-Meteo"}
          </p>
        </div>

        <div
          className={`minimal-card rounded-xl border ${criticidadStyle.border} ${criticidadStyle.bg} p-4 flex flex-col justify-between`}
        >
          <span className={`text-[11px] font-bold uppercase tracking-wider ${criticidadStyle.label}`}>
            Nivel de criticidad institucional
          </span>
          <div className="my-1.5 flex items-center gap-2">
            <span className={`text-2xl font-bold tracking-tight ${getNivelColorClass(nivelRiesgo)}`}>
              {loadingRisks ? "..." : nivelRiesgo}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {evalStatus.estadoTexto}
            {activeLocRisk?.score !== null && activeLocRisk?.score !== undefined
              ? ` • Score: ${activeLocRisk.score.toFixed(2)}`
              : ""}
          </p>
        </div>

        <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-4 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Fecha de mayor criticidad
          </span>
          <div className="my-1.5 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold tracking-tight text-[#111111] dark:text-foreground">
              {loadingRisks ? "..." : hasValidEvaluation ? fechaCriticaLabel : "Sin evaluar"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {isPeakDerivedDate
              ? "Día de pico máximo de precipitación prevista (7d)."
              : "Calculada por el motor determinístico institucional."}
          </p>
        </div>
      </div>

      {/* D. EVOLUCIÓN METEOROLÓGICA (PRONÓSTICO 7 DÍAS OPEN-METEO) */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2">
              <Droplets className="size-4 text-blue-500" />
              Evolución Meteorológica Pronosticada (Próximos 7 Días)
            </h2>
            <p className="text-xs text-muted-foreground">
              Valores pronosticados (no medición en tiempo real) · Fuente: Open-Meteo (zona horaria America/Lima)
            </p>
          </div>
          <span className="text-[11px] font-medium text-muted-foreground">
            Última actualización: <strong className="text-foreground">{lastUpdatedLabel}</strong>
          </span>
        </div>

        {loadingForecast ? (
          <div className="flex h-36 items-center justify-center text-sm text-muted-foreground gap-2">
            <Loader2 className="size-5 animate-spin text-blue-500" />
            Consultando pronóstico en Open-Meteo...
          </div>
        ) : forecastError || forecastDays.length === 0 ? (
          <div className="rounded-lg border border-border bg-muted/30 p-6 flex items-center justify-center gap-2.5 text-xs text-muted-foreground">
            <AlertCircle className="size-4 text-amber-500 shrink-0" />
            <span>
              Datos meteorológicos no disponibles temporalmente desde Open-Meteo. No se muestran valores estimados ni ceros artificiales.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
            {forecastDays.map((day, idx) => {
              const precip = getPrecip(day);
              const prob = getProb(day);
              const horas = getHoras(day);
              const nube = getNube(day);
              const isPeakRain =
                maxRainDay !== null &&
                maxRainDay.precipitacion !== null &&
                maxRainDay.precipitacion > 0 &&
                day.fecha === maxRainDay.fecha;
              const isHeavy = precip !== null && precip >= 10;

              return (
                <div
                  key={day.fecha}
                  className={`rounded-xl border p-3 flex flex-col justify-between transition-all ${
                    isPeakRain
                      ? "border-blue-500 bg-blue-50/80 dark:border-blue-600 dark:bg-blue-950/40 ring-1 ring-blue-400/40"
                      : isHeavy
                      ? "border-blue-300 bg-blue-50/40 dark:border-blue-800 dark:bg-blue-950/20"
                      : "border-border bg-muted/20"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                    <span>{formatDiaFechaEs(day.fecha, idx)}</span>
                    {isPeakRain && (
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-blue-600 text-white">
                        Pico 7d
                      </span>
                    )}
                  </div>

                  <div className="my-2.5 space-y-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[10px] font-semibold text-blue-700/80 dark:text-blue-300/80 uppercase">
                        Lluvia:
                      </span>
                      <span
                        className={`text-lg font-extrabold font-mono ${
                          isPeakRain || isHeavy
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-navy dark:text-blue-100"
                        }`}
                      >
                        {precip !== null && precip !== undefined ? `${precip.toFixed(1)}` : "N/D"}
                        {precip !== null && precip !== undefined && (
                          <span className="text-[10px] font-normal ml-0.5 text-muted-foreground">mm</span>
                        )}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[10px] font-semibold text-indigo-700/80 dark:text-indigo-300/80 uppercase">
                        Prob:
                      </span>
                      <span className="text-xs font-bold font-mono text-indigo-700 dark:text-indigo-300">
                        {prob !== null && prob !== undefined ? `${Math.round(prob)}%` : "N/D"}
                      </span>
                    </div>
                    {precip !== null && precip !== undefined && (
                      <div className="pt-0.5">
                        <span
                          className={`inline-block w-full text-center rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            describeRainIntensity(precip).badgeClass
                          }`}
                        >
                          {describeRainIntensity(precip).label}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-border/50 pt-1.5 space-y-1 text-[10px] text-muted-foreground">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Clock className="size-2.5 text-blue-600 dark:text-blue-400" /> Horas:
                      </span>
                      <span className="font-mono">
                        {horas !== null && horas !== undefined ? `${horas}h` : "N/D"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Cloud className="size-2.5 text-slate-500" /> Nube:
                      </span>
                      <span className="font-mono">
                        {nube !== null && nube !== undefined ? `${Math.round(nube)}%` : "N/D"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Wind className="size-2.5 text-teal-600 dark:text-teal-400" /> Viento:
                      </span>
                      <span className="font-mono">
                        {day.viento !== null && day.viento !== undefined
                          ? `${Math.round(day.viento)} km/h`
                          : "N/D"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Contexto institucional debajo del pronóstico */}
        {activeLocRisk && (
          <div className="rounded-lg border border-border/70 bg-muted/20 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-500 shrink-0" />
              <span>
                <strong>Evaluación institucional:</strong>{" "}
                {formatCondicionMeteorologica(activeLocRisk)?.valor || nivelRiesgo} ·{" "}
                Mayor criticidad: <strong>{fechaCriticaLabel}</strong>
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground">{evalStatus.estadoTexto}</span>
          </div>
        )}
      </div>

      {/* E. RECOMENDACIONES AGROCLIMÁTICAS */}
      {!hasValidEvaluation ? (
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs flex items-start gap-3">
          <AlertCircle className="size-5 text-muted-foreground shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <p className="font-bold text-foreground">
              Recomendaciones no disponibles — Evaluación institucional pendiente
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Esta oficina no cuenta actualmente con evaluación determinística válida para Lluvias.
              No se muestran recomendaciones que dependan de una criticidad no calculada.
            </p>
          </div>
        </div>
      ) : (
        <DetailedRecommendationsV5
          phenomenon="Lluvias"
          nivel={nivelRiesgo}
          localityName={activeLoc?.nombre}
          location={activeLoc}
        />
      )}

      {/* F. INFORMACIÓN COMPLEMENTARIA */}
      {activeLoc && (
        <div className="rounded-xl border border-border bg-card p-4 shadow-xs space-y-2.5 text-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Info className="size-3.5 text-brand-blue" />
            Información complementaria e institucional
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-lg border border-border/60 bg-muted/20 p-3 space-y-1">
              <span className="text-[10.5px] font-bold uppercase text-muted-foreground block">
                Cobertura de la oficina
              </span>
              <p className="text-foreground">
                Fenómeno principal: <strong>{activeLoc.fenomeno_principal || "N/D"}</strong>
                {activeLoc.fenomeno_secundario && activeLoc.fenomeno_secundario !== "Sin Fenomeno 2"
                  ? ` · Secundario: ${activeLoc.fenomeno_secundario}`
                  : ""}
              </p>
            </div>
            <div className="rounded-lg border border-border/60 bg-muted/20 p-3 space-y-1">
              <span className="text-[10.5px] font-bold uppercase text-muted-foreground block">
                Diferenciación de fuentes
              </span>
              <p className="text-muted-foreground leading-relaxed">
                Los milímetros y probabilidades provienen de Open-Meteo (físico); la criticidad
                institucional es calculada por el motor determinístico de Andes Clima.
              </p>
            </div>
            <div className="rounded-lg border border-border/60 bg-muted/20 p-3 space-y-1">
              <span className="text-[10.5px] font-bold uppercase text-muted-foreground block">
                Navegación rápida
              </span>
              <div className="flex flex-wrap gap-3 pt-0.5">
                <Link to="/" className="font-bold text-brand-blue hover:underline">
                  Centro de Monitoreo →
                </Link>
                <Link to="/mapa" className="font-bold text-brand-blue hover:underline">
                  Mapa Multifenómeno →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

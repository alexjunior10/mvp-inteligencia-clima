import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { useLocations, useAllLocationsRisks, useWeatherForecast } from "@/hooks/use-api";
import {
  Snowflake,
  Calendar,
  AlertTriangle,
  MapPin,
  Info,
  TrendingDown,
  Loader2,
  Search,
  RefreshCw,
  Wind,
  CloudRain,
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
  formatContextoTemporalOperativo,
} from "@/lib/risk-utils";
import type { LocationDTO, ClimateRiskDTO } from "@/lib/api/types";
import { DetailedRecommendationsV5 } from "@/components/DetailedRecommendationsV5";

export const Route = createFileRoute("/heladas")({
  component: HeladasModuleComponent,
});

export function HeladasModuleComponent() {
  const { data: allLocations = [], isLoading: loadingLocations } = useLocations();
  const { data: allRisks = {}, isLoading: loadingRisks } = useAllLocationsRisks(allLocations);

  // Filtrar EXCLUSIVAMENTE las oficinas que forman parte del ámbito de evaluación de Heladas
  const heladasLocations = useMemo(() => {
    return allLocations.filter(
      (l) =>
        l.fenomeno_principal?.toLowerCase().includes("helada") ||
        l.fenomeno_secundario?.toLowerCase().includes("helada")
    );
  }, [allLocations]);

  const [selectedLocId, setSelectedLocId] = useState<string>("");
  const [officeSearch, setOfficeSearch] = useState<string>("");
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);

  // Leer ?localidad= si viene derivado desde el Centro de Monitoreo
  useEffect(() => {
    if (typeof window === "undefined") return;
    const locParam = new URLSearchParams(window.location.search).get("localidad")?.trim().toLowerCase();
    if (locParam && heladasLocations.some((l) => l.id === locParam)) {
      setSelectedLocId(locParam);
    }
  }, [heladasLocations]);

  const activeLoc: LocationDTO | undefined = useMemo(() => {
    if (selectedLocId) {
      const found = heladasLocations.find((l) => l.id === selectedLocId);
      if (found) return found;
    }
    return heladasLocations[0];
  }, [selectedLocId, heladasLocations]);

  const activeLocId = activeLoc?.id ?? "";

  // Oficinas filtradas por el buscador del selector
  const filteredOffices = useMemo(() => {
    const q = officeSearch.trim().toLowerCase();
    if (!q) return heladasLocations;
    return heladasLocations.filter(
      (l) =>
        l.nombre.toLowerCase().includes(q) ||
        (l.oficina || "").toLowerCase().includes(q) ||
        l.departamento.toLowerCase().includes(q) ||
        l.provincia.toLowerCase().includes(q)
    );
  }, [heladasLocations, officeSearch]);

  // Pronóstico meteorológico 7D desde Open-Meteo (usando coordenadas oficiales de la oficina)
  const {
    data: forecast,
    isLoading: loadingForecast,
    isError: forecastError,
    dataUpdatedAt,
    refetch: refetchForecast,
    isFetching: fetchingForecast,
  } = useWeatherForecast(activeLocId || undefined, 7);

  const forecastDays = forecast?.data || [];

  // Fecha y hora de última actualización en zona horaria Lima
  const lastUpdatedLabel = useMemo(() => {
    if (!dataUpdatedAt) return "Sin actualizar";
    return new Intl.DateTimeFormat("es-PE", {
      timeZone: "America/Lima",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dataUpdatedAt));
  }, [dataUpdatedAt]);

  // Cálculos meteorológicos descriptivos sobre la serie real (sin inventar ceros si falta dato)
  const getTmin = (d: any): number | null => d?.temperaturaMin ?? d?.temperatura_min ?? null;
  const getTmax = (d: any): number | null => d?.temperaturaMax ?? d?.temperatura_max ?? null;
  const getNube = (d: any): number | null => d?.nubosidadPromedio ?? d?.nubosidad ?? null;

  const { minTemp, minTempDate } = useMemo(() => {
    let min: number | null = null;
    let minDate: string | null = null;
    for (const d of forecastDays) {
      const t = getTmin(d);
      if (t !== null && t !== undefined) {
        if (min === null || t < min) {
          min = t;
          minDate = d.fecha;
        }
      }
    }
    return { minTemp: min, minTempDate: minDate };
  }, [forecastDays]);

  const diasBajoCeroCount = useMemo(() => {
    const validDays = forecastDays.filter((d) => {
      const t = getTmin(d);
      return t !== null && t !== undefined;
    });
    if (validDays.length === 0) return null;
    return validDays.filter((d) => getTmin(d)! <= 0).length;
  }, [forecastDays]);

  // Evaluación institucional del motor determinístico (independiente de Open-Meteo)
  const activeLocRisk: ClimateRiskDTO | undefined = useMemo(() => {
    const risks = allRisks[activeLocId] || [];
    return risks.find((r) => r.fenomeno?.toLowerCase().includes("helada"));
  }, [allRisks, activeLocId]);

  const nivelRiesgo = activeLocRisk?.nivel_riesgo_etiqueta || activeLocRisk?.nivelRiesgo || "Sin evaluar";
  const evalStatus = mapEstadoEvaluacionInstitucional(
    activeLocRisk?.codigo_resultado || activeLocRisk?.codigoResultado,
    activeLocRisk?.genera_alerta ?? activeLocRisk?.generaAlerta
  );
  const temporalCrit = activeLocRisk ? formatContextoTemporalOperativo(activeLocRisk) : null;
  const fechaCriticaRaw = activeLocRisk?.fecha_critica || activeLocRisk?.fechaCritica;
  const fechaCriticaLabel = fechaCriticaRaw
    ? formatFechaCritica(fechaCriticaRaw).fechaFormateada
    : temporalCrit?.disponible
    ? temporalCrit.textoCompleto
    : "Sin datos";

  const hasValidEvaluation =
    Boolean(activeLocRisk) &&
    nivelRiesgo !== "Sin evaluar" &&
    nivelRiesgo !== "Sin datos" &&
    nivelRiesgo !== "No calibrado" &&
    (activeLocRisk?.codigo_resultado || activeLocRisk?.codigoResultado) !== "DATOS_INSUFICIENTES" &&
    (activeLocRisk?.codigo_resultado || activeLocRisk?.codigoResultado) !== "NO_DATA";

  const evaluadasCount = useMemo(() => {
    return heladasLocations.filter((l) => {
      const r = (allRisks[l.id] || []).find((x) => x.fenomeno?.toLowerCase().includes("helada"));
      const n = r?.nivel_riesgo_etiqueta || r?.nivelRiesgo;
      return Boolean(n && n !== "Sin datos" && n !== "No calibrado");
    }).length;
  }, [heladasLocations, allRisks]);

  return (
    <div className="w-full space-y-4 pb-10">
      {/* A. ENCABEZADO */}
      <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#E1F3FE] text-[#1F6C9F] dark:bg-sky-950 dark:text-sky-300">
                <Snowflake className="size-4" />
              </span>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111111] dark:text-foreground">
                Módulo Heladas
              </h1>
              <span className="inline-flex items-center rounded-full bg-[#E1F3FE] text-[#1F6C9F] dark:bg-sky-950 dark:text-sky-300 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                Ámbito Institucional
              </span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Seguimiento meteorológico de temperaturas mínimas, criticidad determinística y orientación preventiva por oficina.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#EAEAEA] dark:border-border bg-[#F7F6F3] dark:bg-muted/40 px-2.5 py-1.5 font-medium text-foreground">
              <MapPin className="size-3.5 text-[#1F6C9F]" />
              {loadingRisks ? "..." : `${evaluadasCount} de ${heladasLocations.length}`} oficinas evaluadas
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
              Seleccionar oficina / localidad (ámbito de Heladas)
            </label>

            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              disabled={loadingLocations || heladasLocations.length === 0}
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
                      No se encontraron oficinas en el ámbito de Heladas.
                    </div>
                  ) : (
                    filteredOffices.map((loc) => {
                      const r = (allRisks[loc.id] || []).find((x) =>
                        x.fenomeno?.toLowerCase().includes("helada")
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
                            isSel ? "bg-sky-50/70 dark:bg-sky-950/30 font-bold" : ""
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
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground bg-sky-50/70 dark:bg-sky-950/25 rounded-lg px-3.5 py-2.5 border border-sky-200/70 dark:border-sky-900/50">
              <div>
                <span className="block text-[10px] uppercase font-bold text-sky-800/80 dark:text-sky-300/80">Departamento / Provincia</span>
                <strong className="text-foreground">
                  {activeLoc.departamento} • {activeLoc.provincia}
                </strong>
              </div>
              <div className="h-6 w-px bg-sky-200/80 dark:bg-sky-800/60 hidden sm:block" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-sky-800/80 dark:text-sky-300/80">Altitud</span>
                <strong className="text-foreground font-mono">
                  {activeLoc.altitud !== null ? `${activeLoc.altitud} msnm` : "Pendiente"}
                </strong>
              </div>
              <div className="h-6 w-px bg-sky-200/80 dark:bg-sky-800/60 hidden sm:block" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-sky-800/80 dark:text-sky-300/80">Coordenadas</span>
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
            Temperatura mínima prevista
          </span>
          <div className="my-1.5 flex items-baseline gap-1.5">
            <span
              className={`text-3xl font-bold font-mono tracking-tight ${
                minTemp !== null && minTemp <= 0
                  ? "text-[#1F6C9F] dark:text-sky-400"
                  : "text-[#111111] dark:text-foreground"
              }`}
            >
              {loadingForecast
                ? "..."
                : forecastError || minTemp === null
                ? "N/D"
                : `${minTemp.toFixed(1)} °C`}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {minTempDate
              ? `Pronóstico 7 días (menor el ${minTempDate.slice(5)})`
              : "Dato no disponible en Open-Meteo"}
          </p>
        </div>

        <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-4 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Días con temperatura ≤ 0 °C
          </span>
          <div className="my-1.5 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold font-mono tracking-tight text-[#111111] dark:text-foreground">
              {loadingForecast
                ? "..."
                : forecastError || diasBajoCeroCount === null
                ? "N/D"
                : diasBajoCeroCount}
            </span>
            {diasBajoCeroCount !== null && !loadingForecast && !forecastError && (
              <span className="text-xs font-medium text-muted-foreground">
                {diasBajoCeroCount === 1 ? "día" : "días"}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Referencia física en horizonte de pronóstico (7d).
          </p>
        </div>

        <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-[#EDF3EC]/60 dark:bg-emerald-950/15 p-4 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#346538] dark:text-emerald-400">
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
            Calculada por el motor determinístico institucional.
          </p>
        </div>
      </div>

      {/* D. EVOLUCIÓN METEOROLÓGICA (PRONÓSTICO 7 DÍAS OPEN-METEO) */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2">
              <TrendingDown className="size-4 text-sky-500" />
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
            <Loader2 className="size-5 animate-spin text-sky-500" />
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
              const tmin = getTmin(day);
              const tmax = getTmax(day);
              const nube = getNube(day);
              const isPeakMin = minTempDate !== null && day.fecha === minTempDate;
              const isSubZero = tmin !== null && tmin !== undefined && tmin <= 0;

              return (
                <div
                  key={day.fecha}
                  className={`rounded-xl border p-3 flex flex-col justify-between transition-all ${
                    isPeakMin
                      ? "border-sky-500 bg-sky-50/80 dark:border-sky-600 dark:bg-sky-950/40 ring-1 ring-sky-400/40"
                      : isSubZero
                      ? "border-sky-300 bg-sky-50/40 dark:border-sky-800 dark:bg-sky-950/20"
                      : "border-border bg-muted/20"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                    <span>{idx === 0 ? "Hoy" : day.fecha.slice(5)}</span>
                    {isPeakMin && (
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-sky-500 text-white">
                        Mín 7d
                      </span>
                    )}
                  </div>

                  <div className="my-2.5 space-y-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[10px] font-semibold text-sky-700/80 dark:text-sky-300/80 uppercase">Mín:</span>
                      <span
                        className={`text-lg font-extrabold font-mono ${
                          isSubZero || isPeakMin ? "text-sky-600 dark:text-sky-400" : "text-navy dark:text-sky-100"
                        }`}
                      >
                        {tmin !== null && tmin !== undefined ? `${tmin.toFixed(1)}°` : "N/D"}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[10px] font-semibold text-amber-700/80 dark:text-amber-300/80 uppercase">Máx:</span>
                      <span className="text-xs font-bold font-mono text-amber-700 dark:text-amber-300">
                        {tmax !== null && tmax !== undefined ? `${tmax.toFixed(1)}°` : "N/D"}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-border/50 pt-1.5 space-y-1 text-[10px] text-muted-foreground">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Cloud className="size-2.5 text-slate-500" /> Nube:
                      </span>
                      <span className="font-mono">
                        {nube !== null && nube !== undefined
                          ? `${Math.round(nube)}%`
                          : "N/D"}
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
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <CloudRain className="size-2.5 text-sky-600 dark:text-sky-400" /> Lluvia:
                      </span>
                      <span className="font-mono">
                        {day.precipitacion !== null && day.precipitacion !== undefined
                          ? `${day.precipitacion.toFixed(1)} mm`
                          : "N/D"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Evaluación Institucional Detallada */}
        {activeLocRisk && hasValidEvaluation && (
          <div className="rounded-lg border border-border bg-muted/30 p-3.5 text-xs flex flex-wrap items-center justify-between gap-3">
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

      {/* E. RECOMENDACIONES AGROCLIMÁTICAS (Solo si existe evaluación válida; Escenario 3 bloquea recomendaciones sin criticidad) */}
      {!hasValidEvaluation ? (
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs flex items-start gap-3">
          <AlertCircle className="size-5 text-muted-foreground shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <p className="font-bold text-foreground">
              Recomendaciones no disponibles — Evaluación institucional pendiente
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Esta oficina no cuenta actualmente con evaluación determinística válida para Heladas.
              No se muestran recomendaciones que dependan de una criticidad no calculada.
            </p>
          </div>
        </div>
      ) : (
        <DetailedRecommendationsV5
          phenomenon="Heladas"
          nivel={nivelRiesgo}
          localityName={activeLoc?.nombre}
          location={activeLoc}
        />
      )}

      {/* F. INFORMACIÓN COMPLEMENTARIA (Solo datos reales disponibles) */}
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
                Heladas vs. Friaje
              </span>
              <p className="text-muted-foreground leading-relaxed">
                Las heladas ocurren en sierra/altiplano por descenso térmico nocturno; el friaje
                corresponde a masas frías amazónicas y no aplica a oficinas altoandinas.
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

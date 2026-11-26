import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { useLocations, useAllLocationsRisks, useWeatherForecast, useWeatherGrid14d, useDroughtData } from "@/hooks/use-api";
import { DynamicWeatherMap, bilinearSample, type WeatherMapVariable } from "@/components/DynamicWeatherMap";
import { RiskBadge } from "@/components/ui-kit";
import { mapEstadoEvaluacionInstitucional } from "@/lib/risk-utils";
import { getDroughtLocationDTOs } from "@/lib/monitoring-utils";
import type { ClimateRiskDTO, WeatherDayDTO } from "@/lib/api/types";
import {
  Layers,
  MapPin,
  Play,
  Pause,
  RotateCcw,
  Thermometer,
  CloudRain,
  Wind,
  Droplets,
  Loader2,
} from "lucide-react";

export const Route = createFileRoute("/mapa")({
  component: MapaMulticapaComponent,
});

function MapaMulticapaComponent() {
  const { data: apiLocations = [] } = useLocations();
  const { data: allRisks = {} } = useAllLocationsRisks(apiLocations);
  const { data: grid14d, isLoading: loadingGrid } = useWeatherGrid14d();
  const { data: droughtApi } = useDroughtData();

  const [fenomenoFiltro, setFenomenoFiltro] = useState<"Todos" | "Heladas" | "Lluvias" | "Sequías">("Todos");

  // Combinar localidades de API (Heladas/Lluvias) + oficinas de Sequías (sin duplicados)
  const locations = useMemo(() => {
    const droughtLocs = getDroughtLocationDTOs(droughtApi?.data);
    const seen = new Set(apiLocations.map((l) => l.id));
    return [...apiLocations, ...droughtLocs.filter((d) => !seen.has(d.id))];
  }, [apiLocations, droughtApi?.data]);

  const filteredLocations = useMemo(() => {
    return locations
      .filter((loc) => {
        if (fenomenoFiltro === "Todos") return true;
        if (fenomenoFiltro === "Heladas") {
          return (
            loc.fenomeno_principal?.toLowerCase().includes("helada") ||
            loc.fenomeno_secundario?.toLowerCase().includes("helada")
          );
        }
        if (fenomenoFiltro === "Lluvias") {
          return (
            loc.fenomeno_principal?.toLowerCase().includes("lluvia") ||
            loc.fenomeno_secundario?.toLowerCase().includes("lluvia")
          );
        }
        // Sequías
        return (
          Boolean(droughtApi?.data?.[loc.id]) ||
          loc.fenomeno_principal?.toLowerCase().includes("sequ") ||
          loc.fenomeno_secundario?.toLowerCase().includes("sequ")
        );
      })
      .slice()
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  }, [locations, fenomenoFiltro, droughtApi?.data]);

  const [variableActiva, setVariableActiva] = useState<WeatherMapVariable>("tmin");
  const [capas, setCapas] = useState({
    superficie: true,
    isolines: false,
    oficinas: true,
  });

  const [dayIndex, setDayIndex] = useState<number>(0); // 0..13 (14 días)
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedLocId, setSelectedLocId] = useState<string>("ayaviri");

  const localidadSeleccionada =
    filteredLocations.find((l) => l.id === selectedLocId) || filteredLocations[0] || locations[0];

  useEffect(() => {
    if (
      filteredLocations.length > 0 &&
      !filteredLocations.some((l) => l.id === selectedLocId)
    ) {
      setSelectedLocId(filteredLocations[0]!.id);
    }
  }, [filteredLocations, selectedLocId]);
  const isApiLocation = apiLocations.some((l) => l.id === localidadSeleccionada?.id);
  const { data: forecastSelected } = useWeatherForecast(
    isApiLocation ? localidadSeleccionada?.id : undefined,
    14
  );

  // Reproductor continuo del horizonte de 14 días
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setDayIndex((prev) => (prev >= 13 ? 0 : prev + 1));
    }, 950);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const toggleCapa = (key: keyof typeof capas) => {
    setCapas((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getPrimaryRisk = (locId: string): ClimateRiskDTO | undefined => {
    const list = allRisks[locId] || [];
    if (list.length === 0) return undefined;
    return list.slice().sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0];
  };

  const senalSeleccionada = localidadSeleccionada ? getPrimaryRisk(localidadSeleccionada.id) : undefined;
  const diasPronostico = forecastSelected?.data || [];

  const getTimelineContext = (idx: number, dias: WeatherDayDTO[], gridDates: string[]) => {
    const clampedIdx = Math.max(0, Math.min(13, idx));
    const clima = dias[clampedIdx] || dias[0] || null;
    const rawDate = gridDates[clampedIdx] || clima?.fecha || "";

    let fechaFormateada = rawDate;
    if (rawDate && rawDate.includes("-")) {
      const parts = rawDate.split("-");
      if (parts.length === 3) {
        fechaFormateada = `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
    }

    const diaLabel =
      clampedIdx === 0 ? "Hoy (Día 1)" : clampedIdx === 1 ? "Mañana (+1 día)" : `+${clampedIdx} días`;

    return {
      clima,
      diaIndex: clampedIdx,
      diaLabel,
      fechaFormateada,
    };
  };

  const timelineCtx = getTimelineContext(dayIndex, diasPronostico, grid14d?.dates || []);
  const climaActivo = timelineCtx.clima;

  const droughtWindow30 = localidadSeleccionada
    ? droughtApi?.data?.[localidadSeleccionada.id]?.windows?.["30"]
    : undefined;

  const sampleGridAtLoc = (arr?: Array<number | null>): number | null => {
    if (!localidadSeleccionada || !grid14d || !arr) return null;
    return bilinearSample(
      arr,
      grid14d.metadata.rows,
      grid14d.metadata.cols,
      grid14d.metadata.bounds,
      localidadSeleccionada.longitud,
      localidadSeleccionada.latitud
    );
  };

  const activeGridDay = grid14d?.days?.[timelineCtx.diaIndex];
  const et0Dia = sampleGridAtLoc(activeGridDay?.et0);
  const tminDia =
    climaActivo?.temperatura_min !== null && climaActivo?.temperatura_min !== undefined
      ? climaActivo.temperatura_min
      : sampleGridAtLoc(activeGridDay?.tmin);
  const tmaxDia =
    climaActivo?.temperatura_max !== null && climaActivo?.temperatura_max !== undefined
      ? climaActivo.temperatura_max
      : sampleGridAtLoc(activeGridDay?.tmax);
  const lluviaDia =
    climaActivo?.precipitacion !== null && climaActivo?.precipitacion !== undefined
      ? climaActivo.precipitacion
      : sampleGridAtLoc(activeGridDay?.precipitacion);
  const vientoDia =
    climaActivo?.viento !== null && climaActivo?.viento !== undefined
      ? climaActivo.viento
      : sampleGridAtLoc(activeGridDay?.viento);

  const balanceDiaRef =
    lluviaDia !== null && et0Dia !== null ? Number((lluviaDia - et0Dia).toFixed(1)) : null;


  return (
    <div className="flex flex-col gap-4 -mt-2 -mx-2 sm:-mx-4 lg:-mx-6 h-[calc(100vh-6.5rem)] min-h-[640px]">
      {/* Barra Superior de Control del Mapa */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-2.5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-navy text-primary-foreground">
            <Layers className="size-4" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-foreground flex items-center gap-2">
              MAPA METEOROLÓGICO MULTICAPA
              <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                {filteredLocations.length} Localidades
              </span>
            </h1>
            <p className="text-[11px] text-muted-foreground">
              Visualización territorial interactiva de condiciones meteorológicas continuas y riesgo determinístico
            </p>
          </div>
        </div>

        {/* Filtros concatenados: Fenómeno -> Localidad */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <label className="flex items-center gap-1.5 font-medium text-muted-foreground">
            <span>Fenómeno:</span>
            <select
              value={fenomenoFiltro}
              onChange={(e) => setFenomenoFiltro(e.target.value as "Todos" | "Heladas" | "Lluvias" | "Sequías")}
              className="rounded-md border border-input bg-card px-2.5 py-1 text-xs font-semibold text-foreground outline-none focus:ring-1 focus:ring-brand-blue"
            >
              <option value="Todos">Todos ({locations.length})</option>
              <option value="Heladas">Heladas</option>
              <option value="Lluvias">Lluvias</option>
              <option value="Sequías">Sequías</option>
            </select>
          </label>

          <label className="flex items-center gap-1.5 font-medium text-muted-foreground">
            <span>Localidad:</span>
            <select
              value={localidadSeleccionada?.id ?? selectedLocId}
              onChange={(e) => setSelectedLocId(e.target.value)}
              className="rounded-md border border-input bg-card px-2.5 py-1 text-xs font-semibold text-foreground outline-none focus:ring-1 focus:ring-brand-blue"
            >
              {filteredLocations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.nombre} — {loc.departamento}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Contenedor Principal: Capas + Lienzo Cartográfico + Panel Lateral */}
      <div className="relative flex flex-1 overflow-hidden rounded-xl border border-border bg-slate-900/5 mx-3 mb-2">
        {/* Flotante Izquierdo: Variable meteorológica y Capas */}
        <div className="absolute left-4 top-14 z-10 w-56 rounded-xl border border-border/80 bg-card/95 p-3 shadow-lg backdrop-blur-md space-y-2.5">
          <div className="flex items-center justify-between border-b border-border/60 pb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Layers className="size-3.5 text-brand-blue" /> Visor 14 Días
            </span>
            {loadingGrid && <Loader2 className="size-3.5 animate-spin text-brand-blue" />}
          </div>

          <div className="space-y-1 text-xs">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase">
              Variable en superficie
            </p>
            {(
              [
                { id: "tmin", label: "Temperatura Mínima", icon: Thermometer, color: "text-blue-600" },
                { id: "tmax", label: "Temperatura Máxima", icon: Thermometer, color: "text-orange-600" },
                { id: "precipitacion", label: "Precipitación", icon: CloudRain, color: "text-sky-600" },
                { id: "viento", label: "Viento Máximo", icon: Wind, color: "text-emerald-600" },
                { id: "et0", label: "Demanda ET₀", icon: Droplets, color: "text-amber-600" },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = variableActiva === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setVariableActiva(item.id)}
                  className={`w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors cursor-pointer ${
                    active
                      ? "bg-[#111111] text-white font-semibold"
                      : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                  }`}
                >
                  <Icon className={`size-3.5 shrink-0 ${active ? "text-white" : item.color}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="border-t border-border/60 pt-2 space-y-1 text-xs">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase">
              Capas superpuestas
            </p>
            <label className="flex items-center gap-2 cursor-pointer rounded px-1.5 py-1 hover:bg-secondary/70 transition-colors">
              <input
                type="checkbox"
                checked={capas.superficie}
                onChange={() => toggleCapa("superficie")}
                className="rounded border-border text-brand-blue focus:ring-brand-blue"
              />
              <span className="text-foreground font-medium">Superficie continua</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer rounded px-1.5 py-1 hover:bg-secondary/70 transition-colors">
              <input
                type="checkbox"
                checked={capas.isolines}
                onChange={() => toggleCapa("isolines")}
                className="rounded border-border text-brand-blue focus:ring-brand-blue"
              />
              <span className="text-muted-foreground">Isolíneas (D3)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer rounded px-1.5 py-1 hover:bg-secondary/70 transition-colors">
              <input
                type="checkbox"
                checked={capas.oficinas}
                onChange={() => toggleCapa("oficinas")}
                className="rounded border-border text-brand-blue focus:ring-brand-blue"
              />
              <span className="text-muted-foreground">Oficinas y criticidad</span>
            </label>
          </div>

          <div className="rounded bg-secondary/60 p-2 text-[10px] text-muted-foreground leading-snug">
            {grid14d
              ? `Grilla regional Open-Meteo ${grid14d.metadata.resolutionDeg}° (~${grid14d.metadata.approxSpacingKm} km · ${grid14d.metadata.totalPoints} nodos: Perú, Pacífico y vecinos).`
              : "Cargando grilla regional Open-Meteo (14 días)..."}
          </div>
        </div>

        {/* Mapa Interactivo Central (MapLibre GL JS + Superficie Continua D3) */}
        <div className="relative flex-1 min-h-[520px] overflow-hidden bg-[#ECEFF3]">
          <DynamicWeatherMap
            grid={grid14d}
            dayIndex={dayIndex}
            variable={variableActiva}
            showSurface={capas.superficie}
            showContours={capas.isolines}
            showOffices={capas.oficinas}
            locations={filteredLocations}
            allRisks={allRisks}
            droughtData={droughtApi?.data}
            selectedLocId={localidadSeleccionada?.id ?? selectedLocId}
            onSelectLocation={setSelectedLocId}
          />

          {/* Scrubber / Barra de Timeline Temporal (14 Días) */}
          <div className="absolute bottom-2 inset-x-4 z-10 rounded-xl border border-border/80 bg-card/95 p-3 shadow-lg backdrop-blur-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="flex size-7 items-center justify-center rounded-lg bg-navy text-primary-foreground hover:bg-navy-deep transition-colors cursor-pointer"
                  title={isPlaying ? "Pausar evolución 14 días" : "Reproducir evolución 14 días"}
                >
                  {isPlaying ? <Pause className="size-3.5" /> : <Play className="size-3.5 fill-current" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setDayIndex(0);
                  }}
                  className="flex size-7 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-secondary transition-colors cursor-pointer"
                  title="Volver a Hoy (Día 1)"
                >
                  <RotateCcw className="size-3" />
                </button>
                <div className="leading-tight">
                  <span className="text-xs font-bold text-foreground flex items-center gap-2">
                    {timelineCtx.diaLabel}
                    {timelineCtx.fechaFormateada ? (
                      <span className="rounded bg-secondary px-1.5 py-0.2 text-[10px] font-mono text-muted-foreground">
                        {timelineCtx.fechaFormateada}
                      </span>
                    ) : null}
                  </span>
                  <span className="block text-[10px] text-muted-foreground">
                    Evolución diaria del pronóstico Open-Meteo (horizonte 14 días)
                  </span>
                </div>
              </div>

              {/* Slider interactivo 14 días */}
              <div className="flex-1 max-w-xl flex items-center gap-3 px-2">
                <span className="text-[10px] font-mono text-muted-foreground">Hoy</span>
                <input
                  type="range"
                  min={0}
                  max={13}
                  step={1}
                  value={dayIndex}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setDayIndex(Number(e.target.value));
                  }}
                  className="w-full accent-navy cursor-pointer"
                />
                <span className="text-[10px] font-mono text-muted-foreground">+13 días</span>
              </div>
            </div>
          </div>
        </div>

        {/* Panel Lateral: Detalle Operativo de Localidad Seleccionada */}
        {localidadSeleccionada && (
          <div className="w-80 shrink-0 border-l border-border bg-card p-4 overflow-y-auto flex flex-col justify-between shadow-xs">
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-border/60 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Localidad Seleccionada
                  </span>
                  <h2 className="text-lg font-bold text-foreground leading-tight">
                    {localidadSeleccionada.nombre}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {localidadSeleccionada.departamento} · {localidadSeleccionada.provincia}
                  </p>
                </div>
                <div className="flex size-8 items-center justify-center rounded-lg bg-secondary text-brand-blue">
                  <MapPin className="size-4" />
                </div>
              </div>

              {/* Tarjeta de Riesgo Principal */}
              {senalSeleccionada ? (
                <div className="rounded-xl border border-border bg-secondary/30 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Riesgo Agroclimático
                    </span>
                    <RiskBadge nivel={senalSeleccionada.nivel_riesgo_etiqueta || senalSeleccionada.nivelRiesgo || "Sin datos"} />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-foreground">
                      Fenómeno: {senalSeleccionada.fenomeno}
                    </span>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      Score:{" "}
                      <strong className="text-foreground">
                        {senalSeleccionada.score !== null ? senalSeleccionada.score.toFixed(2) : "N/D"}
                      </strong>{" "}
                      / 5.00
                    </div>
                  </div>
                  <div className="border-t border-border/60 pt-2 flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground">Estado:</span>
                    <span className="font-medium text-foreground">
                      {mapEstadoEvaluacionInstitucional(
                        senalSeleccionada.codigo_resultado || senalSeleccionada.codigoResultado,
                        senalSeleccionada.genera_alerta ?? senalSeleccionada.generaAlerta
                      ).estadoTexto}
                    </span>
                  </div>
                  {droughtWindow30 && (
                    <div className="border-t border-border/60 pt-2 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-foreground">Sequías (30 días):</span>
                        <Link
                          to="/sequias"
                          className="text-[10.5px] font-semibold text-brand-blue hover:underline"
                        >
                          Ver módulo →
                        </Link>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-muted-foreground">
                          {droughtWindow30.clasificacion.etiquetaAmigable}
                        </span>
                        <span
                          className={`font-mono font-bold ${
                            droughtWindow30.anomaliaPorcentual < 0 ? "text-[#9F2F2D]" : "text-[#346538]"
                          }`}
                        >
                          {droughtWindow30.anomaliaPorcentual > 0 ? "+" : ""}
                          {droughtWindow30.anomaliaPorcentual.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ) : droughtWindow30 ? (
                <div className="rounded-xl border border-border bg-secondary/30 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Riesgo Agroclimático
                    </span>
                    <Link
                      to="/sequias"
                      className="text-[10.5px] font-semibold text-brand-blue hover:underline"
                    >
                      Ver Sequías →
                    </Link>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-foreground">
                      Fenómeno: Sequías (30 días)
                    </span>
                    <div className="flex items-center justify-between text-xs mt-1">
                      <span className="text-muted-foreground">
                        {droughtWindow30.clasificacion.etiquetaAmigable}
                      </span>
                      <span
                        className={`font-mono font-bold ${
                          droughtWindow30.anomaliaPorcentual < 0 ? "text-[#9F2F2D]" : "text-[#346538]"
                        }`}
                      >
                        {droughtWindow30.anomaliaPorcentual > 0 ? "+" : ""}
                        {droughtWindow30.anomaliaPorcentual.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-border p-3 text-center text-xs text-muted-foreground">
                  Sin evaluación disponible para esta localidad.
                </div>
              )}

              {/* Variables Meteorológicas de Pronóstico Reactivas al Slider */}
              <div className="rounded-xl border border-border bg-card p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Variables Meteorológicas
                  </span>
                  <span className="text-[10px] font-semibold text-brand-blue bg-brand-blue/10 px-2 py-0.5 rounded-full">
                    {timelineCtx.diaLabel}
                  </span>
                </div>
                {timelineCtx.fechaFormateada ? (
                  <div className="text-[11px] text-muted-foreground font-mono -mt-1">
                    Fecha: <strong className="text-foreground">{timelineCtx.fechaFormateada}</strong>
                  </div>
                ) : null}
                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="rounded bg-secondary/50 p-2">
                    <span className="text-[10px] text-muted-foreground block">Tmin / Tmax:</span>
                    <span className="font-mono font-bold text-foreground">
                      {tminDia !== null ? `${tminDia.toFixed(1)}°` : "N/D"} /{" "}
                      {tmaxDia !== null ? `${tmaxDia.toFixed(1)}°C` : "N/D"}
                    </span>
                  </div>
                  <div className="rounded bg-secondary/50 p-2">
                    <span className="text-[10px] text-muted-foreground block">Precipitación:</span>
                    <span className="font-mono font-bold text-foreground">
                      {lluviaDia !== null ? `${lluviaDia.toFixed(1)} mm` : "0.0 mm"}
                    </span>
                  </div>
                  <div className="rounded bg-secondary/50 p-2">
                    <span className="text-[10px] text-muted-foreground block">Viento:</span>
                    <span className="font-mono font-bold text-foreground">
                      {vientoDia !== null ? `${vientoDia.toFixed(1)} km/h` : "N/D"}
                    </span>
                  </div>
                  <div className="rounded bg-secondary/50 p-2">
                    <span className="text-[10px] text-muted-foreground block">Nubosidad:</span>
                    <span className="font-mono font-bold text-foreground">
                      {climaActivo?.nubosidad !== null && climaActivo?.nubosidad !== undefined
                        ? `${climaActivo.nubosidad}%`
                        : "N/D"}
                    </span>
                  </div>
                  <div className="rounded bg-secondary/50 p-2" title="Demanda evaporativa de referencia del ambiente (no mide humedad del suelo)">
                    <span className="text-[10px] text-muted-foreground block">Evaporación (ET₀):</span>
                    <span className="font-mono font-bold text-[#956400]">
                      {et0Dia !== null ? `${et0Dia.toFixed(1)} mm/día` : "N/D"}
                    </span>
                  </div>
                  <div className="rounded bg-secondary/50 p-2" title="Balance atmosférico referencial del día: Lluvia - ET₀ (no mide humedad del suelo)">
                    <span className="text-[10px] text-muted-foreground block">Balance ref. día:</span>
                    <span
                      className={`font-mono font-bold ${
                        balanceDiaRef === null
                          ? "text-foreground"
                          : balanceDiaRef >= 0
                          ? "text-[#346538]"
                          : "text-[#9F2F2D]"
                      }`}
                    >
                      {balanceDiaRef !== null
                        ? `${balanceDiaRef > 0 ? "+" : ""}${balanceDiaRef} mm`
                        : "N/D"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Ficha Territorial Técnica */}
              <div className="space-y-1.5 text-xs text-muted-foreground border-t border-border/60 pt-3">
                <div className="flex justify-between">
                  <span>Oficina asignada:</span>
                  <span className="font-semibold text-foreground">
                    {localidadSeleccionada.oficina ?? "Oficina Territorial"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Altitud oficial:</span>
                  <span className="font-semibold text-foreground">
                    {localidadSeleccionada.altitud !== null && localidadSeleccionada.altitud !== undefined
                      ? `${localidadSeleccionada.altitud} msnm`
                      : "Altitud no validada"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Coordenadas:</span>
                  <span className="font-mono text-[11px] text-foreground">
                    {localidadSeleccionada.latitud.toFixed(4)}, {localidadSeleccionada.longitud.toFixed(4)}
                  </span>
                </div>
              </div>
            </div>

            {/* Accesos directos a módulos de la localidad */}
            <div className="pt-4 border-t border-border/60 space-y-2">
              {/* Temporalmente oculto:
              <Link
                to="/pronostico"
                className="w-full flex items-center justify-between rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
              >
                <span>Ver pronóstico de 7 días</span>
                <ChevronRight className="size-3.5 text-muted-foreground" />
              </Link>
              <Link
                to="/consulta"
                className="w-full flex items-center justify-between rounded-lg bg-navy px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-navy-deep transition-colors"
              >
                <span>Consulta agroclimática</span>
                <ChevronRight className="size-3.5" />
              </Link>
              */}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * LocalityRiskDrawer — ANDES CLIMA
 * Vista 2: Detalle Técnico y Operativo de Oficina / Localidad.
 *
 * Estructura alineada al feedback de Riesgos:
 * 1. Encabezado (Oficina, Departamento, Fenómeno, Nivel, Fecha, Horizonte)
 * 2. Resumen de situación + Imagen contextual secundaria (si aplica)
 * 3. Indicadores meteorológicos específicos del fenómeno (sin inventar datos)
 * 4. Visualización gráfica (Heladas: Tmin / Lluvias: barras / Sequías: ERA5 vs normal)
 * 5. ¿Qué acciones recomendamos? (Asesor/Oficina y Cliente/Productor)
 * 6. Trazabilidad ("Ver datos y metodología")
 */

import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { RiskBadge } from "@/components/ui-kit";
import { AtmosferaVisualCard } from "@/components/AtmosferaVisualCard";
import { useWeatherForecast } from "@/hooks/use-api";
import {
  buildOfficeRecommendations,
  type MonitoringEvaluation,
  type MonitoringPhenomenon,
} from "@/lib/monitoring-utils";
import { mapEstadoEvaluacionInstitucional } from "@/lib/risk-utils";
import type { LocationDTO, WeatherForecastDayDTO } from "@/lib/api/types";
import {
  MapPin,
  Thermometer,
  CloudRain,
  Droplets,
  Calendar,
  ChevronDown,
  ChevronUp,
  UserCheck,
  Sprout,
  Database,
  ExternalLink,
  AlertCircle,
} from "lucide-react";

interface LocalityRiskDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  localidad: LocationDTO | null;
  evaluation: MonitoringEvaluation | null;
  phenomenon: MonitoringPhenomenon;
  onDroughtWindowChange?: (days: 30 | 60 | 90) => void;
}

function FrostTrendChart({ days }: { days: WeatherForecastDayDTO[] }) {
  const valid = days.filter((d) => d.temperaturaMin !== null && d.temperaturaMin !== undefined);
  if (valid.length === 0) return null;

  const tmins = valid.map((d) => Number(d.temperaturaMin));
  const minVal = Math.min(...tmins, -2);
  const maxVal = Math.max(...tmins, 6);
  const range = Math.max(maxVal - minVal, 4);
  const w = 480;
  const h = 150;
  const padX = 36;
  const padY = 20;
  const plotW = w - padX * 2;
  const plotH = h - padY * 2;

  const getY = (val: number) => padY + ((maxVal - val) / range) * plotH;
  const getX = (idx: number) =>
    valid.length === 1 ? padX + plotW / 2 : padX + (idx / (valid.length - 1)) * plotW;

  const points = valid.map((d, i) => `${getX(i)},${getY(Number(d.temperaturaMin))}`).join(" ");
  const zeroY = getY(0);

  return (
    <div className="rounded-xl border border-border bg-card p-3 space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-foreground">Evolución de Temperatura Mínima (°C)</span>
        <span className="text-[11px] text-muted-foreground">Fuente: Open-Meteo (7 días)</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-36 overflow-visible">
        {/* Línea de referencia 0 °C */}
        {zeroY >= padY && zeroY <= h - padY && (
          <>
            <line
              x1={padX}
              y1={zeroY}
              x2={w - padX}
              y2={zeroY}
              stroke="#ef4444"
              strokeWidth="1"
              strokeDasharray="4 3"
              opacity={0.6}
            />
            <text x={padX - 6} y={zeroY + 3} textAnchor="end" className="fill-red-500 text-[9px] font-mono">
              0°
            </text>
          </>
        )}
        <polyline
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
        {valid.map((d, i) => {
          const val = Number(d.temperaturaMin);
          const cx = getX(i);
          const cy = getY(val);
          const dateLabel = d.fecha ? d.fecha.slice(5) : `D${i + 1}`;
          return (
            <g key={d.fecha || i}>
              <circle
                cx={cx}
                cy={cy}
                r="4"
                className={val <= 0 ? "fill-red-500 stroke-white" : "fill-blue-600 stroke-white"}
                strokeWidth="1.5"
              />
              <text x={cx} y={cy - 8} textAnchor="middle" className="fill-foreground text-[9.5px] font-mono font-bold">
                {val.toFixed(1)}°
              </text>
              <text x={cx} y={h - 2} textAnchor="middle" className="fill-muted-foreground text-[9px] font-mono">
                {dateLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function RainBarsChart({ days }: { days: WeatherForecastDayDTO[] }) {
  const valid = days.filter((d) => d.precipitacion !== null && d.precipitacion !== undefined);
  if (valid.length === 0) return null;

  const vals = valid.map((d) => Number(d.precipitacion));
  const maxVal = Math.max(...vals, 10);
  const w = 480;
  const h = 150;
  const padX = 32;
  const padY = 20;
  const plotW = w - padX * 2;
  const plotH = h - padY * 2;
  const barW = Math.min(34, (plotW / valid.length) * 0.6);

  return (
    <div className="rounded-xl border border-border bg-card p-3 space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-foreground">Precipitación Diaria Prevista (mm)</span>
        <span className="text-[11px] text-muted-foreground">Fuente: Open-Meteo (7 días)</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-36 overflow-visible">
        <line x1={padX} y1={h - padY} x2={w - padX} y2={h - padY} stroke="currentColor" className="text-border" />
        {valid.map((d, i) => {
          const val = Number(d.precipitacion);
          const barH = Math.max(2, (val / maxVal) * plotH);
          const slotW = plotW / valid.length;
          const x = padX + i * slotW + (slotW - barW) / 2;
          const y = h - padY - barH;
          const dateLabel = d.fecha ? d.fecha.slice(5) : `D${i + 1}`;
          return (
            <g key={d.fecha || i}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx="4"
                className={val >= 15 ? "fill-sky-600" : "fill-sky-400"}
              />
              <text
                x={x + barW / 2}
                y={y - 5}
                textAnchor="middle"
                className="fill-foreground text-[9.5px] font-mono font-bold"
              >
                {val.toFixed(1)}
              </text>
              <text
                x={x + barW / 2}
                y={h - 4}
                textAnchor="middle"
                className="fill-muted-foreground text-[9px] font-mono"
              >
                {dateLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function DroughtComparisonChart({
  evaluation,
}: {
  evaluation: MonitoringEvaluation;
}) {
  const dData = evaluation.droughtData;
  const wDays = evaluation.droughtWindowDays || 30;
  if (!dData) return null;
  const win = dData.windows[String(wDays) as "30" | "60" | "90"];
  const series = win.chartSeries || [];
  if (series.length === 0) return null;

  const maxY = Math.max(
    win.normalClimatologicaMm,
    win.acumuladoObservadoMm,
    ...series.map((s) => Math.max(s.accumObs, s.accumNorm)),
    10
  );
  const w = 480;
  const h = 155;
  const padX = 36;
  const padY = 18;
  const plotW = w - padX * 2;
  const plotH = h - padY * 2;

  const getX = (i: number) => (series.length === 1 ? padX : padX + (i / (series.length - 1)) * plotW);
  const getY = (val: number) => padY + ((maxY - val) / maxY) * plotH;

  const obsPts = series.map((s, i) => `${getX(i)},${getY(s.accumObs)}`).join(" ");
  const normPts = series.map((s, i) => `${getX(i)},${getY(s.accumNorm)}`).join(" ");

  return (
    <div className="rounded-xl border border-border bg-card p-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-foreground">
          Precipitación Acumulada vs Normal Histórica ({wDays}d)
        </span>
        <span className="text-[11px] text-muted-foreground">
          ECMWF ERA5 (1991–2020)
        </span>
      </div>
      <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-sky-500 inline-block" /> Observado ({win.acumuladoObservadoMm} mm)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 border-b border-dashed border-slate-400 inline-block" /> Normal P50 ({win.normalClimatologicaMm} mm)
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-36 overflow-visible">
        <polyline
          fill="none"
          stroke="#94a3b8"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          points={normPts}
        />
        <polyline
          fill="none"
          stroke="#0284c7"
          strokeWidth="2.5"
          points={obsPts}
        />
        <text x={padX} y={h - 2} className="fill-muted-foreground text-[9px] font-mono">
          {series[0]?.date}
        </text>
        <text x={w - padX} y={h - 2} textAnchor="end" className="fill-muted-foreground text-[9px] font-mono">
          {series[series.length - 1]?.date}
        </text>
        <text x={padX - 4} y={padY + 4} textAnchor="end" className="fill-muted-foreground text-[9px] font-mono">
          {Math.round(maxY)}mm
        </text>
      </svg>
    </div>
  );
}

export function LocalityRiskDrawer({
  open,
  onOpenChange,
  localidad,
  evaluation,
  phenomenon,
  onDroughtWindowChange,
}: LocalityRiskDrawerProps) {
  const [showMethodology, setShowMethodology] = useState(false);

  const shouldFetchForecast = open && Boolean(localidad?.id) && phenomenon !== "Sequías";
  const { data: forecastResp } = useWeatherForecast(
    shouldFetchForecast ? localidad?.id : undefined,
    7
  );
  const forecastDays = forecastResp?.data || [];

  if (!localidad || !evaluation) return null;

  const { nivel, isMonitored, apiRisk, droughtData, droughtWindowDays = 30 } = evaluation;
  const recs = buildOfficeRecommendations(evaluation, forecastDays);
  const { estadoTexto } = mapEstadoEvaluacionInstitucional(
    apiRisk?.codigo_resultado || apiRisk?.codigoResultado,
    apiRisk?.genera_alerta ?? apiRisk?.generaAlerta
  );

  const hasContextualPhoto =
    isMonitored && (phenomenon === "Heladas" || phenomenon === "Lluvias");

  const vals = apiRisk?.valores_utilizados || {};
  const rainSum = forecastDays.reduce((acc, d) => acc + (d.precipitacion ?? 0), 0);
  const maxDailyRain = forecastDays.reduce(
    (max, d) => Math.max(max, d.precipitacion ?? 0),
    0
  );
  const frostDaysCount = forecastDays.filter(
    (d) => d.temperaturaMin !== null && d.temperaturaMin !== undefined && d.temperaturaMin <= 0
  ).length;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-2xl p-6 overflow-y-auto space-y-5"
      >
        {/* 1. ENCABEZADO */}
        <SheetHeader className="space-y-2 text-left border-b border-border pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-blue flex items-center gap-1.5">
              <MapPin className="size-3.5" />
              {localidad.oficina || `Oficina ${localidad.nombre}`} · {localidad.departamento}
            </span>
            <RiskBadge nivel={nivel} />
          </div>

          <SheetTitle className="text-xl font-black text-foreground">
            {localidad.nombre} — {phenomenon}
          </SheetTitle>

          <SheetDescription className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              Provincia: <strong className="text-foreground">{localidad.provincia}</strong>
            </span>
            <span>•</span>
            <span>
              Horizonte: <strong className="text-foreground">{evaluation.horizonLabel}</strong>
            </span>
            <span>•</span>
            <span>
              Actualización: <strong className="text-foreground">{evaluation.updatedAtLabel}</strong>
            </span>
          </SheetDescription>
        </SheetHeader>

        {/* Selector de ventana 30/60/90 cuando el fenómeno es Sequías y existe data */}
        {phenomenon === "Sequías" && droughtData && onDroughtWindowChange && (
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2">
            <span className="text-xs font-semibold text-foreground">Ventana retrospectiva:</span>
            <div className="flex gap-1.5">
              {([30, 60, 90] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => onDroughtWindowChange(w)}
                  className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer transition-colors ${
                    droughtWindowDays === w
                      ? "bg-navy text-white"
                      : "bg-background border border-border text-foreground hover:bg-secondary"
                  }`}
                >
                  {w} días
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 2. RESUMEN DE SITUACIÓN + 5. IMAGEN CONTEXTUAL (Secundaria y solo si corresponde al fenómeno) */}
        <div
          className={`grid gap-4 items-stretch ${
            hasContextualPhoto ? "grid-cols-1 sm:grid-cols-12" : "grid-cols-1"
          }`}
        >
          <div
            className={`${
              hasContextualPhoto ? "sm:col-span-7" : ""
            } rounded-xl border border-border bg-secondary/25 p-4 flex flex-col justify-center space-y-1.5`}
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Resumen de situación
            </span>
            <p className="text-sm text-foreground leading-relaxed font-medium">
              {recs.resumenSituacion}
            </p>
          </div>

          {hasContextualPhoto && (
            <div className="sm:col-span-5 h-36 sm:h-auto min-h-[135px]">
              <AtmosferaVisualCard
                fenomeno={phenomenon}
                nivel={nivel}
                variant="photo"
                className="w-full h-full rounded-xl"
              />
            </div>
          )}
        </div>

        {/* Estado si no tiene monitoreo o reglas calibradas */}
        {!isMonitored && (
          <div className="rounded-xl border border-border bg-muted/40 p-4 flex items-start gap-3">
            <AlertCircle className="size-5 text-muted-foreground shrink-0 mt-0.5" />
            <div className="text-xs text-muted-foreground space-y-1">
              <p className="font-bold text-foreground">{evaluation.statusLabel}</p>
              <p>
                Esta oficina está registrada en el catálogo territorial, pero no cuenta con umbrales
                calibrados o serie operativa para <strong>{phenomenon}</strong>. No se asigna un nivel
                de riesgo ficticio ni se heredan resultados de otros fenómenos.
              </p>
            </div>
          </div>
        )}

        {/* 3. INDICADORES METEOROLÓGICOS ESPECÍFICOS */}
        {isMonitored && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Indicadores meteorológicos ({phenomenon})
            </h3>

            {phenomenon === "Heladas" && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="rounded-lg border border-border bg-card p-3">
                  <span className="text-[11px] text-muted-foreground block">Temp. mínima prevista</span>
                  <strong className="text-base font-mono font-bold text-foreground">
                    {evaluation.metrics[0].value}
                  </strong>
                </div>
                <div className="rounded-lg border border-border bg-card p-3">
                  <span className="text-[11px] text-muted-foreground block">Fecha de ocurrencia</span>
                  <strong className="text-base font-mono font-bold text-foreground">
                    {evaluation.metrics[1].value}
                  </strong>
                </div>
                {forecastDays.length > 0 && (
                  <div className="rounded-lg border border-border bg-card p-3">
                    <span className="text-[11px] text-muted-foreground block">Días ≤ 0 °C (7d)</span>
                    <strong className="text-base font-mono font-bold text-foreground">
                      {frostDaysCount} {frostDaysCount === 1 ? "día" : "días"}
                    </strong>
                  </div>
                )}
              </div>
            )}

            {phenomenon === "Lluvias" && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="rounded-lg border border-border bg-card p-3">
                  <span className="text-[11px] text-muted-foreground block">Acumulado previsto (7d)</span>
                  <strong className="text-base font-mono font-bold text-foreground">
                    {vals["precipitacion_acumulada"] !== undefined
                      ? `${Number(vals["precipitacion_acumulada"]).toFixed(1)} mm`
                      : `${rainSum.toFixed(1)} mm`}
                  </strong>
                </div>
                <div className="rounded-lg border border-border bg-card p-3">
                  <span className="text-[11px] text-muted-foreground block">Fecha pico</span>
                  <strong className="text-base font-mono font-bold text-foreground">
                    {evaluation.metrics[1].value}
                  </strong>
                </div>
                {forecastDays.length > 0 && (
                  <div className="rounded-lg border border-border bg-card p-3">
                    <span className="text-[11px] text-muted-foreground block">Máximo diario</span>
                    <strong className="text-base font-mono font-bold text-foreground">
                      {maxDailyRain.toFixed(1)} mm/día
                    </strong>
                  </div>
                )}
              </div>
            )}

            {phenomenon === "Sequías" && droughtData && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {([30, 60, 90] as const).map((w) => {
                  const win = droughtData.windows[String(w) as "30" | "60" | "90"];
                  return (
                    <div
                      key={w}
                      className={`rounded-lg border p-3 ${
                        w === droughtWindowDays
                          ? "border-brand-blue bg-brand-blue/5"
                          : "border-border bg-card"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>Acumulado {w}d</span>
                        <span className="font-mono font-bold text-foreground">
                          {win.anomaliaPorcentual >= 0 ? "+" : ""}
                          {win.anomaliaPorcentual}%
                        </span>
                      </div>
                      <strong className="text-base font-mono font-bold text-foreground block mt-0.5">
                        {win.acumuladoObservadoMm} mm
                      </strong>
                      <span className="text-[10.5px] text-muted-foreground">
                        Normal: {win.normalClimatologicaMm} mm
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 4. VISUALIZACIÓN GRÁFICA */}
        {isMonitored && (
          <div className="space-y-2">
            {phenomenon === "Heladas" && <FrostTrendChart days={forecastDays} />}
            {phenomenon === "Lluvias" && <RainBarsChart days={forecastDays} />}
            {phenomenon === "Sequías" && <DroughtComparisonChart evaluation={evaluation} />}
          </div>
        )}

        {/* 6. RECOMENDACIÓN AL ASESOR: QUÉ DECIRLE AL CLIENTE (3 recomendaciones clave) */}
        <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <Sprout className="size-4 text-emerald-600 shrink-0" />
              <span>Recomendación al asesor: qué decirle al cliente</span>
            </h3>
            <span className="text-[10.5px] text-muted-foreground font-medium">3 acciones clave</span>
          </div>

          <ul className="space-y-2 text-xs text-foreground leading-relaxed pt-0.5">
            {recs.paraCliente.slice(0, 3).map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 rounded-lg bg-muted/30 px-3 py-2 border border-border/50">
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-600/15 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                  {i + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Call to Action al módulo especializado correspondiente al fenómeno */}
        <div className="rounded-xl border border-brand-blue/30 bg-brand-blue/5 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-foreground block">
              ¿Necesitas más consejos y detalle histórico?
            </span>
            <p className="text-[11px] text-muted-foreground leading-snug">
              En el módulo de {phenomenon} verás más recomendaciones, análisis completo y series históricas para {localidad.nombre}.
            </p>
          </div>
          <Link
            to={
              phenomenon === "Heladas"
                ? "/heladas"
                : phenomenon === "Lluvias"
                ? "/lluvias"
                : "/sequias"
            }
            search={
              {
                localidad: localidad.id,
                ...(phenomenon === "Sequías" ? { ventana: String(droughtWindowDays) } : {}),
              } as any
            }
            onClick={() => onOpenChange(false)}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-navy hover:bg-navy-deep text-white px-3.5 py-2 text-xs font-bold transition-colors shadow-2xs"
          >
            <span>Ir al módulo de {phenomenon}</span>
            <ExternalLink className="size-3.5" />
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}

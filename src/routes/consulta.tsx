import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useLocations, useWeatherForecast, useClimateRisks, useAgroImpact } from "@/hooks/use-api";
import { RiskBadge, RiskStatusBadge } from "@/components/ui-kit";
import { mapEstadoEvaluacionInstitucional } from "@/lib/risk-utils";
import {
  Search,
  MapPin,
  Calendar,
  Sprout,
  Thermometer,
  CloudRain,
  ShieldAlert,
  Info,
  CheckCircle2,
  FileText,
  Clock,
  Loader2,
} from "lucide-react";

export const Route = createFileRoute("/consulta")({
  component: ConsultaAgroclimaticaComponent,
});

const CULTIVOS_DISPONIBLES = [
  { id: "papa", nombre: "Papa" },
  { id: "quinua", nombre: "Quinua" },
  { id: "haba", nombre: "Haba" },
  { id: "cebada", nombre: "Cebada" },
  { id: "avena_forrajera", nombre: "Avena forrajera" },
  { id: "alfalfa", nombre: "Alfalfa" },
  { id: "maiz_amilaceo", nombre: "Maíz amiláceo" },
  { id: "cafe", nombre: "Café" },
  { id: "cacao", nombre: "Cacao" },
  { id: "arroz", nombre: "Arroz" },
  { id: "platano", nombre: "Plátano" },
  { id: "canihua", nombre: "Cañihua" },
];

function ConsultaAgroclimaticaComponent() {
  const { data: locations = [], isLoading: loadingLocations } = useLocations();
  const [localidadId, setLocalidadId] = useState<string>("ayaviri");
  const [cropId, setCropId] = useState<string>("papa");
  const [periodo, setPeriodo] = useState<string>("Semanal (7 días)");

  const localidad = locations.find((l) => l.id === localidadId) || locations[0];
  const cultivo = CULTIVOS_DISPONIBLES.find((c) => c.id === cropId) || CULTIVOS_DISPONIBLES[0];

  // Consultas a los servicios backend reales
  const { data: forecast, isLoading: loadingForecast } = useWeatherForecast(localidad?.id, 7);
  const { data: risks = [], isLoading: loadingRisks } = useClimateRisks(localidad?.id);
  const { data: agroImpact, isLoading: loadingAgroImpact } = useAgroImpact({
    locationId: localidad?.id,
    crop: cultivo.id,
    fenomeno: "Heladas",
  });

  const primaryRisk = risks[0];
  const hoyClima = forecast?.data?.[0];

  const { estadoTexto, situacionTexto } = mapEstadoEvaluacionInstitucional(
    primaryRisk?.codigoResultado,
    primaryRisk?.generaAlerta
  );

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-500 pb-12">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-blue uppercase tracking-wider mb-1">
            <Search className="size-4" /> Centro de Consulta Analítica
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            CONSULTA AGROCLIMÁTICA TERRITORIAL
          </h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
            Herramienta estructurada de consulta analítica por localidad oficial, cultivo y periodo. Consolida meteorología continua de Open-Meteo, riesgo determinístico y matriz de impacto agronómico.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
          <FileText className="size-4 text-brand-blue" />
          <span>Consulta analítica institucional</span>
        </div>
      </div>

      {/* Formulario Estructurado de Consulta */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
        <div className="border-b border-border/60 pb-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Parámetros de la Consulta Territorial
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Selecciona la localidad piloto oficial de Caja Los Andes, el cultivo a evaluar y el horizonte temporal.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {/* Localidad */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <MapPin className="size-3.5 text-brand-blue" /> Localidad Oficial:
            </label>
            <select
              value={localidad?.id ?? localidadId}
              onChange={(e) => setLocalidadId(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-bold text-foreground outline-none focus:ring-1 focus:ring-brand-blue"
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.nombre} — {loc.departamento} ({loc.provincia})
                </option>
              ))}
            </select>
          </div>

          {/* Cultivo */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Sprout className="size-3.5 text-emerald-600" /> Cultivo o Rubro Agropecuario:
            </label>
            <select
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-bold text-foreground outline-none focus:ring-1 focus:ring-brand-blue"
            >
              {CULTIVOS_DISPONIBLES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* Periodo */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Clock className="size-3.5 text-amber-600" /> Periodo de Consulta:
            </label>
            <select
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-bold text-foreground outline-none focus:ring-1 focus:ring-brand-blue"
            >
              <option value="Semanal (7 días)">Horizonte Semanal (7 días)</option>
              <option value="Actual (3 días)">Corto Plazo (3 días)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Resultados de la Consulta Estructurada */}
      {localidad && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-border/80 pb-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <span>Informe de Inteligencia Agroclimática:</span>
              <span className="text-brand-blue font-bold">
                {localidad.nombre} ({localidad.departamento}) · {cultivo.nombre} · {periodo}
              </span>
            </h2>
            <span className="text-xs text-muted-foreground">
              {localidad.oficina ?? "Oficina Territorial"}
            </span>
          </div>

          {/* Panel Consolidado en 6 Secciones Estructuradas */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* 1. CONDICIONES METEOROLÓGICAS */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1.5">
                  <Thermometer className="size-3.5 text-blue-500" />
                  1. Condiciones Meteorológicas
                </span>
                <span className="text-[10px] text-muted-foreground">Open-Meteo</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">Temperatura mínima:</span>
                  <span className="font-mono font-bold text-blue-600">
                    {hoyClima?.temperatura_min !== null && hoyClima?.temperatura_min !== undefined
                      ? `${hoyClima.temperatura_min.toFixed(1)} °C`
                      : "N/D"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">Temperatura máxima:</span>
                  <span className="font-mono font-bold text-amber-600">
                    {hoyClima?.temperatura_max !== null && hoyClima?.temperatura_max !== undefined
                      ? `${hoyClima.temperatura_max.toFixed(1)} °C`
                      : "N/D"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">Precipitación estimada:</span>
                  <span className="font-mono font-bold text-sky-600">
                    {hoyClima?.precipitacion !== null && hoyClima?.precipitacion !== undefined
                      ? `${hoyClima.precipitacion.toFixed(1)} mm`
                      : "0.0 mm"}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Racha de viento:</span>
                  <span className="font-mono">
                    {hoyClima?.viento !== null && hoyClima?.viento !== undefined
                      ? `${hoyClima.viento.toFixed(1)} km/h`
                      : "N/D"}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. PRONÓSTICO TEMPORAL */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-brand-blue" />
                  2. Pronóstico Temporal
                </span>
                <span className="text-[10px] text-muted-foreground">{periodo}</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Seguimiento meteorológico continuo a 7 días en {localidad.nombre}. Monitoreo horario y diario de variables críticas sin proyecciones inventadas.
              </p>
              <div className="rounded-lg bg-secondary/50 p-2.5 text-[11px] text-foreground font-mono">
                Días de pronóstico disponibles: {forecast?.data?.length ?? 0} días
              </div>
            </div>

            {/* 3. EVALUACIÓN DE RIESGO CLIMÁTICO */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1.5">
                  <ShieldAlert className="size-3.5 text-amber-600" />
                  3. Riesgo Determinístico
                </span>
                <RiskBadge nivel={primaryRisk?.nivelRiesgo ?? "Sin datos"} />
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Fenómeno evaluado:</span>
                  <span className="font-semibold">{primaryRisk?.fenomeno ?? "Heladas"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Score continuo:</span>
                  <span className="font-mono font-bold">
                    {primaryRisk?.score !== null && primaryRisk?.score !== undefined
                      ? `${primaryRisk.score.toFixed(2)} / 5.00`
                      : "N/D"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Estado metodológico:</span>
                  <span className="font-medium text-foreground">{estadoTexto}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Situación:</span>
                  <RiskStatusBadge estado={situacionTexto} />
                </div>
              </div>
            </div>

            {/* 4. FENOLOGÍA DEL CULTIVO */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1.5">
                  <Sprout className="size-3.5 text-emerald-600" />
                  4. Fenología en la Zona
                </span>
                <span className="text-[10px] text-emerald-600 font-semibold">Matriz Oficial</span>
              </div>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">
                    Fase Fenológica Crítica:
                  </span>
                  <p className="font-semibold text-foreground">
                    {agroImpact?.agronomia?.faseFenologica ?? "Fase de desarrollo general"}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">
                    Sensibilidad Fisiológica:
                  </span>
                  <span className="font-bold text-foreground">
                    {agroImpact?.agronomia?.sensibilidad ?? "No determinada"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">
                    Estado de Validación:
                  </span>
                  <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-foreground">
                    {agroImpact?.agronomia?.estadoValidacion ?? "Preliminar"}
                  </span>
                </div>
              </div>
            </div>

            {/* 5. IMPACTO BIOFÍSICO EN LA ACTIVIDAD */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1.5">
                  <Info className="size-3.5 text-brand-blue" />
                  5. Impacto Biofísico Previsto
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {agroImpact?.agronomia?.impactoPotencial ??
                  "Actualmente no existe una recomendación técnica validada para esta combinación de localidad, cultivo y condición climática."}
              </p>
              {agroImpact?.agronomia?.consecuenciaProductiva && (
                <div className="rounded-lg bg-secondary/40 p-2 text-[11px] text-muted-foreground">
                  <strong>Consecuencia:</strong> {agroImpact.agronomia.consecuenciaProductiva}
                </div>
              )}
            </div>

            {/* 6. RECOMENDACIÓN TÉCNICA INSTITUCIONAL */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-emerald-600" />
                  6. Consideración Técnica
                </span>
              </div>
              <p className="text-xs text-foreground leading-relaxed bg-slate-50 dark:bg-slate-900/60 p-3 rounded-lg border border-border">
                {agroImpact?.agronomia?.recomendacion ??
                  "Actualmente no existe una recomendación técnica validada para esta combinación de localidad, cultivo, fase y condición climática."}
              </p>
              <span className="text-[10px] text-muted-foreground block truncate">
                Fuente: {agroImpact?.agronomia?.fuente ?? "Matriz agronómica Supabase"}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

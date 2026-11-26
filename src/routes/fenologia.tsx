import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useLocations, usePhenology, useAgroImpact } from "@/hooks/use-api";
import { Sprout, BookOpen, Layers, Info, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { RiskBadge } from "@/components/ui-kit";
import { mapEstadoEvaluacionInstitucional } from "@/lib/risk-utils";

export const Route = createFileRoute("/fenologia")({
  component: FenologiaImpactoComponent,
});

// Cultivos oficiales catalogados en Supabase Cloud para las localidades piloto
const CULTIVOS_OFICIALES = [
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
  { id: "arveja", nombre: "Arveja" },
  { id: "pastos_naturales", nombre: "Pastos naturales" },
  { id: "yuca", nombre: "Yuca" },
  { id: "palto", nombre: "Palto" },
  { id: "citricos", nombre: "Cítricos" },
];

function FenologiaImpactoComponent() {
  const { data: locations = [], isLoading: loadingLocations } = useLocations();
  const [localidadId, setLocalidadId] = useState<string>("ayaviri");
  const [cropId, setCropId] = useState<string>("papa");
  const [fenomenoSeleccionado, setFenomenoSeleccionado] = useState<string>("Todos");

  const localidad = locations.find((l) => l.id === localidadId) || locations[0];
  const cultivo = CULTIVOS_OFICIALES.find((c) => c.id === cropId) || CULTIVOS_OFICIALES[0];

  // Consulta de matriz fenológica a Supabase vía API /api/v1/phenology
  const {
    data: phenologyRes,
    isLoading: loadingPhenology,
    isError: errorPhenology,
  } = usePhenology({
    locationId: localidad?.id,
    crop: cultivo.id,
  });

  // Consulta de impacto agroclimático integrado vía API /api/v1/agro-impact
  const {
    data: agroImpact,
    isLoading: loadingAgroImpact,
  } = useAgroImpact({
    locationId: localidad?.id,
    crop: cultivo.id,
    fenomeno: fenomenoSeleccionado === "Lluvias" ? "Lluvias" : "Heladas",
  });

  const rawRecords = phenologyRes?.data || [];
  const records =
    fenomenoSeleccionado === "Todos"
      ? rawRecords
      : rawRecords.filter((r) => r.fenomeno?.toLowerCase() === fenomenoSeleccionado.toLowerCase());

  // Fases detectadas en los registros reales
  const fasesDetectadas = Array.from(new Set(rawRecords.map((r) => r.faseFenologica).filter(Boolean)));

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-500 pb-12">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-blue uppercase tracking-wider mb-1">
            <Sprout className="size-4" /> Inteligencia Agroclimática Territorial
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            FENOLOGÍA E IMPACTO EN CULTIVOS
          </h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
            Evaluación de vulnerabilidad biofísica que conecta condiciones meteorológicas con el ciclo de vida del cultivo y su impacto agronómico en las 11 localidades piloto oficiales.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
          <BookOpen className="size-4 text-emerald-600" />
          <span>Matriz de Impacto Agronómico (Supabase Cloud)</span>
        </div>
      </div>

      {/* Flujo de Entrada Visual (Cuádrupla Territorial) */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Layers className="size-3.5 text-brand-blue" />
          Flujo de Consulta Territorial Fenológica
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* 1. Localidad Oficial */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1">
              <span className="flex size-4 items-center justify-center rounded-full bg-navy text-[10px] text-white">1</span>
              Localidad Oficial:
            </label>
            <select
              value={localidad?.id ?? localidadId}
              onChange={(e) => setLocalidadId(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground outline-none focus:ring-1 focus:ring-brand-blue"
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.nombre} — {loc.departamento} ({loc.provincia})
                </option>
              ))}
            </select>
            <p className="text-[10px] text-muted-foreground">
              Altitud:{" "}
              <span className="font-semibold text-foreground">
                {localidad?.altitud !== null && localidad?.altitud !== undefined
                  ? `${localidad.altitud} msnm`
                  : "Altitud no validada"}
              </span>
            </p>
          </div>

          {/* 2. Cultivo Oficial */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1">
              <span className="flex size-4 items-center justify-center rounded-full bg-navy text-[10px] text-white">2</span>
              Cultivo Catalogado:
            </label>
            <select
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground outline-none focus:ring-1 focus:ring-brand-blue"
            >
              {CULTIVOS_OFICIALES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-muted-foreground">
              Catálogo oficial de cultivos piloto
            </p>
          </div>

          {/* 3. Fenómeno Climático */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1">
              <span className="flex size-4 items-center justify-center rounded-full bg-navy text-[10px] text-white">3</span>
              Fenómeno Climático:
            </label>
            <select
              value={fenomenoSeleccionado}
              onChange={(e) => setFenomenoSeleccionado(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground outline-none focus:ring-1 focus:ring-brand-blue"
            >
              <option value="Todos">Todos los fenómenos</option>
              <option value="Heladas">Heladas</option>
              <option value="Lluvias">Lluvias</option>
            </select>
            <p className="text-[10px] text-muted-foreground">
              Filtro de impacto agroclimático
            </p>
          </div>
        </div>
      </div>

      {loadingPhenology && (
        <div className="flex items-center justify-center py-12 gap-3 text-muted-foreground text-xs">
          <Loader2 className="size-5 animate-spin text-brand-blue" />
          <span>Consultando matriz fenológica de Supabase...</span>
        </div>
      )}

      {/* Panel de Diagnóstico Agroclimático Integrado */}
      {!loadingPhenology && agroImpact && (
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-blue">
                Evaluación Agroclimática en Tiempo Real
              </span>
              <h3 className="text-base font-bold text-foreground">
                {cultivo.nombre} en {localidad?.nombre} ante {agroImpact.riesgo.fenomeno}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Riesgo Climático:</span>
              <RiskBadge nivel={agroImpact.riesgo.nivel ?? "Sin datos"} />
              <span className="text-xs font-mono font-bold text-foreground">
                Score: {agroImpact.riesgo.score !== null ? agroImpact.riesgo.score.toFixed(2) : "N/D"}
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-lg bg-secondary/50 p-3">
              <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-1">
                Fase Crítica Prevista:
              </span>
              <span className="font-semibold text-foreground">
                {agroImpact.agronomia.faseFenologica ?? "Fase general"}
              </span>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-1">
                Sensibilidad Fisiológica:
              </span>
              <span className="font-semibold text-foreground">
                {agroImpact.agronomia.sensibilidad ?? "No determinada"}
              </span>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-1">
                Estado de Validación:
              </span>
              <span className="font-semibold text-foreground">
                {agroImpact.agronomia.estadoValidacion}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-secondary/20 p-3.5 space-y-1.5 text-xs">
            <span className="text-[11px] font-bold text-foreground block">
              Impacto Potencial:
            </span>
            <p className="text-muted-foreground leading-relaxed">
              {agroImpact.agronomia.impactoPotencial ?? "Sin impacto registrado para esta combinación."}
            </p>
            {agroImpact.agronomia.consecuenciaProductiva && (
              <p className="text-muted-foreground leading-relaxed">
                <strong>Consecuencia productiva:</strong> {agroImpact.agronomia.consecuenciaProductiva}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Lista de Registros Fenológicos Reales */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
            <BookOpen className="size-4 text-brand-blue" />
            Matriz de Fases y Vulnerabilidades ({records.length} registros)
          </h2>
          <span className="text-xs text-muted-foreground">
            Localidad: {localidad?.nombre} · Cultivo: {cultivo.nombre}
          </span>
        </div>

        {records.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center space-y-2">
            <Info className="size-8 text-muted-foreground mx-auto" />
            <p className="text-xs text-muted-foreground font-medium max-w-md mx-auto">
              Actualmente no existe una recomendación técnica validada para esta combinación de localidad, cultivo y condición climática.
            </p>
            <span className="inline-block rounded bg-secondary px-2.5 py-0.5 text-[10px] text-muted-foreground">
              Estado: NO_DATA
            </span>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {records.map((r, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-card p-4 space-y-3 shadow-xs hover:border-brand-blue/40 transition-colors flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                    <div>
                      <span className="font-bold text-sm text-foreground">{r.faseFenologica}</span>
                      <span className="text-[10px] text-muted-foreground ml-2">
                        Período: {r.periodo ?? "No especificado"}
                      </span>
                    </div>
                    <span className="rounded bg-secondary px-2 py-0.5 text-[10px] font-semibold text-foreground">
                      {r.estadoValidacion}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <div>
                      Fenómeno: <strong className="text-foreground">{r.fenomeno}</strong>
                    </div>
                    <div>
                      Sensibilidad: <strong className="text-foreground">{r.sensibilidad ?? "N/D"}</strong>
                    </div>
                    {r.nivelImpacto !== null && r.nivelImpacto !== undefined && (
                      <div>
                        Nivel impacto: <strong className="text-foreground">{r.nivelImpacto}/5</strong>
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-muted-foreground bg-secondary/30 p-2.5 rounded-lg border border-border/60">
                    <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-0.5">
                      Impacto Agronómico:
                    </span>
                    {r.impacto}
                  </div>

                  {r.consecuenciaProductiva && (
                    <p className="text-[11px] text-muted-foreground leading-snug">
                      <strong>Consecuencia:</strong> {r.consecuenciaProductiva}
                    </p>
                  )}

                  <div className="text-xs text-foreground bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-lg border border-border">
                    <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400 block mb-0.5">
                      Recomendación Técnica:
                    </span>
                    {r.recomendacion}
                  </div>
                </div>

                <div className="border-t border-border/60 pt-2 text-[10px] text-muted-foreground truncate">
                  Fuente: {r.fuente ?? "Matriz institucional"}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

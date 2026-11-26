import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useLocations, useAllLocationsRisks } from "@/hooks/use-api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RiskBadge, RiskStatusBadge } from "@/components/ui-kit";
import { mapEstadoEvaluacionInstitucional } from "@/lib/risk-utils";
import type { LocationDTO, ClimateRiskDTO } from "@/lib/api/types";
import {
  AlertTriangle,
  BellRing,
  Filter,
  ShieldAlert,
  Info,
  Thermometer,
  CloudRain,
  Droplets,
  Wind,
  Loader2,
  CheckCircle2,
  Eye,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/riesgos")({
  component: RiesgosAlertasComponent,
});

function RiesgosAlertasComponent() {
  const { data: locations = [], isLoading: loadingLocations } = useLocations();
  const { data: allRisks = {}, isLoading: loadingRisks } = useAllLocationsRisks(locations);

  const [filtroNivel, setFiltroNivel] = useState<string>("Todos");
  const [pestanaActiva, setPestanaActiva] = useState<"riesgos" | "alertas">("riesgos");
  const [detalleModal, setDetalleModal] = useState<{
    localidad: LocationDTO;
    risk: ClimateRiskDTO;
  } | null>(null);

  const getIconFenomeno = (fenomeno: string) => {
    switch (fenomeno) {
      case "Heladas":
        return <Thermometer className="size-4 text-blue-500" />;
      case "Lluvias":
      case "Lluvias intensas":
        return <CloudRain className="size-4 text-brand-blue" />;
      case "Déficit hídrico":
        return <Droplets className="size-4 text-amber-500" />;
      case "Vientos fuertes":
        return <Wind className="size-4 text-cyan-600" />;
      default:
        return <AlertTriangle className="size-4 text-muted-foreground" />;
    }
  };

  // Desplegar todas las evaluaciones de riesgo de las localidades oficiales
  const filasRiesgo: Array<{ loc: LocationDTO; risk: ClimateRiskDTO }> = [];
  for (const loc of locations) {
    const list = allRisks[loc.id] || [];
    if (list.length === 0) {
      // Si la localidad aún no tiene respuesta de riesgo
      filasRiesgo.push({
        loc,
        risk: {
          location_id: loc.id,
          localidad: loc.nombre,
          fenomeno: loc.fenomeno_principal || "Heladas",
          score: null,
          nivelRiesgo: null,
          generaAlerta: false,
          codigoResultado: "NO_DATA",
          reglaAplicada: null,
          versionRegla: null,
          variablesUtilizadas: [],
          mensaje: "Consultando datos de riesgo...",
          timestamp: new Date().toISOString(),
        },
      });
    } else {
      for (const r of list) {
        filasRiesgo.push({ loc, risk: r });
      }
    }
  }

  const filasFiltradas =
    filtroNivel === "Todos"
      ? filasRiesgo
      : filasRiesgo.filter((f) => {
          const nivel = f.risk.nivelRiesgo || "Sin datos";
          return nivel === filtroNivel;
        });

  // Alertas oficiales emitidas (estrictamente según backend oficial)
  const alertasOficiales = filasRiesgo.filter((f) => f.risk.generaAlerta === true);

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-blue uppercase tracking-wider mb-1">
            <AlertTriangle className="size-4 text-brand-blue" />
            Monitoreo Territorial de Riesgos y Alertas
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            RIESGOS Y ALERTAS
          </h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
            Monitoreo territorial del nivel de riesgo agroclimático calculado por el motor determinístico institucional y seguimiento de alertas para la toma de decisiones operativas.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
          <ShieldAlert className="size-4 text-amber-600" />
          <span>Escala institucional de 5 niveles</span>
        </div>
      </div>

      {/* Selector de Pestañas: Tabla General vs Alertas Activas */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex rounded-lg border border-border bg-secondary/50 p-1">
          <button
            onClick={() => setPestanaActiva("riesgos")}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              pestanaActiva === "riesgos"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <AlertTriangle className="size-3.5" />
            Evaluación Territorial ({locations.length} Localidades)
          </button>
          <button
            onClick={() => setPestanaActiva("alertas")}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              pestanaActiva === "alertas"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <BellRing className={`size-3.5 ${alertasOficiales.length > 0 ? "text-risk-high" : "text-muted-foreground"}`} />
            Alertas Oficiales ({alertasOficiales.length})
          </button>
        </div>

        {/* Filtro de nivel en pestaña riesgos */}
        {pestanaActiva === "riesgos" && (
          <div className="flex items-center gap-2">
            <Filter className="size-3.5 text-muted-foreground" />
            <select
              value={filtroNivel}
              onChange={(e) => setFiltroNivel(e.target.value)}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-foreground outline-none focus:ring-1 focus:ring-brand-blue"
            >
              <option value="Todos">Todos los niveles (5)</option>
              <option value="Muy alto">Muy alto (4.50 – 5.00)</option>
              <option value="Alto">Alto (4.00 – 4.49)</option>
              <option value="Moderado">Moderado (3.00 – 3.99)</option>
              <option value="Bajo">Bajo (2.00 – 2.99)</option>
              <option value="Muy bajo">Muy bajo (1.00 – 1.99)</option>
              <option value="Sin datos">Sin datos / No calibrado</option>
            </select>
          </div>
        )}
      </div>

      {loadingRisks && (
        <div className="flex items-center justify-center py-12 gap-3 text-muted-foreground text-xs">
          <Loader2 className="size-5 animate-spin text-brand-blue" />
          <span>Consultando evaluaciones determinísticas de riesgo...</span>
        </div>
      )}

      {/* PESTAÑA 1: EVALUACIÓN TERRITORIAL (TABLA RECOMENDADA) */}
      {!loadingRisks && pestanaActiva === "riesgos" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead className="w-[260px]">Localidad</TableHead>
                  <TableHead>Fenómeno</TableHead>
                  <TableHead>Score Continuo</TableHead>
                  <TableHead>Nivel de Riesgo</TableHead>
                  <TableHead>Estado Metodológico</TableHead>
                  <TableHead>Situación</TableHead>
                  <TableHead className="text-right">Detalle</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filasFiltradas.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-xs text-muted-foreground">
                      No se encontraron registros de riesgo para el filtro seleccionado.
                    </TableCell>
                  </TableRow>
                ) : (
                  filasFiltradas.map(({ loc, risk }, idx) => {
                    const { estadoTexto, situacionTexto, esAlertaActiva } = mapEstadoEvaluacionInstitucional(
                      risk.codigoResultado,
                      risk.generaAlerta
                    );
                    return (
                      <TableRow key={`${loc.id}-${risk.fenomeno}-${idx}`} className="hover:bg-muted/30 text-xs">
                        <TableCell>
                          <div className="font-semibold text-foreground">{loc.nombre}</div>
                          <div className="text-[11px] text-muted-foreground">
                            {loc.departamento} {loc.provincia ? `· ${loc.provincia}` : ""}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            {getIconFenomeno(risk.fenomeno)}
                            <span className="font-medium text-foreground">{risk.fenomeno}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono">
                          {risk.score !== null ? (
                            <span className="font-bold text-foreground">{risk.score.toFixed(2)}</span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <RiskBadge nivel={risk.nivelRiesgo ?? "Sin datos"} />
                        </TableCell>
                        <TableCell>
                          <span className="rounded bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
                            {estadoTexto}
                          </span>
                        </TableCell>
                        <TableCell>
                          <RiskStatusBadge estado={situacionTexto} />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDetalleModal({ localidad: loc, risk })}
                            className="h-7 text-xs text-brand-blue hover:text-brand-blue/80 hover:bg-brand-blue/10"
                          >
                            <Info className="size-3.5 mr-1" /> Ver ficha
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* PESTAÑA 2: ALERTAS OFICIALES */}
      {!loadingRisks && pestanaActiva === "alertas" && (
        <div className="space-y-4">
          {alertasOficiales.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
              <CheckCircle2 className="size-10 text-emerald-600 mx-auto" />
              <h2 className="text-base font-bold text-foreground">
                No existen Alertas Oficiales Emitidas
              </h2>
              <p className="text-xs text-muted-foreground max-w-xl mx-auto leading-relaxed">
                Actualmente, las 11 localidades piloto operan bajo evaluaciones de riesgo preliminares (fase de calibración técnica). Según la gobernanza institucional, una alerta oficial solo se emite cuando la regla alcanza estado <strong className="text-foreground">Oficial</strong> y el score determinístico corresponde a <strong className="text-foreground">Alto</strong> o <strong className="text-foreground">Muy alto</strong>.
              </p>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground font-medium">
                alertas_climaticas en Supabase: 0 activas
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
              <Table>
                <TableHeader className="bg-secondary/50">
                  <TableRow>
                    <TableHead>Localidad</TableHead>
                    <TableHead>Fenómeno</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Nivel</TableHead>
                    <TableHead>Regla Oficial</TableHead>
                    <TableHead>Situación</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {alertasOficiales.map(({ loc, risk }, i) => (
                    <TableRow key={i} className="hover:bg-muted/30 text-xs">
                      <TableCell className="font-semibold text-foreground">{loc.nombre}</TableCell>
                      <TableCell>{risk.fenomeno}</TableCell>
                      <TableCell className="font-mono font-bold">{risk.score?.toFixed(2)}</TableCell>
                      <TableCell>
                        <RiskBadge nivel={risk.nivelRiesgo ?? "Alto"} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">{risk.reglaAplicada} v{risk.versionRegla}</TableCell>
                      <TableCell>
                        <RiskStatusBadge estado="Alerta activa" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      )}

      {/* Modal Ficha Técnica de Riesgo Determinístico */}
      {detalleModal && (
        <Dialog open={Boolean(detalleModal)} onOpenChange={() => setDetalleModal(null)}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold flex items-center gap-2">
                {getIconFenomeno(detalleModal.risk.fenomeno)}
                Ficha Técnica de Evaluación: {detalleModal.localidad.nombre}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {detalleModal.localidad.departamento} · Provincia: {detalleModal.localidad.provincia}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2 text-xs">
              {/* Resumen Nivel y Score */}
              <div className="grid grid-cols-2 gap-3 bg-secondary/40 p-3 rounded-lg border border-border">
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                    Nivel de Riesgo Oficial:
                  </span>
                  <div className="mt-1">
                    <RiskBadge nivel={detalleModal.risk.nivelRiesgo ?? "Sin datos"} />
                  </div>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                    Score Continuo (1.00 – 5.00):
                  </span>
                  <div className="mt-1 font-mono text-base font-extrabold text-foreground">
                    {detalleModal.risk.score !== null ? `${detalleModal.risk.score.toFixed(2)} / 5.00` : "No disponible"}
                  </div>
                </div>
              </div>

              {/* Regla y Calibración */}
              <div className="space-y-1.5 border-t border-border/60 pt-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Regla aplicada:</span>
                  <span className="font-semibold text-foreground">
                    {detalleModal.risk.reglaAplicada ?? "Sin regla asignada"} v{detalleModal.risk.versionRegla ?? 1}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Estado de calibración:</span>
                  <span className="font-semibold text-foreground">
                    {mapEstadoEvaluacionInstitucional(detalleModal.risk.codigoResultado).estadoTexto}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Emisión de alerta oficial:</span>
                  <span className="font-semibold text-foreground">
                    {detalleModal.risk.generaAlerta ? "Alerta oficial activa" : "No emitida (Preliminar)"}
                  </span>
                </div>
              </div>

              {/* Variables utilizadas */}
              {detalleModal.risk.variablesUtilizadas && detalleModal.risk.variablesUtilizadas.length > 0 && (
                <div className="space-y-2 border-t border-border/60 pt-3">
                  <span className="font-bold text-foreground block">
                    Variables Meteorológicas Evaluadas:
                  </span>
                  <div className="space-y-1.5">
                    {detalleModal.risk.variablesUtilizadas.map((v, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between bg-card p-2 rounded border border-border/80 text-[11px]"
                      >
                        <div>
                          <span className="font-semibold text-foreground">{v.variableNombre}</span>
                          <span className="text-muted-foreground ml-1.5">
                            (Peso: {(v.peso * 100).toFixed(0)}%)
                          </span>
                        </div>
                        <div className="font-mono text-right">
                          <span className="text-foreground font-bold">
                            {v.valorMedido !== null ? `${v.valorMedido} ${v.unidad}` : "Faltante"}
                          </span>
                          {v.puntaje !== null && (
                            <span className="text-muted-foreground ml-2">
                              [Puntaje: {v.puntaje}/5]
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Mensaje institucional */}
              <div className="border-t border-border/60 pt-3 text-[11px] text-muted-foreground italic">
                {detalleModal.risk.mensaje}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { FUENTES } from "@/lib/climate-data";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Database, RefreshCw, CheckCircle2, ShieldCheck, Clock } from "lucide-react";

export const Route = createFileRoute("/administracion/fuentes")({
  component: AdministracionFuentesComponent,
});

function AdministracionFuentesComponent() {
  const activas = FUENTES.filter((f) => f.estado === "Activo").length;

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-500 pb-12">
      {/* Header */}
      <div>
        <Link
          to="/administracion"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-3 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Volver a Administración
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">FUENTES DE INFORMACIÓN Y TRAZABILIDAD</h1>
            <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
              Catálogo institucional de fuentes meteorológicas, oceánicas y agropecuarias que alimentan el pipeline de ANDES CLIMA con frecuencias independientes y trazabilidad de origen.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
            <RefreshCw className="h-3.5 w-3.5 text-brand-blue" />
            <span>{activas}/{FUENTES.length} fuentes sincronizadas</span>
          </div>
        </div>
      </div>

      {/* Tarjetas resumen */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase">
            <Clock className="h-4 w-4 text-brand-blue" /> Actualización Dinámica
          </div>
          <p className="text-lg font-bold mt-2">Open-Meteo (Caché 60m)</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Consumo automático vía API horaria para 11 localidades piloto.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase">
            <ShieldCheck className="h-4 w-4 text-emerald-600" /> Fuentes Oficiales
          </div>
          <p className="text-lg font-bold mt-2">SENAMHI · ENFEN · CENEPRED</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Avisos de heladas, anomalías TSM Niño 1+2 y escenarios distritales.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase">
            <Database className="h-4 w-4 text-amber-600" /> Sector Agropecuario
          </div>
          <p className="text-lg font-bold mt-2">MIDAGRI · SIEA</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Calendario de siembras, superficie de campaña y fenología de cultivos.
          </p>
        </div>
      </div>

      {/* Tabla de fuentes */}
      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead>Fuente Institucional</TableHead>
              <TableHead>Tipo de Recurso</TableHead>
              <TableHead>Frecuencia y Método</TableHead>
              <TableHead>Última Sincronización</TableHead>
              <TableHead>Registros Ingeridos</TableHead>
              <TableHead>Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {FUENTES.map((fuente) => (
              <TableRow key={fuente.id} className="hover:bg-muted/30">
                <TableCell className="font-semibold text-foreground">
                  <div>{fuente.nombre}</div>
                  <div className="text-[11px] text-muted-foreground font-normal mt-0.5">
                    {fuente.descripcion}
                  </div>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{fuente.tipo}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{fuente.metodo}</TableCell>
                <TableCell className="text-xs font-mono">{fuente.ultimaActualizacion}</TableCell>
                <TableCell className="text-xs font-mono text-muted-foreground">
                  {fuente.registros.toLocaleString()}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={
                      fuente.estado === "Activo"
                        ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-medium"
                        : fuente.estado === "Degradado"
                        ? "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400 font-medium"
                        : "border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-400 font-medium"
                    }
                  >
                    {fuente.estado}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

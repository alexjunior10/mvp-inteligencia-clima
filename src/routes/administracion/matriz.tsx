import { createFileRoute, Link } from "@tanstack/react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Thermometer, Droplets, CloudRain, Wind, Droplet, Filter, SlidersHorizontal, Info, Loader2 } from "lucide-react";
import { useState } from "react";
import { RiskBadge } from "@/components/ui-kit";
import { useRulesMatrix } from "@/hooks/use-api";
import type { RuleMatrixItemDTO } from "@/lib/api/types";

export const Route = createFileRoute("/administracion/matriz")({
  component: AdministracionMatrizComponent,
});

const REGLAS_OFICIALES = [
  {
    id: "r1",
    codigo: "HELADAS_CANDIDATA_V1",
    fenomeno: "Heladas",
    ponderaciones: "Tmin (70%) · Nubosidad (15%) · Viento (15%)",
    descripcion: "Modelo de calibración para Altiplano y Sierra Centro-Sur. Vigila descenso térmico nocturno.",
    fuente: "SENAMHI + Matriz Maestra de Calibración Altiplano",
  },
  {
    id: "r2",
    codigo: "LLUVIAS_CANDIDATA_V1",
    fenomeno: "Lluvias",
    ponderaciones: "Precipitación acumulada (60%) · Horas (20%) · Probabilidad (20%)",
    descripcion: "Modelo de calibración para Cuencas y Selva Alta. Vigila acumulación y saturación de laderas.",
    fuente: "SENAMHI + Matriz Maestra de Calibración de Cuencas",
  },
];

function AdministracionMatrizComponent() {
  const { data: matrixRes, isLoading } = useRulesMatrix();
  const allRows = matrixRes?.data || [];

  const [selectedRow, setSelectedRow] = useState<RuleMatrixItemDTO | null>(null);
  const [filtroFenomeno, setFiltroFenomeno] = useState<string>("Todos");

  const getIcon = (fenomeno: string) => {
    switch (fenomeno) {
      case "Heladas":
        return <Thermometer className="h-4 w-4 text-blue-500" />;
      case "Lluvias":
      case "Lluvias intensas":
        return <CloudRain className="h-4 w-4 text-brand-blue" />;
      case "Déficit hídrico":
        return <Droplets className="h-4 w-4 text-amber-500" />;
      case "Granizo":
        return <Droplet className="h-4 w-4 text-cyan-500" />;
      case "Vientos fuertes":
        return <Wind className="h-4 w-4 text-slate-500" />;
      default:
        return <Thermometer className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getScoreNivel = (puntaje: number) => {
    if (puntaje >= 4.5) return "Muy alto";
    if (puntaje >= 4.0) return "Alto";
    if (puntaje >= 3.0) return "Moderado";
    if (puntaje >= 2.0) return "Bajo";
    return "Muy bajo";
  };

  const filasFiltradas =
    filtroFenomeno === "Todos"
      ? allRows
      : allRows.filter((f) => f.fenomeno.toLowerCase().includes(filtroFenomeno.toLowerCase()));

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-500 pb-12">
      {/* Navegación y Encabezado */}
      <div>
        <Link
          to="/administracion"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-3 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Volver a Administración
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">MATRIZ DE REGLAS CLIMÁTICAS</h1>
            <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
              Definición y catálogo de reglas de decisión institucional que transforman variables meteorológicas continuas en niveles de riesgo para las 11 localidades piloto de Caja Los Andes.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
            <SlidersHorizontal className="h-3.5 w-3.5 text-brand-blue" />
            <span>Escala oficial de 5 niveles</span>
          </div>
        </div>
      </div>

      {/* Reglas de Decisión por Fenómeno */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold tracking-tight uppercase text-muted-foreground">
          Estructura de Reglas Maestras por Fenómeno
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {REGLAS_OFICIALES.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-border bg-card p-5 space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getIcon(r.fenomeno)}
                  <span className="font-bold text-sm text-foreground">{r.fenomeno}</span>
                </div>
                <span className="font-mono text-[10px] rounded bg-secondary px-2 py-0.5 text-muted-foreground">
                  {r.codigo}
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{r.descripcion}</p>
              <div className="rounded bg-secondary/50 p-2.5 text-xs font-mono font-medium text-foreground">
                {r.ponderaciones}
              </div>
              <div className="border-t border-border/60 pt-2 text-[10px] text-muted-foreground">
                Fuente de calibración: {r.fuente}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ponderaciones Multivariable Oficiales */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4 shadow-xs">
        <h2 className="text-sm font-semibold tracking-tight uppercase text-muted-foreground flex items-center gap-2">
          <Info className="size-4 text-brand-blue" />
          Ponderación Multivariable Oficial (Blueprint v1.2)
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Heladas 70/15/15 */}
          <div className="rounded-lg border border-border bg-secondary/40 p-3.5 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-bold text-xs text-foreground flex items-center gap-1.5">
                <Thermometer className="size-4 text-blue-500" />
                Heladas — Ponderación 70 / 15 / 15
              </span>
              <span className="text-[10px] font-mono text-muted-foreground">Puno, Ayacucho</span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Temperatura Mínima (Tmin):</span>
                <span className="font-mono font-bold text-foreground">70%</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Nubosidad Nocturna:</span>
                <span className="font-mono font-bold text-foreground">15%</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Velocidad del Viento:</span>
                <span className="font-mono font-bold text-foreground">15%</span>
              </div>
            </div>
          </div>

          {/* Lluvias 60/20/20 */}
          <div className="rounded-lg border border-border bg-secondary/40 p-3.5 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-bold text-xs text-foreground flex items-center gap-1.5">
                <CloudRain className="size-4 text-brand-blue" />
                Lluvias Intensas — Ponderación 60 / 20 / 20
              </span>
              <span className="text-[10px] font-mono text-muted-foreground">Huánuco, Junín, Huancavelica, Cajamarca</span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Precipitación Acumulada:</span>
                <span className="font-mono font-bold text-foreground">60%</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Horas con Precipitación:</span>
                <span className="font-mono font-bold text-foreground">20%</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Probabilidad de Lluvia:</span>
                <span className="font-mono font-bold text-foreground">20%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de Registros Desplegados */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold tracking-tight uppercase text-muted-foreground">
              Despliegue Territorial por Localidad ({filasFiltradas.length} registros)
            </h2>
            <p className="text-xs text-muted-foreground">
              Registros territoriales calibrados consultados directamente desde Supabase Cloud.
            </p>
          </div>

          {/* Filtros */}
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={filtroFenomeno}
              onChange={(e) => setFiltroFenomeno(e.target.value)}
              className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs text-foreground outline-none focus:ring-1 focus:ring-brand-blue"
            >
              <option value="Todos">Todos los fenómenos</option>
              <option value="Heladas">Heladas</option>
              <option value="Lluvias">Lluvias</option>
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-12 gap-3 text-muted-foreground text-xs">
              <Loader2 className="size-5 animate-spin text-brand-blue" />
              <span>Consultando matriz de reglas...</span>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead>Localidad</TableHead>
                  <TableHead>Fenómeno</TableHead>
                  <TableHead>Variable</TableHead>
                  <TableHead>Operador / Rango</TableHead>
                  <TableHead>Puntaje</TableHead>
                  <TableHead>Nivel</TableHead>
                  <TableHead className="text-right">Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="text-xs">
                {filasFiltradas.slice(0, 50).map((row) => (
                  <TableRow key={row.id} className="hover:bg-muted/30">
                    <TableCell className="font-semibold text-foreground">
                      {row.localidad}
                      <span className="block text-[10px] text-muted-foreground font-normal">
                        {row.departamento}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        {getIcon(row.fenomeno)}
                        <span>{row.fenomeno}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-muted-foreground">{row.variable}</TableCell>
                    <TableCell>
                      <span className="font-mono font-semibold bg-secondary px-2 py-0.5 rounded text-[11px]">
                        {row.etiqueta_rango}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono font-bold">{row.puntaje} / 5</TableCell>
                    <TableCell>
                      <RiskBadge nivel={getScoreNivel(row.puntaje)} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedRow(row)}
                        className="h-7 text-xs text-brand-blue hover:text-brand-blue/80 hover:bg-brand-blue/10"
                      >
                        <Info className="h-3.5 w-3.5 mr-1" /> Detalle
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      {/* Modal Detalle de Fila */}
      {selectedRow && (
        <Dialog open={Boolean(selectedRow)} onOpenChange={() => setSelectedRow(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                {getIcon(selectedRow.fenomeno)}
                Umbral Territorial: {selectedRow.localidad}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {selectedRow.departamento} · Provincia: {selectedRow.provincia}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 text-xs pt-2">
              <div className="grid grid-cols-2 gap-2 bg-secondary/40 p-3 rounded-lg border border-border">
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold block">Fenómeno:</span>
                  <span className="font-semibold text-foreground">{selectedRow.fenomeno}</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold block">Puntaje / Nivel:</span>
                  <span className="font-mono font-bold text-foreground">
                    {selectedRow.puntaje}/5 ({getScoreNivel(selectedRow.puntaje)})
                  </span>
                </div>
              </div>

              <div className="space-y-2 border-t border-border/60 pt-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Variable meteorológica:</span>
                  <span className="font-mono font-semibold text-foreground">{selectedRow.variable}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Operador y rango:</span>
                  <span className="font-mono font-bold text-brand-blue">{selectedRow.etiqueta_rango}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Regla aplicada:</span>
                  <span className="font-mono text-foreground">
                    {selectedRow.codigo_regla} v{selectedRow.version_regla}
                  </span>
                </div>
              </div>

              {selectedRow.interpretacion && (
                <div className="border-t border-border/60 pt-3 text-muted-foreground italic text-[11px]">
                  {selectedRow.interpretacion}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

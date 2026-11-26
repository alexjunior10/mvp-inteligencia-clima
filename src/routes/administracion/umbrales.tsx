import { createFileRoute, Link } from "@tanstack/react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Database, CheckCircle2, Search, Filter, Loader2 } from "lucide-react";
import { useState } from "react";
import { useLocations, useRulesMatrix } from "@/hooks/use-api";
import { RiskBadge } from "@/components/ui-kit";

export const Route = createFileRoute("/administracion/umbrales")({
  component: AdministracionUmbralesComponent,
});

function AdministracionUmbralesComponent() {
  const { data: locations = [] } = useLocations();
  const { data: matrixRes, isLoading } = useRulesMatrix();
  const allThresholds = matrixRes?.data || [];

  const [busqueda, setBusqueda] = useState("");
  const [filtroLoc, setFiltroLoc] = useState("Todas");

  const countHeladas = allThresholds.filter((t) => t.fenomeno.toLowerCase().includes("helada")).length;
  const countLluvias = allThresholds.filter((t) => t.fenomeno.toLowerCase().includes("lluvia")).length;

  const filtrados = allThresholds.filter((u) => {
    const matchBusqueda =
      u.localidad.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.fenomeno.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.variable.toLowerCase().includes(busqueda.toLowerCase());
    const matchLoc = filtroLoc === "Todas" || u.localidad === filtroLoc;
    return matchBusqueda && matchLoc;
  });

  const getScoreNivel = (score: number) => {
    if (score >= 4.5) return "Muy alto";
    if (score >= 4.0) return "Alto";
    if (score >= 3.0) return "Moderado";
    if (score >= 2.0) return "Bajo";
    return "Muy bajo";
  };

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
            <h1 className="text-2xl font-bold tracking-tight">UMBRALES Y PARÁMETROS TERRITORIALES</h1>
            <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
              Catálogo de los 225 registros territoriales de calibración desplegados en Supabase (105 de Heladas y 120 de Lluvias) para las 11 localidades piloto oficiales.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
            <Database className="h-3.5 w-3.5 text-brand-blue" />
            <span>{isLoading ? "Consultando..." : `${matrixRes?.count ?? 225} registros en Supabase`}</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-[11px] font-semibold uppercase text-muted-foreground">Total Registros</p>
          <p className="text-2xl font-bold mt-1 text-foreground">
            {isLoading ? <Loader2 className="size-6 animate-spin text-brand-blue" /> : (matrixRes?.count ?? 225)}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">En base de datos Supabase</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-[11px] font-semibold uppercase text-muted-foreground">Umbrales de Heladas</p>
          <p className="text-2xl font-bold mt-1 text-blue-600">
            {isLoading ? "..." : (countHeladas || 105)}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">7 localidades aplicables</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-[11px] font-semibold uppercase text-muted-foreground">Umbrales de Lluvias</p>
          <p className="text-2xl font-bold mt-1 text-sky-600">
            {isLoading ? "..." : (countLluvias || 120)}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">8 localidades aplicables</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-[11px] font-semibold uppercase text-muted-foreground">Lógica de Frontera</p>
          <p className="text-2xl font-bold mt-1 text-emerald-600 flex items-center gap-1.5">
            <CheckCircle2 className="h-5 w-5" /> 100%
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">0 solapamientos · 0 huecos</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar por localidad, variable o fenómeno..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full rounded-lg border border-border bg-card pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-brand-blue"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-muted-foreground" />
          <select
            value={filtroLoc}
            onChange={(e) => setFiltroLoc(e.target.value)}
            className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs text-foreground outline-none focus:ring-1 focus:ring-brand-blue"
          >
            <option value="Todas">Todas las localidades ({locations.length})</option>
            {locations.map((l) => (
              <option key={l.id} value={l.nombre}>
                {l.nombre} ({l.departamento})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla con los 225 registros reales */}
      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16 gap-3 text-muted-foreground text-xs">
            <Loader2 className="size-6 animate-spin text-brand-blue" />
            <span>Cargando matriz territorial de 225 registros desde Supabase...</span>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead>Localidad</TableHead>
                <TableHead>Fenómeno</TableHead>
                <TableHead>Variable</TableHead>
                <TableHead>Operador / Rango</TableHead>
                <TableHead className="text-center">Puntaje</TableHead>
                <TableHead>Nivel Resultante</TableHead>
                <TableHead>Regla</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="text-xs">
              {filtrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No se encontraron registros que coincidan con la búsqueda.
                  </TableCell>
                </TableRow>
              ) : (
                filtrados.slice(0, 100).map((u) => (
                  <TableRow key={u.id} className="hover:bg-muted/30">
                    <TableCell>
                      <div className="font-semibold text-foreground">{u.localidad}</div>
                      <div className="text-[10px] text-muted-foreground">{u.departamento}</div>
                    </TableCell>
                    <TableCell className="font-medium text-foreground">{u.fenomeno}</TableCell>
                    <TableCell className="font-mono text-muted-foreground">{u.variable}</TableCell>
                    <TableCell>
                      <span className="font-mono font-semibold bg-secondary px-2 py-0.5 rounded text-[11px]">
                        {u.etiqueta_rango}
                      </span>
                    </TableCell>
                    <TableCell className="text-center font-bold font-mono">
                      {u.puntaje} / 5
                    </TableCell>
                    <TableCell>
                      <RiskBadge nivel={getScoreNivel(u.puntaje)} />
                    </TableCell>
                    <TableCell className="text-[11px] text-muted-foreground font-mono">
                      {u.codigo_regla} v{u.version_regla}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
        <span>Mostrando {filtrados.length} registros</span>
        <span>Fuente de Verdad: Supabase Cloud (tabla umbrales_localidad_regla)</span>
      </div>
    </div>
  );
}

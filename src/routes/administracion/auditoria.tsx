import { createFileRoute, Link } from "@tanstack/react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CopilotoMetricsPanel } from "@/components/CopilotoMetricsPanel";
import { ArrowLeft, History, ShieldCheck, FileSpreadsheet, CheckCircle2, Lock } from "lucide-react";

export const Route = createFileRoute("/administracion/auditoria")({
  component: AdministracionAuditoriaComponent,
});

const EVENTOS_AUDITORIA = [
  {
    id: "aud-001",
    fecha: "30/09/2026 15:42",
    modulo: "ClimateRiskEngine",
    evento: "Evaluación de bordes continuos Tmin",
    detalles: "Verificación de 0 solapamientos y 0 huecos en umbrales de Heladas para las 7 localidades aplicables.",
    origen: "tests/climate-risk-engine.test.ts",
    estado: "Exitoso",
    usuario: "Sistema / CI",
  },
  {
    id: "aud-002",
    fecha: "30/09/2026 14:10",
    modulo: "Data Ingestion",
    evento: "Reconciliación de Excel Maestro vs Supabase",
    detalles: "130 rangos maestros expandidos a 225 registros territoriales (105 Heladas, 120 Lluvias). Trazabilidad celda a celda registrada.",
    origen: "scripts/ingest_data_maestra.ts",
    estado: "Exitoso",
    usuario: "Alex Ojeda (Admin)",
  },
  {
    id: "aud-003",
    fecha: "30/09/2026 12:30",
    modulo: "Territorio",
    evento: "Corrección departamental de Pampas",
    detalles: "Pampas actualizado a Huancavelica (Provincia Tayacaja) preservando altitud NULL y estado Pendiente de validación.",
    origen: "supabase/migrations/0001_initial_schema.sql",
    estado: "Exitoso",
    usuario: "Gobernanza de Datos",
  },
  {
    id: "aud-004",
    fecha: "30/09/2026 09:15",
    modulo: "API Headless",
    evento: "Publicación de endpoints /api/v1",
    detalles: "Exposición de /locations, /weather/forecast, /risks, /rules/matrix con tipado Zod y caché LRU de 60 minutos.",
    origen: "src/server/api/v1/router.ts",
    estado: "Exitoso",
    usuario: "Arquitectura",
  },
  {
    id: "aud-005",
    fecha: "29/09/2026 18:00",
    modulo: "Gobernanza de Reglas",
    evento: "Bloqueo de alertas oficiales sin calibración",
    detalles: "Reglas en estado 'Pendiente de calibración' restringidas a nivel 'Cálculo preliminar', impidiendo emisión de alertas institucionales no validadas.",
    origen: "src/server/services/ClimateRiskService.ts",
    estado: "Exitoso",
    usuario: "Comité de Riesgos",
  },
];

function AdministracionAuditoriaComponent() {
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
            <h1 className="text-2xl font-bold tracking-tight">AUDITORÍA Y TRAZABILIDAD INMUTABLE</h1>
            <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
              Registro inalterable de ejecuciones, calibraciones de umbrales territoriales y trazabilidad desde las celdas de los libros maestros Excel hacia Supabase Cloud.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5 text-brand-blue" />
            <span>Audit trail institucional</span>
          </div>
        </div>
      </div>

      {/* Métricas de uso real del Copiloto Climático */}
      <CopilotoMetricsPanel />

      {/* Tarjeta de principio de gobernanza */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Principio de Trazabilidad Celda a Celda
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Cada uno de los 225 umbrales territoriales desplegados en Supabase cuenta con metadatos de procedencia: nombre del archivo Excel maestro, nombre de la pestaña (hoja) y número de fila exacta de origen. Ningún valor puede crearse sin referencia documental explícita.
        </p>
        <div className="flex flex-wrap gap-4 pt-1 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1 font-mono">
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
            Piloto agroclimatica (1).xlsx [Georeferencia]
          </span>
          <span className="flex items-center gap-1 font-mono">
            <FileSpreadsheet className="h-3.5 w-3.5 text-blue-600" />
            Matriz de Riesgo_Heladas_vf.xlsx
          </span>
          <span className="flex items-center gap-1 font-mono">
            <FileSpreadsheet className="h-3.5 w-3.5 text-sky-600" />
            Matriz de Riesgo_Lluvias_vf.xlsx
          </span>
        </div>
      </div>

      {/* Tabla de Auditoría */}
      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead>Fecha / Hora</TableHead>
              <TableHead>Módulo</TableHead>
              <TableHead>Evento de Auditoría</TableHead>
              <TableHead>Detalle Operativo</TableHead>
              <TableHead>Artefacto / Origen</TableHead>
              <TableHead>Responsable</TableHead>
              <TableHead>Resultado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {EVENTOS_AUDITORIA.map((ev) => (
              <TableRow key={ev.id} className="hover:bg-muted/30 text-xs">
                <TableCell className="font-mono text-muted-foreground whitespace-nowrap">
                  {ev.fecha}
                </TableCell>
                <TableCell className="font-semibold text-foreground">{ev.modulo}</TableCell>
                <TableCell className="font-medium text-brand-blue">{ev.evento}</TableCell>
                <TableCell className="text-muted-foreground max-w-xs">{ev.detalles}</TableCell>
                <TableCell className="font-mono text-[11px] text-muted-foreground">
                  {ev.origen}
                </TableCell>
                <TableCell className="text-muted-foreground">{ev.usuario}</TableCell>
                <TableCell>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                    <CheckCircle2 className="h-3 w-3" /> {ev.estado}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

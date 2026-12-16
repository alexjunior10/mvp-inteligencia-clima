import { createFileRoute } from "@tanstack/react-router";
import { CopilotoMetricsPanel } from "@/components/CopilotoMetricsPanel";

export const Route = createFileRoute("/metricas-copiloto")({
  component: MetricasCopilotoPage,
});

function MetricasCopilotoPage() {
  return (
    <div className="space-y-6 pb-12 animate-in fade-in-50 duration-500">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          PLATAFORMA TERRITORIAL ANDES CLIMA · USO DEL PILOTO
        </div>
        <h1 className="text-2xl font-bold tracking-tight">MÉTRICAS DEL COPILOTO CLIMÁTICO</h1>
        <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
          Seguimiento en tiempo real de cuántas evaluaciones, descargas de PDF para expediente y consultas por zona y cultivo realizan los asesores desde el link independiente.
        </p>
      </div>

      <CopilotoMetricsPanel />
    </div>
  );
}

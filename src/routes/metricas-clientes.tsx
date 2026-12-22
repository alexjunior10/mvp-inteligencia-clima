import { createFileRoute } from "@tanstack/react-router";
import { ClientesMetricsPanel } from "@/components/ClientesMetricsPanel";

export const Route = createFileRoute("/metricas-clientes")({
  component: MetricasClientesPage,
});

function MetricasClientesPage() {
  return (
    <div className="space-y-6 pb-12 animate-in fade-in-50 duration-500">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          PLATAFORMA TERRITORIAL ANDES CLIMA · PORTAL CLIENTES (AYNI CLIMÁTICO)
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          MÉTRICAS Y REGISTROS DE CLIENTES
        </h1>
        <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
          Seguimiento en tiempo real del uso de Ayni Climático, mapa de calor por horarios y distritos, uso de idiomas originarios (Aimara / Quechua), clics a Pide tu Crédito y solicitudes de asesoría registradas por los clientes.
        </p>
      </div>

      <ClientesMetricsPanel />
    </div>
  );
}

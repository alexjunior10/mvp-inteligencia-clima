import { useEffect, useState } from "react";
import {
  Activity,
  Users,
  MousePointerClick,
  PhoneCall,
  RefreshCw,
  Download,
  MapPin,
  Languages,
  Flame,
  MessageCircle,
  Layers,
  Sprout,
} from "lucide-react";

interface ClientesMetricsResponse {
  ok: boolean;
  periodo: string;
  resumen: {
    totalConsultas: number;
    totalDispositivos: number;
    totalModales: number;
    totalCtaCredito: number;
    totalCtaSeguro: number;
    totalSolicitudes: number;
  };
  porZona: Array<{
    zona: string;
    distrito: string;
    provincia: string;
    departamento: string;
    consultas: number;
    leads: number;
    ctas: number;
    dispositivos: number;
    lat: number | null;
    lng: number | null;
    ultimoUsoTexto: string;
  }>;
  porActividad: Array<{ actividad: string; consultas: number; leads: number }>;
  porProducto: Array<{ producto: string; consultas: number }>;
  porIdioma: Array<{ idioma: string; consultas: number; leads: number }>;
  porModal: Array<{ modal: string; aperturas: number }>;
  porDia: Array<{ fecha: string; consultas: number; leads: number }>;
  heatmapMatrix: number[][];
  solicitudes: Array<{
    id: string;
    fechaIso: string;
    fechaTexto: string;
    nombre: string;
    telefono: string;
    motivo: string;
    mensaje: string;
    departamento: string;
    provincia: string;
    distrito: string;
    caserio: string | null;
    actividad: string;
    producto: string | null;
    idioma: string;
  }>;
}

const DIAS_LABEL = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const HORAS_LABEL = ["00–04h", "04–08h", "08–12h", "12–16h", "16–20h", "20–24h"];

const MODAL_LABELS: Record<string, string> = {
  lluvias: "Lluvias 7 días",
  frio: "Frío y heladas",
  rio: "Ríos / quebradas",
  caminos: "Caminos y feria",
  plagas: "Plagas y hojas",
  salud: "Salud familiar",
  zona: "Terreno, riego y época",
  pastos_forraje: "Pastos, avena y alfalfa",
  salud_ganado: "Salud del ganado",
  cobertizo_terreno: "Cobertizo y terreno",
  pyme_local: "Tu bodega y mercadería",
  seguros_guia: "Guía de seguros",
  finanzas_guia: "Presupuesto y finanzas",
};

const MOTIVO_LABELS: Record<string, string> = {
  pago: "Pago / reprogramación",
  cosecha: "Asesoría cosecha / ganado",
  ambos: "Ambos temas",
};

const IDIOMA_LABELS: Record<string, string> = {
  es: "Castellano",
  qu: "Quechua",
  ay: "Aimara",
};

function heatColorClass(value: number, maxVal: number): string {
  if (value <= 0 || maxVal <= 0) return "bg-slate-100 text-slate-400";
  const ratio = value / maxVal;
  if (ratio >= 0.75) return "bg-[#003462] text-white font-black";
  if (ratio >= 0.5) return "bg-sky-600 text-white font-bold";
  if (ratio >= 0.25) return "bg-[#00C8FF]/60 text-[#003462] font-bold";
  return "bg-sky-100 text-[#003462] font-semibold";
}

function exportarLeadsCsv(solicitudes: ClientesMetricsResponse["solicitudes"]) {
  const headers = [
    "Fecha",
    "Nombre",
    "Celular",
    "Motivo",
    "Departamento",
    "Provincia",
    "Distrito",
    "Caserío",
    "Actividad",
    "Cultivo/Crianza",
    "Idioma",
    "Mensaje",
  ];
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [
    headers.map(esc).join(","),
    ...solicitudes.map((s) =>
      [
        s.fechaTexto,
        s.nombre,
        s.telefono,
        MOTIVO_LABELS[s.motivo] || s.motivo,
        s.departamento,
        s.provincia,
        s.distrito,
        s.caserio || "",
        s.actividad,
        s.producto || "",
        IDIOMA_LABELS[s.idioma] || s.idioma,
        s.mensaje,
      ]
        .map(esc)
        .join(",")
    ),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `solicitudes-ayni-clientes-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ClientesMetricsPanel() {
  const [days, setDays] = useState<"7" | "30" | "90" | "all">("30");
  const [data, setData] = useState<ClientesMetricsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = async (periodo = days) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/clientes/metrics?days=${periodo}`);
      const json = (await res.json()) as ClientesMetricsResponse & { error?: string };
      if (!json.ok) {
        setError(json.error || "No se pudieron cargar las métricas.");
        setData(null);
      } else {
        setData(json);
      }
    } catch {
      setError("Error de conexión al consultar las métricas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void cargar(days);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);

  const maxHeat = data
    ? Math.max(1, ...data.heatmapMatrix.flatMap((row) => row))
    : 1;
  const maxZona = data
    ? Math.max(1, ...data.porZona.map((z) => z.consultas))
    : 1;

  const totalOriginario =
    data?.porIdioma
      .filter((i) => i.idioma === "ay" || i.idioma === "qu")
      .reduce((acc, i) => acc + i.consultas, 0) ?? 0;
  const pctOriginario =
    data && data.resumen.totalConsultas > 0
      ? Math.round((totalOriginario / data.resumen.totalConsultas) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Barra de filtros */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "7", label: "7 días" },
              { id: "30", label: "30 días" },
              { id: "90", label: "90 días" },
              { id: "all", label: "Todo" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDays(opt.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                days === opt.id
                  ? "bg-[#003462] text-[#FFD000]"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void cargar(days)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Actualizar</span>
          </button>

          <button
            type="button"
            disabled={!data || data.solicitudes.length === 0}
            onClick={() => data && exportarLeadsCsv(data.solicitudes)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#003462] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0A497F] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exportar leads CSV</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          {error}
        </div>
      )}

      {/* KPIs principales */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-2xl border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Consultas de clima</span>
            <Activity className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-foreground">
            {data?.resumen.totalConsultas ?? 0}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Dispositivos únicos</span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-foreground">
            {data?.resumen.totalDispositivos ?? 0}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Clics a Pide tu Crédito</span>
            <MousePointerClick className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-foreground">
            {(data?.resumen.totalCtaCredito ?? 0) + (data?.resumen.totalCtaSeguro ?? 0)}
          </div>
          <div className="text-[11px] text-muted-foreground">
            Crédito: {data?.resumen.totalCtaCredito ?? 0} · Seguro: {data?.resumen.totalCtaSeguro ?? 0}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Solicitudes / Leads</span>
            <PhoneCall className="h-4 w-4 text-[#003462]" />
          </div>
          <div className="mt-2 text-2xl font-black text-[#003462]">
            {data?.resumen.totalSolicitudes ?? 0}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Uso en Aimara/Quechua</span>
            <Languages className="h-4 w-4 text-purple-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-foreground">{pctOriginario}%</div>
          <div className="text-[11px] text-muted-foreground">
            {totalOriginario} consulta(s)
          </div>
        </div>
      </div>

      {/* Mapa de calor de horarios + Ranking de calor por zona */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border bg-card p-4 shadow-xs lg:col-span-6">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#003462]">
            <Flame className="h-4 w-4 text-amber-500" />
            <span>Mapa de calor de uso (día × hora)</span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Cuándo consultan más los clientes (hora de Perú).
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-separate border-spacing-1 text-center text-[11px]">
              <thead>
                <tr>
                  <th className="w-10 text-left text-muted-foreground font-semibold">Día</th>
                  {HORAS_LABEL.map((h) => (
                    <th key={h} className="text-muted-foreground font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DIAS_LABEL.map((dia, rIdx) => (
                  <tr key={dia}>
                    <td className="text-left font-bold text-foreground">{dia}</td>
                    {HORAS_LABEL.map((_, cIdx) => {
                      const val = data?.heatmapMatrix?.[rIdx]?.[cIdx] ?? 0;
                      return (
                        <td
                          key={cIdx}
                          className={`h-8 rounded-md transition ${heatColorClass(val, maxHeat)}`}
                          title={`${dia} ${HORAS_LABEL[cIdx]}: ${val} consulta(s)`}
                        >
                          {val > 0 ? val : "·"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-xs lg:col-span-6">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#003462]">
            <MapPin className="h-4 w-4 text-emerald-600" />
            <span>Mapa de calor por distrito / zona</span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Distritos con mayor volumen de consultas y solicitudes.
          </p>

          {!data || data.porZona.length === 0 ? (
            <div className="mt-6 rounded-xl bg-muted/50 p-6 text-center text-xs text-muted-foreground">
              Aún no hay consultas registradas en este periodo. Haz una prueba en <strong>Portal Clientes</strong> y verás los datos aquí en tiempo real.
            </div>
          ) : (
            <div className="mt-3 space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {data.porZona.map((z) => {
                const widthPct = Math.max(8, Math.round((z.consultas / maxZona) * 100));
                return (
                  <div key={z.zona} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-foreground truncate">{z.zona}</span>
                      <span className="shrink-0 text-muted-foreground">
                        <strong className="text-foreground">{z.consultas}</strong> cons. ·{" "}
                        <strong className="text-[#003462]">{z.leads}</strong> leads · {z.ctas} CTAs
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#00C8FF] to-[#003462]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Desgloses secundarios: Idioma, Tarjetas abiertas, Cultivos/Crianzas */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border bg-card p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#003462]">
            <Languages className="h-4 w-4" />
            <span>Por idioma</span>
          </div>
          <div className="mt-3 space-y-2">
            {data?.porIdioma.length ? (
              data.porIdioma.map((i) => (
                <div key={i.idioma} className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{IDIOMA_LABELS[i.idioma] || i.idioma}</span>
                  <span className="font-bold">
                    {i.consultas} cons. ({i.leads} leads)
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">Sin registros aún.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#003462]">
            <Layers className="h-4 w-4" />
            <span>Tarjetas más abiertas</span>
          </div>
          <div className="mt-3 space-y-2">
            {data?.porModal.length ? (
              data.porModal.slice(0, 6).map((m) => (
                <div key={m.modal} className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{MODAL_LABELS[m.modal] || m.modal}</span>
                  <span className="font-bold">{m.aperturas}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">Sin aperturas aún.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#003462]">
            <Sprout className="h-4 w-4" />
            <span>Cultivos / crianzas más consultados</span>
          </div>
          <div className="mt-3 space-y-2">
            {data?.porProducto.length ? (
              data.porProducto.slice(0, 6).map((p) => (
                <div key={p.producto} className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{p.producto}</span>
                  <span className="font-bold">{p.consultas}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">Sin consultas aún.</p>
            )}
          </div>
        </div>
      </div>

      {/* Tabla de Solicitudes / Leads registrados en el formulario */}
      <div className="rounded-2xl border bg-card p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#003462]">
              Solicitudes y datos registrados por clientes ({data?.solicitudes.length ?? 0})
            </h2>
            <p className="text-xs text-muted-foreground">
              Clientes que pidieron apoyo para pagar/reprogramar su cuota o asesoría de cosecha/ganado.
            </p>
          </div>
        </div>

        {!data || data.solicitudes.length === 0 ? (
          <div className="mt-4 rounded-xl bg-muted/50 p-6 text-center text-xs text-muted-foreground">
            Todavía no hay clientes registrados en el formulario. Cuando alguien envíe sus datos en la 3.ª tarjeta de Ayni Climático, aparecerá aquí al instante.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead>
                <tr className="border-b text-[11px] uppercase text-muted-foreground">
                  <th className="py-2 pr-3">Fecha</th>
                  <th className="py-2 pr-3">Cliente</th>
                  <th className="py-2 pr-3">Celular</th>
                  <th className="py-2 pr-3">Zona</th>
                  <th className="py-2 pr-3">Actividad</th>
                  <th className="py-2 pr-3">Motivo</th>
                  <th className="py-2 pr-3">Mensaje</th>
                  <th className="py-2">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.solicitudes.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/40">
                    <td className="py-2.5 pr-3 whitespace-nowrap text-muted-foreground">
                      {s.fechaTexto}
                    </td>
                    <td className="py-2.5 pr-3 font-bold text-foreground">{s.nombre}</td>
                    <td className="py-2.5 pr-3 font-mono">{s.telefono}</td>
                    <td className="py-2.5 pr-3">
                      {s.distrito} · {s.departamento}
                      {s.caserio ? <div className="text-[10px] text-muted-foreground">{s.caserio}</div> : null}
                    </td>
                    <td className="py-2.5 pr-3">
                      {s.actividad}
                      {s.producto ? ` (${s.producto})` : ""}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-[#003462]">
                        {MOTIVO_LABELS[s.motivo] || s.motivo}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 max-w-[200px] truncate text-muted-foreground" title={s.mensaje}>
                      {s.mensaje || "—"}
                    </td>
                    <td className="py-2.5">
                      {s.telefono && (
                        <a
                          href={`https://wa.me/51${s.telefono}?text=${encodeURIComponent(
                            `Hola ${s.nombre}, te escribimos de Los Andes respecto a tu consulta en Ayni Climático (${s.distrito}).`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

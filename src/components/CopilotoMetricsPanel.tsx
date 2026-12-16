import { useEffect, useState } from "react";
import { BarChart3, Download, RefreshCw } from "lucide-react";

interface CopilotoMetricsPayload {
  ok: boolean;
  dispositivosUnicos: number;
  totalEvaluaciones: number;
  totalDescargasPdf: number;
  totalLinksCopiados: number;
  tasaDescargaPct: number;
  porZona: Array<{
    zona: string;
    distrito: string;
    departamento: string;
    dispositivosUnicos: number;
    evaluaciones: number;
    descargasPdf: number;
    linksCopiados: number;
    ultimoUso: string;
  }>;
  porSemana?: Array<{
    semanaInicio: string;
    dispositivosUnicos: number;
    evaluaciones: number;
    descargasPdf: number;
  }>;
  porActividad: Array<{ actividad: string; evaluaciones: number; descargasPdf: number }>;
  porProducto: Array<{ producto: string; evaluaciones: number; descargasPdf: number }>;
  ultimosEventos: Array<{
    fechaHora: string;
    accion: string;
    distrito: string;
    departamento: string;
    actividad: string;
    producto: string | null;
    riesgoIntegral: string | null;
  }>;
  error?: string;
}

export function CopilotoMetricsPanel() {
  const [days, setDays] = useState<"7" | "30" | "all">("30");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<CopilotoMetricsPayload | null>(null);

  const loadMetrics = async (selectedDays: "7" | "30" | "all" = days) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/copiloto/metrics?days=${selectedDays}`);
      const json = (await res.json()) as CopilotoMetricsPayload;
      if (!res.ok || !json?.ok) {
        setError(json?.error || "No se pudieron cargar las métricas.");
      } else {
        setData(json);
      }
    } catch {
      setError("No se pudo conectar con el servidor de métricas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics("30");
  }, []);

  const exportCsv = () => {
    if (!data) return;
    const lines = [
      "Zona,Distrito,Departamento,Dispositivos Unicos,Evaluaciones,Descargas PDF,Links Copiados,Ultimo Uso",
      ...data.porZona.map(
        (z) =>
          `"${z.zona}","${z.distrito}","${z.departamento}",${z.dispositivosUnicos},${z.evaluaciones},${z.descargasPdf},${z.linksCopiados},"${z.ultimoUso}"`
      ),
    ];
    const blob = new Blob([`\uFEFF${lines.join("\n")}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `uso-copiloto-${days}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-[#003A5D] px-5 py-3.5 text-white">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="h-5 w-5 text-amber-300" />
          <div>
            <h2 className="text-sm font-extrabold">Métricas de Uso · Copiloto Climático</h2>
            <p className="text-[11px] text-sky-100">
              Conteo real de evaluaciones, descargas de PDF y zonas consultadas por asesores
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={days}
            onChange={(e) => {
              const next = e.target.value as "7" | "30" | "all";
              setDays(next);
              loadMetrics(next);
            }}
            className="rounded-lg border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none"
          >
            <option value="7" className="text-slate-900">Últimos 7 días</option>
            <option value="30" className="text-slate-900">Últimos 30 días</option>
            <option value="all" className="text-slate-900">Todo el historial</option>
          </select>
          <button
            type="button"
            onClick={() => loadMetrics(days)}
            disabled={loading}
            className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-white/20 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Actualizar</span>
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={!data || data.porZona.length === 0}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Excel (CSV)</span>
          </button>
        </div>
      </div>

      <div className="space-y-4 p-5 text-xs">
        {loading && !data ? (
          <div className="py-8 text-center text-muted-foreground">Cargando métricas desde Supabase...</div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">{error}</div>
        ) : data ? (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3">
                <div className="text-[10px] font-bold uppercase text-[#003A5D]">Dispositivos únicos</div>
                <div className="mt-1 text-2xl font-black text-[#003A5D]">{data.dispositivosUnicos ?? 0}</div>
                <div className="text-[10px] text-slate-600">Equipos/asesores distintos</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-500">Evaluaciones</div>
                <div className="mt-1 text-2xl font-black text-[#003A5D]">{data.totalEvaluaciones}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-500">Descargas PDF</div>
                <div className="mt-1 text-2xl font-black text-emerald-700">{data.totalDescargasPdf}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-500">% descarga PDF</div>
                <div className="mt-1 text-2xl font-black text-amber-600">{data.tasaDescargaPct}%</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-500">Links copiados</div>
                <div className="mt-1 text-2xl font-black text-slate-700">{data.totalLinksCopiados}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-3">
                <h3 className="text-[11px] font-extrabold uppercase text-[#003A5D]">
                  Uso por Zona / Distrito
                </h3>
                {data.porZona.length === 0 ? (
                  <p className="mt-3 text-slate-500">Aún no hay evaluaciones registradas en este periodo.</p>
                ) : (
                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-1.5 pr-2">Zona</th>
                          <th className="py-1.5 px-2 text-right">Únicos</th>
                          <th className="py-1.5 px-2 text-right">Eval.</th>
                          <th className="py-1.5 px-2 text-right">PDFs</th>
                          <th className="py-1.5 pl-2 text-right">Último uso</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.porZona.map((z) => (
                          <tr key={z.zona} className="border-b border-slate-100">
                            <td className="py-1.5 pr-2 font-semibold text-slate-800">{z.zona}</td>
                            <td className="py-1.5 px-2 text-right font-bold text-sky-700">{z.dispositivosUnicos ?? 0}</td>
                            <td className="py-1.5 px-2 text-right font-bold text-[#003A5D]">{z.evaluaciones}</td>
                            <td className="py-1.5 px-2 text-right font-bold text-emerald-700">{z.descargasPdf}</td>
                            <td className="py-1.5 pl-2 text-right text-slate-500">{z.ultimoUso}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="rounded-xl border border-slate-200 p-3">
                  <h3 className="text-[11px] font-extrabold uppercase text-[#003A5D]">Por Rubro</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {data.porActividad.length === 0 ? (
                      <span className="text-slate-500">Sin registros aún.</span>
                    ) : (
                      data.porActividad.map((a) => (
                        <span
                          key={a.actividad}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-slate-800"
                        >
                          {a.actividad}: <strong>{a.evaluaciones}</strong> eval ·{" "}
                          <strong className="text-emerald-700">{a.descargasPdf}</strong> PDF
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-3">
                  <h3 className="text-[11px] font-extrabold uppercase text-[#003A5D]">
                    Cultivos más consultados
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {data.porProducto.length === 0 ? (
                      <span className="text-slate-500">Sin cultivos específicos seleccionados aún.</span>
                    ) : (
                      data.porProducto.map((p) => (
                        <span
                          key={p.producto}
                          className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-semibold text-amber-950"
                        >
                          {p.producto}: <strong>{p.evaluaciones}</strong> eval ·{" "}
                          <strong>{p.descargasPdf}</strong> PDF
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {data.porSemana && data.porSemana.length > 0 && (
              <div className="rounded-xl border border-slate-200 p-3">
                <h3 className="text-[11px] font-extrabold uppercase text-[#003A5D]">
                  Corte Semanal (para seguimiento de adopción)
                </h3>
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-1.5 pr-2">Semana (desde lunes)</th>
                        <th className="py-1.5 px-2 text-right">Dispositivos únicos</th>
                        <th className="py-1.5 px-2 text-right">Evaluaciones</th>
                        <th className="py-1.5 pl-2 text-right">Descargas PDF</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.porSemana.map((s) => (
                        <tr key={s.semanaInicio} className="border-b border-slate-100">
                          <td className="py-1.5 pr-2 font-semibold text-slate-800">{s.semanaInicio}</td>
                          <td className="py-1.5 px-2 text-right font-bold text-sky-700">{s.dispositivosUnicos}</td>
                          <td className="py-1.5 px-2 text-right font-bold text-[#003A5D]">{s.evaluaciones}</td>
                          <td className="py-1.5 pl-2 text-right font-bold text-emerald-700">{s.descargasPdf}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {data.ultimosEventos.length > 0 && (
              <div className="rounded-xl border border-slate-200 p-3">
                <h3 className="text-[11px] font-extrabold uppercase text-[#003A5D]">
                  Últimos movimientos
                </h3>
                <div className="mt-2 max-h-48 overflow-y-auto">
                  <table className="w-full text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-1 pr-2">Fecha</th>
                        <th className="py-1 px-2">Acción</th>
                        <th className="py-1 px-2">Zona</th>
                        <th className="py-1 px-2">Rubro / Cultivo</th>
                        <th className="py-1 pl-2">Riesgo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.ultimosEventos.map((ev, i) => (
                        <tr key={i} className="border-b border-slate-100">
                          <td className="py-1 pr-2 text-slate-500">{ev.fechaHora}</td>
                          <td className="py-1 px-2 font-bold text-[#003A5D]">{ev.accion}</td>
                          <td className="py-1 px-2 text-slate-800">
                            {ev.distrito} ({ev.departamento})
                          </td>
                          <td className="py-1 px-2 text-slate-700">
                            {ev.actividad}
                            {ev.producto ? ` · ${ev.producto}` : ""}
                          </td>
                          <td className="py-1 pl-2 font-semibold text-slate-700">
                            {ev.riesgoIntegral || "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </section>
  );
}

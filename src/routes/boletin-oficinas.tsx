import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import {
  MapPin,
  Download,
  RefreshCw,
  Newspaper,
  ShieldAlert,
  CloudRain,
  Snowflake,
  Droplets,
  Waves,
  Compass,
  Building2,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Calendar,
  Link2,
} from "lucide-react";
import {
  REGIONES_OFICIALES,
  OFICINAS_BOLETIN_CATALOG,
  type RegionOficial,
} from "@/lib/oficinas-boletin-catalog";
import type { BoletinOficinaPayload } from "@/server/api/v1/boletin-oficina";

export const Route = createFileRoute("/boletin-oficinas")({
  component: PortalBoletinOficinasPage,
});

function PortalBoletinOficinasPage() {
  const [regionSeleccionada, setRegionSeleccionada] = useState<RegionOficial>("REGIÓN PUNO NORTE");
  const oficinasDeRegion = useMemo(
    () => OFICINAS_BOLETIN_CATALOG.filter((o) => o.region === regionSeleccionada),
    [regionSeleccionada]
  );

  const [oficinaId, setOficinaId] = useState<string>("ayaviri");
  const oficinaActual = useMemo(
    () =>
      OFICINAS_BOLETIN_CATALOG.find((o) => o.id === oficinaId) ??
      oficinasDeRegion[0] ??
      OFICINAS_BOLETIN_CATALOG[0]!,
    [oficinaId, oficinasDeRegion]
  );

  const [boletin, setBoletin] = useState<BoletinOficinaPayload | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const cargarBoletin = async (targetId: string, forceRefresh = false) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/v1/boletin-oficina?oficinaId=${encodeURIComponent(targetId)}${
          forceRefresh ? "&refresh=1" : ""
        }`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as BoletinOficinaPayload;
      setBoletin(data);
    } catch (e: any) {
      setErrorMsg(e?.message || "No se pudo generar el boletín de la oficina.");
    } finally {
      setIsLoading(false);
    }
  };

  // Carga automática al abrir o al cambiar de oficina
  useEffect(() => {
    cargarBoletin(oficinaActual.id);
  }, [oficinaActual.id]);

  const handleChangeRegion = (nuevaRegion: RegionOficial) => {
    setRegionSeleccionada(nuevaRegion);
    const primera = OFICINAS_BOLETIN_CATALOG.find((o) => o.region === nuevaRegion);
    if (primera) {
      setOficinaId(primera.id);
    }
  };

  const handleDescargarPdf = () => {
    window.print();
  };

  const badgeRiesgoClass = (nivel: string) => {
    if (nivel === "Muy Alto" || nivel === "Crítica") return "bg-[#D9381E] text-white";
    if (nivel === "Alto" || nivel === "Alta") return "bg-amber-500 text-slate-950";
    if (nivel === "Moderado") return "bg-sky-600 text-white";
    return "bg-emerald-600 text-white";
  };

  return (
    <div className="min-h-screen bg-[#E9EEF4] pb-16 text-slate-900 print:bg-white print:pb-0">
      {/* CABECERA LIGERA Y SELECTOR PARA LAS 37 OFICINAS (SE OCULTA AL IMPRIMIR PDF) */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur print:hidden">
        <div className="mx-auto max-w-5xl px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#003A5D] text-white shadow-xs">
                <Newspaper className="h-5 w-5 text-amber-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-extrabold tracking-tight text-[#003A5D]">
                    Portal de Boletines Climáticos por Oficina
                  </h1>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-emerald-800">
                    37 Oficinas · 7 Regiones
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Caja Los Andes · Consulta el pronóstico, puntos críticos y noticias de tu localidad y descarga tu PDF.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const standaloneUrl = `${window.location.origin}/boletin-oficinas`;
                  navigator.clipboard.writeText(standaloneUrl);
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 2500);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50"
              >
                <Link2 className="h-3.5 w-3.5 text-[#003A5D]" />
                <span>{copiedLink ? "¡Link copiado!" : "Copiar link oficinas"}</span>
              </button>

              <button
                type="button"
                onClick={handleDescargarPdf}
                disabled={isLoading || !boletin}
                className="inline-flex items-center gap-2 rounded-xl bg-[#003A5D] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#002842] active:scale-[0.98] disabled:opacity-50"
              >
                <Download className="h-4 w-4 text-amber-300" />
                <span>Descargar Boletín PDF</span>
              </button>
            </div>
          </div>

          {/* Barra de Filtros: Región (7) -> Oficina (37) + EOBs cubiertos */}
          <div className="mt-4 grid grid-cols-1 items-end gap-3 rounded-xl border border-sky-200 bg-[#F0F6FC] p-3.5 md:grid-cols-12">
            <div className="md:col-span-4">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#003A5D]">
                1. Selecciona tu Región (7)
              </label>
              <select
                value={regionSeleccionada}
                onChange={(e) => handleChangeRegion(e.target.value as RegionOficial)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-2xs focus:border-[#003A5D] focus:outline-none"
              >
                {REGIONES_OFICIALES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-5">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#003A5D]">
                2. Selecciona tu Oficina ({oficinasDeRegion.length} en esta región)
              </label>
              <select
                value={oficinaActual.id}
                onChange={(e) => setOficinaId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-2xs focus:border-[#003A5D] focus:outline-none"
              >
                {oficinasDeRegion.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.oficina} ({o.establecimientos.length} estab.)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-2 md:col-span-3">
              <div className="text-xs">
                <span className="block text-[10px] font-bold uppercase text-slate-500">
                  Nivel de Riesgo
                </span>
                <span
                  className={`mt-0.5 inline-block rounded-md px-2.5 py-1 text-[11px] font-extrabold uppercase ${badgeRiesgoClass(
                    oficinaActual.nivelRiesgo
                  )}`}
                >
                  {oficinaActual.nivelRiesgo}
                </span>
              </div>

              <button
                type="button"
                onClick={() => cargarBoletin(oficinaActual.id, true)}
                disabled={isLoading}
                title="Actualizar datos en vivo"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
                <span>Actualizar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* CUERPO PRINCIPAL: DOCUMENTO DEL BOLETÍN PERSONALIZADO */}
      <main className="mx-auto max-w-5xl px-5 pt-6 print:max-w-none print:px-0 print:pt-0">
        {isLoading && !boletin ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-14 text-center shadow-sm">
            <RefreshCw className="h-8 w-8 animate-spin text-[#003A5D]" />
            <h2 className="mt-3 text-sm font-bold text-slate-900">
              Generando Boletín Climático para {oficinaActual.oficina}...
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Consultando pronóstico Open-Meteo, CENEPRED/SIGRID (ANA), OpenStreetMap y noticias locales.
            </p>
          </div>
        ) : errorMsg ? (
          <div className="rounded-xl border border-red-300 bg-red-50 p-5 text-xs text-red-900">
            <strong>Error:</strong> {errorMsg}
          </div>
        ) : boletin ? (
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md print:rounded-none print:border-0 print:shadow-none">
            {/* 1. PORTADA / CABECERA EDITORIAL CAJA LOS ANDES */}
            <div className="border-b-4 border-b-[#E6B800] bg-[#003A5D] px-7 py-6 text-white">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    <span>Caja Los Andes · Boletín Climático Territorial</span>
                    <span>·</span>
                    <span>{boletin.oficina.region}</span>
                  </div>
                  <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white">
                    {boletin.oficina.oficina}
                  </h2>
                  <p className="mt-1 text-xs text-sky-200">
                    Dpto. {boletin.oficina.departamento} · Prov. {boletin.oficina.provincia} ·{" "}
                    {boletin.clima.altitudMsnm} m s. n. m. · Emisión: {boletin.fechaEmision}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <span
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider shadow-xs ${badgeRiesgoClass(
                      boletin.oficina.nivelRiesgo
                    )}`}
                  >
                    Riesgo Territorial: {boletin.oficina.nivelRiesgo}
                  </span>
                  <span className="font-mono text-[11px] text-sky-200">
                    {boletin.codigoBoletin}
                  </span>
                </div>
              </div>

              {/* Establecimientos / EOBs cubiertos por este boletín */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/15 pt-3 text-xs">
                <span className="font-bold text-amber-200">Cobertura de red incluida:</span>
                {boletin.oficina.establecimientos.map((est) => (
                  <span
                    key={est}
                    className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white"
                  >
                    <Building2 className="h-3 w-3 text-amber-300" />
                    {est}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-6 p-6 md:p-8">
              {/* 2. SÍNTESIS EJECUTIVA + SEMÁFORO CLIMÁTICO LOCAL */}
              <section className="space-y-4">
                <div className="rounded-xl border border-sky-200 bg-[#F0F6FC] p-4">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <span>{boletin.editorial.titular}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-800">
                    {boletin.editorial.resumenEjecutivo}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <Snowflake className="h-4 w-4 text-sky-700" />
                        Heladas (14 días)
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${badgeRiesgoClass(
                          boletin.clima.nivelHeladas
                        )}`}
                      >
                        {boletin.clima.nivelHeladas}
                      </span>
                    </div>
                    <div className="mt-2 font-mono text-lg font-extrabold text-[#003A5D]">
                      {boletin.clima.tmin7d} °C{" "}
                      <span className="font-sans text-xs font-medium text-slate-500">
                        mín. 7d ({boletin.clima.diasHelada14d} noches ≤ 0°C)
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <CloudRain className="h-4 w-4 text-indigo-700" />
                        Lluvias (7 y 14 días)
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${badgeRiesgoClass(
                          boletin.clima.nivelLluvias
                        )}`}
                      >
                        {boletin.clima.nivelLluvias}
                      </span>
                    </div>
                    <div className="mt-2 font-mono text-lg font-extrabold text-[#003A5D]">
                      {boletin.clima.ppt7dMm} mm{" "}
                      <span className="font-sans text-xs font-medium text-slate-500">
                        en 7d ({boletin.clima.ppt14dMm} mm en 14d)
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <Droplets className="h-4 w-4 text-amber-700" />
                        Balance Hídrico (30 días)
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${badgeRiesgoClass(
                          boletin.clima.nivelSequia
                        )}`}
                      >
                        {boletin.clima.nivelSequia}
                      </span>
                    </div>
                    <div className="mt-2 font-mono text-lg font-extrabold text-[#003A5D]">
                      {boletin.clima.anomalia30dPct >= 0 ? "+" : ""}
                      {boletin.clima.anomalia30dPct}%{" "}
                      <span className="font-sans text-xs font-medium text-slate-500">
                        vs. promedio histórico
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* 3. PRONÓSTICO DIARIO 7 DÍAS + VIGILANCIA TERRITORIAL (SIGRID / OSM) */}
              <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Tabla corta 7 días */}
                <div className="rounded-xl border border-slate-200 p-4 lg:col-span-6">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                    <Calendar className="h-4 w-4 text-[#003A5D]" />
                    <span>Pronóstico Diario ({boletin.periodoTexto})</span>
                  </h3>
                  <div className="overflow-hidden rounded-lg border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#EBF1F6] text-[11px] font-bold text-slate-700">
                        <tr>
                          <th className="px-3 py-2">Fecha</th>
                          <th className="px-3 py-2 text-center">Mín (°C)</th>
                          <th className="px-3 py-2 text-center">Máx (°C)</th>
                          <th className="px-3 py-2 text-right">Lluvia (mm)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {boletin.clima.pronosticoDias.map((d) => (
                          <tr key={d.fecha}>
                            <td className="px-3 py-1.5 font-mono text-[11px] font-semibold text-slate-700">
                              {d.fecha}
                            </td>
                            <td
                              className={`px-3 py-1.5 text-center font-mono font-bold ${
                                d.tmin <= 0 ? "text-[#D9381E]" : "text-slate-900"
                              }`}
                            >
                              {d.tmin}°
                            </td>
                            <td className="px-3 py-1.5 text-center font-mono text-slate-700">
                              {d.tmax}°
                            </td>
                            <td className="px-3 py-1.5 text-right font-mono font-semibold text-indigo-800">
                              {d.lluviaMm} mm
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Vigilancia Territorial CENEPRED/SIGRID + OpenStreetMap */}
                <div className="space-y-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 lg:col-span-6">
                  <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                    <ShieldAlert className="h-4 w-4 text-[#D9381E]" />
                    <span>Vigilancia Territorial (CENEPRED/SIGRID · OpenStreetMap)</span>
                  </h3>

                  {boletin.territorio.sigridPuntosCriticos.length > 0 ? (
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold text-red-900">
                        Puntos Críticos Oficiales ANA / SIGRID en radio de 15 km:
                      </div>
                      {boletin.territorio.sigridPuntosCriticos.map((p, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs"
                        >
                          <div className="font-bold text-red-950">
                            {p.fuenteHidrica} {p.nombre} {p.cuenca ? `(Cuenca ${p.cuenca})` : ""}
                          </div>
                          <div className="text-[11px] text-red-900">
                            {p.peligro} · Nivel <strong>{p.nivelPeligro}</strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-950">
                      <strong className="font-bold">CENEPRED / SIGRID (ANA):</strong> Sin punto
                      crítico oficial registrado en 15 km alrededor de esta oficina.
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-[#003A5D]">
                        <Waves className="h-3.5 w-3.5" />
                        <span>Hidrografía cercana</span>
                      </div>
                      <p className="mt-1 text-slate-700">
                        {boletin.territorio.distanciaRioMetros !== null
                          ? `Cauce a ${boletin.territorio.distanciaRioMetros} m${
                              boletin.territorio.nombreRioMasCercano
                                ? ` (${boletin.territorio.nombreRioMasCercano})`
                                : ""
                            }.`
                          : "Sin cauce principal en 1,200 m."}
                      </p>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-[#003A5D]">
                        <Compass className="h-3.5 w-3.5" />
                        <span>Conectividad vial</span>
                      </div>
                      <p className="mt-1 text-slate-700">
                        Vía principal a <strong>{boletin.territorio.distanciaViaMetros} m</strong>
                        {boletin.territorio.nombreViaMasCercana
                          ? ` (${boletin.territorio.nombreViaMasCercana})`
                          : ""}
                        .
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* 4. NOTICIAS CLIMÁTICAS LOCALES Y REGIONALES DE LA OFICINA */}
              <section className="rounded-xl border border-slate-200 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                    <Newspaper className="h-4 w-4 text-[#003A5D]" />
                    <span>
                      Verificación de Noticias Climáticas ({boletin.oficina.nombreCorto} y Región{" "}
                      {boletin.oficina.departamento})
                    </span>
                  </h3>
                  <span className="text-[11px] font-medium text-slate-500">
                    Monitoreo de prensa local y avisos oficiales
                  </span>
                </div>

                {boletin.noticias.length === 0 ? (
                  <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                    No se registran alertas de prensa climática recientes en esta localidad. Se mantiene el monitoreo diario por pronóstico satelital.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {boletin.noticias.map((n, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap items-start justify-between gap-3 py-2.5 text-xs"
                      >
                        <div className="max-w-3xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                n.alcance === "Local"
                                  ? "bg-amber-100 text-amber-900"
                                  : "bg-sky-100 text-[#003A5D]"
                              }`}
                            >
                              {n.alcance}
                            </span>
                            <span className="font-semibold text-slate-500">
                              {n.fuente} · {n.fecha}
                            </span>
                          </div>
                          <p className="mt-1 font-bold text-slate-900">{n.titulo}</p>
                        </div>
                        {n.enlace && (
                          <a
                            href={n.enlace}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#003A5D] hover:bg-sky-50 print:hidden"
                          >
                            <span>Leer nota</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* 5. RECOMENDACIONES PRÁCTICAS PARA ASESORES Y CLIENTES */}
              <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[#003A5D]/20 bg-[#0A2540] p-5 text-white">
                  <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Acciones para el Asesor de Negocios ({boletin.oficina.nombreCorto})</span>
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-sky-100">
                    {boletin.editorial.recomendacionesAsesores.map((rec, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-0.5 font-extrabold text-amber-300">{i + 1}.</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-emerald-950">
                  <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                    <MapPin className="h-4 w-4 text-emerald-700" />
                    <span>Orientación Rápida para Entregar al Cliente</span>
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed">
                    {boletin.editorial.recomendacionesClientes.map((rec, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-0.5 font-extrabold text-emerald-700">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* CTA INFERIOR DE DESCARGA PDF (SE OCULTA AL IMPRIMIR) */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#F0F6FC] p-4 print:hidden">
                <div className="text-xs text-slate-700">
                  <strong className="font-bold text-[#003A5D]">
                    Listo para compartir con tu equipo o clientes de {boletin.oficina.oficina}:
                  </strong>{" "}
                  Genera el archivo PDF limpio con un clic.
                </div>
                <button
                  type="button"
                  onClick={handleDescargarPdf}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#003A5D] px-6 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#002842] active:scale-[0.98]"
                >
                  <Download className="h-4 w-4 text-amber-300" />
                  <span>Descargar mi Boletín en PDF</span>
                </button>
              </div>
            </div>
          </article>
        ) : null}
      </main>
    </div>
  );
}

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
  Sprout,
  Store,
  HeartHandshake,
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

function getImagenesBoletin(boletin: BoletinOficinaPayload) {
  const perfil = boletin.oficina.perfilZona;
  const heroZona =
    perfil === "altiplano"
      ? "/images/boletin/altoandino.jpg"
      : perfil === "selva"
      ? "/images/boletin/selva.jpg"
      : perfil === "costa"
      ? "/images/boletin/costa.jpg"
      : "/images/boletin/campo.jpg";

  const escenaClima =
    boletin.clima.nivelHeladas === "Crítica" || boletin.clima.tmin7d <= 0
      ? "/images/escenas/helada.jpg"
      : boletin.clima.nivelLluvias !== "Sin alerta" || boletin.clima.ppt7dMm >= 25
      ? "/images/escenas/lluvia-intensa.jpg"
      : "/images/escenas/clima-estable.jpg";

  const fotoRecomendacion =
    boletin.clima.nivelHeladas === "Crítica"
      ? "/images/recommendations/heladas-resguardo.jpg"
      : perfil === "selva"
      ? "/images/recommendations/lluvias-selva.jpg"
      : "/images/recommendations/lluvias-sierra.jpg";

  return { heroZona, escenaClima, fotoRecomendacion };
}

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

  const imgs = boletin ? getImagenesBoletin(boletin) : null;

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
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base font-extrabold tracking-tight text-[#003A5D]">
                    Boletín por Oficina
                  </h1>
                  <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#003A5D]">
                    PILOTO
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-emerald-800">
                    37 Oficinas · 67 Establecimientos
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Caja Los Andes · Consulta el clima, tus EOBs, noticias locales y descarga tu PDF listo para compartir.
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

          {/* Barra de Filtros: Región (7) -> Oficina (37) */}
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
              Consultando clima de la oficina y sus EOBs, puntos críticos SIGRID, quebradas y noticias locales.
            </p>
          </div>
        ) : errorMsg ? (
          <div className="rounded-xl border border-red-300 bg-red-50 p-5 text-xs text-red-900">
            <strong>Error:</strong> {errorMsg}
          </div>
        ) : boletin && imgs ? (
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md print:overflow-visible print:rounded-none print:border-0 print:shadow-none">
            <style>{`
              @media print {
                @page {
                  size: A4 portrait;
                  margin: 9mm 10mm;
                }
                html, body {
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                  background: #ffffff !important;
                }
              }
            `}</style>
            {/* 1. PORTADA VISUAL CON IMAGEN DE ZONA Y LOGO CAJA LOS ANDES */}
            <div className="relative overflow-hidden border-b-4 border-b-[#E6B800] bg-[#003A5D] text-white print:break-inside-avoid">
              <img
                src={imgs.heroZona}
                alt={`Paisaje de ${boletin.oficina.nombreCorto}`}
                className="absolute inset-0 h-full w-full object-cover opacity-25"
              />
              <div className="relative z-10 px-7 py-6 print:px-5 print:py-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <img
                      src="/images/boletin/logo-caja-los-andes-blanco.png"
                      alt="Caja Los Andes"
                      className="mb-3 h-8 w-auto object-contain print:mb-2 print:h-6"
                    />
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      <span>Boletín Climático Semanal para Oficinas</span>
                      <span>·</span>
                      <span>{boletin.oficina.region}</span>
                    </div>
                    <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white print:text-xl">
                      {boletin.oficina.oficina}
                    </h2>
                    <p className="mt-1 text-xs text-sky-100">
                      Dpto. {boletin.oficina.departamento} · Prov. {boletin.oficina.provincia} ·{" "}
                      {boletin.clima.altitudMsnm} m s. n. m. · Vigencia: {boletin.periodoTexto}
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
                    <div className="flex flex-wrap gap-1">
                      {boletin.oficina.vocaciones.map((v) => (
                        <span
                          key={v}
                          className="rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-bold text-amber-200 backdrop-blur-xs"
                        >
                          Zona {v}
                        </span>
                      ))}
                    </div>
                    <span className="font-mono text-[10px] text-sky-200">
                      {boletin.codigoBoletin}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6 p-6 md:p-8 print:space-y-3.5 print:p-4">
              {/* 2. RESUMEN COLOQUIAL + FOTO DE ESCENA CLIMÁTICA */}
              <section className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-12 print:grid-cols-12 print:gap-3 print:break-inside-avoid">
                <div className="flex flex-col justify-between rounded-xl border border-sky-200 bg-[#F0F6FC] p-5 md:col-span-8 print:col-span-8 print:p-3.5">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                      <Sparkles className="h-4 w-4 text-amber-500" />
                      <span>{boletin.editorial.titular}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-800 print:text-xs print:leading-snug">
                      {boletin.editorial.resumenEjecutivo}
                    </p>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2.5 border-t border-sky-200 pt-3 print:mt-2.5 print:gap-2 print:pt-2">
                    <div className="rounded-lg bg-white p-2.5 shadow-2xs print:p-2">
                      <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                        <Snowflake className="h-3.5 w-3.5 text-sky-700" />
                        Frío / Heladas
                      </span>
                      <div className="mt-1 font-mono text-sm font-extrabold text-[#003A5D] print:text-xs">
                        {boletin.clima.tmin7d} °C mín.
                      </div>
                    </div>
                    <div className="rounded-lg bg-white p-2.5 shadow-2xs print:p-2">
                      <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                        <CloudRain className="h-3.5 w-3.5 text-indigo-700" />
                        Lluvias 7 días
                      </span>
                      <div className="mt-1 font-mono text-sm font-extrabold text-[#003A5D] print:text-xs">
                        {boletin.clima.ppt7dMm} mm
                      </div>
                    </div>
                    <div className="rounded-lg bg-white p-2.5 shadow-2xs print:p-2">
                      <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                        <Droplets className="h-3.5 w-3.5 text-amber-700" />
                        Lluvia 30 días
                      </span>
                      <div className="mt-1 font-mono text-sm font-extrabold text-[#003A5D] print:text-xs">
                        {boletin.clima.anomalia30dPct >= 0 ? "+" : ""}
                        {boletin.clima.anomalia30dPct}% vs normal
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-xl border border-slate-200 md:col-span-4 print:col-span-4 print:h-[172px]">
                  <img
                    src={imgs.escenaClima}
                    alt="Escenario climático de la semana"
                    className="h-full min-h-44 w-full object-cover print:h-[172px] print:min-h-0"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-3 text-white print:p-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      Panorama esta semana
                    </span>
                    <div className="text-xs font-bold print:text-[11px]">
                      {boletin.clima.nivelHeladas === "Crítica"
                        ? "Noches de helada fuerte en la zona"
                        : boletin.clima.nivelLluvias !== "Sin alerta"
                        ? "Lluvias activas · Cuidar accesos y mercadería"
                        : "Clima estable para trabajo en campo"}
                    </div>
                  </div>
                </div>
              </section>

              {/* 3. DETALLE POR CADA ESTABLECIMIENTO (OFICINA + CADA EOB) */}
              <section className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 print:break-inside-avoid print:p-3">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 print:mb-2">
                  <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                    <Building2 className="h-4 w-4 text-[#003A5D]" />
                    <span>
                      Clima y Actividad por Establecimiento ({boletin.establecimientosClima.length}{" "}
                      en esta oficina)
                    </span>
                  </h3>
                  <span className="text-[11px] font-medium text-slate-500">
                    Pronóstico individual para los próximos 7 días
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-2 print:gap-2.5">
                  {boletin.establecimientosClima.map((est) => (
                    <div
                      key={est.nombre}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs print:break-inside-avoid print:p-2.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                              est.tipo === "Oficina"
                                ? "bg-[#003A5D] text-white"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {est.tipo}
                          </span>
                          <span className="font-mono text-[10px] font-semibold text-slate-500">
                            {est.altitudMsnm} m
                          </span>
                        </div>
                        <h4 className="mt-1.5 text-xs font-extrabold text-slate-900">
                          {est.nombre}
                        </h4>
                        <p className="mt-0.5 text-[11px] text-slate-500">{est.actividadTipica}</p>
                      </div>

                      <div className="mt-3 border-t border-slate-100 pt-2">
                        <div className="flex items-center justify-between font-mono text-xs font-bold text-[#003A5D]">
                          <span>Mín: {est.tmin7d}°C</span>
                          <span>Lluvia: {est.ppt7dMm} mm</span>
                        </div>
                        <div className="mt-1 text-[11px] font-bold text-slate-700">
                          {est.alertaPrincipal}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 4. PRONÓSTICO DIARIO 7 DÍAS + VIGILANCIA TERRITORIAL (SIGRID / OSM) */}
              <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 print:grid-cols-12 print:gap-3 print:break-inside-avoid">
                <div className="rounded-xl border border-slate-200 p-4 lg:col-span-6 print:col-span-6 print:p-3">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D] print:mb-2">
                    <Calendar className="h-4 w-4 text-[#003A5D]" />
                    <span>Pronóstico Día por Día ({boletin.oficina.nombreCorto})</span>
                  </h3>
                  <div className="overflow-hidden rounded-lg border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#EBF1F6] text-[11px] font-bold text-slate-700">
                        <tr>
                          <th className="px-3 py-2 print:px-2 print:py-1">Fecha</th>
                          <th className="px-3 py-2 text-center print:px-2 print:py-1">Mínima</th>
                          <th className="px-3 py-2 text-center print:px-2 print:py-1">Máxima</th>
                          <th className="px-3 py-2 text-right print:px-2 print:py-1">Lluvia</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {boletin.clima.pronosticoDias.map((d) => (
                          <tr key={d.fecha}>
                            <td className="px-3 py-1.5 font-mono text-[11px] font-semibold text-slate-700 print:px-2 print:py-1">
                              {d.fecha}
                            </td>
                            <td
                              className={`px-3 py-1.5 text-center font-mono font-bold print:px-2 print:py-1 ${
                                d.tmin <= 0 ? "text-[#D9381E]" : "text-slate-900"
                              }`}
                            >
                              {d.tmin}°C
                            </td>
                            <td className="px-3 py-1.5 text-center font-mono text-slate-700 print:px-2 print:py-1">
                              {d.tmax}°C
                            </td>
                            <td className="px-3 py-1.5 text-right font-mono font-semibold text-indigo-800 print:px-2 print:py-1">
                              {d.lluviaMm} mm
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Vigilancia Territorial CENEPRED/SIGRID + OpenStreetMap */}
                <div className="space-y-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 lg:col-span-6 print:col-span-6 print:space-y-2 print:p-3">
                  <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                    <ShieldAlert className="h-4 w-4 text-[#D9381E]" />
                    <span>Ríos, Quebradas y Puntos Críticos de la Zona</span>
                  </h3>

                  {boletin.territorio.sigridPuntosCriticos.length > 0 ? (
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold text-red-900">
                        Puntos críticos oficiales registrados (CENEPRED / ANA en 15 km):
                      </div>
                      {boletin.territorio.sigridPuntosCriticos.map((p, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs print:px-2.5 print:py-1.5"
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
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-950 print:p-2">
                      <strong className="font-bold">CENEPRED / SIGRID:</strong> Sin puntos críticos
                      oficiales registrados cerca de la sede; mantener cuidado con quebradas cuando llueva fuerte.
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 print:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-[#003A5D]">
                        <Waves className="h-3.5 w-3.5" />
                        <span>Río o quebrada cercana</span>
                      </div>
                      <p className="mt-1 text-slate-700">
                        {boletin.territorio.distanciaRioMetros !== null
                          ? `A ${boletin.territorio.distanciaRioMetros} m${
                              boletin.territorio.nombreRioMasCercano
                                ? ` (${boletin.territorio.nombreRioMasCercano})`
                                : ""
                            }.`
                          : "Sin cauce grande a menos de 1.2 km."}
                      </p>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-[#003A5D]">
                        <Compass className="h-3.5 w-3.5" />
                        <span>Carretera / Acceso</span>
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

              {/* 5. RECOMENDACIONES EN LENGUAJE COLOQUIAL POR VOCACIÓN (PECUARIO / AGRÍCOLA / PYME) + IMAGEN */}
              <section className="space-y-4 print:break-inside-avoid print:space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                    Recomendaciones Prácticas según la Actividad de tu Zona
                  </h3>
                  <span className="text-[11px] font-medium text-slate-500">
                    Escritas en lenguaje claro para compartir directo con el cliente
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-12 print:grid-cols-12 print:gap-3">
                  {/* Tarjetas por vocación */}
                  <div className="space-y-3 md:col-span-8 print:col-span-8 print:space-y-2">
                    {boletin.editorial.recomendacionesPorVocacion.pecuario && (
                      <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 text-xs text-amber-950 print:break-inside-avoid print:p-3">
                        <div className="flex items-center gap-2 font-extrabold text-amber-900">
                          <HeartHandshake className="h-4 w-4 text-amber-700" />
                          <span>Para Ganadería y Crianza de Animales (Pecuario)</span>
                        </div>
                        <ul className="mt-2 space-y-1.5 leading-relaxed print:mt-1.5 print:space-y-1">
                          {boletin.editorial.recomendacionesPorVocacion.pecuario.map((r, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="font-extrabold text-amber-800">•</span>
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {boletin.editorial.recomendacionesPorVocacion.agricola && (
                      <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 text-xs text-emerald-950 print:break-inside-avoid print:p-3">
                        <div className="flex items-center gap-2 font-extrabold text-emerald-900">
                          <Sprout className="h-4 w-4 text-emerald-700" />
                          <span>Para Chacras y Cultivos (Agrícola)</span>
                        </div>
                        <ul className="mt-2 space-y-1.5 leading-relaxed print:mt-1.5 print:space-y-1">
                          {boletin.editorial.recomendacionesPorVocacion.agricola.map((r, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="font-extrabold text-emerald-700">•</span>
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {boletin.editorial.recomendacionesPorVocacion.pyme && (
                      <div className="rounded-xl border border-sky-300 bg-sky-50/70 p-4 text-xs text-sky-950 print:break-inside-avoid print:p-3">
                        <div className="flex items-center gap-2 font-extrabold text-[#003A5D]">
                          <Store className="h-4 w-4 text-[#003A5D]" />
                          <span>Para Bodegas, Comercios y Talleres (PYME)</span>
                        </div>
                        <ul className="mt-2 space-y-1.5 leading-relaxed print:mt-1.5 print:space-y-1">
                          {boletin.editorial.recomendacionesPorVocacion.pyme.map((r, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="font-extrabold text-[#003A5D]">•</span>
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Tarjeta visual de apoyo + acciones del asesor */}
                  <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-[#0A2540] text-white md:col-span-4 print:col-span-4 print:break-inside-avoid">
                    <img
                      src={imgs.fotoRecomendacion}
                      alt="Prevención en campo"
                      className="h-36 w-full object-cover print:h-24"
                    />
                    <div className="flex-1 p-4 print:p-3">
                      <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Para el equipo de {boletin.oficina.nombreCorto}</span>
                      </h4>
                      <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-sky-100 print:mt-2 print:space-y-1.5 print:text-[11px]">
                        {boletin.editorial.recomendacionesAsesores.map((rec, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="font-extrabold text-amber-300">{i + 1}.</span>
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </section>

              {/* 6. NOTICIAS CLIMÁTICAS LOCALES Y REGIONALES (ENLACES CLICABLES TAMBIÉN EN EL PDF) */}
              <section className="rounded-xl border border-slate-200 p-4 print:break-inside-avoid print:p-3.5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 print:mb-2">
                  <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                    <Newspaper className="h-4 w-4 text-[#003A5D]" />
                    <span>
                      Noticias Climáticas de {boletin.oficina.nombreCorto} y Región{" "}
                      {boletin.oficina.departamento} (Últimos 14 días)
                    </span>
                  </h3>
                  <span className="text-[11px] font-medium text-slate-500">
                    Haz clic en cualquier titular para abrir la noticia (activo también en PDF)
                  </span>
                </div>

                {boletin.noticias.length === 0 ? (
                  <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                    No hay alertas recientes de prensa (últimos 14 días) en esta localidad ni en la región. Se mantiene el monitoreo diario por satélite.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {boletin.noticias.map((n, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs print:flex-nowrap print:break-inside-avoid print:py-1.5"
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
                          {n.enlace ? (
                            <a
                              href={n.enlace}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 block font-bold text-[#003A5D] underline decoration-sky-300 underline-offset-2 hover:text-[#002842]"
                            >
                              {n.titulo}
                            </a>
                          ) : (
                            <p className="mt-1 font-bold text-slate-900">{n.titulo}</p>
                          )}
                        </div>
                        {n.enlace && (
                          <a
                            href={n.enlace}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#003A5D] hover:bg-sky-50"
                          >
                            <span>Abrir noticia</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* PIE INSTITUCIONAL CON LOGOS DE FUENTES OFICIALES */}
              <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4 text-[11px] text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#003A5D]">Fuentes consultadas:</span>
                  <span>SENAMHI · CENEPRED/SIGRID · Open-Meteo · OpenStreetMap</span>
                </div>
                <div className="flex items-center gap-3">
                  <img src="/images/logos/senamhi.jpg" alt="SENAMHI" className="h-5 w-auto object-contain" />
                  <img src="/images/logos/cenepred.png" alt="CENEPRED" className="h-5 w-auto object-contain" />
                  <img src="/images/logos/enfen.jpg" alt="ENFEN" className="h-5 w-auto object-contain" />
                  <img src="/images/logos/midagri.png" alt="MIDAGRI" className="h-5 w-auto object-contain" />
                </div>
              </footer>

              {/* CTA INFERIOR DE DESCARGA PDF (SE OCULTA AL IMPRIMIR) */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#F0F6FC] p-4 print:hidden">
                <div className="text-xs text-slate-700">
                  <strong className="font-bold text-[#003A5D]">
                    Listo para compartir con tu equipo o clientes de {boletin.oficina.oficina}:
                  </strong>{" "}
                  Al guardar como PDF desde tu navegador, los enlaces de las noticias siguen siendo clicables.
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

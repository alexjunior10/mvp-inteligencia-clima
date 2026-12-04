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

function getLluvia7dCualitativa(mm: number): { label: string; color: string } {
  if (mm >= 50) return { label: "Lluvias muy fuertes", color: "text-red-700" };
  if (mm >= 25) return { label: "Lluvias moderadas a fuertes", color: "text-amber-700" };
  if (mm >= 8) return { label: "Lluvias ligeras", color: "text-sky-700" };
  return { label: "Pocas lluvias / Seco", color: "text-emerald-700" };
}

function getLluviaDiariaCualitativa(mm: number): { label: string; badge: string } {
  if (mm >= 15) return { label: "Lluvia fuerte", badge: "bg-red-100 text-red-800" };
  if (mm >= 5) return { label: "Lluvia moderada", badge: "bg-amber-100 text-amber-900" };
  if (mm > 0.5) return { label: "Llovizna / Ligera", badge: "bg-sky-100 text-sky-800" };
  return { label: "Sin lluvia", badge: "bg-slate-100 text-slate-600" };
}

function getFrioCualitativo(tmin: number): { label: string; color: string } {
  if (tmin <= 0) return { label: "Heladas nocturnas", color: "text-red-700" };
  if (tmin <= 4.5) return { label: "Noches frías", color: "text-amber-700" };
  return { label: "Noches templadas", color: "text-emerald-700" };
}

function formatFechaBoletinEs(isoDate: string): string {
  const dt = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  const dias = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  return `${dias[dt.getDay()]} ${String(dt.getDate()).padStart(2, "0")} ${meses[dt.getMonth()]}`;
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

  // Estado del mapa interactivo de la oficina
  const [mapZoom, setMapZoom] = useState<number>(14);
  const [mapPanOffset, setMapPanOffset] = useState<{ dLat: number; dLng: number }>({
    dLat: 0,
    dLng: 0,
  });
  const [mapLayer, setMapLayer] = useState<"rios" | "sat" | "topo">("rios");
  const [dragState, setDragState] = useState<{ x: number; y: number } | null>(null);
  const [clientWaterways, setClientWaterways] = useState<
    Array<{
      id: string;
      nombre: string;
      tipo: "rio" | "quebrada_intermitente" | "canal";
      intermitente: boolean;
      distanciaMinimaMetros: number;
      points: Array<{ lat: number; lng: number }>;
    }>
  >([]);
  const [clientRoads, setClientRoads] = useState<
    Array<{
      id: string;
      nombre: string;
      distanciaMinimaMetros: number;
      points: Array<{ lat: number; lng: number }>;
    }>
  >([]);

  useEffect(() => {
    setMapPanOffset({ dLat: 0, dLng: 0 });
    setMapZoom(14);
  }, [oficinaActual.id]);

  useEffect(() => {
    if (!boletin) return;
    const lat = boletin.oficina.lat;
    const lng = boletin.oficina.lng;
    const srvRivers = boletin.territorio.trazosQuebradasRios || [];
    const srvRoads = boletin.territorio.trazosVias || [];
    if (srvRivers.length > 0 && srvRoads.length > 0) {
      setClientWaterways([]);
      setClientRoads([]);
      return;
    }

    let cancelled = false;
    const haversine = (aLat: number, aLng: number, bLat: number, bLng: number) => {
      const R = 6371000;
      const toR = (d: number) => (d * Math.PI) / 180;
      const dLat = toR(bLat - aLat);
      const dLon = toR(bLng - aLng);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toR(aLat)) * Math.cos(toR(bLat)) * Math.sin(dLon / 2) ** 2;
      return 2 * R * Math.asin(Math.sqrt(a));
    };

    const q = `[out:json][timeout:8];(way["waterway"~"river|stream|canal|ditch|drain"](around:3000,${lat},${lng});way["highway"~"trunk|primary|secondary|tertiary|unclassified"]["name"](around:2500,${lat},${lng}););out geom 60;`;
    const run = async () => {
      for (const m of [
        "https://overpass.private.coffee/api/interpreter",
        "https://overpass-api.de/api/interpreter",
      ]) {
        try {
          const r = await fetch(`${m}?data=${encodeURIComponent(q)}`);
          if (!r.ok) continue;
          const data = await r.json();
          if (cancelled || !Array.isArray(data?.elements)) return;
          const segs: typeof clientWaterways = [];
          const roads: typeof clientRoads = [];
          for (const el of data.elements) {
            if (!Array.isArray(el.geometry) || el.geometry.length < 2) continue;
            let minD = Infinity;
            for (const pt of el.geometry) {
              if (typeof pt.lat === "number" && typeof pt.lon === "number") {
                const d = Math.round(haversine(lat, lng, pt.lat, pt.lon));
                if (d < minD) minD = d;
              }
            }
            if (!Number.isFinite(minD)) continue;
            if (el.tags?.waterway) {
              const wType = String(el.tags.waterway);
              segs.push({
                id: String(el.id || segs.length),
                nombre: el.tags?.name || (wType === "river" ? "Río principal" : "Quebrada"),
                tipo: wType === "river" ? "rio" : "quebrada_intermitente",
                intermitente:
                  el.tags?.intermittent === "yes" ||
                  el.tags?.seasonal === "yes" ||
                  wType === "stream",
                distanciaMinimaMetros: minD,
                points: el.geometry.map((p: any) => ({ lat: p.lat, lng: p.lon })),
              });
            } else if (el.tags?.highway) {
              roads.push({
                id: String(el.id || roads.length),
                nombre: String(el.tags?.name || "Vía"),
                distanciaMinimaMetros: minD,
                points: el.geometry.map((p: any) => ({ lat: p.lat, lng: p.lon })),
              });
            }
          }
          segs.sort((a, b) => a.distanciaMinimaMetros - b.distanciaMinimaMetros);
          roads.sort((a, b) => a.distanciaMinimaMetros - b.distanciaMinimaMetros);
          if (!cancelled) {
            if (srvRivers.length === 0) setClientWaterways(segs.slice(0, 12));
            if (srvRoads.length === 0) setClientRoads(roads.slice(0, 8));
          }
          return;
        } catch {
          // siguiente espejo
        }
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [boletin]);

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
                    {(() => {
                      const frio = getFrioCualitativo(boletin.clima.tmin7d);
                      const lluvia = getLluvia7dCualitativa(boletin.clima.ppt7dMm);
                      const tend =
                        boletin.clima.anomalia30dPct >= 25
                          ? { label: "Mes más lluvioso", color: "text-amber-700" }
                          : boletin.clima.anomalia30dPct <= -20
                          ? { label: "Mes más seco", color: "text-amber-700" }
                          : { label: "Mes normal", color: "text-emerald-700" };
                      return (
                        <>
                          <div className="rounded-lg bg-white p-2.5 shadow-2xs print:p-2">
                            <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                              <Snowflake className="h-3.5 w-3.5 text-sky-700" />
                              Frío / Heladas
                            </span>
                            <div className={`mt-1 text-xs font-extrabold ${frio.color}`}>
                              {frio.label}
                            </div>
                          </div>
                          <div className="rounded-lg bg-white p-2.5 shadow-2xs print:p-2">
                            <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                              <CloudRain className="h-3.5 w-3.5 text-indigo-700" />
                              Lluvias 7 días
                            </span>
                            <div className={`mt-1 text-xs font-extrabold ${lluvia.color}`}>
                              {lluvia.label}
                            </div>
                          </div>
                          <div className="rounded-lg bg-white p-2.5 shadow-2xs print:p-2">
                            <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                              <Droplets className="h-3.5 w-3.5 text-amber-700" />
                              Tendencia 30d
                            </span>
                            <div className={`mt-1 text-xs font-extrabold ${tend.color}`}>
                              {tend.label}
                            </div>
                          </div>
                        </>
                      );
                    })()}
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
                        {(() => {
                          const frio = getFrioCualitativo(est.tmin7d);
                          const lluvia = getLluvia7dCualitativa(est.ppt7dMm);
                          return (
                            <>
                              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-bold">
                                <span className={frio.color}>{frio.label}</span>
                                <span className={lluvia.color}>{lluvia.label}</span>
                              </div>
                              <div className="mt-1 text-[11px] font-semibold text-slate-600">
                                {est.alertaPrincipal.replace(/\s*\([^)]*\)/g, "")}
                              </div>
                            </>
                          );
                        })()}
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
                        {boletin.clima.pronosticoDias.map((d) => {
                          const qRain = getLluviaDiariaCualitativa(d.lluviaMm);
                          return (
                            <tr key={d.fecha}>
                              <td className="px-3 py-1.5 text-[11px] font-bold text-slate-800 print:px-2 print:py-1">
                                {formatFechaBoletinEs(d.fecha)}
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
                              <td className="px-3 py-1.5 text-right print:px-2 print:py-1">
                                <span
                                  className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold ${qRain.badge}`}
                                >
                                  {qRain.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Vigilancia Territorial + Mapa Interactivo con Leyenda */}
                <div className="space-y-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 lg:col-span-6 print:col-span-6 print:space-y-2 print:p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                      <ShieldAlert className="h-4 w-4 text-[#D9381E]" />
                      <span>Ríos, Quebradas y Mapa de la Zona</span>
                    </h3>
                    <div className="flex flex-wrap items-center gap-1 print:hidden">
                      <button
                        type="button"
                        onClick={() => setMapLayer("rios")}
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                          mapLayer === "rios"
                            ? "border-[#003A5D] bg-[#003A5D] text-white"
                            : "border-slate-300 bg-white text-[#003A5D] hover:bg-sky-50"
                        }`}
                      >
                        Ríos y Relieve
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapLayer("sat")}
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                          mapLayer === "sat"
                            ? "border-[#003A5D] bg-[#003A5D] text-white"
                            : "border-slate-300 bg-white text-[#003A5D] hover:bg-sky-50"
                        }`}
                      >
                        Satélite + Ríos
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapLayer("topo")}
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                          mapLayer === "topo"
                            ? "border-[#003A5D] bg-[#003A5D] text-white"
                            : "border-slate-300 bg-white text-[#003A5D] hover:bg-sky-50"
                        }`}
                      >
                        Calles
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapZoom((z) => Math.min(17, z + 1))}
                        className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-extrabold text-slate-700"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapZoom((z) => Math.max(11, z - 1))}
                        className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-extrabold text-slate-700"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMapZoom(14);
                          setMapPanOffset({ dLat: 0, dLng: 0 });
                        }}
                        className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700"
                      >
                        Centrar
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const centerLat = boletin.oficina.lat;
                    const centerLng = boletin.oficina.lng;
                    const zoom = mapZoom;
                    const viewLat = centerLat + mapPanOffset.dLat;
                    const viewLng = centerLng + mapPanOffset.dLng;
                    const scalePx = Math.pow(2, zoom) * 256;
                    const toWorldX = (lng: number) => ((lng + 180) / 360) * scalePx;
                    const toWorldY = (lat: number) => {
                      const rad = (lat * Math.PI) / 180;
                      return (
                        ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
                        scalePx
                      );
                    };
                    const vWX = toWorldX(viewLng);
                    const vWY = toWorldY(viewLat);
                    const toSvgX = (lng: number) => 300 + (toWorldX(lng) - vWX);
                    const toSvgY = (lat: number) => 170 + (toWorldY(lat) - vWY);

                    const baseTileX = Math.floor(vWX / 256);
                    const baseTileY = Math.floor(vWY / 256);
                    const tiles: Array<{ tx: number; ty: number; x: number; y: number }> = [];
                    for (let dx = -2; dx <= 2; dx++) {
                      for (let dy = -1; dy <= 1; dy++) {
                        const tx = baseTileX + dx;
                        const ty = baseTileY + dy;
                        tiles.push({
                          tx,
                          ty,
                          x: tx * 256 - vWX + 300,
                          y: ty * 256 - vWY + 170,
                        });
                      }
                    }

                    const metersPerPx =
                      (156543.03392 * Math.cos((centerLat * Math.PI) / 180)) / Math.pow(2, zoom);
                    const pxPerMeter = 1 / metersPerPx;
                    const r380 = Math.round(380 * pxPerMeter);
                    const r750 = Math.round(750 * pxPerMeter);

                    const segmentos =
                      boletin.territorio.trazosQuebradasRios &&
                      boletin.territorio.trazosQuebradasRios.length > 0
                        ? boletin.territorio.trazosQuebradasRios
                        : clientWaterways;
                    const vias =
                      boletin.territorio.trazosVias && boletin.territorio.trazosVias.length > 0
                        ? boletin.territorio.trazosVias
                        : clientRoads;
                    const ptEvalX = toSvgX(centerLng);
                    const ptEvalY = toSvgY(centerLat);
                    const getTileHref = (z: number, tx: number, ty: number) => {
                      if (mapLayer === "rios") return `https://a.tile.opentopomap.org/${z}/${tx}/${ty}.png`;
                      if (mapLayer === "sat")
                        return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${tx}`;
                      return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/${z}/${ty}/${tx}`;
                    };

                    return (
                      <svg
                        viewBox="0 0 600 340"
                        onPointerDown={(e) => setDragState({ x: e.clientX, y: e.clientY })}
                        onPointerMove={(e) => {
                          if (!dragState) return;
                          const dxPx = e.clientX - dragState.x;
                          const dyPx = e.clientY - dragState.y;
                          setDragState({ x: e.clientX, y: e.clientY });
                          const degPerPxLng = 360 / scalePx;
                          const degPerPxLat =
                            (360 / scalePx) * Math.cos((viewLat * Math.PI) / 180);
                          setMapPanOffset((prev) => ({
                            dLng: prev.dLng - dxPx * degPerPxLng,
                            dLat: prev.dLat + dyPx * degPerPxLat,
                          }));
                        }}
                        onPointerUp={() => setDragState(null)}
                        onPointerLeave={() => setDragState(null)}
                        onWheel={(e) => {
                          e.preventDefault();
                          setMapZoom((z) =>
                            e.deltaY < 0 ? Math.min(17, z + 1) : Math.max(11, z - 1)
                          );
                        }}
                        className="h-64 w-full cursor-grab select-none rounded-xl border border-slate-300 bg-[#E6EDF5] active:cursor-grabbing sm:h-72 print:h-48"
                      >
                        {tiles.map((t) => (
                          <image
                            key={`${mapLayer}-${zoom}-${t.tx}-${t.ty}`}
                            href={getTileHref(zoom, t.tx, t.ty)}
                            x={t.x}
                            y={t.y}
                            width={256}
                            height={256}
                            preserveAspectRatio="none"
                          />
                        ))}
                        {mapLayer === "sat" &&
                          tiles.map((t) => (
                            <image
                              key={`ref-${zoom}-${t.tx}-${t.ty}`}
                              href={`https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Reference_Overlay/MapServer/tile/${zoom}/${t.ty}/${t.tx}`}
                              x={t.x}
                              y={t.y}
                              width={256}
                              height={256}
                              preserveAspectRatio="none"
                            />
                          ))}
                        <rect width="600" height="340" fill="rgba(15, 23, 42, 0.12)" />
                        <circle
                          cx={ptEvalX}
                          cy={ptEvalY}
                          r={r750}
                          fill="rgba(245, 158, 11, 0.06)"
                          stroke="#D97706"
                          strokeDasharray="4 4"
                          strokeWidth="1.2"
                        />
                        <circle
                          cx={ptEvalX}
                          cy={ptEvalY}
                          r={r380}
                          fill="rgba(217, 56, 30, 0.14)"
                          stroke="#DC2626"
                          strokeDasharray="3 3"
                          strokeWidth="1.5"
                        />
                        {vias.map((v) => {
                          const d = v.points
                            .map((p, i) => `${i === 0 ? "M" : "L"} ${toSvgX(p.lng).toFixed(1)} ${toSvgY(p.lat).toFixed(1)}`)
                            .join(" ");
                          return (
                            <g key={v.id}>
                              <path d={d} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="4.5" strokeLinecap="round" />
                              <path d={d} fill="none" stroke="#1E293B" strokeWidth="2.5" strokeDasharray="6 4" />
                            </g>
                          );
                        })}
                        {segmentos.map((seg) => {
                          const d = seg.points
                            .map((p, i) => `${i === 0 ? "M" : "L"} ${toSvgX(p.lng).toFixed(1)} ${toSvgY(p.lat).toFixed(1)}`)
                            .join(" ");
                          const isHuaycoPath = seg.intermitente || seg.distanciaMinimaMetros <= 450;
                          return (
                            <g key={seg.id}>
                              <path
                                d={d}
                                fill="none"
                                stroke={isHuaycoPath ? "rgba(234, 88, 12, 0.35)" : "rgba(255, 255, 255, 0.8)"}
                                strokeWidth={isHuaycoPath ? "14" : "9"}
                                strokeLinecap="round"
                              />
                              <path
                                d={d}
                                fill="none"
                                stroke={seg.intermitente ? "#EA580C" : "#0284C7"}
                                strokeWidth={seg.intermitente ? "4.5" : "4"}
                                strokeLinecap="round"
                              />
                            </g>
                          );
                        })}
                        <circle cx={ptEvalX} cy={ptEvalY} r="7.5" fill="#FFFFFF" stroke="#003A5D" strokeWidth="3.5" />
                        <text
                          x={ptEvalX + 11}
                          y={ptEvalY + 4}
                          fill="#003A5D"
                          fontSize="10.5"
                          fontWeight="bold"
                          stroke="#FFFFFF"
                          strokeWidth="3"
                          paintOrder="stroke"
                        >
                          {boletin.oficina.nombreCorto}
                        </text>

                        {/* Leyenda homologada */}
                        <g transform="translate(12, 302)">
                          <rect width="576" height="28" rx="6" fill="rgba(15,23,42,0.88)" />
                          <circle cx="18" cy="14" r="4.5" fill="#FFF" stroke="#003A5D" strokeWidth="2" />
                          <text x="27" y="17.5" fill="#E2E8F0" fontSize="9.5">Oficina</text>

                          <line x1="76" y1="14" x2="94" y2="14" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
                          <text x="100" y="17.5" fill="#E2E8F0" fontSize="9.5">Río</text>

                          <line x1="128" y1="14" x2="148" y2="14" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
                          <text x="154" y="17.5" fill="#FED7AA" fontSize="9.5" fontWeight="bold">Quebrada / Paso de huayco</text>

                          <polygon points="300,8 294,19 306,19" fill="#EF4444" stroke="#FFF" strokeWidth="1" />
                          <text x="311" y="17.5" fill="#E2E8F0" fontSize="9.5">Alerta oficial</text>

                          <line x1="382" y1="14" x2="402" y2="14" stroke="#FFF" strokeWidth="3.5" />
                          <line x1="382" y1="14" x2="402" y2="14" stroke="#1E293B" strokeWidth="2" strokeDasharray="4 2" />
                          <text x="408" y="17.5" fill="#E2E8F0" fontSize="9.5">Vía / Carretera</text>
                        </g>
                      </svg>
                    );
                  })()}

                  {boletin.territorio.sigridPuntosCriticos.length > 0 ? (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-red-900">
                        Alertas oficiales registradas en la zona:
                      </div>
                      {boletin.territorio.sigridPuntosCriticos.slice(0, 2).map((p, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs"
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
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-950">
                      Sin zonas de desastre oficial registradas cerca de la sede; mantener vigilancia en quebradas cuando llueva fuerte.
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 print:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-[#003A5D]">
                        <Waves className="h-3.5 w-3.5" />
                        <span>Río o quebrada</span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-700">
                        {boletin.territorio.distanciaRioMetros !== null
                          ? boletin.territorio.cercaRioQuebrada
                            ? `Cauce muy cercano${
                                boletin.territorio.nombreRioMasCercano
                                  ? ` (${boletin.territorio.nombreRioMasCercano})`
                                  : ""
                              }.`
                            : `Cauce en el entorno${
                                boletin.territorio.nombreRioMasCercano
                                  ? ` (${boletin.territorio.nombreRioMasCercano})`
                                  : ""
                              }.`
                          : "Sin río o quebrada pegada a la sede."}
                      </p>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-[#003A5D]">
                        <Compass className="h-3.5 w-3.5" />
                        <span>Carretera / Acceso</span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-700">
                        {boletin.territorio.nombreViaMasCercana
                          ? `Acceso por ${boletin.territorio.nombreViaMasCercana}.`
                          : boletin.territorio.distanciaViaMetros > 1500
                          ? "Acceso alejado de carretera principal."
                          : "Vía principal cercana a la sede."}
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

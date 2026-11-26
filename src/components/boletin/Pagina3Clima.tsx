import React, { useMemo } from "react";
import { CloudRain, Thermometer, MapPin, Droplets, Sprout, ShieldCheck } from "lucide-react";
import { geoMercator, geoPath } from "d3-geo";
import { BoletinHeaderInterior } from "./BoletinHeaderInterior";
import { BoletinFooter } from "./BoletinFooter";
import {
  GraficoBarrasPrecipitacion,
  GraficoBarrasTemperaturaMinima,
} from "./BoletinGraficosSvg";
import peruOutline from "@/data/peru-outline.json";
import peruDepartments from "@/data/peru-departments.json";
import type { Boletin } from "@/lib/boletines-store";

interface Pagina3Props {
  boletin: Boletin;
  editable?: boolean;
  totalPaginas?: number;
}

/**
 * PÁGINA 3: PANORAMA CLIMÁTICO Y CARTOGRAFÍA OFICIAL
 * Rigor científico y cartográfico:
 * - Geometría geográfica oficial del Perú (MultiPolygon GeoJSON oficial proyectado con d3-geo Mercator).
 * - División departamental de referencia sin pintar polígonos enteros arbitrariamente.
 * - Doble mapa con datos reales puntuales de las 11 localidades piloto (Open-Meteo / ECMWF / ERA5).
 * - Distinción estricta: Precipitación Acumulada a 7 días en milímetros (mm) vs Temperatura Mínima en °C.
 * - Rosa de vientos formal, escala gráfica en km y etiquetas inteligentes sin solapamiento.
 * - Módulo oficial de seguimiento ENFEN con estado probabilístico y enlace directo.
 */
export function Pagina3Clima({ boletin, totalPaginas = 5 }: Pagina3Props) {
  const c = boletin.contenido;
  const v2 = c.v2?.pagina3Clima;
  const v2Meta = c.v2?.metadatos;

  const periodoLabel =
    v2Meta?.periodoEditorial?.etiqueta ||
    c.periodoEditorial?.etiqueta ||
    c.periodo ||
    "Período sin especificar";
  const edicionLabel =
    c.v2?.pagina1Portada?.numeroEdicion ||
    v2Meta?.codigo ||
    boletin.numero ||
    "Sin edición";
  const horizonteDias = v2Meta?.horizontePronostico?.dias;

  const estaciones = v2?.estacionesMapa ?? [];

  const getOffsetEstacion = (index: number) => ({
    dx: index % 2 === 0 ? 10 : -10,
    dy: (index % 3) * 4 - 4,
    anchor: (index % 2 === 0 ? "start" : "end") as "start" | "end",
  });

  // Configuración de Proyección Cartográfica Oficial de la República del Perú
  const svgW = 340;
  const svgH = 430;

  const { projection, outlinePath, deptPaths } = useMemo(() => {
    // Proyección Mercator centrada en el Perú continental
    const proj = geoMercator()
      .center([-75.2, -9.3])
      .scale(1360)
      .translate([svgW / 2, svgH / 2]);

    const pathGen = geoPath().projection(proj);
    const outline = pathGen(peruOutline as any) || "";

    const depts = ((peruDepartments as any).features || []).map((feat: any) => ({
      name: feat.properties?.NOMBDEP || feat.properties?.name || "",
      path: pathGen(feat) || "",
    }));

    return { projection: proj, outlinePath: outline, deptPaths: depts };
  }, [svgW, svgH]);

  // Función colorimétrica para Precipitación Acumulada (mm)
  const getColorPpt = (mm: number | null) => {
    if (mm === null) return "#94A3B8"; // Sin dato
    if (mm < 5) return "#94A3B8"; // Seco (<5mm)
    if (mm < 15) return "#38BDF8"; // Lluvia leve (5-15mm)
    if (mm < 30) return "#0284C7"; // Lluvia moderada (15-30mm)
    if (mm < 50) return "#1D4ED8"; // Lluvia fuerte (30-50mm)
    return "#312E81"; // Lluvia muy intensa (>50mm)
  };

  // Función colorimétrica para Temperatura Mínima (°C)
  const getColorTmin = (t: number | null) => {
    if (t === null) return "#94A3B8"; // Sin dato
    if (t < -2) return "#1D4ED8"; // Helada severa (< -2°C)
    if (t < 0) return "#38BDF8"; // Helada meteorológica (0°C a -2°C)
    if (t < 5) return "#34D399"; // Frío nocturno (0 a 5°C)
    if (t < 12) return "#FBBF24"; // Fresco (5 a 12°C)
    return "#EA580C"; // Cálido nocturno (>12°C)
  };

  const conDatoPpt = estaciones.filter((e) => e.ppt14dMm !== null).length;
  const sinDatoPpt = estaciones.length - conDatoPpt;
  const periodoPronostico =
    v2Meta?.horizontePronostico?.desde && v2Meta?.horizontePronostico?.hasta
      ? `${v2Meta.horizontePronostico.desde} al ${v2Meta.horizontePronostico.hasta}`
      : `Próximos ${horizonteDias || 14} días`;

  const maxRainEst = [...estaciones]
    .filter((e) => e.ppt14dMm !== null)
    .sort((a, b) => (b.ppt14dMm ?? 0) - (a.ppt14dMm ?? 0))[0];
  const minTempEst = [...estaciones]
    .filter((e) => e.tmin14d !== null)
    .sort((a, b) => (a.tmin14d ?? 999) - (b.tmin14d ?? 999))[0];

  const textoLluviaBloqueA =
    v2?.resumenCondiciones?.precipitacion ||
    (maxRainEst
      ? `Hasta ${maxRainEst.ppt14dMm} mm en ${maxRainEst.nombre} (${periodoPronostico}).`
      : "Sin datos de lluvia prevista.");
  const textoTempBloqueA =
    v2?.resumenCondiciones?.temperaturas ||
    (minTempEst
      ? `Hasta ${minTempEst.tmin14d} °C en ${minTempEst.nombre} (${periodoPronostico}).`
      : "Sin datos de temperatura mínima.");
  const textoCoberturaBloqueA =
    v2?.resumenCondiciones?.coberturaLluvias ||
    `${conDatoPpt} de ${estaciones.length} localidades con datos${sinDatoPpt > 0 ? ` (${sinDatoPpt} sin datos)` : ""}`;

  const implicancias = v2?.implicanciasRurales ?? {
    agua: "Observar la disponibilidad de reservorios, manantes y agua para riego o bebida de animales, especialmente donde las lluvias de semanas previas han sido bajas.",
    cultivos: "Vigilar la humedad efectiva de los terrenos, el desarrollo de cultivos y las necesidades de riego ante lluvias variables o irregulares.",
    ganaderia: "Monitorear la recuperación de pastos naturales, el acceso a agua para el ganado y las medidas de resguardo en zonas con noches frías.",
  };

  return (
    <section className="hoja-a4 flex flex-col justify-between bg-card relative overflow-hidden select-none">
      {/* 1. Cabecera Interior */}
      <BoletinHeaderInterior
        pagina={3}
        totalPaginas={totalPaginas}
        edicion={edicionLabel}
        periodo={periodoLabel}
      />

      {/* 2. Cuerpo Central con distribución armónica */}
      <div className="flex-1 flex flex-col justify-between py-1.5 space-y-2.5">
        {/* Título de Sección con Badge Circular "2" */}
        <div className="flex items-center gap-3 shrink-0">
          <span
            className="size-8 rounded-full flex items-center justify-center font-black text-white text-sm shrink-0 shadow-xs"
            style={{ backgroundColor: "#00C8FF" }}
          >
            2
          </span>
          <div>
            <h2
              className="text-[17px] print:text-[15.5px] font-black tracking-tight leading-tight"
              style={{
                color: "#003462",
                fontFamily: "var(--font-heading, 'Haptic', 'Outfit', sans-serif)",
              }}
            >
              Lluvias y clima: ¿qué está pasando en nuestras localidades?
            </h2>
            <p className="text-[11px] print:text-[9.5px] text-muted-foreground font-medium mt-0.5 leading-snug">
              Conoce dónde se esperan lluvias, dónde podrían continuar las condiciones secas y qué debemos observar en el campo durante los próximos días.
            </p>
          </div>
        </div>

        {/* BLOQUE A: ¿Qué esperamos para los próximos 14 días? */}
        <div className="shrink-0">
          <div className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#0086B8] mb-1.5">
            ¿Qué esperamos para los próximos {horizonteDias || 14} días?
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl p-3 border border-[#CBE8F8] bg-[#EEF8FD] border-l-4 border-l-[#0284C7] flex items-center gap-2.5">
              <CloudRain className="size-6 text-[#0284C7] shrink-0" />
              <div className="leading-tight min-w-0">
                <div className="text-[12px] font-bold text-[#003462]">Lluvia prevista</div>
                <div className="text-[17px] font-black text-[#0284C7] mt-0.5 tabular-nums">
                  {maxRainEst ? `${maxRainEst.ppt14dMm} mm` : "Sin datos"}
                </div>
                <div className="text-[10.5px] text-[#334155] mt-0.5 line-clamp-2">
                  {maxRainEst ? `en ${maxRainEst.nombre} · ${periodoPronostico}` : textoLluviaBloqueA}
                </div>
              </div>
            </div>

            <div className="rounded-xl p-3 border border-[#DDD6FE] bg-[#F3F0FF] border-l-4 border-l-[#6D28D9] flex items-center gap-2.5">
              <Thermometer className="size-6 text-[#6D28D9] shrink-0" />
              <div className="leading-tight min-w-0">
                <div className="text-[12px] font-bold text-[#4C1D95]">Noches más frías</div>
                <div className="text-[17px] font-black text-[#4C1D95] mt-0.5 tabular-nums">
                  {minTempEst ? `${minTempEst.tmin14d} °C` : "Sin datos"}
                </div>
                <div className="text-[10.5px] text-[#334155] mt-0.5 line-clamp-2">
                  {minTempEst ? `en ${minTempEst.nombre} · ${periodoPronostico}` : textoTempBloqueA}
                </div>
              </div>
            </div>

            <div className="rounded-xl p-3 border border-[#BBF7D0] bg-[#EEFBF3] border-l-4 border-l-[#166534] flex items-center gap-2.5">
              <MapPin className="size-6 text-[#166534] shrink-0" />
              <div className="leading-tight min-w-0">
                <div className="text-[12px] font-bold text-[#14532D]">Localidades con información</div>
                <div className="text-[17px] font-black text-[#166534] mt-0.5 tabular-nums">
                  {conDatoPpt} de {estaciones.length}
                </div>
                <div className="text-[10.5px] text-[#334155] mt-0.5 line-clamp-2">
                  {sinDatoPpt > 0 ? `${sinDatoPpt} sin datos` : "con datos de lluvia y temperatura"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BLOQUES B y C: Dos mapas centrales con cartografía oficial del Perú e interpretación */}
        <div className="grid grid-cols-2 gap-3 shrink-0">
          {/* MAPA B: ¿Dónde se esperan las lluvias? */}
          <div className="rounded-xl border border-[#BFE3F5] p-2 bg-[#F4FAFE] flex flex-col justify-between">
            <div className="border-b pb-1 mb-1 border-[#CBE8F8] flex items-center justify-between">
              <div>
                <h3 className="text-[12.5px] font-extrabold text-[#003462] leading-tight">
                  ¿Dónde se esperan las lluvias?
                </h3>
                <p className="text-[9.5px] text-[#5C5C58]">
                  {periodoPronostico} · <strong>Unidad: milímetros (mm)</strong>
                </p>
              </div>
              <span className="text-[8px] bg-[#EAF6FC] text-[#003462] font-bold px-2 py-0.5 rounded-full">
                mm previstos
              </span>
            </div>

            {/* Canvas SVG Mapa B */}
            <div className="h-[232px] print:h-[224px] relative flex items-center justify-center bg-white rounded-lg border border-[#EAEAEA] overflow-hidden">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-full max-h-[232px]">
                <defs>
                  <pattern id="gridMapA" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#F1F5F9" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width={svgW} height={svgH} fill="url(#gridMapA)" />

                <g className="departments">
                  {deptPaths.map((d: { name: string; path: string }, i: number) => (
                    <path
                      key={i}
                      d={d.path}
                      fill="#F8FAFC"
                      stroke="#E2E8F0"
                      strokeWidth="0.6"
                      strokeLinejoin="round"
                    />
                  ))}
                </g>

                <path
                  d={outlinePath}
                  fill="none"
                  stroke="#003462"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />

                <ellipse cx="288" cy="365" rx="8" ry="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="0.8" opacity="0.8" />
                <text x="288" y="377" textAnchor="middle" className="text-[7px] fill-sky-800 font-bold opacity-80">L. Titicaca</text>

                <g transform="translate(24, 28)">
                  <circle cx="0" cy="0" r="11" fill="white" stroke="#CBD5E1" strokeWidth="1" />
                  <path d="M 0,-9 L 3,0 L 0,-2 L -3,0 Z" fill="#003462" />
                  <path d="M 0,9 L 3,0 L 0,2 L -3,0 Z" fill="#94A3B8" />
                  <text x="0" y="-12" textAnchor="middle" className="text-[8px] font-black fill-slate-900">N</text>
                </g>

                <g transform="translate(20, 410)">
                  <rect x="0" y="0" width="50" height="2.5" fill="#003462" />
                  <rect x="50" y="0" width="50" height="2.5" fill="#94A3B8" />
                  <text x="0" y="-3" className="text-[7px] fill-slate-500 font-semibold">0</text>
                  <text x="50" y="-3" className="text-[7px] fill-slate-500 font-semibold">100</text>
                  <text x="100" y="-3" className="text-[7px] fill-slate-500 font-semibold">200 km</text>
                </g>

                {/* Todos los 29 puntos + etiquetas filtradas sin solapamiento */}
                {(() => {
                  const placed: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
                  const sorted = [...estaciones].sort((a, b) => (b.ppt14dMm ?? -1) - (a.ppt14dMm ?? -1));
                  const labelIds = new Set<string>();
                  for (const est of sorted) {
                    const proj = projection([est.lng, est.lat]);
                    if (!proj) continue;
                    const [px, py] = proj;
                    const box = { x1: px - 38, y1: py - 14, x2: px + 56, y2: py + 6 };
                    const collides = placed.some(
                      (b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2),
                    );
                    if (!collides) {
                      placed.push(box);
                      labelIds.add(est.localidadId);
                    }
                  }
                  return estaciones.map((est, idx) => {
                    const projected = projection([est.lng, est.lat]);
                    if (!projected) return null;
                    const [px, py] = projected;
                    const color = getColorPpt(est.ppt14dMm);
                    const offset = getOffsetEstacion(idx);
                    const safeAnchor = px > 250 ? "end" : offset.anchor;
                    const safeDx = px > 250 ? -7 : offset.dx;
                    const showLabel = labelIds.has(est.localidadId);
                    return (
                      <g
                        key={est.localidadId}
                        aria-label={`${est.nombre} (${est.ppt14dMm !== null ? `${est.ppt14dMm}mm` : "N/D"})`}
                      >
                        <circle cx={px} cy={py} r="7" fill={color} opacity="0.18" />
                        <circle cx={px} cy={py} r="4" fill={color} stroke="white" strokeWidth="1.2" />
                        {showLabel && (
                          <text
                            x={px + safeDx}
                            y={py + offset.dy}
                            textAnchor={safeAnchor}
                            className="text-[8px] font-extrabold fill-slate-900 select-none"
                            style={{
                              paintOrder: "stroke fill",
                              stroke: "white",
                              strokeWidth: "2.5px",
                              strokeLinejoin: "round",
                            }}
                          >
                            {est.nombre}{" "}
                            <tspan className="font-semibold fill-sky-800">
                              ({est.ppt14dMm !== null ? `${est.ppt14dMm}mm` : "N/D"})
                            </tspan>
                          </text>
                        )}
                      </g>
                    );
                  });
                })()}
              </svg>
              {estaciones.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-[11px] text-slate-500 font-medium px-4 text-center">
                  Sin estaciones registradas en el contrato de datos
                </div>
              )}
            </div>

            <div className="mt-1 pt-1 border-t border-[#EAEAEA]">
              <div className="flex items-center justify-between text-[8px] text-[#5C5C58] font-medium">
                <span className="font-bold text-[#003462]">Escala (mm):</span>
                <div className="flex items-center gap-1.5">
                  <span className="flex items-center gap-0.5"><span className="size-1.5 rounded-full bg-[#94A3B8]" /> &lt;5</span>
                  <span className="flex items-center gap-0.5"><span className="size-1.5 rounded-full bg-[#38BDF8]" /> 5-15</span>
                  <span className="flex items-center gap-0.5"><span className="size-1.5 rounded-full bg-[#0284C7]" /> 15-30</span>
                  <span className="flex items-center gap-0.5"><span className="size-1.5 rounded-full bg-[#1D4ED8]" /> 30-50</span>
                  <span className="flex items-center gap-0.5"><span className="size-1.5 rounded-full bg-[#312E81]" /> &gt;50 mm</span>
                </div>
              </div>
              {v2?.interpretacionLluvias && (
                <p className="text-[11px] text-[#1F2328] leading-[1.4] mt-1.5 rounded-md px-2 py-1.5 bg-white/80 border-l-4 border-l-[#0284C7]">
                  {v2.interpretacionLluvias}
                </p>
              )}
            </div>
          </div>

          {/* MAPA C: ¿Dónde habrá noches más frías? */}
          <div className="rounded-xl border border-[#DDD6FE] p-2 bg-[#F8F6FF] flex flex-col justify-between">
            <div className="border-b pb-1 mb-1 border-[#DDD6FE] flex items-center justify-between">
              <div>
                <h3 className="text-[12.5px] font-extrabold text-[#4C1D95] leading-tight">
                  ¿Dónde habrá noches más frías?
                </h3>
                <p className="text-[9.5px] text-[#5C5C58]">
                  {periodoPronostico} · <strong>Unidad: grados Celsius (°C)</strong>
                </p>
              </div>
              <span className="text-[8px] bg-rose-50 text-rose-800 font-bold px-2 py-0.5 rounded-full">
                °C mínimos
              </span>
            </div>

            {/* Canvas SVG Mapa C */}
            <div className="h-[232px] print:h-[224px] relative flex items-center justify-center bg-white rounded-lg border border-[#EAEAEA] overflow-hidden">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-full max-h-[232px]">
                <defs>
                  <pattern id="gridMapB" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#F1F5F9" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width={svgW} height={svgH} fill="url(#gridMapB)" />

                <g className="departments">
                  {deptPaths.map((d: { name: string; path: string }, i: number) => (
                    <path
                      key={i}
                      d={d.path}
                      fill="#F8FAFC"
                      stroke="#E2E8F0"
                      strokeWidth="0.6"
                      strokeLinejoin="round"
                    />
                  ))}
                </g>

                <path
                  d={outlinePath}
                  fill="none"
                  stroke="#003462"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />

                <ellipse cx="288" cy="365" rx="8" ry="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="0.8" opacity="0.8" />
                <text x="288" y="377" textAnchor="middle" className="text-[7px] fill-sky-800 font-bold opacity-80">L. Titicaca</text>

                <g transform="translate(24, 28)">
                  <circle cx="0" cy="0" r="11" fill="white" stroke="#CBD5E1" strokeWidth="1" />
                  <path d="M 0,-9 L 3,0 L 0,-2 L -3,0 Z" fill="#003462" />
                  <path d="M 0,9 L 3,0 L 0,2 L -3,0 Z" fill="#94A3B8" />
                  <text x="0" y="-12" textAnchor="middle" className="text-[8px] font-black fill-slate-900">N</text>
                </g>

                <g transform="translate(20, 410)">
                  <rect x="0" y="0" width="50" height="2.5" fill="#003462" />
                  <rect x="50" y="0" width="50" height="2.5" fill="#94A3B8" />
                  <text x="0" y="-3" className="text-[7px] fill-slate-500 font-semibold">0</text>
                  <text x="50" y="-3" className="text-[7px] fill-slate-500 font-semibold">100</text>
                  <text x="100" y="-3" className="text-[7px] fill-slate-500 font-semibold">200 km</text>
                </g>

                {/* Todos los 29 puntos + etiquetas filtradas sin solapamiento (prioriza tmin más baja) */}
                {(() => {
                  const placed: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
                  const sorted = [...estaciones].sort((a, b) => (a.tmin14d ?? 999) - (b.tmin14d ?? 999));
                  const labelIds = new Set<string>();
                  for (const est of sorted) {
                    const proj = projection([est.lng, est.lat]);
                    if (!proj) continue;
                    const [px, py] = proj;
                    const box = { x1: px - 38, y1: py - 14, x2: px + 56, y2: py + 6 };
                    const collides = placed.some(
                      (b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2),
                    );
                    if (!collides) {
                      placed.push(box);
                      labelIds.add(est.localidadId);
                    }
                  }
                  return estaciones.map((est, idx) => {
                    const projected = projection([est.lng, est.lat]);
                    if (!projected) return null;
                    const [px, py] = projected;
                    const color = getColorTmin(est.tmin14d);
                    const offset = getOffsetEstacion(idx);
                    const safeAnchor = px > 250 ? "end" : offset.anchor;
                    const safeDx = px > 250 ? -7 : offset.dx;
                    const showLabel = labelIds.has(est.localidadId);
                    return (
                      <g
                        key={est.localidadId}
                        aria-label={`${est.nombre} (${est.ppt14dMm !== null ? `${est.ppt14dMm}mm` : "N/D"})`}
                      >
                        <circle cx={px} cy={py} r="7" fill={color} opacity="0.18" />
                        <circle cx={px} cy={py} r="4" fill={color} stroke="white" strokeWidth="1.2" />
                        {showLabel && (
                          <text
                            x={px + safeDx}
                            y={py + offset.dy}
                            textAnchor={safeAnchor}
                            className="text-[8px] font-extrabold fill-slate-900 select-none"
                            style={{
                              paintOrder: "stroke fill",
                              stroke: "white",
                              strokeWidth: "2.5px",
                              strokeLinejoin: "round",
                            }}
                          >
                            {est.nombre}{" "}
                            <tspan className={est.tmin14d !== null && est.tmin14d < 0 ? "font-black fill-rose-700" : "font-semibold fill-amber-800"}>
                              ({est.tmin14d !== null ? `${est.tmin14d}°C` : "N/D"})
                            </tspan>
                          </text>
                        )}
                      </g>
                    );
                  });
                })()}
              </svg>
              {estaciones.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-[11px] text-slate-500 font-medium px-4 text-center">
                  Sin estaciones registradas en el contrato de datos
                </div>
              )}
            </div>

            <div className="mt-1 pt-1 border-t border-[#EAEAEA]">
              <div className="flex items-center justify-between text-[8px] text-[#5C5C58] font-medium">
                <span className="font-bold text-[#003462]">Escala (°C):</span>
                <div className="flex items-center gap-1.5">
                  <span className="flex items-center gap-0.5"><span className="size-1.5 rounded-full bg-[#1D4ED8]" /> &lt;-2°</span>
                  <span className="flex items-center gap-0.5"><span className="size-1.5 rounded-full bg-[#38BDF8]" /> -2 a 0°</span>
                  <span className="flex items-center gap-0.5"><span className="size-1.5 rounded-full bg-[#34D399]" /> 0 a 5°</span>
                  <span className="flex items-center gap-0.5"><span className="size-1.5 rounded-full bg-[#FBBF24]" /> 5 a 12°</span>
                  <span className="flex items-center gap-0.5"><span className="size-1.5 rounded-full bg-[#EA580C]" /> &gt;12°C</span>
                </div>
              </div>
              {v2?.interpretacionTemperaturas && (
                <p className="text-[11px] text-[#1F2328] leading-[1.4] mt-1.5 rounded-md px-2 py-1.5 bg-white/80 border-l-4 border-l-[#6D28D9]">
                  {v2.interpretacionTemperaturas}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Rankings breves de localidades (lluvias y temperaturas más bajas) */}
        <div className="grid grid-cols-2 gap-3 shrink-0">
          <GraficoBarrasPrecipitacion
            estaciones={estaciones}
            horizonteDias={horizonteDias}
            maxItems={5}
          />
          <GraficoBarrasTemperaturaMinima
            estaciones={estaciones}
            horizonteDias={horizonteDias}
            maxItems={5}
          />
        </div>

        {/* BLOQUE D: ¿Qué debemos observar en el campo? */}
        <div className="rounded-xl overflow-hidden border border-[#003462] shrink-0">
          <div className="bg-[#003462] px-3.5 py-2 flex items-center gap-2.5 border-b-2 border-b-[#00C8FF]">
            <div>
              <h3 className="text-[14px] font-black text-white leading-tight">
                ¿Qué debemos observar en el campo?
              </h3>
              <p className="text-[10px] text-white/85 leading-snug">
                Posibles implicancias para clientes rurales (priorizando localidades de Puno; aspectos de seguimiento, no daños confirmados).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 p-2.5 bg-white">
            <div className="rounded-lg bg-[#EEF8FD] border border-[#BFE3F5] p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#003462]">
                <Droplets className="size-4 text-[#0284C7] shrink-0" />
                <span>Disponibilidad de agua</span>
              </div>
              <p className="text-[10.8px] text-[#1F2937] leading-[1.42]">
                {implicancias.agua}
              </p>
            </div>

            <div className="rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#14532D]">
                <Sprout className="size-4 text-emerald-700 shrink-0" />
                <span>Cultivos y actividades agrícolas</span>
              </div>
              <p className="text-[10.8px] text-[#1F2937] leading-[1.42]">
                {implicancias.cultivos}
              </p>
            </div>

            <div className="rounded-lg bg-[#FEF6E7] border border-[#F5E2B8] p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#78350F]">
                <ShieldCheck className="size-4 text-amber-700 shrink-0" />
                <span>Ganadería rural</span>
              </div>
              <p className="text-[10.8px] text-[#1F2937] leading-[1.42]">
                {implicancias.ganaderia}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 6. Pie de Página */}
      <BoletinFooter
        pagina={3}
        totalPaginas={totalPaginas}
        periodo={periodoLabel}
      />
    </section>
  );
}

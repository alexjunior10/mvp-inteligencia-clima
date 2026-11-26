import {
  CloudSun,
  CloudRain,
  Droplets,
  Snowflake,
  MapPin,
  Sprout,
} from "lucide-react";
import { FlorAndina } from "./FlorAndina";
import { TramaAndina } from "./TramaAndina";
import { BoletinFooter } from "./BoletinFooter";
import { LogoCajaLosAndes } from "./LogoCajaLosAndes";
import { resolverImagenNoticia } from "./Pagina5Actualidad";
import type { Boletin } from "@/lib/boletines-store";
import type { PortadaEditorialContract } from "@/lib/boletin-editorial-contract";

interface Pagina1Props {
  boletin: Boletin;
  editable?: boolean;
  onChange?: (campo: string, valor: string) => void;
  mostrarNoticiaDestacada?: boolean;
  contratoEditorial?: PortadaEditorialContract;
  totalPaginas?: number;
}

const AZUL_LOS_ANDES = "#003462";
const CELESTE_LOS_ANDES = "#00C8FF";
const CELESTE_TEXTO = "#0086B8"; // Celeste oscurecido solo para texto sobre fondo blanco (contraste AA)

/** Tamaño del titular según su longitud, para conservar presencia editorial sin desbordar. */
function tamanoTitular(texto: string): number {
  const n = texto.length;
  if (n <= 48) return 42;
  if (n <= 70) return 36;
  if (n <= 100) return 30;
  return 26;
}

/**
 * Extracto fiel del texto original: conserva frases completas hasta ~maxCaracteres
 * (equivale a dos líneas). Si la primera frase ya excede el límite, corta en el último
 * espacio y añade puntos suspensivos. Nunca reescribe ni añade contenido.
 */
function extractoEnFrases(texto: string | undefined, maxCaracteres = 150): string {
  const limpio = (texto || "").replace(/\s+/g, " ").trim();
  if (limpio.length <= maxCaracteres) return limpio;
  const frases = limpio.match(/[^.!?]+[.!?]+(\s|$)/g) || [];
  let acumulado = "";
  for (const f of frases) {
    if ((acumulado + f).trim().length > maxCaracteres) break;
    acumulado += f;
  }
  if (acumulado.trim()) return acumulado.trim();
  const corte = limpio.slice(0, maxCaracteres);
  return corte.slice(0, corte.lastIndexOf(" ")).replace(/[,;:]$/, "") + "…";
}

/** Dominio legible de una URL (para lectores de la versión impresa). */
function dominioDe(url?: string): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/**
 * PÁGINA 1: PORTADA EDITORIAL ANDES CLIMA (A4 EXACTO)
 * Composición editorial sobria (no dashboard):
 * 1. Cabecera institucional en franja Celeste Los Andes (#00C8FF) con logotipo blanco oficial,
 *    nombre del boletín y bloque de edición/periodo/emisión con jerarquía clara.
 * 2. Fotografía protagonista elástica (absorbe el espacio libre de la hoja) con acento Flor Andina,
 *    degradado azul institucional sutil y titular con aire respecto al borde inferior.
 * 3. Franja de cuatro temas sobre fondo blanco, sin cajas ni patrones.
 * 4. Noticia destacada opcional (solo si existe y es verificable) con miniatura 4:3 y titular completo.
 * 5. Pie de página institucional unificado con folio 1/5.
 */
export function Pagina1Portada({
  boletin,
  editable = false,
  onChange,
  mostrarNoticiaDestacada = true,
  contratoEditorial,
  totalPaginas = 5,
}: Pagina1Props) {
  const c = boletin.contenido;
  const v2 = c.v2;
  const v2Meta = v2?.metadatos;
  const v2Portada = v2?.pagina1Portada;

  // Resolver contrato v2 o props explícitos sin inyectar datos de demostración
  const periodoTexto =
    v2Meta?.periodoEditorial?.etiqueta ||
    c.periodoEditorial?.etiqueta ||
    c.periodo ||
    "Período sin especificar";
  const fechaEmisionTexto =
    v2Meta?.fechaCorteDatos ||
    boletin.generado ||
    "Sin fecha de emisión";

  const noticiaV2 = v2Portada?.noticiaDestacada ?? null;
  const noticiaLegacy = contratoEditorial?.datosVerificados?.noticiaDestacada ?? null;
  const noticia = noticiaV2
    ? {
        titularOriginal: noticiaV2.titular,
        resumenFuente: noticiaV2.resumen,
        categoria: noticiaV2.categoria,
        imagenUrl: noticiaV2.imagen,
        mostrarComoDestacada: true,
        fuente: {
          nombre: noticiaV2.fuente,
          fechaPublicacion: noticiaV2.fechaPublicacion,
          url: noticiaV2.enlaceOficial,
          estadoVerificacion:
            noticiaV2.estadoRevision === "Vigente" ? ("VERIFICADO" as const) : ("PENDIENTE" as const),
        },
      }
    : noticiaLegacy;

  // La noticia solo se publica si existe, está habilitada y su fuente está verificada.
  const tieneNoticia =
    mostrarNoticiaDestacada &&
    (contratoEditorial ? contratoEditorial.mostrarNoticiaDestacada !== false : true) &&
    Boolean(noticia) &&
    noticia!.mostrarComoDestacada !== false &&
    noticia!.fuente.estadoVerificacion === "VERIFICADO";

  // Extraer número de edición limpio (ej: "N.° 45")
  const numeroEdicionVisual =
    v2Portada?.numeroEdicion ||
    v2Meta?.codigo ||
    contratoEditorial?.datosVerificados?.codigoEdicion ||
    (boletin.numero
      ? boletin.numero.includes("N.°")
        ? boletin.numero
        : `N.° ${boletin.numero}`
      : "Sin edición");

  // Subtítulo del período analizado
  const subtituloRango =
    v2Portada?.subtituloPeriodo ||
    contratoEditorial?.datosVerificados?.subtituloPeriodo ||
    (c.periodoEditorial?.desde && c.periodoEditorial?.hasta
      ? `${c.periodoEditorial.desde} al ${c.periodoEditorial.hasta}`
      : "Rango de fechas no especificado");

  const periodoLinea = periodoTexto.split("(")[0]?.trim() || "Período sin especificar";
  // Si la etiqueta ya trae un rango explícito de días, no se repite el subtítulo.
  const periodoYaTieneRango = /\d{1,2}\s*(de|al)\s*[a-záéíóú]+/i.test(periodoLinea);

  const titularActual =
    v2Portada?.titular ||
    "Perspectivas agroclimáticas";

  const fotoUrl =
    contratoEditorial?.datosVerificados?.fotografia?.url ||
    "/images/boletin/hero.jpg";
  const fotoAlt =
    contratoEditorial?.datosVerificados?.fotografia?.altText ||
    "Monitoreo agroclimático en los Andes del Perú";

  const resumenNoticiaDestacada =
    contratoEditorial?.editorialGemini?.resumenNoticiaDestacada ||
    noticia?.resumenFuente ||
    "";

  const dominioNoticia = noticia?.fuente?.url ? dominioDe(noticia.fuente.url) : null;

  const hallazgosPortada = (
    v2Portada?.hallazgosQuincena && v2Portada.hallazgosQuincena.length > 0
      ? v2Portada.hallazgosQuincena
      : (v2Portada?.ejesTematicos ?? []).slice(0, 3).map((eje, idx) => ({
          id: `eje-${idx}`,
          fenomeno: (eje.tema.toLowerCase().includes("sequ") || eje.tema.toLowerCase().includes("déficit")
            ? "Sequías"
            : eje.tema.toLowerCase().includes("lluv")
              ? "Lluvias"
              : eje.tema.toLowerCase().includes("helad") || eje.tema.toLowerCase().includes("mínim")
                ? "Heladas"
                : "General") as "Sequías" | "Lluvias" | "Heladas" | "General",
          titulo: eje.tema,
          resumenCorto: eje.resumenCorto,
        }))
  ).slice(0, 3);

  const enfoquePrincipal = v2Portada?.enfoquePrincipal ?? null;

  return (
    <section className="hoja-a4 hoja-portada h-[1123px] flex flex-col bg-white relative overflow-hidden select-none p-0">
      {/* 1. Cabecera Institucional en Celeste Los Andes (#00C8FF) Full-Bleed */}
      <header
        className="portada-header shrink-0 px-8 py-4 flex items-center text-white"
        style={{ backgroundColor: CELESTE_LOS_ANDES }}
      >
        {/* Logotipo oficial blanco de Caja Los Andes */}
        <LogoCajaLosAndes variant="horizontal" color="blanco" height={40} />

        {/* Nombre del boletín */}
        <div className="flex-1 min-w-0 pl-5 ml-5 border-l border-white/50">
          <h1
            className="text-[34px] font-black tracking-tight leading-none text-white"
            style={{
              fontFamily: "var(--font-heading, 'Haptic', 'Outfit', sans-serif)",
            }}
          >
            ANDES CLIMA
          </h1>
          <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-white mt-1.5 leading-none">
            Boletín agroclimático quincenal
          </p>
          <p className="text-[12.5px] text-white/95 font-medium leading-tight mt-1">
            Información para decisiones en el territorio
          </p>
        </div>

        {/* Edición, período y emisión */}
        <div className="shrink-0 text-right pl-6 flex flex-col items-end">
          <div
            className="text-[28px] font-black text-white leading-none tracking-tight"
            style={{ fontFamily: "var(--font-heading, 'Haptic', 'Outfit', sans-serif)" }}
          >
            {numeroEdicionVisual}
          </div>
          <div className="text-[13px] text-white font-bold leading-tight mt-1.5">
            {periodoLinea}
          </div>
          {!periodoYaTieneRango && (
            <div className="text-[12.5px] text-white/95 font-medium leading-tight">
              {subtituloRango}
            </div>
          )}
          <div className="text-[11.5px] text-white/90 font-medium leading-tight mt-1.5">
            Emisión: <span className="font-bold text-white">{fechaEmisionTexto}</span>
          </div>
        </div>
      </header>

      {/* 2. Fotografía protagonista elástica: ocupa todo el espacio que dejan los demás bloques */}
      <div className="relative w-full flex-1 min-h-[420px] overflow-hidden bg-slate-900">
        {/* Imagen Hero de Campo / Agricultor Peruano */}
        <img
          src={fotoUrl}
          alt={fotoAlt}
          className="absolute inset-0 w-full h-full object-cover object-center"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = "/images/boletin/hero.jpg";
          }}
        />

        {/* Acento Flor Andina (#FFD000) con margen seguro, sin competir con el titular */}
        <div className="absolute z-20 pointer-events-none" style={{ top: "22px", left: "32px" }}>
          <FlorAndina color="#FFD000" size={40} />
        </div>

        {/* Degradado azul institucional: sutil arriba, firme solo donde vive el texto */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, rgba(0,34,66,0.88) 0%, rgba(0,34,66,0.62) 24%, rgba(0,34,66,0.22) 46%, rgba(0,34,66,0) 66%)",
          }}
        />

        {/* Cintillo, titular, bajada y foco destacado del fenómeno */}
        <div className="absolute left-8 right-8 bottom-11 z-10 text-white flex items-end justify-between gap-6">
          <div className="flex-1 min-w-0">
            <span
              className="inline-block px-3 py-1 rounded-sm text-[11px] font-black uppercase tracking-[0.12em]"
              style={{ backgroundColor: CELESTE_LOS_ANDES, color: AZUL_LOS_ANDES }}
            >
              Coyuntura climática
            </span>

            <h2
              className="mt-3 font-black tracking-tight text-white max-w-[490px]"
              style={{
                fontFamily: "var(--font-heading, 'Haptic', 'Plus Jakarta Sans', sans-serif)",
                fontSize: `${tamanoTitular(titularActual)}px`,
                lineHeight: 1.08,
                textWrap: "balance",
                textShadow: "0 2px 18px rgba(0,20,45,0.55)",
              }}
            >
              {editable ? (
                <input
                  type="text"
                  value={titularActual}
                  onChange={(e) => onChange?.("titulo", e.target.value)}
                  className="w-full bg-black/40 border border-white/40 rounded px-2 py-1 text-white text-2xl"
                />
              ) : (
                titularActual
              )}
            </h2>
          </div>

          {/* Tarjeta de atención destacada y cobertura [D] */}
          {(() => {
            const topFila = v2?.pagina4Impacto?.filasTerritoriales?.[0];
            const locs = v2Meta?.cobertura?.localidadesEvaluadas ?? [];
            const disp = locs.filter((l) => l.estadoDato === "Disponible").length;
            const sinD = locs.filter((l) => l.estadoDato !== "Disponible").length;
            if (!topFila && locs.length === 0) return null;
            return (
              <div
                className="w-[225px] shrink-0 rounded-lg p-3.5 text-white border-l-4"
                style={{
                  backgroundColor: "rgba(0, 52, 98, 0.88)",
                  borderLeftColor: "#FFD000",
                }}
              >
                <div className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#00C8FF]">
                  Atención destacada
                </div>
                {topFila ? (
                  <>
                    <div className="text-sm font-black leading-tight mt-1">
                      {topFila.nombre} · {topFila.fenomeno}
                    </div>
                    <div className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[9.5px] font-extrabold bg-[#FFD000] text-[#003462]">
                      Nivel de atención: {topFila.nivelRiesgo}
                    </div>
                    <div className="text-[10px] text-white/85 mt-1.5 leading-snug line-clamp-2">
                      {topFila.indicadorFisico}
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-white/80 mt-1">Sin evento prioritario</div>
                )}
                {locs.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-white/20 text-[9.5px] text-white/90 tabular-nums">
                    Cobertura: <strong>{locs.length}</strong> loc. ({disp} con datos · {sinD} Sin datos)
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Guarda textil andina del manual de marca, como base de la fotografía */}
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <TramaAndina variant="banda" height={6} color={CELESTE_LOS_ANDES} opacity={0.9} />
        </div>
      </div>

      {/* 3. Franja editorial: Lo que debemos saber esta quincena (2 a 3 hallazgos dinámicos) */}
      <div className="shrink-0 px-8 py-4 bg-white border-b border-[#E5EEF5]">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <CloudSun className="size-[18px] shrink-0" style={{ color: CELESTE_TEXTO }} />
            <h3
              className="text-[15px] font-black tracking-tight uppercase"
              style={{
                color: AZUL_LOS_ANDES,
                fontFamily: "var(--font-heading, 'Haptic', 'Outfit', sans-serif)",
              }}
            >
              Lo que debemos saber esta quincena
            </h3>
          </div>
          {enfoquePrincipal && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF6FC] border border-[#CBE8F8] px-2.5 py-0.5 text-[10.5px] font-bold text-[#003462]">
              <MapPin className="size-3 text-[#0086B8]" />
              Enfoque principal: {enfoquePrincipal}
            </span>
          )}
        </div>

        {hallazgosPortada.length > 0 ? (
          <div
            className={`grid gap-3.5 ${
              hallazgosPortada.length === 1
                ? "grid-cols-1"
                : hallazgosPortada.length === 2
                  ? "grid-cols-2"
                  : "grid-cols-3"
            }`}
          >
            {hallazgosPortada.map((h, idx) => {
              const esSequia = h.fenomeno === "Sequías";
              const esLluvia = h.fenomeno === "Lluvias";
              const esHelada = h.fenomeno === "Heladas";
              const Icono = esSequia ? Droplets : esLluvia ? CloudRain : esHelada ? Snowflake : CloudSun;
              const cardBg = esSequia
                ? "#FEF6E7"
                : esLluvia
                  ? "#EEF8FD"
                  : esHelada
                    ? "#F3F0FF"
                    : "#F4F8FB";
              const cardBorder = esSequia
                ? "#F5E2B8"
                : esLluvia
                  ? "#CBE8F8"
                  : esHelada
                    ? "#DDD6FE"
                    : "#E5EEF5";
              const titleColor = esSequia
                ? "#78350F"
                : esHelada
                  ? "#4C1D95"
                  : AZUL_LOS_ANDES;
              const iconColor = esSequia
                ? "#B45309"
                : esLluvia
                  ? "#0284C7"
                  : esHelada
                    ? "#6D28D9"
                    : CELESTE_TEXTO;

              return (
                <div
                  key={h.id || `hallazgo-${idx}`}
                  className="min-w-0 rounded-xl border p-3.5"
                  style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                >
                  <div className="flex items-start gap-2.5">
                    <Icono className="size-5 shrink-0 mt-0.5" strokeWidth={2} style={{ color: iconColor }} />
                    <h4
                      className="text-[13.5px] font-black leading-snug tracking-tight"
                      style={{ color: titleColor }}
                    >
                      {h.titulo}
                    </h4>
                  </div>
                  <p className="mt-1.5 text-[11.5px] leading-[1.45] text-slate-700 line-clamp-3">
                    {h.resumenCorto}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-[12px] text-slate-500 italic">
            Sin hallazgos adicionales con respaldo de datos para esta quincena.
          </p>
        )}
      </div>

      {/* 4. Actualidad del campo (1 sola noticia agropecuaria verificable, sin contenido ficticio) */}
      <div className="shrink-0 px-8 pt-4">
        {tieneNoticia && noticia ? (
          <div className="flex gap-5 items-stretch pt-1">
            {/* Miniatura 4:3 */}
            <div className="w-[228px] h-[165px] shrink-0 rounded-md overflow-hidden bg-slate-100">
              <img
                src={resolverImagenNoticia(
                  {
                    imagen: noticia.imagenUrl,
                    titular: noticia.titularOriginal,
                    resumen: resumenNoticiaDestacada,
                    fuente: noticia.fuente.nombre,
                  },
                  0
                )}
                alt={noticia.titularOriginal}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = "/images/boletin/altoandino.jpg";
                }}
              />
            </div>

            <div className="flex-1 min-w-0 flex flex-col">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-[3px] rounded-full text-[10.5px] font-black uppercase tracking-[0.08em] text-white"
                  style={{ backgroundColor: "#1E6B3A" }}
                >
                  <Sprout className="size-3" />
                  Actualidad del campo
                </span>
                <span className="text-[11.5px] text-slate-500 font-medium leading-tight">
                  {noticia.fuente.nombre}
                  {noticia.fuente.fechaPublicacion ? ` · ${noticia.fuente.fechaPublicacion}` : ""}
                </span>
              </div>

              {/* Titular completo, sin truncar */}
              <h3
                className="mt-2 text-[20px] font-black leading-[1.18] tracking-tight"
                style={{
                  color: AZUL_LOS_ANDES,
                  fontFamily: "var(--font-heading, 'Haptic', 'Outfit', sans-serif)",
                  textWrap: "balance",
                }}
              >
                {noticia.titularOriginal}
              </h3>

              <p className="mt-2 text-[12.5px] leading-[1.48] text-slate-600 line-clamp-2">
                {extractoEnFrases(resumenNoticiaDestacada)}
              </p>

              {noticia.fuente.url && (
                <a
                  href={noticia.fuente.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-auto pt-1.5 text-[12px] font-bold hover:underline"
                  style={{ color: CELESTE_TEXTO }}
                >
                  Leer noticia completa{dominioNoticia ? ` · ${dominioNoticia}` : ""} ↗
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-3.5 flex items-center gap-3">
            <Sprout className="size-5 text-[#1E6B3A] shrink-0" />
            <div>
              <div className="text-[11px] font-black uppercase tracking-[0.08em] text-[#1E6B3A]">
                Actualidad del campo
              </div>
              <p className="text-[12px] text-slate-600 mt-0.5">
                Sin noticia agropecuaria reciente verificable para este período.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 5. Pie de Página Institucional Unificado */}
      <div className="shrink-0 px-8 pt-4 pb-4">
        <BoletinFooter
          pagina={1}
          totalPaginas={totalPaginas}
          periodo={periodoTexto}
        />
      </div>
    </section>
  );
}

import React from "react";
import { ExternalLink, ShieldCheck, Newspaper, Info } from "lucide-react";
import { BoletinHeaderInterior } from "./BoletinHeaderInterior";
import { BoletinFooter } from "./BoletinFooter";
import type { Boletin } from "@/lib/boletines-store";

interface Pagina5Props {
  boletin: Boletin;
  editable?: boolean;
  totalPaginas?: number;
}

export interface NoticiaCardItem {
  id: string;
  categoria: string;
  tipoFuente: "OFICIAL" | "PRENSA";
  fuente: string;
  titular: string;
  fechaPublicacion: string;
  vigenciaFuente: string | null;
  proximaRevisionEditorial: string;
  estadoRevision: string;
  imagen?: string;
  resumen: string;
  relevanciaAgro: string;
  enlaceOficial: string;
}

const FOTOS_POR_TEMA = {
  apicultura: [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Beekeeper_keeping_bees.jpg?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Apis_mellifera_carnica_worker_honeycomb.jpg?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Apis_mellifera_Western_honey_bee.jpg?width=800",
  ],
  lluvias: [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Puente_Bolognesi_con_bastante_agua.jpg?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Desborde_de_rio.jpg?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Lluvia_en_Cusco.jpg?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Puente_Bolognesi_destruido.JPG?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Rio_Tumbes.jpg?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/R%C3%ADo_Piura_en_Piura.jpg?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/R%C3%ADo_R%C3%ADmac,_Lima_2021.jpg?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/RioRimac.jpg?width=800",
  ],
  heladas: [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Peruvian_peasant_with_alpaca.jpg?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Alpaca_Grazing_in_Salinas_y_Aguada_Blanca_National_Reserve.JPG?width=800",
  ],
  sequiaCalor: [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Altiplano_Peru.JPG?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Terrace_farming_in_the_Ande_mountains_Pisac_Peru.jpg?width=800",
  ],
  arroz: [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Cultivo_de_arroz.jpg?width=800",
  ],
  mercadosFrutas: [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Mercado_frutas_en_cuzco.jpg?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Fruta_verdura_supermercado_Lima.jpg?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Mercado_Central,_Puno,_Peru.JPG?width=800",
  ],
  ganado: [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Ganado_vacuno_en_Pampas-1.JPG?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Crianza_de_ganado_ovino.jpg?width=800",
  ],
  cultivos: [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Cultivo_de_papa_en_Puno.jpg?width=800",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Peru_terrace_farming.JPG?width=800",
  ],
};

function obtenerPoolPorTema(noticia: {
  titular: string;
  resumen?: string | undefined;
  fuente?: string | undefined;
}): string[] {
  const texto = `${noticia.titular} ${noticia.resumen || ""} ${noticia.fuente || ""}`.toLowerCase();

  if (/(ap[ií]col|abeja|miel|colmena)/.test(texto)) {
    return FOTOS_POR_TEMA.apicultura;
  }
  if (/(lluvia|precipitac|inundaci[oó]n|desborde|huaico|aniego|tormenta)/.test(texto)) {
    return FOTOS_POR_TEMA.lluvias;
  }
  if (/(arroz|arrocero)/.test(texto)) {
    return FOTOS_POR_TEMA.arroz;
  }
  if (/(fruta|hortaliza|inflaci[oó]n|precio|mercado|exportaci[oó]n)/.test(texto)) {
    return FOTOS_POR_TEMA.mercadosFrutas;
  }
  if (/(ganad|vacuno|ovino|leche|pecuario)/.test(texto)) {
    return FOTOS_POR_TEMA.ganado;
  }
  if (/(helada|fr[ií]o|descenso\s+nocturno|alpaca)/.test(texto)) {
    return FOTOS_POR_TEMA.heladas;
  }
  if (/(temperatura\s+diurna|calor|sequ[ií]a|d[eé]ficit\s+h[ií]drico|falta\s+de\s+lluvia)/.test(texto)) {
    return FOTOS_POR_TEMA.sequiaCalor;
  }
  return FOTOS_POR_TEMA.cultivos;
}

export function resolverImagenNoticia(
  noticia: { imagen?: string | undefined; titular: string; resumen?: string | undefined; fuente?: string | undefined },
  index = 0,
  usadas?: Set<string>
): string {
  const raw = (noticia.imagen || "").trim();
  if (raw && /^https?:\/\//i.test(raw) && !usadas?.has(raw)) {
    usadas?.add(raw);
    return raw;
  }

  const pool = obtenerPoolPorTema(noticia);
  for (let offset = 0; offset < pool.length; offset++) {
    const candidate = pool[(index + offset) % pool.length]!;
    if (!usadas?.has(candidate)) {
      usadas?.add(candidate);
      return candidate;
    }
  }

  const todasLasFotos = Object.values(FOTOS_POR_TEMA).flat();
  for (const fallback of todasLasFotos) {
    if (!usadas?.has(fallback)) {
      usadas?.add(fallback);
      return fallback;
    }
  }

  return pool[index % pool.length]!;
}

export function resolverMapaImagenesNoticias(
  noticias: Array<{
    id: string;
    imagen?: string | undefined;
    titular: string;
    resumen?: string | undefined;
    fuente?: string | undefined;
  }>
): Map<string, string> {
  const usadas = new Set<string>();
  const mapa = new Map<string, string>();
  noticias.forEach((n, idx) => {
    mapa.set(n.id, resolverImagenNoticia(n, idx, usadas));
  });
  return mapa;
}

function etiquetaCategoriaColoquial(cat: string): string {
  const c = (cat || "").toLowerCase();
  if (c.includes("aviso")) return "Aviso del clima";
  if (c.includes("boletin")) return "Orientación para el campo";
  if (c.includes("comunicado")) return "Comunicado oficial";
  if (c.includes("emergencia")) return "Reporte de campo";
  if (c.includes("nota")) return "Noticia del sector";
  return cat || "Actualidad";
}

function limpiarResumenNoticia(resumen: string, noticia: NoticiaCardItem): string {
  const limpio = (resumen || "")
    .replace(/^Cobertura de [^:]+:\s*/i, "")
    .replace(/\(emitido\)\.\s*/gi, "")
    .trim();
  if (!limpio || limpio.toLowerCase() === noticia.titular.trim().toLowerCase() || limpio.length < 110) {
    const base = limpio && limpio.toLowerCase() !== noticia.titular.trim().toLowerCase() ? limpio : noticia.titular.trim();
    const sufijo = ` Publicación emitida por ${noticia.fuente} el ${noticia.fechaPublicacion} para seguimiento preventivo en las zonas rurales atendidas.`;
    return `${base.replace(/\.$/, "")}.${sufijo}`;
  }
  return limpio;
}

function limpiarRelevanciaColoquial(texto: string): string {
  const raw = (texto || "").trim();
  if (!raw || /\(\+\d+\)|Documento rector|Estado temporal activo|Publicación aprobada con trazabilidad/i.test(raw)) {
    if (/Impacta\s+(\d+)\s+localidad/i.test(raw)) {
      const m = /Impacta\s+(\d+)\s+localidad/i.exec(raw);
      return `Abarca ${m?.[1] || "varias"} localidades de nuestra red de seguimiento.`;
    }
    return "Información útil para acompañar las decisiones de nuestros clientes.";
  }
  return raw;
}

function limpiarTextoAgendaColoquial(texto: string): string {
  return (texto || "")
    .replace(/Corte ERA5\s*\d{4}-\d{2}-\d{2}/gi, "Seguimiento reciente")
    .replace(/\([^)]*(?:30d|60d|90d):[^)]*\)/gi, "")
    .replace(/(?:·\s*)?\b\d+d:\s*[-+]?\d+(?:\.\d+)?%?/gi, "")
    .replace(/Seguimiento de Sequías/gi, "Atención por falta de lluvias")
    .replace(/\(\s*·?\s*\)/g, "")
    .replace(/\)\s*en\s+/gi, " en ")
    .replace(/\s+/g, " ")
    .trim();
}

export function BoletinNoticiaCard({
  noticia,
  expanded = false,
  index = 0,
  imagenResuelta,
}: {
  noticia: NoticiaCardItem;
  expanded?: boolean;
  index?: number;
  imagenResuelta?: string | undefined;
}) {
  const esOficial = noticia.tipoFuente === "OFICIAL";
  const imgSrc = imagenResuelta || resolverImagenNoticia(noticia, index);
  const categoriaLabel = etiquetaCategoriaColoquial(noticia.categoria);
  const resumenLimpio = limpiarResumenNoticia(noticia.resumen, noticia);
  const relevanciaLimpia = limpiarRelevanciaColoquial(noticia.relevanciaAgro);

  const cardBg = esOficial ? "#F4FAFE" : "#FAFBFD";
  const cardBorder = esOficial ? "#BFE3F5" : "#D6E2EE";
  const accentColor = esOficial ? "#0086B8" : "#003462";

  return (
    <div
      className="rounded-xl border overflow-hidden shadow-xs flex flex-col justify-between"
      style={{ backgroundColor: cardBg, borderColor: cardBorder }}
    >
      <div>
        {/* Imagen superior amplia y diferenciada por tema */}
        <div
          className={`relative w-full overflow-hidden bg-slate-200 ${
            expanded ? "h-[150px] print:h-[134px]" : "h-[126px] print:h-[112px]"
          }`}
        >
          <img
            src={imgSrc}
            alt={noticia.titular}
            className="w-full h-full object-cover object-center"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = "/images/boletin/campo.jpg";
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(to bottom, rgba(0,34,66,0.45) 0%, rgba(0,34,66,0.05) 55%, rgba(0,34,66,0.22) 100%)",
            }}
          />
          <div className="absolute top-2 left-2.5 right-2.5 flex items-center justify-between gap-1">
            <span className="text-[9.5px] font-extrabold uppercase tracking-wide text-[#003462] bg-white/95 px-2.5 py-0.5 rounded-full shadow-2xs">
              {categoriaLabel}
            </span>

            {esOficial ? (
              <span
                className="text-[9px] font-extrabold px-2.5 py-0.5 rounded-full text-white flex items-center gap-1 shadow-2xs"
                style={{ backgroundColor: "#15803D" }}
              >
                <ShieldCheck className="size-3" />
                Oficial
              </span>
            ) : (
              <span
                className="text-[9px] font-extrabold px-2.5 py-0.5 rounded-full text-white flex items-center gap-1 shadow-2xs"
                style={{ backgroundColor: "#003462" }}
              >
                <Newspaper className="size-3" />
                Prensa
              </span>
            )}
          </div>
        </div>

        <div className="p-3 print:p-2.5 space-y-1.5">
          {/* Fuente y fecha claras */}
          <div className="text-[10px] font-semibold" style={{ color: accentColor }}>
            {noticia.fuente}
            {noticia.fechaPublicacion ? ` · ${noticia.fechaPublicacion}` : ""}
          </div>

          {/* Titular */}
          <h3
            className={`font-black text-[#003462] leading-snug line-clamp-3 ${
              expanded ? "text-[14.5px] print:text-[13px]" : "text-[14px] print:text-[12.5px]"
            }`}
          >
            {noticia.titular}
          </h3>

          {/* Resumen limpio */}
          <p
            className={`text-slate-700 leading-[1.48] font-normal ${
              expanded
                ? "text-[12.8px] print:text-[11.2px] line-clamp-6"
                : "text-[11.8px] print:text-[10.8px] line-clamp-5"
            }`}
          >
            {resumenLimpio}
          </p>
        </div>
      </div>

      {/* Por qué importa en el campo y enlace */}
      <div
        className={`mx-3 mb-2.5 pt-2 border-t flex items-center justify-between gap-2 ${
          expanded ? "text-[10.8px] print:text-[9.5px]" : "text-[10px] print:text-[9px]"
        }`}
        style={{ borderColor: cardBorder }}
      >
        <div className={`text-slate-700 flex-1 ${expanded ? "line-clamp-3" : "line-clamp-2"}`}>
          <strong className="text-[#003462]">En el campo:</strong> {relevanciaLimpia}
        </div>
        {noticia.enlaceOficial ? (
          <a
            href={noticia.enlaceOficial}
            target="_blank"
            rel="noreferrer"
            className="font-bold flex items-center gap-1 hover:underline shrink-0"
            style={{ color: "#0086B8" }}
          >
            <span>Ver nota</span>
            <ExternalLink className="size-3" />
          </a>
        ) : (
          <span className="text-slate-400 shrink-0">Sin enlace</span>
        )}
      </div>
    </div>
  );
}

/**
 * PÁGINA 5: ACTUALIDAD, COYUNTURA Y ACCIONES RELEVANTES PARA EL AGRO
 * - Cuadrícula estricta de 2 columnas por 2 filas (máximo 4 noticias).
 * - Fotografías ampliadas con encuadre editorial y titulares jerarquizados.
 * - Distinción de fuentes mediante badges normativos: OFICIAL vs PRENSA.
 * - Enlaces directos a fuentes verificables.
 * - Directorio oficial de entidades técnicas al pie (SENAMHI, ENFEN, CENEPRED, MIDAGRI, INIA, INDECI).
 * - Calibrada para cubrir armónicamente la superficie A4 sin vacíos.
 */
export function Pagina5Actualidad({ boletin, totalPaginas }: Pagina5Props) {
  const c = boletin.contenido;
  const v2 = c.v2?.pagina5Actualidad;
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

  const noticias =
    v2?.noticias ??
    (c.noticiasRelevantes?.length
      ? c.noticiasRelevantes.map((n, idx) => ({
          id: n.id || `legacy_not_${idx}`,
          categoria: "Actualidad Climática",
          tipoFuente: "OFICIAL" as const,
          fuente: n.fuente || "Fuente no especificada",
          titular: n.titular,
          fechaPublicacion: n.fechaPublicacion || n.fecha || "Fecha no especificada",
          vigenciaFuente: n.periodoVigencia || null,
          proximaRevisionEditorial: "Por definir",
          estadoRevision: "Vigente" as const,
          imagen: "/images/boletin/campo.jpg",
          resumen: n.resumen,
          relevanciaAgro: n.relevanciaAgro || "En evaluación técnica.",
          enlaceOficial: n.enlaceOficial || "",
        }))
      : []);

  const agendaSeguimiento = v2?.agendaSeguimiento ?? [];
  const totalPaginasEfectivo = totalPaginas ?? (noticias.length > 4 ? 5 : 4);
  const tienePagina6 = totalPaginasEfectivo >= 5;
  const imagenesPorId = resolverMapaImagenesNoticias(noticias);

  return (
    <section className="hoja-a4 flex flex-col justify-between bg-card relative overflow-hidden select-none">
      {/* 1. Cabecera Interior */}
      <BoletinHeaderInterior
        pagina={4}
        totalPaginas={totalPaginasEfectivo}
        edicion={edicionLabel}
        periodo={periodoLabel}
      />

      {/* 2. Cuerpo Central con distribución armónica */}
      <div className="flex-1 flex flex-col justify-between py-2 space-y-3.5">
        {/* Título de Sección con Badge Circular "3" */}
        <div className="flex items-center gap-3 shrink-0">
          <span
            className="size-8 rounded-full flex items-center justify-center font-black text-white text-sm shrink-0 shadow-xs"
            style={{ backgroundColor: "#00C8FF" }}
          >
            3
          </span>
          <div>
            <h2
              className="text-lg print:text-base font-black tracking-tight"
              style={{
                color: "#003462",
                fontFamily: "var(--font-heading, 'Haptic', 'Outfit', sans-serif)",
              }}
            >
              Noticias del clima y del campo
            </h2>
            <p className="text-xs print:text-[10px] text-muted-foreground font-medium -mt-0.5">
              Avisos recientes, cobertura en medios y prioridades para acompañar a nuestros clientes
            </p>
          </div>
        </div>

        {/* 3. Cuadrícula de Noticias/Comunicados (primeras 4) */}
        {noticias.length > 0 ? (
          <div className="grid grid-cols-2 gap-3.5 flex-1">
            {noticias.slice(0, 4).map((noticia, idx) => (
              <BoletinNoticiaCard
                key={noticia.id}
                noticia={noticia}
                expanded={tienePagina6}
                index={idx}
                imagenResuelta={imagenesPorId.get(noticia.id)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-[#F4F8FB] border-l-4 border-[#003462] px-4 py-3 flex items-center gap-3 shrink-0">
            <Newspaper className="size-5 text-[#003462] shrink-0" />
            <div>
              <p className="text-xs font-bold text-[#003462]">
                No hay publicaciones recientes disponibles para este período
              </p>
              <p className="text-[10px] text-[#5C5C58] mt-0.5">
                Cuando existan comunicados o noticias vigentes del sector, aparecerán aquí automáticamente.
              </p>
            </div>
          </div>
        )}

        {/* Agenda de seguimiento quincenal */}
        <div className="rounded-xl border border-[#003462]/15 bg-[#F4F8FB] p-3 shrink-0 space-y-2">
          <div className="flex items-center justify-between border-b border-[#DCE8F2] pb-1.5">
            <div className="text-[11.5px] font-black uppercase tracking-wider text-[#003462]">
              ¿Dónde poner foco esta quincena?
            </div>
            <span className="text-[9.5px] text-[#0086B8] font-semibold">
              Prioridades de acompañamiento en campo
            </span>
          </div>
          {agendaSeguimiento.length > 0 ? (
            <div className="grid grid-cols-3 gap-2.5 text-[10.5px] text-[#1F2328]">
              {agendaSeguimiento.slice(0, 3).map((item, idx) => (
                <div key={`${item.prioridad}-${idx}`} className="bg-white rounded-lg border border-[#DCE8F2] border-t-2 border-t-[#00C8FF] p-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="inline-block rounded px-1.5 py-0.5 text-[9px] font-black bg-[#003462] text-white">
                      Prioridad {item.prioridad}
                    </span>
                    <span className="text-[9px] font-semibold text-[#0086B8] truncate">
                      {limpiarTextoAgendaColoquial(item.plazo)}
                    </span>
                  </div>
                  <div className="font-bold text-[#003462] leading-snug">
                    {item.territorio}
                  </div>
                  <div className="text-[10px] text-[#334155] leading-snug">
                    {limpiarTextoAgendaColoquial(item.accion)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-[10px] text-slate-500 italic">
              Sin hitos de seguimiento programados para este período.
            </div>
          )}
        </div>

        {/* Localidades prioritarias y calendario de revisión técnica (en Página 6 cuando hay >4 noticias) */}
        {!tienePagina6 && (() => {
          const filasPrio = (c.v2?.pagina4Impacto?.filasTerritoriales ?? []).slice(0, 6);
          const enfenRev = c.v2?.pagina3Clima?.bloqueEnfen?.proximaRevisionEditorial;
          return (
            <div className="flex-1 rounded-xl border border-[#EAEAEA] bg-white p-3.5 flex flex-col justify-between space-y-2 min-h-0">
              <div className="flex items-center justify-between border-b border-[#F1F1EF] pb-1.5">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#003462]">
                  Localidades Prioritarias y Calendario de Revisión
                </div>
                <div className="flex items-center gap-2 text-[9px] text-[#5C5C58] tabular-nums">
                  {v2Meta?.horizontePronostico && (
                    <span>
                      Pronóstico: <strong>{v2Meta.horizontePronostico.desde}</strong> a{" "}
                      <strong>{v2Meta.horizontePronostico.hasta}</strong>
                    </span>
                  )}
                  {enfenRev && (
                    <span className="rounded-full bg-[#EAF6FC] px-2 py-0.5 font-semibold text-[#003462]">
                      Próx. rev. ENFEN: {enfenRev}
                    </span>
                  )}
                </div>
              </div>

              {filasPrio.length > 0 ? (
                <table className="w-full text-left border-collapse text-[10px] print:text-[9px]">
                  <thead>
                    <tr className="bg-[#F4F8FB] text-[#003462] uppercase text-[8.5px] font-bold">
                      <th className="py-1.5 px-2">Localidad</th>
                      <th className="py-1.5 px-2">Oficina</th>
                      <th className="py-1.5 px-2">Fenómeno</th>
                      <th className="py-1.5 px-2">Criticidad</th>
                      <th className="py-1.5 px-2">Referencia temporal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F1EF]">
                    {filasPrio.map((f, i) => (
                      <tr key={`${f.localidadId}-${i}`}>
                        <td className="py-1.5 px-2 font-bold text-[#111111]">{f.nombre}</td>
                        <td className="py-1.5 px-2 text-[#5C5C58]">{f.oficina}</td>
                        <td className="py-1.5 px-2 text-[#1F2328]">{f.fenomeno}</td>
                        <td className="py-1.5 px-2 font-bold text-[#003462]">{f.nivelRiesgo}</td>
                        <td className="py-1.5 px-2 text-[#5C5C58] tabular-nums">{f.fechaCritica}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-[10px] text-[#787774] italic py-4 text-center">
                  Sin localidades prioritarias registradas en este corte.
                </div>
              )}

              <div className="rounded-lg bg-[#FAFAFA] px-3 py-2 text-[9px] text-[#5C5C58] flex items-center justify-between">
                <span>
                  <strong>Trazabilidad editorial:</strong> Edición {edicionLabel} · Cobertura{" "}
                  {v2Meta?.cobertura?.totalEvaluadas ?? 0} localidades evaluadas.
                </span>
                <span className="font-semibold text-[#003462]">
                  Revisión humana obligatoria (HITL)
                </span>
              </div>
            </div>
          );
        })()}

        {/* 4. Directorio de Fuentes Técnicas Oficiales (en Página 6 cuando hay >4 noticias) */}
        {!tienePagina6 && (
        <div
          className="rounded-xl border p-3.5 print:p-3 shrink-0 space-y-2 shadow-xs"
          style={{
            backgroundColor: "#F8FAFC",
            borderColor: "#E2E8F0",
          }}
        >
          <div className="flex items-center justify-between border-b pb-1.5 border-slate-200">
            <div className="flex items-center gap-2 text-xs print:text-[11px] font-bold text-slate-900">
              <Info className="size-3.5 text-sky-600" />
              <span>Directorio de Fuentes Técnicas Oficiales de la República del Perú</span>
            </div>
            <span className="text-[9.5px] print:text-[8.5px] text-muted-foreground font-medium">
              Datos verificables y de libre acceso ciudadano
            </span>
          </div>

          <div className="grid grid-cols-6 gap-2.5 text-center">
            <a
              href="https://www.senamhi.gob.pe"
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl border bg-white border-slate-200 hover:border-sky-400 transition-colors shadow-2xs"
            >
              <div className="text-xs print:text-[11px] font-black text-slate-900">SENAMHI</div>
              <div className="text-[8.5px] print:text-[8px] text-muted-foreground truncate">senamhi.gob.pe</div>
            </a>

            <a
              href="https://enfen.gob.pe"
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl border bg-white border-slate-200 hover:border-sky-400 transition-colors shadow-2xs"
            >
              <div className="text-xs print:text-[11px] font-black text-slate-900">ENFEN</div>
              <div className="text-[8.5px] print:text-[8px] text-muted-foreground truncate">enfen.gob.pe</div>
            </a>

            <a
              href="https://www.cenepred.gob.pe"
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl border bg-white border-slate-200 hover:border-sky-400 transition-colors shadow-2xs"
            >
              <div className="text-xs print:text-[11px] font-black text-slate-900">CENEPRED</div>
              <div className="text-[8.5px] print:text-[8px] text-muted-foreground truncate">cenepred.gob.pe</div>
            </a>

            <a
              href="https://www.gob.pe/midagri"
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl border bg-white border-slate-200 hover:border-sky-400 transition-colors shadow-2xs"
            >
              <div className="text-xs print:text-[11px] font-black text-slate-900">MIDAGRI</div>
              <div className="text-[8.5px] print:text-[8px] text-muted-foreground truncate">gob.pe/midagri</div>
            </a>

            <a
              href="https://www.gob.pe/inia"
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl border bg-white border-slate-200 hover:border-sky-400 transition-colors shadow-2xs"
            >
              <div className="text-xs print:text-[11px] font-black text-slate-900">INIA</div>
              <div className="text-[8.5px] print:text-[8px] text-muted-foreground truncate">gob.pe/inia</div>
            </a>

            <a
              href="https://www.gob.pe/indeci"
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl border bg-white border-slate-200 hover:border-sky-400 transition-colors shadow-2xs"
            >
              <div className="text-xs print:text-[11px] font-black text-slate-900">INDECI</div>
              <div className="text-[8.5px] print:text-[8px] text-muted-foreground truncate">gob.pe/indeci</div>
            </a>
          </div>
        </div>
        )}
      </div>

      {/* 5. Pie de Página */}
      <BoletinFooter
        pagina={4}
        totalPaginas={totalPaginasEfectivo}
        periodo={periodoLabel}
      />
    </section>
  );
}

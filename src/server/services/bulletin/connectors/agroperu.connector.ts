/**
 * Conector Especializado AGROPERÚ Informa — ANDES CLIMA (Entregable 3B)
 *
 * Capacidades:
 * 1. Detección de nuevas ediciones en https://www.agroperu.pe/informa/ediciones/ omitiendo ya procesadas.
 * 2. Descarga y extracción de texto PDF página por página (sin inventar contenido si requiere OCR).
 * 3. Segmentación individual de noticias, artículos, entrevistas y reportajes sin filtros rígidos por 29 localidades.
 * 4. Clasificación temática determinística en 7 categorías y trazabilidad de edición, páginas y PDF original.
 * 5. Marca `evaluacionIa: { estado: 'pendiente_evaluacion' }` para futura evaluación con Gemini en Entregable 4A.
 */

import zlib from 'node:zlib';
import { canonicalizeUrl, normalizePlainText, type RawExternalPublicationInput } from '../source-normalizer';
import {
  defaultFetchBuffer,
  defaultFetchText,
  parsePeruvianDateToIso,
  resolveAbsoluteUrl,
  stripHtmlTags,
  type ConnectorContext,
  type ConnectorFetchResult,
  type OfficialSourceConnector,
} from './types';

export const AGROPERU_EDICIONES_URL = 'https://www.agroperu.pe/informa/ediciones/';

export type AgroperuCategoriaTematica =
  | 'Clima y riesgos agroclimáticos'
  | 'Agricultura y cultivos'
  | 'Ganadería y actividad pecuaria'
  | 'Innovación y tecnología rural'
  | 'Comercialización y mercados'
  | 'Financiamiento y desarrollo rural'
  | 'Experiencias de productores';

export interface AgroperuEditionRef {
  editionKey: string;
  numeroEdicion: string;
  tituloEdicion: string;
  fechaEdicion: string; // YYYY-MM-DD
  fechaEdicionExtraida?: boolean;
  pdfUrl: string;
}

export interface PdfExtractedPage {
  pageNumber: number;
  text: string;
}

export interface AgroperuSegmentedArticle {
  titulo: string;
  paginaInicio: number;
  paginaFin: number;
  categoriaTematica: AgroperuCategoriaTematica;
  textoExtraido: string;
  resumen: string;
  cultivosActividades: string[];
  regionesMencionadas: string[];
}

export interface AgroperuConnectorContext extends ConnectorContext {
  extractPdfPages?: (pdfBuffer: Uint8Array) => Promise<PdfExtractedPage[]>;
}

/**
 * Detecta el catálogo de ediciones PDF desde el HTML de AGROPERÚ Informa.
 */
export function parseAgroperuEditionsCatalog(
  html: string,
  baseUrl = AGROPERU_EDICIONES_URL,
  refDate = new Date()
): AgroperuEditionRef[] {
  const editions: AgroperuEditionRef[] = [];
  const seenKeys = new Set<string>();

  const pdfLinkRegex = /<a\b[^>]*href=["']([^"']+\.pdf(?:\?[^"']*)?)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;

  while ((match = pdfLinkRegex.exec(html)) !== null && editions.length < 15) {
    const href = match[1];
    if (!href) continue;

    const pdfUrl = resolveAbsoluteUrl(href, baseUrl);
    const editionKey = canonicalizeUrl(pdfUrl);
    if (seenKeys.has(editionKey)) continue;
    seenKeys.add(editionKey);

    const anchorText = stripHtmlTags(match[2] || '');
    const contextSlice = stripHtmlTags(
      html.slice(Math.max(0, match.index - 250), Math.min(html.length, match.index + 450))
    );

    const numMatch =
      /(?:edici[oó]n|n[°º.]?\s*)\s*(\d{1,4})/i.exec(`${anchorText} ${contextSlice} ${pdfUrl}`);
    const numeroEdicion = numMatch ? `Edición N° ${numMatch[1]}` : 'Edición s/n';

    const dateMatch =
      /\b(\d{1,2}\s+de\s+[a-z]+\s+(?:de|del)?\s*\d{4}|\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})\b/i.exec(
        contextSlice
      );
    const fechaEdicion = parsePeruvianDateToIso(dateMatch?.[1], refDate);

    const tituloEdicion =
      anchorText.length >= 8 && !/^descargar|pdf$/i.test(anchorText)
        ? anchorText
        : `AGROPERÚ Informa ${numeroEdicion}`;

    editions.push({
      editionKey,
      numeroEdicion,
      tituloEdicion,
      fechaEdicion,
      fechaEdicionExtraida: Boolean(dateMatch?.[1]),
      pdfUrl,
    });
  }

  return editions;
}

const WINANSI_MAP: Record<number, string> = {
  0x80: '€',
  0x82: '‚',
  0x84: '„',
  0x85: '…',
  0x91: '‘',
  0x92: '’',
  0x93: '“',
  0x94: '”',
  0x95: '•',
  0x96: '–',
  0x97: '—',
};

function decodePdfLiteralString(raw: string): string {
  return raw
    .replace(/\\([0-7]{1,3})/g, (_m, oct: string) => {
      const code = parseInt(oct, 8);
      if (code === 0x1e) return 'fi';
      if (code === 0x1f) return 'fl';
      if (WINANSI_MAP[code]) return WINANSI_MAP[code]!;
      return String.fromCharCode(code);
    })
    .replace(/\u001e/g, 'fi')
    .replace(/\u001f/g, 'fl')
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, ' ')
    .replace(/\\t/g, ' ')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
}

const HEADER_FOOTER_LINE_PATTERNS: RegExp[] = [
  /^visita nuestra web\s*\|?\s*www\.agroperu\.pe$/i,
  /^www\.agroperu\.pe$/i,
  /^agroper[uú]\s+informa$/i,
  /^edici[oó]n\s*n[°º.]?\s*\d+$/i,
  /^\d{1,3}$/,
  /^p[aá]g(?:ina)?\.?\s*\d{1,3}$/i,
  /^revista\s+del\s+agro\s+peruano$/i,
  /^noviembre\s+\d{4}$/i,
  /^octubre\s+\d{4}$/i,
  /^@?agroperu/i,
  /^tel[eé]f(?:ono)?\.?[:\s]/i,
  /^informes?@agroperu\.pe/i,
];

function isBoilerplateLine(line: string): boolean {
  const trimmed = line.replace(/\s+/g, ' ').trim();
  if (trimmed.length <= 2) return true;
  if (/^[\W_]+$/.test(trimmed)) return true;
  return HEADER_FOOTER_LINE_PATTERNS.some((rx) => rx.test(trimmed));
}

function cleanPdfPageLines(rawText: string): string[] {
  return rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l.length > 0 && !isBoilerplateLine(l));
}

function looksLikeArticleHeadline(line: string): boolean {
  if (line.length < 18 || line.length > 135) return false;
  if (/^(?:ART[IÍ]CULO|ENTREVISTA|REPORTAJE|NOTICIA)\s*:/i.test(line)) return true;
  if (/^[a-z]/.test(line)) return false;
  if (/[;,]$/.test(line)) return false;
  const words = line.split(/\s+/);
  if (words.length < 3 || words.length > 18) return false;
  const upperRatio =
    (line.match(/[A-ZÁÉÍÓÚÑ]/g)?.length ?? 0) / Math.max(1, line.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, '').length);
  return upperRatio >= 0.45 || (!/[.]$/.test(line) && words.length >= 4 && words.length <= 14);
}

function extractTextFromPdfContentStream(content: string): string {
  const chunks: string[] = [];
  const btEtRegex = /BT([\s\S]*?)ET/g;
  let block: RegExpExecArray | null;

  while ((block = btEtRegex.exec(content)) !== null) {
    const inner = block[1] || '';
    const tjRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
    let tj: RegExpExecArray | null;
    while ((tj = tjRegex.exec(inner)) !== null) {
      chunks.push(decodePdfLiteralString(tj[1] || ''));
    }

    const tjArrRegex = /\[([\s\S]*?)\]\s*TJ/g;
    let tjArr: RegExpExecArray | null;
    while ((tjArr = tjArrRegex.exec(inner)) !== null) {
      const arrInner = tjArr[1] || '';
      const strRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
      let s: RegExpExecArray | null;
      const lineParts: string[] = [];
      while ((s = strRegex.exec(arrInner)) !== null) {
        lineParts.push(decodePdfLiteralString(s[1] || ''));
      }
      if (lineParts.length > 0) chunks.push(lineParts.join(''));
    }
  }

  return chunks.join('\n').replace(/[ \t]+/g, ' ').trim();
}

/**
 * Extractor ligero de páginas PDF desde buffer binario (soporta streams sin comprimir y FlateDecode).
 * Si el PDF es escaneado (sin capa de texto), retorna páginas vacías para activar `requiere_ocr`.
 */
export async function extractPdfPagesFromBuffer(pdfBuffer: Uint8Array): Promise<PdfExtractedPage[]> {
  const latin = Buffer.from(pdfBuffer).toString('latin1');
  const streamRegex = /<<([\s\S]*?)>>\s*stream\r?\n([\s\S]*?)endstream/g;
  const pages: PdfExtractedPage[] = [];
  let match: RegExpExecArray | null;
  let pageCounter = 0;

  while ((match = streamRegex.exec(latin)) !== null) {
    const dict = match[1] || '';
    const rawStreamLatin = match[2] || '';
    let streamText = rawStreamLatin;

    if (/\/FlateDecode/i.test(dict)) {
      try {
        const compressed = Buffer.from(rawStreamLatin.replace(/\r?\n$/, ''), 'latin1');
        streamText = zlib.inflateSync(compressed).toString('latin1');
      } catch {
        continue;
      }
    }

    if (!/\bBT\b[\s\S]*\bET\b/.test(streamText)) continue;
    const extracted = extractTextFromPdfContentStream(streamText);
    if (extracted.length > 0) {
      pageCounter++;
      pages.push({
        pageNumber: pageCounter,
        text: extracted,
      });
    }
  }

  return pages;
}

export function classifyAgroperuCategoria(texto: string): AgroperuCategoriaTematica {
  const t = normalizePlainText(texto);
  if (/(helada|sequia|lluvia|clima|fenomeno el nino|senamhi|cambio climatico|riesgo agroclimatico)/.test(t)) {
    return 'Clima y riesgos agroclimáticos';
  }
  if (/(ganado|alpaca|ovino|vacuno|leche|pecuario|forraje|pastizal|veterinari)/.test(t)) {
    return 'Ganadería y actividad pecuaria';
  }
  if (/(credito|financiamiento|agrobanco|seguro agrario|caja|desarrollo rural|inversion)/.test(t)) {
    return 'Financiamiento y desarrollo rural';
  }
  if (/(precio|mercado|exportacion|comercializacion|arancel|acopio|venta)/.test(t)) {
    return 'Comercialización y mercados';
  }
  if (/(innovacion|tecnologia|riego tecnificado|dron|inia|semilla certificada|digital)/.test(t)) {
    return 'Innovación y tecnología rural';
  }
  if (/(productor|testimonio|entrevista|asociacion|cooperativa|comunidad)/.test(t)) {
    return 'Experiencias de productores';
  }
  return 'Agricultura y cultivos';
}

const CULTIVOS_DICT = [
  'papa',
  'quinua',
  'café',
  'cafe',
  'cacao',
  'maíz',
  'maiz',
  'arroz',
  'palta',
  'uva',
  'mango',
  'plátano',
  'platano',
  'cebada',
  'avena',
  'trigo',
  'ganado',
  'alpaca',
  'ovino',
  'vacuno',
];

const REGIONES_DICT = [
  'Puno',
  'Cusco',
  'Ayacucho',
  'Huancavelica',
  'Junín',
  'Huánuco',
  'Cajamarca',
  'Pasco',
  'Apurímac',
  'Arequipa',
  'Ancash',
  'Piura',
  'Lambayeque',
  'La Libertad',
  'San Martín',
  'Amazonas',
  'Nacional',
];

/**
 * Segmenta páginas extraídas en artículos completos (reconstruyendo continuaciones entre páginas,
 * eliminando encabezados/pies repetidos y deduplicando por título normalizado).
 * No descarta artículos que no mencionen las 29 localidades.
 */
export function segmentArticlesFromPages(pages: PdfExtractedPage[]): AgroperuSegmentedArticle[] {
  const articles: AgroperuSegmentedArticle[] = [];
  const seenTitles = new Set<string>();

  for (const page of pages) {
    const cleanedLines = cleanPdfPageLines(page.text);
    const clean = cleanedLines.join('\n').trim();
    if (clean.length < 30) continue;

    // Preservar separación explícita si el PDF tiene marcadores ARTÍCULO/ENTREVISTA/REPORTAJE/NOTICIA o párrafos dobles cortos
    const hasExplicitMarkers = /^(?:ART[IÍ]CULO|ENTREVISTA|REPORTAJE|NOTICIA)\s*:/im.test(page.text);
    const blocks = hasExplicitMarkers
      ? page.text
          .split(/\n{2,}|(?=^(?:ART[IÍ]CULO|ENTREVISTA|REPORTAJE|NOTICIA)\s*:)/im)
          .map((b) => cleanPdfPageLines(b).join('\n').trim())
          .filter((b) => b.length >= 25)
      : [clean];

    for (const seg of blocks) {
      const lines = seg
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && !isBoilerplateLine(l));
      if (lines.length === 0) continue;

      const firstHeadlineIdx = lines.findIndex((l) => looksLikeArticleHeadline(l));
      const hasNewHeadline = firstHeadlineIdx !== -1 && firstHeadlineIdx <= 2;

      // Si no hay titular nuevo y existe un artículo previo en la página anterior, reconstruir como continuación
      const prev = articles[articles.length - 1];
      if (!hasNewHeadline && !hasExplicitMarkers && prev && page.pageNumber === prev.paginaFin + 1) {
        const extraBody = lines.join(' ').trim();
        prev.paginaFin = page.pageNumber;
        prev.textoExtraido = `${prev.textoExtraido}\n${extraBody}`;
        if (prev.resumen.length < 260) {
          prev.resumen = `${prev.resumen} ${extraBody}`.replace(/\s+/g, ' ').trim().slice(0, 320);
        }
        const combinedNorm = normalizePlainText(`${prev.titulo} ${prev.textoExtraido}`);
        prev.cultivosActividades = Array.from(
          new Set(CULTIVOS_DICT.filter((c) => combinedNorm.includes(normalizePlainText(c))))
        );
        const reg = REGIONES_DICT.filter((r) => combinedNorm.includes(normalizePlainText(r)));
        prev.regionesMencionadas = reg.length > 0 ? reg : ['Nacional / Sectorial'];
        prev.categoriaTematica = classifyAgroperuCategoria(`${prev.titulo} ${prev.textoExtraido}`);
        continue;
      }

      const headlineIdx = hasNewHeadline ? firstHeadlineIdx : 0;
      const rawTitle = (lines[headlineIdx] || seg.slice(0, 90))
        .replace(/^(?:ART[IÍ]CULO|ENTREVISTA|REPORTAJE|NOTICIA)\s*:\s*/i, '')
        .replace(/\s+/g, ' ')
        .trim();

      // Descartar bloques sin titular editorial real (números, URLs, avisos comerciales, directorio)
      if (rawTitle.length < 14 || isBoilerplateLine(rawTitle)) continue;
      if (!hasExplicitMarkers && seg.length < 120) continue;
      if (/director-fundador|escr[ií]benos por whatsapp|venta de drones|repuestos\s+posventa/i.test(seg)) {
        continue;
      }

      const titulo = rawTitle.slice(0, 140);
      const titleKey = normalizePlainText(titulo).slice(0, 80);
      if (seenTitles.has(titleKey)) continue;
      seenTitles.add(titleKey);

      const bodyLines = lines.slice(headlineIdx + 1);
      const body = bodyLines.join(' ').replace(/\s+/g, ' ').trim() || seg.replace(/\s+/g, ' ').trim();

      const bodyNorm = normalizePlainText(`${titulo} ${body}`);
      const cultivos = Array.from(
        new Set(CULTIVOS_DICT.filter((c) => bodyNorm.includes(normalizePlainText(c))))
      );
      const regiones = REGIONES_DICT.filter((r) => bodyNorm.includes(normalizePlainText(r)));

      articles.push({
        titulo,
        paginaInicio: page.pageNumber,
        paginaFin: page.pageNumber,
        categoriaTematica: classifyAgroperuCategoria(`${titulo} ${body}`),
        textoExtraido: seg,
        resumen: body.slice(0, 320),
        cultivosActividades: cultivos,
        regionesMencionadas: regiones.length > 0 ? regiones : ['Nacional / Sectorial'],
      });
    }
  }

  return articles;
}

export class AgroperuConnector implements OfficialSourceConnector {
  readonly fuenteId = 'agroperu_informa';
  private readonly catalogUrl: string;

  constructor(catalogUrl = AGROPERU_EDICIONES_URL) {
    this.catalogUrl = catalogUrl;
  }

  async fetchLatest(ctx: AgroperuConnectorContext = {}): Promise<ConnectorFetchResult> {
    const refDate = ctx.fechaReferencia ?? new Date();
    const fetchText = ctx.fetchText ?? defaultFetchText;
    const fetchBuffer = ctx.fetchBuffer ?? defaultFetchBuffer;
    const extractPdfPages = ctx.extractPdfPages ?? extractPdfPagesFromBuffer;
    const processed = ctx.processedEditionKeys ?? new Set<string>();

    try {
      const catalogHtml = await fetchText(this.catalogUrl, ctx.timeoutMs);
      let editions = parseAgroperuEditionsCatalog(catalogHtml, this.catalogUrl, refDate);
      const items: RawExternalPublicationInput[] = [];

      // Si /informa/ediciones/ enlaza a páginas de edición WordPress (ej. /agroperu-informa-edicion-n-74/)
      let latestEditionLabel = 'Edición vigente';
      if (editions.length === 0 && !ctx.fetchText) {
        const edPageMatch =
          /<a\b[^>]*href=["'](https?:\/\/www\.agroperu\.pe\/agroperu-informa-edicion-n-(\d+)\/?)["'][^>]*>/i.exec(
            catalogHtml
          );
        if (edPageMatch?.[1]) {
          latestEditionLabel = `Edición N° ${edPageMatch[2]}`;
          const edHtml = await fetchText(edPageMatch[1], ctx.timeoutMs).catch(() => '');
          if (edHtml) {
            editions = parseAgroperuEditionsCatalog(edHtml, edPageMatch[1], refDate);
          }
        }
      }

      for (const ed of editions) {
        if (processed.has(ed.editionKey)) {
          continue; // Evitar reprocesar ediciones ya registradas
        }

        const pdfBuffer = await fetchBuffer(ed.pdfUrl, ctx.timeoutMs);
        const pages = await extractPdfPages(pdfBuffer);
        const totalChars = pages.reduce((acc, p) => acc + p.text.trim().length, 0);

        // Si el catálogo HTML no incluyó fecha exacta, detectar mes/año impreso dentro del PDF (ej. "Edición 74, octubre 2026")
        let fechaEdicionFinal = ed.fechaEdicion;
        let fechaEdicionFuente: 'catalogo_html' | 'pdf_colofon' | 'fallback_consulta' =
          ed.fechaEdicionExtraida ? 'catalogo_html' : 'fallback_consulta';
        let fechaEdicionTexto: string | null = null;
        if (!ed.fechaEdicionExtraida && pages.length > 0) {
          const sampleText = pages.slice(0, 15).map((p) => p.text).join('\n');
          const monthMap: Record<string, string> = {
            enero: '01', febrero: '02', marzo: '03', abril: '04', mayo: '05', junio: '06',
            julio: '07', agosto: '08', septiembre: '09', setiembre: '09', octubre: '10',
            noviembre: '11', diciembre: '12',
          };
          const pdfDateMatch =
            /(?:edici[oó]n\s*(?:n[°º.]?\s*)?\d+\s*[,·\-–]\s*|\b)(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\s+(?:de\s+)?(20\d{2})\b/i.exec(
              sampleText
            );
          if (pdfDateMatch?.[1] && pdfDateMatch?.[2]) {
            const mm = monthMap[pdfDateMatch[1].toLowerCase()];
            if (mm) {
              fechaEdicionFinal = `${pdfDateMatch[2]}-${mm}-01`;
              fechaEdicionFuente = 'pdf_colofon';
              fechaEdicionTexto = `${pdfDateMatch[1].toLowerCase()} ${pdfDateMatch[2]}`;
            }
          }
        }

        if (pages.length === 0 || totalChars < 40) {
          // PDF sin capa de texto legible: no inventar contenido
          items.push({
            institucionId: this.fuenteId,
            institucionNombre: 'AGROPERÚ Informa',
            titulo: `${ed.tituloEdicion} (Extracción pendiente / requiere OCR)`,
            enlaceOriginal: ed.pdfUrl,
            tipoDocumento: 'Nota oficial',
            fechaPublicacion: fechaEdicionFinal,
            fechaConsulta: refDate.toISOString(),
            vigenciaFuente: null,
            ambitoTerritorial: 'Nacional / Sectorial',
            resumenFuente: 'Documento PDF sin capa de texto legible directa; requiere OCR o revisión manual.',
            rawMetadata: {
              conector: 'agroperu_revista_pdf',
              tipoFuente: 'PRENSA',
              numeroEdicion: ed.numeroEdicion,
              fechaEdicion: fechaEdicionFinal,
              fechaEdicionFuente,
              ...(fechaEdicionTexto ? { fechaEdicionTexto } : {}),
              editionKey: ed.editionKey,
              estadoExtraccion: 'requiere_ocr',
              evaluacionIa: { estado: 'pendiente_extraccion' },
            },
          });
          continue;
        }

        const articles = segmentArticlesFromPages(pages);
        for (const art of articles) {
          items.push({
            institucionId: this.fuenteId,
            institucionNombre: 'AGROPERÚ Informa',
            titulo: art.titulo,
            enlaceOriginal: `${ed.pdfUrl}#page=${art.paginaInicio}`,
            tipoDocumento: 'Nota oficial',
            fechaPublicacion: fechaEdicionFinal,
            fechaConsulta: refDate.toISOString(),
            vigenciaFuente: null,
            ambitoTerritorial: art.regionesMencionadas.join(', '),
            resumenFuente: art.resumen,
            rawMetadata: {
              conector: 'agroperu_revista_pdf',
              tipoFuente: 'PRENSA',
              esFuenteEditorialEspecializada: true,
              numeroEdicion: ed.numeroEdicion,
              fechaEdicion: fechaEdicionFinal,
              fechaEdicionFuente,
              ...(fechaEdicionTexto ? { fechaEdicionTexto } : {}),
              editionKey: ed.editionKey,
              paginaInicio: art.paginaInicio,
              paginaFin: art.paginaFin,
              enlacePdfOriginal: ed.pdfUrl,
              categoriaTematica: art.categoriaTematica,
              cultivosActividades: art.cultivosActividades,
              regionesMencionadas: art.regionesMencionadas,
              textoExtraido: art.textoExtraido,
              estadoExtraccion: 'texto_completo',
              evaluacionIa: { estado: 'pendiente_evaluacion' },
            },
          });
        }
      }

      // Si la página de edición usa visor embebido sin enlace PDF directo, extraer notas recientes del portal AGROPERÚ Informa
      if (items.length === 0 && editions.length === 0 && !ctx.fetchText) {
        const homeHtml = await fetchText('https://www.agroperu.pe/', ctx.timeoutMs).catch(() => '');
        const seenArt = new Set<string>();
        const artRegex =
          /<a\b[^>]*href=["'](https:\/\/www\.agroperu\.pe\/[a-z0-9-]{18,}\/?)["'][^>]*>([\s\S]*?)<\/a>/gi;
        let m: RegExpExecArray | null;
        while ((m = artRegex.exec(homeHtml)) !== null && items.length < 8) {
          const href = m[1]!;
          const titulo = stripHtmlTags(m[2] || '');
          if (titulo.length < 24) continue;
          if (/informa\/ediciones|edicion-n-|categoria|autor|tag\/|feed\/|suscrip|contacto|nosotros/i.test(href)) {
            continue;
          }
          if (/leer m[aá]s|nuestras ediciones|revista del agro/i.test(titulo)) continue;
          const canon = canonicalizeUrl(href);
          if (seenArt.has(canon)) continue;
          seenArt.add(canon);

          items.push({
            institucionId: this.fuenteId,
            institucionNombre: 'AGROPERÚ Informa',
            titulo,
            enlaceOriginal: href,
            tipoDocumento: 'Nota oficial',
            fechaPublicacion: refDate.toISOString().slice(0, 10),
            fechaConsulta: refDate.toISOString(),
            vigenciaFuente: null,
            ambitoTerritorial: 'Nacional / Sectorial',
            resumenFuente: `${titulo} (${latestEditionLabel} · Portal AGROPERÚ Informa).`,
            rawMetadata: {
              conector: 'agroperu_portal_notas',
              tipoFuente: 'PRENSA',
              esFuenteEditorialEspecializada: true,
              numeroEdicion: latestEditionLabel,
              categoriaTematica: classifyAgroperuCategoria(titulo),
              evaluacionIa: { estado: 'pendiente_evaluacion' },
            },
          });
        }
      }

      return {
        fuenteId: this.fuenteId,
        estado: 'Exitoso',
        items,
        consultadoAt: refDate.toISOString(),
      };
    } catch (err: any) {
      return {
        fuenteId: this.fuenteId,
        estado: 'Error',
        items: [],
        consultadoAt: refDate.toISOString(),
        error: err?.message || 'Error consultando ediciones de AGROPERÚ Informa',
      };
    }
  }
}

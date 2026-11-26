/**
 * Conector de Prensa Nacional — ANDES CLIMA
 * Recopila noticias recientes sobre clima, lluvias, heladas, sequías, SENAMHI y ENFEN
 * desde principales diarios y agencias nacionales del Perú vía RSS.
 */

import type { RawExternalPublicationInput } from '../source-normalizer';
import {
  defaultFetchText,
  stripHtmlTags,
  type ConnectorContext,
  type ConnectorFetchResult,
  type OfficialSourceConnector,
} from './types';

export const PRENSA_NACIONAL_RSS_URL =
  'https://news.google.com/rss/search?q=(agricultura+OR+ganaderia+OR+cultivos+OR+heladas+OR+sequia+OR+lluvias+OR+senamhi+OR+enfen+OR+riego)+Peru&hl=es-419&gl=PE&ceid=PE:es-419';

export const PRENSA_ECONOMIA_AGRO_RSS_URL =
  'https://news.google.com/rss/search?q=(sequia+OR+inundaciones+OR+huaicos+OR+inflacion+OR+arroz+OR+papa+OR+frutas+OR+plaga+OR+carretera+central+OR+paro+agrario+OR+huelga+OR+alza+precios)+Peru&hl=es-419&gl=PE&ceid=PE:es-419';

const GENERIC_DAILY_FORECAST_REGEX =
  /^(?:previsi[oó]n meteorol[oó]gica|pron[oó]stico del (?:clima|tiempo)|c[oó]mo estar[aá] el clima|el clima (?:en|hoy)|temperatura hoy)/i;

const PREFERRED_NATIONAL_MEDIA = [
  'el comercio',
  'la república',
  'la republica',
  'rpp',
  'gestión',
  'gestion',
  'andina',
  'tvperú',
  'tvperu',
  'perú21',
  'peru21',
  'correo',
  'agraria',
  'agroperu',
  'agroperú',
  'infobae',
  'exitosa',
];

const CLIMATE_KEYWORDS_REGEX =
  /(lluvia|precipitaci[oó]n|helada|friaje|sequ[ií]a|d[eé]ficit h[ií]drico|senamhi|enfen|el ni[ñn]o|la ni[ñn]a|clima|meteorol[oó]g|granizo|viento|temperatura|inundaci[oó]n|huaico|agro|cultivo)/i;

const ECONOMY_PRODUCT_KEYWORDS_REGEX =
  /(arroz|papa|ma[ií]z|fruta|caf[eé]|cacao|quinua|palta|lim[oó]n|pl[aá]tano|mango|ganad|leche|pecuario|plaga|mosca|roya|rancha|carretera central|bloqueo|desabastecimiento|huelga|paro|inflaci[oó]n|encarecimiento|precio|costo|mercado|cosecha|producci[oó]n|desborde|inundaci[oó]n|huaico|sequ[ií]a|p[eé]rdida|estragos)/i;

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .trim();
}

function extractTagValue(block: string, tagName: string): string {
  const m = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i').exec(block);
  return m ? decodeXmlEntities(m[1] || '') : '';
}

function parseRssPubDateToIso(rawPubDate: string, refDate: Date): string {
  const parsed = Date.parse(rawPubDate);
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toISOString().slice(0, 10);
  }
  return refDate.toISOString().slice(0, 10);
}

function cleanHeadline(rawTitle: string, sourceName: string): string {
  if (!sourceName) return rawTitle.trim();
  const suffix = ` - ${sourceName}`;
  if (rawTitle.endsWith(suffix)) {
    return rawTitle.slice(0, -suffix.length).trim();
  }
  return rawTitle.replace(/\s+-\s+[^-]+$/, '').trim() || rawTitle.trim();
}

export function parsePrensaNacionalRss(
  xml: string,
  refDate = new Date(),
  maxAgeDays = 21
): RawExternalPublicationInput[] {
  const items: Array<{ score: number; pub: RawExternalPublicationInput }> = [];
  const seen = new Set<string>();
  const refMs = refDate.getTime();
  const maxAgeMs = maxAgeDays * 24 * 60 * 60 * 1000;

  const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let match: RegExpExecArray | null;

  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1] || '';
    const rawTitle = stripHtmlTags(extractTagValue(block, 'title'));
    const link = extractTagValue(block, 'link');
    const pubDateRaw = extractTagValue(block, 'pubDate');
    const sourceName = stripHtmlTags(extractTagValue(block, 'source')) || 'Prensa Nacional';
    const description = stripHtmlTags(extractTagValue(block, 'description'));

    if (!rawTitle || !link) continue;
    const titulo = cleanHeadline(rawTitle, sourceName);
    if (titulo.length < 15 || GENERIC_DAILY_FORECAST_REGEX.test(titulo)) continue;
    const fullText = `${titulo} ${description}`;
    const isEconomy = ECONOMY_PRODUCT_KEYWORDS_REGEX.test(fullText);
    if (!CLIMATE_KEYWORDS_REGEX.test(fullText) && !isEconomy) continue;
    if (seen.has(link)) continue;
    seen.add(link);

    const parsedMs = Date.parse(pubDateRaw);
    if (!Number.isNaN(parsedMs) && refMs - parsedMs > maxAgeMs) {
      continue;
    }

    const fechaPublicacion = parseRssPubDateToIso(pubDateRaw, refDate);
    const revDate = new Date(refDate.getTime() + 15 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const isPreferred = PREFERRED_NATIONAL_MEDIA.some((m) => sourceName.toLowerCase().includes(m));
    const resumenFuente =
      description && description.length >= 30 && !description.startsWith(titulo)
        ? description.slice(0, 320)
        : `Cobertura de ${sourceName}: ${titulo}.`;

    items.push({
      score: (isPreferred ? 2 : 1) + (isEconomy ? 1 : 0),
      pub: {
        institucionId: 'prensa_nacional',
        institucionNombre: sourceName,
        titulo,
        enlaceOriginal: link,
        tipoDocumento: 'Nota oficial',
        fechaPublicacion,
        fechaConsulta: refDate.toISOString(),
        vigenciaFuente: null,
        proximaRevisionEditorial: revDate,
        ambitoTerritorial: 'Nacional',
        resumenFuente,
        rawMetadata: {
          conector: 'prensa_nacional_rss',
          esFuenteEditorialEspecializada: true,
          esCoyunturaEconomica: isEconomy,
          medio: sourceName,
          preferidoNacional: isPreferred,
        },
      },
    });
  }

  return items
    .sort((a, b) => b.score - a.score || b.pub.fechaPublicacion.localeCompare(a.pub.fechaPublicacion))
    .slice(0, 8)
    .map((entry) => entry.pub);
}

export class PrensaNacionalConnector implements OfficialSourceConnector {
  readonly fuenteId = 'prensa_nacional';
  private readonly url: string;

  constructor(url = PRENSA_NACIONAL_RSS_URL) {
    this.url = url;
  }

  async fetchLatest(ctx: ConnectorContext = {}): Promise<ConnectorFetchResult> {
    const refDate = ctx.fechaReferencia ?? new Date();
    const fetchText = ctx.fetchText ?? defaultFetchText;
    try {
      const urls =
        this.url === PRENSA_NACIONAL_RSS_URL
          ? [PRENSA_NACIONAL_RSS_URL, PRENSA_ECONOMIA_AGRO_RSS_URL]
          : [this.url];
      const settled = await Promise.allSettled(urls.map((u) => fetchText(u, ctx.timeoutMs)));
      const allItems: RawExternalPublicationInput[] = [];
      const seenLinks = new Set<string>();
      for (const res of settled) {
        if (res.status !== 'fulfilled') continue;
        for (const item of parsePrensaNacionalRss(res.value, refDate)) {
          if (seenLinks.has(item.enlaceOriginal)) continue;
          seenLinks.add(item.enlaceOriginal);
          allItems.push(item);
        }
      }
      if (allItems.length === 0 && settled.every((r) => r.status === 'rejected')) {
        const firstErr = settled[0] as PromiseRejectedResult;
        throw firstErr.reason;
      }
      return {
        fuenteId: this.fuenteId,
        estado: 'Exitoso',
        items: allItems.slice(0, 12),
        consultadoAt: refDate.toISOString(),
      };
    } catch (err: any) {
      return {
        fuenteId: this.fuenteId,
        estado: 'Error',
        items: [],
        consultadoAt: refDate.toISOString(),
        error: err?.message || 'Error consultando prensa nacional RSS',
      };
    }
  }
}

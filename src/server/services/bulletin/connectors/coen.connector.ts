/**
 * Conector Oficial COEN / INDECI — ANDES CLIMA (Entregable 3B)
 * Extrae reportes de emergencia relevantes para clima, agricultura y conectividad rural.
 */

import type { RawExternalPublicationInput } from '../source-normalizer';
import {
  defaultFetchText,
  parsePeruvianDateToIso,
  resolveAbsoluteUrl,
  stripHtmlTags,
  type ConnectorContext,
  type ConnectorFetchResult,
  type OfficialSourceConnector,
} from './types';

export const COEN_INDECI_URL = 'https://www.gob.pe/institucion/indeci/noticias';

const RELEVANCE_KEYWORDS =
  /(helada|friaje|lluvia|inundaci[oó]n|huaico|deslizamiento|granizo|sequ[ií]a|d[eé]ficit\s+h[ií]drico|viento|desborde|emergencia|agropecuario|v[ií]a)/i;

export function parseCoenIndeciHtml(
  html: string,
  baseUrl = COEN_INDECI_URL,
  refDate = new Date()
): RawExternalPublicationInput[] {
  const results: RawExternalPublicationInput[] = [];
  const seen = new Set<string>();

  const linkRegex =
    /<a\b[^>]*href=["']([^"']*(?:noticias|informes-publicaciones|reporte|coen|indeci)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;

  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(html)) !== null && results.length < 12) {
    const href = match[1];
    const titulo = stripHtmlTags(match[2] || '');
    if (!href || titulo.length < 15) continue;
    if (/\/pages\/|\/tema\//i.test(href)) continue;
    if (/transparencia|corrupci[oó]n|acceder a informaci[oó]n|recibir informaci[oó]n|leer m[aá]s|todos los informes/i.test(titulo)) {
      continue;
    }

    const contextSlice = stripHtmlTags(html.slice(match.index, Math.min(html.length, match.index + 900)));
    if (!RELEVANCE_KEYWORDS.test(`${titulo} ${contextSlice}`)) continue;

    const enlaceOriginal = resolveAbsoluteUrl(href, baseUrl);
    if (seen.has(enlaceOriginal)) continue;
    seen.add(enlaceOriginal);

    const dateMatch =
      /\b(\d{1,2}\s+de\s+[a-z]+\s+(?:de|del)?\s*\d{4}|\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})\b/i.exec(
        contextSlice
      );
    const fechaPublicacion = parsePeruvianDateToIso(dateMatch?.[1], refDate);

    results.push({
      institucionId: 'coen_indeci',
      institucionNombre: 'COEN / INDECI',
      titulo,
      enlaceOriginal,
      tipoDocumento: 'Reporte de emergencia',
      fechaPublicacion,
      fechaConsulta: refDate.toISOString(),
      vigenciaFuente: null,
      ambitoTerritorial: contextSlice.slice(0, 220),
      resumenFuente: contextSlice.slice(0, 350) || titulo,
      nivelAlertaTexto: 'Emergencia',
      rawMetadata: {
        conector: 'coen_reportes',
      },
    });
  }

  return results;
}

export class CoenIndeciConnector implements OfficialSourceConnector {
  readonly fuenteId = 'coen_indeci';
  private readonly url: string;

  constructor(url = COEN_INDECI_URL) {
    this.url = url;
  }

  async fetchLatest(ctx: ConnectorContext = {}): Promise<ConnectorFetchResult> {
    const refDate = ctx.fechaReferencia ?? new Date();
    const fetchText = ctx.fetchText ?? defaultFetchText;
    try {
      const html = await fetchText(this.url, ctx.timeoutMs);
      const items = parseCoenIndeciHtml(html, this.url, refDate);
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
        error: err?.message || 'Error consultando reportes COEN/INDECI',
      };
    }
  }
}

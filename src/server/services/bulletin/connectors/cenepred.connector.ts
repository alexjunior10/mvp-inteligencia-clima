/**
 * Conector Oficial CENEPRED — ANDES CLIMA (Entregable 3B)
 * Extrae escenarios de riesgo e informes técnicos (gob.pe / cenepred.gob.pe).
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

export const CENEPRED_ESCENARIOS_URL = 'https://www.gob.pe/institucion/cenepred/informes-publicaciones';

export function parseCenepredHtml(
  html: string,
  baseUrl = CENEPRED_ESCENARIOS_URL,
  refDate = new Date()
): RawExternalPublicationInput[] {
  const results: RawExternalPublicationInput[] = [];
  const seen = new Set<string>();

  const linkRegex =
    /<a\b[^>]*href=["']([^"']*(?:informes-publicaciones|escenario|cenepred|\.pdf)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;

  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(html)) !== null && results.length < 10) {
    const href = match[1];
    const titulo = stripHtmlTags(match[2] || '');
    if (!href || titulo.length < 15) continue;
    if (/\/pages\/|\/tema\//i.test(href)) continue;
    if (/cursos libres|transparencia|sigrid|documentaci[oó]n sobre escenarios|plan nacional|centro nacional de estimaci[oó]n/i.test(titulo)) {
      continue;
    }
    if (!/(escenario|riesgo|helada|lluvia|d[eé]ficit|sequ[ií]a|vulnerabilidad|ni[ñn]o)/i.test(titulo)) {
      continue;
    }

    const enlaceOriginal = resolveAbsoluteUrl(href, baseUrl);
    if (seen.has(enlaceOriginal)) continue;
    seen.add(enlaceOriginal);

    const contextSlice = stripHtmlTags(html.slice(match.index, Math.min(html.length, match.index + 850)));
    const dateMatch =
      /\b(\d{1,2}\s+de\s+[a-z]+\s+(?:de|del)?\s*\d{4}|\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})\b/i.exec(
        contextSlice
      );
    const fechaPublicacion = parsePeruvianDateToIso(dateMatch?.[1], refDate);

    results.push({
      institucionId: 'cenepred',
      institucionNombre: 'CENEPRED',
      titulo,
      enlaceOriginal,
      tipoDocumento: 'Escenario de riesgo',
      fechaPublicacion,
      fechaConsulta: refDate.toISOString(),
      vigenciaFuente: null,
      ambitoTerritorial: 'Nacional / Escenarios distritales',
      resumenFuente: contextSlice.slice(0, 350) || titulo,
      rawMetadata: {
        conector: 'cenepred_escenarios',
      },
    });
  }

  return results;
}

export class CenepredConnector implements OfficialSourceConnector {
  readonly fuenteId = 'cenepred';
  private readonly url: string;

  constructor(url = CENEPRED_ESCENARIOS_URL) {
    this.url = url;
  }

  async fetchLatest(ctx: ConnectorContext = {}): Promise<ConnectorFetchResult> {
    const refDate = ctx.fechaReferencia ?? new Date();
    const fetchText = ctx.fetchText ?? defaultFetchText;
    try {
      const html = await fetchText(this.url, ctx.timeoutMs);
      const items = parseCenepredHtml(html, this.url, refDate);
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
        error: err?.message || 'Error consultando escenarios CENEPRED',
      };
    }
  }
}

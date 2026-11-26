/**
 * Conector Oficial ENFEN — ANDES CLIMA (Entregable 3B)
 * Extrae comunicados oficiales ENFEN (gob.pe / repositorio IMARPE) sin inventar vencimientos.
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

export const ENFEN_COMUNICADOS_URL = 'https://www.gob.pe/institucion/enfen/informes-publicaciones';

export function parseEnfenHtmlComunicados(
  html: string,
  baseUrl = ENFEN_COMUNICADOS_URL,
  refDate = new Date()
): RawExternalPublicationInput[] {
  const results: RawExternalPublicationInput[] = [];
  const seen = new Set<string>();

  const linkRegex =
    /<a\b[^>]*href=["']([^"']*(?:comunicado|enfen|informes-publicaciones|\.pdf)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;

  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(html)) !== null && results.length < 8) {
    const href = match[1];
    const titulo = stripHtmlTags(match[2] || '');
    if (!href || !/comunicado|el\s*ni[ñn]o|enfen/i.test(titulo)) continue;

    const enlaceOriginal = resolveAbsoluteUrl(href, baseUrl);
    if (seen.has(enlaceOriginal)) continue;
    seen.add(enlaceOriginal);

    const contextSlice = stripHtmlTags(html.slice(match.index, Math.min(html.length, match.index + 800)));
    const dateMatch =
      /\b(\d{1,2}\s+de\s+[a-z]+\s+(?:de|del)?\s*\d{4}|\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})\b/i.exec(
        contextSlice
      );
    const fechaPublicacion = parsePeruvianDateToIso(dateMatch?.[1], refDate);

    const estadoMatch = /(no activo|vigilancia|alerta)/i.exec(contextSlice);

    results.push({
      institucionId: 'enfen',
      institucionNombre: 'ENFEN',
      titulo,
      enlaceOriginal,
      tipoDocumento: 'Comunicado',
      fechaPublicacion,
      fechaConsulta: refDate.toISOString(),
      vigenciaFuente: null, // ENFEN no define fecha exacta de caducidad en el comunicado
      ambitoTerritorial: 'Nacional / Pacífico Costero',
      resumenFuente: contextSlice.slice(0, 320) || titulo,
      fenomenosExplicitos: ['ENSO/FEN'],
      ...(estadoMatch ? { nivelAlertaTexto: estadoMatch[1] } : {}),
      rawMetadata: {
        conector: 'enfen_pdf',
        estadoDetectado: estadoMatch?.[1] || null,
      },
    });
  }

  return results;
}

export class EnfenConnector implements OfficialSourceConnector {
  readonly fuenteId = 'enfen';
  private readonly url: string;

  constructor(url = ENFEN_COMUNICADOS_URL) {
    this.url = url;
  }

  async fetchLatest(ctx: ConnectorContext = {}): Promise<ConnectorFetchResult> {
    const refDate = ctx.fechaReferencia ?? new Date();
    const fetchText = ctx.fetchText ?? defaultFetchText;
    try {
      const html = await fetchText(this.url, ctx.timeoutMs);
      const items = parseEnfenHtmlComunicados(html, this.url, refDate);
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
        error: err?.message || 'Error consultando comunicados ENFEN',
      };
    }
  }
}

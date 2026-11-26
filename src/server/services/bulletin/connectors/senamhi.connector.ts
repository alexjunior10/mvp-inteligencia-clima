/**
 * Conector Oficial SENAMHI — ANDES CLIMA (Entregable 3B)
 * Extrae avisos meteorológicos vigentes (con vigencia definida por fuente si existe).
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

export const SENAMHI_AVISOS_URL = 'https://www.senamhi.gob.pe/?p=aviso-meteorologico';

export function parseSenamhiAvisosHtml(
  html: string,
  baseUrl = SENAMHI_AVISOS_URL,
  refDate = new Date()
): RawExternalPublicationInput[] {
  const results: RawExternalPublicationInput[] = [];
  const seen = new Set<string>();

  // 1. Parser para tabla oficial en vivo de SENAMHI (avisos emitidos/vigentes individuales)
  const plainText = stripHtmlTags(html);
  const tableRowRegex =
    /([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ0-9\s(),.-]{8,115}?)\s+(\d{3})\s*\((emitido|vigente)\)\s+(\d{4}-\d{2}-\d{2})\s+(\d{4}-\d{2}-\d{2})\s+(\d{4}-\d{2}-\d{2})\s+(\d+\s*Hrs\.)\s+(ROJO|NARANJA|AMARILLO)/g;

  let rowMatch: RegExpExecArray | null;
  while ((rowMatch = tableRowRegex.exec(plainText)) !== null && results.length < 8) {
    const rawNombre = (rowMatch[1] || '').replace(/\s+/g, ' ').trim();
    const numAviso = rowMatch[2]!;
    const estadoAviso = rowMatch[3]!;
    const fechaEmision = rowMatch[4]!;
    const fechaInicio = rowMatch[5]!;
    const fechaFin = rowMatch[6]!;
    const duracion = rowMatch[7]!;
    const nivel = rowMatch[8]!;

    const titulo = `Aviso Meteorológico N° ${numAviso}: ${rawNombre}`;
    const enlaceOriginal = `${baseUrl}#aviso-${numAviso}`;
    if (seen.has(enlaceOriginal)) continue;
    seen.add(enlaceOriginal);

    results.push({
      institucionId: 'senamhi',
      institucionNombre: 'SENAMHI',
      titulo,
      enlaceOriginal,
      tipoDocumento: 'Aviso',
      fechaPublicacion: fechaEmision,
      fechaConsulta: refDate.toISOString(),
      vigenciaFuente: fechaFin,
      ambitoTerritorial: rawNombre,
      resumenFuente: `${titulo} (${estadoAviso}). Nivel ${nivel}. Vigencia del ${fechaInicio} al ${fechaFin} (${duracion}).`,
      nivelAlertaTexto: `Nivel ${nivel}`,
      rawMetadata: {
        conector: 'senamhi_avisos_tabla',
        numeroAviso: numAviso,
        estadoAviso,
        nivelDetectado: `Nivel ${nivel}`,
      },
    });
  }

  if (results.length > 0) {
    return results;
  }

  // 2. Fallback por enlaces <a> individuales (para páginas o fixtures HTML)
  const linkRegex =
    /<a\b[^>]*href=["']([^"']*(?:aviso|p=aviso-meteorologico|nota)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;

  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(html)) !== null && results.length < 12) {
    const href = match[1];
    const titulo = stripHtmlTags(match[2] || '');
    if (!href || titulo.length < 12 || titulo.length > 220) continue;
    if (/avisos meteorol[oó]gicos anteriores|hist[oó]rico/i.test(titulo)) continue;
    if (!/(aviso|descenso|lluvia|precipitaci[oó]n|viento|helada|friaje|granizo|temperatura)/i.test(titulo)) {
      continue;
    }

    const enlaceOriginal = resolveAbsoluteUrl(href, baseUrl);
    if (seen.has(enlaceOriginal)) continue;
    seen.add(enlaceOriginal);

    const contextSlice = stripHtmlTags(html.slice(match.index, Math.min(html.length, match.index + 900)));

    // Buscar emisión y vigencia explícita ("vigencia hasta el DD/MM/YYYY" o "al YYYY-MM-DD")
    const emisionMatch =
      /(?:emisi[oó]n|publicado)[:\s]+(\d{1,2}[/-]\d{1,2}[/-]\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}\s+de\s+[a-z]+\s+\d{4})/i.exec(
        contextSlice
      );
    const vigenciaMatch =
      /(?:vigencia|hasta(?:\s+el)?|al)[:\s]+(\d{1,2}[/-]\d{1,2}[/-]\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}\s+de\s+[a-z]+\s+\d{4})/i.exec(
        contextSlice
      );

    const fechaPublicacion = parsePeruvianDateToIso(emisionMatch?.[1], refDate);
    const vigenciaFuente = vigenciaMatch?.[1] ? parsePeruvianDateToIso(vigenciaMatch[1], refDate) : null;

    const nivelMatch = /(nivel\s+(?:rojo|naranja|amarillo)|alerta\s+(?:roja|naranja|amarilla))/i.exec(contextSlice);

    results.push({
      institucionId: 'senamhi',
      institucionNombre: 'SENAMHI',
      titulo,
      enlaceOriginal,
      tipoDocumento: 'Aviso',
      fechaPublicacion,
      fechaConsulta: refDate.toISOString(),
      vigenciaFuente,
      ambitoTerritorial: contextSlice.slice(0, 220),
      resumenFuente: contextSlice.slice(0, 350) || titulo,
      ...(nivelMatch ? { nivelAlertaTexto: nivelMatch[1] } : {}),
      rawMetadata: {
        conector: 'senamhi_avisos',
        nivelDetectado: nivelMatch?.[1] || null,
      },
    });
  }

  return results;
}

export class SenamhiConnector implements OfficialSourceConnector {
  readonly fuenteId = 'senamhi';
  private readonly url: string;

  constructor(url = SENAMHI_AVISOS_URL) {
    this.url = url;
  }

  async fetchLatest(ctx: ConnectorContext = {}): Promise<ConnectorFetchResult> {
    const refDate = ctx.fechaReferencia ?? new Date();
    const fetchText = ctx.fetchText ?? defaultFetchText;
    try {
      const html = await fetchText(this.url, ctx.timeoutMs);
      const items = parseSenamhiAvisosHtml(html, this.url, refDate);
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
        error: err?.message || 'Error consultando avisos SENAMHI',
      };
    }
  }
}

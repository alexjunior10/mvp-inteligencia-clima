/**
 * Contratos base para conectores de fuentes oficiales y especializadas — ANDES CLIMA
 * Entregable 3B
 */

import type { RawExternalPublicationInput } from '../source-normalizer';

export type FetchTextFn = (url: string, timeoutMs?: number) => Promise<string>;
export type FetchBufferFn = (url: string, timeoutMs?: number) => Promise<Uint8Array>;

export interface ConnectorContext {
  fechaReferencia?: Date;
  timeoutMs?: number;
  fetchText?: FetchTextFn;
  fetchBuffer?: FetchBufferFn;
  /** URLs canónicas o claves de ediciones ya procesadas para omitir reprocesamiento */
  processedEditionKeys?: Set<string>;
}

export interface ConnectorFetchResult {
  fuenteId: string;
  estado: 'Exitoso' | 'Error';
  items: RawExternalPublicationInput[];
  consultadoAt: string;
  error?: string;
}

export interface OfficialSourceConnector {
  readonly fuenteId: string;
  fetchLatest(ctx?: ConnectorContext): Promise<ConnectorFetchResult>;
}

export async function defaultFetchText(url: string, timeoutMs = 12000): Promise<string> {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'ANDES-CLIMA-Ingesta/1.0 (+https://cajalosandes.pe)',
      Accept: 'text/html,application/json,application/xml;q=0.9,*/*;q=0.8',
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} al consultar ${url}`);
  }
  return res.text();
}

export async function defaultFetchBuffer(url: string, timeoutMs = 20000): Promise<Uint8Array> {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'ANDES-CLIMA-Ingesta/1.0 (+https://cajalosandes.pe)',
      Accept: 'application/pdf,*/*;q=0.8',
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} al descargar ${url}`);
  }
  return new Uint8Array(await res.arrayBuffer());
}

export function stripHtmlTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveAbsoluteUrl(href: string, baseUrl: string): string {
  try {
    return new URL(href.trim(), baseUrl).toString();
  } catch {
    return href.trim();
  }
}

const SPANISH_MONTHS: Record<string, string> = {
  enero: '01',
  ene: '01',
  febrero: '02',
  feb: '02',
  marzo: '03',
  mar: '03',
  abril: '04',
  abr: '04',
  mayo: '05',
  may: '05',
  junio: '06',
  jun: '06',
  julio: '07',
  jul: '07',
  agosto: '08',
  ago: '08',
  septiembre: '09',
  setiembre: '09',
  sep: '09',
  set: '09',
  octubre: '10',
  oct: '10',
  noviembre: '11',
  nov: '11',
  diciembre: '12',
  dic: '12',
};

/**
 * Normaliza fechas comunes de portales peruanos ("23 de noviembre de 2026", "23/11/2026", "2026-11-23").
 */
export function parsePeruvianDateToIso(raw: string | null | undefined, fallbackDate = new Date()): string {
  if (!raw) return fallbackDate.toISOString().slice(0, 10);
  const text = raw.trim().toLowerCase();

  const iso = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(text);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;

  const dmy = /\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/.exec(text);
  if (dmy) {
    return `${dmy[3]}-${dmy[2]!.padStart(2, '0')}-${dmy[1]!.padStart(2, '0')}`;
  }

  const es = /\b(\d{1,2})\s+de\s+([a-záéíóú]+)\s+(?:de|del)?\s*(\d{4})\b/i.exec(text);
  if (es) {
    const mon = SPANISH_MONTHS[es[2]!.normalize('NFD').replace(/[\u0300-\u036f]/g, '')];
    if (mon) {
      return `${es[3]}-${mon}-${es[1]!.padStart(2, '0')}`;
    }
  }

  return fallbackDate.toISOString().slice(0, 10);
}

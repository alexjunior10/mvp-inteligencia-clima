/**
 * Adaptador común para portales institucionales alojados en gob.pe — ANDES CLIMA
 * Reutilizado por: MIDAGRI, ANA, INIA, IGP e INDECI (cuando corresponda).
 * Entregable 3B
 */

import type { RawExternalPublicationInput, TipoDocumentoFuente } from '../source-normalizer';
import {
  defaultFetchText,
  parsePeruvianDateToIso,
  resolveAbsoluteUrl,
  stripHtmlTags,
  type ConnectorContext,
  type ConnectorFetchResult,
  type OfficialSourceConnector,
} from './types';

export interface GobPeSourceConfig {
  fuenteId: string;
  institucionNombre: string;
  listadoUrl: string;
  tipoDocumentoDefault: TipoDocumentoFuente;
  ambitoDefault: string;
  maxItems?: number;
}

const GOBPE_NAV_BLACKLIST =
  /(texto [uú]nico de procedimientos|tupa|todos los informes|todos los compendios|ver todos los tipos|reglamento de organizaci[oó]n|acta de consejo|leer aviso completo|leer m[aá]s|organigrama|transparencia|acto de corrupci[oó]n|cursos libres|mesa de partes|libro de reclamaciones)/i;

/**
 * Extrae publicaciones desde HTML estándar de noticias/comunicados de gob.pe
 * (sin inventar registros si la estructura no contiene enlaces válidos).
 */
export function parseGobPeHtmlPublications(
  html: string,
  config: GobPeSourceConfig,
  refDate = new Date()
): RawExternalPublicationInput[] {
  const results: RawExternalPublicationInput[] = [];
  const seenUrls = new Set<string>();
  const maxItems = config.maxItems ?? 10;

  // Coincide bloques tipo <article> o tarjetas con enlace a /institucion/noticias/ o /informes-publicaciones/
  const linkRegex =
    /<a\b[^>]*href=["']([^"']*(?:noticias|informes-publicaciones|comunicados)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;

  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(html)) !== null && results.length < maxItems) {
    const href = match[1];
    const innerHtml = match[2] || '';
    const titulo = stripHtmlTags(innerHtml);
    if (!href || titulo.length < 15) continue;
    if (GOBPE_NAV_BLACKLIST.test(titulo)) continue;
    if (/\/pages\/|\/tipos\//i.test(href)) continue;
    if (/\/(?:noticias|informes-publicaciones|comunicados)\/?(?:\?.*)?$/i.test(href)) continue;

    const enlaceOriginal = resolveAbsoluteUrl(href, config.listadoUrl);
    if (seenUrls.has(enlaceOriginal)) continue;
    seenUrls.add(enlaceOriginal);

    // Buscar fecha y resumen dentro de la misma tarjeta (gob.pe incluye un SVG en "Leer más" antes de <time>)
    const rawSlice = html.slice(match.index, Math.min(html.length, match.index + 2400));
    const nextCardIdx = rawSlice.search(/<\/article>|<figure\b[^>]*class=/i);
    const contextSlice = nextCardIdx > 0 ? rawSlice.slice(0, nextCardIdx) : rawSlice;

    const dateMatch =
      /<time[^>]*datetime=["']([^"']+)["'][^>]*>/i.exec(contextSlice) ||
      /\b(\d{1,2}\s+de\s+[a-z]+\s+(?:de|del)?\s*\d{4}|\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})\b/i.exec(
        stripHtmlTags(contextSlice)
      );
    const fechaPublicacionExtraida = Boolean(dateMatch?.[1]);
    const fechaPublicacion = parsePeruvianDateToIso(dateMatch?.[1], refDate);

    const pMatch =
      /<p[^>]*>([\s\S]*?)<\/p>/i.exec(contextSlice) ||
      /<div[^>]*class=["'][^"']*z-10 relative[^"']*["'][^>]*>([\s\S]*?)<\/div>/i.exec(contextSlice);
    const resumenFuente = pMatch ? stripHtmlTags(pMatch[1]!) : titulo;

    results.push({
      institucionId: config.fuenteId,
      institucionNombre: config.institucionNombre,
      titulo,
      enlaceOriginal,
      tipoDocumento: config.tipoDocumentoDefault,
      fechaPublicacion,
      fechaConsulta: refDate.toISOString(),
      vigenciaFuente: null, // Las notas de gob.pe no definen fecha de caducidad automática
      ambitoTerritorial: config.ambitoDefault,
      resumenFuente: resumenFuente || titulo,
      rawMetadata: {
        conector: 'gobpe_html',
        listadoUrl: config.listadoUrl,
        fechaPublicacionExtraida,
      },
    });
  }

  return results;
}

export class GobPeConnector implements OfficialSourceConnector {
  readonly fuenteId: string;
  private readonly config: GobPeSourceConfig;

  constructor(config: GobPeSourceConfig) {
    this.fuenteId = config.fuenteId;
    this.config = config;
  }

  async fetchLatest(ctx: ConnectorContext = {}): Promise<ConnectorFetchResult> {
    const refDate = ctx.fechaReferencia ?? new Date();
    const fetchText = ctx.fetchText ?? defaultFetchText;
    try {
      const html = await fetchText(this.config.listadoUrl, ctx.timeoutMs);
      const items = parseGobPeHtmlPublications(html, this.config, refDate);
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
        error: err?.message || `Error consultando ${this.config.listadoUrl}`,
      };
    }
  }
}

export function createMidagriConnector(): GobPeConnector {
  return new GobPeConnector({
    fuenteId: 'midagri',
    institucionNombre: 'MIDAGRI',
    listadoUrl: 'https://www.gob.pe/institucion/midagri/noticias',
    tipoDocumentoDefault: 'Nota oficial',
    ambitoDefault: 'Nacional',
  });
}

export function createAnaConnector(): GobPeConnector {
  return new GobPeConnector({
    fuenteId: 'ana',
    institucionNombre: 'ANA',
    listadoUrl: 'https://www.gob.pe/institucion/ana/noticias',
    tipoDocumentoDefault: 'Comunicado',
    ambitoDefault: 'Nacional / Cuencas',
  });
}

export function createIniaConnector(): GobPeConnector {
  return new GobPeConnector({
    fuenteId: 'inia',
    institucionNombre: 'INIA',
    listadoUrl: 'https://www.gob.pe/institucion/inia/noticias',
    tipoDocumentoDefault: 'Boletin tecnico',
    ambitoDefault: 'Nacional',
  });
}

export function createIgpConnector(): GobPeConnector {
  return new GobPeConnector({
    fuenteId: 'igp',
    institucionNombre: 'IGP',
    listadoUrl: 'https://www.gob.pe/institucion/igp/noticias',
    tipoDocumentoDefault: 'Boletin tecnico',
    ambitoDefault: 'Nacional',
  });
}

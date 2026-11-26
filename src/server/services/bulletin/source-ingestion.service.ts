/**
 * Servicio de Ingesta y Normalización de Publicaciones Externas — ANDES CLIMA
 * Extrae y sintetiza publicaciones oficiales cumpliendo las reglas editoriales:
 * Máximo 3 publicaciones, resumen de 30-50 palabras, relevancia agro, fecha y enlace oficial.
 * Registra explícitamente: fecha de publicación, período de vigencia y fecha de consulta.
 */

import { getSupabaseAdminClient } from '../../lib/supabase';
import { SourceRegistryService } from './source-registry.service';
import {
  normalizeExternalPublication,
  type EstadoRevisionPublicacion,
  type EstadoVigenciaPublicacion,
  type NormalizedPublicationRecord,
} from './source-normalizer';
import {
  createAllSourceConnectors,
  type ConnectorContext,
  type OfficialSourceConnector,
} from './connectors';

export interface StoredPublicationRecord extends NormalizedPublicationRecord {
  id: string;
  resumenEditorial?: string | null;
  revisadoPor?: string | null;
  revisadoAt?: string | null;
  motivoRevision?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReviewPublicationInput {
  estadoRevision: Extract<EstadoRevisionPublicacion, 'Aprobada' | 'Rechazada' | 'Requiere revision'>;
  revisadoPor: string;
  motivoRevision?: string;
  resumenEditorial?: string;
}

export interface ListPublicationsFilter {
  estadoRevision?: EstadoRevisionPublicacion;
  estadoVigencia?: EstadoVigenciaPublicacion;
  institucionId?: string;
  limit?: number;
}

export interface SourcesPersistenceRepo {
  getExistingHashes(): Promise<Set<string>>;
  getProcessedEditionKeys(): Promise<Set<string>>;
  insertPublications(records: NormalizedPublicationRecord[]): Promise<StoredPublicationRecord[]>;
  insertSyncLogs(logs: SourceCollectionLog[]): Promise<void>;
  listPublications(filters?: ListPublicationsFilter): Promise<StoredPublicationRecord[]>;
  getPublicationById(id: string): Promise<StoredPublicationRecord | null>;
  reviewPublication(id: string, input: ReviewPublicationInput): Promise<StoredPublicationRecord | null>;
}

function mapRowToStoredPublication(row: any): StoredPublicationRecord {
  return {
    id: row.id,
    institucionId: row.institucion_id,
    institucionNombre: row.institucion_nombre,
    titulo: row.titulo,
    enlaceOriginal: row.enlace_original,
    urlCanonica: row.url_canonica,
    hashDedup: row.hash_dedup,
    tipoDocumento: row.tipo_documento,
    fenomenos: row.fenomenos || [],
    ambitoTerritorial: row.ambito_territorial,
    localidadesRelacionadas: row.localidades_relacionadas || [],
    fechaPublicacion: row.fecha_publicacion,
    fechaConsulta: row.fecha_consulta,
    vigenciaFuente: row.vigencia_fuente ?? null,
    proximaRevisionEditorial: row.proxima_revision_editorial,
    estadoVigencia: row.estado_vigencia,
    estadoRevision: row.estado_revision,
    resumenFuente: row.resumen_fuente,
    relevanciaScore: row.relevancia_score ?? 0,
    relevanciaMotivos: row.relevancia_motivos || [],
    ...(row.raw_metadata ? { rawMetadata: row.raw_metadata } : {}),
    resumenEditorial: row.resumen_editorial ?? null,
    revisadoPor: row.revisado_por ?? null,
    revisadoAt: row.revisado_at ?? null,
    motivoRevision: row.motivo_revision ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createSupabaseSourcesRepo(): SourcesPersistenceRepo {
  return {
    async getExistingHashes(): Promise<Set<string>> {
      const supabase = getSupabaseAdminClient();
      const { data, error } = await supabase.from('fuentes_publicaciones').select('hash_dedup');
      if (error) throw new Error(`Error leyendo hashes existentes: ${error.message}`);
      return new Set((data || []).map((r: any) => String(r.hash_dedup)));
    },

    async getProcessedEditionKeys(): Promise<Set<string>> {
      const supabase = getSupabaseAdminClient();
      const { data, error } = await supabase
        .from('fuentes_publicaciones')
        .select('raw_metadata')
        .eq('institucion_id', 'agroperu_informa');
      if (error) throw new Error(`Error leyendo ediciones procesadas: ${error.message}`);
      const keys = new Set<string>();
      for (const row of data || []) {
        const key = (row as any)?.raw_metadata?.editionKey;
        if (typeof key === 'string' && key.trim()) keys.add(key);
      }
      return keys;
    },

    async insertPublications(records: NormalizedPublicationRecord[]): Promise<StoredPublicationRecord[]> {
      if (records.length === 0) return [];
      const supabase = getSupabaseAdminClient();
      const payload = records.map((r) => ({
        institucion_id: r.institucionId,
        institucion_nombre: r.institucionNombre,
        titulo: r.titulo,
        enlace_original: r.enlaceOriginal,
        url_canonica: r.urlCanonica,
        hash_dedup: r.hashDedup,
        tipo_documento: r.tipoDocumento,
        fenomenos: r.fenomenos,
        ambito_territorial: r.ambitoTerritorial,
        localidades_relacionadas: r.localidadesRelacionadas,
        fecha_publicacion: r.fechaPublicacion,
        fecha_consulta: r.fechaConsulta,
        vigencia_fuente: r.vigenciaFuente,
        proxima_revision_editorial: r.proximaRevisionEditorial,
        estado_vigencia: r.estadoVigencia,
        estado_revision: 'Pendiente', // Invariante: toda publicación nueva ingresa como Pendiente
        resumen_fuente: r.resumenFuente,
        relevancia_score: r.relevanciaScore,
        relevancia_motivos: r.relevanciaMotivos,
        raw_metadata: r.rawMetadata ?? null,
      }));

      const { data, error } = await supabase
        .from('fuentes_publicaciones')
        .upsert(payload, { onConflict: 'hash_dedup', ignoreDuplicates: true })
        .select('*');

      if (error) throw new Error(`Error persistiendo publicaciones: ${error.message}`);
      return (data || []).map(mapRowToStoredPublication);
    },

    async insertSyncLogs(logs: SourceCollectionLog[]): Promise<void> {
      if (logs.length === 0) return;
      const supabase = getSupabaseAdminClient();
      const payload = logs.map((l) => ({
        fuente_id: l.fuenteId,
        ejecutado_at: l.consultadoAt,
        estado: l.estado,
        nuevas: l.nuevas,
        duplicadas_omitidas: l.duplicadasOmitidas,
        errores: l.estado === 'Error' ? 1 : 0,
        detalle: l.error || null,
      }));
      const { error } = await supabase.from('fuentes_sync_log').insert(payload);
      if (error) throw new Error(`Error registrando bitácora de sincronización: ${error.message}`);
    },

    async listPublications(filters: ListPublicationsFilter = {}): Promise<StoredPublicationRecord[]> {
      const supabase = getSupabaseAdminClient();
      let query = supabase
        .from('fuentes_publicaciones')
        .select('*')
        .order('fecha_publicacion', { ascending: false })
        .order('relevancia_score', { ascending: false });

      if (filters.estadoRevision) query = query.eq('estado_revision', filters.estadoRevision);
      if (filters.estadoVigencia) query = query.eq('estado_vigencia', filters.estadoVigencia);
      if (filters.institucionId) query = query.eq('institucion_id', filters.institucionId);
      if (filters.limit) query = query.limit(filters.limit);

      const { data, error } = await query;
      if (error) throw new Error(`Error consultando publicaciones: ${error.message}`);
      return (data || []).map(mapRowToStoredPublication);
    },

    async getPublicationById(id: string): Promise<StoredPublicationRecord | null> {
      const supabase = getSupabaseAdminClient();
      const { data, error } = await supabase
        .from('fuentes_publicaciones')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throw new Error(`Error consultando publicación '${id}': ${error.message}`);
      return data ? mapRowToStoredPublication(data) : null;
    },

    async reviewPublication(id: string, input: ReviewPublicationInput): Promise<StoredPublicationRecord | null> {
      const supabase = getSupabaseAdminClient();
      const nowIso = new Date().toISOString();
      const { data, error } = await supabase
        .from('fuentes_publicaciones')
        .update({
          estado_revision: input.estadoRevision,
          revisado_por: input.revisadoPor,
          revisado_at: nowIso,
          motivo_revision: input.motivoRevision ?? null,
          ...(input.resumenEditorial !== undefined ? { resumen_editorial: input.resumenEditorial } : {}),
          updated_at: nowIso,
        })
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) throw new Error(`Error actualizando revisión de '${id}': ${error.message}`);
      return data ? mapRowToStoredPublication(data) : null;
    },
  };
}

export interface SourceCollectionLog {
  fuenteId: string;
  estado: 'Exitoso' | 'Error';
  nuevas: number;
  duplicadasOmitidas: number;
  error?: string;
  consultadoAt: string;
}

export interface SourceCollectionSummary {
  records: NormalizedPublicationRecord[];
  logs: SourceCollectionLog[];
}

export interface ExternalPublication {
  id: string;
  categoria?: string;
  tipoFuente?: 'OFICIAL' | 'PRENSA';
  titular: string;
  fuente: string;
  fechaPublicacion: string; // Fecha en que la entidad emitió la nota (DD/MM/YYYY o YYYY-MM-DD)
  periodoVigencia: string;   // Ventana temporal para la que aplica el aviso (legacy)
  vigenciaFuente: string | null; // null si la fuente oficial no define vencimiento
  proximaRevisionEditorial: string; // YYYY-MM-DD
  estadoRevision: 'Vigente' | 'Requiere revision' | 'Archivada';
  fechaConsulta: string;     // Fecha en que ANDES CLIMA consultó la fuente
  estadoVigencia: 'Vigente' | 'Desactualizada' | 'En archivo';
  fecha?: string;            // Alias retrocompatible
  resumen: string;           // 30–50 palabras
  relevanciaAgro: string;
  enlaceOficial: string;
  imagen?: string;
}

export interface CuratedEnfenComunicado {
  comunicado: string;
  estado: string;
  fechaPublicacion: string;
  vigenciaFuente: string | null;
  proximaRevisionEditorial: string;
  estadoRevision: 'Vigente' | 'Requiere revision' | 'Archivada';
  resumen: string;
  enlaceOficial: string;
}

function parseToIsoDate(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const dm = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (dm) return `${dm[3]}-${dm[2]}-${dm[1]}`;
  return null;
}

export function evaluateRevisionStatus(
  vigenciaFuente: string | null,
  proximaRevisionEditorial: string,
  refDate: Date
): 'Vigente' | 'Requiere revision' {
  const refIso = refDate.toISOString().slice(0, 10);
  const vigIso = parseToIsoDate(vigenciaFuente);
  if (vigIso && refIso > vigIso) {
    return 'Requiere revision';
  }
  const revIso = parseToIsoDate(proximaRevisionEditorial);
  if (revIso && refIso > revIso) {
    return 'Requiere revision';
  }
  return 'Vigente';
}

export class SourceIngestionService {
  private static lastAutoSyncAtMs = 0;

  /**
   * Ejecuta sincronización automática solo si ha pasado más de `maxAgeMs` desde la última
   * corrida en memoria. Nunca lanza excepción para no interrumpir la generación del boletín.
   */
  static async syncIfStale(
    maxAgeMs = 60 * 60 * 1000,
    timeoutMs = 6000,
    refDate = new Date()
  ): Promise<{ executed: boolean; insertedCount: number }> {
    const now = Date.now();
    if (now - this.lastAutoSyncAtMs < maxAgeMs) {
      return { executed: false, insertedCount: 0 };
    }
    this.lastAutoSyncAtMs = now;
    try {
      const res = await this.syncAllSources({ fechaReferencia: refDate, timeoutMs });
      return { executed: true, insertedCount: res.insertedCount };
    } catch {
      return { executed: true, insertedCount: 0 };
    }
  }

  /**
   * Retorna el comunicado ENFEN curado más reciente con auditoría de vigencia real.
   * No inventa vencimientos cuando la fuente oficial no define uno (`vigenciaFuente: null`).
   */
  static getCuratedEnfenComunicado(refDate = new Date()): CuratedEnfenComunicado | null {
    const enfenSource = SourceRegistryService.getSourceById('enfen');
    const fechaPublicacion = '2026-10-15';
    const vigenciaFuente: string | null = null; // ENFEN no fija fecha de vencimiento exacta, sino próxima sesión
    const proximaRevisionEditorial = '2026-11-30';
    const estadoRevision = evaluateRevisionStatus(vigenciaFuente, proximaRevisionEditorial, refDate);

    return {
      comunicado: 'Comunicado Oficial ENFEN N° 14-2026',
      estado: 'No Activo (Neutral)',
      fechaPublicacion,
      vigenciaFuente,
      proximaRevisionEditorial,
      estadoRevision,
      resumen:
        'La Comisión Multisectorial ENFEN mantiene el estado «No Activo» para El Niño y La Niña costera, con condiciones térmicas neutrales en la región Niño 1+2.',
      enlaceOficial: enfenSource?.urlOficial || 'https://enfen.gob.pe/comunicados-oficiales',
    };
  }

  /**
   * Obtiene las publicaciones oficiales curadas más relevantes para el período evaluado,
   * auditando fecha de publicación, vigencia definida por la fuente y próxima revisión editorial.
   */
  static async getTopPublications(
    periodoObjetivo?: { desde: string; hasta: string },
    refDate = new Date()
  ): Promise<ExternalPublication[]> {
    const senamhiSource = SourceRegistryService.getSourceById('senamhi');
    const enfenSource = SourceRegistryService.getSourceById('enfen');
    const midagriSource = SourceRegistryService.getSourceById('midagri');

    const pad = (n: number) => String(n).padStart(2, '0');
    const fechaConsulta = `${pad(refDate.getDate())}/${pad(refDate.getMonth() + 1)}/${refDate.getFullYear()}`;

    const rawCurated: Array<Omit<ExternalPublication, 'estadoRevision' | 'estadoVigencia' | 'fechaConsulta'>> = [
      {
        id: 'pub-senamhi-222',
        categoria: 'Actualidad Climática',
        tipoFuente: 'OFICIAL',
        titular: 'Aviso Meteorológico N° 222: Descenso de temperatura nocturna en sierra sur',
        fuente: senamhiSource?.siglas || 'SENAMHI',
        fechaPublicacion: '2026-10-20',
        periodoVigencia: '2026-10-21 al 2026-10-24',
        vigenciaFuente: '2026-10-24',
        proximaRevisionEditorial: '2026-10-25',
        fecha: '20/10/2026',
        resumen:
          'Se pronostica descenso significativo de la temperatura nocturna en localidades sobre los 3.800 m s. n. m. de la sierra sur durante las madrugadas.',
        relevanciaAgro:
          'Riesgo de daño térmico foliar en cultivos en emergencia y necesidad de resguardo nocturno pecuario.',
        enlaceOficial: senamhiSource?.urlOficial || 'https://www.senamhi.gob.pe/?p=aviso-meteorologico',
        imagen: '/images/escenas/helada.jpg',
      },
      {
        id: 'pub-enfen-14',
        categoria: 'Actualidad Climática',
        tipoFuente: 'OFICIAL',
        titular: "Comunicado Oficial N° 14-2026: Estado del sistema 'No Activo' para El Niño costero",
        fuente: enfenSource?.siglas || 'ENFEN',
        fechaPublicacion: '2026-10-15',
        periodoVigencia: 'Sin vencimiento definido por fuente',
        vigenciaFuente: null,
        proximaRevisionEditorial: '2026-11-30',
        fecha: '15/10/2026',
        resumen:
          'La comisión técnica ratifica el estado de alerta «No Activo» para El Niño y La Niña costera, manteniéndose condiciones oceánicas neutrales en la región Niño 1+2.',
        relevanciaAgro:
          'Condiciones térmicas estables en valles de irrigación de la costa y previsibilidad estacional.',
        enlaceOficial: enfenSource?.urlOficial || 'https://enfen.gob.pe/comunicados-oficiales',
        imagen: '/images/boletin/costa.jpg',
      },
      {
        id: 'pub-midagri-siea',
        categoria: 'Acciones y Respuesta',
        tipoFuente: 'OFICIAL',
        titular: 'Reporte Quincenal de Avance de Siembras y Dinámica de Cultivos',
        fuente: midagriSource?.siglas || 'MIDAGRI - SIEA',
        fechaPublicacion: '2026-10-18',
        periodoVigencia: 'Campaña Agrícola 2026–2027',
        vigenciaFuente: null,
        proximaRevisionEditorial: '2026-11-30',
        fecha: '18/10/2026',
        resumen:
          'Seguimiento oficial del avance de siembras nacionales y disponibilidad hídrica en valles interandinos para la campaña agrícola en curso.',
        relevanciaAgro:
          'Productores de secano deben validar humedad efectiva del suelo antes de siembras principales.',
        enlaceOficial: midagriSource?.urlOficial || 'https://siea.midagri.gob.pe/',
        imagen: '/images/boletin/campo.jpg',
      },
    ];

    const evalDate = periodoObjetivo?.desde ? new Date(`${periodoObjetivo.desde}T12:00:00Z`) : refDate;

    return rawCurated.map((pub) => {
      const estadoRevision = evaluateRevisionStatus(
        pub.vigenciaFuente,
        pub.proximaRevisionEditorial,
        evalDate
      );
      return {
        ...pub,
        fechaConsulta,
        estadoRevision,
        estadoVigencia: estadoRevision === 'Vigente' ? 'Vigente' : 'Desactualizada',
      };
    });
  }

  /**
   * Ejecuta los conectores oficiales y editoriales (Entregable 3B),
   * normaliza y deduplica resultados sin detenerse si una fuente falla.
   * Toda publicación nueva ingresa con `estadoRevision: 'Pendiente'`.
   */
  static async collectFromConnectors(
    ctx: ConnectorContext = {},
    connectors: OfficialSourceConnector[] = createAllSourceConnectors(),
    existingHashes: Set<string> = new Set()
  ): Promise<SourceCollectionSummary> {
    const refDate = ctx.fechaReferencia ?? new Date();
    const seenHashes = new Set<string>(existingHashes);
    const records: NormalizedPublicationRecord[] = [];
    const logs: SourceCollectionLog[] = [];

    const results = await Promise.all(
      connectors.map(async (connector) => {
        try {
          return await connector.fetchLatest(ctx);
        } catch (err: any) {
          return {
            fuenteId: connector.fuenteId,
            estado: 'Error' as const,
            items: [],
            consultadoAt: refDate.toISOString(),
            error: err?.message || 'Error inesperado en conector',
          };
        }
      })
    );

    for (const res of results) {
      if (res.estado === 'Error') {
        logs.push({
          fuenteId: res.fuenteId,
          estado: 'Error',
          nuevas: 0,
          duplicadasOmitidas: 0,
          consultadoAt: res.consultadoAt,
          ...(res.error ? { error: res.error } : {}),
        });
        continue;
      }

      let nuevas = 0;
      let duplicadasOmitidas = 0;

      for (const raw of res.items) {
        const normalized = normalizeExternalPublication(raw, refDate);
        if (seenHashes.has(normalized.hashDedup)) {
          duplicadasOmitidas++;
          continue;
        }
        seenHashes.add(normalized.hashDedup);
        records.push(normalized);
        nuevas++;
      }

      logs.push({
        fuenteId: res.fuenteId,
        estado: 'Exitoso',
        nuevas,
        duplicadasOmitidas,
        consultadoAt: res.consultadoAt,
      });
    }

    return { records, logs };
  }

  /**
   * Orquesta la recolección periódica y persistencia real deduplicada en Supabase.
   * Toda publicación nueva ingresa con `estadoRevision: 'Pendiente'`.
   */
  static async syncAllSources(
    ctx: ConnectorContext = {},
    repo: SourcesPersistenceRepo = createSupabaseSourcesRepo(),
    connectors: OfficialSourceConnector[] = createAllSourceConnectors()
  ): Promise<{
    insertedCount: number;
    insertedRecords: StoredPublicationRecord[];
    logs: SourceCollectionLog[];
  }> {
    const [existingHashes, processedEditionKeys] = await Promise.all([
      repo.getExistingHashes(),
      repo.getProcessedEditionKeys(),
    ]);

    const mergedProcessed = new Set<string>([
      ...Array.from(processedEditionKeys),
      ...Array.from(ctx.processedEditionKeys ?? []),
    ]);

    const summary = await this.collectFromConnectors(
      { ...ctx, processedEditionKeys: mergedProcessed },
      connectors,
      existingHashes
    );

    const insertedRecords = await repo.insertPublications(summary.records);
    await repo.insertSyncLogs(summary.logs);

    return {
      insertedCount: insertedRecords.length,
      insertedRecords,
      logs: summary.logs,
    };
  }

  static async listStoredPublications(
    filters: ListPublicationsFilter = {},
    repo: SourcesPersistenceRepo = createSupabaseSourcesRepo()
  ): Promise<StoredPublicationRecord[]> {
    return repo.listPublications(filters);
  }

  /**
   * Verifica si una publicación aprobada sigue vigente y suficientemente reciente
   * para incorporarse en un boletín emitido en `refDate` (evita reciclar noticias
   * vencidas o de meses anteriores cuando no hay sincronización reciente).
   */
  static isPublicationFreshForBulletin(
    pub: Pick<StoredPublicationRecord, 'estadoVigencia' | 'vigenciaFuente' | 'proximaRevisionEditorial' | 'fechaPublicacion'>,
    refDate: Date = new Date(),
    maxAgeDays = 30
  ): boolean {
    if (pub.estadoVigencia === 'Vencido' || pub.estadoVigencia === 'Historico') {
      return false;
    }

    const refIso = refDate.toISOString().slice(0, 10);
    const vigIso = parseToIsoDate(pub.vigenciaFuente);
    if (vigIso && refIso > vigIso) {
      return false;
    }

    const revIso = parseToIsoDate(pub.proximaRevisionEditorial);
    if (revIso && refIso > revIso) {
      return false;
    }

    const pubIso = parseToIsoDate(pub.fechaPublicacion);
    if (pubIso) {
      const refMs = Date.parse(`${refIso}T12:00:00Z`);
      const pubMs = Date.parse(`${pubIso}T12:00:00Z`);
      if (!Number.isNaN(refMs) && !Number.isNaN(pubMs)) {
        const ageDays = (refMs - pubMs) / (1000 * 60 * 60 * 24);
        if (ageDays > maxAgeDays) {
          return false;
        }
      }
    }

    return true;
  }

  static filterFreshPublicationsForBulletin(
    publications: StoredPublicationRecord[],
    refDate: Date = new Date(),
    maxAgeDays = 30
  ): StoredPublicationRecord[] {
    return publications.filter((p) => this.isPublicationFreshForBulletin(p, refDate, maxAgeDays));
  }

  /**
   * Devuelve únicamente publicaciones con `estadoRevision === 'Aprobada'`,
   * impidiendo que publicaciones pendientes o rechazadas aparezcan en el boletín.
   * Si se pasa `refDate`, filtra además publicaciones vencidas o con más de `maxAgeDays` días.
   */
  static async getApprovedPublicationsForBulletin(
    limit = 10,
    repo: SourcesPersistenceRepo = createSupabaseSourcesRepo(),
    refDate?: Date,
    maxAgeDays = 30
  ): Promise<StoredPublicationRecord[]> {
    const fetchLimit = refDate ? Math.max(limit * 3, 24) : limit;
    const rows = await repo.listPublications({
      estadoRevision: 'Aprobada',
      limit: fetchLimit,
    });
    if (!refDate) return rows;
    return this.filterFreshPublicationsForBulletin(rows, refDate, maxAgeDays).slice(0, limit);
  }

  /**
   * Devuelve publicaciones vigentes y recientes para el boletín de forma automatizada:
   * prioriza las aprobadas y, si faltan para completar `limit`, rellena con pendientes
   * recientes (oficiales y principales diarios nacionales), excluyendo siempre rechazadas
   * y vencidas.
   */
  static async getPublicationsForBulletin(
    limit = 8,
    repo: SourcesPersistenceRepo = createSupabaseSourcesRepo(),
    refDate: Date = new Date(),
    maxAgeDays = 30
  ): Promise<StoredPublicationRecord[]> {
    const approved = await this.getApprovedPublicationsForBulletin(limit, repo, refDate, maxAgeDays);
    if (approved.length >= limit) {
      return approved.slice(0, limit);
    }

    const pendingRows = await repo.listPublications({
      estadoRevision: 'Pendiente',
      limit: Math.max(limit * 3, 24),
    });
    const freshPending = this.filterFreshPublicationsForBulletin(pendingRows, refDate, maxAgeDays);

    const seen = new Set(approved.map((p) => p.hashDedup || p.id));
    const merged = [...approved];
    for (const pub of freshPending) {
      const key = pub.hashDedup || pub.id;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(pub);
    }

    const editorialScore = (p: StoredPublicationRecord): number => {
      let s = p.estadoRevision === 'Aprobada' ? 100 : 0;
      if (p.institucionId === 'agroperu_informa') s += 55;
      else if (['inia', 'midagri', 'enfen', 'ana'].includes(p.institucionId)) s += 35;
      else if (p.institucionId === 'prensa_nacional') s += 40;
      else if (p.institucionId === 'senamhi') s += 15;
      const texto = `${p.titulo} ${p.resumenEditorial || p.resumenFuente}`.toLowerCase();
      if (/^(?:previsi[oó]n meteorol[oó]gica|pron[oó]stico del tiempo)/i.test(p.titulo)) s -= 50;
      if (/(sequ[ií]a|inundaci[oó]n|desborde|huaico|inflaci[oó]n|encarecimiento|crisis|alerta roja|alerta naranja|p[eé]rdida|da[ñn]o|estragos|plaga|mosca|huelga|paro|bloqueo|alza de precio|escasez|helada|aniego)/.test(texto)) s += 80;
      if (/(exportaciones superan|r[eé]cord de exportaci|crecen exportaciones|capacit[oó]|certificados|inaugur[oó])/.test(texto)) s -= 40;
      if (/(agricult|ganad|cultiv|papa|quinua|alpaca|riego|puno|altiplano|cosecha|siembra|agua|arroz|fruta|mercado|leche)/.test(texto)) s += 20;
      if ((p.resumenEditorial || p.resumenFuente || '').length >= 110) s += 15;
      return s;
    };

    return merged
      .sort((a, b) => editorialScore(b) - editorialScore(a) || b.fechaPublicacion.localeCompare(a.fechaPublicacion))
      .slice(0, limit);
  }

  /**
   * Devuelve la referencia trazable al documento original y, para AGROPERÚ Informa,
   * el acceso directo a la página exacta dentro del PDF (`#page=N`).
   */
  static async getPublicationDocumentRef(
    id: string,
    repo: SourcesPersistenceRepo = createSupabaseSourcesRepo()
  ): Promise<{
    id: string;
    institucionId: string;
    titulo: string;
    enlaceOriginal: string;
    urlCanonica: string;
    enlacePdfOriginal?: string;
    numeroEdicion?: string;
    paginaInicio?: number;
    paginaFin?: number;
    estadoRevision: EstadoRevisionPublicacion;
  } | null> {
    const pub = await repo.getPublicationById(id);
    if (!pub) return null;
    const meta = (pub.rawMetadata || {}) as Record<string, unknown>;
    return {
      id: pub.id,
      institucionId: pub.institucionId,
      titulo: pub.titulo,
      enlaceOriginal: pub.enlaceOriginal,
      urlCanonica: pub.urlCanonica,
      ...(typeof meta['enlacePdfOriginal'] === 'string'
        ? { enlacePdfOriginal: meta['enlacePdfOriginal'] }
        : {}),
      ...(typeof meta['numeroEdicion'] === 'string'
        ? { numeroEdicion: meta['numeroEdicion'] }
        : {}),
      ...(typeof meta['paginaInicio'] === 'number'
        ? { paginaInicio: meta['paginaInicio'] }
        : {}),
      ...(typeof meta['paginaFin'] === 'number'
        ? { paginaFin: meta['paginaFin'] }
        : {}),
      estadoRevision: pub.estadoRevision,
    };
  }

  static async reviewPublication(
    id: string,
    input: ReviewPublicationInput,
    repo: SourcesPersistenceRepo = createSupabaseSourcesRepo()
  ): Promise<StoredPublicationRecord | null> {
    return repo.reviewPublication(id, input);
  }
}

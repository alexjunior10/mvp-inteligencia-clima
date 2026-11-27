/**
 * Servicio Orquestador de Boletines Editoriales — ANDES CLIMA
 * Gestiona el ciclo de vida completo:
 * 1. Determinación de período editorial (rutina quincenal automática o extraordinario)
 * 2. Validación de coherencia temporal (horizonte de 7-14 días vs histórico)
 * 3. Invocación segura de IA (DeepSeek)
 * 4. Validación y blindaje determinístico
 * 5. Persistencia en Supabase Cloud (tabla `public.boletines`)
 */

import crypto from 'node:crypto';
import { getSupabaseAdminClient, getSupabaseUserClient } from '../../lib/supabase';
import { ContextBuilderService } from './context-builder.service';
import { AIProviderService } from './ai-provider.service';
import { AIResponseValidator } from './ai-validator.service';
import { SourceIngestionService } from './source-ingestion.service';
import {
  estadoCanonicoADb,
  normalizarEstadoBoletin,
  type EstadoEditorialCanonico,
} from '../../../lib/boletin-editor-status';
import type {
  Boletin,
  ContenidoBoletin,
  EstadoBoletin,
  HistorialAuditoriaBoletin,
  HistorialVersionBoletin,
} from '../../../lib/boletines-store';

export interface GenerateBulletinInput {
  tipo?: 'Quincenal' | 'Extraordinario';
  desde?: string; // YYYY-MM-DD (Opcional en rutina quincenal)
  hasta?: string; // YYYY-MM-DD (Opcional en rutina quincenal)
  localidades?: string[];
  secciones?: string[];
  autor?: string;
  fechaReferencia?: Date;
}

const TRANSICIONES_PERMITIDAS: Record<EstadoEditorialCanonico, EstadoEditorialCanonico[]> = {
  BORRADOR: ['EN_REVISION', 'APROBADO'],
  EN_REVISION: ['OBSERVADO', 'APROBADO', 'BORRADOR'],
  OBSERVADO: ['EN_REVISION', 'APROBADO', 'BORRADOR'],
  APROBADO: ['PUBLICADO', 'OBSERVADO', 'BORRADOR'],
  PUBLICADO: [],
};

function calcularSha256(contenido: unknown): string {
  return crypto.createHash('sha256').update(JSON.stringify(contenido)).digest('hex');
}

function incrementarVersion(versionActual?: string | null): string {
  const base = (versionActual || 'v1.0').trim().replace(/^v/i, '');
  const parts = base.split('.');
  const major = Number(parts[0]) || 1;
  const minor = Number(parts[1]) || 0;
  return `v${major}.${minor + 1}`;
}

function formatearFechaLegible(iso?: string | null): string | undefined {
  if (!iso) return undefined;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return undefined;
  return `${d.toLocaleDateString('es-PE')} ${d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`;
}

export class BulletinService {
  private static memoryStore: Boletin[] = [];
  private static memoryVersions = new Map<string, HistorialVersionBoletin[]>();
  private static memoryAudit = new Map<string, HistorialAuditoriaBoletin[]>();

  private static pushMemoryHistory(
    boletinId: string,
    versionItem?: HistorialVersionBoletin,
    auditItem?: HistorialAuditoriaBoletin
  ) {
    if (versionItem) {
      const list = this.memoryVersions.get(boletinId) ?? [];
      list.push(versionItem);
      this.memoryVersions.set(boletinId, list);
    }
    if (auditItem) {
      const list = this.memoryAudit.get(boletinId) ?? [];
      list.unshift(auditItem);
      this.memoryAudit.set(boletinId, list);
    }
  }

  private static mapRowToBoletin(row: any): Boletin {
    const estadoCanon = normalizarEstadoBoletin(row.estado);
    const meta = (row.metadata_ia as Record<string, unknown> | null) ?? {};
    const aprobadoPor = row.aprobador_id || row.aprobador;
    const observaciones = row.motivo_devolucion || row.motivo_rechazo;
    const ultimaMod = formatearFechaLegible(row.updated_at);
    const revisadoEn = formatearFechaLegible(row.revisado_at);
    const aprobadoEn = formatearFechaLegible(row.aprobado_at);
    const publicadoEn = formatearFechaLegible(row.publicado_at);

    return {
      id: row.id,
      numero: `Boletín Climático — ${row.codigo}`,
      periodo: `${row.periodo_desde} – ${row.periodo_hasta}`,
      estado: estadoCanon,
      generado: formatearFechaLegible(row.created_at) || 'Reciente',
      generadoPor: row.autor_id || row.autor || 'Sistema',
      ...(ultimaMod ? { ultimaModificacion: ultimaMod } : {}),
      ...(meta['modificadoPor'] ? { modificadoPor: String(meta['modificadoPor']) } : {}),
      ...(row.revisor_id || row.revisor ? { revisor: String(row.revisor_id || row.revisor) } : {}),
      ...(revisadoEn ? { revisadoEn } : {}),
      ...(observaciones ? { observaciones: String(observaciones) } : {}),
      ...(aprobadoPor ? { aprobadoPor: String(aprobadoPor) } : {}),
      ...(aprobadoEn ? { aprobadoEn } : {}),
      ...(row.version_aprobada ? { versionAprobada: String(row.version_aprobada) } : {}),
      ...(row.publicado_por ? { publicadoPor: String(row.publicado_por) } : {}),
      ...(publicadoEn ? { publicadoEn } : {}),
      ...(row.version_publicada ? { versionPublicada: String(row.version_publicada) } : {}),
      version: String(row.version_actual || meta['version'] || 'v1.0'),
      localidades: ['Todas las localidades piloto'],
      secciones: ['Resumen ejecutivo', 'Radar territorial', 'Noticias relevantes', 'Implicancias y agenda'],
      contenido: row.contenido_estructurado as ContenidoBoletin,
    };
  }

  /**
   * Genera un nuevo borrador de boletín ejecutando el pipeline con coherencia temporal estricta.
   */
  static async generate(input: GenerateBulletinInput): Promise<Boletin> {
    const autor = input.autor || 'Alex Ojeda (Inteligencia de Negocios)';
    const hoy = input.fechaReferencia || new Date();

    // Sincronización automática (con caché de 60 min y timeout corto) para traer noticias recientes
    await SourceIngestionService.syncIfStale(60 * 60 * 1000, 6000, hoy);

    // Fase 1: Compilar Ground Truth con separación de dimensiones temporales
    // Si es un período histórico sin registros, buildContext lanzará una excepción explícita
    const groundTruth = await ContextBuilderService.buildContext({
      ...(input.desde ? { desde: input.desde } : {}),
      ...(input.hasta ? { hasta: input.hasta } : {}),
      tipo: input.tipo || 'Quincenal',
      fechaReferencia: hoy,
    });

    const periodoEditorial = groundTruth.periodoEditorial;

    // Fase 2: Redacción asistida con IA (Gemini API / DeepSeek)
    const aiResult = await AIProviderService.generateDraft(groundTruth);

    // Fase 3: Validación de consistencia y blindaje determinístico
    const validation = AIResponseValidator.validateAndSanitize(aiResult.contenido, groundTruth);

    const codigo = `BOL-${periodoEditorial.desde.replace(/-/g, '')}-${Date.now().toString().slice(-4)}`;
    const nuevoId = `b${Date.now()}`;
    const ahoraIso = hoy.toISOString();
    const ahoraLegible = `${hoy.toLocaleDateString('es-PE')} ${hoy.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`;

    const nuevoBoletin: Boletin = {
      id: nuevoId,
      numero: `Boletín Climático — ${periodoEditorial.etiqueta}`,
      periodo: periodoEditorial.etiqueta,
      estado: 'BORRADOR',
      generado: ahoraLegible,
      generadoPor: autor,
      ultimaModificacion: ahoraLegible,
      modificadoPor: autor,
      version: 'v1.0',
      localidades: input.localidades || ['Todas las localidades piloto'],
      secciones: [
        'Resumen ejecutivo',
        'Radar territorial',
        'Noticias relevantes',
        'Implicancias y agenda',
      ],
      contenido: validation.contenidoSaneado,
    };

    // Fase 4: Persistencia en Supabase
    try {
      const supabase = getSupabaseAdminClient();
      const baseInsertPayload = {
        codigo,
        tipo: periodoEditorial.tipo === 'Extraordinario' ? 'Extraordinario' : 'Quincenal',
        periodo_desde: periodoEditorial.desde,
        periodo_hasta: periodoEditorial.hasta,
        estado: 'Borrador',
        contenido_estructurado: validation.contenidoSaneado,
        metadata_ia: {
          proveedor: aiResult.proveedor,
          modelo: aiResult.modeloUtilizado,
          duracionMs: aiResult.duracionMs,
          esFallback: aiResult.esFallbackDeterministico,
          generacionExitosaIA: !aiResult.esFallbackDeterministico,
          modoGeneracion: aiResult.esFallbackDeterministico ? 'fallback_deterministico' : 'redaccion_ia',
          motivoFallback: aiResult.motivoFallback || (aiResult.esFallbackDeterministico ? aiResult.errorDiagnostico : undefined),
          errorDiagnostico: aiResult.errorDiagnostico,
          intentos: aiResult.intentos || [],
          tokensPrompt: aiResult.tokensPrompt,
          tokensCompletion: aiResult.tokensCompletion,
          scoreIntegridad: validation.scoreIntegridad,
          advertencias: validation.advertencias,
          advertenciaTemporal: groundTruth.advertenciaTemporal,
          fechaCorte: groundTruth.fechaCorteDatos.timestamp,
          horizontePronostico: {
            desde: groundTruth.horizonteMeteorologico.desde,
            hasta: groundTruth.horizonteMeteorologico.hasta,
            dias: groundTruth.horizonteMeteorologico.diasValidos,
          },
          timestamp: ahoraIso,
        },
        autor,
      };

      // Compatibilidad con migración 0005 (autor_id obligatorio por trigger de gobernanza)
      let { data, error } = await supabase
        .from('boletines')
        .insert({ ...baseInsertPayload, autor_id: autor })
        .select()
        .single();

      if (error && /autor_id/i.test(error.message)) {
        const retry = await supabase
          .from('boletines')
          .insert(baseInsertPayload)
          .select()
          .single();
        data = retry.data;
        error = retry.error;
      }

      if (!error && data) {
        nuevoBoletin.id = data.id;
        console.info(`[BulletinService] Boletín guardado en Supabase con UUID: ${data.id}`);
        // Registrar versión original v1.0 y auditoría inicial
        const rpcRes = await supabase.rpc('fn_registrar_version_boletin_tx', {
          p_boletin_id: data.id,
          p_version: 'v1.0',
          p_estado_en_version: 'Borrador',
          p_contenido: validation.contenidoSaneado,
          p_accion: 'generar_ia',
          p_comentario: `Versión original generada automáticamente por ${autor}`,
        });
        if (rpcRes.error) {
          console.warn(`[BulletinService] No se pudo registrar versión v1.0 vía RPC: ${rpcRes.error.message}`);
        }
      } else if (error) {
        console.warn(`[BulletinService] Advertencia al persistir en Supabase: ${error.message}. Manteniendo en memoria.`);
      }
    } catch (dbErr: any) {
      console.warn(`[BulletinService] Error de conexión con Supabase: ${dbErr?.message}. Usando almacenamiento en memoria.`);
    }

    this.pushMemoryHistory(
      nuevoBoletin.id,
      {
        id: `ver-${Date.now()}`,
        version: 'v1.0',
        estadoEnVersion: 'BORRADOR',
        creadoPor: autor,
        comentario: 'Versión original generada automáticamente',
        hashContenido: calcularSha256(validation.contenidoSaneado),
        createdAt: ahoraIso,
      },
      {
        id: `aud-${Date.now()}`,
        accion: 'generar_ia',
        actorId: autor,
        actorRol: 'Sistema',
        estadoAnterior: null,
        estadoNuevo: 'BORRADOR',
        motivo: 'Generación automática en borrador',
        detalle: { version: 'v1.0' },
        createdAt: ahoraIso,
      }
    );

    this.memoryStore.unshift(nuevoBoletin);
    return nuevoBoletin;
  }

  /**
   * Obtiene la lista de boletines (Supabase con fallback a memoria).
   */
  static async list(): Promise<Boletin[]> {
    try {
      const supabase = getSupabaseAdminClient();
      const { data, error } = await supabase
        .from('boletines')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data
          .filter((row: any) => !(row.metadata_ia as Record<string, unknown> | null)?.['eliminado'])
          .map((row) => this.mapRowToBoletin(row));
      }
    } catch {
      // Ignora y usa memoria
    }

    return this.memoryStore;
  }

  /**
   * Actualiza el contenido de un boletín editado manualmente,
   * registra una nueva versión inmutable e invalida aprobación previa si existía.
   */
  static async updateContent(
    id: string,
    contenido: ContenidoBoletin,
    usuario = 'Alex Ojeda (Inteligencia de Negocios)',
    comentario?: string,
    jwtToken?: string
  ): Promise<{ success: boolean; boletin?: Boletin; aprobacionInvalidada?: boolean }> {
    const ahoraIso = new Date().toISOString();
    const ahoraLegible = formatearFechaLegible(ahoraIso) || ahoraIso;
    let existingRow: Record<string, any> | null = null;
    const memIdx = this.memoryStore.findIndex((b) => b.id === id);
    const memBoletin = memIdx !== -1 ? this.memoryStore[memIdx]! : null;

    const supabase = jwtToken ? getSupabaseUserClient(jwtToken) : getSupabaseAdminClient();
    try {
      const { data } = await supabase.from('boletines').select('*').eq('id', id).single();
      if (data) existingRow = data;
    } catch {
      // Continuar con memoria
    }

    if (!existingRow && !memBoletin) {
      throw new Error(`Boletín '${id}' no encontrado.`);
    }

    const estadoActual = normalizarEstadoBoletin(existingRow?.['estado'] || memBoletin?.estado);
    if (estadoActual === 'PUBLICADO') {
      throw new Error('Un boletín PUBLICADO es inmutable y no puede editarse.');
    }

    const aprobacionInvalidada = estadoActual === 'APROBADO';
    const versionAnterior = String(
      existingRow?.['version_actual'] ||
        (existingRow?.['metadata_ia'] as Record<string, unknown> | null)?.['version'] ||
        memBoletin?.version ||
        'v1.0'
    );
    const nuevaVersion = incrementarVersion(versionAnterior);
    const nuevoEstadoCanon: EstadoEditorialCanonico = aprobacionInvalidada ? 'BORRADOR' : estadoActual;
    const nuevoEstadoDb = estadoCanonicoADb(nuevoEstadoCanon);
    const hashContenido = calcularSha256(contenido);
    const notaCambio =
      comentario?.trim() ||
      (aprobacionInvalidada
        ? `Edición humana posterior a aprobación (aprobación invalidada)`
        : `Edición editorial humana`);

    if (existingRow) {
      const metaPrev = (existingRow['metadata_ia'] as Record<string, unknown> | null) ?? {};
      const updatePayload: any = {
        contenido_estructurado: contenido,
        version_actual: nuevaVersion,
        updated_at: ahoraIso,
        metadata_ia: {
          ...metaPrev,
          version: nuevaVersion,
          modificadoPor: usuario,
          ultimaModificacionAt: ahoraIso,
        },
      };

      if (aprobacionInvalidada) {
        updatePayload.estado = 'Borrador';
        updatePayload.aprobador = null;
        updatePayload.aprobador_id = null;
        updatePayload.aprobado_at = null;
        updatePayload.version_aprobada = null;
      }

      const { data: updatedRow, error: updErr } = await supabase
        .from('boletines')
        .update(updatePayload)
        .eq('id', id)
        .select('*')
        .single();

      if (updErr) {
        throw new Error(`No se pudo guardar el contenido: ${updErr.message}`);
      }

      await supabase.from('boletines_versiones').insert({
        boletin_id: id,
        version: nuevaVersion,
        estado_en_version: nuevoEstadoDb,
        contenido_estructurado: contenido,
        hash_contenido: hashContenido,
        creado_por: usuario,
        comentario: notaCambio,
      });

      await supabase.from('boletines_auditoria').insert({
        entidad: 'boletin',
        entidad_id: id,
        accion: aprobacionInvalidada ? 'editar_e_invalidar_aprobacion' : 'editar_contenido',
        actor_id: usuario,
        actor_rol: 'Editor',
        es_servicio: false,
        estado_anterior: estadoActual,
        estado_nuevo: nuevoEstadoCanon,
        motivo: notaCambio,
        detalle: { version: nuevaVersion, versionAnterior, aprobacionInvalidada },
      });

      const boletinActualizado = this.mapRowToBoletin(updatedRow);
      this.pushMemoryHistory(
        id,
        {
          id: `ver-${Date.now()}`,
          version: nuevaVersion,
          estadoEnVersion: nuevoEstadoCanon,
          creadoPor: usuario,
          comentario: notaCambio,
          hashContenido,
          createdAt: ahoraIso,
        },
        {
          id: `aud-${Date.now()}`,
          accion: aprobacionInvalidada ? 'editar_e_invalidar_aprobacion' : 'editar_contenido',
          actorId: usuario,
          actorRol: 'Editor',
          estadoAnterior: estadoActual,
          estadoNuevo: nuevoEstadoCanon,
          motivo: notaCambio,
          detalle: { version: nuevaVersion, aprobacionInvalidada },
          createdAt: ahoraIso,
        }
      );
      return { success: true, boletin: boletinActualizado, aprobacionInvalidada };
    }

    if (memIdx !== -1 && memBoletin) {
      const updatedMem: Boletin = {
        ...memBoletin,
        contenido,
        version: nuevaVersion,
        estado: nuevoEstadoCanon,
        ultimaModificacion: ahoraLegible,
        modificadoPor: usuario,
      };
      if (aprobacionInvalidada) {
        delete updatedMem.aprobadoPor;
        delete updatedMem.aprobadoEn;
        delete updatedMem.versionAprobada;
      }
      this.memoryStore[memIdx] = updatedMem;
      this.pushMemoryHistory(
        id,
        {
          id: `ver-${Date.now()}`,
          version: nuevaVersion,
          estadoEnVersion: nuevoEstadoCanon,
          creadoPor: usuario,
          comentario: notaCambio,
          hashContenido,
          createdAt: ahoraIso,
        },
        {
          id: `aud-${Date.now()}`,
          accion: aprobacionInvalidada ? 'editar_e_invalidar_aprobacion' : 'editar_contenido',
          actorId: usuario,
          actorRol: 'Editor',
          estadoAnterior: estadoActual,
          estadoNuevo: nuevoEstadoCanon,
          motivo: notaCambio,
          detalle: { version: nuevaVersion, aprobacionInvalidada },
          createdAt: ahoraIso,
        }
      );
      return { success: true, boletin: updatedMem, aprobacionInvalidada };
    }
    return { success: false };
  }

  /**
   * Transiciona el estado de un boletín validando el flujo editorial obligatorio.
   */
  static async updateStatus(
    id: string,
    nuevoEstado: EstadoBoletin,
    usuario = 'Alex Ojeda (Inteligencia de Negocios)',
    options: { observaciones?: string; destinatarios?: number; jwtToken?: string } = {}
  ): Promise<{ success: boolean; boletin?: Boletin }> {
    const ahoraIso = new Date().toISOString();
    const ahoraLegible = formatearFechaLegible(ahoraIso) || ahoraIso;
    const destino = normalizarEstadoBoletin(nuevoEstado);
    const observaciones = options.observaciones?.trim();

    if (destino === 'OBSERVADO' && !observaciones) {
      throw new Error('Debe ingresar observaciones al devolver un boletín.');
    }

    const supabase = options.jwtToken
      ? getSupabaseUserClient(options.jwtToken)
      : getSupabaseAdminClient();

    let actorIdForGovernance = usuario;
    if (options.jwtToken) {
      const { data: userData } = await supabase.auth.getUser(options.jwtToken);
      if (userData?.user?.id) {
        actorIdForGovernance = userData.user.id;
      }
    }

    let existingRow: Record<string, any> | null = null;
    const memIdx = this.memoryStore.findIndex((b) => b.id === id);
    const memBoletin = memIdx !== -1 ? this.memoryStore[memIdx]! : null;

    try {
      const { data } = await supabase.from('boletines').select('*').eq('id', id).single();
      if (data) existingRow = data;
    } catch {
      // Continuar con memoria
    }

    if (!existingRow && !memBoletin) {
      throw new Error(`Boletín '${id}' no encontrado.`);
    }

    const estadoActual = normalizarEstadoBoletin(existingRow?.['estado'] || memBoletin?.estado);
    const permitidos = TRANSICIONES_PERMITIDAS[estadoActual] || [];
    if (estadoActual !== destino && !permitidos.includes(destino)) {
      throw new Error(
        `Transición no permitida de '${estadoActual}' a '${destino}'.`
      );
    }

    const versionActual = String(
      existingRow?.['version_actual'] ||
        (existingRow?.['metadata_ia'] as Record<string, unknown> | null)?.['version'] ||
        memBoletin?.version ||
        'v1.0'
    );

    const estadoDb = estadoCanonicoADb(destino);
    const updatePayload: any = {
      estado: estadoDb,
      updated_at: ahoraIso,
    };

    if (destino === 'EN_REVISION') {
      updatePayload.revisor = usuario;
      updatePayload.revisor_id = usuario;
      updatePayload.revisado_at = ahoraIso;
    } else if (destino === 'OBSERVADO') {
      updatePayload.motivo_devolucion = observaciones;
      updatePayload.motivo_rechazo = observaciones;
      updatePayload.revisor = usuario;
      updatePayload.revisor_id = usuario;
      updatePayload.revisado_at = ahoraIso;
      updatePayload.aprobador = null;
      updatePayload.aprobador_id = null;
      updatePayload.aprobado_at = null;
      updatePayload.version_aprobada = null;
    } else if (destino === 'APROBADO') {
      updatePayload.aprobador = usuario;
      updatePayload.aprobador_id = actorIdForGovernance;
      updatePayload.aprobado_at = ahoraIso;
      updatePayload.version_aprobada = versionActual;
    } else if (destino === 'PUBLICADO') {
      const versionAprobada = existingRow?.['version_aprobada'] || memBoletin?.versionAprobada || versionActual;
      updatePayload.publicado_por = actorIdForGovernance;
      updatePayload.publicado_at = ahoraIso;
      updatePayload.version_publicada = versionAprobada;
    }

    if (existingRow) {
      // Asegurar que exista snapshot en boletines_versiones antes de aprobar si es legado
      if (destino === 'APROBADO') {
        const { data: verExist } = await supabase
          .from('boletines_versiones')
          .select('id')
          .eq('boletin_id', id)
          .eq('version', versionActual)
          .maybeSingle();
        if (!verExist) {
          await supabase.from('boletines_versiones').insert({
            boletin_id: id,
            version: versionActual,
            estado_en_version: 'Aprobado',
            contenido_estructurado: existingRow['contenido_estructurado'],
            hash_contenido: calcularSha256(existingRow['contenido_estructurado']),
            creado_por: usuario,
            comentario: `Instantánea previa a aprobación (${versionActual})`,
          });
        }
      }

      const { data: updatedRow, error: updErr } = await supabase
        .from('boletines')
        .update(updatePayload)
        .eq('id', id)
        .select('*')
        .single();

      if (updErr) {
        throw new Error(updErr.message);
      }

      await supabase.from('boletines_auditoria').insert({
        entidad: 'boletin',
        entidad_id: id,
        accion: `transicion_${destino.toLowerCase()}`,
        actor_id: usuario,
        actor_rol: destino === 'APROBADO' || destino === 'PUBLICADO' ? 'Productos/Riesgos' : 'Editor',
        es_servicio: false,
        estado_anterior: estadoActual,
        estado_nuevo: destino,
        motivo: observaciones || `Cambio de estado a ${destino}`,
        detalle: { version: versionActual },
      });

      const boletinActualizado = this.mapRowToBoletin(updatedRow);
      this.pushMemoryHistory(id, undefined, {
        id: `aud-${Date.now()}`,
        accion: `transicion_${destino.toLowerCase()}`,
        actorId: usuario,
        actorRol: 'Editor',
        estadoAnterior: estadoActual,
        estadoNuevo: destino,
        motivo: observaciones || `Cambio de estado a ${destino}`,
        detalle: { version: versionActual },
        createdAt: ahoraIso,
      });
      return { success: true, boletin: boletinActualizado };
    }

    if (memIdx !== -1 && memBoletin) {
      const updatedMem: Boletin = {
        ...memBoletin,
        estado: destino,
        ultimaModificacion: ahoraLegible,
        ...(destino === 'EN_REVISION' ? { revisor: usuario, revisadoEn: ahoraLegible } : {}),
        ...(destino === 'OBSERVADO' && observaciones
          ? { observaciones, revisor: usuario, revisadoEn: ahoraLegible }
          : {}),
        ...(destino === 'APROBADO'
          ? { aprobadoPor: usuario, aprobadoEn: ahoraLegible, versionAprobada: versionActual }
          : {}),
        ...(destino === 'PUBLICADO'
          ? {
              publicadoPor: usuario,
              publicadoEn: ahoraLegible,
              enviadoEn: ahoraLegible,
              versionPublicada: memBoletin.versionAprobada || versionActual,
              ...(options.destinatarios !== undefined ? { destinatarios: options.destinatarios } : {}),
            }
          : {}),
      };
      if (destino === 'OBSERVADO') {
        delete updatedMem.aprobadoPor;
        delete updatedMem.aprobadoEn;
        delete updatedMem.versionAprobada;
      }
      this.memoryStore[memIdx] = updatedMem;
      this.pushMemoryHistory(id, undefined, {
        id: `aud-${Date.now()}`,
        accion: `transicion_${destino.toLowerCase()}`,
        actorId: usuario,
        actorRol: 'Editor',
        estadoAnterior: estadoActual,
        estadoNuevo: destino,
        motivo: observaciones || `Cambio de estado a ${destino}`,
        detalle: { version: versionActual },
        createdAt: ahoraIso,
      });
      return { success: true, boletin: updatedMem };
    }

    return { success: false };
  }

  /**
   * Obtiene el historial completo de versiones y auditoría de un boletín.
   */
  static async getHistory(id: string): Promise<{
    versiones: HistorialVersionBoletin[];
    auditoria: HistorialAuditoriaBoletin[];
  }> {
    try {
      const supabase = getSupabaseAdminClient();
      const [verRes, audRes] = await Promise.all([
        supabase
          .from('boletines_versiones')
          .select('*')
          .eq('boletin_id', id)
          .order('created_at', { ascending: true }),
        supabase
          .from('boletines_auditoria')
          .select('*')
          .eq('entidad', 'boletin')
          .eq('entidad_id', id)
          .order('created_at', { ascending: false }),
      ]);

      const versiones: HistorialVersionBoletin[] = (verRes.data || []).map((v: any) => ({
        id: v.id,
        version: v.version,
        estadoEnVersion: normalizarEstadoBoletin(v.estado_en_version),
        creadoPor: v.creado_por,
        comentario: v.comentario,
        hashContenido: v.hash_contenido,
        createdAt: v.created_at,
      }));

      const auditoria: HistorialAuditoriaBoletin[] = (audRes.data || []).map((a: any) => ({
        id: a.id,
        accion: a.accion,
        actorId: a.actor_id,
        actorRol: a.actor_rol,
        estadoAnterior: a.estado_anterior,
        estadoNuevo: a.estado_nuevo,
        motivo: a.motivo,
        detalle: a.detalle,
        createdAt: a.created_at,
      }));

      if (versiones.length > 0 || auditoria.length > 0) {
        return { versiones, auditoria };
      }
    } catch {
      // Fallback a memoria
    }

    return {
      versiones: this.memoryVersions.get(id) ?? [],
      auditoria: this.memoryAudit.get(id) ?? [],
    };
  }

  /**
   * Elimina (o archiva de forma segura si tiene versiones inmutables) un boletín no publicado.
   */
  static async deleteBulletin(
    id: string,
    usuario = 'Alex Ojeda (Inteligencia de Negocios)'
  ): Promise<{ success: boolean; mode: 'deleted' | 'archived' }> {
    const supabase = getSupabaseAdminClient();
    let existingRow: any = null;
    const memIdx = this.memoryStore.findIndex((b) => b.id === id);

    try {
      const { data } = await supabase.from('boletines').select('*').eq('id', id).single();
      if (data) existingRow = data;
    } catch {
      // Continuar con memoria
    }

    if (!existingRow && memIdx === -1) {
      throw new Error(`Boletín '${id}' no encontrado.`);
    }

    const estadoActual = normalizarEstadoBoletin(
      existingRow?.estado || this.memoryStore[memIdx]?.estado
    );
    if (estadoActual === 'APROBADO' || estadoActual === 'PUBLICADO') {
      throw new Error(`No se puede eliminar un boletín en estado ${estadoActual}.`);
    }

    let mode: 'deleted' | 'archived' = 'deleted';

    if (existingRow) {
      // 1. Intentar eliminación física directa (funciona si no tiene versiones enlazadas)
      const { error: delErr } = await supabase.from('boletines').delete().eq('id', id);
      if (delErr) {
        // 2. Si tiene versiones inmutables (ON DELETE RESTRICT), marcar eliminado en metadata_ia
        const ahoraIso = new Date().toISOString();
        const metaPrev = (existingRow.metadata_ia as Record<string, unknown> | null) ?? {};
        const updatePayload: any = {
          estado: 'Borrador',
          metadata_ia: {
            ...metaPrev,
            eliminado: true,
            eliminadoAt: ahoraIso,
            eliminadoPor: usuario,
          },
          updated_at: ahoraIso,
        };
        const { error: updErr } = await supabase
          .from('boletines')
          .update(updatePayload)
          .eq('id', id);
        if (updErr) {
          throw new Error(`No se pudo eliminar el boletín: ${updErr.message}`);
        }
        await supabase.from('boletines_auditoria').insert({
          entidad: 'boletin',
          entidad_id: id,
          accion: 'eliminar_borrador',
          actor_id: usuario,
          actor_rol: 'Administrador',
          es_servicio: false,
          estado_anterior: estadoActual,
          estado_nuevo: 'ELIMINADO',
          motivo: 'Eliminación solicitada desde Centro Editorial',
        });
        mode = 'archived';
      }
    }

    if (memIdx !== -1) {
      this.memoryStore.splice(memIdx, 1);
    }

    return { success: true, mode };
  }

  /**
   * Regenera el contenido narrativo [G] de un boletín existente reutilizando
   * ContextBuilderService + GeminiService + AIResponseValidator, preservando [D]
   * y sin sobrescribir aprobaciones ni gobernanza editorial.
   */
  static async regenerate(id: string, autor?: string): Promise<Boletin> {
    const hoy = new Date();
    let existingRow: Record<string, any> | null = null;
    const memIdx = this.memoryStore.findIndex((b) => b.id === id);
    const memBoletin = memIdx !== -1 ? this.memoryStore[memIdx]! : null;

    try {
      const supabase = getSupabaseAdminClient();
      const { data } = await supabase.from('boletines').select('*').eq('id', id).single();
      if (data) existingRow = data;
    } catch {
      // Continuar con memoryStore si no hay conexión
    }

    if (!existingRow && !memBoletin) {
      throw new Error(`Boletín '${id}' no encontrado para regeneración.`);
    }

    const estadoActual = (existingRow?.['estado'] || memBoletin?.estado) as string;
    if (estadoActual === 'Aprobado' || estadoActual === 'Enviado' || estadoActual === 'Publicado') {
      throw new Error(
        `No se puede regenerar un boletín en estado '${estadoActual}'. Devuélvalo primero a Borrador o genere una nueva edición.`
      );
    }

    const tipo = (existingRow?.['tipo'] ||
      memBoletin?.contenido?.periodoEditorial?.tipo ||
      'Quincenal') as 'Quincenal' | 'Extraordinario';
    const desde =
      existingRow?.['periodo_desde'] ||
      memBoletin?.contenido?.periodoEditorial?.desde;
    const hasta =
      existingRow?.['periodo_hasta'] ||
      memBoletin?.contenido?.periodoEditorial?.hasta;

    const versionActual =
      ((existingRow?.['metadata_ia'] as Record<string, unknown> | null)?.['version'] as string) ||
      memBoletin?.version ||
      'v1.0';
    const numVer = Number(versionActual.replace(/^v/i, ''));
    const siguienteVersion = Number.isFinite(numVer) ? `v${(numVer + 0.1).toFixed(1)}` : 'v1.1';

    await SourceIngestionService.syncIfStale(60 * 60 * 1000, 6000, hoy);

    const groundTruth = await ContextBuilderService.buildContext({
      desde,
      hasta,
      tipo: tipo === 'Extraordinario' ? 'Extraordinario' : 'Quincenal',
      fechaReferencia: hoy,
    });

    const aiResult = await AIProviderService.generateDraft(groundTruth);
    const validation = AIResponseValidator.validateAndSanitize(aiResult.contenido, groundTruth);

    const ahoraIso = hoy.toISOString();
    const ahoraLegible = `${hoy.toLocaleDateString('es-PE')} ${hoy.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`;
    const responsable = autor || existingRow?.['autor'] || memBoletin?.generadoPor || 'Sistema';

    const metadataIa = {
      ...((existingRow?.['metadata_ia'] as Record<string, unknown> | null) ?? {}),
      version: siguienteVersion,
      proveedor: aiResult.proveedor,
      modelo: aiResult.modeloUtilizado,
      duracionMs: aiResult.duracionMs,
      esFallback: aiResult.esFallbackDeterministico,
      generacionExitosaIA: !aiResult.esFallbackDeterministico,
      modoGeneracion: aiResult.esFallbackDeterministico ? 'fallback_deterministico' : 'redaccion_ia',
      motivoFallback: aiResult.motivoFallback || (aiResult.esFallbackDeterministico ? aiResult.errorDiagnostico : undefined),
      errorDiagnostico: aiResult.errorDiagnostico,
      intentos: aiResult.intentos || [],
      tokensPrompt: aiResult.tokensPrompt,
      tokensCompletion: aiResult.tokensCompletion,
      scoreIntegridad: validation.scoreIntegridad,
      advertencias: validation.advertencias,
      regeneradoAt: ahoraIso,
    };

    try {
      const supabase = getSupabaseAdminClient();
      const { error } = await supabase
        .from('boletines')
        .update({
          estado: 'Borrador',
          contenido_estructurado: validation.contenidoSaneado,
          metadata_ia: metadataIa,
          updated_at: ahoraIso,
        })
        .eq('id', id);

      if (error) {
        console.warn(`[BulletinService] Error al persistir regeneración en Supabase: ${error.message}`);
      }
    } catch (dbErr: any) {
      console.warn(`[BulletinService] Error de conexión al regenerar en Supabase: ${dbErr?.message}`);
    }

    const actualizado: Boletin = {
      id,
      numero:
        existingRow?.['codigo']
          ? `Boletín Climático — ${existingRow['codigo']}`
          : memBoletin?.numero || `Boletín Climático — ${groundTruth.periodoEditorial.etiqueta}`,
      periodo: groundTruth.periodoEditorial.etiqueta,
      estado: 'BORRADOR',
      generado: ahoraLegible,
      generadoPor: responsable,
      ultimaModificacion: ahoraLegible,
      modificadoPor: responsable,
      version: siguienteVersion,
      localidades: memBoletin?.localidades || ['Todas las localidades piloto'],
      secciones: memBoletin?.secciones || [
        'Resumen ejecutivo',
        'Radar territorial',
        'Noticias relevantes',
        'Implicancias y agenda',
      ],
      contenido: validation.contenidoSaneado,
    };

    if (memIdx !== -1) {
      this.memoryStore[memIdx] = actualizado;
    } else {
      this.memoryStore.unshift(actualizado);
    }

    return actualizado;
  }
}

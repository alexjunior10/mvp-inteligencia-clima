/**
 * PhenologyService — Servicio de Consulta Fenológica Institucional
 * ANDES CLIMA — FASE 2C
 *
 * Conecta con Supabase Cloud ('localidades', 'cultivos', 'matriz_impacto_agronomico')
 * y delega la resolución determinística en PhenologyEngine.
 */

import { getSupabaseAdminClient } from '../lib/supabase';
import {
  PhenologyEngine,
  PhenologyDTO,
  LocalidadInfo,
  CultivoInfo,
  MatrizImpactoRow,
} from './phenology-engine';

export class PhenologyNotFoundError extends Error {
  public code: string;
  constructor(message: string, code: string = 'NOT_FOUND') {
    super(message);
    this.name = 'PhenologyNotFoundError';
    this.code = code;
  }
}

export class PhenologyService {
  /**
   * Resuelve y valida la localidad en Supabase Cloud.
   */
  public static async getLocalidad(locationId: string): Promise<LocalidadInfo | null> {
    const supabase = getSupabaseAdminClient();
    const cleanId = locationId.toLowerCase().trim();

    const { data, error } = await supabase
      .from('localidades')
      .select('id, nombre, departamento, provincia, altitud_msnm')
      .eq('id', cleanId)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return {
      id: data.id,
      nombre: data.nombre,
      departamento: data.departamento,
      provincia: data.provincia,
      // Altitud estricta: NULL permanece estrictamente NULL sin estimar
      altitud: data.altitud_msnm ?? null,
    };
  }

  /**
   * Resuelve y valida el cultivo en Supabase Cloud por id (slug) o nombre.
   */
  public static async getCultivo(cropIdentifier: string): Promise<CultivoInfo | null> {
    const supabase = getSupabaseAdminClient();
    const cleanQuery = cropIdentifier.trim().toLowerCase();

    // Intentar buscar por id exacto
    const { data: byId } = await supabase
      .from('cultivos')
      .select('id, nombre, categoria')
      .eq('id', cleanQuery)
      .maybeSingle();

    if (byId) {
      return byId;
    }

    // Intentar buscar por nombre insensible a mayúsculas
    const { data: byName } = await supabase
      .from('cultivos')
      .select('id, nombre, categoria')
      .ilike('nombre', cleanQuery)
      .maybeSingle();

    if (byName) {
      return byName;
    }

    // Búsqueda aproximada si contiene la palabra (ej: 'papa nativa' -> 'papa')
    const { data: byApprox } = await supabase
      .from('cultivos')
      .select('id, nombre, categoria');

    if (byApprox) {
      const match = byApprox.find(
        (c) =>
          cleanQuery.includes(c.id) ||
          cleanQuery.includes(c.nombre.toLowerCase()) ||
          c.nombre.toLowerCase().includes(cleanQuery)
      );
      if (match) return match;
    }

    return null;
  }

  /**
   * Consulta las reglas de la matriz de impacto agronómico para una localidad y cultivo.
   */
  public static async getMatrixRows(
    localidadId: string,
    cultivoId: string
  ): Promise<MatrizImpactoRow[]> {
    const supabase = getSupabaseAdminClient();

    const { data, error } = await supabase
      .from('matriz_impacto_agronomico')
      .select('*')
      .eq('localidad_id', localidadId)
      .eq('cultivo_id', cultivoId)
      .order('correlativo_origen', { ascending: true });

    if (error || !data) {
      return [];
    }

    return data as MatrizImpactoRow[];
  }

  /**
   * Ejecuta la consulta fenológica completa a través de PhenologyEngine.
   */
  public static async queryPhenology(params: {
    locationId: string;
    crop: string;
    stage?: string;
    period?: string;
    fenomeno?: string;
  }): Promise<{
    localidad: LocalidadInfo;
    cultivo: CultivoInfo;
    items: PhenologyDTO[];
  }> {
    // 1. Validar localidad oficial
    const localidad = await this.getLocalidad(params.locationId);
    if (!localidad) {
      throw new PhenologyNotFoundError(
        `Localidad con id '${params.locationId}' no encontrada en el catálogo de 11 localidades oficiales.`,
        'LOCATION_NOT_FOUND'
      );
    }

    // 2. Validar cultivo
    const cultivo = await this.getCultivo(params.crop);
    if (!cultivo) {
      throw new PhenologyNotFoundError(
        `Cultivo '${params.crop}' no encontrado en el catálogo oficial de cultivos.`,
        'CROP_NOT_FOUND'
      );
    }

    // 3. Cargar registros existentes en Supabase
    const rows = await this.getMatrixRows(localidad.id, cultivo.id);

    // 4. Resolver mediante PhenologyEngine
    const items = PhenologyEngine.resolve(localidad, cultivo, rows, {
      localidadId: localidad.id,
      cultivoId: cultivo.id,
      faseFenologica: params.stage,
      periodo: params.period,
      fenomeno: params.fenomeno,
    });

    return {
      localidad,
      cultivo,
      items,
    };
  }
}

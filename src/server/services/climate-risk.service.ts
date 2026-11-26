/**
 * Servicio de Riesgo Climático (`ClimateRiskService`)
 * ANDES CLIMA — FASE 2A
 * 
 * Orquestador entre los datos de configuración relacional en Supabase Cloud
 * y el motor determinístico puro ClimateRiskEngine.
 */

import { getSupabaseAdminClient } from '../lib/supabase';
import {
  ClimateRiskEngine,
  ClimateRiskInput,
  ClimateRiskOutput,
  FenomenoClimatico,
  PronosticoInput,
  ReglaConfiguracion,
  UmbralLocalidadConfig,
  VariableReglaConfig,
} from './climate-risk-engine';

export class ClimateRiskService {
  /**
   * Carga la configuración relacional de una regla activa desde Supabase Cloud
   * (variables, ponderaciones y umbrales por localidad).
   */
  public static async loadRuleConfig(
    fenomeno: FenomenoClimatico,
    localidadId: string,
    version?: number
  ): Promise<ReglaConfiguracion | null> {
    const supabase = getSupabaseAdminClient();

    // 1. Obtener la regla activa para este fenómeno
    let query = supabase
      .from('configuracion_reglas')
      .select('id, codigo_regla, fenomeno, version, estado_calibracion')
      .eq('fenomeno', fenomeno)
      .eq('activo', true);

    if (version !== undefined) {
      query = query.eq('version', version);
    } else {
      query = query.order('version', { ascending: false }).limit(1);
    }

    const { data: regRows, error: regError } = await query;
    if (regError || !regRows || regRows.length === 0) {
      return null;
    }

    const reglaRow = regRows[0];
    const reglaId = reglaRow.id;

    // 2. Obtener las variables ponderadas de la regla desde Supabase
    const { data: varRows, error: varError } = await supabase
      .from('variables_regla')
      .select('id, variable_nombre, variable_open_meteo, peso, unidad')
      .eq('regla_id', reglaId);

    if (varError || !varRows) {
      throw new Error(`Error cargando variables_regla para '${reglaRow.codigo_regla}': ${varError?.message}`);
    }

    const variables: VariableReglaConfig[] = varRows.map((v) => ({
      id: v.id,
      variableNombre: v.variable_nombre,
      variableOpenMeteo: v.variable_open_meteo,
      peso: Number(v.peso),
      unidad: v.unidad,
    }));

    // 3. Obtener los umbrales calibrados para esta localidad y regla desde Supabase
    const { data: umbRows, error: umbError } = await supabase
      .from('umbrales_localidad_regla')
      .select('id, localidad_id, variable_nombre, puntaje, operador, valor_min, valor_max, etiqueta_rango, interpretacion')
      .eq('regla_id', reglaId)
      .eq('localidad_id', localidadId.toLowerCase().trim());

    if (umbError) {
      throw new Error(`Error cargando umbrales para localidad '${localidadId}': ${umbError.message}`);
    }

    const umbrales: UmbralLocalidadConfig[] = (umbRows || []).map((u) => ({
      id: u.id,
      localidadId: u.localidad_id,
      variableNombre: u.variable_nombre,
      puntaje: u.puntaje,
      operador: u.operador as any,
      valorMin: u.valor_min !== null ? Number(u.valor_min) : null,
      valorMax: u.valor_max !== null ? Number(u.valor_max) : null,
      etiquetaRango: u.etiqueta_rango,
      interpretacion: u.interpretacion || undefined,
    }));

    return {
      id: reglaRow.id,
      codigoRegla: reglaRow.codigo_regla,
      fenomeno: reglaRow.fenomeno as FenomenoClimatico,
      version: reglaRow.version,
      estadoCalibracion: reglaRow.estado_calibracion as any,
      variables,
      umbrales,
    };
  }

  /**
   * Ejecuta el cálculo determinístico para una localidad y fenómeno determinado,
   * cargando la regla y umbrales directamente desde Supabase Cloud.
   */
  public static async evaluateLocationRisk(
    localidadId: string,
    fenomeno: FenomenoClimatico,
    pronostico: PronosticoInput
  ): Promise<ClimateRiskOutput> {
    const reglaConfig = await this.loadRuleConfig(fenomeno, localidadId);

    const input: ClimateRiskInput = {
      locationId: localidadId,
      fenomeno,
      pronostico,
      regla: reglaConfig,
      timestamp: new Date().toISOString(),
    };

    return ClimateRiskEngine.evaluateRisk(input);
  }
}

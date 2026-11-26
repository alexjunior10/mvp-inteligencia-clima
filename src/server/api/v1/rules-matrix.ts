/**
 * Handler para GET /api/v1/rules/matrix — ANDES CLIMA
 * Expone la matriz territorial de 225 registros actualmente almacenada en Supabase Cloud.
 */

import { getSupabaseAdminClient } from '../../lib/supabase';
import { RuleMatrixItemDTO } from './types';

export async function handleGetRulesMatrix(url: URL): Promise<Response> {
  const localidadId = url.searchParams.get('localidad_id')?.trim().toLowerCase();
  const fenomenoParam = url.searchParams.get('fenomeno')?.trim();

  try {
    const supabase = getSupabaseAdminClient();

    // 1. Obtener catálogo de localidades para mapear nombres bonitos
    const { data: locRows } = await supabase
      .from('localidades')
      .select('id, nombre');

    const locMap = new Map<string, string>();
    (locRows || []).forEach((l) => locMap.set(l.id, l.nombre));

    // 2. Obtener ponderaciones desde variables_regla
    const { data: varRows, error: varError } = await supabase
      .from('variables_regla')
      .select('regla_id, variable_nombre, peso');

    if (varError) {
      return new Response(
        JSON.stringify({
          error: {
            code: 'DATABASE_ERROR',
            message: `Error al consultar variables_regla: ${varError.message}`,
          },
        }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }

    const pesoMap = new Map<string, number>();
    (varRows || []).forEach((v) => {
      pesoMap.set(`${v.regla_id}_${v.variable_nombre.toLowerCase()}`, Number(v.peso));
    });

    // 3. Consultar los umbrales territoriales con join a configuracion_reglas
    let query = supabase
      .from('umbrales_localidad_regla')
      .select('id, regla_id, localidad_id, variable_nombre, puntaje, operador, valor_min, valor_max, etiqueta_rango, interpretacion, configuracion_reglas(codigo_regla, fenomeno, version, estado_calibracion)');

    if (localidadId) {
      query = query.eq('localidad_id', localidadId);
    }

    const { data: rows, error } = await query
      .order('localidad_id', { ascending: true })
      .order('variable_nombre', { ascending: true })
      .order('puntaje', { ascending: true });

    if (error) {
      return new Response(
        JSON.stringify({
          error: {
            code: 'DATABASE_ERROR',
            message: `Error al consultar umbrales_localidad_regla: ${error.message}`,
          },
        }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }

    let mapped: RuleMatrixItemDTO[] = (rows || []).map((row: any) => {
      const reg = row.configuracion_reglas || {};
      const pesoKey = `${row.regla_id}_${row.variable_nombre.toLowerCase()}`;
      const peso = pesoMap.get(pesoKey) ?? 0;

      return {
        id: row.id,
        localidad_id: row.localidad_id,
        localidad_nombre: locMap.get(row.localidad_id) || row.localidad_id,
        fenomeno: reg.fenomeno || '',
        variable: row.variable_nombre,
        operador: row.operador,
        valor_min: row.valor_min !== null ? Number(row.valor_min) : null,
        valor_max: row.valor_max !== null ? Number(row.valor_max) : null,
        score: row.puntaje,
        etiqueta_rango: row.etiqueta_rango,
        peso,
        estado_calibracion: reg.estado_calibracion || '',
        version: reg.version || 1,
        interpretacion: row.interpretacion || null,
      };
    });

    // Filtro opcional por fenómeno si fue provisto
    if (fenomenoParam) {
      mapped = mapped.filter((r) => r.fenomeno.toLowerCase() === fenomenoParam.toLowerCase());
    }

    return new Response(
      JSON.stringify({
        count: mapped.length,
        data: mapped,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: `Error al obtener matriz de reglas: ${err.message}`,
        },
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}

/**
 * Handler para GET /api/v1/locations — ANDES CLIMA
 * Devuelve las 11 localidades piloto oficiales desde Supabase Cloud.
 */

import { getSupabaseAdminClient } from '../../lib/supabase';
import { LocationDTO } from './types';

export async function handleGetLocations(): Promise<Response> {
  try {
    const supabase = getSupabaseAdminClient();

    const { data: rows, error } = await supabase
      .from('localidades')
      .select('id, nombre, departamento, provincia, distrito, latitud, longitud, altitud_msnm, altitud_estado, zona, oficina, fenomeno_principal, fenomeno_secundario')
      .eq('activo', true)
      .order('departamento', { ascending: true })
      .order('nombre', { ascending: true });

    if (error) {
      return new Response(
        JSON.stringify({
          error: {
            code: 'DATABASE_ERROR',
            message: `Error al consultar localidades: ${error.message}`,
          },
        }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }

    const data: LocationDTO[] = (rows || []).map((loc) => ({
      id: loc.id,
      nombre: loc.nombre,
      slug: loc.id,
      departamento: loc.departamento,
      provincia: loc.provincia,
      distrito: loc.distrito,
      latitud: Number(loc.latitud),
      longitud: Number(loc.longitud),
      altitud: loc.altitud_msnm,
      altitud_estado: loc.altitud_estado || 'Pendiente de validación',
      zona: loc.zona,
      oficina: loc.oficina,
      fenomeno_principal: loc.fenomeno_principal,
      fenomeno_secundario: loc.fenomeno_secundario,
    }));

    return new Response(
      JSON.stringify({ data }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-cache',
        },
      }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: err.message || 'Error interno del servidor.',
        },
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}

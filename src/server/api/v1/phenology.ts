/**
 * Handler para GET /api/v1/phenology — ANDES CLIMA
 * FASE 2C: PHENOLOGY ENGINE ENDPOINT
 *
 * Consulta la matriz fenológica institucional respetando los estados de validación
 * y la regla de no invención.
 */

import { PhenologyService, PhenologyNotFoundError } from '../../services/phenology.service';

export async function handleGetPhenology(url: URL): Promise<Response> {
  const locationId = url.searchParams.get('location_id')?.trim();
  const crop = url.searchParams.get('crop')?.trim();
  const stage = url.searchParams.get('stage')?.trim() || undefined;
  const period = url.searchParams.get('period')?.trim() || undefined;
  const fenomeno = url.searchParams.get('fenomeno')?.trim() || undefined;

  // 1. Validación de parámetros requeridos
  if (!locationId) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'MISSING_PARAMETER',
          message: "El parámetro 'location_id' es obligatorio.",
        },
      }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  if (!crop) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'MISSING_PARAMETER',
          message: "El parámetro 'crop' es obligatorio.",
        },
      }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  try {
    // 2. Delegar en PhenologyService (sin lógica de negocio en el handler HTTP)
    const result = await PhenologyService.queryPhenology({
      locationId,
      crop,
      stage,
      period,
      fenomeno,
    });

    return new Response(
      JSON.stringify({
        count: result.items.length,
        data: result.items,
        localidad: result.localidad,
        cultivo: result.cultivo,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  } catch (err: unknown) {
    if (err instanceof PhenologyNotFoundError) {
      return new Response(
        JSON.stringify({
          error: {
            code: err.code,
            message: err.message,
          },
        }),
        {
          status: 404,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }

    const message = err instanceof Error ? err.message : 'Error interno al consultar fenología.';
    return new Response(
      JSON.stringify({
        error: {
          code: 'INTERNAL_ERROR',
          message,
        },
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}

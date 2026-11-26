/**
 * Handler para GET /api/v1/agro-impact — ANDES CLIMA
 * FASE 2C: AGRO IMPACT ENGINE ENDPOINT
 *
 * Integra clima dinámico, riesgo determinístico y fenología biofísica
 * respetando la separación estricta de responsabilidades.
 */

import { AgroImpactService } from '../../services/agro-impact.service';
import { PhenologyNotFoundError } from '../../services/phenology.service';
import { FenomenoClimatico } from '../../services/climate-risk-engine';

export async function handleGetAgroImpact(url: URL): Promise<Response> {
  const locationId = url.searchParams.get('location_id')?.trim();
  const crop = url.searchParams.get('crop')?.trim();
  const stage = url.searchParams.get('stage')?.trim() || undefined;
  const period = url.searchParams.get('period')?.trim() || undefined;
  const fenomenoParam = url.searchParams.get('fenomeno')?.trim();

  // 1. Validación de parámetros obligatorios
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

  // 2. Validación de fenómeno opcional
  if (fenomenoParam && !['Heladas', 'Lluvias'].includes(fenomenoParam)) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'INVALID_PARAMETER',
          message: "El parámetro 'fenomeno' debe ser 'Heladas' o 'Lluvias'.",
        },
      }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  // 3. Soporte para parámetros manuales de clima (para pruebas determinísticas)
  let manualWeather: Record<string, number | null> | undefined = undefined;
  const hasManualWeather =
    url.searchParams.has('tmin') ||
    url.searchParams.has('precipitacion_acumulada') ||
    url.searchParams.has('cloud_cover') ||
    url.searchParams.has('wind_speed_10m');

  if (hasManualWeather) {
    manualWeather = {};
    if (url.searchParams.has('tmin')) {
      const v = parseFloat(url.searchParams.get('tmin')!);
      manualWeather.tmin = isNaN(v) ? null : v;
    }
    if (url.searchParams.has('precipitacion_acumulada')) {
      const v = parseFloat(url.searchParams.get('precipitacion_acumulada')!);
      manualWeather.precipitacion_acumulada = isNaN(v) ? null : v;
    }
    if (url.searchParams.has('cloud_cover')) {
      const v = parseFloat(url.searchParams.get('cloud_cover')!);
      manualWeather.cloud_cover = isNaN(v) ? null : v;
    }
    if (url.searchParams.has('wind_speed_10m')) {
      const v = parseFloat(url.searchParams.get('wind_speed_10m')!);
      manualWeather.wind_speed_10m = isNaN(v) ? null : v;
    }
  }

  try {
    // 4. Delegar en AgroImpactService
    const result = await AgroImpactService.queryAgroImpact({
      locationId,
      crop,
      stage,
      period,
      fenomeno: (fenomenoParam as FenomenoClimatico) || undefined,
      manualWeather,
    });

    return new Response(
      JSON.stringify({
        data: result,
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

    const message = err instanceof Error ? err.message : 'Error interno al evaluar impacto agroclimático.';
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

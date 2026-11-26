/**
 * Handler para GET /api/v1/weather/grid — ANDES CLIMA
 * Devuelve la grilla territorial continua (14 días) desde Open-Meteo cacheada 60 min.
 */

import { WeatherGridService } from '../../services/weather-grid.service';

export async function handleGetWeatherGrid(url: URL): Promise<Response> {
  const forceRefresh = url.searchParams.get('refresh') === 'true';

  try {
    const grid = await WeatherGridService.getPeruGrid14d(forceRefresh);
    return new Response(JSON.stringify(grid), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return new Response(
      JSON.stringify({
        error: {
          code: 'UPSTREAM_WEATHER_GRID_ERROR',
          message: `Error al consultar la grilla meteorológica: ${msg}`,
        },
      }),
      {
        status: 502,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}

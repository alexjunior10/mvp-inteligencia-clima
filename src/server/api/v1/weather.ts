/**
 * Handler para GET /api/v1/weather/forecast — ANDES CLIMA
 * Devuelve la serie meteorológica diaria consumida y cacheada desde Open-Meteo.
 */

import { getSupabaseAdminClient } from '../../lib/supabase';
import { OpenMeteoClient } from '../../services/open-meteo.service';
import { WeatherForecastDTO, WeatherDayDTO } from './types';

export async function handleGetWeatherForecast(url: URL): Promise<Response> {
  const locationId = url.searchParams.get('location_id')?.trim().toLowerCase();
  const daysParam = url.searchParams.get('days') || '7';
  const forceRefresh = url.searchParams.get('refresh') === 'true';

  // 1. Validación de location_id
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

  // 2. Validación de days (1 a 14 días)
  const days = parseInt(daysParam, 10);
  if (isNaN(days) || days < 1 || days > 14) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'INVALID_PARAMETER',
          message: "El parámetro 'days' debe ser un número entero entre 1 y 14.",
        },
      }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  try {
    const supabase = getSupabaseAdminClient();

    // 3. Verificar que la localidad existe en Supabase
    const { data: locRow, error: locError } = await supabase
      .from('localidades')
      .select('id, nombre, latitud, longitud')
      .eq('id', locationId)
      .single();

    if (locError || !locRow) {
      return new Response(
        JSON.stringify({
          error: {
            code: 'LOCATION_NOT_FOUND',
            message: `La localidad con id '${locationId}' no existe en el catálogo oficial de localidades.`,
          },
        }),
        {
          status: 404,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }

    // 4. Consultar OpenMeteoClient con las coordenadas oficiales y horizonte solicitado
    const forecast = await OpenMeteoClient.getForecast(
      locRow.id,
      Number(locRow.latitud),
      Number(locRow.longitud),
      forceRefresh,
      days
    );

    // 5. Normalizar días solicitados
    const slicedDays = forecast.dias.slice(0, days);

    const data: WeatherDayDTO[] = slicedDays.map((d) => ({
      fecha: d.fecha,
      temperatura_min: d.temperaturaMin,
      temperatura_max: d.temperaturaMax,
      precipitacion: d.precipitacionSum,
      horas_precipitacion: d.precipitacionHoras,
      probabilidad_precipitacion_max: d.precipitacionProbMax,
      nubosidad: d.nubosidadPromedio,
      viento: d.velocidadVientoMax,
      weather_code: d.weatherCode,
    }));

    const responsePayload: WeatherForecastDTO = {
      location_id: locRow.id,
      location: locRow.nombre,
      timezone: 'America/Lima',
      days: data.length,
      data,
    };

    return new Response(
      JSON.stringify(responsePayload),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=1800', // Caché de 30 minutos
        },
      }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'UPSTREAM_WEATHER_ERROR',
          message: `Error al consultar el servicio meteorológico externo: ${err.message}`,
        },
      }),
      {
        status: 502,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}

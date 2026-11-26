import { z } from 'zod';
import { getSupabaseAdminClient } from '../lib/supabase';

try {
  process.loadEnvFile?.();
} catch {
  // Ignora si no existe .env en el entorno o ya fue cargado
}

/**
 * Esquema Zod de validación para la respuesta de Open-Meteo API
 */
export const OpenMeteoDailyResponseSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  generationtime_ms: z.number().optional(),
  utc_offset_seconds: z.number().optional(),
  timezone: z.string(),
  timezone_abbreviation: z.string().optional(),
  elevation: z.number().optional(),
  daily: z.object({
    time: z.array(z.string()),
    temperature_2m_min: z.array(z.number().nullable()),
    temperature_2m_max: z.array(z.number().nullable()),
    precipitation_sum: z.array(z.number().nullable()),
    precipitation_hours: z.array(z.number().nullable()),
    precipitation_probability_max: z.array(z.number().nullable()),
    wind_speed_10m_max: z.array(z.number().nullable()),
    weather_code: z.array(z.number().nullable()),
  }),
  hourly: z
    .object({
      time: z.array(z.string()),
      cloud_cover: z.array(z.number().nullable()),
    })
    .optional(),
});

export type OpenMeteoDailyResponse = z.infer<typeof OpenMeteoDailyResponseSchema>;

export interface PronosticoNormalizadoDia {
  fecha: string; // YYYY-MM-DD
  temperaturaMin: number | null;
  temperaturaMax: number | null;
  precipitacionSum: number | null;
  precipitacionHoras: number | null;
  precipitacionProbMax: number | null;
  velocidadVientoMax: number | null;
  nubosidadPromedio: number | null;
  weatherCode: number | null;
}

export interface OpenMeteoResult {
  localidadId: string;
  latitud: number;
  longitud: number;
  consultadoAt: string;
  desdeCache: boolean;
  dias: PronosticoNormalizadoDia[];
}

interface CacheEntry {
  timestamp: number;
  data: OpenMeteoResult;
}

/**
 * OpenMeteoClient — ANDES CLIMA
 * Ingestión y normalización de pronósticos meteorológicos físicos a 7 días.
 * Caché en memoria de 60 minutos con persistencia en Supabase.
 */
export class OpenMeteoClient {
  private static cache: Map<string, CacheEntry> = new Map();
  private static readonly CACHE_TTL_MS = 60 * 60 * 1000; // 60 minutos

  /**
   * Obtiene la configuración de conexión hacia Open-Meteo.
   * Si OPEN_METEO_API_KEY está configurada, utiliza customer-api.open-meteo.com con autenticación.
   */
  public static getApiConfig(): { baseUrl: string; hasApiKey: boolean; isCommercial: boolean; apiKey?: string } {
    try {
      process.loadEnvFile?.();
    } catch {
      // Ignora si ya está cargado
    }
    const apiKey = process.env.OPEN_METEO_API_KEY?.trim() || undefined;
    const envBaseUrl = process.env.OPEN_METEO_BASE_URL?.trim();

    // Determinar URL base: si se especificó en env, o si hay API key usar customer-api, sino fallback a público
    const baseUrl =
      envBaseUrl ||
      (apiKey
        ? 'https://customer-api.open-meteo.com/v1/forecast'
        : 'https://api.open-meteo.com/v1/forecast');

    const isCommercial = baseUrl.includes('customer-api') || Boolean(apiKey);

    return {
      baseUrl,
      hasApiKey: Boolean(apiKey),
      isCommercial,
      apiKey,
    };
  }

  /**
   * Obtiene el pronóstico meteorológico (hasta 14 días) para una localidad y coordenadas.
   */
  public static async getForecast(
    localidadId: string,
    latitud: number,
    longitud: number,
    forceRefresh: boolean = false,
    forecastDays: number = 7
  ): Promise<OpenMeteoResult> {
    const safeDays = Math.max(1, Math.min(14, Math.trunc(forecastDays)));
    const cacheKey = `${localidadId}_${latitud.toFixed(4)}_${longitud.toFixed(4)}_${safeDays}d`;
    const now = Date.now();

    // 1. Verificar caché en memoria
    if (!forceRefresh) {
      const cached = this.cache.get(cacheKey);
      if (cached && now - cached.timestamp < this.CACHE_TTL_MS) {
        return {
          ...cached.data,
          desdeCache: true,
        };
      }
    }

    // 2. Consulta HTTP oficial a Open-Meteo
    const config = this.getApiConfig();

    const params = new URLSearchParams({
      latitude: latitud.toFixed(6),
      longitude: longitud.toFixed(6),
      daily: [
        'temperature_2m_min',
        'temperature_2m_max',
        'precipitation_sum',
        'precipitation_hours',
        'precipitation_probability_max',
        'wind_speed_10m_max',
        'weather_code',
      ].join(','),
      hourly: 'cloud_cover',
      timezone: 'America/Lima',
      forecast_days: String(safeDays),
    });

    if (config.apiKey) {
      params.set('apikey', config.apiKey);
    }

    const url = `${config.baseUrl}?${params.toString()}`;

    let rawData: unknown;
    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`Open-Meteo HTTP ${response.status}: ${response.statusText}`);
      }

      rawData = await response.json();
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      // Redacción preventiva de apikey en cualquier mensaje de error
      const sanitizedMsg = errorMsg.replace(/([?&]apikey=)[^&\s]+/gi, '$1***REDACTED***');
      throw new Error(`Fallo en conexión con Open-Meteo para localidad '${localidadId}': ${sanitizedMsg}`);
    }

    // 3. Validación estricta con Zod
    const parsed = OpenMeteoDailyResponseSchema.safeParse(rawData);
    if (!parsed.success) {
      throw new Error(
        `Estructura inesperada de Open-Meteo para '${localidadId}': ${JSON.stringify(parsed.error.format())}`
      );
    }

    const { daily, hourly } = parsed.data;

    // Calcular nubosidad promedio por día a partir de datos horarios si están disponibles
    const nubosidadPorDia: Record<string, number> = {};
    if (hourly && hourly.time && hourly.cloud_cover) {
      const conteoPorDia: Record<string, { suma: number; total: number }> = {};
      for (let i = 0; i < hourly.time.length; i++) {
        const dia = hourly.time[i].split('T')[0];
        const cloud = hourly.cloud_cover[i];
        if (cloud !== null && cloud !== undefined) {
          if (!conteoPorDia[dia]) conteoPorDia[dia] = { suma: 0, total: 0 };
          conteoPorDia[dia].suma += cloud;
          conteoPorDia[dia].total += 1;
        }
      }
      for (const dia in conteoPorDia) {
        if (conteoPorDia[dia].total > 0) {
          nubosidadPorDia[dia] = Number((conteoPorDia[dia].suma / conteoPorDia[dia].total).toFixed(1));
        }
      }
    }

    // 4. Normalizar registros diarios
    const dias: PronosticoNormalizadoDia[] = [];
    for (let i = 0; i < daily.time.length; i++) {
      const fecha = daily.time[i];
      dias.push({
        fecha,
        temperaturaMin: daily.temperature_2m_min[i],
        temperaturaMax: daily.temperature_2m_max[i],
        precipitacionSum: daily.precipitation_sum[i],
        precipitacionHoras: daily.precipitation_hours[i],
        precipitacionProbMax: daily.precipitation_probability_max[i],
        velocidadVientoMax: daily.wind_speed_10m_max[i],
        nubosidadPromedio: nubosidadPorDia[fecha] ?? null,
        weatherCode: daily.weather_code[i],
      });
    }

    const result: OpenMeteoResult = {
      localidadId,
      latitud,
      longitud,
      consultadoAt: new Date().toISOString(),
      desdeCache: false,
      dias,
    };

    // 5. Actualizar caché en memoria
    this.cache.set(cacheKey, { timestamp: now, data: result });

    // 6. Intentar persistencia en Supabase (si está configurada)
    await this.persistirEnSupabase(localidadId, dias).catch((err) => {
      console.warn(`[OpenMeteoClient] No se pudo persistir en Supabase para '${localidadId}':`, err.message);
    });

    return result;
  }

  /**
   * Persiste la serie de pronósticos en la tabla `pronosticos_meteorologicos`.
   */
  private static async persistirEnSupabase(
    localidadId: string,
    dias: PronosticoNormalizadoDia[]
  ): Promise<void> {
    if (!process.env.SUPABASE_URL) return;

    try {
      const supabase = getSupabaseAdminClient();
      const rows = dias.map((d) => ({
        localidad_id: localidadId,
        fecha: d.fecha,
        hora_actualizacion: new Date().toISOString(),
        temperatura_min: d.temperaturaMin,
        temperatura_max: d.temperaturaMax,
        precipitacion_sum: d.precipitacionSum,
        precipitacion_horas: d.precipitacionHoras,
        precipitacion_prob_max: d.precipitacionProbMax,
        velocidad_viento_max: d.velocidadVientoMax,
        nubosidad_promedio: d.nubosidadPromedio,
        weather_code: d.weatherCode,
        es_pronostico: true,
        fuente: 'Open-Meteo',
      }));

      const { error } = await supabase
        .from('pronosticos_meteorologicos')
        .upsert(rows, { onConflict: 'localidad_id,fecha,fuente' });

      if (error) {
        throw new Error(error.message);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`Error al persistir pronósticos en Supabase: ${msg}`);
    }
  }

  /**
   * Limpia la caché en memoria (útil para pruebas unitarias).
   */
  public static clearCache(): void {
    this.cache.clear();
  }
}

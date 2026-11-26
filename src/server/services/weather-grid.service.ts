import { z } from 'zod';
import { OpenMeteoClient } from './open-meteo.service';

/**
 * Especificación de la Grilla Meteorológica Regional (Sudamérica Oeste y Pacífico)
 * - Cobertura: Lat +6.0° a -25.5° | Lon -92.0° a -51.5°
 *   (Océano Pacífico amplio, Ecuador, Colombia, Perú completo, Brasil occidental/central, Bolivia, norte de Chile)
 * - Paso espacial: 2.25° (~250 km entre nodos)
 * - Filas: 15 (Norte a Sur) | Columnas: 19 (Oeste a Este)
 * - Total de puntos: 15 × 19 = 285 coordenadas
 * - Consumo Open-Meteo: 4 peticiones HTTP en paralelo (~72 puntos c/u), cacheadas 60 min.
 */
export const PERU_GRID_SPEC = {
  resolutionDeg: 2.25,
  approxSpacingKm: 250,
  rows: 15,
  cols: 19,
  latNorth: 6.0,
  latSouth: -25.5,
  lonWest: -92.0,
  lonEast: -51.5,
  horizonDays: 14,
} as const;

const GridPointResponseSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  daily: z.object({
    time: z.array(z.string()),
    temperature_2m_min: z.array(z.number().nullable()),
    temperature_2m_max: z.array(z.number().nullable()),
    precipitation_sum: z.array(z.number().nullable()),
    wind_speed_10m_max: z.array(z.number().nullable()),
    et0_fao_evapotranspiration: z.array(z.number().nullable()).optional(),
  }),
});

export interface WeatherGridDaySlice {
  fecha: string;
  tmin: Array<number | null>;
  tmax: Array<number | null>;
  precipitacion: Array<number | null>;
  viento: Array<number | null>;
  et0: Array<number | null>;
}

export interface WeatherGridResult {
  metadata: {
    source: string;
    horizonDays: number;
    resolutionDeg: number;
    approxSpacingKm: number;
    rows: number;
    cols: number;
    totalPoints: number;
    bounds: {
      latNorth: number;
      latSouth: number;
      lonWest: number;
      lonEast: number;
    };
    interpolationNote: string;
    consultadoAt: string;
    desdeCache: boolean;
  };
  dates: string[];
  days: WeatherGridDaySlice[];
}

function buildGridCoordinates(): Array<{ lat: number; lon: number }> {
  const coords: Array<{ lat: number; lon: number }> = [];
  for (let r = 0; r < PERU_GRID_SPEC.rows; r++) {
    const lat = Number((PERU_GRID_SPEC.latNorth - r * PERU_GRID_SPEC.resolutionDeg).toFixed(2));
    for (let c = 0; c < PERU_GRID_SPEC.cols; c++) {
      const lon = Number((PERU_GRID_SPEC.lonWest + c * PERU_GRID_SPEC.resolutionDeg).toFixed(2));
      coords.push({ lat, lon });
    }
  }
  return coords;
}

async function fetchBatchFromOpenMeteo(
  coords: Array<{ lat: number; lon: number }>,
  days: number
): Promise<Array<z.infer<typeof GridPointResponseSchema>>> {
  const config = OpenMeteoClient.getApiConfig();
  const params = new URLSearchParams({
    latitude: coords.map((p) => p.lat.toFixed(2)).join(','),
    longitude: coords.map((p) => p.lon.toFixed(2)).join(','),
    daily: [
      'temperature_2m_min',
      'temperature_2m_max',
      'precipitation_sum',
      'wind_speed_10m_max',
      'et0_fao_evapotranspiration',
    ].join(','),
    timezone: 'America/Lima',
    forecast_days: String(days),
  });

  if (config.apiKey) {
    params.set('apikey', config.apiKey);
  }

  const response = await fetch(`${config.baseUrl}?${params.toString()}`, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Open-Meteo Grid HTTP ${response.status}: ${response.statusText}`);
  }

  const raw: unknown = await response.json();
  const list = Array.isArray(raw) ? raw : [raw];
  return z.array(GridPointResponseSchema).parse(list);
}

export class WeatherGridService {
  private static cache: { timestamp: number; data: WeatherGridResult } | null = null;
  private static readonly CACHE_TTL_MS = 60 * 60 * 1000; // 60 minutos

  public static async getPeruGrid14d(forceRefresh: boolean = false): Promise<WeatherGridResult> {
    const now = Date.now();
    if (!forceRefresh && this.cache && now - this.cache.timestamp < this.CACHE_TTL_MS) {
      return {
        ...this.cache.data,
        metadata: {
          ...this.cache.data.metadata,
          desdeCache: true,
        },
      };
    }

    const coords = buildGridCoordinates();
    const batchSize = 72;
    const batches: Array<Array<{ lat: number; lon: number }>> = [];
    for (let i = 0; i < coords.length; i += batchSize) {
      batches.push(coords.slice(i, i + batchSize));
    }
    const batchResults = await Promise.all(
      batches.map((b) => fetchBatchFromOpenMeteo(b, PERU_GRID_SPEC.horizonDays))
    );

    const points = batchResults.flat();
    const dates = points[0]?.daily.time || [];
    const days: WeatherGridDaySlice[] = dates.map((fecha, dayIdx) => ({
      fecha,
      tmin: points.map((pt) => pt.daily.temperature_2m_min[dayIdx] ?? null),
      tmax: points.map((pt) => pt.daily.temperature_2m_max[dayIdx] ?? null),
      precipitacion: points.map((pt) => pt.daily.precipitation_sum[dayIdx] ?? null),
      viento: points.map((pt) => pt.daily.wind_speed_10m_max[dayIdx] ?? null),
      et0: points.map((pt) => pt.daily.et0_fao_evapotranspiration?.[dayIdx] ?? null),
    }));

    const result: WeatherGridResult = {
      metadata: {
        source: 'Open-Meteo',
        horizonDays: dates.length || PERU_GRID_SPEC.horizonDays,
        resolutionDeg: PERU_GRID_SPEC.resolutionDeg,
        approxSpacingKm: PERU_GRID_SPEC.approxSpacingKm,
        rows: PERU_GRID_SPEC.rows,
        cols: PERU_GRID_SPEC.cols,
        totalPoints: points.length,
        bounds: {
          latNorth: PERU_GRID_SPEC.latNorth,
          latSouth: PERU_GRID_SPEC.latSouth,
          lonWest: PERU_GRID_SPEC.lonWest,
          lonEast: PERU_GRID_SPEC.lonEast,
        },
        interpolationNote:
          'Superficie continua estimada por interpolación bilineal sobre grilla regional Open-Meteo (2.25° / ~250 km; Pacífico, Perú y países vecinos). Temperaturas corresponden al aire a 2 m.',
        consultadoAt: new Date().toISOString(),
        desdeCache: false,
      },
      dates,
      days,
    };

    this.cache = { timestamp: now, data: result };
    return result;
  }
}

/**
 * React Query Hooks para la API Headless /api/v1 — ANDES CLIMA
 * FASE 2B: PASO 1
 */

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type {
  LocationDTO,
  WeatherForecastDTO,
  ClimateRiskDTO,
  RuleMatrixItemDTO,
  PhenologyDTO,
  AgroImpactDTO,
} from '@/lib/api/types';

export function useLocations() {
  return useQuery<LocationDTO[]>({
    queryKey: ['locations'],
    queryFn: () => api.getLocations(),
    staleTime: 1000 * 60 * 60, // 1 hora
  });
}

export function useWeatherForecast(locationId?: string, days: number = 7) {
  return useQuery<WeatherForecastDTO>({
    queryKey: ['weather-forecast', locationId, days],
    queryFn: () => api.getWeatherForecast(locationId!, days),
    enabled: Boolean(locationId),
    staleTime: 1000 * 60 * 30, // 30 minutos
  });
}

export function useClimateRisks(locationId?: string, fenomeno?: 'Heladas' | 'Lluvias') {
  return useQuery<ClimateRiskDTO[]>({
    queryKey: ['climate-risks', locationId, fenomeno],
    queryFn: () => api.getClimateRisks(locationId!, fenomeno),
    enabled: Boolean(locationId),
    staleTime: 1000 * 60 * 15, // 15 minutos
  });
}

export function useAllLocationsRisks(locations?: LocationDTO[]) {
  const locIds = locations?.map((l) => l.id).sort().join(',') || '';
  return useQuery<Record<string, ClimateRiskDTO[]>>({
    queryKey: ['all-locations-risks', locIds],
    queryFn: async () => {
      if (!locations || locations.length === 0) return {};
      const results: Record<string, ClimateRiskDTO[]> = {};
      await Promise.all(
        locations.map(async (loc) => {
          try {
            const risks = await api.getClimateRisks(loc.id);
            results[loc.id] = risks;
          } catch {
            results[loc.id] = [];
          }
        })
      );
      return results;
    },
    enabled: Boolean(locations && locations.length > 0),
    staleTime: 1000 * 60 * 15, // 15 minutos
  });
}

export function useRulesMatrix(filter?: { localidad_id?: string; fenomeno?: string }) {
  return useQuery<{ count: number; data: RuleMatrixItemDTO[] }>({
    queryKey: ['rules-matrix', filter?.localidad_id, filter?.fenomeno],
    queryFn: () => api.getRulesMatrix(filter),
    staleTime: 1000 * 60 * 60, // 1 hora
  });
}

export function usePhenology(params: {
  locationId?: string;
  crop?: string;
  stage?: string;
  period?: string;
}) {
  return useQuery<{ count: number; data: PhenologyDTO[] }>({
    queryKey: ['phenology', params.locationId, params.crop, params.stage, params.period],
    queryFn: () =>
      api.getPhenology({
        locationId: params.locationId!,
        crop: params.crop!,
        stage: params.stage,
        period: params.period,
      }),
    enabled: Boolean(params.locationId && params.crop),
    staleTime: 1000 * 60 * 60, // 1 hora
  });
}

import { DROUGHT_ERA5_DATA, type LocalityData as DroughtLocalityData } from '../data/drought-era5-data';

export interface DroughtApiResponse {
  todayDate: string;
  cutoffDate: string;
  latencyDays: number;
  source: string;
  warning?: string;
  data: Record<string, DroughtLocalityData>;
}

export function useDroughtData() {
  return useQuery<DroughtApiResponse>({
    queryKey: ['drought-era5-live'],
    queryFn: async () => {
      const res = await fetch('/api/v1/drought');
      if (!res.ok) throw new Error('Error cargando datos de sequías');
      return res.json();
    },
    initialData: {
      todayDate: new Date().toISOString().slice(0, 10),
      cutoffDate: '2026-10-21',
      latencyDays: 10,
      source: 'ECMWF ERA5',
      data: DROUGHT_ERA5_DATA,
    },
    initialDataUpdatedAt: 0,
    staleTime: 1000 * 60 * 30, // 30 minutos
  });
}

export interface DroughtBalance7dDay {
  fecha: string;
  lluviaMm: number | null;
  et0Mm: number | null;
  balanceMm: number | null;
}

export function useDroughtBalance7d(lat?: number, lon?: number) {
  return useQuery<{
    days: DroughtBalance7dDay[];
    totalRain7d: number | null;
    totalEt07d: number | null;
    netBalance7d: number | null;
  }>({
    queryKey: ['drought-balance-7d', lat, lon],
    enabled: typeof lat === 'number' && typeof lon === 'number',
    queryFn: async () => {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=precipitation_sum,et0_fao_evapotranspiration&forecast_days=7&timezone=America%2FLima`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Error consultando balance hídrico 7d en Open-Meteo');
      const json = await res.json();
      const times: string[] = json?.daily?.time || [];
      const rain: Array<number | null> = json?.daily?.precipitation_sum || [];
      const et0: Array<number | null> = json?.daily?.et0_fao_evapotranspiration || [];

      let totalRain = 0;
      let totalEt0 = 0;
      let hasRain = false;
      let hasEt0 = false;

      const days: DroughtBalance7dDay[] = times.map((fecha, idx) => {
        const r = rain[idx] ?? null;
        const e = et0[idx] ?? null;
        if (r !== null) {
          totalRain += r;
          hasRain = true;
        }
        if (e !== null) {
          totalEt0 += e;
          hasEt0 = true;
        }
        return {
          fecha,
          lluviaMm: r,
          et0Mm: e,
          balanceMm: r !== null && e !== null ? Number((r - e).toFixed(1)) : null,
        };
      });

      const totalRain7d = hasRain ? Number(totalRain.toFixed(1)) : null;
      const totalEt07d = hasEt0 ? Number(totalEt0.toFixed(1)) : null;
      const netBalance7d =
        totalRain7d !== null && totalEt07d !== null
          ? Number((totalRain7d - totalEt07d).toFixed(1))
          : null;

      return { days, totalRain7d, totalEt07d, netBalance7d };
    },
    staleTime: 1000 * 60 * 30,
  });
}

export interface WeatherGrid14dDTO {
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
  days: Array<{
    fecha: string;
    tmin: Array<number | null>;
    tmax: Array<number | null>;
    precipitacion: Array<number | null>;
    viento: Array<number | null>;
    et0: Array<number | null>;
  }>;
}

export function useWeatherGrid14d() {
  return useQuery<WeatherGrid14dDTO>({
    queryKey: ['weather-grid-14d-regional-v2'],
    queryFn: async () => {
      const res = await fetch('/api/v1/weather/grid');
      if (!res.ok) throw new Error('Error cargando grilla meteorológica de 14 días');
      return res.json();
    },
    staleTime: 1000 * 60 * 30, // 30 minutos
  });
}

export function useAgroImpact(params: {
  locationId?: string;
  crop?: string;
  stage?: string;
  fenomeno?: string;
}) {
  return useQuery<AgroImpactDTO>({
    queryKey: ['agro-impact', params.locationId, params.crop, params.stage, params.fenomeno],
    queryFn: () =>
      api.getAgroImpact({
        locationId: params.locationId!,
        crop: params.crop!,
        stage: params.stage,
        fenomeno: params.fenomeno,
      }),
    enabled: Boolean(params.locationId && params.crop),
    staleTime: 1000 * 60 * 15, // 15 minutos
  });
}


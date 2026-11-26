/**
 * Cliente HTTP para la API Headless /api/v1 — ANDES CLIMA
 * Utilizado por el Frontend para comunicarse exclusivamente a través de endpoints institucionales.
 */

import {
  LocationDTO,
  WeatherForecastDTO,
  ClimateRiskDTO,
  RuleMatrixItemDTO,
  PhenologyDTO,
  AgroImpactDTO,
} from './types';

export class ApiClientError extends Error {
  public code: string;
  public status: number;
  public details?: unknown;

  constructor(message: string, code: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorJson: any;
    try {
      errorJson = await res.json();
    } catch {
      throw new ApiClientError(
        `Error HTTP ${res.status}: ${res.statusText}`,
        'HTTP_ERROR',
        res.status
      );
    }

    const code = errorJson?.error?.code || 'UNKNOWN_ERROR';
    const message = errorJson?.error?.message || `Error HTTP ${res.status}`;
    throw new ApiClientError(message, code, res.status, errorJson?.error?.details);
  }

  return res.json() as Promise<T>;
}

export const api = {
  /**
   * Obtiene las 11 localidades piloto oficiales desde Supabase.
   */
  async getLocations(): Promise<LocationDTO[]> {
    const res = await fetch('/api/v1/locations');
    const json = await handleResponse<{ data: LocationDTO[] }>(res);
    return json.data;
  },

  /**
   * Obtiene el pronóstico meteorológico diario a 7 días para una localidad.
   */
  async getWeatherForecast(locationId: string, days: number = 7): Promise<WeatherForecastDTO> {
    const params = new URLSearchParams({ location_id: locationId, days: String(days) });
    const res = await fetch(`/api/v1/weather/forecast?${params.toString()}`);
    return handleResponse<WeatherForecastDTO>(res);
  },

  /**
   * Evalúa determinísticamente el riesgo climático a través de ClimateRiskEngine.
   */
  async getClimateRisks(
    locationId: string,
    fenomeno?: 'Heladas' | 'Lluvias'
  ): Promise<ClimateRiskDTO[]> {
    const params = new URLSearchParams({ location_id: locationId });
    if (fenomeno) {
      params.set('fenomeno', fenomeno);
    }
    const res = await fetch(`/api/v1/risks?${params.toString()}`);
    const json = await handleResponse<{ data: any[] }>(res);
    return (json.data || []).map((r) => ({
      ...r,
      // Normalización bidireccional (snake_case oficial + camelCase)
      nivel_riesgo_etiqueta: r.nivel_riesgo_etiqueta || r.nivelRiesgo || 'Sin datos',
      nivelRiesgo: r.nivel_riesgo_etiqueta || r.nivelRiesgo || 'Sin datos',
      codigo_resultado: r.codigo_resultado || r.codigoResultado,
      codigoResultado: r.codigo_resultado || r.codigoResultado,
      genera_alerta: r.genera_alerta ?? r.generaAlerta ?? false,
      generaAlerta: r.genera_alerta ?? r.generaAlerta ?? false,
      regla: r.regla ?? r.reglaAplicada ?? null,
      reglaAplicada: r.regla ?? r.reglaAplicada ?? null,
      version_regla: r.version_regla ?? r.versionRegla ?? null,
      versionRegla: r.version_regla ?? r.versionRegla ?? null,
    }));
  },

  /**
   * Consulta la matriz territorial de 225 reglas almacenada en Supabase.
   */
  async getRulesMatrix(filter?: {
    localidad_id?: string;
    fenomeno?: string;
  }): Promise<{ count: number; data: RuleMatrixItemDTO[] }> {
    const params = new URLSearchParams();
    if (filter?.localidad_id) params.set('localidad_id', filter.localidad_id);
    if (filter?.fenomeno) params.set('fenomeno', filter.fenomeno);

    const queryString = params.toString();
    const url = `/api/v1/rules/matrix${queryString ? `?${queryString}` : ''}`;
    const res = await fetch(url);
    return handleResponse<{ count: number; data: RuleMatrixItemDTO[] }>(res);
  },

  /**
   * Consulta la matriz fenológica institucional para una localidad y cultivo.
   */
  async getPhenology(params: {
    locationId: string;
    crop: string;
    stage?: string;
    period?: string;
  }): Promise<{ count: number; data: PhenologyDTO[] }> {
    const query = new URLSearchParams({
      location_id: params.locationId,
      crop: params.crop,
    });
    if (params.stage) query.set('stage', params.stage);
    if (params.period) query.set('period', params.period);

    const res = await fetch(`/api/v1/phenology?${query.toString()}`);
    return handleResponse<{ count: number; data: PhenologyDTO[] }>(res);
  },

  /**
   * Evalúa el impacto agroclimático integrando clima, riesgo y fenología.
   */
  async getAgroImpact(params: {
    locationId: string;
    crop: string;
    stage?: string;
    fenomeno?: string;
  }): Promise<AgroImpactDTO> {
    const query = new URLSearchParams({
      location_id: params.locationId,
      crop: params.crop,
    });
    if (params.stage) query.set('stage', params.stage);
    if (params.fenomeno) query.set('fenomeno', params.fenomeno);

    const res = await fetch(`/api/v1/agro-impact?${query.toString()}`);
    const json = await handleResponse<{ data: AgroImpactDTO }>(res);
    return json.data;
  },
};


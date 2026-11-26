/**
 * Tipos oficiales para el contrato API Headless /api/v1 — ANDES CLIMA
 * FASE 2B: PASO 1
 */

export type RiskLevel = 'MUY_BAJO' | 'BAJO' | 'MODERADO' | 'ALTO' | 'MUY_ALTO';

export type ResultCode =
  | 'NO_CALIBRATED_RULE'
  | 'DATOS_INSUFICIENTES'
  | 'CALCULADO_PRELIMINAR'
  | 'CALCULADO_OFICIAL';

export interface LocationDTO {
  id: string;
  nombre: string;
  slug: string;
  departamento: string;
  provincia: string;
  distrito: string;
  latitud: number;
  longitud: number;
  altitud: number | null;
  altitud_estado?: string;
  zona?: string;
  oficina?: string;
  fenomeno_principal?: string;
  fenomeno_secundario?: string | null;
}

export interface WeatherDayDTO {
  fecha: string;
  temperatura_min: number | null;
  temperatura_max: number | null;
  precipitacion: number | null;
  horas_precipitacion: number | null;
  probabilidad_precipitacion_max: number | null;
  nubosidad: number | null;
  viento: number | null;
  weather_code: number | null;
}

export interface WeatherForecastDTO {
  location_id: string;
  location: string;
  timezone: string;
  days: number;
  data: WeatherDayDTO[];
}

export interface VariableRiskDetailDTO {
  valor: number | null;
  puntaje: number | null;
  peso: number;
  etiqueta_rango?: string;
}

export interface ClimateRiskDTO {
  location_id: string;
  localidad: string;
  fenomeno: string;
  codigo_resultado: ResultCode;
  regla: string | null;
  version_regla: number | null;
  estado_calibracion: string | null;
  score: number | null;
  nivel_riesgo: RiskLevel | null;
  nivel_riesgo_etiqueta: string | null;
  genera_alerta: boolean;
  detalle_variables: Record<string, VariableRiskDetailDTO>;
  valores_utilizados: Record<string, number | null>;
  recomendacion?: {
    accionADN: string;
    mensajeAsesor: string;
    prioridad: string;
  };
  mensaje_estado: string;
  timestamp: string;
  // FASE 2E: Contexto temporal determinístico del riesgo
  fecha_critica?: string | null;
  variable_detonante?: string | null;
  valor_detonante?: number | null;
  unidad_detonante?: string | null;
  fecha_pico_diario?: string | null;
  valor_pico_diario?: number | null;
  unidad_pico_diario?: string | null;
}

export interface RuleMatrixItemDTO {
  id: string;
  localidad_id: string;
  localidad_nombre?: string;
  fenomeno: string;
  variable: string;
  operador: string;
  valor_min: number | null;
  valor_max: number | null;
  score: number;
  etiqueta_rango: string;
  peso: number;
  estado_calibracion: string;
  version: number;
  interpretacion: string | null;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function mapNivelRiesgoToCode(nivel: string | null): RiskLevel | null {
  if (!nivel) return null;
  const n = nivel.trim().toLowerCase();
  if (n === 'muy bajo' || n === 'muy_bajo') return 'MUY_BAJO';
  if (n === 'bajo') return 'BAJO';
  if (n === 'moderado') return 'MODERADO';
  if (n === 'alto') return 'ALTO';
  if (n === 'muy alto' || n === 'muy_alto') return 'MUY_ALTO';
  return null;
}

export type { PhenologyDTO } from '../../services/phenology-engine/types';
export type { AgroImpactDTO } from '../../services/agro-impact-engine/types';


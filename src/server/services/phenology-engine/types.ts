/**
 * Tipos oficiales para el PhenologyEngine (FASE 2C) — ANDES CLIMA
 * Fuente de Verdad: Tabla 'matriz_impacto_agronomico' y 'cultivos' en Supabase Cloud
 */

export type EstadoValidacionFenologica =
  | 'Validado'
  | 'Preliminar'
  | 'Pendiente de validación'
  | 'NO_DATA'
  | 'NO_VALIDATED_DATA';

export interface LocalidadInfo {
  id: string;
  nombre: string;
  departamento: string;
  provincia: string;
  altitud: number | null;
}

export interface CultivoInfo {
  id: string;
  nombre: string;
  categoria?: string;
}

export interface MatrizImpactoRow {
  id: string;
  correlativo_origen: number;
  localidad_id: string;
  cultivo_id: string;
  fenomeno: string;
  fase_fenologica: string;
  periodo_aproximado: string;
  sensibilidad: 'Baja' | 'Media' | 'Alta' | 'Muy alta' | 'Crítica';
  condicion_climatica_relevante: string | null;
  umbral_critico: string | null;
  impacto_agronomico: string;
  posible_consecuencia: string;
  nivel_impacto: number;
  fuente_agronomica: string;
  url_referencia: string | null;
  observaciones_supuestos: string | null;
  estado_validacion: 'Validado' | 'Preliminar' | 'Pendiente de validación';
  archivo_origen: string | null;
  hoja_origen: string | null;
  fila_origen: number | null;
}

export interface PhenologyQuery {
  localidadId: string;
  cultivoId: string;
  faseFenologica?: string;
  periodo?: string;
  fenomeno?: string;
}

export interface PhenologyDTO {
  localidad: {
    id: string;
    nombre: string;
    departamento: string;
    provincia: string;
    altitud?: number | null;
  };
  cultivo: {
    id: string;
    nombre: string;
  };
  faseFenologica: string;
  periodo: string;
  sensibilidad: string;
  fenomeno: string;
  impacto: string;
  recomendacion: string;
  fuente: string;
  estadoValidacion: EstadoValidacionFenologica;
  nivelImpacto?: number | null;
  consecuenciaProductiva?: string | null;
}

export const MENSAJE_NO_VALIDADO_INSTITUCIONAL =
  'Actualmente no existe una recomendación técnica validada para esta combinación de localidad, cultivo, fase y condición climática.';

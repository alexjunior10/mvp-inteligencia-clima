/**
 * Tipos e Interfaces del Motor Determinístico de Riesgo Climático
 * ANDES CLIMA — FASE 2A
 * Fuente de verdad: Blueprint Técnico Oficial v1.2 (Sección 8)
 */

export type FenomenoClimatico = 'Heladas' | 'Lluvias';

export type EstadoCalibracion = 'Pendiente de calibracion' | 'Calibrado' | 'Oficial';

export type CodigoResultadoRiesgo =
  | 'CALCULADO_OFICIAL'
  | 'CALCULADO_PRELIMINAR'
  | 'NO_CALIBRATED_RULE'
  | 'DATOS_INSUFICIENTES';

export type NivelRiesgo = 'Muy bajo' | 'Bajo' | 'Moderado' | 'Alto' | 'Muy alto';

export type OperadorUmbral = '<' | '<=' | '>' | '>=' | 'BETWEEN';

export interface VariableReglaConfig {
  id?: string;
  variableNombre: string;      // ej: 'Tmin', 'Nubosidad', 'Viento', 'Precipitacion_acumulada'
  variableOpenMeteo: string;   // ej: 'temperature_2m_min', 'cloud_cover', etc.
  peso: number;                // ej: 0.70, 0.15, 0.60
  unidad: string;              // ej: '°C', '%', 'm/s', 'mm'
}

export interface UmbralLocalidadConfig {
  id?: string;
  localidadId: string;         // ej: 'ayaviri', 'pampas', '*'
  variableNombre: string;      // ej: 'Tmin', 'Precipitacion_acumulada'
  puntaje: number;             // 1 a 5
  operador: OperadorUmbral;
  valorMin: number | null;
  valorMax: number | null;
  etiquetaRango: string;       // ej: '<= -2.7°C', '>0.6–2.3'
  interpretacion?: string;
}

export interface ReglaConfiguracion {
  id?: string;
  codigoRegla: string;         // 'HELADAS_CANDIDATA_V1', 'LLUVIAS_CANDIDATA_V1'
  fenomeno: FenomenoClimatico;
  version: number;
  estadoCalibracion: EstadoCalibracion;
  variables: VariableReglaConfig[];
  umbrales: UmbralLocalidadConfig[];
}

export interface PronosticoInput {
  fecha?: string;              // YYYY-MM-DD
  valores: Record<string, number | null | undefined>; // Claves agronómicas u Open-Meteo
  fuente?: string;
}

export interface DetalleVariableUtilizada {
  variableNombre: string;
  variableOpenMeteo: string;
  unidad: string;
  peso: number;
  valorMedido: number | null;
  puntaje: number | null;      // 1..5 o null si no evaluada
  etiquetaRango?: string;
  contribucionPonderada: number; // puntaje * peso
  estadoVariable: 'CALCULADA' | 'SIN_UMBRALES' | 'DATO_FALTANTE';
}

export interface ClimateRiskInput {
  locationId: string;
  fenomeno: FenomenoClimatico;
  pronostico: PronosticoInput;
  regla: ReglaConfiguracion | null;
  timestamp?: string;
}

export interface ClimateRiskOutput {
  locationId: string;
  fenomeno: FenomenoClimatico;
  codigoResultado: CodigoResultadoRiesgo;
  reglaAplicada: string | null;
  versionRegla: number | null;
  estadoCalibracion: EstadoCalibracion | null;
  score: number | null;         // Escala continua 1.00 a 5.00
  nivelRiesgo: NivelRiesgo | null;
  generaAlerta: boolean;        // Solo TRUE si 'CALCULADO_OFICIAL' y nivel in ('Alto', 'Muy alto')
  variablesUtilizadas: DetalleVariableUtilizada[];
  trazabilidadEntrada: {
    locationId: string;
    fenomeno: FenomenoClimatico;
    fechaPronostico?: string;
    valoresIngresados: Record<string, number | null | undefined>;
    reglaId?: string;
    totalUmbralesEvaluados: number;
  };
  mensaje: string;
  recomendacion?: any | null;   // RecomendacionAccionADN oficial
  timestamp: string;
}


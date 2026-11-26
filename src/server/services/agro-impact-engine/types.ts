/**
 * Tipos oficiales para el AgroImpactEngine (FASE 2C) — ANDES CLIMA
 * Combina ClimateRiskEngine + PhenologyEngine + Sensibilidad + Matriz de Impacto Agronómico
 */

import { PhenologyDTO } from '../phenology-engine/types';

export interface AgroImpactClimaInput {
  fuente: string;
  fecha: string;
  variables: Record<string, unknown>;
}

export interface AgroImpactRiesgoInput {
  fenomeno: string;
  score: number | null;
  nivel: string | null;
  estadoEvaluacion: string; // 'CALCULADO_OFICIAL' | 'CALCULADO_PRELIMINAR' | 'NO_CALIBRATED_RULE' | 'DATOS_INSUFICIENTES'
  alertaOficial?: boolean;
}

export interface AgroImpactInput {
  localidad: {
    id: string;
    nombre: string;
    departamento: string;
    provincia: string;
    altitud?: number | null;
  };
  clima: AgroImpactClimaInput;
  riesgo: AgroImpactRiesgoInput;
  fenologia: PhenologyDTO;
}

export interface AgroImpactDTO {
  localidad: {
    id: string;
    nombre: string;
    departamento: string;
    provincia: string;
  };
  clima: {
    fuente: string;
    fecha: string;
    variables: Record<string, unknown>;
  };
  riesgo: {
    fenomeno: string;
    score: number | null;
    nivel: string | null;
    estadoEvaluacion: string;
    alertaOficial?: boolean;
  };
  agronomia: {
    cultivo: string;
    faseFenologica: string;
    sensibilidad: string;
    nivelImpacto: number | string | null;
    impactoPotencial: string;
    consecuenciaProductiva: string;
    recomendacion: string;
    fuente: string;
    estadoValidacion: string;
  };
}

/**
 * AgroImpactEngine — Motor Determinístico de Impacto Agroclimático
 * ANDES CLIMA — FASE 2C
 *
 * Combina las salidas de:
 * 1. ClimateRiskService / ClimateRiskEngine (Riesgo climático puro)
 * 2. PhenologyService / PhenologyEngine (Vulnerabilidad biofísica del cultivo)
 *
 * REGLAS INSTITUCIONALES CRÍTICAS:
 * - AgroImpactEngine NO recalcula riesgo.
 * - AgroImpactEngine NO modifica el score ni el nivel determinado por ClimateRiskEngine.
 * - AgroImpactEngine NO inventa consecuencias agronómicas ni recomendaciones.
 * - En NO_CALIBRATED_RULE o DATOS_INSUFICIENTES, jamás asume riesgo bajo ni inventa valores.
 * - En reglas PRELIMINARES, jamás emite alerta oficial.
 */

import { AgroImpactInput, AgroImpactDTO } from './types';

export class AgroImpactEngine {
  /**
   * Integra determinísticamente clima, riesgo y fenología para generar el DTO de impacto agroclimático.
   */
  public static evaluate(input: AgroImpactInput): AgroImpactDTO {
    const { localidad, clima, riesgo, fenologia } = input;

    // 1. Preservación estricta del riesgo determinístico
    // El score y el nivel provienen exclusivamente de ClimateRiskEngine
    let finalScore: number | null = riesgo.score;
    let finalNivel: string | null = riesgo.nivel;
    let finalEstadoEvaluacion: string = riesgo.estadoEvaluacion;
    let finalAlertaOficial: boolean = false;

    // 2. Manejo de Casos Especiales de Riesgo
    if (finalEstadoEvaluacion === 'NO_CALIBRATED_RULE') {
      finalScore = null;
      finalNivel = null;
      finalAlertaOficial = false;
    } else if (finalEstadoEvaluacion === 'DATOS_INSUFICIENTES') {
      finalScore = null;
      finalNivel = null;
      finalAlertaOficial = false;
    } else if (finalEstadoEvaluacion === 'CALCULADO_PRELIMINAR') {
      // Regla preliminar puede tener score numérico, pero NUNCA emite alerta oficial
      finalAlertaOficial = false;
    } else if (finalEstadoEvaluacion === 'CALCULADO_OFICIAL') {
      // Solo una regla oficial habilitada puede emitir alerta si se cumplen las condiciones
      finalAlertaOficial = Boolean(riesgo.alertaOficial);
    }

    // 3. Mapeo agronómico determinístico sin invenciones
    const agronomia = {
      cultivo: fenologia.cultivo.nombre,
      faseFenologica: fenologia.faseFenologica,
      sensibilidad: fenologia.sensibilidad,
      nivelImpacto: fenologia.nivelImpacto ?? null,
      impactoPotencial: fenologia.impacto,
      consecuenciaProductiva:
        fenologia.consecuenciaProductiva ||
        (fenologia.estadoValidacion === 'NO_DATA'
          ? 'Sin información registrada en la matriz de impacto.'
          : 'Sin consecuencia específica documentada.'),
      recomendacion: fenologia.recomendacion,
      fuente: fenologia.fuente,
      estadoValidacion: fenologia.estadoValidacion,
    };

    return {
      localidad: {
        id: localidad.id,
        nombre: localidad.nombre,
        departamento: localidad.departamento,
        provincia: localidad.provincia,
      },
      clima: {
        fuente: clima.fuente,
        fecha: clima.fecha,
        variables: clima.variables,
      },
      riesgo: {
        fenomeno: riesgo.fenomeno,
        score: finalScore,
        nivel: finalNivel,
        estadoEvaluacion: finalEstadoEvaluacion,
        alertaOficial: finalAlertaOficial,
      },
      agronomia,
    };
  }
}

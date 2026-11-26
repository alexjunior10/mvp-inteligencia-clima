/**
 * Motor Determinístico de Riesgo Climático (`ClimateRiskEngine`)
 * ANDES CLIMA — FASE 2A
 * 
 * Reglas de diseño:
 * 1. 100% Data-Driven: CERO switches por localidad, CERO thresholds en código duro, CERO pesos en código.
 * 2. Mínimo Privilegio y Gobernanza: Reglas "Pendiente de calibracion" NUNCA generan alertas oficiales (generaAlerta = false).
 * 3. Principio de No-Invención: Localidad sin umbrales -> NO_CALIBRATED_RULE.
 * 4. "Sin datos" no es "sin riesgo": Valores nulos o faltantes -> DATOS_INSUFICIENTES (score = null).
 * 5. Escala Universal: 1.00–1.99 Muy bajo, 2.00–2.99 Bajo, 3.00–3.99 Moderado, 4.00–4.49 Alto, 4.50–5.00 Muy alto.
 * 6. Separación estricta: RIESGO climático puro (sin recomendaciones ni impacto agronómico).
 */

import {
  ClimateRiskInput,
  ClimateRiskOutput,
  DetalleVariableUtilizada,
  NivelRiesgo,
  UmbralLocalidadConfig,
} from './types';
import { resolverRecomendacionOficial } from './recommendations';


export class ClimateRiskEngine {
  /**
   * Evalúa determinísticamente el riesgo agroclimático de una localidad a partir
   * de un pronóstico meteorológico y la configuración de regla versionada.
   */
  public static evaluateRisk(input: ClimateRiskInput): ClimateRiskOutput {
    const timestamp = input.timestamp || new Date().toISOString();
    const locId = input.locationId.toLowerCase().trim();

    // 1. Caso Base: Si no se suministra regla aplicable -> NO_CALIBRATED_RULE
    if (!input.regla) {
      return {
        locationId: input.locationId,
        fenomeno: input.fenomeno,
        codigoResultado: 'NO_CALIBRATED_RULE',
        reglaAplicada: null,
        versionRegla: null,
        estadoCalibracion: null,
        score: null,
        nivelRiesgo: null,
        generaAlerta: false,
        variablesUtilizadas: [],
        trazabilidadEntrada: {
          locationId: input.locationId,
          fenomeno: input.fenomeno,
          fechaPronostico: input.pronostico.fecha,
          valoresIngresados: input.pronostico.valores || {},
          totalUmbralesEvaluados: 0,
        },
        mensaje: `No existe regla aplicable o activa para el fenómeno '${input.fenomeno}' en la localidad '${input.locationId}'.`,
        timestamp,
      };
    }

    const { regla } = input;

    // 2. Filtrar umbrales específicos de la localidad para esta regla
    const umbralesLocalidad = (regla.umbrales || []).filter(
      (u) =>
        u.localidadId.toLowerCase().trim() === locId ||
        u.localidadId === '*' ||
        !u.localidadId
    );

    // Si la localidad no posee ningún umbral calibrado en esta regla -> NO_CALIBRATED_RULE
    if (umbralesLocalidad.length === 0) {
      return {
        locationId: input.locationId,
        fenomeno: regla.fenomeno,
        codigoResultado: 'NO_CALIBRATED_RULE',
        reglaAplicada: regla.codigoRegla,
        versionRegla: regla.version,
        estadoCalibracion: regla.estadoCalibracion,
        score: null,
        nivelRiesgo: null,
        generaAlerta: false,
        variablesUtilizadas: [],
        trazabilidadEntrada: {
          locationId: input.locationId,
          fenomeno: regla.fenomeno,
          fechaPronostico: input.pronostico.fecha,
          valoresIngresados: input.pronostico.valores || {},
          reglaId: regla.id,
          totalUmbralesEvaluados: 0,
        },
        mensaje: `Localidad '${input.locationId}' no posee tabla de umbrales calibrados para la regla '${regla.codigoRegla}' v${regla.version}. Resultado: NO_CALIBRATED_RULE.`,
        timestamp,
      };
    }

    // 3. Evaluar cobertura de variables calibradas
    const variablesConUmbrales = regla.variables.filter((v) =>
      umbralesLocalidad.some(
        (u) => u.variableNombre.toLowerCase().trim() === v.variableNombre.toLowerCase().trim()
      )
    );

    // Si ninguna variable de la regla tiene umbrales calibrados para la localidad
    if (variablesConUmbrales.length === 0) {
      return {
        locationId: input.locationId,
        fenomeno: regla.fenomeno,
        codigoResultado: 'NO_CALIBRATED_RULE',
        reglaAplicada: regla.codigoRegla,
        versionRegla: regla.version,
        estadoCalibracion: regla.estadoCalibracion,
        score: null,
        nivelRiesgo: null,
        generaAlerta: false,
        variablesUtilizadas: [],
        trazabilidadEntrada: {
          locationId: input.locationId,
          fenomeno: regla.fenomeno,
          fechaPronostico: input.pronostico.fecha,
          valoresIngresados: input.pronostico.valores || {},
          reglaId: regla.id,
          totalUmbralesEvaluados: umbralesLocalidad.length,
        },
        mensaje: `Ninguna variable de la regla '${regla.codigoRegla}' posee umbrales calibrados para '${input.locationId}'.`,
        timestamp,
      };
    }

    // 4. Verificación de Completitud de Datos: "Sin datos NO significa sin riesgo"
    // Para todas las variables con umbrales, debe existir medición válida.
    const variablesDetalle: DetalleVariableUtilizada[] = [];
    let scorePonderadoAcumulado = 0;
    let pesoTotalAcumulado = 0;

    for (const v of regla.variables) {
      const varKeyNombre = v.variableNombre.toLowerCase().trim();
      const varKeyOpenMeteo = v.variableOpenMeteo.toLowerCase().trim();

      // Resolver valor medido en el pronóstico
      const valorMedido = this.extraerValorVariable(input.pronostico.valores, [
        varKeyNombre,
        varKeyOpenMeteo,
        v.variableNombre,
        v.variableOpenMeteo,
      ]);

      const umbralesVar = umbralesLocalidad.filter(
        (u) => u.variableNombre.toLowerCase().trim() === varKeyNombre
      );

      // Si la variable no tiene umbrales para esta localidad, queda documentada
      if (umbralesVar.length === 0) {
        variablesDetalle.push({
          variableNombre: v.variableNombre,
          variableOpenMeteo: v.variableOpenMeteo,
          unidad: v.unidad,
          peso: v.peso,
          valorMedido: valorMedido ?? null,
          puntaje: null,
          contribucionPonderada: 0,
          estadoVariable: 'SIN_UMBRALES',
        });
        continue;
      }

      // Si falta el dato físico de una variable obligatoria con umbrales
      if (valorMedido === null || valorMedido === undefined || isNaN(valorMedido)) {
        variablesDetalle.push({
          variableNombre: v.variableNombre,
          variableOpenMeteo: v.variableOpenMeteo,
          unidad: v.unidad,
          peso: v.peso,
          valorMedido: null,
          puntaje: null,
          contribucionPonderada: 0,
          estadoVariable: 'DATO_FALTANTE',
        });

        return {
          locationId: input.locationId,
          fenomeno: regla.fenomeno,
          codigoResultado: 'DATOS_INSUFICIENTES',
          reglaAplicada: regla.codigoRegla,
          versionRegla: regla.version,
          estadoCalibracion: regla.estadoCalibracion,
          score: null,
          nivelRiesgo: null,
          generaAlerta: false,
          variablesUtilizadas: variablesDetalle,
          trazabilidadEntrada: {
            locationId: input.locationId,
            fenomeno: regla.fenomeno,
            fechaPronostico: input.pronostico.fecha,
            valoresIngresados: input.pronostico.valores || {},
            reglaId: regla.id,
            totalUmbralesEvaluados: umbralesLocalidad.length,
          },
          mensaje: `Variable obligatoria '${v.variableNombre}' ausente o nula en el pronóstico meteorológico. "Sin datos" no asume riesgo cero ni inventa riesgo.`,
          timestamp,
        };
      }

      // Resolver puntaje dinámico (1 a 5) según los umbrales de Supabase
      const matchUmbral = this.resolverPuntajePorUmbrales(valorMedido, umbralesVar);

      if (!matchUmbral) {
        return {
          locationId: input.locationId,
          fenomeno: regla.fenomeno,
          codigoResultado: 'DATOS_INSUFICIENTES',
          reglaAplicada: regla.codigoRegla,
          versionRegla: regla.version,
          estadoCalibracion: regla.estadoCalibracion,
          score: null,
          nivelRiesgo: null,
          generaAlerta: false,
          variablesUtilizadas: variablesDetalle,
          trazabilidadEntrada: {
            locationId: input.locationId,
            fenomeno: regla.fenomeno,
            fechaPronostico: input.pronostico.fecha,
            valoresIngresados: input.pronostico.valores || {},
            reglaId: regla.id,
            totalUmbralesEvaluados: umbralesLocalidad.length,
          },
          mensaje: `El valor medido (${valorMedido} ${v.unidad}) en '${v.variableNombre}' no se encuentra dentro del dominio de los umbrales configurados.`,
          timestamp,
        };
      }

      const contribucion = matchUmbral.puntaje * v.peso;
      scorePonderadoAcumulado += contribucion;
      pesoTotalAcumulado += v.peso;

      variablesDetalle.push({
        variableNombre: v.variableNombre,
        variableOpenMeteo: v.variableOpenMeteo,
        unidad: v.unidad,
        peso: v.peso,
        valorMedido,
        puntaje: matchUmbral.puntaje,
        etiquetaRango: matchUmbral.etiquetaRango,
        contribucionPonderada: Number(contribucion.toFixed(4)),
        estadoVariable: 'CALCULADA',
      });
    }

    // 5. Cálculo Matemático del Score Continuo (Escala 1.00 a 5.00)
    const divisor = pesoTotalAcumulado > 0 ? pesoTotalAcumulado : 1;
    const rawScore = scorePonderadoAcumulado / divisor;
    // Acotar estrictamente al intervalo cerrado [1.00, 5.00]
    const clampedScore = Math.max(1.0, Math.min(5.0, rawScore));
    const score = Number(clampedScore.toFixed(2));
    const nivelRiesgo = this.categorizeScore(score);

    // 6. Aplicación de Gobernanza Institucional
    // REGLA CRÍTICA: 'Pendiente de calibracion' o 'Calibrado' NUNCA generan alertas oficiales
    const esOficial = regla.estadoCalibracion === 'Oficial';
    const codigoResultado: 'CALCULADO_OFICIAL' | 'CALCULADO_PRELIMINAR' = esOficial
      ? 'CALCULADO_OFICIAL'
      : 'CALCULADO_PRELIMINAR';

    // Genera alerta solo si la regla es Oficial Y el nivel de riesgo es Alto o Muy alto (score >= 4.00)
    const generaAlerta = esOficial && (nivelRiesgo === 'Alto' || nivelRiesgo === 'Muy alto');

    const mensaje = esOficial
      ? `Cálculo de riesgo oficial generado exitosamente para '${input.locationId}' (${regla.codigoRegla} v${regla.version}).`
      : `Cálculo preliminar con regla candidata '${regla.codigoRegla}' v${regla.version} (estado: '${regla.estadoCalibracion}'). Cálculo permitido para simulación interna; no emite alertas oficiales ni boletines.`;

    const recomendacion = nivelRiesgo
      ? resolverRecomendacionOficial(regla.fenomeno, nivelRiesgo)
      : null;

    return {
      locationId: input.locationId,
      fenomeno: regla.fenomeno,
      codigoResultado,
      reglaAplicada: regla.codigoRegla,
      versionRegla: regla.version,
      estadoCalibracion: regla.estadoCalibracion,
      score,
      nivelRiesgo,
      generaAlerta,
      variablesUtilizadas: variablesDetalle,
      trazabilidadEntrada: {
        locationId: input.locationId,
        fenomeno: regla.fenomeno,
        fechaPronostico: input.pronostico.fecha,
        valoresIngresados: input.pronostico.valores || {},
        reglaId: regla.id,
        totalUmbralesEvaluados: umbralesLocalidad.length,
      },
      mensaje,
      recomendacion,
      timestamp,
    };
  }

  /**
   * Resuelve el puntaje evaluando los operadores dinámicos registrados en Supabase.
   * Sin números hardcodeados: evalúa exclusivamente los límites valorMin/valorMax provistos.
   */
  public static resolverPuntajePorUmbrales(
    valor: number,
    umbrales: UmbralLocalidadConfig[]
  ): UmbralLocalidadConfig | null {
    for (const u of umbrales) {
      if (u.operador === 'BETWEEN' && u.valorMin !== null && u.valorMax !== null) {
        // Regla fundamental de percentiles agroclimáticos: los rangos intermedios son abiertos por abajo y cerrados por arriba (valorMin, valorMax]
        // Excepción de cota mínima absoluta: cuando valorMin es 0 y representa cota física mínima (ej: 0-20% de probabilidad o nubosidad)
        const isPhysicalZeroFloor = u.valorMin === 0 && Boolean(u.etiquetaRango?.trim().startsWith('0'));
        const minOk = isPhysicalZeroFloor ? valor >= u.valorMin : valor > u.valorMin;
        if (minOk && valor <= u.valorMax) return u;
      } else if (u.operador === '<=' && u.valorMax !== null && valor <= u.valorMax) {
        return u;
      } else if (u.operador === '<' && u.valorMax !== null && valor < u.valorMax) {
        return u;
      } else if (u.operador === '>=' && u.valorMin !== null && valor >= u.valorMin) {
        return u;
      } else if (u.operador === '>' && u.valorMin !== null && valor > u.valorMin) {
        return u;
      }
    }

    return null;
  }

  /**
   * Escala Universal Oficial de Riesgo Agroclimático (Blueprint v1.2 Sección 2.1)
   * 1.00–1.99 = Muy bajo
   * 2.00–2.99 = Bajo
   * 3.00–3.99 = Moderado
   * 4.00–4.49 = Alto
   * 4.50–5.00 = Muy alto
   */
  public static categorizeScore(score: number): NivelRiesgo {
    if (score >= 4.5) return 'Muy alto';
    if (score >= 4.0) return 'Alto';
    if (score >= 3.0) return 'Moderado';
    if (score >= 2.0) return 'Bajo';
    return 'Muy bajo';
  }

  /**
   * Extrae de forma tolerante el valor de una variable probando nombres alternativos
   */
  private static extraerValorVariable(
    valores: Record<string, number | null | undefined>,
    claves: string[]
  ): number | null | undefined {
    if (!valores) return undefined;

    for (const k of claves) {
      if (valores[k] !== undefined) return valores[k];
      const lowerKey = k.toLowerCase().replace(/[\s-]/g, '_');
      if (valores[lowerKey] !== undefined) return valores[lowerKey];
    }

    // Búsqueda insensible a mayúsculas
    const normalKeys = Object.keys(valores).map((k) => ({
      orig: k,
      norm: k.toLowerCase().replace(/[\s-]/g, '_'),
    }));

    for (const c of claves) {
      const cNorm = c.toLowerCase().replace(/[\s-]/g, '_');
      const found = normalKeys.find((nk) => nk.norm === cNorm);
      if (found && valores[found.orig] !== undefined) {
        return valores[found.orig];
      }
    }

    return undefined;
  }
}

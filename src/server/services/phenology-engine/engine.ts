/**
 * PhenologyEngine — Motor Determinístico de Fenología e Impacto Agronómico
 * Resuelve la cuádrupla: LOCALIDAD × CULTIVO × FASE FENOLÓGICA × PERIODO
 *
 * Principios Críticos:
 * 1. Regla de No Invención: Cero generación sintética de fases, sensibilidades o recomendaciones.
 * 2. Cero Copia Cruzada: Nunca heredar datos de otra localidad ni de otro cultivo.
 * 3. Altitud Estricta: Si altitud = NULL, permanece estrictamente NULL.
 * 4. Preservación de Estados: 'Preliminar' y 'Pendiente de validación' NUNCA se transforman en 'Validado'.
 */

import {
  LocalidadInfo,
  CultivoInfo,
  MatrizImpactoRow,
  PhenologyQuery,
  PhenologyDTO,
  MENSAJE_NO_VALIDADO_INSTITUCIONAL,
} from './types';

export class PhenologyEngine {
  /**
   * Resuelve fenología para una localidad, cultivo y filtros opcionales.
   */
  public static resolve(
    localidad: LocalidadInfo,
    cultivo: CultivoInfo,
    records: MatrizImpactoRow[],
    query: PhenologyQuery = { localidadId: localidad.id, cultivoId: cultivo.id }
  ): PhenologyDTO[] {
    // 1. Garantía estricta de altitud: Jamás estimar ni copiar
    const altitudLimpia = localidad.altitud !== undefined && localidad.altitud !== null
      ? localidad.altitud
      : null;

    // 2. Garantía de aislamiento: Filtrar estrictamente solo registros que pertenezcan a esta localidad y cultivo
    const registrosPertenecientes = records.filter(
      (r) => r.localidad_id === localidad.id && r.cultivo_id === cultivo.id
    );

    // 3. Caso NO_DATA: Sin registros para la tupla (localidad, cultivo)
    if (registrosPertenecientes.length === 0) {
      return [
        {
          localidad: {
            id: localidad.id,
            nombre: localidad.nombre,
            departamento: localidad.departamento,
            provincia: localidad.provincia,
            altitud: altitudLimpia,
          },
          cultivo: {
            id: cultivo.id,
            nombre: cultivo.nombre,
          },
          faseFenologica: query.faseFenologica || 'No determinada',
          periodo: query.periodo || 'No determinado',
          sensibilidad: 'No determinada',
          fenomeno: query.fenomeno || 'No determinado',
          impacto: 'Sin información registrada en la matriz agronómica para esta localidad y cultivo.',
          recomendacion: MENSAJE_NO_VALIDADO_INSTITUCIONAL,
          fuente: 'Matriz Agroclimática Institucional',
          estadoValidacion: 'NO_DATA',
          nivelImpacto: null,
          consecuenciaProductiva: null,
        },
      ];
    }

    // 4. Filtrado por parámetros opcionales (fase, periodo, fenómeno)
    let filtrados = registrosPertenecientes;

    if (query.faseFenologica) {
      const targetFase = query.faseFenologica.toLowerCase().trim();
      filtrados = filtrados.filter((r) =>
        r.fase_fenologica.toLowerCase().includes(targetFase)
      );
    }

    if (query.periodo) {
      const targetPeriodo = query.periodo.toLowerCase().trim();
      filtrados = filtrados.filter((r) =>
        r.periodo_aproximado.toLowerCase().includes(targetPeriodo)
      );
    }

    if (query.fenomeno) {
      const targetFen = query.fenomeno.toLowerCase().trim();
      filtrados = filtrados.filter((r) =>
        r.fenomeno.toLowerCase().includes(targetFen)
      );
    }

    // Si la combinación específica no coincide con ningún registro tras los filtros
    if (filtrados.length === 0) {
      return [
        {
          localidad: {
            id: localidad.id,
            nombre: localidad.nombre,
            departamento: localidad.departamento,
            provincia: localidad.provincia,
            altitud: altitudLimpia,
          },
          cultivo: {
            id: cultivo.id,
            nombre: cultivo.nombre,
          },
          faseFenologica: query.faseFenologica || 'No registrada en periodo',
          periodo: query.periodo || 'No registrado',
          sensibilidad: 'No determinada',
          fenomeno: query.fenomeno || 'No determinado',
          impacto: 'No se encontraron registros para los filtros fenológicos especificados.',
          recomendacion: MENSAJE_NO_VALIDADO_INSTITUCIONAL,
          fuente: 'Matriz Agroclimática Institucional',
          estadoValidacion: 'NO_DATA',
          nivelImpacto: null,
          consecuenciaProductiva: null,
        },
      ];
    }

    // 5. Mapeo a PhenologyDTO respetando el estado de validación original
    return filtrados.map((row) => {
      // Determinación de la recomendación técnica institucional
      let recomendacionFinal: string;
      if (row.estado_validacion === 'Validado') {
        recomendacionFinal =
          row.observaciones_supuestos ||
          row.posible_consecuencia ||
          MENSAJE_NO_VALIDADO_INSTITUCIONAL;
      } else {
        // Para 'Preliminar' o 'Pendiente de validación', aplicar el mensaje institucional si no hay recomendación técnica validada
        recomendacionFinal = MENSAJE_NO_VALIDADO_INSTITUCIONAL;
      }

      return {
        localidad: {
          id: localidad.id,
          nombre: localidad.nombre,
          departamento: localidad.departamento,
          provincia: localidad.provincia,
          altitud: altitudLimpia,
        },
        cultivo: {
          id: cultivo.id,
          nombre: cultivo.nombre,
        },
        faseFenologica: row.fase_fenologica,
        periodo: row.periodo_aproximado,
        sensibilidad: row.sensibilidad,
        fenomeno: row.fenomeno,
        impacto: row.impacto_agronomico,
        recomendacion: recomendacionFinal,
        fuente: row.fuente_agronomica,
        estadoValidacion: row.estado_validacion,
        nivelImpacto: row.nivel_impacto,
        consecuenciaProductiva: row.posible_consecuencia,
      };
    });
  }
}

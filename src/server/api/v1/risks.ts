/**
 * Handler para GET /api/v1/risks — ANDES CLIMA
 * Evalúa determinísticamente el riesgo climático utilizando ClimateRiskService y ClimateRiskEngine.
 */

import { getSupabaseAdminClient } from '../../lib/supabase';
import { ClimateRiskService } from '../../services/climate-risk.service';
import { OpenMeteoClient } from '../../services/open-meteo.service';
import { FenomenoClimatico } from '../../services/climate-risk-engine';
import { ClimateRiskDTO, mapNivelRiesgoToCode } from './types';

export async function handleGetRisks(url: URL): Promise<Response> {
  const locationId = url.searchParams.get('location_id')?.trim().toLowerCase();
  const fenomenoParam = url.searchParams.get('fenomeno')?.trim();

  // 1. Validación de location_id
  if (!locationId) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'MISSING_PARAMETER',
          message: "El parámetro 'location_id' es obligatorio.",
        },
      }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  // 2. Validación de fenómeno opcional
  if (fenomenoParam && !['Heladas', 'Lluvias'].includes(fenomenoParam)) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'INVALID_PARAMETER',
          message: "El parámetro 'fenomeno' debe ser 'Heladas' o 'Lluvias'.",
        },
      }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  try {
    const supabase = getSupabaseAdminClient();

    // 3. Verificar localidad en Supabase
    const { data: locRow, error: locError } = await supabase
      .from('localidades')
      .select('id, nombre, latitud, longitud, fenomeno_principal, fenomeno_secundario')
      .eq('id', locationId)
      .single();

    if (locError || !locRow) {
      return new Response(
        JSON.stringify({
          error: {
            code: 'LOCATION_NOT_FOUND',
            message: `La localidad con id '${locationId}' no existe en el catálogo oficial de localidades.`,
          },
        }),
        {
          status: 404,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }

    // 4. Determinar los fenómenos a evaluar
    const fenomenosAEvaluar: FenomenoClimatico[] = fenomenoParam
      ? [fenomenoParam as FenomenoClimatico]
      : Array.from(
          new Set(
            [locRow.fenomeno_principal, locRow.fenomeno_secundario]
              .filter((f): f is string => Boolean(f) && (f === 'Heladas' || f === 'Lluvias'))
          )
        ) as FenomenoClimatico[];

    if (fenomenosAEvaluar.length === 0) {
      fenomenosAEvaluar.push('Heladas', 'Lluvias');
    }

    // 5. Verificar si se proporcionaron valores manuales por query param (para pruebas/simulación)
    const hasManualValues =
      url.searchParams.has('tmin') ||
      url.searchParams.has('precipitacion_acumulada') ||
      url.searchParams.has('cloud_cover') ||
      url.searchParams.has('precipitation_hours') ||
      url.searchParams.has('precipitation_probability_max') ||
      url.searchParams.has('wind_speed_10m');

    // 6. Obtener datos meteorológicos (reales o manuales)
    let weatherValues: Record<string, number | null> = {};
    let fechaCriticaHelada: string | null = null;
    let fechaPicoDiarioLluvia: string | null = null;
    let maxPrecipDiaria: number | null = null;

    if (hasManualValues) {
      // Extraer parámetros manuales provistos
      const manualParams = [
        'tmin',
        'cloud_cover',
        'wind_speed_10m',
        'precipitacion_acumulada',
        'precipitation_hours',
        'precipitation_probability_max',
      ];
      for (const p of manualParams) {
        if (url.searchParams.has(p)) {
          const val = parseFloat(url.searchParams.get(p)!);
          weatherValues[p] = isNaN(val) ? null : val;
        }
      }
      if (url.searchParams.has('fecha_critica')) {
        fechaCriticaHelada = url.searchParams.get('fecha_critica')?.trim() || null;
      }
      if (url.searchParams.has('fecha_pico_diario')) {
        fechaPicoDiarioLluvia = url.searchParams.get('fecha_pico_diario')?.trim() || null;
      }
      if (url.searchParams.has('valor_pico_diario')) {
        const vp = parseFloat(url.searchParams.get('valor_pico_diario')!);
        maxPrecipDiaria = isNaN(vp) ? null : vp;
      }
    } else {
      // Consultar Open-Meteo para la localidad
      try {
        const forecast = await OpenMeteoClient.getForecast(
          locRow.id,
          Number(locRow.latitud),
          Number(locRow.longitud)
        );

        if (forecast.dias.length > 0) {
          // Extraer agregados para Heladas
          const tmins = forecast.dias.map((d) => d.temperaturaMin).filter((v): v is number => v !== null);
          const clouds = forecast.dias.map((d) => d.nubosidadPromedio).filter((v): v is number => v !== null);
          const winds = forecast.dias.map((d) => d.velocidadVientoMax).filter((v): v is number => v !== null);

          // Extraer agregados para Lluvias
          const precips = forecast.dias.map((d) => d.precipitacionSum).filter((v): v is number => v !== null);
          const hours = forecast.dias.map((d) => d.precipitacionHoras).filter((v): v is number => v !== null);
          const probs = forecast.dias.map((d) => d.precipitacionProbMax).filter((v): v is number => v !== null);

          // HELADAS: Conservar en un solo paso el registro diario que produce la Tmin mínima
          let recordMinTmin: (typeof forecast.dias)[0] | null = null;
          for (const d of forecast.dias) {
            if (d.temperaturaMin !== null && d.temperaturaMin !== undefined && !isNaN(d.temperaturaMin)) {
              if (recordMinTmin === null || d.temperaturaMin < recordMinTmin.temperaturaMin!) {
                recordMinTmin = d; // Conserva el registro diario del mínimo (primera ocurrencia cronológica ante empates)
              }
            }
          }

          const calculatedTmin = recordMinTmin?.temperaturaMin ?? null;
          fechaCriticaHelada = recordMinTmin?.fecha ?? null;

          // LLUVIAS: Conservar en un solo paso el registro diario de mayor precipitación
          let recordMaxPrecip: (typeof forecast.dias)[0] | null = null;
          for (const d of forecast.dias) {
            if (d.precipitacionSum !== null && d.precipitacionSum !== undefined && !isNaN(d.precipitacionSum)) {
              if (recordMaxPrecip === null || d.precipitacionSum > recordMaxPrecip.precipitacionSum!) {
                recordMaxPrecip = d; // Conserva el registro diario del máximo (primera ocurrencia cronológica ante empates)
              }
            }
          }

          maxPrecipDiaria = recordMaxPrecip?.precipitacionSum !== null && recordMaxPrecip?.precipitacionSum !== undefined
            ? Number(recordMaxPrecip.precipitacionSum.toFixed(1))
            : null;
          fechaPicoDiarioLluvia = recordMaxPrecip?.fecha ?? null;

          weatherValues = {
            tmin: calculatedTmin,
            cloud_cover: clouds.length > 0 ? Number((clouds.reduce((a, b) => a + b, 0) / clouds.length).toFixed(1)) : null,
            wind_speed_10m: winds.length > 0 ? Math.max(...winds) : null,
            precipitacion_acumulada: precips.length > 0 ? Number(precips.reduce((a, b) => a + b, 0).toFixed(1)) : null,
            precipitation_hours: hours.length > 0 ? Math.max(...hours) : null,
            precipitation_probability_max: probs.length > 0 ? Math.max(...probs) : null,
          };
        }
      } catch (weatherErr) {
        // Si Open-Meteo falla y no hay datos manuales, el motor responderá con DATOS_INSUFICIENTES
        weatherValues = {};
      }
    }

    // 7. Evaluar cada fenómeno a través del ClimateRiskService
    const results: ClimateRiskDTO[] = [];

    for (const fen of fenomenosAEvaluar) {
      // Filtrar valores no nulos para pasar al motor
      const cleanValores: Record<string, number> = {};
      for (const [k, v] of Object.entries(weatherValues)) {
        if (v !== null && v !== undefined && !isNaN(v)) {
          cleanValores[k] = v;
        }
      }

      const evalOutput = await ClimateRiskService.evaluateLocationRisk(locRow.id, fen, {
        valores: cleanValores,
      });

      // Mapear variables calculadas
      const detalleVariablesMapped: Record<string, any> = {};
      for (const varDetail of evalOutput.variablesUtilizadas || []) {
        detalleVariablesMapped[varDetail.variableNombre] = {
          variable_open_meteo: varDetail.variableOpenMeteo,
          valor: varDetail.valorMedido,
          puntaje: varDetail.puntaje,
          peso: varDetail.peso,
          unidad: varDetail.unidad,
          etiqueta_rango: varDetail.etiquetaRango,
          contribucion_ponderada: varDetail.contribucionPonderada,
          estado_variable: varDetail.estadoVariable,
        };
      }

      // FASE 2E: Asignación semántica y tipada de contexto temporal
      let fechaCritica: string | null = null;
      let variableDetonante: string | null = null;
      let valorDetonante: number | null = null;
      let unidadDetonante: string | null = null;
      let fechaPicoDiario: string | null = null;
      let valorPicoDiario: number | null = null;
      let unidadPicoDiario: string | null = null;

      const tieneEvaluacionValida =
        evalOutput.codigoResultado === 'CALCULADO_PRELIMINAR' ||
        evalOutput.codigoResultado === 'CALCULADO_OFICIAL';

      if (tieneEvaluacionValida) {
        if (fen === 'Heladas') {
          fechaCritica = fechaCriticaHelada;
          variableDetonante = 'temperatura_minima';
          valorDetonante = weatherValues.tmin ?? null;
          unidadDetonante = '°C';
          fechaPicoDiario = null;
          valorPicoDiario = null;
          unidadPicoDiario = null;
        } else if (fen === 'Lluvias') {
          fechaCritica = null; // En lluvias el acumulado semanal NO tiene fecha puntual
          variableDetonante = 'precipitacion_acumulada';
          valorDetonante = weatherValues.precipitacion_acumulada ?? null;
          unidadDetonante = 'mm';
          fechaPicoDiario = fechaPicoDiarioLluvia;
          valorPicoDiario = maxPrecipDiaria;
          unidadPicoDiario = 'mm';
        }
      }

      results.push({
        location_id: locRow.id,
        localidad: locRow.nombre,
        fenomeno: fen,
        codigo_resultado: evalOutput.codigoResultado,
        regla: evalOutput.reglaAplicada,
        version_regla: evalOutput.versionRegla,
        estado_calibracion: evalOutput.estadoCalibracion,
        score: evalOutput.score,
        nivel_riesgo: mapNivelRiesgoToCode(evalOutput.nivelRiesgo),
        nivel_riesgo_etiqueta: evalOutput.nivelRiesgo,
        genera_alerta: evalOutput.generaAlerta,
        detalle_variables: detalleVariablesMapped,
        valores_utilizados: weatherValues,
        recomendacion: evalOutput.recomendacion,
        mensaje_estado: evalOutput.mensaje,
        timestamp: evalOutput.timestamp,
        fecha_critica: fechaCritica,
        variable_detonante: variableDetonante,
        valor_detonante: valorDetonante,
        unidad_detonante: unidadDetonante,
        fecha_pico_diario: fechaPicoDiario,
        valor_pico_diario: valorPicoDiario,
        unidad_pico_diario: unidadPicoDiario,
      });
    }

    return new Response(
      JSON.stringify({ data: results }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-cache', // Evaluaciones en vivo sin caché agresiva
        },
      }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: `Error al evaluar riesgos climáticos: ${err.message}`,
        },
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}

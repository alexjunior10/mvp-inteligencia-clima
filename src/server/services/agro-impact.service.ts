/**
 * AgroImpactService — Servicio de Impacto Agroclimático Integrado
 * ANDES CLIMA — FASE 2C
 *
 * Orquestador entre:
 * 1. OpenMeteoClient (Clima dinámico)
 * 2. ClimateRiskService / ClimateRiskEngine (Riesgo determinístico)
 * 3. PhenologyService / PhenologyEngine (Fenología y vulnerabilidad biofísica)
 * 4. AgroImpactEngine (Integración y evaluación de impacto)
 */

import { PhenologyService } from './phenology.service';
import { ClimateRiskService } from './climate-risk.service';
import { OpenMeteoClient } from './open-meteo.service';
import { FenomenoClimatico } from './climate-risk-engine';
import { AgroImpactEngine, AgroImpactDTO, AgroImpactInput } from './agro-impact-engine';
import { getSupabaseAdminClient } from '../lib/supabase';

export interface AgroImpactQueryParams {
  locationId: string;
  crop: string;
  stage?: string;
  period?: string;
  fenomeno?: FenomenoClimatico;
  manualWeather?: Record<string, number | null>;
}

export class AgroImpactService {
  /**
   * Resuelve el impacto agroclimático integrando clima, riesgo y fenología.
   */
  public static async queryAgroImpact(
    params: AgroImpactQueryParams
  ): Promise<AgroImpactDTO> {
    const { locationId, crop, stage, period, fenomeno, manualWeather } = params;

    // 1. Obtener fenología validada para la tupla (localidad, cultivo)
    const phenologyResult = await PhenologyService.queryPhenology({
      locationId,
      crop,
      stage,
      period,
      fenomeno,
    });

    const localidad = phenologyResult.localidad;
    const phenologyItem = phenologyResult.items[0];

    // 2. Determinar el fenómeno climático objetivo
    let targetFenomeno: FenomenoClimatico = 'Heladas';
    if (fenomeno && (fenomeno === 'Heladas' || fenomeno === 'Lluvias')) {
      targetFenomeno = fenomeno;
    } else if (phenologyItem?.fenomeno) {
      if (phenologyItem.fenomeno.toLowerCase().includes('lluvia')) {
        targetFenomeno = 'Lluvias';
      } else if (phenologyItem.fenomeno.toLowerCase().includes('helada')) {
        targetFenomeno = 'Heladas';
      }
    }

    // 3. Obtener coordenadas de la localidad para Open-Meteo
    const supabase = getSupabaseAdminClient();
    const { data: locCoord } = await supabase
      .from('localidades')
      .select('latitud, longitud')
      .eq('id', localidad.id)
      .maybeSingle();

    // 4. Obtener datos meteorológicos (reales o provistos para pruebas)
    let weatherValues: Record<string, number | null> = {};
    let climaFuente = 'Open-Meteo';
    const fechaHoy = new Date().toISOString().split('T')[0];

    if (manualWeather) {
      weatherValues = { ...manualWeather };
      climaFuente = 'Parámetros meteorológicos de prueba';
    } else if (locCoord && locCoord.latitud !== null && locCoord.longitud !== null) {
      try {
        const forecast = await OpenMeteoClient.getForecast(
          localidad.id,
          Number(locCoord.latitud),
          Number(locCoord.longitud)
        );

        if (forecast.dias.length > 0) {
          const tmins = forecast.dias.map((d) => d.temperaturaMin).filter((v): v is number => v !== null);
          const clouds = forecast.dias.map((d) => d.nubosidadPromedio).filter((v): v is number => v !== null);
          const winds = forecast.dias.map((d) => d.velocidadVientoMax).filter((v): v is number => v !== null);
          const precips = forecast.dias.map((d) => d.precipitacionSum).filter((v): v is number => v !== null);
          const hours = forecast.dias.map((d) => d.precipitacionHoras).filter((v): v is number => v !== null);
          const probs = forecast.dias.map((d) => d.precipitacionProbMax).filter((v): v is number => v !== null);

          weatherValues = {
            tmin: tmins.length > 0 ? Math.min(...tmins) : null,
            cloud_cover: clouds.length > 0 ? Number((clouds.reduce((a, b) => a + b, 0) / clouds.length).toFixed(1)) : null,
            wind_speed_10m: winds.length > 0 ? Math.max(...winds) : null,
            precipitacion_acumulada: precips.length > 0 ? Number(precips.reduce((a, b) => a + b, 0).toFixed(1)) : null,
            precipitation_hours: hours.length > 0 ? Math.max(...hours) : null,
            precipitation_probability_max: probs.length > 0 ? Math.max(...probs) : null,
          };
        }
      } catch {
        // En caso de falla de Open-Meteo, weatherValues queda vacío para que ClimateRiskEngine detecte DATOS_INSUFICIENTES
        weatherValues = {};
      }
    }

    // 5. Evaluar riesgo determinístico mediante ClimateRiskService
    const cleanWeather: Record<string, number> = {};
    for (const [k, v] of Object.entries(weatherValues)) {
      if (v !== null && v !== undefined && !isNaN(v)) {
        cleanWeather[k] = v;
      }
    }

    const riskOutput = await ClimateRiskService.evaluateLocationRisk(
      localidad.id,
      targetFenomeno,
      {
        fecha: fechaHoy,
        valores: cleanWeather,
        fuente: climaFuente,
      }
    );

    // 6. Ensamblar entrada y ejecutar AgroImpactEngine
    const input: AgroImpactInput = {
      localidad: {
        id: localidad.id,
        nombre: localidad.nombre,
        departamento: localidad.departamento,
        provincia: localidad.provincia,
        altitud: localidad.altitud,
      },
      clima: {
        fuente: climaFuente,
        fecha: fechaHoy,
        variables: weatherValues,
      },
      riesgo: {
        fenomeno: riskOutput.fenomeno,
        score: riskOutput.score,
        nivel: riskOutput.nivelRiesgo,
        estadoEvaluacion: riskOutput.codigoResultado,
        alertaOficial: riskOutput.generaAlerta,
      },
      fenologia: phenologyItem,
    };

    return AgroImpactEngine.evaluate(input);
  }
}

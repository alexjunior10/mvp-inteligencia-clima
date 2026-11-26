/**
 * Test Suite Oficial del ClimateRiskEngine — FASE 2A
 * Valida los 10 requerimientos obligatorios determinísticos y data-driven
 */

import { describe, test } from 'node:test';
import * as assert from 'node:assert';
import * as fs from 'fs';
import * as path from 'path';

try {
  process.loadEnvFile();
} catch {}

import {
  ClimateRiskEngine,
  ReglaConfiguracion,
} from '../src/server/services/climate-risk-engine';
import { ClimateRiskService } from '../src/server/services/climate-risk.service';

describe('FASE 2A: ClimateRiskEngine (Motor Determinístico de Riesgo Climático)', () => {
  // Configuración fixture de Heladas para Ayaviri extraída fielmente de Supabase
  const fixtureHeladasAyaviri: ReglaConfiguracion = {
    codigoRegla: 'HELADAS_CANDIDATA_V1',
    fenomeno: 'Heladas',
    version: 1,
    estadoCalibracion: 'Pendiente de calibracion',
    variables: [
      {
        variableNombre: 'Tmin',
        variableOpenMeteo: 'temperature_2m_min',
        peso: 0.7,
        unidad: '°C',
      },
    ],
    umbrales: [
      {
        localidadId: 'ayaviri',
        variableNombre: 'Tmin',
        puntaje: 1,
        operador: '>=',
        valorMin: 1.8,
        valorMax: null,
        etiquetaRango: '>1.8°C',
      },
      {
        localidadId: 'ayaviri',
        variableNombre: 'Tmin',
        puntaje: 2,
        operador: 'BETWEEN',
        valorMin: 0.4,
        valorMax: 1.8,
        etiquetaRango: '0.4–1.8°C',
      },
      {
        localidadId: 'ayaviri',
        variableNombre: 'Tmin',
        puntaje: 3,
        operador: 'BETWEEN',
        valorMin: -0.8,
        valorMax: 0.4,
        etiquetaRango: '-0.8–0.4°C',
      },
      {
        localidadId: 'ayaviri',
        variableNombre: 'Tmin',
        puntaje: 4,
        operador: 'BETWEEN',
        valorMin: -2.7,
        valorMax: -0.8,
        etiquetaRango: '-2.7–-0.8°C',
      },
      {
        localidadId: 'ayaviri',
        variableNombre: 'Tmin',
        puntaje: 5,
        operador: '<=',
        valorMin: null,
        valorMax: -2.7,
        etiquetaRango: '≤-2.7°C',
      },
    ],
  };

  // Configuración fixture de Lluvias para Pampas extraída fielmente de Supabase
  const fixtureLluviasPampas: ReglaConfiguracion = {
    codigoRegla: 'LLUVIAS_CANDIDATA_V1',
    fenomeno: 'Lluvias',
    version: 1,
    estadoCalibracion: 'Pendiente de calibracion',
    variables: [
      {
        variableNombre: 'Precipitacion_acumulada',
        variableOpenMeteo: 'precipitation_sum',
        peso: 0.6,
        unidad: 'mm',
      },
    ],
    umbrales: [
      {
        localidadId: 'pampas',
        variableNombre: 'Precipitacion_acumulada',
        puntaje: 1,
        operador: '<=',
        valorMin: null,
        valorMax: 0.6,
        etiquetaRango: '≤0.6',
      },
      {
        localidadId: 'pampas',
        variableNombre: 'Precipitacion_acumulada',
        puntaje: 2,
        operador: 'BETWEEN',
        valorMin: 0.6,
        valorMax: 2.3,
        etiquetaRango: '>0.6–2.3',
      },
      {
        localidadId: 'pampas',
        variableNombre: 'Precipitacion_acumulada',
        puntaje: 3,
        operador: 'BETWEEN',
        valorMin: 2.3,
        valorMax: 5.7,
        etiquetaRango: '>2.3–5.7',
      },
      {
        localidadId: 'pampas',
        variableNombre: 'Precipitacion_acumulada',
        puntaje: 4,
        operador: 'BETWEEN',
        valorMin: 5.7,
        valorMax: 8.7,
        etiquetaRango: '>5.7–8.7',
      },
      {
        localidadId: 'pampas',
        variableNombre: 'Precipitacion_acumulada',
        puntaje: 5,
        operador: '>=',
        valorMin: 8.7,
        valorMax: null,
        etiquetaRango: '>8.7',
      },
    ],
  };

  // TEST 1: Regla de heladas con datos válidos
  test('1. Regla de heladas con datos válidos: evalúa Tmin correctamente', () => {
    // Caso helada extrema: -3.5°C <= -2.7°C -> Puntaje 5 -> Muy alto
    const resExtremo = ClimateRiskEngine.evaluateRisk({
      locationId: 'ayaviri',
      fenomeno: 'Heladas',
      pronostico: { valores: { tmin: -3.5 } },
      regla: fixtureHeladasAyaviri,
    });

    assert.strictEqual(resExtremo.codigoResultado, 'CALCULADO_PRELIMINAR');
    assert.strictEqual(resExtremo.score, 5.0);
    assert.strictEqual(resExtremo.nivelRiesgo, 'Muy alto');
    assert.strictEqual(resExtremo.generaAlerta, false); // Pendiente de calibración nunca alerta

    // Caso helada nula: +3.0°C > 1.8°C -> Puntaje 1 -> Muy bajo
    const resCalido = ClimateRiskEngine.evaluateRisk({
      locationId: 'ayaviri',
      fenomeno: 'Heladas',
      pronostico: { valores: { tmin: 3.0 } },
      regla: fixtureHeladasAyaviri,
    });

    assert.strictEqual(resCalido.codigoResultado, 'CALCULADO_PRELIMINAR');
    assert.strictEqual(resCalido.score, 1.0);
    assert.strictEqual(resCalido.nivelRiesgo, 'Muy bajo');
  });

  // TEST 2: Regla de lluvias con datos válidos
  test('2. Regla de lluvias con datos válidos: evalúa precipitación correctamente', () => {
    // Caso lluvia baja: 1.5mm está entre 0.6 y 2.3 -> Puntaje 2 -> Bajo
    const resBajo = ClimateRiskEngine.evaluateRisk({
      locationId: 'pampas',
      fenomeno: 'Lluvias',
      pronostico: { valores: { precipitacion_acumulada: 1.5 } },
      regla: fixtureLluviasPampas,
    });

    assert.strictEqual(resBajo.codigoResultado, 'CALCULADO_PRELIMINAR');
    assert.strictEqual(resBajo.score, 2.0);
    assert.strictEqual(resBajo.nivelRiesgo, 'Bajo');

    // Caso lluvia torrencial: 12.0mm >= 8.7mm -> Puntaje 5 -> Muy alto
    const resTorrencial = ClimateRiskEngine.evaluateRisk({
      locationId: 'pampas',
      fenomeno: 'Lluvias',
      pronostico: { valores: { precipitacion_acumulada: 12.0 } },
      regla: fixtureLluviasPampas,
    });

    assert.strictEqual(resTorrencial.codigoResultado, 'CALCULADO_PRELIMINAR');
    assert.strictEqual(resTorrencial.score, 5.0);
    assert.strictEqual(resTorrencial.nivelRiesgo, 'Muy alto');
  });

  // TEST 3: Localidad sin regla → NO_CALIBRATED_RULE
  test('3. Localidad sin regla o sin umbrales calibrados devuelve NO_CALIBRATED_RULE', () => {
    // Aucayacu (selva) no tiene regla de heladas en el fixture
    const res = ClimateRiskEngine.evaluateRisk({
      locationId: 'aucayacu',
      fenomeno: 'Heladas',
      pronostico: { valores: { tmin: 15.0 } },
      regla: fixtureHeladasAyaviri,
    });

    assert.strictEqual(res.codigoResultado, 'NO_CALIBRATED_RULE');
    assert.strictEqual(res.score, null);
    assert.strictEqual(res.nivelRiesgo, null);
    assert.strictEqual(res.generaAlerta, false);

    // Caso sin regla (regla = null)
    const resSinRegla = ClimateRiskEngine.evaluateRisk({
      locationId: 'jauja',
      fenomeno: 'Heladas',
      pronostico: { valores: { tmin: 0.0 } },
      regla: null,
    });

    assert.strictEqual(resSinRegla.codigoResultado, 'NO_CALIBRATED_RULE');
    assert.strictEqual(resSinRegla.score, null);
  });

  // TEST 4: Datos incompletos → resultado controlado, nunca riesgo inventado
  test('4. Datos incompletos o ausentes devuelve DATOS_INSUFICIENTES sin inventar riesgo', () => {
    const resNulo = ClimateRiskEngine.evaluateRisk({
      locationId: 'ayaviri',
      fenomeno: 'Heladas',
      pronostico: { valores: { tmin: null } },
      regla: fixtureHeladasAyaviri,
    });

    assert.strictEqual(resNulo.codigoResultado, 'DATOS_INSUFICIENTES');
    assert.strictEqual(resNulo.score, null);
    assert.strictEqual(resNulo.nivelRiesgo, null);
    assert.strictEqual(resNulo.generaAlerta, false);

    const resVacio = ClimateRiskEngine.evaluateRisk({
      locationId: 'ayaviri',
      fenomeno: 'Heladas',
      pronostico: { valores: {} },
      regla: fixtureHeladasAyaviri,
    });

    assert.strictEqual(resVacio.codigoResultado, 'DATOS_INSUFICIENTES');
    assert.strictEqual(resVacio.score, null);
  });

  // TEST 5: Cambio de threshold en Supabase → motor usa el nuevo sin modificar código
  test('5. Cambio de threshold en los datos: el motor adapta el score automáticamente', () => {
    // Crear configuración con umbral más estricto: ahora Puntaje 5 es <= -5.0°C (antes <= -2.7°C)
    const configModificada: ReglaConfiguracion = {
      ...fixtureHeladasAyaviri,
      umbrales: fixtureHeladasAyaviri.umbrales.map((u) => {
        if (u.puntaje === 5) return { ...u, valorMax: -5.0, etiquetaRango: '≤-5.0°C' };
        if (u.puntaje === 4) return { ...u, valorMin: -5.0, valorMax: -0.8, etiquetaRango: '-5.0–-0.8°C' };
        return u;
      }),
    };

    // Con Tmin = -3.5°C:
    // Con la regla original -> era Puntaje 5
    // Con la regla modificada -> ahora cae en Puntaje 4 (-5.0 a -0.8)
    const resOriginal = ClimateRiskEngine.evaluateRisk({
      locationId: 'ayaviri',
      fenomeno: 'Heladas',
      pronostico: { valores: { tmin: -3.5 } },
      regla: fixtureHeladasAyaviri,
    });

    const resModificado = ClimateRiskEngine.evaluateRisk({
      locationId: 'ayaviri',
      fenomeno: 'Heladas',
      pronostico: { valores: { tmin: -3.5 } },
      regla: configModificada,
    });

    assert.strictEqual(resOriginal.score, 5.0, 'Original debía ser 5.0');
    assert.strictEqual(resModificado.score, 4.0, 'Modificado debe ser 4.0 sin alterar el código');
  });

  // TEST 6: Cambio de peso en Supabase → motor usa el nuevo peso sin modificar código
  test('6. Cambio de ponderaciones: el motor recalcula el score respetando los nuevos pesos', () => {
    const configBiVariableBase: ReglaConfiguracion = {
      codigoRegla: 'MULTI_TEST',
      fenomeno: 'Heladas',
      version: 1,
      estadoCalibracion: 'Oficial',
      variables: [
        { variableNombre: 'VarA', variableOpenMeteo: 'var_a', peso: 0.9, unidad: 'u' },
        { variableNombre: 'VarB', variableOpenMeteo: 'var_b', peso: 0.1, unidad: 'u' },
      ],
      umbrales: [
        { localidadId: 'loc1', variableNombre: 'VarA', puntaje: 5, operador: '>=', valorMin: 10, valorMax: null, etiquetaRango: '>=10' },
        { localidadId: 'loc1', variableNombre: 'VarB', puntaje: 1, operador: '<=', valorMin: null, valorMax: 5, etiquetaRango: '<=5' },
      ],
    };

    // Configuración 1: VarA (puntaje 5) pesa 90%, VarB (puntaje 1) pesa 10% -> (5*0.9 + 1*0.1)/1 = 4.60
    const resA = ClimateRiskEngine.evaluateRisk({
      locationId: 'loc1',
      fenomeno: 'Heladas',
      pronostico: { valores: { vara: 15, varb: 2 } },
      regla: configBiVariableBase,
    });

    assert.strictEqual(resA.score, 4.6);
    assert.strictEqual(resA.nivelRiesgo, 'Muy alto');

    // Configuración 2: Invertir pesos: VarA pesa 10%, VarB pesa 90% -> (5*0.1 + 1*0.9)/1 = 1.40
    const configInvertida: ReglaConfiguracion = {
      ...configBiVariableBase,
      variables: [
        { variableNombre: 'VarA', variableOpenMeteo: 'var_a', peso: 0.1, unidad: 'u' },
        { variableNombre: 'VarB', variableOpenMeteo: 'var_b', peso: 0.9, unidad: 'u' },
      ],
    };

    const resB = ClimateRiskEngine.evaluateRisk({
      locationId: 'loc1',
      fenomeno: 'Heladas',
      pronostico: { valores: { vara: 15, varb: 2 } },
      regla: configInvertida,
    });

    assert.strictEqual(resB.score, 1.4);
    assert.strictEqual(resB.nivelRiesgo, 'Muy bajo');
  });

  // TEST 7: Regla Pendiente de calibracion → cálculo permitido internamente, pero alert=false
  test('7. Gobernanza: Regla "Pendiente de calibracion" NUNCA emite alertas oficiales', () => {
    // Regla preliminar con score 5.0 (Muy alto) -> generaAlerta DEBE ser false
    const resPreliminar = ClimateRiskEngine.evaluateRisk({
      locationId: 'ayaviri',
      fenomeno: 'Heladas',
      pronostico: { valores: { tmin: -4.0 } },
      regla: {
        ...fixtureHeladasAyaviri,
        estadoCalibracion: 'Pendiente de calibracion',
      },
    });

    assert.strictEqual(resPreliminar.codigoResultado, 'CALCULADO_PRELIMINAR');
    assert.strictEqual(resPreliminar.score, 5.0);
    assert.strictEqual(resPreliminar.generaAlerta, false, 'Pendiente jamás genera alerta');

    // Regla promovida a Oficial con score 5.0 -> generaAlerta DEBE ser true
    const resOficial = ClimateRiskEngine.evaluateRisk({
      locationId: 'ayaviri',
      fenomeno: 'Heladas',
      pronostico: { valores: { tmin: -4.0 } },
      regla: {
        ...fixtureHeladasAyaviri,
        estadoCalibracion: 'Oficial',
      },
    });

    assert.strictEqual(resOficial.codigoResultado, 'CALCULADO_OFICIAL');
    assert.strictEqual(resOficial.score, 5.0);
    assert.strictEqual(resOficial.generaAlerta, true, 'Oficial con score >= 4.0 sí genera alerta');
  });

  // TEST 8: Ninguna regla hardcodeada (Soporta reglas sintéticas arbitrarias)
  test('8. Extensibilidad: Motor procesa reglas dinámicas arbitrarias sin switches', () => {
    const reglaSintetica: ReglaConfiguracion = {
      codigoRegla: 'VIENTOS_ZONALES_CUSTOM',
      fenomeno: 'Heladas',
      version: 2,
      estadoCalibracion: 'Oficial',
      variables: [
        { variableNombre: 'Rafaga_max', variableOpenMeteo: 'wind_gusts_10m_max', peso: 1.0, unidad: 'km/h' },
      ],
      umbrales: [
        { localidadId: 'tarma', variableNombre: 'Rafaga_max', puntaje: 1, operador: '<=', valorMin: null, valorMax: 20, etiquetaRango: '<=20' },
        { localidadId: 'tarma', variableNombre: 'Rafaga_max', puntaje: 5, operador: '>', valorMin: 60, valorMax: null, etiquetaRango: '>60' },
      ],
    };

    const res = ClimateRiskEngine.evaluateRisk({
      locationId: 'tarma',
      fenomeno: 'Heladas',
      pronostico: { valores: { rafaga_max: 75 } },
      regla: reglaSintetica,
    });

    assert.strictEqual(res.reglaAplicada, 'VIENTOS_ZONALES_CUSTOM');
    assert.strictEqual(res.score, 5.0);
    assert.strictEqual(res.generaAlerta, true);
  });

  // TEST 9: Ningún threshold hardcodeado en el código fuente
  test('9. Seguridad de código: No existen umbrales meteorológicos fijos en el motor', () => {
    const engineSourcePath = path.resolve(
      process.cwd(),
      'src/server/services/climate-risk-engine/engine.ts'
    );
    const rawContent = fs.readFileSync(engineSourcePath, 'utf8');
    // Remover comentarios para evaluar únicamente código ejecutable
    const content = rawContent.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');

    // Verificar que valores físicos no existan como constantes
    assert.strictEqual(content.includes('-2.7'), false, 'No debe contener -2.7 hardcodeado');
    assert.strictEqual(content.includes('8.7'), false, 'No debe contener 8.7 hardcodeado');
    assert.strictEqual(content.includes('1.8'), false, 'No debe contener 1.8 hardcodeado');
    assert.strictEqual(content.includes('0.6'), false, 'No debe contener 0.6 hardcodeado');
    assert.strictEqual(content.includes('temperature_2m_min'), false, 'No debe tener variables acopladas fijas');
  });

  // TEST 10: Score siempre acotado dentro de 1.00 a 5.00
  test('10. Rango Matemático: Cualquier cálculo válido produce score en [1.00, 5.00]', () => {
    const testValues = [-100, -20, -2.7, -1.0, 0, 0.4, 1.8, 5.0, 100];

    for (const val of testValues) {
      const res = ClimateRiskEngine.evaluateRisk({
        locationId: 'ayaviri',
        fenomeno: 'Heladas',
        pronostico: { valores: { tmin: val } },
        regla: fixtureHeladasAyaviri,
      });

      assert.ok(res.score !== null, `Score no debe ser null para valor ${val}`);
      assert.ok(res.score >= 1.0, `Score ${res.score} debe ser >= 1.00 para valor ${val}`);
      assert.ok(res.score <= 5.0, `Score ${res.score} debe ser <= 5.00 para valor ${val}`);
      assert.ok(
        ['Muy bajo', 'Bajo', 'Moderado', 'Alto', 'Muy alto'].includes(res.nivelRiesgo as string),
        `Nivel de riesgo ${res.nivelRiesgo} debe pertenecer a la escala universal`
      );
    }
  });

  // TEST INTEGRACIÓN REAL CONTRA SUPABASE CLOUD
  test('11. Integración en vivo: ClimateRiskService carga reglas reales desde Supabase Cloud', async () => {
    if (!process.env.SUPABASE_URL) return;

    // A. Ayaviri con Heladas en Supabase (evalúa las 3 variables multisensoriales: Tmin, Nubosidad, Viento)
    const resAyaviri = await ClimateRiskService.evaluateLocationRisk('ayaviri', 'Heladas', {
      valores: { tmin: -3.0, cloud_cover: 10, wind_speed_10m: 0.5 },
    });

    assert.strictEqual(resAyaviri.reglaAplicada, 'HELADAS_CANDIDATA_V1');
    assert.strictEqual(resAyaviri.estadoCalibracion, 'Pendiente de calibracion');
    assert.strictEqual(resAyaviri.score, 5.0); // Tmin puntaje 5 (0.7) + Nubes 5 (0.15) + Viento 5 (0.15) = 5.0
    assert.strictEqual(resAyaviri.nivelRiesgo, 'Muy alto');
    assert.strictEqual(resAyaviri.generaAlerta, false);
    assert.ok(resAyaviri.recomendacion, 'Debe incluir recomendación oficial');
    assert.strictEqual(resAyaviri.recomendacion.accionADN, 'Atención prioritaria ADN');

    // B. Pampas con Lluvias en Supabase (evalúa las 3 variables: mm, horas, prob)
    const resPampas = await ClimateRiskService.evaluateLocationRisk('pampas', 'Lluvias', {
      valores: {
        precipitacion_acumulada: 4.5,
        precipitation_hours: 12,
        precipitation_probability_max: 50,
      },
    });

    assert.strictEqual(resPampas.reglaAplicada, 'LLUVIAS_CANDIDATA_V1');
    assert.strictEqual(resPampas.estadoCalibracion, 'Pendiente de calibracion');
    assert.strictEqual(resPampas.score, 3.0); // mm 3 (0.6) + horas 3 (0.2) + prob 3 (0.2) = 3.0
    assert.strictEqual(resPampas.nivelRiesgo, 'Moderado');
    assert.strictEqual(resPampas.generaAlerta, false);
    assert.ok(resPampas.recomendacion, 'Debe incluir recomendación oficial');
    assert.strictEqual(
      resPampas.recomendacion.accionADN,
      'Revisar cartera expuesta / Seguimiento ADN'
    );

    // C. Aucayacu con Heladas (NO_CALIBRATED_RULE confirmado en base de datos real)
    const resAucayacu = await ClimateRiskService.evaluateLocationRisk('aucayacu', 'Heladas', {
      valores: { tmin: 16.0, cloud_cover: 20, wind_speed_10m: 1 },
    });

    assert.strictEqual(resAucayacu.codigoResultado, 'NO_CALIBRATED_RULE');
    assert.strictEqual(resAucayacu.score, null);
    assert.strictEqual(resAucayacu.nivelRiesgo, null);
  });

  // TEST 12: PROPIEDAD MATEMÁTICA DE BORDES EN HELADAS (CERO SOLAPAMIENTOS, CERO HUECOS)
  test('12. Propiedad de rangos de Tmin: sin solapamientos, sin huecos y exactamente 1 coincidencia en fronteras', async () => {
    if (!process.env.SUPABASE_URL) return;

    // Función evaluadora que busca TODAS las coincidencias sin depender del orden del array
    const findMatchingThresholds = (valor: number, umbrales: any[]) => {
      return umbrales.filter((u) => {
        if (u.operador === 'BETWEEN' && u.valorMin !== null && u.valorMax !== null) {
          const isPhysicalZeroFloor = u.valorMin === 0 && Boolean(u.etiquetaRango?.trim().startsWith('0'));
          const minOk = isPhysicalZeroFloor ? valor >= u.valorMin : valor > u.valorMin;
          return minOk && valor <= u.valorMax;
        } else if (u.operador === '<=' && u.valorMax !== null) {
          return valor <= u.valorMax;
        } else if (u.operador === '<' && u.valorMax !== null) {
          return valor < u.valorMax;
        } else if (u.operador === '>=' && u.valorMin !== null) {
          return valor >= u.valorMin;
        } else if (u.operador === '>' && u.valorMin !== null) {
          return valor > u.valorMin;
        }
        return false;
      });
    };

    // A. Validación de los 12 puntos de control exactos para Ayaviri
    const reglaAyaviri = await ClimateRiskService.loadRuleConfig('Heladas', 'ayaviri');
    assert.ok(reglaAyaviri, 'Debe cargar regla de Heladas para Ayaviri');
    const umbralesTminAyaviri = reglaAyaviri.umbrales.filter((u) => u.variableNombre === 'Tmin');

    const puntosControlAyaviri = [
      { val: -2.71, expectedP: 5 },
      { val: -2.70, expectedP: 5 },
      { val: -2.69, expectedP: 4 },
      { val: -0.81, expectedP: 4 },
      { val: -0.80, expectedP: 4 },
      { val: -0.79, expectedP: 3 },
      { val: 0.39, expectedP: 3 },
      { val: 0.40, expectedP: 3 },
      { val: 0.41, expectedP: 2 },
      { val: 1.79, expectedP: 2 },
      { val: 1.80, expectedP: 2 },
      { val: 1.81, expectedP: 1 },
    ];

    for (const pt of puntosControlAyaviri) {
      const matches = findMatchingThresholds(pt.val, umbralesTminAyaviri);
      assert.strictEqual(
        matches.length,
        1,
        `En Ayaviri Tmin=${pt.val} debe existir EXACTAMENTE 1 coincidencia, pero se encontraron ${matches.length}: [${matches.map((m) => m.puntaje).join(', ')}]`
      );
      assert.strictEqual(
        matches[0].puntaje,
        pt.expectedP,
        `En Ayaviri Tmin=${pt.val} el puntaje asignado debe ser ${pt.expectedP}, pero fue ${matches[0].puntaje}`
      );
    }

    // B. Validación matemática en las 7 localidades altoandinas de Heladas
    const locsHeladas = ['ayaviri', 'azangaro', 'asillo', 'pampas', 'jauja', 'tarma', 'los_morochucos'];
    for (const locId of locsHeladas) {
      const reglaLoc = await ClimateRiskService.loadRuleConfig('Heladas', locId);
      assert.ok(reglaLoc, `Debe cargar regla para ${locId}`);
      const umbralesLoc = reglaLoc.umbrales.filter((u) => u.variableNombre === 'Tmin');

      // Puntos de frontera derivados de los percentiles de la propia localidad
      const p5 = umbralesLoc.find((u) => u.puntaje === 5)?.valorMax!;
      const p4 = umbralesLoc.find((u) => u.puntaje === 4)?.valorMax!;
      const p3 = umbralesLoc.find((u) => u.puntaje === 3)?.valorMax!;
      const p2 = umbralesLoc.find((u) => u.puntaje === 2)?.valorMax!;

      const testPoints = [
        p5 - 0.01, p5, p5 + 0.01,
        p4 - 0.01, p4, p4 + 0.01,
        p3 - 0.01, p3, p3 + 0.01,
        p2 - 0.01, p2, p2 + 0.01,
      ];

      for (const val of testPoints) {
        const rounded = Number(val.toFixed(2));
        const matches = findMatchingThresholds(rounded, umbralesLoc);
        assert.strictEqual(
          matches.length,
          1,
          `En ${locId} con Tmin=${rounded} debe haber EXACTAMENTE 1 coincidencia (solapamiento = 0, hueco = 0)`
        );
      }
    }
  });

  // TEST 13: NO-REGRESIÓN EN BORDES DE LLUVIAS (PAMPAS)
  test('13. No-regresión en bordes de Lluvias: Pampas opera con 0 solapamientos y 0 huecos', async () => {
    if (!process.env.SUPABASE_URL) return;

    const findMatchingThresholds = (valor: number, umbrales: any[]) => {
      return umbrales.filter((u) => {
        if (u.operador === 'BETWEEN' && u.valorMin !== null && u.valorMax !== null) {
          const isPhysicalZeroFloor = u.valorMin === 0 && Boolean(u.etiquetaRango?.trim().startsWith('0'));
          const minOk = isPhysicalZeroFloor ? valor >= u.valorMin : valor > u.valorMin;
          return minOk && valor <= u.valorMax;
        } else if (u.operador === '<=' && u.valorMax !== null) {
          return valor <= u.valorMax;
        } else if (u.operador === '>' && u.valorMin !== null) {
          return valor > u.valorMin;
        }
        return false;
      });
    };

    const reglaPampas = await ClimateRiskService.loadRuleConfig('Lluvias', 'pampas');
    assert.ok(reglaPampas, 'Debe cargar regla de Lluvias para Pampas');
    const umbralesPrecip = reglaPampas.umbrales.filter((u) => u.variableNombre === 'Precipitacion_acumulada');

    const puntosLluvias = [
      { val: 0.59, expectedP: 1 },
      { val: 0.60, expectedP: 1 },
      { val: 0.61, expectedP: 2 },
      { val: 2.29, expectedP: 2 },
      { val: 2.30, expectedP: 2 },
      { val: 2.31, expectedP: 3 },
      { val: 5.69, expectedP: 3 },
      { val: 5.70, expectedP: 3 },
      { val: 5.71, expectedP: 4 },
      { val: 8.69, expectedP: 4 },
      { val: 8.70, expectedP: 4 },
      { val: 8.71, expectedP: 5 },
    ];

    for (const pt of puntosLluvias) {
      const matches = findMatchingThresholds(pt.val, umbralesPrecip);
      assert.strictEqual(
        matches.length,
        1,
        `En Pampas Lluvias=${pt.val} debe existir EXACTAMENTE 1 coincidencia`
      );
      assert.strictEqual(
        matches[0].puntaje,
        pt.expectedP,
        `En Pampas Lluvias=${pt.val} el puntaje asignado debe ser ${pt.expectedP}, pero fue ${matches[0].puntaje}`
      );
    }
  });
});

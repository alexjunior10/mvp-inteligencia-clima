/**
 * ANDES CLIMA — Script de Auditoría Automatizada Fase 2A
 * Ejecuta análisis exhaustivo de bordes, variables, trazabilidad e integración.
 */

try {
  process.loadEnvFile();
} catch {}

import { getSupabaseAdminClient } from '../src/server/lib/supabase';
import { ClimateRiskEngine, resolverRecomendacionOficial } from '../src/server/services/climate-risk-engine';
import { ClimateRiskService } from '../src/server/services/climate-risk.service';

async function runAudit() {
  const supabase = getSupabaseAdminClient();
  console.log('=====================================================================');
  console.log('EJECUCIÓN DE PRUEBAS AUTOMATIZADAS DE AUDITORÍA FASE 2A');
  console.log('=====================================================================\n');

  // 1. Cargar umbrales reales de Ayaviri (Heladas) y Pampas (Lluvias)
  const reglaHeladas = await ClimateRiskService.loadRuleConfig('Heladas', 'ayaviri');
  const reglaLluvias = await ClimateRiskService.loadRuleConfig('Lluvias', 'pampas');

  if (!reglaHeladas || !reglaLluvias) {
    throw new Error('No se pudieron cargar las reglas desde Supabase Cloud');
  }

  // -------------------------------------------------------------------
  // AUDITORÍA 2: BORDES DE UMBRALES
  // -------------------------------------------------------------------
  console.log('--- 2. AUDITORÍA DE BORDES EN HELADAS (Ayaviri Tmin) ---');
  const umbralesTmin = reglaHeladas.umbrales.filter(u => u.variableNombre === 'Tmin');
  console.log('Umbrales Tmin en DB para Ayaviri:');
  umbralesTmin.forEach(u => {
    console.log(`  Puntaje ${u.puntaje}: op=${u.operador}, min=${u.valorMin}, max=${u.valorMax}, label="${u.etiquetaRango}"`);
  });

  const testValuesHeladas = [
    { label: '-2.71', val: -2.71 },
    { label: '-2.70 (borde P5/P4)', val: -2.70 },
    { label: '-2.69', val: -2.69 },
    { label: '-0.81', val: -0.81 },
    { label: '-0.80 (borde P4/P3)', val: -0.80 },
    { label: '-0.79', val: -0.79 },
    { label: '0.39', val: 0.39 },
    { label: '0.40 (borde P3/P2)', val: 0.40 },
    { label: '0.41', val: 0.41 },
    { label: '1.79', val: 1.79 },
    { label: '1.80 (borde P2/P1)', val: 1.80 },
    { label: '1.81', val: 1.81 },
    { label: '-10.0 (extremo bajo)', val: -10.0 },
    { label: '25.0 (extremo alto)', val: 25.0 }
  ];

  testValuesHeladas.forEach(tv => {
    // Buscar todas las coincidencias
    const matches: number[] = [];
    umbralesTmin.forEach(u => {
      let match = false;
      if (u.operador === 'BETWEEN' && u.valorMin !== null && u.valorMax !== null) {
        const strictlyGreaterMin = Boolean(u.etiquetaRango?.trim().startsWith('>'));
        const minOk = strictlyGreaterMin ? tv.val > u.valorMin : tv.val >= u.valorMin;
        if (minOk && tv.val <= u.valorMax) match = true;
      } else if (u.operador === '<=' && u.valorMax !== null && tv.val <= u.valorMax) {
        match = true;
      } else if (u.operador === '<' && u.valorMax !== null && tv.val < u.valorMax) {
        match = true;
      } else if (u.operador === '>=' && u.valorMin !== null && tv.val >= u.valorMin) {
        match = true;
      } else if (u.operador === '>' && u.valorMin !== null && tv.val > u.valorMin) {
        match = true;
      }
      if (match) matches.push(u.puntaje);
    });

    const res = ClimateRiskEngine.resolverPuntajePorUmbrales(tv.val, umbralesTmin);
    console.log(`  Valor: ${tv.label.padEnd(25)} -> Asignado: P${res?.puntaje} | Coincidencias totales: [${matches.join(', ')}]`);
  });

  console.log('\n--- 2. AUDITORÍA DE BORDES EN LLUVIAS (Pampas Precipitación) ---');
  const umbralesPrecip = reglaLluvias.umbrales.filter(u => u.variableNombre === 'Precipitacion_acumulada');
  console.log('Umbrales Precipitación en DB para Pampas:');
  umbralesPrecip.forEach(u => {
    console.log(`  Puntaje ${u.puntaje}: op=${u.operador}, min=${u.valorMin}, max=${u.valorMax}, label="${u.etiquetaRango}"`);
  });

  const testValuesLluvias = [
    { label: '0.0 (extremo bajo)', val: 0.0 },
    { label: '0.59', val: 0.59 },
    { label: '0.60 (borde P1/P2)', val: 0.60 },
    { label: '0.61', val: 0.61 },
    { label: '2.29', val: 2.29 },
    { label: '2.30 (borde P2/P3)', val: 2.30 },
    { label: '2.31', val: 2.31 },
    { label: '5.69', val: 5.69 },
    { label: '5.70 (borde P3/P4)', val: 5.70 },
    { label: '5.71', val: 5.71 },
    { label: '8.69', val: 8.69 },
    { label: '8.70 (borde P4/P5)', val: 8.70 },
    { label: '8.71', val: 8.71 },
    { label: '50.0 (extremo alto)', val: 50.0 }
  ];

  testValuesLluvias.forEach(tv => {
    const matches: number[] = [];
    umbralesPrecip.forEach(u => {
      let match = false;
      if (u.operador === 'BETWEEN' && u.valorMin !== null && u.valorMax !== null) {
        const strictlyGreaterMin = Boolean(u.etiquetaRango?.trim().startsWith('>'));
        const minOk = strictlyGreaterMin ? tv.val > u.valorMin : tv.val >= u.valorMin;
        if (minOk && tv.val <= u.valorMax) match = true;
      } else if (u.operador === '<=' && u.valorMax !== null && tv.val <= u.valorMax) {
        match = true;
      } else if (u.operador === '<' && u.valorMax !== null && tv.val < u.valorMax) {
        match = true;
      } else if (u.operador === '>=' && u.valorMin !== null && tv.val >= u.valorMin) {
        match = true;
      } else if (u.operador === '>' && u.valorMin !== null && tv.val > u.valorMin) {
        match = true;
      }
      if (match) matches.push(u.puntaje);
    });

    const res = ClimateRiskEngine.resolverPuntajePorUmbrales(tv.val, umbralesPrecip);
    console.log(`  Valor: ${tv.label.padEnd(25)} -> Asignado: P${res?.puntaje} | Coincidencias totales: [${matches.join(', ')}]`);
  });

  // -------------------------------------------------------------------
  // AUDITORÍA 3: VARIABLES CLIMÁTICAS (Consistencia de nombres)
  // -------------------------------------------------------------------
  console.log('\n--- 3. AUDITORÍA DE LAS 6 VARIABLES CLIMÁTICAS ---');
  const { data: dbVars } = await supabase.from('variables_regla').select('variable_nombre, variable_open_meteo, peso, unidad, regla_id(codigo_regla)');
  console.log('Variables en Supabase:');
  dbVars?.forEach(v => {
    console.log(`  Regla: ${(v.regla_id as any)?.codigo_regla} | Nombre: "${v.variable_nombre}" | Open-Meteo: "${v.variable_open_meteo}" | Peso: ${v.peso} | Unidad: ${v.unidad}`);
  });

  // -------------------------------------------------------------------
  // AUDITORÍA 6: PRUEBA DE INTEGRACIÓN REAL Y RECONSTRUCCIÓN MANUAL
  // -------------------------------------------------------------------
  console.log('\n--- 6. PRUEBA DE INTEGRACIÓN REAL Y RECONSTRUCCIÓN MANUAL ---');
  
  // Heladas Ayaviri
  console.log('\nCASO A: HELADAS EN AYAVIRI');
  const pronosticoHeladas = {
    fecha: '2026-10-01',
    valores: {
      temperature_2m_min: -2.8, // Puntaje 5 (<= -2.7)
      cloud_cover: 15,          // Puntaje 5 (0-20%)
      wind_speed_10m: 0.8       // Puntaje 5 (<= 1 m/s)
    }
  };
  const resHeladas = await ClimateRiskService.evaluateLocationRisk('ayaviri', 'Heladas', pronosticoHeladas);
  console.log('Resultado del Motor:', {
    codigoResultado: resHeladas.codigoResultado,
    score: resHeladas.score,
    nivelRiesgo: resHeladas.nivelRiesgo,
    generaAlerta: resHeladas.generaAlerta,
    recomendacion: resHeladas.recomendacion?.accionADN
  });
  console.log('Desglose de Variables Utilizadas:');
  resHeladas.variablesUtilizadas.forEach(v => {
    console.log(`  ${v.variableNombre.padEnd(10)}: valor=${v.valorMedido}, umbral="${v.etiquetaRango}", puntaje=${v.puntaje}, peso=${v.peso} -> contribución=${v.contribucionPonderada}`);
  });

  // Lluvias Pampas
  console.log('\nCASO B: LLUVIAS EN PAMPAS');
  const pronosticoLluvias = {
    fecha: '2026-10-01',
    valores: {
      precipitation_sum: 6.5,                 // Puntaje 4 (>5.7-8.7)
      precipitation_hours: 16,               // Puntaje 4 (>15-17h)
      precipitation_probability_max: 75       // Puntaje 4 (>60-80%)
    }
  };
  const resLluvias = await ClimateRiskService.evaluateLocationRisk('pampas', 'Lluvias', pronosticoLluvias);
  console.log('Resultado del Motor:', {
    codigoResultado: resLluvias.codigoResultado,
    score: resLluvias.score,
    nivelRiesgo: resLluvias.nivelRiesgo,
    generaAlerta: resLluvias.generaAlerta,
    recomendacion: resLluvias.recomendacion?.accionADN
  });
  console.log('Desglose de Variables Utilizadas:');
  resLluvias.variablesUtilizadas.forEach(v => {
    console.log(`  ${v.variableNombre.padEnd(25)}: valor=${v.valorMedido}, umbral="${v.etiquetaRango}", puntaje=${v.puntaje}, peso=${v.peso} -> contribución=${v.contribucionPonderada}`);
  });

  // -------------------------------------------------------------------
  // AUDITORÍA 7: CASOS EXTREMOS
  // -------------------------------------------------------------------
  console.log('\n--- 7. CASOS EXTREMOS ---');
  
  // 7.1 Todos los valores faltantes
  const resFaltantes = await ClimateRiskService.evaluateLocationRisk('ayaviri', 'Heladas', { valores: {} });
  console.log('7.1 Todos los valores faltantes ->', resFaltantes.codigoResultado, '| Score:', resFaltantes.score);

  // 7.2 Una variable faltante
  const resUnaFaltante = await ClimateRiskService.evaluateLocationRisk('ayaviri', 'Heladas', {
    valores: { temperature_2m_min: -3.0, cloud_cover: 10 } // falta viento
  });
  console.log('7.2 Una variable faltante ->', resUnaFaltante.codigoResultado, '| Score:', resUnaFaltante.score);

  // 7.3 Localidad sin regla (Aucayacu en Heladas)
  const resSinRegla = await ClimateRiskService.evaluateLocationRisk('aucayacu', 'Heladas', {
    valores: { temperature_2m_min: 15, cloud_cover: 50, wind_speed_10m: 3 }
  });
  console.log('7.3 Localidad sin regla ->', resSinRegla.codigoResultado, '| Score:', resSinRegla.score);

  // 7.4 Valor fuera de todo rango (si existiera)
  console.log('7.4 Valor fuera de rangos analizado en sección 2.');

  // 7.5 Niveles Muy bajo, Moderado, Muy alto
  const niveles = ['Muy bajo', 'Bajo', 'Moderado', 'Alto', 'Muy alto'] as const;
  niveles.forEach(n => {
    const rec = resolverRecomendacionOficial('Heladas', n);
    console.log(`  Nivel ${n.padEnd(9)} -> Rango=${rec.puntajeRango} | Alerta=${rec.generaAlertaTexto.padEnd(27)} | Acción ADN="${rec.accionADN}"`);
  });

  // -------------------------------------------------------------------
  // AUDITORÍA 8: TRAZABILIDAD
  // -------------------------------------------------------------------
  console.log('\n--- 8. CAMPOS DE TRAZABILIDAD ---');
  console.log('Campos en ClimateRiskOutput:', Object.keys(resHeladas));
  console.log('Campos en trazabilidadEntrada:', Object.keys(resHeladas.trazabilidadEntrada));
  console.log('Campos en cada DetalleVariableUtilizada:', Object.keys(resHeladas.variablesUtilizadas[0]));
}

runAudit().catch(err => {
  console.error('Error en auditoría:', err);
  process.exit(1);
});

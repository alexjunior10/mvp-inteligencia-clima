/**
 * Suite de Pruebas Unitarias y de Gobernanza — FASE 3B
 * Refinamiento UX del Centro de Monitoreo ANDES CLIMA
 * 
 * Verifica:
 * 1. Eliminación de KPIs redundantes y del badge redundante en encabezado.
 * 2. Mayor protagonismo vertical del mapa y panel derecho.
 * 3. Tipografía jerárquica: Mensaje interpretativo y localidad con mayor tamaño.
 * 4. Eliminación total de scores numéricos en la interfaz de usuario.
 * 5. Momento de mayor criticidad expresado con fecha institucional y cálculo relativo.
 * 6. CTAs contextuales para el ADN (Aconseja a tus clientes / Revisa tu zona / Sin acción prioritaria).
 * 7. Desplegable técnico renombrado a "Datos del pronóstico" sin métricas matemáticas complejas.
 * 8. Preservación íntegra de la base visual del mapa y del motor en backend.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

const INDEX_ROUTE_PATH = path.resolve(process.cwd(), 'src/routes/index.tsx');
const RISK_UTILS_PATH = path.resolve(process.cwd(), 'src/lib/risk-utils.ts');

describe('FASE 3B: Refinamiento UX del Centro de Monitoreo ANDES CLIMA', () => {
  // 1. Eliminación de elementos redundantes superiores
  test('1. Elementos Redundantes Eliminados: Sin badge repetido ni los 4 KPIs superiores', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    // No debe contener el badge junto al título
    assert.ok(
      !indexContent.includes('Vista Asesor de Negocios (ADN)'),
      'Debe haberse eliminado el badge redundante Vista Asesor de Negocios (ADN)'
    );

    // No debe contener las 4 tarjetas KPI superiores
    assert.ok(
      !indexContent.includes('Localidades en Monitoreo'),
      'Debe eliminarse el KPI Localidades en Monitoreo'
    );
    assert.ok(
      !indexContent.includes('grid gap-3 grid-cols-2 lg:grid-cols-4'),
      'Debe eliminarse la cuadrícula de KPIs superiores'
    );
  });

  // 2. Mayor protagonismo del mapa y panel derecho
  test('2. Protagonismo Espacial: Mayor altura útil para mapa y panel de atención', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    assert.ok(
      indexContent.includes('h-[680px]') || indexContent.includes('h-[700px]') || indexContent.includes('h-[750px]'),
      'El contenedor del mapa debe tener una altura expandida de al menos 680px'
    );
    assert.ok(
      indexContent.includes('max-h-[660px]') || indexContent.includes('max-h-[700px]') || indexContent.includes('max-h-[730px]'),
      'El panel de atención prioritaria debe tener altura expandida'
    );
  });

  // 3. Prohibición estricta de Scores Numéricos en la UI
  test('3. Cero Score Numérico: No mostrar 4.72/5, ni score numérico, ni la palabra Score en UI', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    assert.ok(
      !indexContent.includes('Score:'),
      'No debe existir la etiqueta Score: en la interfaz'
    );
    assert.ok(
      !indexContent.includes('scoreStr'),
      'No debe renderizarse scoreStr'
    );
    assert.ok(
      !indexContent.includes('Score meteorológico'),
      'No debe mencionarse Score meteorológico en el Centro de Monitoreo'
    );
    assert.ok(
      !indexContent.includes('Valores numéricos, variables y score'),
      'Debe eliminarse la frase Valores numéricos, variables y score'
    );
  });

  // 4. Momento de Mayor Criticidad
  test('4. Momento de Mayor Criticidad: Comunicación temporal clara para el ADN', () => {
    const riskUtilsContent = fs.readFileSync(RISK_UTILS_PATH, 'utf8');
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    assert.ok(
      riskUtilsContent.includes('formatMomentoCriticidadADN'),
      'Debe incluir la función formatMomentoCriticidadADN'
    );
    assert.ok(
      riskUtilsContent.includes('formatDiasRelativos'),
      'Debe incluir cálculo relativo de días'
    );
    assert.ok(
      indexContent.includes('Mayor criticidad'),
      'La tarjeta debe comunicar el momento de Mayor criticidad'
    );
  });

  // 5. CTAs Orientados al Trabajo del ADN
  test('5. CTAs Orientados a la Acción: Aconseja a tus clientes / Revisa tu zona / Sin acción prioritaria', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    assert.ok(
      indexContent.includes('Aconseja a tus clientes'),
      'Debe incluir el CTA de acción Aconseja a tus clientes para riesgo alto/muy alto'
    );
    assert.ok(
      indexContent.includes('Ver información de mi zona'),
      'Debe incluir el botón Ver información de mi zona'
    );
    assert.ok(
      indexContent.includes('Revisa tu zona'),
      'Debe incluir Revisa tu zona para riesgo moderado'
    );
    assert.ok(
      indexContent.includes('Sin acción prioritaria'),
      'Debe incluir Sin acción prioritaria para riesgo bajo'
    );
  });

  // 6. Sección Técnica Subordinada (Datos del pronóstico)
  test('6. Datos del Pronóstico: Subordinados y renombrados sin saturar al usuario', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    assert.ok(
      indexContent.includes('Ver datos del pronóstico'),
      'El trigger debe llamarse Ver datos del pronóstico'
    );
    assert.ok(
      indexContent.includes('Variables y horizonte'),
      'El subtítulo debe indicar Variables y horizonte'
    );
  });

  // 7. Tipografía Protagonista para Mensaje e Identificación
  test('7. Jerarquía Tipográfica: Mensaje interpretativo y localidad con mayor tamaño', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    // Localidad en tamaño aumentado
    assert.ok(
      indexContent.includes('text-sm sm:text-base font-extrabold'),
      'La localidad debe usar tipografía destacada'
    );
    // Mensaje interpretativo con peso protagonista
    assert.ok(
      indexContent.includes('text-sm sm:text-[14px] font-extrabold'),
      'El mensaje interpretativo debe ser protagonista con tipografía destacada'
    );
  });

  // 8. Duración y Tiempo Previsto del Fenómeno (Precipitación prevista)
  test('8. Duración del Fenómeno: Incorpora variable meteorológica real de duración', () => {
    const riskUtilsContent = fs.readFileSync(RISK_UTILS_PATH, 'utf8');
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    assert.ok(
      riskUtilsContent.includes('formatDuracionFenomenoADN'),
      'Debe incluir la función formatDuracionFenomenoADN'
    );
    assert.ok(
      riskUtilsContent.includes('Precipitación prevista'),
      'Debe incluir la etiqueta Precipitación prevista para lluvias'
    );
    assert.ok(
      indexContent.includes('duracionFenomeno.etiqueta') || indexContent.includes('duracionFenomeno.valor'),
      'La tarjeta debe presentar el tiempo previsto del fenómeno'
    );
  });

  // 9. Recurso Visual Fotográfico Realista
  test('9. Fotografía Contextual Realista: Uso de variant photo en tarjetas de atención', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    assert.ok(
      indexContent.includes('variant="photo"'),
      'La tarjeta debe utilizar variant="photo" para la fotografía contextual andina'
    );
  });

  // 10. Prohibición de Anti-patrones de Contenido
  test('10. Cero Bloques Innecesarios: Sin "Conviene anticiparse" ni "Acumulado estimado" como bloque', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    assert.ok(
      !indexContent.includes('Conviene anticiparse'),
      'No debe existir el bloque "Conviene anticiparse"'
    );
    assert.ok(
      !indexContent.includes('Acumulado estimado'),
      'No debe existir "Acumulado estimado" como bloque protagónico'
    );
  });
});


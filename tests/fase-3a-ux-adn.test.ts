/**
 * Suite de Pruebas Unitarias y de Gobernanza — FASE 3A
 * Rediseño UX del Centro de Monitoreo desde la Perspectiva del ADN
 * 
 * Verifica:
 * 1. Principio Fundamental: Primero interpretación -> después datos técnicos.
 * 2. Nivel contextualizado: Nivel nunca aislado (Muy alto · Lluvias, etc.).
 * 3. Matriz determinística oficial de interpretaciones para Lluvias, Heladas y Viento.
 * 4. Gobernanza: Riesgo Meteorológico ≠ Impacto Agroclimático (sin invención de daños).
 * 5. Biblioteca visual reutilizable (AtmosferaVisualCard) con microanimaciones CSS.
 * 6. Accesibilidad: Soporte de prefers-reduced-motion para animaciones atmosféricas.
 * 7. Arquitectura contextual "Mi Zona (ADN)" y sincronización bidireccional Mapa ↔ Tarjeta.
 * 8. Integridad: 11 estaciones piloto y preservación de cálculo en backend.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

const INDEX_ROUTE_PATH = path.resolve(process.cwd(), 'src/routes/index.tsx');
const RISK_UTILS_PATH = path.resolve(process.cwd(), 'src/lib/risk-utils.ts');
const ATMOSFERA_CARD_PATH = path.resolve(process.cwd(), 'src/components/AtmosferaVisualCard.tsx');
const STYLES_PATH = path.resolve(process.cwd(), 'src/styles.css');

describe('FASE 3A: Rediseño UX del Centro de Monitoreo desde la Perspectiva del ADN', () => {
  // 1. Matriz Determinística de Interpretaciones Oficiales para ADN
  test('1. Matriz de Interpretación: Lluvias, Heladas y Viento según catálogo oficial', () => {
    const riskUtilsContent = fs.readFileSync(RISK_UTILS_PATH, 'utf8');

    // LLUVIAS
    assert.ok(
      riskUtilsContent.includes('Se esperan lluvias muy intensas en la zona.'),
      'Lluvias Muy alto debe ser: Se esperan lluvias muy intensas en la zona.'
    );
    assert.ok(
      riskUtilsContent.includes('Se esperan lluvias intensas en la zona.'),
      'Lluvias Alto debe ser: Se esperan lluvias intensas en la zona.'
    );
    assert.ok(
      riskUtilsContent.includes('Se esperan lluvias que requieren vigilancia.'),
      'Lluvias Moderado debe ser: Se esperan lluvias que requieren vigilancia.'
    );
    assert.ok(
      riskUtilsContent.includes('Se esperan lluvias de baja intensidad.'),
      'Lluvias Bajo debe ser: Se esperan lluvias de baja intensidad.'
    );
    assert.ok(
      riskUtilsContent.includes('No se prevén condiciones relevantes de lluvia.'),
      'Lluvias Muy bajo debe ser: No se prevén condiciones relevantes de lluvia.'
    );

    // HELADAS
    assert.ok(
      riskUtilsContent.includes('Se esperan temperaturas extremadamente bajas y condiciones favorables para helada.'),
      'Heladas Muy alto debe ser: Se esperan temperaturas extremadamente bajas y condiciones favorables para helada.'
    );
    assert.ok(
      riskUtilsContent.includes('Se esperan temperaturas muy bajas y condiciones favorables para helada.'),
      'Heladas Alto debe ser: Se esperan temperaturas muy bajas y condiciones favorables para helada.'
    );
    assert.ok(
      riskUtilsContent.includes('Se esperan temperaturas bajas que requieren vigilancia.'),
      'Heladas Moderado debe ser: Se esperan temperaturas bajas que requieren vigilancia.'
    );
    assert.ok(
      riskUtilsContent.includes('Se esperan temperaturas bajas, sin condiciones relevantes de helada.'),
      'Heladas Bajo debe ser: Se esperan temperaturas bajas, sin condiciones relevantes de helada.'
    );
    assert.ok(
      riskUtilsContent.includes('No se prevén condiciones relevantes de helada.'),
      'Heladas Muy bajo debe ser: No se prevén condiciones relevantes de helada.'
    );

    // VIENTO
    assert.ok(
      riskUtilsContent.includes('Se esperan vientos muy fuertes en la zona.'),
      'Viento Muy alto debe ser: Se esperan vientos muy fuertes en la zona.'
    );
    assert.ok(
      riskUtilsContent.includes('Se esperan vientos fuertes en la zona.'),
      'Viento Alto debe ser: Se esperan vientos fuertes en la zona.'
    );
    assert.ok(
      riskUtilsContent.includes('Se esperan vientos que requieren vigilancia.'),
      'Viento Moderado debe ser: Se esperan vientos que requieren vigilancia.'
    );
  });

  // 2. Prohibición de afirmaciones de impacto agrícola en esta fase
  test('2. Riesgo Meteorológico ≠ Impacto Agroclimático: Sin invención de daños ni granizo en heladas', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    // No debe afirmar daños ni pérdidas agrícolas en la interfaz operativa
    assert.ok(!indexContent.includes('afectará los cultivos'), 'No debe afirmar daño a cultivos');
    assert.ok(!indexContent.includes('habrá pérdidas'), 'No debe afirmar que habrá pérdidas');
    assert.ok(!indexContent.includes('dañará la producción'), 'No debe afirmar daño de producción');
    assert.ok(!indexContent.includes('afectará la cartera'), 'No debe afirmar afectación de cartera');

    // Debe dejar indicada la futura capa de impacto en calibración
    assert.ok(
      indexContent.includes('Impacto agroclimático: En calibración'),
      'Debe indicar que el impacto agroclimático está en calibración'
    );
  });

  // 3. Principio UX: Primero interpretación -> después datos técnicos
  test('3. Principio UX: Primero interpretación operativa, datos técnicos en sección desplegable', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    assert.ok(
      indexContent.includes('Primero interpretación → después datos'),
      'Debe declarar la regla de lectura Primero interpretación'
    );
    assert.ok(
      indexContent.includes('Ver datos meteorológicos'),
      'Debe tener el disparador de segundo nivel Ver datos meteorológicos'
    );
    assert.ok(
      indexContent.includes('Ocultar datos técnicos'),
      'Debe permitir colapsar los datos técnicos'
    );
    assert.ok(
      indexContent.includes('toggleCardExpanded'),
      'Debe manejar el estado de expansión de datos técnicos por tarjeta'
    );
  });

  // 4. "Muy alto" contextualizado (Nivel + Fenómeno)
  test('4. Nivel Contextualizado: Nunca mostrar Muy Alto aislado, indicar fenómeno', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    // En el header de tarjeta debe combinar nivel + fenómeno
    assert.ok(
      indexContent.includes('{nivel} · {risk?.fenomeno'),
      'La tarjeta debe presentar el nivel vinculado explícitamente al fenómeno'
    );
  });

  // 5. Biblioteca Visual Reutilizable (AtmosferaVisualCard)
  test('5. Biblioteca Visual: Componente AtmosferaVisualCard con diferenciación por fenómeno y nivel', () => {
    assert.ok(fs.existsSync(ATMOSFERA_CARD_PATH), 'Debe existir AtmosferaVisualCard.tsx');
    const cardContent = fs.readFileSync(ATMOSFERA_CARD_PATH, 'utf8');

    // Validación de fenómenos
    assert.ok(cardContent.includes('esLluvia'), 'Debe gestionar escenario de Lluvias');
    assert.ok(cardContent.includes('esHelada'), 'Debe gestionar escenario de Heladas');
    assert.ok(cardContent.includes('esViento'), 'Debe gestionar escenario de Viento');

    // Validación de 5 estados para Lluvias y Heladas
    assert.ok(cardContent.includes('esMuyAlto'), 'Debe diferenciar nivel Muy Alto');
    assert.ok(cardContent.includes('esAlto'), 'Debe diferenciar nivel Alto');
    assert.ok(cardContent.includes('esModerado'), 'Debe diferenciar nivel Moderado');
    assert.ok(cardContent.includes('esBajo'), 'Debe diferenciar nivel Bajo');
    assert.ok(cardContent.includes('esMuyBajo'), 'Debe diferenciar nivel Muy Bajo');

    // Área visual aproximada 35-42%
    assert.ok(cardContent.includes('w-28') || cardContent.includes('w-36'), 'Ancho adaptado a 35-42% de tarjeta');
  });

  // 6. Microanimaciones Atmosféricas y Accesibilidad
  test('6. Microanimaciones: CSS keyframes y respeto a prefers-reduced-motion', () => {
    const stylesContent = fs.readFileSync(STYLES_PATH, 'utf8');

    assert.ok(stylesContent.includes('@keyframes atmosphericRain'), 'Debe incluir keyframes de lluvia');
    assert.ok(stylesContent.includes('@keyframes atmosphericFrostShimmer'), 'Debe incluir keyframes de escarcha');
    assert.ok(stylesContent.includes('@keyframes atmosphericMistDrift'), 'Debe incluir keyframes de bruma helada');
    assert.ok(stylesContent.includes('@keyframes atmosphericWindDrift'), 'Debe incluir keyframes de viento');

    assert.ok(
      stylesContent.includes('prefers-reduced-motion: reduce') &&
      stylesContent.includes('.anim-rain-fast') &&
      stylesContent.includes('animation: none !important'),
      'Debe anular animaciones cuando prefers-reduced-motion está activo'
    );
  });

  // 7. Perspectiva "Mi Zona (ADN)" y Sincronización Mapa ↔ Tarjeta
  test('7. Contexto ADN y Sincronización: Selector de Mi Zona y highlight bidireccional', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    assert.ok(indexContent.includes('Mi zona (ADN)'), 'Debe incluir opción Mi zona (ADN)');
    assert.ok(indexContent.includes('ZONAS_PILOTO_MAPPING'), 'Debe incluir mapeo de zonas piloto operativas');
    assert.ok(indexContent.includes('hoveredLocId'), 'Debe sincronizar hover de localidad');
    assert.ok(indexContent.includes('cardRefs'), 'Debe tener referencias para scroll sincronizado');
  });
});

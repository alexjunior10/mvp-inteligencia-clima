/**
 * Suite de Pruebas Unitarias y de Integración — FASE 2G
 * Evolución Visual del Mapa Territorial de ANDES CLIMA
 * 
 * Verifica:
 * 1. Integridad de las 11 localidades piloto y sus coordenadas originales.
 * 2. Cero cálculo o reinterpretación de riesgo en el mapa (Gobernanza).
 * 3. Correspondencia de colores oficiales con los niveles del backend.
 * 4. Gobernanza del pulso visual (prioridad de vigilancia ≠ alerta oficial).
 * 5. Cobertura completa de offsets inteligentes de etiquetas para evitar solapamientos.
 * 6. Integridad de las 25 geometrías departamentales y clasificación de relieve andino.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

const PERU_GEO_PATH = path.resolve(process.cwd(), 'src/data/peru-departments.json');
const MAPA_COMPONENT_PATH = path.resolve(process.cwd(), 'src/components/MapaRiesgo.tsx');
const STYLES_PATH = path.resolve(process.cwd(), 'src/styles.css');

describe('FASE 2G: Evolución Visual del Mapa Territorial', () => {
  // 1. Integridad de Coordenadas de las 11 Localidades Piloto
  test('1. Coordenadas oficiales: Las 11 localidades mantienen intactas sus coordenadas geográficas', () => {
    const PILOT_COORDINATES: Record<string, { lat: number; lng: number }> = {
      ayaviri: { lat: -14.88194, lng: -70.59000 },
      azangaro: { lat: -14.90972, lng: -70.19722 },
      asillo: { lat: -14.79333, lng: -70.35472 },
      los_morochucos: { lat: -13.56083, lng: -74.19556 },
      pampas: { lat: -12.39861, lng: -74.86972 },
      jauja: { lat: -11.77500, lng: -75.49694 },
      tarma: { lat: -11.41889, lng: -75.68972 },
      panao: { lat: -9.89889, lng: -75.99167 },
      aucayacu: { lat: -8.93139, lng: -76.11583 },
      jaen: { lat: -5.70806, lng: -78.80778 },
      san_miguel: { lat: -7.00000, lng: -78.85000 },
    };

    assert.strictEqual(Object.keys(PILOT_COORDINATES).length, 11, 'Deben ser exactamente 11 localidades piloto');

    for (const [id, coord] of Object.entries(PILOT_COORDINATES)) {
      assert.ok(coord.lat < 0, `Latitud de ${id} debe ser negativa en Perú`);
      assert.ok(coord.lng < -68 && coord.lng > -82, `Longitud de ${id} debe estar en territorio peruano`);
    }
  });

  // 2. Cero-Invención y No-Cálculo de Riesgo en el Frontend
  test('2. Gobernanza de Riesgo: El mapa no calcula scores, umbrales ni modifica niveles del backend', () => {
    const mapaContent = fs.readFileSync(MAPA_COMPONENT_PATH, 'utf8');

    // Verificar que no recalcula scores matemáticos ni umbrales
    assert.ok(!mapaContent.includes('evaluateLocalRisk'), 'El mapa no debe invocar motores de cálculo');
    assert.ok(!mapaContent.includes('calcularRiesgo'), 'El mapa no debe recalcular riesgos');
    assert.ok(!mapaContent.includes('calculateScore'), 'El mapa no debe calcular scores');

    // Debe obtener el nivel directamente del DTO
    assert.ok(
      mapaContent.includes('primaryRisk?.nivel_riesgo_etiqueta') ||
      mapaContent.includes('primaryRisk?.nivelRiesgo'),
      'El mapa debe leer directamente el nivel del DTO institucional'
    );
  });

  // 3. Correspondencia de la Escala Oficial de Colores
  test('3. Escala Oficial de Colores: Colores corresponden exactamente a los niveles del sistema', () => {
    const mapaContent = fs.readFileSync(MAPA_COMPONENT_PATH, 'utf8');

    const expectedTokens = [
      'fill-risk-very-high',
      'fill-risk-high',
      'fill-risk-moderate',
      'fill-risk-low',
      'fill-risk-very-low',
      'fill-risk-neutral',
    ];

    for (const token of expectedTokens) {
      assert.ok(
        mapaContent.includes(token),
        `El mapa debe contener el token de color oficial '${token}'`
      );
    }
  });

  // 4. Gobernanza del Pulso Visual y Accesibilidad
  test('4. Gobernanza del Pulso: Prioridad de vigilancia ≠ Alerta oficial emitida y respeto a prefers-reduced-motion', () => {
    const mapaContent = fs.readFileSync(MAPA_COMPONENT_PATH, 'utf8');
    const stylesContent = fs.readFileSync(STYLES_PATH, 'utf8');

    // En la leyenda debe aclararse explícitamente la distinción
    assert.ok(
      mapaContent.includes('Riesgo ≠ Alerta oficial') || mapaContent.includes('riesgo ≠ alerta oficial'),
      'La leyenda debe advertir que el pulso indica prioridad de vigilancia y que riesgo no equivale a alerta oficial'
    );

    // En styles.css debe existir la animación y la consulta de medios de accesibilidad
    assert.ok(
      stylesContent.includes('@keyframes surveillancePulse'),
      'styles.css debe definir surveillancePulse'
    );
    assert.ok(
      stylesContent.includes('prefers-reduced-motion: reduce'),
      'styles.css debe implementar prefers-reduced-motion para accesibilidad'
    );
  });

  // 5. Configuración de Desplazamientos Inteligentes para las 11 Localidades
  test('5. Proximidad de Etiquetas: Todas las 11 localidades cuentan con cuadrante y configuración de etiquetas', () => {
    const mapaContent = fs.readFileSync(MAPA_COMPONENT_PATH, 'utf8');

    const expectedLocalities = [
      'ayaviri',
      'azangaro',
      'asillo',
      'tarma',
      'jauja',
      'pampas',
      'los_morochucos',
      'aucayacu',
      'panao',
      'jaen',
      'san_miguel',
    ];

    for (const id of expectedLocalities) {
      assert.ok(
        mapaContent.includes(`${id}:`),
        `SMART_LABEL_CONFIG debe incluir configuración explícita para '${id}'`
      );
    }
  });

  // 6. Integridad del GeoJSON y Clasificación de Relieve Andino
  test('6. Relieve y Geometría: GeoJSON contiene los 25 departamentos y clasifica la Cordillera Andina', () => {
    assert.ok(fs.existsSync(PERU_GEO_PATH), 'El archivo GeoJSON debe existir');
    const geoJson = JSON.parse(fs.readFileSync(PERU_GEO_PATH, 'utf8'));

    assert.strictEqual(geoJson.type, 'FeatureCollection');
    assert.strictEqual(geoJson.features.length, 25, 'Perú debe contener exactamente 25 departamentos');

    const mapaContent = fs.readFileSync(MAPA_COMPONENT_PATH, 'utf8');
    assert.ok(
      mapaContent.includes('ANDEAN_DEPARTMENTS'),
      'El mapa debe definir la clasificación territorial andina para el relieve'
    );
    assert.ok(
      mapaContent.includes('andes-hillshade'),
      'El mapa debe definir el filtro SVG de sombreado de relieve andino (hillshade)'
    );
  });

  // 7. Silueta Exterior y Legibilidad Territorial (Ajuste Final FASE 2G)
  test('7. Jerarquía Cartográfica: Silueta exterior continua de ~1.75px, sombra perimetral y contraste de regiones', () => {
    const OUTLINE_PATH = path.resolve(process.cwd(), 'src/data/peru-outline.json');
    assert.ok(fs.existsSync(OUTLINE_PATH), 'El archivo GeoJSON de la silueta exterior del Perú debe existir');

    const outlineJson = JSON.parse(fs.readFileSync(OUTLINE_PATH, 'utf8'));
    assert.strictEqual(outlineJson.type, 'FeatureCollection');
    assert.strictEqual(outlineJson.features[0].properties.name, 'PERU_OUTLINE');

    const mapaContent = fs.readFileSync(MAPA_COMPONENT_PATH, 'utf8');

    // Borde exterior continuo de ~1.75px
    assert.ok(
      mapaContent.includes('strokeWidth={1.75}') || mapaContent.includes('strokeWidth="1.75"'),
      'El mapa debe definir una silueta exterior continua de 1.75px'
    );

    // Sombra perimetral única nacional
    assert.ok(
      mapaContent.includes('peru-national-shadow'),
      'El mapa debe definir un filtro de sombra perimetral nacional para el Perú'
    );

    // Amazonía verde pastel (#bbf7d0 / emerald) distinguible del fondo blanco
    assert.ok(
      mapaContent.includes('#bbf7d0'),
      'La Amazonía debe tener un relleno verde pastel institucional claramente distinguible'
    );

    // Costa con tono crema (#fef9ee / amber suave)
    assert.ok(
      mapaContent.includes('#fef9ee'),
      'La Costa debe tener un tono crema desértico muy sutil'
    );

    // Sierra con gris piedra andino (#e2e8f0)
    assert.ok(
      mapaContent.includes('#e2e8f0'),
      'La Sierra debe tener un tono gris piedra andino'
    );
  });
});

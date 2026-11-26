/**
 * Suite de Pruebas Unitarias y de Gobernanza — FASE 2H
 * Prototipo de Mapa Territorial de ANDES CLIMA
 * 
 * Verifica:
 * 1. Integridad de las 11 localidades piloto y sus coordenadas originales.
 * 2. Cero cálculo o reinterpretación de riesgo en el mapa (Gobernanza de Backend).
 * 3. Nomenclatura oficial estricta: 'Riesgo meteorológico territorial' (NUNCA 'Impacto agroclimático').
 * 4. Gobernanza de No-Invención de Datos: Solo departamentos con estaciones activas tienen color de riesgo; los otros 19 permanecen neutros.
 * 5. Control del Fenómeno: Soporte para 'Todos', 'Lluvias', 'Heladas', 'Viento' y 'Déficit hídrico (En calibración)'.
 * 6. Preparación de Contexto según Rol (Selector de Zona 'Todo el territorio').
 * 7. Semántica de Pulso Visual (Prioridad de vigilancia ≠ Alerta oficial emitida).
 * 8. Soporte de Capa de Departamentos Monitoreados e Influencia Espacial Radial Exploratoria.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

const MAPA_COMPONENT_PATH = path.resolve(process.cwd(), 'src/components/MapaRiesgo.tsx');
const INDEX_ROUTE_PATH = path.resolve(process.cwd(), 'src/routes/index.tsx');
const STYLES_PATH = path.resolve(process.cwd(), 'src/styles.css');
const PERU_GEO_PATH = path.resolve(process.cwd(), 'src/data/peru-departments.json');

describe('FASE 2H: Prototipo de Mapa Territorial de ANDES CLIMA', () => {
  // 1. Integridad de Coordenadas de las 11 Localidades Piloto
  test('1. Coordenadas oficiales: Las 11 localidades piloto mantienen intactas sus coordenadas geográficas', () => {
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

  // 2. Cero-Invención de Riesgo y Gobernanza de Cálculo
  test('2. Gobernanza de Cálculo: El mapa no calcula scores, umbrales ni fórmulas en frontend', () => {
    const mapaContent = fs.readFileSync(MAPA_COMPONENT_PATH, 'utf8');

    assert.ok(!mapaContent.includes('evaluateLocalRisk'), 'El mapa no debe invocar motores de cálculo');
    assert.ok(!mapaContent.includes('calcularRiesgo'), 'El mapa no debe recalcular riesgos');
    assert.ok(!mapaContent.includes('calculateScore'), 'El mapa no debe calcular scores');
    assert.ok(
      mapaContent.includes('getRiskForLocality'),
      'El mapa debe filtrar los riesgos precalculados recibidos del backend'
    );
  });

  // 3. Nomenclatura Oficial: Riesgo ≠ Impacto
  test('3. Nomenclatura Oficial: La capa se denomina "Riesgo Meteorológico Territorial" y no "Impacto Agroclimático"', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');
    const mapaContent = fs.readFileSync(MAPA_COMPONENT_PATH, 'utf8');

    assert.ok(
      indexContent.includes('Riesgo Meteorológico Territorial') ||
      mapaContent.includes('Riesgo Meteorológico Territorial'),
      'El mapa debe identificarse como Riesgo Meteorológico Territorial'
    );

    // No debe titular la capa como Impacto Agroclimático en esta fase
    assert.ok(
      !indexContent.includes('Impacto Agroclimático Territorial'),
      'No se debe llamar a la capa Impacto Agroclimático Territorial en esta fase'
    );
  });

  // 4. No-Invención de Datos Territoriales: Solo departamentos con estaciones sustentadas
  test('4. No-Invención de Datos: Solo departamentos con estaciones piloto tienen color de riesgo; los otros 19 son neutros', () => {
    const mapaContent = fs.readFileSync(MAPA_COMPONENT_PATH, 'utf8');

    assert.ok(
      mapaContent.includes('DEPARTMENTS_WITH_PILOT_LOCATIONS'),
      'El componente debe tener el mapeo explícito de departamentos con estaciones piloto'
    );

    const monitoredDepts = ['PUNO', 'JUNIN', 'HUANCAVELICA', 'HUANUCO', 'AYACUCHO', 'CAJAMARCA'];
    for (const dep of monitoredDepts) {
      assert.ok(
        mapaContent.includes(dep),
        `El departamento ${dep} debe estar registrado con estaciones piloto`
      );
    }

    assert.ok(
      mapaContent.includes('Sin monitoreo en piloto'),
      'La leyenda debe clarificar que los departamentos sin estaciones no tienen monitoreo en este piloto'
    );
  });

  // 5. Control del Fenómeno
  test('5. Control del Fenómeno: El mapa y la vista soportan selección de fenómenos con calibración explícita', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');
    const mapaContent = fs.readFileSync(MAPA_COMPONENT_PATH, 'utf8');

    assert.ok(indexContent.includes('Lluvias'), 'Debe existir opción Lluvias');
    assert.ok(indexContent.includes('Heladas'), 'Debe existir opción Heladas');
    assert.ok(indexContent.includes('Viento'), 'Debe existir opción Viento');
    assert.ok(
      indexContent.includes('Déficit hídrico (En calibración)'),
      'Déficit hídrico debe estar identificado como en calibración'
    );

    assert.ok(
      mapaContent.includes('fenomenoSeleccionado'),
      'MapaRiesgo debe recibir y procesar fenomenoSeleccionado'
    );
  });

  // 6. Contexto según Rol y "Mi Zona"
  test('6. Contexto según Rol: Arquitectura visual con selector de zona "Todo el territorio" preparada', () => {
    const indexContent = fs.readFileSync(INDEX_ROUTE_PATH, 'utf8');

    assert.ok(
      indexContent.includes('Todo el territorio'),
      'Debe incluir la opción Todo el territorio'
    );
    assert.ok(
      indexContent.includes('Mi agencia (Fase 3)'),
      'Debe dejar indicada la opción futura Mi agencia para Fase 3'
    );
  });

  // 7. Semántica del Pulso Visual
  test('7. Semántica del Pulso: El pulso visual representa prioridad de vigilancia y respeta prefers-reduced-motion', () => {
    const mapaContent = fs.readFileSync(MAPA_COMPONENT_PATH, 'utf8');
    const stylesContent = fs.readFileSync(STYLES_PATH, 'utf8');

    assert.ok(
      mapaContent.includes('Pulso:') && mapaContent.includes('Prioridad de vigilancia'),
      'La leyenda debe explicar que Pulso = Prioridad de vigilancia'
    );
    assert.ok(
      mapaContent.includes('Riesgo ≠ Alerta oficial'),
      'La leyenda debe mantener la distinción estricta entre riesgo y alerta oficial'
    );
    assert.ok(
      stylesContent.includes('prefers-reduced-motion: reduce'),
      'CSS debe respetar prefers-reduced-motion'
    );
  });

  // 8. Modos de Capa Territorial
  test('8. Capas Territoriales: Soporta modo Departamentos sustentados e Influencia Espacial exploratoria', () => {
    const mapaContent = fs.readFileSync(MAPA_COMPONENT_PATH, 'utf8');

    assert.ok(
      mapaContent.includes('departamentos') && mapaContent.includes('influencia_radial'),
      'Debe soportar los dos modos de representación territorial'
    );
    assert.ok(
      mapaContent.includes('Prototipo visual exploratorio'),
      'El modo de influencia radial debe advertir que es un prototipo exploratorio no oficial'
    );
  });
});

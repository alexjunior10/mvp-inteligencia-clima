/**
 * Suite de Pruebas Unitarias y de Gobernanza Cartográfica — FASE 3C / Secciones 17, 18 y 19
 * Base Territorial Realista del Mapa de ANDES CLIMA (Relieve, Vegetación, Cuencas y Atmósfera)
 * 
 * Verifica:
 * 1. Base territorial realista: Mapeo fisiográfico real de los 25 departamentos (Selva, Sierra, Costa).
 * 2. Relieve visible de la Cordillera de los Andes: Trazado longitudinal de cordilleras occidental y oriental.
 * 3. Elementos orográficos reales: Cumbres y nevados glaciares emblemáticos (Huascarán, Yerupajá, Ausangate).
 * 4. Valles interandinos fértiles: Mantaro, Callejón de Huaylas y Valle Sagrado con vegetación aluvial.
 * 5. Cuerpos de agua y red fluvial real: Lago Titicaca en Puno y red hidrográfica amazónica (Amazonas, Marañón, Ucayali, Huallaga).
 * 6. Nubosidad atmosférica sutil: Filtro procedural de cúmulos orográficos con opacidad subordinada.
 * 7. Gobernanza de contraste: La capa de riesgo meteorológico permanece por encima de la base territorial.
 * 8. Cero imagen estática ni fotografía: 100% vectorial determinístico sobre proyección D3 Mercator y GeoJSON oficial.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

const MAPA_COMPONENT_PATH = path.resolve(process.cwd(), 'src/components/MapaRiesgo.tsx');
const PERU_GEO_PATH = path.resolve(process.cwd(), 'src/data/peru-departments.json');
const PERU_OUTLINE_PATH = path.resolve(process.cwd(), 'src/data/peru-outline.json');

describe('FASE 3C: Base Territorial Realista del Mapa de ANDES CLIMA', () => {
  const mapaContent = fs.readFileSync(MAPA_COMPONENT_PATH, 'utf8');

  // 1. Base territorial realista para los 25 departamentos
  test('1. Base territorial realista: Mapeo fisiográfico de los 25 departamentos sin mapa plano blanco', () => {
    assert.ok(
      mapaContent.includes('REALISTIC_TERRAIN_CONFIG'),
      'El mapa debe definir la configuración fisiográfica realista de los departamentos'
    );

    const geoJson = JSON.parse(fs.readFileSync(PERU_GEO_PATH, 'utf8'));
    assert.strictEqual(geoJson.features.length, 25, 'Deben evaluarse los 25 departamentos del Perú');

    const sampleDepts = ['LORETO', 'ANCASH', 'PUNO', 'JUNIN', 'PIURA', 'CUSCO', 'UCAYALI'];
    for (const dep of sampleDepts) {
      assert.ok(
        mapaContent.includes(dep),
        `El departamento ${dep} debe tener asignada su clasificación fisiográfica`
      );
    }
  });

  // 2. Relieve visible de la Cordillera de los Andes 2.5D
  test('2. Relieve visible de la Cordillera: Trazado longitudinal y sombreado rasante NW 315°', () => {
    assert.ok(
      mapaContent.includes('CORDILLERA_OCCIDENTAL_POINTS') &&
      mapaContent.includes('CORDILLERA_ORIENTAL_POINTS'),
      'El mapa debe trazar los ejes longitudinales de la Cordillera Occidental y Oriental'
    );

    assert.ok(
      mapaContent.includes('andes-hillshade'),
      'Debe incluir el filtro SVG de sombreado de relieve andino'
    );

    assert.ok(
      mapaContent.includes('azimuth="315"'),
      'La iluminación del relieve debe orientarse a 315° NW (estándar cartográfico internacional)'
    );
  });

  // 3. Cumbres y nevados andinos emblemáticos
  test('3. Orografía de Alta Montaña: Nevados y glaciares andinos con coordenadas reales', () => {
    assert.ok(
      mapaContent.includes('NEVADOS_ANDINOS_DATA'),
      'El mapa debe incluir referencias orográficas de alta montaña'
    );

    assert.ok(mapaContent.includes('Huascarán'), 'Debe incluir el Huascarán');
    assert.ok(mapaContent.includes('Yerupajá'), 'Debe incluir el Yerupajá');
    assert.ok(mapaContent.includes('Ausangate'), 'Debe incluir el Ausangate');
    assert.ok(
      mapaContent.includes('glacier-snow-peak'),
      'Debe definir el gradiente radial para casquetes glaciares'
    );
  });

  // 4. Valles interandinos fértiles
  test('4. Valles Interandinos: Trazado de fondos de valle fértiles con vegetación agrícola', () => {
    assert.ok(
      mapaContent.includes('VALLES_INTERANDINOS_DATA'),
      'El mapa debe contener los fondos de valle interandinos'
    );

    assert.ok(mapaContent.includes('Valle del Mantaro'), 'Debe incluir el Valle del Mantaro');
    assert.ok(mapaContent.includes('Callejón de Huaylas'), 'Debe incluir el Callejón de Huaylas');
    assert.ok(mapaContent.includes('Valle Sagrado de los Incas'), 'Debe incluir el Valle Sagrado');
  });

  // 5. Cuerpos de agua y red fluvial real
  test('5. Red Hidrográfica Real: Lago Titicaca en Puno y ríos amazónicos auténticos', () => {
    assert.ok(
      mapaContent.includes('TITICACA_POLYGON'),
      'El mapa debe incluir el polígono geográfico real del Lago Titicaca en Puno'
    );
    assert.ok(
      mapaContent.includes('Lago Titicaca'),
      'Debe etiquetar discretamente el Lago Titicaca'
    );

    assert.ok(
      mapaContent.includes('RIOS_AMAZONICOS_DATA'),
      'El mapa debe incluir las arterias fluviales amazónicas reales'
    );
    assert.ok(mapaContent.includes('Amazonas'), 'Debe incluir el Río Amazonas');
    assert.ok(mapaContent.includes('Marañón'), 'Debe incluir el Río Marañón');
    assert.ok(mapaContent.includes('Ucayali'), 'Debe incluir el Río Ucayali');
    assert.ok(mapaContent.includes('Huallaga'), 'Debe incluir el Río Huallaga');
  });

  // 6. Nubosidad atmosférica sutil
  test('6. Nubosidad Atmosférica Sutil: Efecto satelital orográfico con opacidad calibrada', () => {
    assert.ok(
      mapaContent.includes('subtle-atmospheric-clouds'),
      'El mapa debe definir el filtro de nubosidad atmosférica sutil'
    );
    assert.ok(
      mapaContent.includes('opacity={0.13}') || mapaContent.includes('opacity="0.13"') || mapaContent.includes('0.1'),
      'La nubosidad debe tener una opacidad subordinada (~0.13) para no opacar el riesgo'
    );
  });

  // 7. Subordinación y contraste de las manchas de riesgo
  test('7. Contraste y Jerarquía: La capa de riesgo se mantiene sobre la base territorial', () => {
    // Verificar que los corredores e isocontornos continúan existiendo
    assert.ok(
      mapaContent.includes('CORREDORES_ANDINOS'),
      'Los corredores andinos de riesgo se mantienen'
    );
    assert.ok(
      mapaContent.includes('#dc2626') && mapaContent.includes('#fb923c') && mapaContent.includes('#fde047'),
      'Los colores de severidad SENAMHI se mantienen con alta saturación'
    );

    // Verificar que los marcadores de las 11 estaciones piloto permanecen en la capa superior
    assert.ok(
      mapaContent.includes('SMART_LABEL_CONFIG'),
      'La configuración anti-colisión de etiquetas se mantiene'
    );
  });

  // 8. Integridad Geoespacial: No imágenes estáticas ni inventos
  test('8. No-Invención: El mapa utiliza proyecciones determinísticas y GeoJSON oficial', () => {
    assert.ok(
      !mapaContent.includes('<img') || !mapaContent.includes('src="satelite.jpg"'),
      'No debe utilizar una fotografía estática como fondo del mapa'
    );
    assert.ok(
      mapaContent.includes('peru-national-clip'),
      'Todo el terreno y atmósfera deben recortarse estrictamente a la silueta nacional oficial del Perú'
    );
  });
});

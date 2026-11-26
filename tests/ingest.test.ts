import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import * as path from 'node:path';
import { parseLocalidades, parseReglasYUmbrales, parseRangeString } from '../scripts/ingest_data_maestra';

const FILE_PILOTO = path.resolve(process.cwd(), 'Data Maestra', 'Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx');

describe('FASE 1: Ingestión de Data Maestra y Consistencia de Reglas', () => {
  test('Debe extraer exactamente las 11 localidades piloto oficiales', () => {
    const localidades = parseLocalidades(FILE_PILOTO);
    assert.strictEqual(localidades.length, 11, 'Deben existir exactamente 11 localidades piloto');

    const expectedSlugs = [
      'ayaviri',
      'azangaro',
      'asillo',
      'los_morochucos',
      'pampas',
      'jauja',
      'tarma',
      'panao',
      'aucayacu',
      'jaen',
      'san_miguel',
    ];

    const actualSlugs = localidades.map((l) => l.id);
    for (const slug of expectedSlugs) {
      assert.ok(actualSlugs.includes(slug), `La localidad '${slug}' debe estar presente`);
    }
  });

  test('Principio de No-Invención: altitud_msnm debe ser estrictamente NULL con estado "Pendiente de validación"', () => {
    const localidades = parseLocalidades(FILE_PILOTO);
    for (const loc of localidades) {
      assert.strictEqual(loc.altitud_msnm, null, `Localidad ${loc.nombre} no debe inventar altitud`);
      assert.strictEqual(loc.altitud_estado, 'Pendiente de validación', 'Estado de altitud debe ser "Pendiente de validación"');
      assert.ok(loc.latitud !== 0, `Latitud de ${loc.nombre} debe ser válida`);
      assert.ok(loc.longitud !== 0, `Longitud de ${loc.nombre} debe ser válida`);
    }
  });

  test('Trazabilidad Celda a Celda: debe registrar archivo, hoja y fila de origen', () => {
    const localidades = parseLocalidades(FILE_PILOTO);
    for (const loc of localidades) {
      assert.ok(loc.archivo_origen.includes('Matriz_Inteligencia_Climatica_Piloto_v2'), 'Archivo origen debe ser el oficial');
      assert.strictEqual(loc.hoja_origen, '01_Territorio_Piloto', 'Hoja origen debe ser 01_Territorio_Piloto');
      assert.ok(loc.fila_origen >= 2 && loc.fila_origen <= 12, 'Fila origen debe estar en rango 2-12');
    }
  });

  test('Gobernanza de Calibración: Reglas deben nacer en estado "Pendiente de calibracion"', () => {
    const { reglas, variables, umbrales } = parseReglasYUmbrales(FILE_PILOTO);
    assert.strictEqual(reglas.length, 2, 'Deben existir 2 reglas candidatas');

    for (const regla of reglas) {
      assert.strictEqual(regla.estado_calibracion, 'Pendiente de calibracion', `Regla ${regla.codigo_regla} no puede ser Oficial aún`);
      assert.strictEqual(regla.version, 1, 'Versión debe ser 1');
    }

    // Ponderación de Heladas: 70/15/15
    const varsHeladas = variables.filter((v) => v.regla_codigo === 'HELADAS_CANDIDATA_V1');
    assert.strictEqual(varsHeladas.length, 3, 'Heladas debe tener 3 variables');
    const pesoHeladasTotal = varsHeladas.reduce((acc, v) => acc + v.peso, 0);
    assert.ok(Math.abs(pesoHeladasTotal - 1.0) < 0.001, 'Suma de pesos de heladas debe ser 1.0 (70/15/15)');

    // Ponderación de Lluvias: 60/20/20
    const varsLluvias = variables.filter((v) => v.regla_codigo === 'LLUVIAS_CANDIDATA_V1');
    assert.strictEqual(varsLluvias.length, 3, 'Lluvias debe tener 3 variables');
    const pesoLluviasTotal = varsLluvias.reduce((acc, v) => acc + v.peso, 0);
    assert.ok(Math.abs(pesoLluviasTotal - 1.0) < 0.001, 'Suma de pesos de lluvias debe ser 1.0 (60/20/20)');

    // Umbrales válidos
    assert.strictEqual(
      umbrales.length,
      225,
      'Deben existir exactamente 225 umbrales calibrados (105 de Heladas y 120 de Lluvias)'
    );
    const umbHeladas = umbrales.filter((u) => u.regla_codigo === 'HELADAS_CANDIDATA_V1');
    assert.strictEqual(umbHeladas.length, 105, 'Heladas debe tener 105 umbrales (35 Tmin + 35 Nubes + 35 Viento)');
    const umbLluvias = umbrales.filter((u) => u.regla_codigo === 'LLUVIAS_CANDIDATA_V1');
    assert.strictEqual(umbLluvias.length, 120, 'Lluvias debe tener 120 umbrales (40 Precipitación + 40 Horas + 40 Probabilidad)');

    for (const u of umbrales) {
      assert.ok(u.puntaje >= 1 && u.puntaje <= 5, 'Puntaje de umbral debe estar entre 1 y 5');
      assert.ok(['<', '<=', '>', '>=', 'BETWEEN'].includes(u.operador), 'Operador debe ser válido');
      assert.ok(u.fila_origen > 0, 'Fila origen de umbral debe ser > 0');
    }
  });

  test('Parser de rangos numéricos: debe resolver operadores y cotas correctamente', () => {
    const r1 = parseRangeString('>1.8°C');
    assert.strictEqual(r1.operador, '>');
    assert.strictEqual(r1.valor_min, 1.8);

    const r2 = parseRangeString('0.4-1.8°C');
    assert.strictEqual(r2.operador, 'BETWEEN');
    assert.strictEqual(r2.valor_min, 0.4);
    assert.strictEqual(r2.valor_max, 1.8);

    const r3 = parseRangeString('<=-2.7°C');
    assert.strictEqual(r3.operador, '<=');
    assert.strictEqual(r3.valor_max, -2.7);

    const r4 = parseRangeString('>8.7');
    assert.strictEqual(r4.operador, '>');
    assert.strictEqual(r4.valor_min, 8.7);
  });
});

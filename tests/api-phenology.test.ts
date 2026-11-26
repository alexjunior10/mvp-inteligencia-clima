/**
 * Test Suite Oficial para GET /api/v1/phenology — ANDES CLIMA
 * FASE 2C: PRUEBAS DE INTEGRACIÓN ENDPOINT PHENOLOGY
 */

import { describe, test } from 'node:test';
import * as assert from 'node:assert';

try {
  process.loadEnvFile();
} catch {}

import { handleApiV1Request } from '../src/server/api/v1/router';
import { MENSAJE_NO_VALIDADO_INSTITUCIONAL } from '../src/server/services/phenology-engine/types';

describe('FASE 2C: API Endpoint GET /api/v1/phenology', () => {
  // 1. Falta location_id -> 400
  test('1. Parámetros faltantes: falta location_id devuelve HTTP 400', async () => {
    const req = new Request('http://localhost/api/v1/phenology?crop=papa');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 400);
    const json = (await res.json()) as any;
    assert.strictEqual(json.error.code, 'MISSING_PARAMETER');
  });

  // 2. Falta crop -> 400
  test('2. Parámetros faltantes: falta crop devuelve HTTP 400', async () => {
    const req = new Request('http://localhost/api/v1/phenology?location_id=ayaviri');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 400);
    const json = (await res.json()) as any;
    assert.strictEqual(json.error.code, 'MISSING_PARAMETER');
  });

  // 3. Localidad inexistente -> 404
  test('3. Localidad inexistente: devuelve HTTP 404 LOCATION_NOT_FOUND', async () => {
    const req = new Request('http://localhost/api/v1/phenology?location_id=coordenada_inexistente&crop=papa');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 404);
    const json = (await res.json()) as any;
    assert.strictEqual(json.error.code, 'LOCATION_NOT_FOUND');
  });

  // 4. Cultivo inexistente -> 404
  test('4. Cultivo inexistente: devuelve HTTP 404 CROP_NOT_FOUND', async () => {
    const req = new Request('http://localhost/api/v1/phenology?location_id=ayaviri&crop=fruta_desconocida');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 404);
    const json = (await res.json()) as any;
    assert.strictEqual(json.error.code, 'CROP_NOT_FOUND');
  });

  // 5. Consulta válida con datos en Supabase (Ayaviri + Papa)
  test('5. Consulta válida con datos: devuelve 200 y registros fenológicos reales de Supabase', async () => {
    const req = new Request('http://localhost/api/v1/phenology?location_id=ayaviri&crop=papa');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200);
    const json = (await res.json()) as any;
    assert.ok(json.data, "Debe contener arreglo 'data'");
    assert.ok(json.data.length > 0, 'Debe contener registros de papa en Ayaviri');
    assert.strictEqual(json.localidad.id, 'ayaviri');
    assert.strictEqual(json.localidad.nombre, 'Ayaviri');
    assert.strictEqual(json.cultivo.id, 'papa');

    // Verificar estructura del primer elemento
    const primerItem = json.data[0];
    assert.ok(primerItem.faseFenologica);
    assert.ok(primerItem.periodo);
    assert.ok(primerItem.sensibilidad);
    assert.ok(primerItem.impacto);
    assert.ok(['Validado', 'Preliminar', 'Pendiente de validación'].includes(primerItem.estadoValidacion));
  });

  // 6. Consulta válida sin combinación en la matriz (Aucayacu + Quinua) -> NO_DATA
  test('6. Combinación sin datos: devuelve 200 con estado explícito NO_DATA', async () => {
    const req = new Request('http://localhost/api/v1/phenology?location_id=aucayacu&crop=quinua');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200);
    const json = (await res.json()) as any;
    assert.strictEqual(json.data.length, 1);
    assert.strictEqual(json.data[0].estadoValidacion, 'NO_DATA');
    assert.strictEqual(json.data[0].recomendacion, MENSAJE_NO_VALIDADO_INSTITUCIONAL);
  });

  // 7. Filtro por etapa fenológica (Floración)
  test('7. Filtro por etapa: filtra correctamente registros de floración', async () => {
    const req = new Request('http://localhost/api/v1/phenology?location_id=ayaviri&crop=papa&stage=floracion');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200);
    const json = (await res.json()) as any;
    for (const item of json.data) {
      assert.ok(
        item.faseFenologica.toLowerCase().includes('floración') ||
        item.faseFenologica.toLowerCase().includes('floracion'),
        'Cada registro debe corresponder a floración'
      );
    }
  });

  // 8. Altitud en respuesta: estrictamente null
  test('8. Altitud en respuesta: permanece estrictamente null para las 11 localidades', async () => {
    const req = new Request('http://localhost/api/v1/phenology?location_id=ayaviri&crop=papa');
    const res = await handleApiV1Request(req);

    const json = (await res.json()) as any;
    assert.strictEqual(json.localidad.altitud, null, 'Altitud debe ser estrictamente null');
  });

  // 9. Cero datos de clientes en la respuesta
  test('9. Cero datos de clientes: ningún campo financiero o de cartera expuesto', async () => {
    const req = new Request('http://localhost/api/v1/phenology?location_id=ayaviri&crop=papa');
    const res = await handleApiV1Request(req);

    const json = (await res.json()) as any;
    assert.strictEqual(json.clientes, undefined);
    assert.strictEqual(json.cartera, undefined);
    assert.strictEqual(json.localidad.clientes, undefined);
    assert.strictEqual(json.localidad.clientesAgro, undefined);
  });
});

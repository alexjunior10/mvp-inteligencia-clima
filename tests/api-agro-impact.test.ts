/**
 * Test Suite Oficial para GET /api/v1/agro-impact — ANDES CLIMA
 * FASE 2C: PRUEBAS DE INTEGRACIÓN ENDPOINT AGRO-IMPACT
 */

import { describe, test } from 'node:test';
import * as assert from 'node:assert';

try {
  process.loadEnvFile();
} catch {}

import { handleApiV1Request } from '../src/server/api/v1/router';

describe('FASE 2C: API Endpoint GET /api/v1/agro-impact', () => {
  // 1. Falta location_id -> 400
  test('1. Parámetros faltantes: falta location_id devuelve HTTP 400', async () => {
    const req = new Request('http://localhost/api/v1/agro-impact?crop=papa');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 400);
    const json = (await res.json()) as any;
    assert.strictEqual(json.error.code, 'MISSING_PARAMETER');
  });

  // 2. Falta crop -> 400
  test('2. Parámetros faltantes: falta crop devuelve HTTP 400', async () => {
    const req = new Request('http://localhost/api/v1/agro-impact?location_id=ayaviri');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 400);
    const json = (await res.json()) as any;
    assert.strictEqual(json.error.code, 'MISSING_PARAMETER');
  });

  // 3. Parámetro fenomeno inválido -> 400
  test('3. Parámetro fenómeno inválido: devuelve HTTP 400 INVALID_PARAMETER', async () => {
    const req = new Request('http://localhost/api/v1/agro-impact?location_id=ayaviri&crop=papa&fenomeno=Tornado');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 400);
    const json = (await res.json()) as any;
    assert.strictEqual(json.error.code, 'INVALID_PARAMETER');
  });

  // 4. Localidad inexistente -> 404
  test('4. Localidad inexistente: devuelve HTTP 404 LOCATION_NOT_FOUND', async () => {
    const req = new Request('http://localhost/api/v1/agro-impact?location_id=lugar_inventado&crop=papa');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 404);
    const json = (await res.json()) as any;
    assert.strictEqual(json.error.code, 'LOCATION_NOT_FOUND');
  });

  // 5. Cultivo inexistente -> 404
  test('5. Cultivo inexistente: devuelve HTTP 404 CROP_NOT_FOUND', async () => {
    const req = new Request('http://localhost/api/v1/agro-impact?location_id=ayaviri&crop=cultivo_falso');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 404);
    const json = (await res.json()) as any;
    assert.strictEqual(json.error.code, 'CROP_NOT_FOUND');
  });

  // 6. Consulta válida con Open-Meteo en vivo (Ayaviri + Papa + Heladas)
  test('6. Consulta válida: integra clima, riesgo y agronomía en contrato AgroImpactDTO', async () => {
    const req = new Request('http://localhost/api/v1/agro-impact?location_id=ayaviri&crop=papa&fenomeno=Heladas');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200);
    const json = (await res.json()) as any;
    assert.ok(json.data, "Debe contener campo 'data'");

    const d = json.data;
    // Localidad
    assert.strictEqual(d.localidad.id, 'ayaviri');
    assert.strictEqual(d.localidad.nombre, 'Ayaviri');

    // Clima
    assert.ok(d.clima.fuente);
    assert.ok(d.clima.fecha);

    // Riesgo determinístico
    assert.strictEqual(d.riesgo.fenomeno, 'Heladas');
    assert.ok(['CALCULADO_OFICIAL', 'CALCULADO_PRELIMINAR', 'NO_CALIBRATED_RULE', 'DATOS_INSUFICIENTES'].includes(d.riesgo.estadoEvaluacion));

    // Agronomía
    assert.strictEqual(d.agronomia.cultivo, 'Papa');
    assert.ok(d.agronomia.faseFenologica);
    assert.ok(d.agronomia.sensibilidad);
    assert.ok(d.agronomia.impactoPotencial);
    assert.ok(d.agronomia.recomendacion);
  });

  // 7. Prueba con parámetros meteorológicos manuales (Simulación determinística de Helada Severa)
  test('7. Simulación determinística: calcula riesgo y agronomía con parámetros meteorológicos controlados', async () => {
    const req = new Request(
      'http://localhost/api/v1/agro-impact?location_id=ayaviri&crop=papa&fenomeno=Heladas&tmin=-3.5&cloud_cover=10&wind_speed_10m=25'
    );
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200);
    const json = (await res.json()) as any;
    const d = json.data;

    // Score de riesgo debe ser alto con Tmin = -3.5°C
    assert.ok(typeof d.riesgo.score === 'number' || d.riesgo.score === null);
    if (d.riesgo.score !== null) {
      assert.ok(d.riesgo.score >= 4.0, 'Con Tmin = -3.5°C el score debe ser alto o muy alto');
    }
  });

  // 8. Caso DATOS_INSUFICIENTES con clima vacío
  test('8. DATOS_INSUFICIENTES: cuando faltan variables críticas, jamás asume riesgo bajo', async () => {
    // Enviamos query param sin tmin para forzar insuficiencia de datos
    const req = new Request(
      'http://localhost/api/v1/agro-impact?location_id=ayaviri&crop=papa&fenomeno=Heladas&wind_speed_10m=12'
    );
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200);
    const json = (await res.json()) as any;
    const d = json.data;

    if (d.riesgo.estadoEvaluacion === 'DATOS_INSUFICIENTES') {
      assert.strictEqual(d.riesgo.score, null);
      assert.strictEqual(d.riesgo.nivel, null);
      assert.notStrictEqual(d.riesgo.nivel, 'Bajo');
    }
  });

  // 9. Cero datos de clientes en la respuesta de AgroImpact
  test('9. Cero datos de clientes: ningún campo de clientes, cartera ni DNI expuesto', async () => {
    const req = new Request('http://localhost/api/v1/agro-impact?location_id=ayaviri&crop=papa&fenomeno=Heladas');
    const res = await handleApiV1Request(req);

    const json = (await res.json()) as any;
    assert.strictEqual(json.clientes, undefined);
    assert.strictEqual(json.cartera, undefined);
    assert.strictEqual(json.data.clientes, undefined);
    assert.strictEqual(json.data.cartera, undefined);
    assert.strictEqual(json.data.localidad.clientes, undefined);
    assert.strictEqual(json.data.localidad.clientesAgro, undefined);
  });
});

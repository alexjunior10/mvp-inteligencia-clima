/**
 * Test Suite Oficial para la API Headless /api/v1 — ANDES CLIMA
 * FASE 2B: PASO 1 (14 pruebas obligatorias)
 */

import { describe, test } from 'node:test';
import * as assert from 'node:assert';
import * as fs from 'fs';
import * as path from 'path';

try {
  process.loadEnvFile();
} catch {}

import { handleApiV1Request } from '../src/server/api/v1/router';

describe('FASE 2B: API Headless /api/v1 — ANDES CLIMA', () => {
  // TEST 1: GET /api/v1/locations devuelve exactamente 11 localidades
  test('1. GET /api/v1/locations: devuelve exactamente las 11 localidades piloto oficiales', async () => {
    const req = new Request('http://localhost/api/v1/locations');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200, 'Status debe ser 200');
    const json = (await res.json()) as any;
    assert.ok(json.data, "Debe contener campo 'data'");
    assert.strictEqual(json.data.length, 11, 'Deben existir exactamente 11 localidades');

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

    const actualSlugs = json.data.map((l: any) => l.id);
    for (const slug of expectedSlugs) {
      assert.ok(actualSlugs.includes(slug), `Localidad '${slug}' debe estar presente`);
    }
  });

  // TEST 2: Pampas pertenece estrictamente a Huancavelica (Tayacaja) y altitud es null
  test('2. Ubicación de Pampas: devuelve Huancavelica (Tayacaja) con altitud null', async () => {
    const req = new Request('http://localhost/api/v1/locations');
    const res = await handleApiV1Request(req);
    const json = (await res.json()) as any;

    const pampas = json.data.find((l: any) => l.id === 'pampas');
    assert.ok(pampas, "Pampas debe existir en 'data'");
    assert.strictEqual(pampas.departamento, 'Huancavelica', 'Pampas debe pertenecer a Huancavelica');
    assert.strictEqual(pampas.provincia, 'Tayacaja', 'Provincia de Pampas debe ser Tayacaja');
    assert.strictEqual(pampas.distrito, 'Pampas', 'Distrito debe ser Pampas');
    assert.strictEqual(pampas.altitud, null, 'Altitud debe ser estrictamente null (Principio de No-Invención)');
    assert.strictEqual(pampas.altitud_estado, 'Pendiente de validación');
  });

  // TEST 3: GET /api/v1/weather/forecast con localidad válida
  test('3. GET /api/v1/weather/forecast: retorna 7 días con variables normalizadas para Ayaviri', async () => {
    const req = new Request('http://localhost/api/v1/weather/forecast?location_id=ayaviri&days=7');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200, 'Status debe ser 200');
    const json = (await res.json()) as any;

    assert.strictEqual(json.location_id, 'ayaviri');
    assert.strictEqual(json.location, 'Ayaviri');
    assert.strictEqual(json.timezone, 'America/Lima');
    assert.strictEqual(json.days, 7);
    assert.strictEqual(json.data.length, 7, 'Debe devolver exactamente 7 días');

    const day1 = json.data[0];
    assert.ok(day1.fecha, 'Debe tener fecha');
    assert.ok(day1.temperatura_min !== undefined, 'temperatura_min presente');
    assert.ok(day1.temperatura_max !== undefined, 'temperatura_max presente');
    assert.ok(day1.precipitacion !== undefined, 'precipitacion presente');
    assert.ok(day1.horas_precipitacion !== undefined, 'horas_precipitacion presente');
    assert.ok(day1.probabilidad_precipitacion_max !== undefined, 'probabilidad presente');
    assert.ok(day1.nubosidad !== undefined, 'nubosidad presente');
    assert.ok(day1.viento !== undefined, 'viento presente');
  });

  // TEST 4: Forecast con localidad inexistente devuelve 404 estructurado
  test('4. GET /api/v1/weather/forecast: localidad inexistente devuelve 404', async () => {
    const req = new Request('http://localhost/api/v1/weather/forecast?location_id=inexistente_xyz');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 404, 'Status debe ser 404');
    const json = (await res.json()) as any;
    assert.strictEqual(json.error?.code, 'LOCATION_NOT_FOUND');
    assert.ok(json.error?.message.includes('inexistente_xyz'));
  });

  // TEST 5: GET /api/v1/risks utiliza ClimateRiskService
  test('5. GET /api/v1/risks: evalúa riesgos a través de ClimateRiskService', async () => {
    const req = new Request('http://localhost/api/v1/risks?location_id=ayaviri');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200);
    const json = (await res.json()) as any;
    assert.ok(Array.isArray(json.data), "Debe contener array 'data'");
    assert.ok(json.data.length >= 1, 'Debe evaluar al menos el fenómeno principal');

    const evalItem = json.data[0];
    assert.strictEqual(evalItem.location_id, 'ayaviri');
    assert.strictEqual(evalItem.localidad, 'Ayaviri');
    assert.ok(evalItem.codigo_resultado, 'Debe tener codigo_resultado');
    assert.ok(evalItem.regla, 'Debe tener regla');
    assert.ok(evalItem.estado_calibracion, 'Debe tener estado_calibracion');
    assert.ok(evalItem.detalle_variables, 'Debe tener detalle_variables');
  });

  // TEST 6: El API no calcula riesgo con lógica propia (auditoría de código)
  test('6. Verificación de arquitectura: API delega 100% en ClimateRiskService sin cálculo propio', () => {
    const risksSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/server/api/v1/risks.ts'),
      'utf8'
    );

    assert.strictEqual(
      risksSource.includes('riesgoPorLocalidad'),
      false,
      'No debe usar riesgoPorLocalidad'
    );
    assert.strictEqual(
      risksSource.includes('switch (score)'),
      false,
      'No debe tener switches de cálculo en el endpoint'
    );
    assert.ok(
      risksSource.includes('ClimateRiskService.evaluateLocationRisk'),
      'Debe delegar en ClimateRiskService.evaluateLocationRisk'
    );
  });

  // TEST 7: Escala oficial de 5 niveles
  test('7. Escala oficial: Niveles de riesgo respetan exactamente la escala de 5 categorías', async () => {
    const testCases = [
      { score: 1.5, expectedCode: 'MUY_BAJO', expectedLabel: 'Muy bajo' },
      { score: 2.5, expectedCode: 'BAJO', expectedLabel: 'Bajo' },
      { score: 3.5, expectedCode: 'MODERADO', expectedLabel: 'Moderado' },
      { score: 4.2, expectedCode: 'ALTO', expectedLabel: 'Alto' },
      { score: 4.8, expectedCode: 'MUY_ALTO', expectedLabel: 'Muy alto' },
    ];

    const validCodes = ['MUY_BAJO', 'BAJO', 'MODERADO', 'ALTO', 'MUY_ALTO'];
    const validLabels = ['Muy bajo', 'Bajo', 'Moderado', 'Alto', 'Muy alto'];

    const req = new Request('http://localhost/api/v1/risks?location_id=ayaviri');
    const res = await handleApiV1Request(req);
    const json = (await res.json()) as any;

    for (const item of json.data) {
      if (item.nivel_riesgo !== null) {
        assert.ok(
          validCodes.includes(item.nivel_riesgo),
          `Código ${item.nivel_riesgo} debe pertenecer a los 5 oficiales`
        );
        assert.ok(
          validLabels.includes(item.nivel_riesgo_etiqueta),
          `Etiqueta ${item.nivel_riesgo_etiqueta} debe ser oficial`
        );
      }
    }
  });

  // TEST 8: Verificar NO_CALIBRATED_RULE
  test('8. NO_CALIBRATED_RULE: Localidad sin umbrales calibrados devuelve null sin inventar riesgo', async () => {
    // Aucayacu no tiene tabla de umbrales para Heladas
    const req = new Request('http://localhost/api/v1/risks?location_id=aucayacu&fenomeno=Heladas');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200);
    const json = (await res.json()) as any;
    const heladas = json.data.find((d: any) => d.fenomeno === 'Heladas');

    assert.ok(heladas);
    assert.strictEqual(heladas.codigo_resultado, 'NO_CALIBRATED_RULE');
    assert.strictEqual(heladas.score, null, 'Score debe ser estrictamente null');
    assert.strictEqual(heladas.nivel_riesgo, null, 'Nivel de riesgo debe ser estrictamente null');
    assert.strictEqual(heladas.genera_alerta, false, 'No debe generar alerta');
    assert.ok(heladas.mensaje_estado.includes('NO_CALIBRATED_RULE'));
  });

  // TEST 9: Verificar DATOS_INSUFICIENTES
  test('9. DATOS_INSUFICIENTES: Datos ausentes devuelven estado explícito sin asumir bajo riesgo', async () => {
    // Forzamos datos ausentes pasando un valor inválido a tmin
    const req = new Request(
      'http://localhost/api/v1/risks?location_id=ayaviri&fenomeno=Heladas&tmin=NaN'
    );
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200);
    const json = (await res.json()) as any;
    const heladas = json.data.find((d: any) => d.fenomeno === 'Heladas');

    assert.ok(heladas);
    assert.strictEqual(heladas.codigo_resultado, 'DATOS_INSUFICIENTES');
    assert.strictEqual(heladas.score, null, 'Score debe ser null');
    assert.strictEqual(heladas.nivel_riesgo, null, 'Nivel debe ser null');
    assert.strictEqual(heladas.genera_alerta, false);
  });

  // TEST 10: Regla preliminar no genera alerta oficial
  test('10. Gobernanza: Regla preliminar con score alto NO genera alerta oficial', async () => {
    // Simulamos condición de helada severa (-4.0°C <= -2.7°C -> puntaje 5)
    const req = new Request(
      'http://localhost/api/v1/risks?location_id=ayaviri&fenomeno=Heladas&tmin=-4.0&cloud_cover=10&wind_speed_10m=0.5'
    );
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200);
    const json = (await res.json()) as any;
    const heladas = json.data.find((d: any) => d.fenomeno === 'Heladas');

    assert.ok(heladas);
    assert.strictEqual(heladas.codigo_resultado, 'CALCULADO_PRELIMINAR');
    assert.strictEqual(heladas.score, 5.0, 'Score matemático debe ser 5.0');
    assert.strictEqual(heladas.nivel_riesgo, 'MUY_ALTO');
    assert.strictEqual(
      heladas.genera_alerta,
      false,
      'Regla preliminar NUNCA debe generar alerta oficial'
    );
  });

  // TEST 11: GET /api/v1/rules/matrix devuelve 225 registros territoriales
  test('11. GET /api/v1/rules/matrix: expone exactamente los 225 registros territoriales de Supabase', async () => {
    const req = new Request('http://localhost/api/v1/rules/matrix');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200);
    const json = (await res.json()) as any;
    assert.strictEqual(json.count, 225, 'Debe contabilizar 225 registros');
    assert.strictEqual(json.data.length, 225, 'Debe devolver array con 225 registros');

    // Verificar que cada registro posea los campos obligatorios
    const first = json.data[0];
    assert.ok(first.id);
    assert.ok(first.localidad_id);
    assert.ok(first.fenomeno);
    assert.ok(first.variable);
    assert.ok(first.operador);
    assert.ok(first.score >= 1 && first.score <= 5);
    assert.ok(first.etiqueta_rango);
    assert.ok(first.peso > 0);
    assert.ok(first.estado_calibracion);
    assert.ok(first.version >= 1);
  });

  // TEST 12: Verificar que los valores de umbral expuestos coinciden con Supabase
  test('12. Integridad de umbrales: valores expuestos para Ayaviri coinciden con calibración', async () => {
    const req = new Request('http://localhost/api/v1/rules/matrix?localidad_id=ayaviri&fenomeno=Heladas');
    const res = await handleApiV1Request(req);

    assert.strictEqual(res.status, 200);
    const json = (await res.json()) as any;
    const tminRows = json.data.filter((r: any) => r.variable === 'Tmin');

    assert.strictEqual(tminRows.length, 5, 'Deben existir 5 rangos de Tmin para Ayaviri');

    const p5 = tminRows.find((r: any) => r.score === 5);
    const p4 = tminRows.find((r: any) => r.score === 4);
    const p3 = tminRows.find((r: any) => r.score === 3);
    const p2 = tminRows.find((r: any) => r.score === 2);
    const p1 = tminRows.find((r: any) => r.score === 1);

    assert.strictEqual(p5.operador, '<=');
    assert.strictEqual(p5.valor_max, -2.7);

    assert.strictEqual(p4.operador, 'BETWEEN');
    assert.strictEqual(p4.valor_min, -2.7);
    assert.strictEqual(p4.valor_max, -0.8);

    assert.strictEqual(p3.operador, 'BETWEEN');
    assert.strictEqual(p3.valor_min, -0.8);
    assert.strictEqual(p3.valor_max, 0.4);

    assert.strictEqual(p2.operador, 'BETWEEN');
    assert.strictEqual(p2.valor_min, 0.4);
    assert.strictEqual(p2.valor_max, 1.8);

    assert.strictEqual(p1.operador, '>');
    assert.strictEqual(p1.valor_min, 1.8);
  });

  // TEST 13: Verificar que no existe exposición de service_role ni secretos en cliente
  test('13. Seguridad: Ningún archivo de cliente o respuesta API expone service_role o secretos', async () => {
    const clientFiles = [
      'src/lib/api/client.ts',
      'src/lib/api/types.ts',
      'src/hooks/use-api.ts',
    ];

    for (const relPath of clientFiles) {
      const fullPath = path.resolve(process.cwd(), relPath);
      const content = fs.readFileSync(fullPath, 'utf8');

      assert.strictEqual(
        content.includes('service_role'),
        false,
        `${relPath} no debe contener service_role`
      );
      assert.strictEqual(
        content.includes('SUPABASE_SERVICE_ROLE_KEY'),
        false,
        `${relPath} no debe contener SUPABASE_SERVICE_ROLE_KEY`
      );
    }

    // Verificar respuesta de la API
    const req = new Request('http://localhost/api/v1/locations');
    const res = await handleApiV1Request(req);
    const text = await res.text();

    assert.strictEqual(text.includes('service_role'), false, 'Respuesta API no debe incluir service_role');
    assert.strictEqual(text.includes('secret'), false, 'Respuesta API no debe incluir secret');
  });

  // TEST 14: Manejo consistente de parámetros inválidos y errores 400
  test('14. Manejo de errores: Parámetros inválidos devuelven HTTP 400 estructurado', async () => {
    // Missing location_id en weather
    const req1 = new Request('http://localhost/api/v1/weather/forecast');
    const res1 = await handleApiV1Request(req1);
    assert.strictEqual(res1.status, 400);
    const json1 = (await res1.json()) as any;
    assert.strictEqual(json1.error?.code, 'MISSING_PARAMETER');

    // Days mayor a 7
    const req2 = new Request('http://localhost/api/v1/weather/forecast?location_id=ayaviri&days=10');
    const res2 = await handleApiV1Request(req2);
    assert.strictEqual(res2.status, 400);
    const json2 = (await res2.json()) as any;
    assert.strictEqual(json2.error?.code, 'INVALID_PARAMETER');

    // Missing location_id en risks
    const req3 = new Request('http://localhost/api/v1/risks');
    const res3 = await handleApiV1Request(req3);
    assert.strictEqual(res3.status, 400);
    const json3 = (await res3.json()) as any;
    assert.strictEqual(json3.error?.code, 'MISSING_PARAMETER');

    // Fenómeno inválido en risks
    const req4 = new Request('http://localhost/api/v1/risks?location_id=ayaviri&fenomeno=Tornado');
    const res4 = await handleApiV1Request(req4);
    assert.strictEqual(res4.status, 400);
    const json4 = (await res4.json()) as any;
    assert.strictEqual(json4.error?.code, 'INVALID_PARAMETER');
  });
});

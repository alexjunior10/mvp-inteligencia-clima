import { test, describe, beforeEach } from 'node:test';
import * as assert from 'node:assert';
import { OpenMeteoClient } from '../src/server/services/open-meteo.service';

describe('FASE 1: OpenMeteoClient (Tipado Zod, Caché 60 min y Coordenadas Oficiales)', () => {
  beforeEach(() => {
    OpenMeteoClient.clearCache();
  });

  test('Debe consultar Open-Meteo para la localidad Ayaviri con coordenadas oficiales y normalizar 7 días', async () => {
    // Coordenadas oficiales de Ayaviri según Data Maestra
    const result = await OpenMeteoClient.getForecast('ayaviri', -14.88194, -70.59000);

    assert.strictEqual(result.localidadId, 'ayaviri');
    assert.strictEqual(result.desdeCache, false, 'La primera llamada no debe provenir de caché');
    assert.strictEqual(result.dias.length, 7, 'Debe devolver un pronóstico físico para 7 días');

    const primerDia = result.dias[0];
    assert.ok(primerDia.fecha, 'Debe tener una fecha en formato YYYY-MM-DD');
    assert.ok(typeof primerDia.temperaturaMin === 'number' || primerDia.temperaturaMin === null, 'Temperatura mínima debe ser numérica o null');
    assert.ok(typeof primerDia.precipitacionSum === 'number' || primerDia.precipitacionSum === null, 'Precipitación debe ser numérica o null');
    assert.ok(typeof primerDia.velocidadVientoMax === 'number' || primerDia.velocidadVientoMax === null, 'Viento debe ser numérico o null');
  });

  test('Política de Caché: La segunda llamada consecutiva debe servirse desde memoria', async () => {
    const r1 = await OpenMeteoClient.getForecast('azangaro', -14.9097, -70.1972);
    assert.strictEqual(r1.desdeCache, false);

    const r2 = await OpenMeteoClient.getForecast('azangaro', -14.9097, -70.1972);
    assert.strictEqual(r2.desdeCache, true, 'La segunda llamada dentro de 60 min debe servirse desde caché');
    assert.strictEqual(r2.dias.length, 7);
  });

  test('Fuerza de Refresco: Con forceRefresh=true se omite la caché', async () => {
    await OpenMeteoClient.getForecast('tarma', -11.4167, -75.6833);
    const refreshed = await OpenMeteoClient.getForecast('tarma', -11.4167, -75.6833, true);
    assert.strictEqual(refreshed.desdeCache, false, 'forceRefresh debe consultar la API externa');
  });

  test('Manejo de Error: Coordenadas imposibles o caídas deben reportar error estructurado sin inventar datos', async () => {
    // Latitud 999 no válida
    await assert.rejects(
      async () => {
        await OpenMeteoClient.getForecast('invalida', 999, 999);
      },
      (err: Error) => {
        assert.ok(err.message.includes('Open-Meteo HTTP 400') || err.message.includes('Fallo en conexión'));
        return true;
      },
      'Debe lanzar error descriptivo ante coordenadas inválidas'
    );
  });

  test('Configuración Comercial: Debe resolver endpoint comercial y confirmar presencia de credencial segura', () => {
    const config = OpenMeteoClient.getApiConfig();
    assert.strictEqual(config.isCommercial, true, 'Debe identificar el modo comercial cuando está configurado');
    assert.ok(config.baseUrl.includes('customer-api.open-meteo.com'), 'La URL base debe ser el endpoint de clientes comerciales');
    assert.strictEqual(config.hasApiKey, true, 'Debe detectar la presencia de API key desde el entorno seguro');
  });

  test('Seguridad de Credenciales: Los mensajes de error nunca deben filtrar la API key', async () => {
    try {
      await OpenMeteoClient.getForecast('invalida_seguridad', 999, 999);
      assert.fail('Debió fallar');
    } catch (err: unknown) {
      const msg = (err as Error).message;
      const rawKey = process.env.OPEN_METEO_API_KEY;
      if (rawKey && rawKey.length > 5) {
        assert.strictEqual(msg.includes(rawKey), false, 'El mensaje de error NUNCA debe contener la API key');
      }
    }
  });
});

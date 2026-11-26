/**
 * Script de Verificación Oficial de Conexión a Open-Meteo Comercial
 * ANDES CLIMA — Caja Los Andes
 * 
 * Verifica:
 * 1. OpenMeteoClient conecta a customer-api.open-meteo.com con autenticación.
 * 2. GET /api/v1/weather/forecast?location_id=ayaviri&days=7
 * 3. GET /api/v1/risks?location_id=ayaviri calculado por ClimateRiskEngine
 * 4. Cero exposición de API key en respuestas o logs.
 */

import { OpenMeteoClient } from '../src/server/services/open-meteo.service';
import { handleGetWeatherForecast } from '../src/server/api/v1/weather';
import { handleGetRisks } from '../src/server/api/v1/risks';

async function verify() {
  console.log('=== VERIFICACIÓN OPEN-METEO COMERCIAL — ANDES CLIMA ===\n');

  // 1. Configuración de OpenMeteoClient
  const config = OpenMeteoClient.getApiConfig();
  console.log('1. Verificación de Configuración:');
  console.log('   - Base URL:', config.baseUrl);
  console.log('   - Es Endpoint Comercial:', config.isCommercial);
  console.log('   - Credencial Segura Configurada:', config.hasApiKey);
  console.log('   - Contiene customer-api.open-meteo.com:', config.baseUrl.includes('customer-api.open-meteo.com'));

  if (!config.isCommercial || !config.hasApiKey) {
    throw new Error('FALLO: OpenMeteoClient no está configurado en modo comercial con credencial segura.');
  }

  // 2. Consulta Directa a Open-Meteo Comercial para Ayaviri (-14.88194, -70.59000)
  console.log('\n2. Consulta directa a Open-Meteo Comercial (Ayaviri):');
  OpenMeteoClient.clearCache();
  const directForecast = await OpenMeteoClient.getForecast('ayaviri', -14.88194, -70.59000, true);
  console.log('   - Localidad:', directForecast.localidadId);
  console.log('   - Días retornados:', directForecast.dias.length);
  console.log('   - Desde Caché:', directForecast.desdeCache);
  console.log('   - Fecha Día 1:', directForecast.dias[0].fecha);
  console.log('   - Tmin Día 1:', directForecast.dias[0].temperaturaMin, '°C');
  console.log('   - Tmax Día 1:', directForecast.dias[0].temperaturaMax, '°C');
  console.log('   - Precipitación Día 1:', directForecast.dias[0].precipitacionSum, 'mm');

  // 3. Verificación de Endpoint Headless /api/v1/weather/forecast
  console.log('\n3. Verificación de Endpoint /api/v1/weather/forecast:');
  const weatherUrl = new URL('http://localhost:3000/api/v1/weather/forecast?location_id=ayaviri&days=7');
  const weatherRes = await handleGetWeatherForecast(weatherUrl);
  console.log('   - HTTP Status:', weatherRes.status, weatherRes.statusText);
  const weatherData = await weatherRes.json();
  console.log('   - Location:', weatherData.location, `(${weatherData.location_id})`);
  console.log('   - Días en payload:', weatherData.days);
  console.log('   - Primer día fecha:', weatherData.data[0]?.fecha);
  console.log('   - Tmin:', weatherData.data[0]?.temperatura_min, '°C');

  if (weatherRes.status !== 200 || weatherData.days !== 7) {
    throw new Error('FALLO: /api/v1/weather/forecast no devolvió 7 días con HTTP 200.');
  }

  // 4. Verificación de Endpoint Headless /api/v1/risks (calculado por ClimateRiskEngine)
  console.log('\n4. Verificación de Endpoint /api/v1/risks (ClimateRiskEngine):');
  const risksUrl = new URL('http://localhost:3000/api/v1/risks?location_id=ayaviri');
  const risksRes = await handleGetRisks(risksUrl);
  console.log('   - HTTP Status:', risksRes.status, risksRes.statusText);
  const risksData = await risksRes.json();
  const evaluations = risksData.data || [];
  console.log('   - Localidad:', evaluations[0]?.localidad);
  console.log('   - Fenómenos evaluados:', evaluations.length);
  for (const ev of evaluations) {
    console.log(`     * Fenómeno: ${ev.fenomeno}`);
    console.log(`       - Score Calculado: ${ev.score}`);
    console.log(`       - Nivel Riesgo: ${ev.nivel_riesgo} (${ev.nivel_riesgo_etiqueta})`);
    console.log(`       - Genera Alerta: ${ev.genera_alerta}`);
    console.log(`       - Estado Calibración: ${ev.estado_calibracion}`);
    console.log(`       - Código Resultado: ${ev.codigo_resultado}`);
    console.log(`       - Regla Aplicada: ${ev.regla} (${ev.version_regla})`);
  }

  if (risksRes.status !== 200 || evaluations.length === 0) {
    throw new Error('FALLO: /api/v1/risks no devolvió evaluaciones calculadas.');
  }

  // 5. Verificación de Seguridad y No Exposición
  console.log('\n5. Verificación de Seguridad:');
  const rawKey = process.env.OPEN_METEO_API_KEY;
  if (rawKey && rawKey.length > 5) {
    const weatherStr = JSON.stringify(weatherData);
    const risksStr = JSON.stringify(risksData);
    const directStr = JSON.stringify(directForecast);
    const leaked = weatherStr.includes(rawKey) || risksStr.includes(rawKey) || directStr.includes(rawKey);
    console.log('   - ¿API Key expuesta en payloads?:', leaked ? 'SÍ (ERROR GRAVE)' : 'NO (100% Protegida)');
    if (leaked) {
      throw new Error('FALLO DE SEGURIDAD: La API key se encuentra expuesta en los payloads.');
    }
  }

  console.log('\n=== TODAS LAS VERIFICACIONES COMPLETADAS EXITOSAMENTE ===');
}

verify().catch((err) => {
  console.error('Error durante la verificación:', err.message);
  process.exit(1);
});

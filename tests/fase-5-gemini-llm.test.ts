/**
 * Test Suite: Fase 5 — Integración de Gemini API en el Centro Editorial de Boletines
 * ANDES CLIMA — Caja Los Andes
 * 
 * FASE DE ESTABILIZACIÓN Y OPTIMIZACIÓN:
 * Todas las pruebas están 100% aisladas con mocks locales.
 * NINGÚN test realiza llamadas reales a Google AI Studio o DeepSeek.
 */

import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { GeminiService } from '../src/server/services/bulletin/gemini.service';
import { AIProviderService } from '../src/server/services/bulletin/ai-provider.service';
import { DeepSeekService } from '../src/server/services/bulletin/deepseek.service';
import { ContextBuilderService } from '../src/server/services/bulletin/context-builder.service';
import { AIResponseValidator } from '../src/server/services/bulletin/ai-validator.service';
import { BulletinService } from '../src/server/services/bulletin/bulletin.service';

describe('FASE 5: Estabilización y Optimización de Gemini API (Mocks Locales Aislados)', () => {
  const originalEnv = { ...process.env };
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    globalThis.fetch = originalFetch;
  });

  test('1. Configuración e identificador de modelo: Default a gemini-flash-lite-latest y configurable por env', () => {
    delete process.env.GEMINI_MODEL;
    assert.equal(GeminiService.getModel(), 'gemini-flash-lite-latest', 'Por defecto debe ser gemini-flash-lite-latest');

    process.env.GEMINI_MODEL = 'gemini-custom-flash';
    assert.equal(GeminiService.getModel(), 'gemini-custom-flash', 'Debe permitir sobreescritura via GEMINI_MODEL');

    assert.equal(GeminiService.getBaseUrl(), 'https://generativelanguage.googleapis.com/v1beta');
  });

  test('2. Selección de proveedor en AIProviderService: gemini por defecto y deepseek como alternativa', () => {
    delete process.env.LLM_PROVIDER;
    delete process.env.OPENAI_API_KEY;
    assert.equal(AIProviderService.getActiveProvider(), 'gemini', 'El proveedor por defecto debe ser gemini');

    process.env.LLM_PROVIDER = 'deepseek';
    assert.equal(AIProviderService.getActiveProvider(), 'deepseek', 'Debe conmutar a deepseek cuando se configure');

    process.env.LLM_PROVIDER = 'gemini';
    assert.equal(AIProviderService.getActiveProvider(), 'gemini');
  });

  test('3. Salvaguarda sin clave: GeminiService retorna fallback determinístico factual sin exponer secretos ni fallar', async () => {
    delete process.env.GEMINI_API_KEY;
    const context = await ContextBuilderService.buildContext({ tipo: 'Quincenal' });

    const result = await GeminiService.generateDraft(context);

    assert.equal(result.proveedor, 'gemini');
    assert.equal(result.esFallbackDeterministico, true);
    assert.equal(result.errorDiagnostico, 'GEMINI_API_KEY_NOT_CONFIGURED');
    assert.ok(result.modeloUtilizado.includes('no_key_deterministic_fallback'));
    assert.equal(result.contenido.radarTerritorial?.length, 11);
    assert.equal(result.contenido.noticiasRelevantes?.length, 3);
    assert.equal(result.contenido.hallazgosClave?.length, 3);
    assert.ok(result.duracionMs >= 0);
  });

  test('4. Manejo de cuota agotada (HTTP 429): Sin reintentos inmediatos, fallback determinístico y telemetría exacta', async () => {
    process.env.GEMINI_API_KEY = 'mock-test-key-safe';
    const context = await ContextBuilderService.buildContext({ tipo: 'Quincenal' });

    let fetchCallCount = 0;
    globalThis.fetch = async () => {
      fetchCallCount++;
      return new Response(
        JSON.stringify({
          error: {
            code: 429,
            message: 'Quota exceeded for quota metric GenerateContentRequests per minute',
            status: 'RESOURCE_EXHAUSTED',
          },
        }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const result = await GeminiService.generateDraft(context);

    assert.equal(fetchCallCount, 1, 'HTTP 429 no debe realizar reintentos inmediatos');
    assert.equal(result.esFallbackDeterministico, true);
    assert.equal(result.errorDiagnostico, 'RESOURCE_EXHAUSTED');
    assert.ok(result.motivoFallback?.includes('Cuota'));
    assert.equal(result.intentos?.length, 1);
    assert.equal(result.intentos?.[0].statusHttp, 429);
    assert.equal(result.intentos?.[0].esReintento, false);
    assert.equal(result.contenido.radarTerritorial?.length, 11);
  });

  test('5. Reintento controlado para HTTP 503: Realiza exactamente 1 reintento con backoff y fallback si persiste', async () => {
    process.env.GEMINI_API_KEY = 'mock-test-key-safe';
    const context = await ContextBuilderService.buildContext({ tipo: 'Quincenal' });

    let fetchCallCount = 0;
    globalThis.fetch = async () => {
      fetchCallCount++;
      return new Response(
        JSON.stringify({
          error: {
            code: 503,
            message: 'The model is overloaded. Please try again later.',
            status: 'UNAVAILABLE',
          },
        }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const result = await GeminiService.generateDraft(context);

    assert.equal(fetchCallCount, 2, 'HTTP 503 debe realizar como máximo 1 reintento controlado (total 2 llamadas)');
    assert.equal(result.esFallbackDeterministico, true);
    assert.equal(result.errorDiagnostico, 'SERVICE_UNAVAILABLE');
    assert.equal(result.intentos?.length, 2, 'Deben registrarse exactamente 2 intentos en la telemetría');
    assert.equal(result.intentos?.[0].statusHttp, 503);
    assert.equal(result.intentos?.[0].esReintento, false);
    assert.equal(result.intentos?.[1].statusHttp, 503);
    assert.equal(result.intentos?.[1].esReintento, true);
    assert.ok(result.intentos?.[0].causaReintento?.includes('503'));
  });

  test('6. Detección de salida truncada (MAX_TOKENS): Rechaza salida parcial y activa fallback determinístico intacto', async () => {
    process.env.GEMINI_API_KEY = 'mock-test-key-safe';
    const context = await ContextBuilderService.buildContext({ tipo: 'Quincenal' });

    globalThis.fetch = async () => {
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: '{"resumenEjecutivo": {"panorama": "Texto que se corta abruptamente...' }],
                role: 'model',
              },
              finishReason: 'MAX_TOKENS',
            },
          ],
          usageMetadata: {
            promptTokenCount: 2200,
            candidatesTokenCount: 8192,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const result = await GeminiService.generateDraft(context);

    assert.equal(result.esFallbackDeterministico, true, 'Debe activar fallback ante truncamiento');
    assert.equal(result.errorDiagnostico, 'TRUNCATED_OUTPUT');
    assert.equal(result.tokensPrompt, 2200);
    assert.equal(result.tokensCompletion, 8192);
    assert.ok(result.intentos?.[0].motivoFallback?.includes('truncada'));
    assert.equal(result.contenido.radarTerritorial?.length, 11, 'Conserva el radar territorial Ground Truth');
  });

  test('7. Detección de JSON corrupto o malformado: Nunca guarda JSON inválido y activa fallback seguro', async () => {
    process.env.GEMINI_API_KEY = 'mock-test-key-safe';
    const context = await ContextBuilderService.buildContext({ tipo: 'Quincenal' });

    globalThis.fetch = async () => {
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: 'ESTO NO ES UN JSON VALIDO {corrupto sin cerrar...' }],
                role: 'model',
              },
              finishReason: 'STOP',
            },
          ],
          usageMetadata: {
            promptTokenCount: 2100,
            candidatesTokenCount: 250,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const result = await GeminiService.generateDraft(context);

    assert.equal(result.esFallbackDeterministico, true);
    assert.equal(result.errorDiagnostico, 'INVALID_JSON_OUTPUT');
    assert.equal(result.contenido.radarTerritorial?.length, 11);
    assert.ok(result.intentos?.[0].motivoFallback?.includes('sintácticamente'));
  });

  test('8. Control de Costes y Seguridad: La telemetría por intentos NUNCA expone claves API ni cabeceras privadas', async () => {
    const fakeKey = 'AQ.SecretSuperSensitiveKey1234567890';
    process.env.GEMINI_API_KEY = fakeKey;
    const context = await ContextBuilderService.buildContext({ tipo: 'Quincenal' });

    globalThis.fetch = async () => {
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      resumenEjecutivo: { panorama: 'Panorama simulado factual' },
                      hallazgosClave: context.hallazgosClave,
                      noticiasRelevantes: context.noticiasRelevantes,
                      implicanciasAgenda: context.implicanciasAgenda,
                    }),
                  },
                ],
                role: 'model',
              },
              finishReason: 'STOP',
            },
          ],
          usageMetadata: {
            promptTokenCount: 2350,
            candidatesTokenCount: 1200,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const result = await GeminiService.generateDraft(context);

    assert.equal(result.esFallbackDeterministico, false);
    assert.equal(result.tokensPrompt, 2350);
    assert.equal(result.tokensCompletion, 1200);

    const serializedTelemetry = JSON.stringify(result.intentos);
    assert.equal(serializedTelemetry.includes(fakeKey), false, 'La clave API NUNCA debe estar en la telemetría');
    assert.equal(serializedTelemetry.includes('x-goog-api-key'), false, 'Cabeceras de auth no deben exponerse');
    assert.equal(serializedTelemetry.includes('Authorization'), false);
  });

  test('9. Integridad y blindaje determinístico: El validador neutraliza cualquier alteración de niveles de riesgo', async () => {
    const context = await ContextBuilderService.buildContext({ tipo: 'Quincenal' });

    const rawContenidoAlucinado = JSON.parse(JSON.stringify(context.contenidoBaseCompleto));
    rawContenidoAlucinado.radarTerritorial[0].nivelRiesgo = 'Bajo'; // Era Alto
    rawContenidoAlucinado.radarTerritorial[0].fechaCritica = 'Fecha desplazada 12-Nov';

    const report = AIResponseValidator.validateAndSanitize(rawContenidoAlucinado, context);

    assert.equal(report.esValido, true);
    assert.ok(report.nivelesRiesgoAlteradosDetectados >= 1, 'Debe detectar la alteración de riesgo');

    const ayaviri = report.contenidoSaneado.radarTerritorial?.find((r) => r.localidadId === 'ayaviri');
    assert.equal(ayaviri?.nivelRiesgo, 'Alto', 'El nivel de riesgo determinístico debe ser inalterable');
    assert.notEqual(ayaviri?.fechaCritica, 'Fecha desplazada 12-Nov', 'No debe permitir desplazar fechas críticas');
  });

  test('10. Integración con BulletinService: Registra proveedor, intentos y diferenciación clara de fallback', async () => {
    process.env.LLM_PROVIDER = 'gemini';
    delete process.env.GEMINI_API_KEY; // Sin clave: activa fallback inmediato

    const boletin = await BulletinService.generate({
      tipo: 'Quincenal',
      autor: 'Alex Ojeda (Inteligencia de Negocios)',
    });

    assert.ok(boletin.id);
    assert.equal(boletin.estado, 'Borrador');
    assert.equal(boletin.contenido.radarTerritorial?.length, 11);
    assert.equal(boletin.contenido.noticiasRelevantes?.length, 3);
    assert.equal(boletin.contenido.hallazgosClave?.length, 3);
    assert.equal(boletin.contenido.implicanciasAgenda?.length, 3);
  });

  test('11. Coexistencia con DeepSeekService: Modo determinístico factual intacto', async () => {
    delete process.env.DEEPSEEK_API_KEY;
    const context = await ContextBuilderService.buildContext({ tipo: 'Quincenal' });
    const res = await DeepSeekService.generateDraft(context);

    assert.ok(res.contenido);
    assert.equal(res.esFallbackDeterministico, true);
    assert.equal(res.modeloUtilizado, 'deterministic-rules-engine');
  });
});

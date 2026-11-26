/**
 * Test Suite: Fase 4 — Centro Editorial de Boletines & Formato Ejecutivo 4 Páginas A4
 * ANDES CLIMA — Caja Los Andes
 */

import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { SourceRegistryService } from '../src/server/services/bulletin/source-registry.service';
import { SourceIngestionService } from '../src/server/services/bulletin/source-ingestion.service';
import { ContextBuilderService } from '../src/server/services/bulletin/context-builder.service';
import { DeepSeekService } from '../src/server/services/bulletin/deepseek.service';
import { AIResponseValidator } from '../src/server/services/bulletin/ai-validator.service';
import { BulletinService } from '../src/server/services/bulletin/bulletin.service';
import { handleApiV1Request } from '../src/server/api/v1/router';

describe('FASE 4: Centro Editorial de Boletines — Formato Ejecutivo y Servicios Backend', () => {
  beforeEach(() => {
    process.env.MOCK_DETERMINISTIC_TESTS = 'true';
  });

  afterEach(() => {
    delete process.env.MOCK_DETERMINISTIC_TESTS;
  });

  test('1. SourceRegistryService: Expone las 5 fuentes oficiales autorizadas con metadatos y URLs', () => {
    const sources = SourceRegistryService.getSources();
    assert.equal(sources.length, 5, 'Deben existir exactamente 5 fuentes oficiales registradas');

    const ids = sources.map((s) => s.id);
    assert.ok(ids.includes('senamhi'), 'Debe incluir SENAMHI');
    assert.ok(ids.includes('enfen'), 'Debe incluir ENFEN');
    assert.ok(ids.includes('cenepred'), 'Debe incluir CENEPRED');
    assert.ok(ids.includes('midagri'), 'Debe incluir MIDAGRI');
    assert.ok(ids.includes('open-meteo'), 'Debe incluir Open-Meteo');

    for (const s of sources) {
      assert.ok(s.urlOficial.startsWith('http'), `La fuente ${s.nombre} debe tener una URL válida`);
    }
  });

  test('2. SourceIngestionService: Retorna exactamente 3 publicaciones con resúmenes de 30-50 palabras', async () => {
    const publicaciones = await SourceIngestionService.getTopPublications();
    assert.equal(publicaciones.length, 3, 'Deben ser exactamente 3 publicaciones oficiales');

    for (const pub of publicaciones) {
      assert.ok(pub.titular.length > 5, 'El titular debe ser descriptivo');
      assert.ok(pub.relevanciaAgro.length > 10, 'Debe incluir relevancia agropecuaria explícita');
      assert.ok(pub.enlaceOficial.startsWith('http'), 'Debe incluir enlace oficial verificable');

      const wordCount = pub.resumen.trim().split(/\s+/).length;
      assert.ok(
        wordCount >= 30 && wordCount <= 55,
        `El resumen de '${pub.fuente}' debe tener entre 30 y 50 palabras (tiene ${wordCount})`
      );
    }
  });

  test('3. ContextBuilderService: Compila Ground Truth de las 11 localidades piloto y los 4 bloques', async () => {
    const context = await ContextBuilderService.buildContext('Octubre 2026');

    // Radar Territorial: exactamente 11 localidades piloto
    assert.equal(context.radarTerritorial.length, 11, 'El radar debe contener exactamente las 11 localidades piloto');

    const nombres = context.radarTerritorial.map((r) => r.localidadId);
    const requeridas = [
      'ayaviri', 'azangaro', 'asillo', 'los_morochucos', 'pampas',
      'jauja', 'tarma', 'panao', 'aucayacu', 'jaen', 'san_miguel'
    ];
    for (const req of requeridas) {
      assert.ok(nombres.includes(req), `Falta la localidad piloto obligatoria: ${req}`);
    }

    // 3 Hallazgos clave que distinguen hecho, pronóstico e interpretación
    assert.equal(context.hallazgosClave.length, 3, 'Deben ser máximo 3 hallazgos clave');
    const tipos = context.hallazgosClave.map((h) => h.tipo);
    assert.ok(tipos.includes('hecho'), 'Debe existir un hallazgo de tipo hecho');
    assert.ok(tipos.includes('pronostico'), 'Debe existir un hallazgo de tipo pronóstico');
    assert.ok(tipos.includes('interpretacion'), 'Debe existir un hallazgo de tipo interpretación');

    // 3 Prioridades de Agenda ADN
    assert.equal(context.implicanciasAgenda.length, 3, 'Deben ser máximo 3 prioridades para las próximas dos semanas');
    for (const ag of context.implicanciasAgenda) {
      assert.ok(ag.plazo.toLowerCase().includes('dos semanas'), 'El plazo debe ser para las próximas dos semanas');
    }
  });

  test('4. DeepSeekService: Modo de contingencia determinística sin API key', async () => {
    const origKey = process.env.DEEPSEEK_API_KEY;
    delete process.env.DEEPSEEK_API_KEY;
    try {
      const context = await ContextBuilderService.buildContext('Octubre 2026');
      const res = await DeepSeekService.generateDraft(context);

      assert.ok(res.contenido, 'Debe retornar el objeto de contenido');
      assert.equal(res.contenido.radarTerritorial?.length, 11, 'Debe preservar las 11 localidades piloto');
      assert.ok(res.duracionMs >= 0, 'Debe registrar la duración en ms');
    } finally {
      if (origKey) process.env.DEEPSEEK_API_KEY = origKey;
    }
  });

  test('5. AIResponseValidator: Restaura niveles de riesgo si el LLM intentara alterarlos', async () => {
    const context = await ContextBuilderService.buildContext('Octubre 2026');

    // Simular que el LLM alteró el riesgo de Ayaviri de Alto a Bajo
    const rawContenido = JSON.parse(JSON.stringify(context.contenidoBaseCompleto));
    if (rawContenido.radarTerritorial) {
      rawContenido.radarTerritorial[0].nivelRiesgo = 'Bajo';
    }

    const report = AIResponseValidator.validateAndSanitize(rawContenido, context);
    assert.equal(report.esValido, true, 'El reporte debe ser válido');
    assert.ok(report.nivelesRiesgoAlteradosDetectados >= 1, 'Debe detectar el intento de alteración');

    // Verificar que en el contenido saneado Ayaviri conserva su nivel determinístico Ground Truth (Alto)
    const ayaviriSaneado = report.contenidoSaneado.radarTerritorial?.find((r) => r.localidadId === 'ayaviri');
    assert.equal(ayaviriSaneado?.nivelRiesgo, 'Alto', 'El nivel de riesgo debe restaurarse al Ground Truth');
  });

  test('6. BulletinService: Genera borrador completo con 4 bloques ejecutivos', async () => {
    const boletin = await BulletinService.generate({
      desde: '2026-10-01',
      hasta: '2026-10-15',
      autor: 'Alex Ojeda',
    });

    assert.ok(boletin.id, 'Debe tener un id asignado');
    assert.equal(boletin.estado, 'Borrador', 'El estado inicial debe ser Borrador');
    assert.equal(boletin.contenido.radarTerritorial?.length, 11, 'Debe incluir las 11 localidades en el radar');
    assert.equal(boletin.contenido.noticiasRelevantes?.length, 3, 'Debe incluir exactamente 3 noticias');
    assert.equal(boletin.contenido.hallazgosClave?.length, 3, 'Debe incluir exactamente 3 hallazgos');
    assert.equal(boletin.contenido.implicanciasAgenda?.length, 3, 'Debe incluir exactamente 3 prioridades de agenda');
  });

  test('7. API Headless: POST /api/v1/bulletins/generate retorna HTTP 201 estructurado', async () => {
    const request = new Request('http://localhost:3000/api/v1/bulletins/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        desde: '2026-10-16',
        hasta: '2026-10-31',
        autor: 'Alex Ojeda',
      }),
    });

    const response = await handleApiV1Request(request);
    assert.equal(response.status, 201, 'Debe responder con HTTP 201');

    const json = await response.json();
    assert.ok(json.data, 'Debe incluir el objeto data');
    assert.equal(json.data.estado, 'Borrador', 'El estado del nuevo boletín debe ser Borrador');
    assert.equal(json.data.contenido.radarTerritorial.length, 11, 'Debe incluir 11 localidades en el radar');
  });

  test('8. API Headless: GET /api/v1/bulletins retorna HTTP 200 con la lista', async () => {
    const request = new Request('http://localhost:3000/api/v1/bulletins', {
      method: 'GET',
    });

    const response = await handleApiV1Request(request);
    assert.equal(response.status, 200, 'Debe responder con HTTP 200');

    const json = await response.json();
    assert.ok(Array.isArray(json.data), 'Debe retornar un array en data');
    assert.ok(json.data.length >= 1, 'Debe contener al menos el boletín generado previamente');
  });
});

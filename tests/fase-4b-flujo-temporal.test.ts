/**
 * Test Suite: Fase 4B — Flujo Temporal, Separación de Fechas y Coherencia de Datos
 * Centro Editorial de Boletines — ANDES CLIMA / Caja Los Andes
 */

import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { getQuincenaActual } from '../src/lib/boletines-store';
import { ContextBuilderService } from '../src/server/services/bulletin/context-builder.service';
import { SourceIngestionService } from '../src/server/services/bulletin/source-ingestion.service';
import { AIResponseValidator } from '../src/server/services/bulletin/ai-validator.service';
import { BulletinService } from '../src/server/services/bulletin/bulletin.service';
import { handleGenerateBulletin } from '../src/server/api/v1/bulletins';

describe('FASE 4B: Flujo Temporal, Separación de Fechas y Coherencia Editorial', () => {
  beforeEach(() => {
    process.env.MOCK_DETERMINISTIC_TESTS = 'true';
  });

  afterEach(() => {
    delete process.env.MOCK_DETERMINISTIC_TESTS;
  });

  test('1. getQuincenaActual: Calcula automáticamente la quincena 1 (días 1-15) y quincena 2 (16-fin)', () => {
    // Probar primera quincena (ej. 8 de marzo 2026)
    const fechaQ1 = new Date(2026, 2, 8); // Marzo (mes 2 index)
    const q1 = getQuincenaActual(fechaQ1);
    assert.equal(q1.desde, '2026-03-01', 'Q1 debe iniciar el día 01');
    assert.equal(q1.hasta, '2026-03-15', 'Q1 debe culminar el día 15');
    assert.equal(q1.quincenaNumero, 1);
    assert.ok(q1.etiqueta.includes('Primera quincena de marzo 2026'));

    // Probar segunda quincena (ej. 21 de octubre 2026)
    const fechaQ2 = new Date(2026, 9, 21); // Octubre (mes 9 index)
    const q2 = getQuincenaActual(fechaQ2);
    assert.equal(q2.desde, '2026-10-16', 'Q2 debe iniciar el día 16');
    assert.equal(q2.hasta, '2026-10-31', 'Q2 debe culminar el día 31');
    assert.equal(q2.quincenaNumero, 2);
    assert.ok(q2.etiqueta.includes('Segunda quincena de octubre 2026'));
  });

  test('2. Separación estricta de fechas: Período editorial vs Fecha de corte vs Horizonte meteorológico', async () => {
    const fechaRef = new Date('2026-10-21T10:00:00Z');
    const gt = await ContextBuilderService.buildContext({
      tipo: 'Quincenal',
      fechaReferencia: fechaRef,
    });

    // 1. Período editorial
    assert.equal(gt.periodoEditorial.desde, '2026-10-16');
    assert.equal(gt.periodoEditorial.hasta, '2026-10-31');
    assert.equal(gt.periodoEditorial.tipo, 'Quincenal');
    assert.ok(gt.periodoEditorial.etiqueta.includes('Segunda quincena de octubre 2026'));

    // 2. Fecha de corte de datos
    assert.ok(gt.fechaCorteDatos.timestamp.includes('2026-10-21'));
    assert.ok(gt.fechaCorteDatos.fechaLegible.includes('21/10/2026'));

    // 3. Horizonte numérico meteorológico físico (7 días desde la fecha de corte)
    assert.equal(gt.horizonteMeteorologico.desde, '2026-10-21');
    assert.equal(gt.horizonteMeteorologico.hasta, '2026-10-28');
    assert.equal(gt.horizonteMeteorologico.diasValidos, 7);
    assert.ok(
      gt.horizonteMeteorologico.advertenciaCoherencia.includes('días'),
      'Debe advertir explícitamente sobre el horizonte físico'
    );

    // Las fechas NO se mezclan silenciosamente
    assert.notEqual(
      gt.periodoEditorial.desde,
      gt.horizonteMeteorologico.desde,
      'El inicio del período editorial (16) no debe coincidir ficticiamente con el corte del pronóstico (21)'
    );
  });

  test('3. Fuentes externas: Registra fecha de publicación, período de vigencia, fecha de consulta y detecta desactualizadas', async () => {
    // Consulta para período actual
    const pubs = await SourceIngestionService.getTopPublications({
      desde: '2026-10-16',
      hasta: '2026-10-31',
    });

    for (const p of pubs) {
      assert.ok(p.fechaPublicacion, 'Debe registrar fechaPublicacion');
      assert.ok(p.periodoVigencia, 'Debe registrar periodoVigencia');
      assert.ok(p.fechaConsulta, 'Debe registrar fechaConsulta');
      assert.equal(p.estadoVigencia, 'Vigente', 'Las publicaciones recientes deben figurar como Vigentes');
    }

    // Consulta para un período donde la noticia queda desactualizada (>45 días)
    const pubsFuturo = await SourceIngestionService.getTopPublications({
      desde: '2026-12-20',
      hasta: '2026-12-31',
    });
    const desactualizadas = pubsFuturo.filter((p) => p.estadoVigencia === 'Desactualizada');
    assert.ok(
      desactualizadas.length >= 1,
      'Debe detectar y marcar publicaciones desactualizadas si el período evaluado es lejano'
    );
  });

  test('4. Coherencia de radar: Las fechas críticas provienen del motor real y el validador impide que el LLM las altere', async () => {
    const fechaRef = new Date('2026-10-21T10:00:00Z');
    const gt = await ContextBuilderService.buildContext({
      tipo: 'Quincenal',
      fechaReferencia: fechaRef,
    });

    const ayaviriGt = gt.radarTerritorial.find((r) => r.localidadId === 'ayaviri');
    assert.ok(ayaviriGt?.fechaCritica, 'Ayaviri debe tener fecha crítica');
    assert.equal(ayaviriGt?.tipoFechaCritica, 'Pronóstico dinámico 72h');

    // Simular intento del LLM de alucinar fechas críticas
    const mockRaw = JSON.parse(JSON.stringify(gt.contenidoBaseCompleto));
    mockRaw.radarTerritorial[0].fechaCritica = 'Fecha inventada por IA 99-Nov';
    mockRaw.radarTerritorial[0].nivelRiesgo = 'Bajo'; // intento de alteración de riesgo

    const report = AIResponseValidator.validateAndSanitize(mockRaw, gt);

    // Verificar que el validador restauró la fecha crítica real y el nivel de riesgo
    const ayaviriSaneado = report.contenidoSaneado.radarTerritorial?.find((r) => r.localidadId === 'ayaviri');
    assert.equal(ayaviriSaneado?.fechaCritica, ayaviriGt?.fechaCritica, 'La fecha crítica debe ser restaurada');
    assert.equal(ayaviriSaneado?.nivelRiesgo, 'Alto', 'El nivel de riesgo debe ser restaurado');
    assert.ok(
      report.advertencias.some((a) => a.includes('fecha crítica') || a.includes('riesgo')),
      'Debe advertir la alteración detectada'
    );
  });

  test('5. Coherencia histórica: Rechaza generación retrospectiva si no existen registros de estación (>60 días)', async () => {
    const fechaRef = new Date('2026-10-21T10:00:00Z');

    await assert.rejects(
      async () => {
        await ContextBuilderService.buildContext({
          desde: '2026-06-01',
          hasta: '2026-06-30',
          tipo: 'Extraordinario',
          fechaReferencia: fechaRef,
        });
      },
      (err: Error) => {
        assert.ok(err.message.includes('INFORMACION_HISTORICA_NO_DISPONIBLE'));
        assert.ok(err.message.includes('No existen registros observados'));
        return true;
      },
      'Debe rechazar solicitudes históricas sin registros observados'
    );
  });

  test('6. Coherencia futura: Genera advertencia explícita PERIODO_FUERA_DE_HORIZONTE si el período inicia a >14 días', async () => {
    const fechaRef = new Date('2026-10-21T10:00:00Z');
    // Período que inicia a más de 14 días en el futuro (noviembre 2026)
    const gt = await ContextBuilderService.buildContext({
      desde: '2026-11-16',
      hasta: '2026-11-30',
      tipo: 'Extraordinario',
      fechaReferencia: fechaRef,
    });

    assert.ok(gt.advertenciaTemporal, 'Debe registrar advertencia temporal');
    assert.ok(gt.advertenciaTemporal.includes('PERIODO_FUERA_DE_HORIZONTE'));
    assert.ok(
      gt.advertenciaTemporal.includes('No existen pronósticos meteorológicos numéricos diarios'),
      'Debe explicitar que no hay pronóstico diario a más de 14 días'
    );
  });

  test('7. API REST: POST /api/v1/bulletins/generate sin fechas genera automáticamente la rutina quincenal', async () => {
    const req = new Request('http://localhost:3000/api/v1/bulletins/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tipo: 'Quincenal',
        autor: 'Alex Ojeda',
      }),
    });

    const res = await handleGenerateBulletin(req);
    assert.equal(res.status, 201, 'Debe retornar HTTP 201 Created');

    const json = await res.json();
    assert.ok(json.data.id, 'Debe retornar el boletín creado');
    assert.ok(json.data.contenido.periodoEditorial, 'Debe incluir metadata de período editorial');
    assert.ok(json.data.contenido.fechaCorteDatos, 'Debe incluir fecha de corte');
    assert.ok(json.data.contenido.horizonteMeteorologico, 'Debe incluir horizonte meteorológico');
  });

  test('8. API REST: POST /api/v1/bulletins/generate con período histórico devuelve HTTP 400 HISTORICAL_DATA_UNAVAILABLE', async () => {
    const req = new Request('http://localhost:3000/api/v1/bulletins/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tipo: 'Extraordinario',
        desde: '2025-01-01',
        hasta: '2025-01-15',
        autor: 'Alex Ojeda',
      }),
    });

    const res = await handleGenerateBulletin(req);
    assert.equal(res.status, 400, 'Debe retornar HTTP 400 Bad Request');

    const json = await res.json();
    assert.equal(json.error.code, 'HISTORICAL_DATA_UNAVAILABLE');
    assert.ok(json.error.message.includes('No existen registros observados'));
  });
});

/**
 * Test Suite Oficial para AgroImpactEngine — ANDES CLIMA
 * FASE 2C: BACKEND AGRO IMPACT ENGINE (Pruebas unitarias puras)
 */

import { describe, test } from 'node:test';
import * as assert from 'node:assert';
import { AgroImpactEngine } from '../src/server/services/agro-impact-engine/engine';
import { AgroImpactInput } from '../src/server/services/agro-impact-engine/types';
import { PhenologyDTO, MENSAJE_NO_VALIDADO_INSTITUCIONAL } from '../src/server/services/phenology-engine/types';

describe('FASE 2C: AgroImpactEngine (Motor de Impacto Agroclimático)', () => {
  const baseLocalidad = {
    id: 'ayaviri',
    nombre: 'Ayaviri',
    departamento: 'Puno',
    provincia: 'Melgar',
    altitud: null,
  };

  const baseClima = {
    fuente: 'Open-Meteo',
    fecha: '2026-10-01',
    variables: {
      tmin: -2.8,
      cloud_cover: 15,
      wind_speed_10m: 18,
    },
  };

  const fenologiaValidada: PhenologyDTO = {
    localidad: baseLocalidad,
    cultivo: { id: 'papa', nombre: 'Papa nativa' },
    faseFenologica: 'Floración',
    periodo: 'Dic-Feb',
    sensibilidad: 'Muy alta',
    fenomeno: 'Heladas',
    impacto: 'Necrosis foliar y aborto de estolones',
    recomendacion: 'Aplicar riego preventivo superficial antes del anochecer.',
    fuente: 'INIA Puno',
    estadoValidacion: 'Validado',
    nivelImpacto: 4,
    consecuenciaProductiva: 'Pérdida de rendimiento comercial del tubérculo',
  };

  const fenologiaPreliminar: PhenologyDTO = {
    localidad: baseLocalidad,
    cultivo: { id: 'papa', nombre: 'Papa nativa' },
    faseFenologica: 'Crecimiento vegetativo',
    periodo: 'Nov-Ene',
    sensibilidad: 'Alta',
    fenomeno: 'Heladas',
    impacto: 'Estrés celular foliar',
    recomendacion: MENSAJE_NO_VALIDADO_INSTITUCIONAL,
    fuente: 'Registro Altiplano',
    estadoValidacion: 'Preliminar',
    nivelImpacto: 3,
    consecuenciaProductiva: 'Retraso vegetativo',
  };

  // 1. Riesgo válido + fenología válida
  test('1. Riesgo válido + fenología válida: integra clima, riesgo y agronomía correctamente', () => {
    const input: AgroImpactInput = {
      localidad: baseLocalidad,
      clima: baseClima,
      riesgo: {
        fenomeno: 'Heladas',
        score: 4.2,
        nivel: 'Alto',
        estadoEvaluacion: 'CALCULADO_OFICIAL',
        alertaOficial: true,
      },
      fenologia: fenologiaValidada,
    };

    const res = AgroImpactEngine.evaluate(input);

    assert.strictEqual(res.localidad.id, 'ayaviri');
    assert.strictEqual(res.riesgo.score, 4.2);
    assert.strictEqual(res.riesgo.nivel, 'Alto');
    assert.strictEqual(res.riesgo.alertaOficial, true);
    assert.strictEqual(res.agronomia.cultivo, 'Papa nativa');
    assert.strictEqual(res.agronomia.faseFenologica, 'Floración');
    assert.strictEqual(res.agronomia.estadoValidacion, 'Validado');
    assert.strictEqual(res.agronomia.recomendacion, 'Aplicar riego preventivo superficial antes del anochecer.');
  });

  // 2. Score de riesgo NO modificado por AgroImpactEngine
  test('2. Principio Crítico: AgroImpactEngine NO modifica el score ni nivel de riesgo', () => {
    const input: AgroImpactInput = {
      localidad: baseLocalidad,
      clima: baseClima,
      riesgo: {
        fenomeno: 'Heladas',
        score: 3.45,
        nivel: 'Moderado',
        estadoEvaluacion: 'CALCULADO_PRELIMINAR',
      },
      fenologia: fenologiaPreliminar,
    };

    const res = AgroImpactEngine.evaluate(input);

    assert.strictEqual(res.riesgo.score, 3.45, 'Score debe permanecer idéntico a la entrada');
    assert.strictEqual(res.riesgo.nivel, 'Moderado', 'Nivel debe permanecer idéntico a la entrada');
  });

  // 3. Riesgo preliminar: Jamás emite alerta oficial
  test('3. Riesgo preliminar: regla no oficial NUNCA genera alerta oficial (alertaOficial = false)', () => {
    const input: AgroImpactInput = {
      localidad: baseLocalidad,
      clima: baseClima,
      riesgo: {
        fenomeno: 'Heladas',
        score: 4.8, // Score muy alto pero en estado preliminar
        nivel: 'Muy alto',
        estadoEvaluacion: 'CALCULADO_PRELIMINAR',
        alertaOficial: true, // Forzado en entrada
      },
      fenologia: fenologiaPreliminar,
    };

    const res = AgroImpactEngine.evaluate(input);

    assert.strictEqual(res.riesgo.alertaOficial, false, 'Alerta debe ser estrictamente false para CALCULADO_PRELIMINAR');
  });

  // 4. Caso NO_CALIBRATED_RULE
  test('4. NO_CALIBRATED_RULE: score y nivel son nulos, no inventa riesgo', () => {
    const input: AgroImpactInput = {
      localidad: baseLocalidad,
      clima: baseClima,
      riesgo: {
        fenomeno: 'Heladas',
        score: null,
        nivel: null,
        estadoEvaluacion: 'NO_CALIBRATED_RULE',
      },
      fenologia: fenologiaValidada,
    };

    const res = AgroImpactEngine.evaluate(input);

    assert.strictEqual(res.riesgo.score, null);
    assert.strictEqual(res.riesgo.nivel, null);
    assert.strictEqual(res.riesgo.estadoEvaluacion, 'NO_CALIBRATED_RULE');
    assert.strictEqual(res.riesgo.alertaOficial, false);
  });

  // 5. Caso DATOS_INSUFICIENTES: jamás asume riesgo bajo
  test('5. DATOS_INSUFICIENTES: preserva estado y jamás asume riesgo bajo', () => {
    const input: AgroImpactInput = {
      localidad: baseLocalidad,
      clima: {
        fuente: 'Open-Meteo',
        fecha: '2026-10-01',
        variables: {},
      },
      riesgo: {
        fenomeno: 'Heladas',
        score: null,
        nivel: null,
        estadoEvaluacion: 'DATOS_INSUFICIENTES',
      },
      fenologia: fenologiaPreliminar,
    };

    const res = AgroImpactEngine.evaluate(input);

    assert.strictEqual(res.riesgo.score, null);
    assert.strictEqual(res.riesgo.nivel, null);
    assert.notStrictEqual(res.riesgo.nivel, 'Bajo', 'Jamás debe convertir datos insuficientes en riesgo bajo');
    assert.strictEqual(res.riesgo.estadoEvaluacion, 'DATOS_INSUFICIENTES');
  });

  // 6. Impacto validado vs no validado
  test('6. Validación agronómica: Preliminar conserva mensaje estándar institucional', () => {
    const input: AgroImpactInput = {
      localidad: baseLocalidad,
      clima: baseClima,
      riesgo: {
        fenomeno: 'Heladas',
        score: 3.2,
        nivel: 'Moderado',
        estadoEvaluacion: 'CALCULADO_PRELIMINAR',
      },
      fenologia: fenologiaPreliminar,
    };

    const res = AgroImpactEngine.evaluate(input);

    assert.strictEqual(res.agronomia.estadoValidacion, 'Preliminar');
    assert.strictEqual(res.agronomia.recomendacion, MENSAJE_NO_VALIDADO_INSTITUCIONAL);
  });

  // 7. Ausencia total de datos de clientes
  test('7. Seguridad y Privacidad: DTO no expone ningún dato de clientes ni cartera', () => {
    const input: AgroImpactInput = {
      localidad: baseLocalidad,
      clima: baseClima,
      riesgo: {
        fenomeno: 'Heladas',
        score: 4.1,
        nivel: 'Alto',
        estadoEvaluacion: 'CALCULADO_OFICIAL',
      },
      fenologia: fenologiaValidada,
    };

    const res = AgroImpactEngine.evaluate(input) as any;

    assert.strictEqual(res.clientes, undefined);
    assert.strictEqual(res.clientesAgro, undefined);
    assert.strictEqual(res.cartera, undefined);
    assert.strictEqual(res.dni, undefined);
    assert.strictEqual(res.exposicion, undefined);
    assert.strictEqual(res.localidad.clientes, undefined);
  });
});

/**
 * Test Suite Oficial para PhenologyEngine — ANDES CLIMA
 * FASE 2C: BACKEND PHENOLOGY ENGINE (Pruebas unitarias puras)
 */

import { describe, test } from 'node:test';
import * as assert from 'node:assert';
import { PhenologyEngine } from '../src/server/services/phenology-engine/engine';
import {
  LocalidadInfo,
  CultivoInfo,
  MatrizImpactoRow,
  MENSAJE_NO_VALIDADO_INSTITUCIONAL,
} from '../src/server/services/phenology-engine/types';

describe('FASE 2C: PhenologyEngine (Motor Determinístico de Fenología)', () => {
  const locAyaviri: LocalidadInfo = {
    id: 'ayaviri',
    nombre: 'Ayaviri',
    departamento: 'Puno',
    provincia: 'Melgar',
    altitud: null, // Altitud estrictamente null en data maestra
  };

  const locAsillo: LocalidadInfo = {
    id: 'asillo',
    nombre: 'Asillo',
    departamento: 'Puno',
    provincia: 'Azángaro',
    altitud: null,
  };

  const cultPapa: CultivoInfo = {
    id: 'papa',
    nombre: 'Papa nativa',
    categoria: 'Tubérculo',
  };

  const cultQuinua: CultivoInfo = {
    id: 'quinua',
    nombre: 'Quinua',
    categoria: 'Grano andino',
  };

  const mockRowsAyaviriPapa: MatrizImpactoRow[] = [
    {
      id: 'row-1',
      correlativo_origen: 101,
      localidad_id: 'ayaviri',
      cultivo_id: 'papa',
      fenomeno: 'Heladas',
      fase_fenologica: 'Floración',
      periodo_aproximado: 'Dic-Feb',
      sensibilidad: 'Muy alta',
      condicion_climatica_relevante: 'Tmin < -0.8 °C',
      umbral_critico: '-0.8 °C',
      impacto_agronomico: 'Necrosis foliar y aborto de estolones',
      posible_consecuencia: 'Pérdida de rendimiento comercial',
      nivel_impacto: 4,
      fuente_agronomica: 'SENAMHI Puno / INIA',
      url_referencia: null,
      observaciones_supuestos: 'Aplicar riego preventivo por aspersión por la tarde.',
      estado_validacion: 'Validado',
      archivo_origen: 'Matriz_Principal.xlsx',
      hoja_origen: 'Matriz_Principal',
      fila_origen: 102,
    },
    {
      id: 'row-2',
      correlativo_origen: 102,
      localidad_id: 'ayaviri',
      cultivo_id: 'papa',
      fenomeno: 'Heladas',
      fase_fenologica: 'Crecimiento vegetativo',
      periodo_aproximado: 'Nov-Ene',
      sensibilidad: 'Alta',
      condicion_climatica_relevante: 'Tmin < 0 °C',
      umbral_critico: '0.0 °C',
      impacto_agronomico: 'Estrés celular foliar leve',
      posible_consecuencia: 'Retraso de desarrollo',
      nivel_impacto: 3,
      fuente_agronomica: 'Registro de campo Altiplano',
      url_referencia: null,
      observaciones_supuestos: null,
      estado_validacion: 'Preliminar',
      archivo_origen: 'Matriz_Principal.xlsx',
      hoja_origen: 'Matriz_Principal',
      fila_origen: 103,
    },
    {
      id: 'row-3',
      correlativo_origen: 103,
      localidad_id: 'ayaviri',
      cultivo_id: 'papa',
      fenomeno: 'Heladas',
      fase_fenologica: 'Siembra/Preparación',
      periodo_aproximado: 'Set-Nov',
      sensibilidad: 'Baja',
      condicion_climatica_relevante: null,
      umbral_critico: null,
      impacto_agronomico: 'Semilla bajo tierra protegida',
      posible_consecuencia: 'Bajo impacto directo',
      nivel_impacto: 1,
      fuente_agronomica: 'Comité Técnico',
      url_referencia: null,
      observaciones_supuestos: null,
      estado_validacion: 'Pendiente de validación',
      archivo_origen: 'Matriz_Principal.xlsx',
      hoja_origen: 'Matriz_Principal',
      fila_origen: 104,
    },
  ];

  // 1. Localidad válida + cultivo válido
  test('1. Localidad válida + cultivo válido: resuelve cuádrupla correctamente', () => {
    const res = PhenologyEngine.resolve(locAyaviri, cultPapa, mockRowsAyaviriPapa);

    assert.strictEqual(res.length, 3, 'Debe devolver los 3 registros existentes');
    assert.strictEqual(res[0].localidad.id, 'ayaviri');
    assert.strictEqual(res[0].cultivo.id, 'papa');
    assert.strictEqual(res[0].faseFenologica, 'Floración');
    assert.strictEqual(res[0].sensibilidad, 'Muy alta');
  });

  // 2. Combinación sin datos: devuelve estado explícito NO_DATA
  test('2. Combinación sin datos: devuelve estado explícito NO_DATA con mensaje estándar', () => {
    const res = PhenologyEngine.resolve(locAyaviri, cultQuinua, mockRowsAyaviriPapa);

    assert.strictEqual(res.length, 1, 'Debe devolver un registro único de NO_DATA');
    assert.strictEqual(res[0].estadoValidacion, 'NO_DATA');
    assert.strictEqual(res[0].sensibilidad, 'No determinada');
    assert.strictEqual(res[0].nivelImpacto, null);
    assert.strictEqual(res[0].recomendacion, MENSAJE_NO_VALIDADO_INSTITUCIONAL);
  });

  // 3. Información validada: conserva estado y muestra recomendación técnica
  test('3. Información validada: conserva estado "Validado" y expone consideración técnica', () => {
    const res = PhenologyEngine.resolve(locAyaviri, cultPapa, mockRowsAyaviriPapa, {
      localidadId: 'ayaviri',
      cultivoId: 'papa',
      faseFenologica: 'Floración',
    });

    assert.strictEqual(res.length, 1);
    assert.strictEqual(res[0].estadoValidacion, 'Validado');
    assert.strictEqual(
      res[0].recomendacion,
      'Aplicar riego preventivo por aspersión por la tarde.'
    );
  });

  // 4. Información preliminar: no se transforma a "Validado"
  test('4. Información preliminar: conserva estado "Preliminar" y mensaje institucional', () => {
    const res = PhenologyEngine.resolve(locAyaviri, cultPapa, mockRowsAyaviriPapa, {
      localidadId: 'ayaviri',
      cultivoId: 'papa',
      faseFenologica: 'Crecimiento vegetativo',
    });

    assert.strictEqual(res.length, 1);
    assert.strictEqual(res[0].estadoValidacion, 'Preliminar');
    assert.notStrictEqual(res[0].estadoValidacion, 'Validado');
    assert.strictEqual(res[0].recomendacion, MENSAJE_NO_VALIDADO_INSTITUCIONAL);
  });

  // 5. Información pendiente de validación: conserva estado original
  test('5. Información por validar: conserva "Pendiente de validación"', () => {
    const res = PhenologyEngine.resolve(locAyaviri, cultPapa, mockRowsAyaviriPapa, {
      localidadId: 'ayaviri',
      cultivoId: 'papa',
      faseFenologica: 'Siembra/Preparación',
    });

    assert.strictEqual(res.length, 1);
    assert.strictEqual(res[0].estadoValidacion, 'Pendiente de validación');
    assert.notStrictEqual(res[0].estadoValidacion, 'Validado');
  });

  // 6. Principio de No-Invención: Altitud NULL permanece estrictamente NULL
  test('6. Altitud NULL: permanece estrictamente null sin estimaciones ni fallbacks', () => {
    const res = PhenologyEngine.resolve(locAyaviri, cultPapa, mockRowsAyaviriPapa);

    assert.strictEqual(res[0].localidad.altitud, null, 'Altitud debe ser estrictamente null');
  });

  // 7. No copiar datos de otra localidad
  test('7. Aislamiento estricto: no copiar datos de otra localidad', () => {
    // Pasar filas de Ayaviri al evaluar Asillo
    const res = PhenologyEngine.resolve(locAsillo, cultPapa, mockRowsAyaviriPapa);

    assert.strictEqual(res.length, 1);
    assert.strictEqual(res[0].estadoValidacion, 'NO_DATA');
    assert.strictEqual(res[0].localidad.id, 'asillo');
    // Ningún dato de Ayaviri debe haberse filtrado
    assert.notStrictEqual(res[0].faseFenologica, 'Floración');
  });

  // 8. Ausencia total de datos de clientes
  test('8. Seguridad y Privacidad: Ausencia total de datos de clientes o financieros', () => {
    const res = PhenologyEngine.resolve(locAyaviri, cultPapa, mockRowsAyaviriPapa);

    for (const item of res) {
      assert.strictEqual((item as any).clientes, undefined);
      assert.strictEqual((item as any).clientesAgro, undefined);
      assert.strictEqual((item as any).dni, undefined);
      assert.strictEqual((item as any).cartera, undefined);
      assert.strictEqual((item as any).cuentas, undefined);
      assert.strictEqual((item as any).exposicion, undefined);
    }
  });
});

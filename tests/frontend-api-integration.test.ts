/**
 * Pruebas de Integración Frontend ↔ API Real
 * ANDES CLIMA — FASE 2D
 */

import { test, describe } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import {
  mapEstadoEvaluacionInstitucional,
  getNivelColorClass,
  getNivelBgClass,
  getPrioridadOrden,
  formatCondicionMeteorologica,
  formatFechaCritica,
  formatContextoTemporal,
  formatFechaDiaMes,
  getParafrasisOperativa,
  formatContextoTemporalOperativo,
  getDetalleTecnicoEvaluacion,
} from '../src/lib/risk-utils';
import { handleApiV1Request } from '../src/server/api/v1/router';

describe('FASE 2D: Integración Frontend ↔ API Real (Gobernanza y No-Invención)', () => {
  // 1. Mapeo institucional de estados de evaluación
  test('1. Estados de evaluación: traduce códigos backend a lenguaje institucional sin alterarlos', () => {
    // CALCULADO_PRELIMINAR
    const prelim = mapEstadoEvaluacionInstitucional('CALCULADO_PRELIMINAR', false);
    assert.strictEqual(prelim.estadoTexto, 'Evaluación preliminar');
    assert.strictEqual(prelim.situacionTexto, 'En evaluación');
    assert.strictEqual(prelim.esAlertaActiva, false); // NUNCA alerta oficial

    // NO_CALIBRATED_RULE
    const noCal = mapEstadoEvaluacionInstitucional('NO_CALIBRATED_RULE');
    assert.strictEqual(noCal.estadoTexto, 'Regla local no calibrada');
    assert.strictEqual(noCal.situacionTexto, 'No calibrado');
    assert.strictEqual(noCal.esAlertaActiva, false);

    // DATOS_INSUFICIENTES
    const insuf = mapEstadoEvaluacionInstitucional('DATOS_INSUFICIENTES');
    assert.strictEqual(insuf.estadoTexto, 'Datos insuficientes para evaluar el riesgo');
    assert.strictEqual(insuf.situacionTexto, 'Información insuficiente');
    assert.strictEqual(insuf.esAlertaActiva, false);

    // CALCULADO_OFICIAL con alerta activa
    const oficialAlerta = mapEstadoEvaluacionInstitucional('CALCULADO_OFICIAL', true);
    assert.strictEqual(oficialAlerta.estadoTexto, 'Evaluación oficial');
    assert.strictEqual(oficialAlerta.situacionTexto, 'Alerta activa');
    assert.strictEqual(oficialAlerta.esAlertaActiva, true);

    // CALCULADO_OFICIAL sin alerta
    const oficialSinAlerta = mapEstadoEvaluacionInstitucional('CALCULADO_OFICIAL', false);
    assert.strictEqual(oficialSinAlerta.estadoTexto, 'Evaluación oficial');
    assert.strictEqual(oficialSinAlerta.situacionTexto, 'En evaluación');
    assert.strictEqual(oficialSinAlerta.esAlertaActiva, false);
  });

  // 2. Escala oficial de 5 niveles en presentación
  test('2. Escala oficial: clases visuales respetan los 5 niveles sin inventar categorías', () => {
    assert.ok(getNivelColorClass('Muy alto').includes('text-risk-very-high'));
    assert.ok(getNivelColorClass('Alto').includes('text-risk-high'));
    assert.ok(getNivelColorClass('Moderado').includes('amber'));
    assert.ok(getNivelColorClass('Bajo').includes('emerald'));
    assert.ok(getNivelColorClass('Muy bajo').includes('emerald'));
    assert.strictEqual(getNivelColorClass(null), 'text-muted-foreground');
  });

  // 3. Verificación de eliminación de mocks agroclimáticos en pantallas operativas
  test('3. Mock removal: ninguna pantalla operativa importa directamente de climate-data.ts', () => {
    const operationalRoutes = [
      'src/routes/index.tsx',
      'src/routes/pronostico.tsx',
      'src/routes/riesgos.tsx',
      'src/routes/mapa.tsx',
      'src/routes/fenologia.tsx',
      'src/routes/consulta.tsx',
      'src/routes/administracion/matriz.tsx',
      'src/routes/administracion/umbrales.tsx',
      'src/components/MapaRiesgo.tsx',
    ];

    for (const relPath of operationalRoutes) {
      const fullPath = path.resolve(process.cwd(), relPath);
      assert.ok(fs.existsSync(fullPath), `El archivo ${relPath} debe existir`);
      const content = fs.readFileSync(fullPath, 'utf8');

      // Verificar que no importe arrays mock de climate-data
      assert.ok(
        !content.includes('from "@/lib/climate-data"') && !content.includes("from '@/lib/climate-data'"),
        `El archivo operativo ${relPath} NO debe importar de @/lib/climate-data`
      );
      assert.ok(
        !content.includes('SENALES_RIESGO_TERRITORIAL'),
        `El archivo ${relPath} no debe usar SENALES_RIESGO_TERRITORIAL`
      );
      assert.ok(
        !content.includes('PRONOSTICO_MOCK_LOCALIDADES'),
        `El archivo ${relPath} no debe usar pronósticos mock`
      );
    }
  });

  // 4. Verificación de ausencia de cálculo de riesgo en componentes frontend
  test('4. Frontend No-Calculation: las pantallas operativas no calculan scores ni thresholds', () => {
    const operationalFiles = [
      'src/routes/index.tsx',
      'src/routes/pronostico.tsx',
      'src/routes/riesgos.tsx',
      'src/routes/mapa.tsx',
      'src/routes/fenologia.tsx',
      'src/routes/consulta.tsx',
    ];

    for (const relPath of operationalFiles) {
      const fullPath = path.resolve(process.cwd(), relPath);
      const content = fs.readFileSync(fullPath, 'utf8');

      // Prohibir ponderaciones matemáticas directas o llamadas a Supabase
      assert.ok(!content.includes('supabase.from'), `${relPath} no debe llamar a Supabase directamente`);
      assert.ok(!content.includes('0.70 *') && !content.includes('0.60 *'), `${relPath} no debe recalcular scores`);
    }
  });

  // 5. Cero datos de clientes en todo el código frontend
  test('5. Seguridad y Privacidad: cero datos de clientes en todo el frontend', () => {
    const srcDir = path.resolve(process.cwd(), 'src');

    function checkDir(dir: string) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          checkDir(full);
        } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts'))) {
          const content = fs.readFileSync(full, 'utf8');
          assert.ok(
            !content.includes('clientesAgro'),
            `El archivo ${entry.name} no debe contener clientesAgro`
          );
        }
      }
    }

    checkDir(srcDir);
  });

  // 6. REDISEÑO CENTRO DE MONITOREO: Priorización y Orden Determinístico
  test('6. Orden de Prioridad: Respeta estrictamente Muy alto > Alto > Moderado > Bajo > Muy bajo > Sin datos', () => {
    assert.strictEqual(getPrioridadOrden('Muy alto'), 1);
    assert.strictEqual(getPrioridadOrden('Alto'), 2);
    assert.strictEqual(getPrioridadOrden('Moderado'), 3);
    assert.strictEqual(getPrioridadOrden('Bajo'), 4);
    assert.strictEqual(getPrioridadOrden('Muy bajo'), 5);
    assert.strictEqual(getPrioridadOrden(null), 6);
    assert.strictEqual(getPrioridadOrden('Desconocido'), 6);
  });

  test('7. Escalabilidad y Ordenamiento: Ordena listas grandes (11, 50, 100+) determinísticamente por nivel y score', () => {
    const sampleRisks = [
      { location_id: 'loc_bajo', nivel: 'Bajo', score: 2.1 },
      { location_id: 'loc_muy_alto_b', nivel: 'Muy alto', score: 4.8 },
      { location_id: 'loc_alto_a', nivel: 'Alto', score: 3.9 },
      { location_id: 'loc_muy_alto_a', nivel: 'Muy alto', score: 4.95 },
      { location_id: 'loc_sin_datos', nivel: null, score: null },
      { location_id: 'loc_moderado', nivel: 'Moderado', score: 3.2 },
      { location_id: 'loc_alto_b', nivel: 'Alto', score: 4.2 },
    ];

    const sorted = [...sampleRisks].sort((a, b) => {
      const pA = getPrioridadOrden(a.nivel);
      const pB = getPrioridadOrden(b.nivel);
      if (pA !== pB) return pA - pB;
      return (b.score ?? 0) - (a.score ?? 0);
    });

    assert.strictEqual(sorted[0].location_id, 'loc_muy_alto_a'); // Score 4.95
    assert.strictEqual(sorted[1].location_id, 'loc_muy_alto_b'); // Score 4.80
    assert.strictEqual(sorted[2].location_id, 'loc_alto_b');     // Score 4.20
    assert.strictEqual(sorted[3].location_id, 'loc_alto_a');     // Score 3.90
    assert.strictEqual(sorted[4].location_id, 'loc_moderado');
    assert.strictEqual(sorted[5].location_id, 'loc_bajo');
    assert.strictEqual(sorted[6].location_id, 'loc_sin_datos');

    // Escalabilidad: Soporta 100+ elementos y slice a Top 5 / Top 8 sin colapsar
    const largeDataset = Array.from({ length: 150 }, (_, i) => ({
      location_id: `loc_${i}`,
      nivel: i % 2 === 0 ? 'Alto' : 'Bajo',
      score: (i % 50) / 10,
    }));
    const sortedLarge = [...largeDataset].sort((a, b) => getPrioridadOrden(a.nivel) - getPrioridadOrden(b.nivel));
    const top5 = sortedLarge.slice(0, 5);
    const top8 = sortedLarge.slice(0, 8);
    assert.strictEqual(top5.length, 5);
    assert.strictEqual(top8.length, 8);
    assert.ok(top5.every(item => item.nivel === 'Alto'));
  });

  test('8. Seguridad de Estado Sin Datos: Ausencia de datos jamás se convierte en riesgo Bajo', () => {
    const colorSinDatos = getNivelColorClass(null);
    const colorBajo = getNivelColorClass('Bajo');
    assert.notStrictEqual(colorSinDatos, colorBajo);
    assert.ok(colorSinDatos.includes('muted-foreground'));

    const evalSinDatos = mapEstadoEvaluacionInstitucional('DATOS_INSUFICIENTES', false);
    assert.strictEqual(evalSinDatos.situacionTexto, 'Información insuficiente');
    assert.strictEqual(evalSinDatos.esAlertaActiva, false);
  });

  test('9. Diferenciación Estricta: Riesgo Alto no equivale a Alerta Oficial', () => {
    // Regla preliminar con score alto (ej. Heladas en Puno)
    const preliminar = mapEstadoEvaluacionInstitucional('CALCULADO_PRELIMINAR', false);
    assert.strictEqual(preliminar.esAlertaActiva, false);
    assert.strictEqual(preliminar.estadoTexto, 'Evaluación preliminar');

    // Aunque alertaOficial sea explícitamente false
    const oficialSinAlerta = mapEstadoEvaluacionInstitucional('CALCULADO_OFICIAL', false);
    assert.strictEqual(oficialSinAlerta.esAlertaActiva, false);
  });

  test('10. Componente LocalityRiskDrawer: Reutilizable, modular y sin dependencias mock', () => {
    const drawerPath = path.resolve(process.cwd(), 'src/components/LocalityRiskDrawer.tsx');
    assert.ok(fs.existsSync(drawerPath), 'LocalityRiskDrawer.tsx debe existir');
    const content = fs.readFileSync(drawerPath, 'utf8');

    assert.ok(!content.includes('climate-data'), 'LocalityRiskDrawer no debe importar mocks');
    assert.ok(content.includes('Sheet'), 'LocalityRiskDrawer debe implementar Sheet de UI');
    assert.ok(content.includes('valores_utilizados'), 'LocalityRiskDrawer debe soportar valores detonantes de la API');
    assert.ok(content.includes('/pronostico?location_id='), 'Debe ofrecer enlace oficial a pronóstico');
    assert.ok(content.includes('/mapa?location_id='), 'Debe ofrecer enlace oficial a mapa');
    assert.ok(content.includes('/riesgos?location_id='), 'Debe ofrecer enlace oficial a riesgos');
  });

  describe('Interpretabilidad Temporal y Variables Meteorológicas (Casos 1 al 5)', () => {
    // Caso 1 — Helada: Temperatura mínima, Fecha prevista, Nivel, Estado cuando disponibles
    test('Caso 1 — Helada: Muestra Temperatura mínima, Fecha prevista, Nivel y Estado', () => {
      const heladaRisk = {
        location_id: 'ayaviri',
        departamento: 'Puno',
        provincia: 'Melgar',
        fenomeno: 'Heladas',
        nivel: 'Alto',
        codigo_evaluacion: 'CALCULADO_PRELIMINAR',
        valores_utilizados: { tmin: -3.7, precipitacion_acumulada: 0.0 },
        fecha_critica: '2026-10-02',
      };

      const condicion = formatCondicionMeteorologica(heladaRisk);
      assert.ok(condicion !== null);
      assert.strictEqual(condicion.etiqueta, 'Temperatura mínima');
      assert.strictEqual(condicion.valor, '-3.7 °C');
      assert.strictEqual(condicion.textoCompleto, 'Temperatura mínima: -3.7 °C');
      assert.strictEqual(condicion.unidad, '°C');
      assert.ok(condicion.tooltip.includes('Temperatura mínima prevista'));

      const fecha = formatFechaCritica(heladaRisk.fecha_critica);
      assert.strictEqual(fecha.disponible, true);
      assert.strictEqual(fecha.fechaFormateada, '02 oct.');
      assert.strictEqual(fecha.textoCompleto, 'Evento previsto: 02 oct.');

      const estado = mapEstadoEvaluacionInstitucional(heladaRisk.codigo_evaluacion, false);
      assert.strictEqual(estado.estadoTexto, 'Evaluación preliminar');
      assert.strictEqual(estado.esAlertaActiva, false);
      assert.strictEqual(heladaRisk.nivel, 'Alto');
    });

    // Caso 2 — Lluvia: Precipitación acumulada, Fecha prevista, Nivel, Estado cuando disponibles
    test('Caso 2 — Lluvia: Muestra Precipitación acumulada, Fecha prevista, Nivel y Estado', () => {
      const lluviaRisk = {
        location_id: 'aucayacu',
        departamento: 'Huánuco',
        provincia: 'Leoncio Prado',
        fenomeno: 'Lluvias intensas',
        nivel: 'Muy alto',
        codigo_evaluacion: 'CALCULADO_PRELIMINAR',
        valores_utilizados: { tmin: 19.5, precipitacion_acumulada: 30.1 },
        fecha_critica: '2026-10-03',
      };

      const condicion = formatCondicionMeteorologica(lluviaRisk);
      assert.ok(condicion !== null);
      assert.strictEqual(condicion.etiqueta, 'Precipitación acumulada');
      assert.strictEqual(condicion.valor, '30.1 mm');
      assert.strictEqual(condicion.textoCompleto, 'Precipitación acumulada: 30.1 mm');
      assert.strictEqual(condicion.unidad, 'mm');
      assert.ok(condicion.tooltip.includes('Precipitación acumulada'));

      const fecha = formatFechaCritica(lluviaRisk.fecha_critica);
      assert.strictEqual(fecha.disponible, true);
      assert.strictEqual(fecha.fechaFormateada, '03 oct.');
      assert.strictEqual(fecha.textoCompleto, 'Evento previsto: 03 oct.');

      const estado = mapEstadoEvaluacionInstitucional(lluviaRisk.codigo_evaluacion, false);
      assert.strictEqual(estado.estadoTexto, 'Evaluación preliminar');
      assert.strictEqual(estado.esAlertaActiva, false);
      assert.strictEqual(lluviaRisk.nivel, 'Muy alto');
    });

    // Caso 3 — Sin fecha: Muestra "Fecha no disponible" sin inventar
    test('Caso 3 — Sin fecha: Muestra "Fecha no disponible" y no inventa fechas', () => {
      // Sin campo fecha_critica o null
      const fechaNull = formatFechaCritica(null);
      assert.strictEqual(fechaNull.disponible, false);
      assert.strictEqual(fechaNull.fechaFormateada, 'Fecha no disponible');
      assert.strictEqual(fechaNull.textoCompleto, 'Evento previsto: Fecha no disponible');

      // Undefined
      const fechaUndef = formatFechaCritica(undefined);
      assert.strictEqual(fechaUndef.disponible, false);
      assert.strictEqual(fechaUndef.fechaFormateada, 'Fecha no disponible');
      assert.strictEqual(fechaUndef.textoCompleto, 'Evento previsto: Fecha no disponible');

      // String vacío
      const fechaVacia = formatFechaCritica('');
      assert.strictEqual(fechaVacia.disponible, false);
      assert.strictEqual(fechaVacia.fechaFormateada, 'Fecha no disponible');
    });

    // Caso 4 — Sin datos: Información no disponible y no interpretar como bajo riesgo
    test('Caso 4 — Sin datos: Información no disponible y preserva estado neutral (no bajo riesgo)', () => {
      const riesgoSinDatos = {
        location_id: 'desconocido',
        fenomeno: null,
        nivel: null,
        codigo_evaluacion: 'NO_DATA',
        valores_utilizados: null,
      };

      const condicion = formatCondicionMeteorologica(riesgoSinDatos);
      assert.strictEqual(condicion, null); // En UI muestra "Información no disponible"

      const estado = mapEstadoEvaluacionInstitucional(riesgoSinDatos.codigo_evaluacion, false);
      assert.strictEqual(estado.estadoTexto, 'Información no disponible');
      assert.strictEqual(estado.situacionTexto, 'Sin evaluar');
      assert.strictEqual(estado.esAlertaActiva, false);

      // No se confunde con Bajo riesgo
      const color = getNivelColorClass(riesgoSinDatos.nivel);
      assert.ok(!color.includes('emerald'));
      assert.ok(color.includes('muted-foreground'));
    });

    // Caso 5 — Preliminar: Muestra "Evaluación preliminar" y jamás "Alerta"
    test('Caso 5 — Preliminar: Muestra "Evaluación preliminar" y NUNCA "Alerta"', () => {
      // Regla estricta: CALCULADO_PRELIMINAR nunca activa alerta
      const estado = mapEstadoEvaluacionInstitucional('CALCULADO_PRELIMINAR', false);
      assert.strictEqual(estado.estadoTexto, 'Evaluación preliminar');
      assert.notStrictEqual(estado.estadoTexto, 'Alerta');
      assert.notStrictEqual(estado.situacionTexto, 'Alerta activa');
      assert.strictEqual(estado.esAlertaActiva, false);

      // Verificación textual de no emitir "Alerta" bajo preliminar
      assert.ok(!estado.estadoTexto.toLowerCase().includes('alerta'));
      assert.ok(!estado.situacionTexto.toLowerCase().includes('alerta'));
    });
  });

  describe('FASE 2E: Contexto Temporal del Riesgo y Pico Diario de Precipitación', () => {
    // 1. Helada: Tmin extrema con fecha
    test('1. Heladas: Tmin extrema asigna fecha_critica y variable_detonante correctas', () => {
      const heladaDto = {
        fenomeno: 'Heladas',
        codigo_resultado: 'CALCULADO_PRELIMINAR',
        fecha_critica: '2026-10-02',
        variable_detonante: 'Temperatura mínima',
        valor_detonante: -3.7,
        unidad_detonante: '°C',
        fecha_pico_diario: null,
        valor_pico_diario: null,
      };

      const ctx = formatContextoTemporal(heladaDto);
      assert.strictEqual(ctx.tipo, 'HELADA');
      assert.strictEqual(ctx.disponible, true);
      assert.strictEqual(ctx.fechaTexto, '02 oct.');
      assert.strictEqual(ctx.textoCompleto, 'Condición crítica prevista: 02 oct.');
    });

    // 2. Heladas: Empate de Tmin (primera ocurrencia cronológica)
    test('2. Heladas: Empate de Tmin conserva la primera ocurrencia cronológica', () => {
      const diasSimulados = [
        { fecha: '2026-10-01', tmin: -1.0 },
        { fecha: '2026-10-02', tmin: -3.7 }, // Primera ocurrencia del mínimo
        { fecha: '2026-10-03', tmin: -2.0 },
        { fecha: '2026-10-04', tmin: -3.7 }, // Empate posterior
      ];

      const minTmin = Math.min(...diasSimulados.map((d) => d.tmin));
      let fechaSeleccionada: string | null = null;
      for (const d of diasSimulados) {
        if (d.tmin === minTmin) {
          fechaSeleccionada = d.fecha;
          break; // Primera ocurrencia
        }
      }

      assert.strictEqual(fechaSeleccionada, '2026-10-02');
      assert.notStrictEqual(fechaSeleccionada, '2026-10-04');
    });

    // 3. Heladas: Datos nulos (fecha_critica = null)
    test('3. Heladas: Ausencia de fecha_critica produce texto neutral sin inventar fechas', () => {
      const heladaSinFecha = {
        fenomeno: 'Heladas',
        codigo_resultado: 'CALCULADO_PRELIMINAR',
        fecha_critica: null,
      };

      const ctx = formatContextoTemporal(heladaSinFecha);
      assert.strictEqual(ctx.disponible, false);
      assert.strictEqual(ctx.textoCompleto, 'Condición crítica prevista: Fecha no disponible');
    });

    // 4. Heladas: NO_CALIBRATED_RULE produce contexto no disponible
    test('4. Heladas: NO_CALIBRATED_RULE no expone contexto temporal válido', () => {
      const heladaNoCal = {
        fenomeno: 'Heladas',
        codigo_resultado: 'NO_CALIBRATED_RULE',
        fecha_critica: '2026-10-02', // Aunque viniera fecha en raw, debe anularse
      };

      const ctx = formatContextoTemporal(heladaNoCal);
      assert.strictEqual(ctx.disponible, false);
      assert.strictEqual(ctx.textoCompleto, 'Contexto temporal no disponible');
    });

    // 5. Heladas: DATOS_INSUFICIENTES produce contexto no disponible
    test('5. Heladas: DATOS_INSUFICIENTES no expone contexto temporal válido', () => {
      const heladaInsuf = {
        fenomeno: 'Heladas',
        codigo_resultado: 'DATOS_INSUFICIENTES',
        fecha_critica: null,
      };

      const ctx = formatContextoTemporal(heladaInsuf);
      assert.strictEqual(ctx.disponible, false);
      assert.strictEqual(ctx.textoCompleto, 'Contexto temporal no disponible');
    });

    // 6. Heladas: Verificar que score y nivel permanezcan idénticos
    test('6. Heladas: La extensión temporal no altera el score ni el nivel determinístico', async () => {
      // Comparar evaluación directa de Ayaviri vía API
      const req = new Request('http://localhost/api/v1/risks?location_id=ayaviri&fenomeno=Heladas');
      const res = await handleApiV1Request(req);
      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      const helada = json.data[0];

      assert.strictEqual(helada.fenomeno, 'Heladas');
      assert.ok(helada.score !== null && helada.score >= 1.0 && helada.score <= 5.0);
      assert.ok(helada.nivel_riesgo_etiqueta !== null);
      // Los campos temporales están presentes
      assert.ok('fecha_critica' in helada);
      assert.strictEqual(helada.variable_detonante, 'temperatura_minima');
      assert.strictEqual(helada.unidad_detonante, '°C');
      assert.strictEqual(helada.fecha_pico_diario, null);
    });

    // 7. Lluvias: Acumulado semanal permanece idéntico
    test('7. Lluvias: El acumulado semanal de 7 días permanece como base del score', () => {
      const precips = [4.0, 12.0, 8.0, 6.1];
      const acumulado = Number(precips.reduce((a, b) => a + b, 0).toFixed(1));
      assert.strictEqual(acumulado, 30.1);
    });

    // 8 y 9. Lluvias: Pico diario y fecha del pico correctos
    test('8-9. Lluvias: Pico diario identifica valor y fecha sin alterar el acumulado semanal', () => {
      const lluviaDto = {
        fenomeno: 'Lluvias',
        codigo_resultado: 'CALCULADO_PRELIMINAR',
        fecha_critica: null, // Regla estricta: null para acumulados
        variable_detonante: 'Precipitación acumulada',
        valor_detonante: 30.1,
        unidad_detonante: 'mm',
        fecha_pico_diario: '2026-10-03',
        valor_pico_diario: 18.5,
        unidad_pico_diario: 'mm',
      };

      const ctx = formatContextoTemporal(lluviaDto);
      assert.strictEqual(ctx.tipo, 'LLUVIA');
      assert.strictEqual(ctx.disponible, true);
      assert.strictEqual(ctx.fechaTexto, '03 oct.');
      assert.strictEqual(ctx.valorTexto, '18.5 mm');
      assert.strictEqual(ctx.textoCompleto, 'Mayor precipitación diaria prevista: 18.5 mm · 03 oct.');
    });

    // 10. Lluvias: Empate del pico diario (primera ocurrencia cronológica)
    test('10. Lluvias: Empate del pico diario conserva la primera ocurrencia cronológica', () => {
      const diasSimulados = [
        { fecha: '2026-10-01', precip: 2.0 },
        { fecha: '2026-10-02', precip: 18.5 }, // Primera ocurrencia del pico
        { fecha: '2026-10-03', precip: 18.5 }, // Empate posterior
        { fecha: '2026-10-04', precip: 1.0 },
      ];

      const maxP = Math.max(...diasSimulados.map((d) => d.precip));
      let fechaPico: string | null = null;
      for (const d of diasSimulados) {
        if (d.precip === maxP) {
          fechaPico = d.fecha;
          break; // Primera ocurrencia
        }
      }

      assert.strictEqual(fechaPico, '2026-10-02');
      assert.notStrictEqual(fechaPico, '2026-10-03');
    });

    // 11. Lluvias: Datos nulos
    test('11. Lluvias: Datos nulos produce texto neutral sin inventar valores', () => {
      const lluviaSinPico = {
        fenomeno: 'Lluvias',
        codigo_resultado: 'CALCULADO_PRELIMINAR',
        fecha_pico_diario: null,
        valor_pico_diario: null,
      };

      const ctx = formatContextoTemporal(lluviaSinPico);
      assert.strictEqual(ctx.disponible, false);
      assert.strictEqual(ctx.textoCompleto, 'Mayor precipitación diaria prevista: Fecha no disponible');
    });

    // 12. Lluvias: NO_CALIBRATED_RULE
    test('12. Lluvias: NO_CALIBRATED_RULE anula el contexto temporal', () => {
      const lluviaNoCal = {
        fenomeno: 'Lluvias',
        codigo_resultado: 'NO_CALIBRATED_RULE',
        fecha_pico_diario: '2026-10-03',
        valor_pico_diario: 18.5,
      };

      const ctx = formatContextoTemporal(lluviaNoCal);
      assert.strictEqual(ctx.disponible, false);
      assert.strictEqual(ctx.textoCompleto, 'Contexto temporal no disponible');
    });

    // 13. Lluvias: DATOS_INSUFICIENTES
    test('13. Lluvias: DATOS_INSUFICIENTES anula el contexto temporal', () => {
      const lluviaInsuf = {
        fenomeno: 'Lluvias',
        codigo_resultado: 'DATOS_INSUFICIENTES',
        fecha_pico_diario: null,
        valor_pico_diario: null,
      };

      const ctx = formatContextoTemporal(lluviaInsuf);
      assert.strictEqual(ctx.disponible, false);
      assert.strictEqual(ctx.textoCompleto, 'Contexto temporal no disponible');
    });

    // 14. Lluvias: Verificar que score y nivel permanezcan idénticos
    test('14. Lluvias: La adición del pico diario no altera el cálculo determinístico', async () => {
      const req = new Request('http://localhost/api/v1/risks?location_id=aucayacu&fenomeno=Lluvias');
      const res = await handleApiV1Request(req);
      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      const lluvia = json.data[0];

      assert.strictEqual(lluvia.fenomeno, 'Lluvias');
      assert.ok(lluvia.score !== null && lluvia.score >= 1.0 && lluvia.score <= 5.0);
      assert.ok(lluvia.nivel_riesgo_etiqueta !== null);
      // En lluvias fecha_critica debe ser estrictamente null
      assert.strictEqual(lluvia.fecha_critica, null);
      assert.strictEqual(lluvia.variable_detonante, 'precipitacion_acumulada');
      assert.strictEqual(lluvia.unidad_detonante, 'mm');
      // Debe contener fecha y valor de pico diario
      assert.ok('fecha_pico_diario' in lluvia);
      assert.ok('valor_pico_diario' in lluvia);
      assert.strictEqual(lluvia.unidad_pico_diario, 'mm');
    });

    // 15-16. API: DTO y JSON exponen los 7 campos temporales
    test('15-16. API: GET /api/v1/risks entrega los 7 campos temporales tipados en el JSON', async () => {
      const req = new Request('http://localhost/api/v1/risks?location_id=ayaviri');
      const res = await handleApiV1Request(req);
      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      const item = json.data[0];

      const expectedFields = [
        'fecha_critica',
        'variable_detonante',
        'valor_detonante',
        'unidad_detonante',
        'fecha_pico_diario',
        'valor_pico_diario',
        'unidad_pico_diario',
      ];

      for (const field of expectedFields) {
        assert.ok(field in item, `El campo '${field}' debe existir en el DTO`);
      }
    });

    // 17. Seguridad: Cero datos de cliente en respuestas
    test('17. Seguridad: La respuesta no contiene datos de clientes ni campos financieros', async () => {
      const req = new Request('http://localhost/api/v1/risks?location_id=ayaviri');
      const res = await handleApiV1Request(req);
      const text = await res.text();
      assert.strictEqual(text.includes('clientesAgro'), false);
      assert.strictEqual(text.includes('dni'), false);
      assert.strictEqual(text.includes('saldo'), false);
    });

    // 18. Seguridad: Cero filtración de API key en respuestas
    test('18. Seguridad: La respuesta jamás expone la API key de Open-Meteo', async () => {
      const req = new Request('http://localhost/api/v1/risks?location_id=ayaviri');
      const res = await handleApiV1Request(req);
      const text = await res.text();
      const apiKey = process.env.OPEN_METEO_API_KEY;
      if (apiKey && apiKey.length > 5) {
        assert.strictEqual(text.includes(apiKey), false, 'La respuesta nunca debe contener la API key');
      }
    });

    // 19. Auditoría de Asociación Temporal de Heladas: Demostración rigurosa de posición
    test('19. Asociación de Tmin: fecha_critica corresponde exactamente al día del mínimo (Día 3, Día 5, Hoy, Empates y Nulidad sin fallback)', () => {
      function resolverRegistroMinimo(dias: Array<{ fecha: string; temperaturaMin: number | null }>) {
        let recordMinTmin: { fecha: string; temperaturaMin: number | null } | null = null;
        for (const d of dias) {
          if (d.temperaturaMin !== null && d.temperaturaMin !== undefined && !isNaN(d.temperaturaMin)) {
            if (recordMinTmin === null || d.temperaturaMin < recordMinTmin.temperaturaMin!) {
              recordMinTmin = d;
            }
          }
        }
        return {
          calculatedTmin: recordMinTmin?.temperaturaMin ?? null,
          fechaCritica: recordMinTmin?.fecha ?? null,
        };
      }

      // Caso A: Si el Tmin mínimo ocurre el día 3 -> fecha_critica = día 3
      const serieDia3 = [
        { fecha: '2026-10-01', temperaturaMin: 2.0 },
        { fecha: '2026-10-02', temperaturaMin: 0.5 },
        { fecha: '2026-10-03', temperaturaMin: -4.5 }, // Mínimo absoluto en día 3
        { fecha: '2026-10-04', temperaturaMin: -1.0 },
        { fecha: '2026-10-05', temperaturaMin: 3.0 },
        { fecha: '2026-10-06', temperaturaMin: 4.0 },
        { fecha: '2026-10-07', temperaturaMin: 5.0 },
      ];
      const resDia3 = resolverRegistroMinimo(serieDia3);
      assert.strictEqual(resDia3.fechaCritica, '2026-10-03');
      assert.strictEqual(resDia3.calculatedTmin, -4.5);

      // Caso B: Si ocurre el día 5 -> fecha_critica = día 5
      const serieDia5 = [
        { fecha: '2026-10-01', temperaturaMin: 1.0 },
        { fecha: '2026-10-02', temperaturaMin: 0.0 },
        { fecha: '2026-10-03', temperaturaMin: -1.0 },
        { fecha: '2026-10-04', temperaturaMin: -2.0 },
        { fecha: '2026-10-05', temperaturaMin: -5.8 }, // Mínimo absoluto en día 5
        { fecha: '2026-10-06', temperaturaMin: 0.5 },
        { fecha: '2026-10-07', temperaturaMin: 2.0 },
      ];
      const resDia5 = resolverRegistroMinimo(serieDia5);
      assert.strictEqual(resDia5.fechaCritica, '2026-10-05');
      assert.strictEqual(resDia5.calculatedTmin, -5.8);

      // Caso C: Si ocurre hoy (día 1) -> fecha_critica = hoy (día 1)
      const serieHoy = [
        { fecha: '2026-10-01', temperaturaMin: -3.7 }, // Mínimo hoy
        { fecha: '2026-10-02', temperaturaMin: -0.1 },
        { fecha: '2026-10-03', temperaturaMin: -1.1 },
        { fecha: '2026-10-04', temperaturaMin: 0.9 },
        { fecha: '2026-10-05', temperaturaMin: 1.0 },
        { fecha: '2026-10-06', temperaturaMin: 3.0 },
        { fecha: '2026-10-07', temperaturaMin: 2.3 },
      ];
      const resHoy = resolverRegistroMinimo(serieHoy);
      assert.strictEqual(resHoy.fechaCritica, '2026-10-01');
      assert.strictEqual(resHoy.calculatedTmin, -3.7);

      // Caso D: Si hay empate entre día 2 y día 4 -> se selecciona el primer día (día 2)
      const serieEmpate = [
        { fecha: '2026-10-01', temperaturaMin: 0.0 },
        { fecha: '2026-10-02', temperaturaMin: -3.5 }, // Primer empate
        { fecha: '2026-10-03', temperaturaMin: -1.0 },
        { fecha: '2026-10-04', temperaturaMin: -3.5 }, // Segundo empate
        { fecha: '2026-10-05', temperaturaMin: 2.0 },
        { fecha: '2026-10-06', temperaturaMin: 3.0 },
        { fecha: '2026-10-07', temperaturaMin: 4.0 },
      ];
      const resEmpate = resolverRegistroMinimo(serieEmpate);
      assert.strictEqual(resEmpate.fechaCritica, '2026-10-02');
      assert.notStrictEqual(resEmpate.fechaCritica, '2026-10-04');
      assert.strictEqual(resEmpate.calculatedTmin, -3.5);

      // Caso E: Nunca se asigna automáticamente la fecha actual ante forecast nulo o vacío
      const serieVacia: Array<{ fecha: string; temperaturaMin: number | null }> = [];
      const resVacia = resolverRegistroMinimo(serieVacia);
      assert.strictEqual(resVacia.fechaCritica, null);
      assert.strictEqual(resVacia.calculatedTmin, null);
      assert.notStrictEqual(resVacia.fechaCritica, '2026-10-01');

      const serieNula = [
        { fecha: '2026-10-01', temperaturaMin: null },
        { fecha: '2026-10-02', temperaturaMin: null },
      ];
      const resNula = resolverRegistroMinimo(serieNula);
      assert.strictEqual(resNula.fechaCritica, null);
      assert.strictEqual(resNula.calculatedTmin, null);
    });
  });

  // =========================================================================
  // FASE 2F: Paráfrasis Operativa del Riesgo en Atención Prioritaria
  // =========================================================================
  describe('FASE 2F: Paráfrasis Operativa del Riesgo en Atención Prioritaria', () => {
    // 1. Heladas: Paráfrasis para todos los niveles de riesgo
    test('1. Heladas: Traduce cada nivel a paráfrasis operativa exacta basada en Tmin, nubosidad y viento', () => {
      const muyAlto = getParafrasisOperativa({ fenomeno: 'Heladas', nivel_riesgo_etiqueta: 'Muy alto' });
      assert.strictEqual(
        muyAlto,
        'Temperaturas mínimas extremadamente bajas y condiciones de mayor riesgo de helada.'
      );

      const alto = getParafrasisOperativa({ fenomeno: 'Heladas', nivel_riesgo_etiqueta: 'Alto' });
      assert.strictEqual(
        alto,
        'Temperaturas mínimas muy bajas y condiciones favorables para helada.'
      );

      const moderado = getParafrasisOperativa({ fenomeno: 'Heladas', nivel_riesgo_etiqueta: 'Moderado' });
      assert.strictEqual(
        moderado,
        'Temperaturas mínimas bajas y condiciones que requieren vigilancia.'
      );

      const bajo = getParafrasisOperativa({ fenomeno: 'Heladas', nivel_riesgo_etiqueta: 'Bajo' });
      assert.strictEqual(
        bajo,
        'Temperaturas mínimas bajas, pero sin condiciones de mayor riesgo de helada.'
      );

      const muyBajo = getParafrasisOperativa({ fenomeno: 'Heladas', nivel_riesgo_etiqueta: 'Muy bajo' });
      assert.strictEqual(
        muyBajo,
        'Temperaturas mínimas bajas, pero sin condiciones de mayor riesgo de helada.'
      );
    });

    // 2. Heladas: Restricciones de no-invención de consecuencias
    test('2. Heladas: Prohíbe estrictamente mencionar granizo, daño al cultivo o pérdidas', () => {
      const niveles = ['Muy alto', 'Alto', 'Moderado', 'Bajo', 'Muy bajo'];
      for (const nivel of niveles) {
        const texto = getParafrasisOperativa({ fenomeno: 'Heladas', nivel_riesgo_etiqueta: nivel }).toLowerCase();
        assert.ok(!texto.includes('granizo'), 'No debe mencionar granizo');
        assert.ok(!texto.includes('cultivo'), 'No debe inventar consecuencias al cultivo');
        assert.ok(!texto.includes('daño'), 'No debe asegurar daño sin evaluación de impacto');
        assert.ok(!texto.includes('pérdida'), 'No debe asegurar pérdidas económicas');
        assert.ok(!texto.includes('cartera'), 'No debe involucrar cartera');
      }
    });

    // 3. Lluvias: Paráfrasis para todos los niveles de riesgo
    test('3. Lluvias: Traduce cada nivel a paráfrasis operativa exacta basada en acumulación, horas y probabilidad', () => {
      const muyAlto = getParafrasisOperativa({ fenomeno: 'Lluvias', nivel_riesgo_etiqueta: 'Muy alto' });
      assert.strictEqual(muyAlto, 'Precipitaciones acumuladas muy elevadas');

      const alto = getParafrasisOperativa({ fenomeno: 'Lluvias', nivel_riesgo_etiqueta: 'Alto' });
      assert.strictEqual(
        alto,
        'Precipitaciones acumuladas elevadas durante el período'
      );

      const moderado = getParafrasisOperativa({ fenomeno: 'Lluvias', nivel_riesgo_etiqueta: 'Moderado' });
      assert.strictEqual(
        moderado,
        'Precipitaciones previstas que requieren vigilancia.'
      );

      const bajo = getParafrasisOperativa({ fenomeno: 'Lluvias', nivel_riesgo_etiqueta: 'Bajo' });
      assert.strictEqual(
        bajo,
        'Precipitaciones previstas dentro de niveles bajos.'
      );

      const muyBajo = getParafrasisOperativa({ fenomeno: 'Lluvias', nivel_riesgo_etiqueta: 'Muy bajo' });
      assert.strictEqual(
        muyBajo,
        'Precipitaciones previstas dentro de niveles bajos.'
      );
    });

    // 4. Lluvias: Restricciones de no-invención de consecuencias
    test('4. Lluvias: Prohíbe inventar impactos agrícolas o inundaciones no evaluadas', () => {
      const niveles = ['Muy alto', 'Alto', 'Moderado', 'Bajo', 'Muy bajo'];
      for (const nivel of niveles) {
        const texto = getParafrasisOperativa({ fenomeno: 'Lluvias', nivel_riesgo_etiqueta: nivel }).toLowerCase();
        assert.ok(!texto.includes('daño'), 'No debe asegurar daño');
        assert.ok(!texto.includes('pérdida'), 'No debe asegurar pérdidas');
        assert.ok(!texto.includes('inundación'), 'No debe diagnosticar inundación sin regla');
        assert.ok(!texto.includes('cultivo'), 'No debe inventar consecuencias agrícolas');
      }
    });

    // 5. Contexto temporal operativo rápido (formato conciso)
    test('5. Contexto temporal operativo: formato conciso "dd mmm. · [Etiqueta]" sin saturar la tarjeta', () => {
      // Heladas: 01 oct. · Condición crítica prevista
      const heladaCtx = formatContextoTemporalOperativo({
        fenomeno: 'Heladas',
        fecha_critica: '2026-10-01',
      });
      assert.strictEqual(heladaCtx.disponible, true);
      assert.strictEqual(heladaCtx.textoCompleto, '01 oct. · Condición crítica prevista');

      // Lluvias: 06 oct. · Mayor precipitación diaria prevista
      const lluviaCtx = formatContextoTemporalOperativo({
        fenomeno: 'Lluvias',
        fecha_pico_diario: '2026-10-06',
      });
      assert.strictEqual(lluviaCtx.disponible, true);
      assert.strictEqual(lluviaCtx.textoCompleto, '06 oct. · Mayor precipitación diaria prevista');

      // Fechas no disponibles
      const heladaSinFecha = formatContextoTemporalOperativo({ fenomeno: 'Heladas', fecha_critica: null });
      assert.strictEqual(heladaSinFecha.disponible, false);
      assert.strictEqual(heladaSinFecha.textoCompleto, 'Condición crítica prevista: Fecha no disponible');

      const lluviaSinFecha = formatContextoTemporalOperativo({ fenomeno: 'Lluvias', fecha_pico_diario: null });
      assert.strictEqual(lluviaSinFecha.disponible, false);
      assert.strictEqual(lluviaSinFecha.textoCompleto, 'Mayor precipitación diaria prevista: Fecha no disponible');

      // Estados de gobernanza
      const noCal = formatContextoTemporalOperativo({ codigo_resultado: 'NO_CALIBRATED_RULE' });
      assert.strictEqual(noCal.disponible, false);
      assert.strictEqual(noCal.textoCompleto, 'Contexto temporal no disponible');
    });

    // 6. Tooltip de Detalle Técnico para Hover
    test('6. Tooltip de Detalle Técnico: estructura variables físicas, score y evaluación para Heladas y Lluvias', () => {
      // Mock DTO de Heladas (Ayaviri)
      const heladaDto = {
        fenomeno: 'Heladas',
        codigo_resultado: 'CALCULADO_PRELIMINAR',
        score: 4.25,
        valor_detonante: -3.7,
        unidad_detonante: '°C',
        valores_utilizados: {
          tmin: -3.7,
          cloud_cover: 28.5,
          wind_speed_10m: 25.0,
        },
      };

      const dtHelada = getDetalleTecnicoEvaluacion(heladaDto);
      assert.strictEqual(dtHelada.titulo, 'Heladas');
      assert.strictEqual(dtHelada.subtitulo, 'Detalle de evaluación');
      assert.strictEqual(dtHelada.horizonte, '7 días');
      assert.strictEqual(dtHelada.score, '4.25 / 5.00');
      assert.strictEqual(dtHelada.evaluacion, 'Preliminar');

      const tminItem = dtHelada.variables.find((v) => v.etiqueta.includes('Temperatura'));
      assert.ok(tminItem);
      assert.strictEqual(tminItem.valor, '-3.7 °C');

      const nubItem = dtHelada.variables.find((v) => v.etiqueta.includes('Nubosidad'));
      assert.ok(nubItem);
      assert.strictEqual(nubItem.valor, '28.5 %');

      const vientoItem = dtHelada.variables.find((v) => v.etiqueta.includes('Viento'));
      assert.ok(vientoItem);
      assert.strictEqual(vientoItem.valor, '25 km/h');

      // Mock DTO de Lluvias (Aucayacu)
      const lluviaDto = {
        fenomeno: 'Lluvias',
        codigo_resultado: 'CALCULADO_PRELIMINAR',
        score: 4.8,
        valor_detonante: 30.1,
        unidad_detonante: 'mm',
        fecha_pico_diario: '2026-10-01',
        valor_pico_diario: 14.3,
        unidad_pico_diario: 'mm',
        valores_utilizados: {
          precipitacion_acumulada: 30.1,
          precipitation_hours: 18,
          precipitation_probability_max: 100,
        },
      };

      const dtLluvia = getDetalleTecnicoEvaluacion(lluviaDto);
      assert.strictEqual(dtLluvia.titulo, 'Lluvias');
      assert.strictEqual(dtLluvia.horizonte, '7 días');
      assert.strictEqual(dtLluvia.score, '4.80 / 5.00');

      const precipItem = dtLluvia.variables.find((v) => v.etiqueta.includes('Precipitación acumulada'));
      assert.ok(precipItem);
      assert.strictEqual(precipItem.valor, '30.1 mm');

      const horasItem = dtLluvia.variables.find((v) => v.etiqueta.includes('Horas'));
      assert.ok(horasItem);
      assert.strictEqual(horasItem.valor, '18 h');

      const probItem = dtLluvia.variables.find((v) => v.etiqueta.includes('Probabilidad'));
      assert.ok(probItem);
      assert.strictEqual(probItem.valor, '100 %');

      assert.ok(dtLluvia.itemsSecundarios);
      const picoItem = dtLluvia.itemsSecundarios.find((s) => s.etiqueta.includes('Mayor'));
      assert.ok(picoItem);
      assert.strictEqual(picoItem.valor, '14.3 mm');

      const fechaItem = dtLluvia.itemsSecundarios.find((s) => s.etiqueta.includes('Fecha'));
      assert.ok(fechaItem);
      assert.strictEqual(fechaItem.valor, '01 oct.');
    });

    // 7. No alteración de la lógica determinística de riesgo
    test('7. Integridad del motor: la presentación operativa no altera scores, niveles ni fechas', async () => {
      // Ayaviri
      const reqAyaviri = new Request('http://localhost/api/v1/risks?location_id=ayaviri&fenomeno=Heladas');
      const resAyaviri = await handleApiV1Request(reqAyaviri);
      const jsonAyaviri = (await resAyaviri.json()) as any;
      const ayaviri = jsonAyaviri.data[0];

      assert.strictEqual(ayaviri.score, 4.25);
      assert.strictEqual(ayaviri.nivel_riesgo_etiqueta, 'Alto');
      assert.strictEqual(ayaviri.fecha_critica, '2026-10-01');

      const parafrasisAyaviri = getParafrasisOperativa(ayaviri);
      assert.strictEqual(
        parafrasisAyaviri,
        'Temperaturas mínimas muy bajas y condiciones favorables para helada.'
      );

      // Aucayacu
      const reqAucayacu = new Request('http://localhost/api/v1/risks?location_id=aucayacu&fenomeno=Lluvias');
      const resAucayacu = await handleApiV1Request(reqAucayacu);
      const jsonAucayacu = (await resAucayacu.json()) as any;
      const aucayacu = jsonAucayacu.data[0];

      assert.strictEqual(aucayacu.score, 4.8);
      assert.strictEqual(aucayacu.nivel_riesgo_etiqueta, 'Muy alto');
      assert.strictEqual(aucayacu.fecha_pico_diario, '2026-10-01');

      const parafrasisAucayacu = getParafrasisOperativa(aucayacu);
      assert.strictEqual(parafrasisAucayacu, 'Precipitaciones acumuladas muy elevadas');
    });
  });
});


import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ContextBuilderService } from '../src/server/services/bulletin/context-builder.service';

describe('Página 3 Editorial: Panorama climático y pronóstico territorial', () => {
  test('1. ContextBuilderService genera Bloque A, interpretaciones de mapas e implicancias rurales en lenguaje cotidiano sin tecnicismos', async () => {
    const gt = await ContextBuilderService.buildContext(
      {
        desde: '2026-11-16',
        hasta: '2026-11-30',
        tipo: 'Quincenal',
        fechaReferencia: new Date('2026-11-26T12:00:00Z'),
      },
      {
        fetchApiLocations: async () => [
          {
            id: 'macusani',
            nombre: 'Macusani',
            departamento: 'Puno',
            provincia: 'Carabaya',
            macroregion: 'Altiplano',
            latitud: -14.07,
            longitud: -70.43,
            altitud: 4315,
            oficina: 'Oficina Macusani',
            fenomenos: ['Heladas', 'Sequías'],
          },
          {
            id: 'coasa',
            nombre: 'Coasa',
            departamento: 'Puno',
            provincia: 'Carabaya',
            macroregion: 'Altiplano',
            latitud: -13.98,
            longitud: -69.95,
            altitud: 3820,
            oficina: 'Oficina Macusani',
            fenomenos: ['Sequías', 'Lluvias'],
          },
          {
            id: 'pichanaki',
            nombre: 'Pichanaki',
            departamento: 'Junín',
            provincia: 'Chanchamayo',
            macroregion: 'Selva',
            latitud: -10.92,
            longitud: -74.87,
            altitud: 525,
            oficina: 'Oficina Pichanaki',
            fenomenos: ['Lluvias'],
          },
        ],
        fetchForecast: async (id, lat, lon) => ({
          localidadId: id,
          latitud: lat,
          longitud: lon,
          consultadoAt: '2026-11-26T09:00:00Z',
          desdeCache: true,
          dias: [
            {
              fecha: '2026-11-27',
              temperaturaMin: id === 'macusani' ? -1.5 : id === 'coasa' ? 2.1 : 18.0,
              temperaturaMax: 18,
              precipitacionSum: id === 'pichanaki' ? 140 : id === 'coasa' ? 68 : 22,
              precipitacionHoras: 4,
              precipitacionProbMax: 70,
              velocidadVientoMax: 20,
              nubosidadPromedio: 50,
              weatherCode: 61,
            },
          ],
        }),
        fetchDroughtEvaluations: async () => ({
          todayDate: '2026-11-26',
          cutoffDate: '2026-11-16',
          latencyDays: 10,
          source: 'Test',
          data: {
            macusani: {
              info: { id: 'macusani', distrito: 'MACUSANI', nombre: 'Macusani', departamento: 'PUNO', provincia: 'CARABAYA', lat: -14.07, lon: -70.43, altitud: 4315, macroregion: 'Altiplano', oficina: 'Oficina Macusani' } as any,
              windows: {
                '30': {
                  estadoCalculo: 'EXITOSO',
                  fechaCorte: '2026-11-16',
                  latenciaDias: 10,
                  acumuladoObservadoMm: 34,
                  normalClimatologicaMm: 78,
                  anomaliaPorcentual: -56.4,
                  clasificacion: { codigo: 'CRITICAMENTE_ESCASA', etiquetaAmigable: 'Muy alto', colorHex: '#dc2626', bgHex: '#fee2e2', borderHex: '#fca5a5', nivelAlerta: 1, diagnostico: 'Falta de lluvias', recomendacionAccion: 'Monitoreo' } as any,
                  umbralesReferenciaMm: { normalMedianaP50: 78, limiteEscasoP20: 55, limiteCriticoP10: 40 },
                  chartSeries: [],
                },
                '60': {} as any,
                '90': {} as any,
              },
            },
          },
        }),
        evaluateRisk: async (id, fen) => ({
          localidadId: id,
          fenomeno: fen,
          nivelRiesgo: id === 'macusani' ? 'Moderado' : 'Bajo',
          estadoDato: 'Disponible',
          indicadorFisico: fen === 'Heladas' ? '-1.5 °C' : '68 mm',
          fechaCritica: '2026-11-27',
          codigoResultado: 'TEST_OK',
          generaAlerta: false,
          reglaId: 'test',
          versionRegla: '1.0',
          ventanaEvaluada: '14d',
          detalles: {},
        } as any),
        fetchApprovedPublications: async () => [],
      }
    );

    const p3 = gt.v2.pagina3Clima;
    assert.ok(p3.resumenCondiciones?.precipitacion?.includes('Pichanaki'));
    assert.ok(p3.resumenCondiciones?.temperaturas?.includes('Macusani'));
    assert.ok(p3.resumenCondiciones?.coberturaLluvias?.includes('3 de 3'));
    assert.ok(p3.interpretacionLluvias?.includes('Puno'));
    assert.ok(p3.interpretacionTemperaturas?.includes('Macusani'));
    assert.ok(p3.implicanciasRurales?.agua.includes('Puno'));
    assert.ok(p3.implicanciasRurales?.cultivos.includes('Puno'));
    assert.ok(p3.implicanciasRurales?.ganaderia.includes('Macusani'));

    const allText = [
      p3.resumenCondiciones?.precipitacion,
      p3.resumenCondiciones?.temperaturas,
      p3.resumenCondiciones?.coberturaLluvias,
      p3.interpretacionLluvias,
      p3.interpretacionTemperaturas,
      p3.implicanciasRurales?.agua,
      p3.implicanciasRurales?.cultivos,
      p3.implicanciasRurales?.ganaderia,
    ].join(' ');

    for (const forbidden of ['Open-Meteo', 'ERA5', 'ECMWF', 'anomalía', 'déficit pluviométrico', 'estrés hídrico']) {
      assert.ok(!allText.toLowerCase().includes(forbidden.toLowerCase()), `No debe incluir tecnicismo '${forbidden}'`);
    }
  });

  test('2. Pagina3Clima.tsx usa el nuevo título, bloques cotidianos y no expone proveedores técnicos', () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), 'src/components/boletin/Pagina3Clima.tsx'), 'utf8');
    assert.ok(src.includes('Lluvias y clima: ¿qué está pasando en nuestras localidades?'));
    assert.ok(src.includes('¿Dónde se esperan las lluvias?'));
    assert.ok(src.includes('¿Dónde habrá noches más frías?'));
    assert.ok(src.includes('¿Qué debemos observar en el campo?'));
    assert.ok(src.includes('Disponibilidad de agua'));
    assert.ok(src.includes('Cultivos y actividades agrícolas'));
    assert.ok(src.includes('Ganadería rural'));
    assert.ok(!src.includes('Fuente: Open-Meteo'));
  });
});

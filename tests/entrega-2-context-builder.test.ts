/**
 * Suite de Pruebas de Integración y Trazabilidad — Entrega 2: ContextBuilderService
 *
 * Verifica:
 * 1. Consolidación de las 29 localidades únicas y su asignación por fenómeno (sin duplicados).
 * 2. Contraste de datos meteorológicos Open-Meteo (14d), ERA5 Sequías (30/60/90d) y ClimateRiskEngine.
 * 3. Coherencia de fechas entre metadatos y las cinco páginas.
 * 4. Bloqueo de recomendaciones sin aprobación técnica e institucional verificable.
 * 5. Manejo explícito de datos faltantes ("Sin datos" / "No calibrado" / "N/D").
 * 6. Correspondencia exacta de coordenadas y variables en estacionesMapa de Página 3.
 */

import { describe, test } from "node:test";
import assert from "node:assert";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  ContextBuilderService,
  verifyRecommendationApproval,
  type ContextBuilderDeps,
} from "../src/server/services/bulletin/context-builder.service";
import { ClimateRiskEngine } from "../src/server/services/climate-risk-engine";
import { DROUGHT_ERA5_DATA } from "../src/data/drought-era5-data";
import type { LocationDTO } from "../src/lib/api/types";
import { Pagina3Clima } from "../src/components/boletin/Pagina3Clima";
import { Pagina4ImpactoAgro } from "../src/components/boletin/Pagina4ImpactoAgro";
import type { Boletin } from "../src/lib/boletines-store";

/**
 * 15 localidades base de API (Heladas / Lluvias); `ayaviri` coincide con Sequías (ERA5),
 * por lo que al unir con las 15 localidades de Sequías se consolidan exactamente 29 únicas.
 */
const MOCK_15_API_LOCATIONS: LocationDTO[] = [
  { id: "ayaviri", nombre: "Ayaviri", slug: "ayaviri", departamento: "Puno", provincia: "Melgar", distrito: "Ayaviri", latitud: -14.88, longitud: -70.59, altitud: 3918, altitud_estado: "Validada", zona: "Sur: Altiplano", oficina: "Oficina Ayaviri", fenomeno_principal: "Heladas", fenomeno_secundario: null },
  { id: "azangaro", nombre: "Azángaro", slug: "azangaro", departamento: "Puno", provincia: "Azángaro", distrito: "Azángaro", latitud: -14.91, longitud: -70.19, altitud: 3859, altitud_estado: "Validada", zona: "Sur: Altiplano", oficina: "Oficina Azángaro", fenomeno_principal: "Heladas", fenomeno_secundario: null },
  { id: "asillo", nombre: "Asillo", slug: "asillo", departamento: "Puno", provincia: "Azángaro", distrito: "Asillo", latitud: -14.79, longitud: -70.35, altitud: 3909, altitud_estado: "Validada", zona: "Sur: Altiplano", oficina: "Oficina Asillo", fenomeno_principal: "Heladas", fenomeno_secundario: null },
  { id: "los_morochucos", nombre: "Los Morochucos", slug: "los_morochucos", departamento: "Ayacucho", provincia: "Cangallo", distrito: "Los Morochucos", latitud: -13.55, longitud: -74.19, altitud: 3330, altitud_estado: "Validada", zona: "Centro", oficina: "Oficina Los Morochucos", fenomeno_principal: "Heladas", fenomeno_secundario: null },
  { id: "pampas", nombre: "Pampas", slug: "pampas", departamento: "Huancavelica", provincia: "Tayacaja", distrito: "Pampas", latitud: -12.39, longitud: -74.86, altitud: 3276, altitud_estado: "Validada", zona: "Centro", oficina: "Oficina Pampas", fenomeno_principal: "Lluvias", fenomeno_secundario: null },
  { id: "jauja", nombre: "Jauja", slug: "jauja", departamento: "Junín", provincia: "Jauja", distrito: "Jauja", latitud: -11.77, longitud: -75.50, altitud: 3390, altitud_estado: "Validada", zona: "Centro", oficina: "Oficina Jauja", fenomeno_principal: "Lluvias", fenomeno_secundario: null },
  { id: "tarma", nombre: "Tarma", slug: "tarma", departamento: "Junín", provincia: "Tarma", distrito: "Tarma", latitud: -11.42, longitud: -75.68, altitud: 3053, altitud_estado: "Validada", zona: "Centro", oficina: "Oficina Tarma", fenomeno_principal: "Lluvias", fenomeno_secundario: null },
  { id: "panao", nombre: "Panao", slug: "panao", departamento: "Huánuco", provincia: "Pachitea", distrito: "Panao", latitud: -9.89, longitud: -75.99, altitud: 2560, altitud_estado: "Validada", zona: "Centro", oficina: "Oficina Panao", fenomeno_principal: "Lluvias", fenomeno_secundario: null },
  { id: "aucayacu", nombre: "Aucayacu", slug: "aucayacu", departamento: "Huánuco", provincia: "Leoncio Prado", distrito: "José Crespo y Castillo", latitud: -8.93, longitud: -76.11, altitud: 540, altitud_estado: "Validada", zona: "Selva Alta", oficina: "Oficina Aucayacu", fenomeno_principal: "Lluvias", fenomeno_secundario: null },
  { id: "jaen", nombre: "Jaén", slug: "jaen", departamento: "Cajamarca", provincia: "Jaén", distrito: "Jaén", latitud: -5.70, longitud: -78.80, altitud: 729, altitud_estado: "Validada", zona: "Norte: Selva", oficina: "Oficina Jaén", fenomeno_principal: "Lluvias", fenomeno_secundario: null },
  { id: "san_miguel", nombre: "San Miguel", slug: "san_miguel", departamento: "Cajamarca", provincia: "San Miguel", distrito: "San Miguel", latitud: -7.00, longitud: -78.85, altitud: 2620, altitud_estado: "Validada", zona: "Norte", oficina: "EOB San Miguel", fenomeno_principal: "Lluvias", fenomeno_secundario: null },
  { id: "pichanaki", nombre: "Pichanaki", slug: "pichanaki", departamento: "Junín", provincia: "Chanchamayo", distrito: "Pichanaki", latitud: -10.92, longitud: -74.87, altitud: 525, altitud_estado: "Validada", zona: "Selva Central", oficina: "Oficina Pichanaki", fenomeno_principal: "Lluvias", fenomeno_secundario: null },
  { id: "satipo", nombre: "Satipo", slug: "satipo", departamento: "Junín", provincia: "Satipo", distrito: "Satipo", latitud: -11.25, longitud: -74.63, altitud: 632, altitud_estado: "Validada", zona: "Selva Central", oficina: "Oficina Satipo", fenomeno_principal: "Lluvias", fenomeno_secundario: null },
  { id: "huancayo", nombre: "Huancayo", slug: "huancayo", departamento: "Junín", provincia: "Huancayo", distrito: "Huancayo", latitud: -12.06, longitud: -75.20, altitud: 3259, altitud_estado: "Validada", zona: "Centro", oficina: "Oficina Huancayo", fenomeno_principal: "Heladas", fenomeno_secundario: null },
  { id: "huancavelica", nombre: "Huancavelica", slug: "huancavelica", departamento: "Huancavelica", provincia: "Huancavelica", distrito: "Huancavelica", latitud: -12.78, longitud: -74.97, altitud: 3676, altitud_estado: "Validada", zona: "Centro", oficina: "Oficina Huancavelica", fenomeno_principal: "Heladas", fenomeno_secundario: null },
  { id: "oxapampa", nombre: "Oxapampa", slug: "oxapampa", departamento: "Pasco", provincia: "Oxapampa", distrito: "Oxapampa", latitud: -10.57, longitud: -75.40, altitud: 1814, altitud_estado: "Validada", zona: "Selva Central", oficina: "Oficina Oxapampa", fenomeno_principal: "Lluvias", fenomeno_secundario: null },
  { id: "quillabamba", nombre: "Quillabamba", slug: "quillabamba", departamento: "Cusco", provincia: "La Convención", distrito: "Santa Ana", latitud: -12.87, longitud: -72.69, altitud: 1050, altitud_estado: "Validada", zona: "Selva Sur", oficina: "Oficina Quillabamba", fenomeno_principal: "Lluvias", fenomeno_secundario: null },
];

function buildMockForecast(id: string, lat: number, lon: number, dias: number) {
  const isAyaviri = id === "ayaviri";
  const isAucayacu = id === "aucayacu";
  return {
    localidadId: id,
    latitud: lat,
    longitud: lon,
    consultadoAt: "2026-11-05T12:00:00Z",
    desdeCache: false,
    dias: Array.from({ length: dias }, (_, idx) => {
      const dayNum = String(idx + 5).padStart(2, "0");
      return {
        fecha: `2026-11-${dayNum}`,
        temperaturaMin: isAyaviri ? (idx === 2 ? -3.2 : -1.0) : 4.5,
        temperaturaMax: isAucayacu ? 30.0 : 16.0,
        precipitacionSum: isAucayacu ? 12.0 : 1.5,
        precipitacionHoras: isAucayacu ? 6 : 1,
        precipitacionProbMax: isAucayacu ? 85 : 30,
        velocidadVientoMax: isAyaviri ? 39 : 18,
        nubosidadPromedio: 45,
        weatherCode: 3,
      };
    }),
  };
}

function buildDeps(overrides?: Partial<ContextBuilderDeps>): ContextBuilderDeps {
  return {
    fetchApiLocations: async () => MOCK_15_API_LOCATIONS,
    fetchDroughtEvaluations: async () => ({
      todayDate: "2026-11-05",
      cutoffDate: "2026-10-21",
      latencyDays: 10,
      source: "ECMWF ERA5 (Dataset consolidado)",
      data: DROUGHT_ERA5_DATA,
    }),
    fetchForecast: async (id, lat, lon, dias) => {
      if (id === "satipo") return null; // Simula localidad sin dato Open-Meteo
      return buildMockForecast(id, lat, lon, dias);
    },
    evaluateRisk: async (id, fen, pron) => {
      if (id === "huancavelica") {
        // Simula retorno de ClimateRiskEngine cuando no hay regla calibrada
        return ClimateRiskEngine.evaluateRisk({
          locationId: id,
          fenomeno: fen,
          pronostico: pron,
          regla: null,
        });
      }
      // Regla calibrada real ejecutada con ClimateRiskEngine sin modificarlo
      return ClimateRiskEngine.evaluateRisk({
        locationId: id,
        fenomeno: fen,
        pronostico: pron,
        regla: {
          id: "reg-test",
          codigoRegla: fen === "Heladas" ? "HEL-TEST" : "LLU-TEST",
          fenomeno: fen,
          version: 1,
          estadoCalibracion: "Calibrado",
          variables: [
            {
              id: "v1",
              variableNombre: fen === "Heladas" ? "temperaturaMin" : "precipitacionSum",
              variableOpenMeteo: fen === "Heladas" ? "temperature_2m_min" : "precipitation_sum",
              peso: 1,
              unidad: fen === "Heladas" ? "°C" : "mm",
            },
          ],
          umbrales: [
            {
              id: "u1",
              localidadId: id,
              variableNombre: fen === "Heladas" ? "temperaturaMin" : "precipitacionSum",
              puntaje: fen === "Heladas" ? 5 : 4,
              operador: fen === "Heladas" ? "<" : ">=",
              valorMin: fen === "Heladas" ? null : 50,
              valorMax: fen === "Heladas" ? -2.0 : null,
              etiquetaRango: "Crítico",
            },
            {
              id: "u2",
              localidadId: id,
              variableNombre: fen === "Heladas" ? "temperaturaMin" : "precipitacionSum",
              puntaje: 2,
              operador: fen === "Heladas" ? ">=" : "<",
              valorMin: fen === "Heladas" ? -2.0 : null,
              valorMax: fen === "Heladas" ? null : 50,
              etiquetaRango: "Moderado/Bajo",
            },
          ],
        },
      });
    },
    verifiedApprovalIds: new Set(["REC-H-001", "REC-S-001"]),
    ...overrides,
  };
}

describe("Entrega 2: ContextBuilderService con datos reales y trazabilidad", () => {
  test("1. Consolida exactamente 29 localidades únicas con asignación por fenómeno y sin duplicados", async () => {
    const gt = await ContextBuilderService.buildContext(
      {
        desde: "2026-11-01",
        hasta: "2026-11-15",
        fechaReferencia: new Date("2026-11-05T12:00:00Z"),
        diasPronostico: 14,
      },
      buildDeps()
    );

    const { cobertura } = gt.v2.metadatos;
    assert.strictEqual(cobertura.totalEvaluadas, 29);
    assert.strictEqual(cobertura.localidadesEvaluadas.length, 29);

    const ids = cobertura.localidadesEvaluadas.map((l) => l.localidadId);
    assert.strictEqual(new Set(ids).size, 29, "No debe haber IDs duplicados");

    const ayaviri = cobertura.localidadesEvaluadas.find((l) => l.localidadId === "ayaviri");
    assert.ok(ayaviri, "Ayaviri debe estar presente");
    assert.deepStrictEqual(ayaviri.fenomenosAsignados, ["Heladas", "Sequías"]);

    const satipo = cobertura.localidadesEvaluadas.find((l) => l.localidadId === "satipo");
    assert.strictEqual(satipo?.estadoDato, "Sin datos");

    const huancavelica = cobertura.localidadesEvaluadas.find((l) => l.localidadId === "huancavelica");
    assert.strictEqual(huancavelica?.estadoDato, "No calibrado");
  });

  test("2. Contrasta métricas Open-Meteo (14d), ERA5 Sequías (30/60/90d) y ClimateRiskEngine", async () => {
    const gt = await ContextBuilderService.buildContext(
      {
        desde: "2026-11-01",
        hasta: "2026-11-15",
        fechaReferencia: new Date("2026-11-05T12:00:00Z"),
        diasPronostico: 14,
      },
      buildDeps()
    );

    const kpiTmin = gt.v2.pagina2Ejecutivo.kpis.find((k) => k.id === "tmin");
    assert.strictEqual(kpiTmin?.valor, "-3.2 °C");
    assert.ok(kpiTmin?.localidad.includes("Ayaviri"));

    const ayaviriMapa = gt.v2.pagina3Clima.estacionesMapa.find((e) => e.localidadId === "ayaviri");
    assert.strictEqual(ayaviriMapa?.tmin14d, -3.2);
    assert.strictEqual(ayaviriMapa?.ppt14dMm, 21.0); // 14 * 1.5 mm

    const macusaniFila = gt.v2.pagina4Impacto.filasTerritoriales.find(
      (f) => f.localidadId === "macusani"
    );
    const macusaniEra5 = DROUGHT_ERA5_DATA["macusani"]!;
    assert.strictEqual(
      macusaniFila?.indicadorFisico.includes(`${macusaniEra5.windows["30"].anomaliaPorcentual}%`),
      true
    );
  });

  test("3. Valida coherencia de fechas entre las cinco páginas y vigencia de comunicados", async () => {
    const gt = await ContextBuilderService.buildContext(
      {
        desde: "2026-11-01",
        hasta: "2026-11-15",
        fechaReferencia: new Date("2026-11-05T12:00:00Z"),
        diasPronostico: 14,
      },
      buildDeps()
    );

    assert.strictEqual(gt.v2.metadatos.periodoEditorial.desde, "2026-11-01");
    assert.strictEqual(gt.v2.metadatos.periodoEditorial.hasta, "2026-11-15");
    assert.strictEqual(gt.v2.metadatos.horizontePronostico.dias, 14);
    assert.strictEqual(gt.v2.pagina1Portada.subtituloPeriodo, "2026-11-01 al 2026-11-15");

    // Aviso SENAMHI N° 222 venció el 2026-10-24 respecto al 2026-11-05 -> debe marcarse Requiere revision
    const senamhiPub = gt.v2.pagina5Actualidad.noticias.find((n) => n.id === "pub-senamhi-222");
    assert.strictEqual(senamhiPub?.estadoRevision, "Requiere revision");

    // ENFEN sin vencimiento definido por fuente conserva vigenciaFuente === null
    assert.strictEqual(gt.v2.pagina3Clima.bloqueEnfen?.vigenciaFuente, null);
    assert.strictEqual(gt.v2.pagina3Clima.bloqueEnfen?.estadoRevision, "Vigente");
  });

  test("4. Bloquea publicación de recomendaciones sin aprobación técnica/institucional verificable", async () => {
    const emptyRegistry = new Set<string>(); // Ninguna aprobación verificada en registro
    const gt = await ContextBuilderService.buildContext(
      {
        desde: "2026-11-01",
        hasta: "2026-11-15",
        fechaReferencia: new Date("2026-11-05T12:00:00Z"),
      },
      buildDeps({ verifiedApprovalIds: emptyRegistry })
    );

    assert.ok(gt.v2.pagina4Impacto.filasTerritoriales.length > 0);
    for (const fila of gt.v2.pagina4Impacto.filasTerritoriales) {
      assert.strictEqual(fila.estadoAprobacionRecomendacion, "Pendiente de aprobacion");
      assert.strictEqual(fila.recomendacionId, null);
      assert.strictEqual(fila.recomendacionAprobada, null);
      assert.strictEqual(fila.narrativaRecomendacion, null);
    }

    const boletin: Boletin = {
      id: "b-test",
      numero: gt.v2.pagina1Portada.numeroEdicion,
      titulo: gt.v2.pagina1Portada.titular,
      fecha: gt.v2.metadatos.fechaCorteDatos,
      generado: gt.v2.metadatos.fechaCorteDatos,
      estado: "Borrador",
      autor: "Sistema",
      contenido: gt.contenidoBaseCompleto,
    };

    const html4 = renderToStaticMarkup(React.createElement(Pagina4ImpactoAgro, { boletin }));
    assert.ok(html4.includes("Pendiente de validación técnica"));

    // Sin fuente institucional conectada (verifiedApprovalIds omitido), todas deben quedar pendientes
    const depsSinRegistro = buildDeps();
    delete depsSinRegistro.verifiedApprovalIds;
    const gtSinRegistro = await ContextBuilderService.buildContext(
      {
        desde: "2026-11-01",
        hasta: "2026-11-15",
        fechaReferencia: new Date("2026-11-05T12:00:00Z"),
      },
      depsSinRegistro
    );
    assert.ok(gtSinRegistro.v2.pagina4Impacto.filasTerritoriales.length > 0);
    for (const fila of gtSinRegistro.v2.pagina4Impacto.filasTerritoriales) {
      assert.strictEqual(fila.estadoAprobacionRecomendacion, "Pendiente de aprobacion");
      assert.strictEqual(fila.recomendacionId, null);
      assert.strictEqual(fila.recomendacionAprobada, null);
    }

    // Verificar también helper directo
    const check = verifyRecommendationApproval(null, emptyRegistry);
    assert.strictEqual(check.approved, false);
  });

  test("5. Datos faltantes se identifican como Sin datos / N/D y mapas reflejan coordenadas reales", async () => {
    const gt = await ContextBuilderService.buildContext(
      {
        desde: "2026-11-01",
        hasta: "2026-11-15",
        fechaReferencia: new Date("2026-11-05T12:00:00Z"),
      },
      buildDeps()
    );

    const satipoMapa = gt.v2.pagina3Clima.estacionesMapa.find((e) => e.localidadId === "satipo");
    assert.ok(satipoMapa);
    assert.strictEqual(satipoMapa.lat, -11.25);
    assert.strictEqual(satipoMapa.lng, -74.63);
    assert.strictEqual(satipoMapa.tmin14d, null);
    assert.strictEqual(satipoMapa.ppt14dMm, null);

    const boletin: Boletin = {
      id: "b-test-map",
      numero: gt.v2.pagina1Portada.numeroEdicion,
      titulo: gt.v2.pagina1Portada.titular,
      fecha: gt.v2.metadatos.fechaCorteDatos,
      generado: gt.v2.metadatos.fechaCorteDatos,
      estado: "Borrador",
      autor: "Sistema",
      contenido: gt.contenidoBaseCompleto,
    };

    const html3 = renderToStaticMarkup(React.createElement(Pagina3Clima, { boletin }));
    assert.ok(html3.includes("Satipo"));
    assert.ok(html3.includes("(N/D)"));
    assert.ok(html3.includes("Cobertura: 29 estaciones en contrato"));
  });
});

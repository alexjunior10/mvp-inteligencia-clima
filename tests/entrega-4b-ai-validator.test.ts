/**
 * Suite de Pruebas — Entregable 4B: AIResponseValidator basado en evidencias
 */

import { describe, test } from "node:test";
import assert from "node:assert";
import { AIResponseValidator } from "../src/server/services/bulletin/ai-validator.service";
import { ContextBuilderService } from "../src/server/services/bulletin/context-builder.service";
import { normalizeExternalPublication } from "../src/server/services/bulletin/source-normalizer";
import { DROUGHT_ERA5_DATA } from "../src/data/drought-era5-data";
import type { LocationDTO } from "../src/lib/api/types";
import { ClimateRiskEngine } from "../src/server/services/climate-risk-engine";
import type { PublicationAIEvaluation } from "../src/server/services/bulletin/gemini.service";

async function buildGroundTruth2Locs() {
  const apiLocs: LocationDTO[] = [
    {
      id: "ayaviri",
      nombre: "Ayaviri",
      slug: "ayaviri",
      departamento: "Puno",
      provincia: "Melgar",
      distrito: "Ayaviri",
      latitud: -14.88,
      longitud: -70.59,
      altitud: 3918,
      altitud_estado: "Validada",
      zona: "Sur: Altiplano",
      oficina: "Oficina Ayaviri",
      fenomeno_principal: "Heladas",
      fenomeno_secundario: null,
    },
  ];
  return ContextBuilderService.buildContext(
    {
      desde: "2026-11-01",
      hasta: "2026-11-15",
      fechaReferencia: new Date("2026-11-05T12:00:00Z"),
      diasPronostico: 14,
    },
    {
      fetchApiLocations: async () => apiLocs,
      fetchDroughtEvaluations: async () => ({
        todayDate: "2026-11-05",
        cutoffDate: "2026-10-21",
        latencyDays: 10,
        source: "ECMWF ERA5",
        data: { ayaviri: DROUGHT_ERA5_DATA["ayaviri"]! },
      }),
      fetchForecast: async (id, lat, lon, dias) => ({
        localidadId: id,
        latitud: lat,
        longitud: lon,
        consultadoAt: "2026-11-05T12:00:00Z",
        desdeCache: false,
        dias: Array.from({ length: dias }, (_, i) => ({
          fecha: `2026-11-${String(i + 5).padStart(2, "0")}`,
          temperaturaMin: -2.8,
          temperaturaMax: 15.0,
          precipitacionSum: 2.0,
          precipitacionHoras: 1,
          precipitacionProbMax: 20,
          velocidadVientoMax: 35,
          nubosidadPromedio: 30,
          weatherCode: 1,
        })),
      }),
      evaluateRisk: async (id, fen, pron) =>
        ClimateRiskEngine.evaluateRisk({
          locationId: id,
          fenomeno: fen,
          pronostico: pron,
          regla: {
            id: "r1",
            codigoRegla: "HEL-1",
            fenomeno: fen,
            version: 1,
            estadoCalibracion: "Calibrado",
            variables: [
              {
                id: "v1",
                variableNombre: "temperaturaMin",
                variableOpenMeteo: "temperature_2m_min",
                peso: 1,
                unidad: "°C",
              },
            ],
            umbrales: [
              {
                id: "u1",
                localidadId: id,
                variableNombre: "temperaturaMin",
                puntaje: 5,
                operador: "<",
                valorMin: null,
                valorMax: -2.0,
                etiquetaRango: "Crítico",
              },
            ],
          },
        }),
    }
  );
}

describe("Entregable 4B: AIResponseValidator basado en evidencias", () => {
  test("1. Detecta y restaura cifras sin respaldo, localidades no evaluadas y contradicciones de criticidad", async () => {
    const gt = await buildGroundTruth2Locs();
    const raw = structuredClone(gt.contenidoBaseCompleto);

    // 1) Cifra inventada (-12.5 °C no existe en GroundTruthContext)
    raw.v2!.pagina1Portada.titular = "Helada extrema de -12.5 °C en el altiplano";
    // 2) Localidad no evaluada (Macusani no está en este GroundTruthContext)
    raw.v2!.pagina2Ejecutivo.sintesisPanorama = "Se reporta riesgo en Macusani durante el período.";
    // 3) Contradicción de criticidad (Ayaviri es Muy alto, el texto dice riesgo bajo)
    raw.v2!.pagina2Ejecutivo.directrizAgencias = "Ayaviri presenta riesgo bajo en este corte.";
    // 4) Recomendación no aprobada inyectada
    raw.v2!.pagina4Impacto.filasTerritoriales[0]!.narrativaRecomendacion = "Recomendación inventada";
    // 5) Crédito automático prohibido
    raw.v2!.pagina3Clima.resumenCondiciones!.temperaturas = "Se dispone aprobación automática de crédito.";

    const report = AIResponseValidator.validateAndSanitize(raw, gt);

    assert.strictEqual(report.esValido, false);
    assert.ok(report.camposRestaurados.includes("pagina1Portada.titular"));
    assert.ok(report.camposRestaurados.includes("pagina2Ejecutivo.sintesisPanorama"));
    assert.ok(report.camposRestaurados.includes("pagina2Ejecutivo.directrizAgencias"));
    assert.ok(report.camposRestaurados.includes("pagina3Clima.resumenCondiciones.temperaturas"));
    assert.strictEqual(
      report.contenidoSaneado.v2!.pagina1Portada.titular,
      gt.v2.pagina1Portada.titular
    );
    assert.strictEqual(
      report.contenidoSaneado.v2!.pagina4Impacto.filasTerritoriales[0]!.narrativaRecomendacion,
      null
    );
  });

  test("2. Acepta narrativa válida respaldada por evidencias reales del GroundTruthContext", async () => {
    const gt = await buildGroundTruth2Locs();
    const raw = structuredClone(gt.contenidoBaseCompleto);
    raw.v2!.pagina1Portada.titular = "Ayaviri registra mínima de -2.8 °C en pronóstico 14 días";

    const report = AIResponseValidator.validateAndSanitize(raw, gt, [
      { campo: "pagina1Portada.titular", fuente: "Open-Meteo", respaldo: "-2.8 °C" },
    ]);

    assert.strictEqual(report.esValido, true);
    assert.strictEqual(report.scoreIntegridad, 1);
    assert.strictEqual(
      report.contenidoSaneado.v2!.pagina1Portada.titular,
      "Ayaviri registra mínima de -2.8 °C en pronóstico 14 días"
    );
  });

  test("3. Bloquea artículo editorial presentado como alerta oficial o extrapolación de experiencia individual", () => {
    const pub = normalizeExternalPublication({
      institucionId: "agroperu_informa",
      institucionNombre: "AGROPERÚ Informa",
      titulo: "Testimonio de productor de papa en Cusco",
      enlaceOriginal: "https://www.agroperu.pe/ed-125.pdf#page=8",
      tipoDocumento: "Nota oficial",
      fechaPublicacion: "2026-11-20",
      ambitoTerritorial: "Cusco",
      resumenFuente: "Un productor de Cusco relata su experiencia adaptando fechas de siembra.",
      rawMetadata: {
        esFuenteEditorialEspecializada: true,
        numeroEdicion: "Edición N° 125",
        paginaInicio: 8,
        paginaFin: 8,
        categoriaTematica: "Experiencias de productores",
      },
    });

    const evalFakeAlert: PublicationAIEvaluation = {
      estado: "evaluada",
      clasificacionRelevancia: "Relevancia media",
      categoriaTematica: "Experiencias de productores",
      resumenContextualizado:
        "Alerta oficial de SENAMHI: afectación general a todos los productores del país.",
      trazabilidadDocumento: {
        institucion: "AGROPERÚ Informa",
        fechaPublicacion: "2026-11-20",
        titulo: pub.titulo,
        enlaceOriginal: pub.enlaceOriginal,
      },
      contentHashEvaluado: "h",
      modeloUtilizado: "gemini-flash-lite-latest",
      fechaGeneracion: "2026-11-24T12:00:00Z",
      esFallbackDeterministico: false,
    };

    const res = AIResponseValidator.validatePublicationEvaluation(evalFakeAlert, pub);
    assert.strictEqual(res.esValido, false);
    assert.ok(res.advertencias.length >= 2);
    assert.strictEqual(res.evaluacionSaneada.resumenContextualizado, pub.resumenFuente);
    assert.strictEqual(res.evaluacionSaneada.trazabilidadDocumento.numeroEdicion, "Edición N° 125");
    assert.strictEqual(res.evaluacionSaneada.trazabilidadDocumento.paginaInicio, 8);
  });
});

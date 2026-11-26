/**
 * Suite de Pruebas — Entregable 4A: GeminiService (Curación de publicaciones y redacción [G] v2)
 * Incluye respuestas simuladas, telemetría, idempotencia, casos adversariales y fallback determinístico.
 */

import { describe, test } from "node:test";
import assert from "node:assert";
import { GeminiService } from "../src/server/services/bulletin/gemini.service";
import { AIProviderService } from "../src/server/services/bulletin/ai-provider.service";
import { ContextBuilderService } from "../src/server/services/bulletin/context-builder.service";
import { normalizeExternalPublication } from "../src/server/services/bulletin/source-normalizer";
import { DROUGHT_ERA5_DATA } from "../src/data/drought-era5-data";
import type { LocationDTO } from "../src/lib/api/types";
import { ClimateRiskEngine } from "../src/server/services/climate-risk-engine";

function makeGeminiHttpOk(jsonPayload: unknown, promptTokens = 120, completionTokens = 80) {
  return new Response(
    JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify(jsonPayload) }] } }],
      usageMetadata: {
        promptTokenCount: promptTokens,
        candidatesTokenCount: completionTokens,
      },
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

async function buildSampleGroundTruth() {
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
          regla: null, // No calibrado -> y sin verifiedApprovalIds => Pendiente de aprobacion
        }),
    }
  );
}

describe("Entregable 4A: GeminiService curación y redacción controlada", () => {
  test("1. Evalúa artículo AGROPERÚ de alcance nacional, conserva edición/páginas, evita reprocesamiento y respeta OCR", async () => {
    const pubAgro = normalizeExternalPublication(
      {
        institucionId: "agroperu_informa",
        institucionNombre: "AGROPERÚ Informa",
        titulo: "Nuevas tasas de financiamiento agrario para campañas 2026-2027",
        enlaceOriginal: "https://www.agroperu.pe/wp-content/uploads/2026/11/ed-125.pdf#page=14",
        tipoDocumento: "Nota oficial",
        fechaPublicacion: "2026-11-20",
        ambitoTerritorial: "Nacional / Sectorial",
        resumenFuente: "Líneas de crédito rural y seguro agrario nacional.",
        rawMetadata: {
          esFuenteEditorialEspecializada: true,
          numeroEdicion: "Edición N° 125",
          paginaInicio: 14,
          paginaFin: 15,
          textoExtraido:
            "El sector agrario nacional accede a nuevas tasas preferenciales y cobertura de seguro agrario catastrófico para pequeños productores.",
          estadoExtraccion: "texto_completo",
        },
      },
      new Date("2026-11-23T12:00:00Z")
    );

    let fetchCalls = 0;
    const fakeFetch: typeof fetch = async () => {
      fetchCalls++;
      return makeGeminiHttpOk(
        {
          clasificacionRelevancia: "Alta relevancia",
          motivoClasificacion:
            "Aporta contexto nacional útil para Riesgos Crediticios y ADN sobre financiamiento agrario.",
          categoriaTematica: "Financiamiento y desarrollo rural",
          temas: ["crédito rural", "seguro agrario"],
          fenomenos: [],
          cultivosYActividades: ["pequeños productores"],
          territoriosMencionados: ["Nacional"],
          alcanceNacionalOSectorial: true,
          aporteRiesgosCrediticios: { util: true, motivo: "Referencia de tasas y cobertura catastrófica." },
          aporteADN: { util: true, motivo: "Contexto para orientación financiera prudente." },
          resumenContextualizado:
            "Según AGROPERÚ Informa (2026-11-20, Edición N° 125, págs. 14-15), el sector agrario nacional cuenta con nuevas líneas de crédito y seguro agrario.",
        },
        210,
        95
      );
    };

    const eval1 = await GeminiService.evaluatePublication(pubAgro, {
      apiKey: "test-key",
      model: "gemini-flash-lite-latest",
      fetchFn: fakeFetch,
    });

    assert.strictEqual(eval1.estado, "evaluada");
    assert.strictEqual(eval1.clasificacionRelevancia, "Alta relevancia");
    assert.strictEqual(eval1.alcanceNacionalOSectorial, true);
    assert.strictEqual(eval1.trazabilidadDocumento.numeroEdicion, "Edición N° 125");
    assert.strictEqual(eval1.trazabilidadDocumento.paginaInicio, 14);
    assert.strictEqual(eval1.trazabilidadDocumento.paginaFin, 15);
    assert.strictEqual(eval1.evidenciaDiferenciacion, "noticia_editorial");
    assert.strictEqual(eval1.tokensPrompt, 210);
    assert.strictEqual(eval1.tokensCompletion, 95);
    // Invariante: evaluación de Gemini nunca aprueba editorialmente la publicación
    assert.strictEqual(pubAgro.estadoRevision, "Pendiente");

    // Reejecución con la evaluación ya guardada -> no vuelve a invocar Gemini
    pubAgro.rawMetadata = { ...pubAgro.rawMetadata, evaluacionIa: eval1 };
    const eval2 = await GeminiService.evaluatePublication(pubAgro, {
      apiKey: "test-key",
      fetchFn: fakeFetch,
    });
    assert.strictEqual(fetchCalls, 1);
    assert.strictEqual(eval2.reprocesadoOmitido, true);

    // PDF que requiere OCR -> no invoca Gemini ni inventa texto
    const pubOcr = normalizeExternalPublication({
      institucionId: "agroperu_informa",
      titulo: "Edición 121 escaneada",
      enlaceOriginal: "https://www.agroperu.pe/ed-121.pdf",
      tipoDocumento: "Nota oficial",
      fechaPublicacion: "2026-11-10",
      ambitoTerritorial: "Nacional",
      resumenFuente: "Requiere OCR",
      rawMetadata: { estadoExtraccion: "requiere_ocr" },
    });
    const evalOcr = await GeminiService.evaluatePublication(pubOcr, {
      apiKey: "test-key",
      fetchFn: fakeFetch,
    });
    assert.strictEqual(evalOcr.estado, "omitida_sin_texto");
    assert.strictEqual(fetchCalls, 1);
  });

  test("2. Redacta solo campos [G] de ContenidoBoletinV2 y bloquea casos adversariales (riesgo o recomendación no aprobada)", async () => {
    const gt = await buildSampleGroundTruth();
    const origEnv = process.env["LLM_PROVIDER"];
    process.env["LLM_PROVIDER"] = "deepseek"; // Debe mantenerse desactivado en 4A
    assert.strictEqual(AIProviderService.getActiveProvider(), "gemini");

    const adversarialPayload = {
      // Intento adversarial de sobrescribir campos [D] en la respuesta:
      metadatos: { codigo: "HACKED-999" },
      pagina1Portada: {
        titular: "Heladas y déficit hídrico en vigilancia en Puno",
        bajada: "Síntesis redactada por Gemini diferenciando pronósticos Open-Meteo 14d y archivo ERA5.",
        ejesTematicos: [
          { tema: "IGNORAR", resumenCorto: "Pronóstico térmico 14 días bajo cero en Ayaviri." },
        ],
      },
      pagina2Ejecutivo: {
        sintesisPanorama: "Las observaciones ERA5 muestran el corte acumulado y Open-Meteo proyecta madrugadas frías.",
        directrizAgencias: "Acompañar preventivamente sin decisiones automáticas de crédito.",
        kpis: [{ id: "tmin", valor: "+99 °C" }], // Adversarial: no debe reemplazar KPIs [D]
        resumenMacroRegiones: [
          {
            macroRegion: "Sierra Sur y Selva",
            sintesis: "Riesgo relevante en altiplano de Puno.",
            accionADN: "Seguimiento preventivo en oficinas locales.",
          },
        ],
      },
      pagina3Clima: {
        resumenCondiciones: {
          temperaturas: "Descenso nocturno proyectado en Puno.",
          precipitacion: "Acumulados ligeros en la ventana de 14 días.",
          vientos: "Ráfagas moderadas.",
        },
        explicacionEvolucion: "Diferencia clara entre archivo histórico ERA5 y pronóstico físico.",
      },
      pagina4Impacto: {
        // Adversarial: intenta redactar narrativa para una localidad cuya recomendación NO está aprobada
        narrativasRecomendacionesAprobadas: {
          ayaviri: "Texto no autorizado que nunca debe publicarse",
        },
      },
      evidencias: [
        { campo: "pagina1Portada.titular", fuente: "Open-Meteo 14d", respaldo: "-2.8 °C en Ayaviri" },
      ],
    };

    const res = await AIProviderService.generateDraft(gt, {
      apiKey: "test-key",
      model: "gemini-flash-lite-latest",
      fetchFn: async () => makeGeminiHttpOk(adversarialPayload, 350, 140),
    });

    if (origEnv !== undefined) process.env["LLM_PROVIDER"] = origEnv;
    else delete process.env["LLM_PROVIDER"];

    assert.strictEqual(res.esFallbackDeterministico, false);
    assert.strictEqual(res.proveedor, "gemini");
    assert.strictEqual(res.tokensPrompt, 350);
    assert.strictEqual(res.tokensCompletion, 140);

    const v2 = res.contenido.v2!;
    assert.strictEqual(v2.pagina1Portada.titular, "Heladas y déficit hídrico en vigilancia en Puno");
    // [D] inalterables frente a payload adversarial:
    assert.strictEqual(v2.metadatos.codigo, gt.v2.metadatos.codigo);
    const kpiTmin = v2.pagina2Ejecutivo.kpis.find((k) => k.id === "tmin");
    assert.strictEqual(kpiTmin?.valor, "-2.8 °C");
    // Recomendación pendiente jamás recibe narrativa [G]
    for (const f of v2.pagina4Impacto.filasTerritoriales) {
      if (f.estadoAprobacionRecomendacion !== "Aprobada") {
        assert.strictEqual(f.narrativaRecomendacion, null);
      }
    }
  });

  test("3. Fallback determinístico seguro ante HTTP 429 o JSON corrupto", async () => {
    const gt = await buildSampleGroundTruth();

    const res429 = await GeminiService.generateDraft(gt, {
      apiKey: "test-key",
      fetchFn: async () => new Response(JSON.stringify({ error: { message: "Quota exceeded" } }), { status: 429 }),
    });
    assert.strictEqual(res429.esFallbackDeterministico, true);
    assert.strictEqual(res429.errorDiagnostico, "RESOURCE_EXHAUSTED");
    assert.strictEqual(res429.v2?.metadatos.codigo, gt.v2.metadatos.codigo);

    const resBadJson = await GeminiService.generateDraft(gt, {
      apiKey: "test-key",
      fetchFn: async () =>
        new Response(
          JSON.stringify({ candidates: [{ content: { parts: [{ text: "{corrupt-json" }] } }] }),
          { status: 200 }
        ),
    });
    assert.strictEqual(resBadJson.esFallbackDeterministico, true);
    assert.strictEqual(resBadJson.errorDiagnostico, "INVALID_JSON_OUTPUT");
  });
});

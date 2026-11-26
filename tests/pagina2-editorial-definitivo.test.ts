import { describe, test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  MACROZONAS_EDITORIALES_CONFIG,
  EJE_HELADAS_ALTOANDINAS_CONFIG,
  MATRIZ_TERRITORIAL_29_LOCALIDADES,
  resolveMacrozonaEditorial,
} from "../src/lib/macrozone-editorial-config";
import { Pagina2Ejecutivo } from "../src/components/boletin/Pagina2Ejecutivo";
import type { Boletin } from "../src/lib/boletines-store";

describe("Página 2 Rediseño Editorial Definitivo y Matriz de Macrozonas", () => {
  test("1. Matriz territorial cubre las 29 localidades únicas con macrozonas, pendientes y eje de Heladas", () => {
    const entries = Object.values(MATRIZ_TERRITORIAL_29_LOCALIDADES);
    assert.strictEqual(entries.length, 29);

    const sur = entries.filter((e) => e.macrozonaId === "sur_altoandino");
    const centro = entries.filter((e) => e.macrozonaId === "centro");
    const norte = entries.filter((e) => e.macrozonaId === "norte");

    assert.strictEqual(sur.length, 15);
    assert.strictEqual(centro.length, 12);
    assert.strictEqual(norte.length, 2);

    assert.strictEqual(resolveMacrozonaEditorial({ id: "sandia" }).estadoAsignacion, "pendiente_confirmacion");
    assert.strictEqual(resolveMacrozonaEditorial({ id: "los_morochucos" }).estadoAsignacion, "pendiente_confirmacion");
    assert.strictEqual(resolveMacrozonaEditorial({ id: "macusani" }).estadoAsignacion, "confirmada");

    const heladasCount = entries.filter((e) => e.evaluaHeladasAltoandinas).length;
    assert.strictEqual(heladasCount, 7);
    assert.deepStrictEqual(MACROZONAS_EDITORIALES_CONFIG.sur_altoandino.fenomenosPrioritarios, [
      "Lluvias",
      "Sequías",
    ]);
    assert.deepStrictEqual(MACROZONAS_EDITORIALES_CONFIG.centro.fenomenosPrioritarios, ["Lluvias"]);
    assert.deepStrictEqual(MACROZONAS_EDITORIALES_CONFIG.norte.fenomenosPrioritarios, ["Lluvias"]);
    assert.strictEqual(EJE_HELADAS_ALTOANDINAS_CONFIG.localidadesIds.length, 7);
  });

  test("2. Pagina2Ejecutivo renderiza los 6 bloques editoriales, mapa D3 de Perú, diferenciación por macrozona y gobernanza", () => {
    const boletin: Boletin = {
      id: "bol-p2-test",
      numero: "BOL-20261116",
      fechaEmision: "2026-11-25",
      estado: "Borrador",
      autor: "Sistema",
      revisor: "Riesgos",
      destacado: false,
      contenido: {
        titulo: "Boletín Test",
        bajada: "Bajada",
        periodo: "16 nov – 30 nov 2026",
        v2: {
          schemaVersion: "2.0",
          metadatos: {
            codigo: "BOL-20261116",
            tipo: "Quincenal",
            periodoEditorial: {
              desde: "2026-11-16",
              hasta: "2026-11-30",
              etiqueta: "16 nov – 30 nov 2026",
            },
            horizontePronostico: { desde: "2026-11-24", hasta: "2026-12-08", dias: 14 },
            fechaCorteDatos: "2026-11-24",
            cobertura: {
              totalEvaluadas: 29,
              seleccionadasPublicacion: 12,
              criterioSeleccion: "Top 12 con datos ERA5",
              trazabilidadPorFenomeno: {
                Heladas: { evaluadas: 7, disponibles: 0, noCalibradas: 0, sinDatos: 7 },
                Lluvias: { evaluadas: 14, disponibles: 0, noCalibradas: 0, sinDatos: 14 },
                Sequias: { evaluadas: 15, disponibles: 15, noCalibradas: 0, sinDatos: 0 },
              },
              localidadesEvaluadas: [
                {
                  localidadId: "macusani",
                  nombre: "Macusani",
                  departamento: "Puno",
                  oficina: "Oficina Macusani",
                  fenomenosEvaluados: ["Sequías"],
                  fenomenoPrincipalSeleccionado: "Sequías",
                  estadoDato: "Disponible",
                  nivelRiesgo: "Muy alto",
                  motivo: "ERA5 válido",
                },
                {
                  localidadId: "jaen",
                  nombre: "Jaén",
                  departamento: "Cajamarca",
                  oficina: "Oficina Jaén",
                  fenomenosEvaluados: ["Lluvias"],
                  fenomenoPrincipalSeleccionado: "Lluvias",
                  estadoDato: "Sin datos",
                  nivelRiesgo: "Sin datos",
                  motivo: "Sin calibración activa",
                },
              ],
            },
          },
          pagina1Portada: {
            numeroEdicion: "BOL-20261116",
            subtituloPeriodo: "16 nov – 30 nov 2026",
            titular: "Titular",
            bajada: "Bajada",
            ejesTematicos: [],
            noticiaDestacada: null,
          },
          pagina2Ejecutivo: {
            tituloMensajeClave: "Sur Altoandino: atención a déficit hídrico histórico",
            sintesisPanorama: "Persisten anomalías negativas en Puno mientras Centro registra lluvias.",
            directrizAgencias: "Priorizar seguimiento en Macusani.",
            indicadoresClimaClave: [
              {
                id: "tmin_prevista",
                etiqueta: "Temp. mínima prevista",
                valor: "-1.5",
                unidad: "°C",
                ambitoTerritorial: "Macusani",
                periodoReferencia: "14 días",
                tipoEvidencia: "PRONOSTICADO",
              },
              {
                id: "anomalia_era5_30d",
                etiqueta: "Déficit 30d (ERA5)",
                valor: "-42.3",
                unidad: "%",
                ambitoTerritorial: "Macusani",
                periodoReferencia: "ERA5 vs 1991–2020",
                tipoEvidencia: "ANOMALIA_HISTORICA",
              },
            ],
            tresClaves: {
              clima: "Contraste entre déficit observado ERA5 en el sur y lluvias previstas en Centro.",
              impactoAgropecuario: "Posible presión sobre pastos naturales altoandinos, sin confirmar daños.",
              oportunidadPrevencion: "Monitorear reservorios y drenajes agrícolas.",
            },
            perspectivasMacrozona: [
              {
                macrozonaId: "sur_altoandino",
                nombre: "Sur Altoandino",
                esFocoPrincipal: true,
                fenomenosPrioritarios: ["Lluvias", "Sequías"],
                condicionObservada: "Déficit ERA5 en Macusani.",
                perspectivaPeriodo: "Se mantienen acumulados por debajo del promedio.",
                resumenLluvias: "Lluvias acotadas a 14 días.",
                resumenSequias: "Déficit 30/60/90d observado en ERA5.",
                resumenHeladas: "Mínima de -1.5 °C prevista.",
                indicadoresRespaldo: ["-42.3% en Macusani"],
                localidadesSeguimiento: ["Macusani", "Coasa"],
                implicanciasAgropecuarias: null,
                limitacionesInformacion: "Sin calibración activa de Heladas/Lluvias.",
                estadisticasCobertura: {
                  totalLocalidades: 15,
                  conCriticidadCalculada: 15,
                  conPronosticoDisponible: 15,
                  sinDatosCriticidad: 0,
                  noCalibradas: 0,
                  pendientesConfirmacionMacrozona: ["Sandia"],
                },
              },
              {
                macrozonaId: "centro",
                nombre: "Centro",
                esFocoPrincipal: false,
                fenomenosPrioritarios: ["Lluvias"],
                condicionObservada: "Lluvias previstas hasta 291.5 mm en Satipo.",
                perspectivaPeriodo: "Incremento de lluvias en selva central.",
                resumenLluvias: "Acumulados hasta 291.5 mm (pronóstico).",
                indicadoresRespaldo: ["291.5 mm en Satipo"],
                localidadesSeguimiento: ["Satipo"],
                implicanciasAgropecuarias: null,
                limitacionesInformacion: "12 sin criticidad calculada.",
                estadisticasCobertura: {
                  totalLocalidades: 12,
                  conCriticidadCalculada: 0,
                  conPronosticoDisponible: 12,
                  sinDatosCriticidad: 12,
                  noCalibradas: 0,
                  pendientesConfirmacionMacrozona: ["Los Morochucos"],
                },
              },
              {
                macrozonaId: "norte",
                nombre: "Norte",
                esFocoPrincipal: false,
                fenomenosPrioritarios: ["Lluvias"],
                condicionObservada: "Pronóstico 14d disponible en Jaén y San Miguel.",
                perspectivaPeriodo: "Lluvias moderadas sin criticidad calibrada.",
                resumenLluvias: "Rango 38–64 mm.",
                indicadoresRespaldo: ["64 mm en Jaén"],
                localidadesSeguimiento: ["Jaén", "San Miguel"],
                implicanciasAgropecuarias: null,
                limitacionesInformacion: "2 sin criticidad calculada.",
                estadisticasCobertura: {
                  totalLocalidades: 2,
                  conCriticidadCalculada: 0,
                  conPronosticoDisponible: 2,
                  sinDatosCriticidad: 2,
                  noCalibradas: 0,
                  pendientesConfirmacionMacrozona: [],
                },
              },
            ],
            accionesAdn: [
              {
                categoria: "agua",
                titulo: "Gestión del recurso hídrico",
                detalle: "Verificar reservorios en Macusani.",
                esAprobadaInstitucional: false,
              },
              {
                categoria: "proteccion",
                titulo: "Protección de cultivos y ganado",
                detalle: "Prever resguardo de pastos y drenajes.",
                esAprobadaInstitucional: false,
              },
              {
                categoria: "seguimiento",
                titulo: "Seguimiento territorial",
                detalle: "Priorizar visitas en localidades críticas.",
                esAprobadaInstitucional: false,
              },
            ],
            enSintesis: "Sur Altoandino concentra el foco por déficit hídrico observado.",
            hallazgosClave: [],
            kpis: [],
            resumenMacroRegiones: [],
          },
          pagina3Clima: {
            notaMetodologica: "Open-Meteo 14d + ERA5",
            estacionesMapa: [
              {
                localidadId: "macusani",
                nombre: "Macusani",
                depto: "Puno",
                oficina: "Oficina Macusani",
                lat: -14.07,
                lng: -70.43,
                tmin14d: -1.5,
                tmax14d: 14.0,
                ppt14dMm: 30.1,
              },
            ],
            bloqueEnfen: null,
          },
          pagina4Impacto: {
            filasTerritoriales: [
              {
                localidadId: "macusani",
                nombre: "Macusani",
                depto: "Puno",
                oficina: "Oficina Macusani",
                fenomeno: "Sequías",
                nivelRiesgo: "Muy alto",
                exposicionFen: "Muy Alto",
                indicadorFisico: "-42.3%",
                fechaCritica: "2026-11-24",
                cultivoSistema: "Alpacas y pastos",
                recomendacionId: null,
                estadoAprobacionRecomendacion: "Pendiente de aprobacion",
                recomendacionAprobada: null,
              },
            ],
          },
          pagina5Actualidad: {
            noticias: [],
            agendaSeguimiento: [],
          },
        },
      },
    };

    const html = renderToStaticMarkup(React.createElement(Pagina2Ejecutivo, { boletin }));
    assert.ok(html.includes("Panorama Ejecutivo"));
    assert.ok(html.includes("Mensaje clave del periodo"));
    assert.ok(html.includes("3 Claves del periodo"));
    assert.ok(html.includes("Perspectiva agroclimática por macrozona"));
    assert.ok(html.includes("Sur Altoandino"));
    assert.ok(html.includes("Centro"));
    assert.ok(html.includes("Norte"));
    assert.ok(html.includes("Foco territorial"));
    assert.ok(html.includes("¿Qué recomendamos al ADN?"));
    assert.ok(html.includes("Orientación informativa"));
    assert.ok(!html.includes("Recomendación aprobada</span>"));
    assert.ok(html.includes("En síntesis"));
    assert.ok(html.includes("-1.5 °C"));
    assert.ok(html.includes("-42.3 %"));
    assert.ok(html.includes("<svg"));
    assert.ok(html.includes("Macusani"));
  });
});

/**
 * Suite de Pruebas — Entrega 1: Contrato ContenidoBoletinV2 y deshardcodeo de las 5 páginas
 *
 * Verifica:
 * 1. Las 5 páginas consumen el contrato JSON `ContenidoBoletinV2` y reflejan cualquier cambio en los datos.
 * 2. No quedan contenidos de demostración hardcoded presentados como información real.
 * 3. Los campos faltantes o recomendaciones no aprobadas muestran estados explícitos.
 * 4. Integridad y no duplicación de localidades evaluadas por fenómeno y oficina.
 */

import { describe, test } from "node:test";
import assert from "node:assert";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Pagina1Portada } from "../src/components/boletin/Pagina1Portada";
import { Pagina2Ejecutivo } from "../src/components/boletin/Pagina2Ejecutivo";
import { Pagina3Clima } from "../src/components/boletin/Pagina3Clima";
import { Pagina4ImpactoAgro } from "../src/components/boletin/Pagina4ImpactoAgro";
import { Pagina5Actualidad } from "../src/components/boletin/Pagina5Actualidad";
import type { Boletin } from "../src/lib/boletines-store";
import type { ContenidoBoletinV2, LocalidadEvaluadaTrace } from "../src/lib/boletin-contract-v2";
import { getDroughtLocationDTOs } from "../src/lib/monitoring-utils";
import { DROUGHT_ERA5_DATA } from "../src/data/drought-era5-data";

function crearBoletinV2DePrueba(overrides?: Partial<ContenidoBoletinV2>): Boletin {
  const baseV2: ContenidoBoletinV2 = {
    schemaVersion: "2.0",
    metadatos: {
      codigo: "BOL-2026-88",
      tipo: "Quincenal",
      periodoEditorial: {
        desde: "2026-11-01",
        hasta: "2026-11-15",
        etiqueta: "Primera quincena de noviembre 2026",
      },
      horizontePronostico: {
        desde: "2026-11-02",
        hasta: "2026-11-15",
        dias: 14,
      },
      fechaCorteDatos: "02/11/2026 08:15",
      cobertura: {
        totalEvaluadas: 29,
        seleccionadasPublicacion: 2,
        criterioSeleccion: "Prioridad territorial por nivel de riesgo",
        trazabilidadPorFenomeno: {
          Heladas: { evaluadas: 11, publicadasIds: [] },
          Lluvias: { evaluadas: 8, publicadasIds: ["jaen"] },
          Sequias: { evaluadas: 15, publicadasIds: ["macusani"] },
        },
        localidadesEvaluadas: [
          {
            localidadId: "macusani",
            nombre: "Macusani",
            oficina: "Oficina Macusani",
            fenomenosAsignados: ["Sequías"],
            estadoDato: "Disponible",
            incluidaEnPublicacion: true,
          },
          {
            localidadId: "jaen",
            nombre: "Jaén",
            oficina: "Oficina Jaén",
            fenomenosAsignados: ["Lluvias"],
            estadoDato: "Disponible",
            incluidaEnPublicacion: true,
          },
        ],
      },
    },
    pagina1Portada: {
      numeroEdicion: "N.° 88",
      subtituloPeriodo: "1 al 15 de noviembre",
      titular: "Titular dinámico de prueba noviembre 2026",
      bajada: "Bajada dinámica verificada sobre datos del contrato v2.",
      ejesTematicos: [
        {
          tema: "Pronóstico 14 días",
          resumenCorto: "Lluvias ligeras dinámicas en sierra norte.",
        },
        {
          tema: "Impacto en cultivos",
          resumenCorto: "Vigilancia dinámica de papa en altiplano.",
        },
        {
          tema: "Alertas relevantes",
          resumenCorto: "Descenso térmico dinámico en Carabaya.",
        },
        {
          tema: "Recomendaciones",
          resumenCorto: "Aplicar únicamente pautas aprobadas en matriz.",
        },
      ],
      noticiaDestacada: {
        id: "not_dest_1",
        categoria: "Actualidad Climática",
        tipoFuente: "OFICIAL",
        fuente: "ENFEN",
        titular: "Aviso dinámico ENFEN de prueba",
        fechaPublicacion: "01/11/2026",
        vigenciaFuente: null,
        proximaRevisionEditorial: "2026-11-15",
        estadoRevision: "Vigente",
        resumen: "Resumen dinámico del aviso oficial.",
        relevanciaAgro: "Previsibilidad agrícola.",
        enlaceOficial: "https://enfen.gob.pe",
        imagen: "/images/boletin/costa.jpg",
      },
    },
    pagina2Ejecutivo: {
      sintesisPanorama: "Síntesis ejecutiva dinámica para validar deshardcodeo.",
      directrizAgencias: "Directriz operativa dinámica para oficinas piloto.",
      hallazgosClave: [],
      kpis: [
        {
          id: "tsm",
          etiqueta: "TSM Niño 1+2",
          valor: "+0.3",
          unidad: "°C",
          localidad: "Pacífico Oriental",
          fuente: "ENFEN N° 88",
          horizonte: "Mensual",
        },
        {
          id: "lluvia",
          etiqueta: "Lluvia 14 días",
          valor: "12 – 58",
          unidad: "mm",
          localidad: "Red 29 oficinas",
          fuente: "Open-Meteo",
          horizonte: "14 días",
        },
        {
          id: "tmin",
          etiqueta: "T. Mínima Extrema",
          valor: "-3.4",
          unidad: "°C",
          localidad: "Macusani (Puno)",
          fuente: "Open-Meteo",
          horizonte: "14 días",
        },
        {
          id: "viento",
          etiqueta: "Viento Máximo",
          valor: "44",
          unidad: "km/h",
          localidad: "Altiplano",
          fuente: "Open-Meteo",
          horizonte: "14 días",
        },
      ],
      resumenMacroRegiones: [
        {
          macroRegion: "Sierra Norte",
          nivelAgregado: "Favorable",
          oficinasClave: ["Jaén", "San Miguel"],
          sintesis: "Narrativa dinámica Sierra Norte.",
          accionADN: "Acción dinámica Sierra Norte.",
        },
        {
          macroRegion: "Sierra Centro",
          nivelAgregado: "Alerta Moderada",
          oficinasClave: ["Jauja", "Tarma"],
          sintesis: "Narrativa dinámica Sierra Centro.",
          accionADN: "Acción dinámica Sierra Centro.",
        },
        {
          macroRegion: "Sierra Sur",
          nivelAgregado: "Riesgo Alto",
          oficinasClave: ["Macusani", "Ayaviri"],
          sintesis: "Narrativa dinámica Sierra Sur.",
          accionADN: "Acción dinámica Sierra Sur.",
        },
      ],
    },
    pagina3Clima: {
      notaMetodologica: "Pronóstico físico Open-Meteo 14d",
      resumenCondiciones: {
        temperaturas: "Condición térmica dinámica de prueba.",
        precipitacion: "Condición pluviométrica dinámica de prueba.",
        vientos: "Condición eólica dinámica de prueba.",
      },
      estacionesMapa: [
        {
          localidadId: "macusani",
          nombre: "Macusani",
          depto: "Puno",
          oficina: "Oficina Macusani",
          lat: -14.07,
          lng: -70.43,
          tmin14d: -3.4,
          tmax14d: 14.2,
          ppt14dMm: 19.5,
        },
      ],
      bloqueEnfen: {
        comunicado: "Comunicado Oficial N° 88-2026",
        estado: "Vigilancia Dinámica",
        fechaPublicacion: "01/11/2026",
        vigenciaFuente: null,
        proximaRevisionEditorial: "2026-11-15",
        estadoRevision: "Vigente",
        resumen: "Síntesis ENFEN dinámica de prueba.",
        enlaceOficial: "https://enfen.gob.pe",
      },
    },
    pagina4Impacto: {
      resumenPastillas: {
        cultivosClave: "Quinua, papa nativa",
        etapaFenologica: "Macollamiento",
        focoAtencion: "Déficit en Carabaya",
        sectorPecuario: "Alpacas y ovinos",
      },
      filasTerritoriales: [
        {
          localidadId: "macusani",
          nombre: "Macusani",
          depto: "Puno",
          oficina: "Oficina Macusani",
          fenomeno: "Sequías",
          nivelRiesgo: "Muy alto",
          exposicionFen: "Muy Alto",
          indicadorFisico: "-48.1% anomalía 30d",
          fechaCritica: "2026-11-04",
          cultivoSistema: "Pastos altoandinos, alpaca",
          etapaFenologica: "Crecimiento",
          recomendacionId: "rec_v5_1",
          estadoAprobacionRecomendacion: "Aprobada",
          recomendacionAprobada: "Recomendación aprobada dinámica para Macusani.",
          narrativaRecomendacion: null,
          pautaFenVisita: "Verificar reserva de forraje.",
        },
        {
          localidadId: "jaen",
          nombre: "Jaén",
          depto: "Cajamarca",
          oficina: "Oficina Jaén",
          fenomeno: "Lluvias",
          nivelRiesgo: "Bajo",
          exposicionFen: "Moderado",
          indicadorFisico: "16 mm / 14d",
          fechaCritica: "2026-11-06",
          cultivoSistema: "Café",
          etapaFenologica: "Floración",
          recomendacionId: null,
          estadoAprobacionRecomendacion: "Pendiente de aprobacion",
          recomendacionAprobada: "Texto que no debe mostrarse si está pendiente",
          narrativaRecomendacion: null,
          pautaFenVisita: null,
        },
      ],
      pautasGenerales: [
        "Directriz aprobada dinámica uno.",
        "Directriz aprobada dinámica dos.",
      ],
    },
    pagina5Actualidad: {
      noticias: [
        {
          id: "not_v2_1",
          categoria: "Actualidad Climática",
          tipoFuente: "OFICIAL",
          fuente: "SENAMHI",
          titular: "Aviso meteorológico dinámico N° 88",
          fechaPublicacion: "01/11/2026",
          vigenciaFuente: "05/11/2026",
          proximaRevisionEditorial: "2026-11-15",
          estadoRevision: "Vigente",
          imagen: "/images/boletin/campo.jpg",
          resumen: "Resumen oficial dinámico para la página 5.",
          relevanciaAgro: "Impacto dinámico verificado.",
          enlaceOficial: "https://www.senamhi.gob.pe",
        },
      ],
      agendaSeguimiento: [
        {
          prioridad: 1,
          territorio: "Macusani / Carabaya",
          accion: "Actualizar comunicado quincenal.",
          plazo: "10/11/2026",
        },
      ],
    },
    ...overrides,
  };

  return {
    id: "bol-test-v2",
    numero: baseV2.pagina1Portada.numeroEdicion,
    titulo: baseV2.pagina1Portada.titular,
    fecha: baseV2.metadatos.fechaCorteDatos,
    generado: baseV2.metadatos.fechaCorteDatos,
    estado: "En revisión",
    autor: "Sistema",
    contenido: {
      titulo: baseV2.pagina1Portada.titular,
      bajada: baseV2.pagina1Portada.bajada,
      periodo: baseV2.metadatos.periodoEditorial.etiqueta,
      periodoEditorial: baseV2.metadatos.periodoEditorial,
      resumenEjecutivo: {
        panorama: baseV2.pagina2Ejecutivo.sintesisPanorama,
        mensajeNegocio: baseV2.pagina2Ejecutivo.directrizAgencias,
      },
      radarTerritorial: [],
      implicanciasAgenda: [],
      noticiasRelevantes: [],
      v2: baseV2,
    },
  };
}

describe("Entrega 1: Contrato ContenidoBoletinV2 y deshardcodeo de las 5 páginas", () => {
  test("1. Las 5 páginas renderizan dinámicamente desde ContenidoBoletinV2 sin textos hardcoded", () => {
    const boletin = crearBoletinV2DePrueba();

    const html1 = renderToStaticMarkup(React.createElement(Pagina1Portada, { boletin }));
    const html2 = renderToStaticMarkup(React.createElement(Pagina2Ejecutivo, { boletin }));
    const html3 = renderToStaticMarkup(React.createElement(Pagina3Clima, { boletin }));
    const html4 = renderToStaticMarkup(React.createElement(Pagina4ImpactoAgro, { boletin }));
    const html5 = renderToStaticMarkup(React.createElement(Pagina5Actualidad, { boletin }));

    assert.ok(html1.includes("Titular dinámico de prueba noviembre 2026"));
    assert.ok(html1.includes("N.° 88"));
    assert.ok(!html1.includes("Segunda quincena de octubre 2026"));

    assert.ok(html2.includes("Síntesis ejecutiva dinámica para validar deshardcodeo."));
    assert.ok(html2.includes("+0.3 °C"));
    assert.ok(html2.includes("-3.4 °C"));
    assert.ok(!html2.includes("-2.1 °C"));

    assert.ok(html3.includes("Macusani"));
    assert.ok(html3.includes("19.5mm"));
    assert.ok(html3.includes("Comunicado Oficial N° 88-2026"));
    assert.ok(!html3.includes("N° 14-2026"));

    assert.ok(html4.includes("Recomendación aprobada dinámica para Macusani."));
    assert.ok(html4.includes("Pendiente de validación técnica"));
    assert.ok(!html4.includes("Texto que no debe mostrarse si está pendiente"));
    assert.ok(html4.includes("Directriz aprobada dinámica uno."));

    assert.ok(html5.includes("Aviso meteorológico dinámico N° 88"));
    assert.ok(html5.includes("Vigencia: 05/11/2026"));
    assert.ok(html5.includes("Macusani / Carabaya"));
    assert.ok(!html5.includes("Julio – Agosto 2026"));
  });

  test("2. Modificar el contrato v2 actualiza inmediatamente el documento renderizado", () => {
    const boletin = crearBoletinV2DePrueba({
      pagina2Ejecutivo: {
        sintesisPanorama: "Panorama actualizado al instante.",
        directrizAgencias: "Directriz actualizada.",
        hallazgosClave: [],
        kpis: [
          {
            id: "tmin",
            etiqueta: "T. Mínima Extrema",
            valor: "-5.0",
            unidad: "°C",
            localidad: "Santa Rosa",
            fuente: "Open-Meteo",
            horizonte: "14 días",
          },
        ],
        resumenMacroRegiones: [],
      },
    });

    const html2 = renderToStaticMarkup(React.createElement(Pagina2Ejecutivo, { boletin }));
    assert.ok(html2.includes("Panorama actualizado al instante."));
    assert.ok(html2.includes("-5.0 °C"));
    assert.ok(html2.includes("Sin síntesis macro-regional registrada para este período."));
  });

  test("3. Estados explícitos de información faltante en todas las páginas", () => {
    const boletinVacio = crearBoletinV2DePrueba({
      pagina2Ejecutivo: {
        sintesisPanorama: "",
        directrizAgencias: "",
        hallazgosClave: [],
        kpis: [],
        resumenMacroRegiones: [],
      },
      pagina3Clima: {
        notaMetodologica: "Sin nota",
        resumenCondiciones: {
          temperaturas: "",
          precipitacion: "",
          vientos: "",
        },
        estacionesMapa: [],
        bloqueEnfen: null,
      },
      pagina4Impacto: {
        resumenPastillas: {},
        filasTerritoriales: [],
        pautasGenerales: [],
      },
      pagina5Actualidad: {
        noticias: [],
        agendaSeguimiento: [],
      },
    });

    boletinVacio.contenido.resumenEjecutivo = undefined;

    const html2 = renderToStaticMarkup(React.createElement(Pagina2Ejecutivo, { boletin: boletinVacio }));
    const html3 = renderToStaticMarkup(React.createElement(Pagina3Clima, { boletin: boletinVacio }));
    const html4 = renderToStaticMarkup(React.createElement(Pagina4ImpactoAgro, { boletin: boletinVacio }));
    const html5 = renderToStaticMarkup(React.createElement(Pagina5Actualidad, { boletin: boletinVacio }));

    assert.ok(html2.includes("Sin indicadores meteorológicos cuantitativos registrados para este período."));
    assert.ok(html2.includes("Sin síntesis macro-regional registrada para este período."));
    assert.ok(html3.includes("Sin estaciones registradas en el contrato de datos"));
    assert.ok(html3.includes("Sin comunicado ENFEN vigente registrado en el contrato de datos."));
    assert.ok(html4.includes("Sin localidades territoriales registradas para este período."));
    assert.ok(html4.includes("Sin directrices generales aprobadas registradas para este período."));
    assert.ok(html5.includes("Sin comunicados o noticias vigentes registradas para este período."));
    assert.ok(html5.includes("Sin hitos de seguimiento programados para este período."));
  });

  test("4. Integridad de localidades de Sequías (ERA5) y trazabilidad única por fenómeno", () => {
    const droughtDtos = getDroughtLocationDTOs(DROUGHT_ERA5_DATA);
    const ids = droughtDtos.map((d) => d.id);
    const uniqueIds = new Set(ids);

    assert.strictEqual(ids.length, uniqueIds.size, "No debe haber localidades duplicadas en Sequías");
    assert.strictEqual(droughtDtos.length, 15, "El módulo Sequías debe contener exactamente 15 localidades");
    for (const dto of droughtDtos) {
      assert.strictEqual(dto.fenomeno_principal, "Sequías");
      assert.ok(dto.oficina.startsWith("Oficina "));
    }

    const muestraApi = [
      { id: "ayaviri", nombre: "Ayaviri", oficina: "Oficina Ayaviri", fenomeno: "Heladas" as const },
      { id: "jaen", nombre: "Jaén", oficina: "Oficina Jaén", fenomeno: "Lluvias" as const },
    ];
    const seen = new Set(muestraApi.map((l) => l.id));
    const consolidadas: LocalidadEvaluadaTrace[] = [
      ...muestraApi.map((l) => ({
        localidadId: l.id,
        nombre: l.nombre,
        oficina: l.oficina,
        fenomenosAsignados: [l.fenomeno],
        estadoDato: "Disponible" as const,
        incluidaEnPublicacion: false,
      })),
      ...droughtDtos
        .filter((d) => !seen.has(d.id))
        .map((d) => ({
          localidadId: d.id,
          nombre: d.nombre,
          oficina: d.oficina,
          fenomenosAsignados: ["Sequías" as const],
          estadoDato: "Disponible" as const,
          incluidaEnPublicacion: false,
        })),
    ];

    const consolidatedIds = new Set(consolidadas.map((c) => c.localidadId));
    assert.strictEqual(consolidadas.length, consolidatedIds.size, "Consolidación debe preservar IDs únicos");
  });
});

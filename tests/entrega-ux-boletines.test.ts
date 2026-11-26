import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluarEstadoPaginasBoletin,
  filtrarBoletinesConstruccion,
  filtrarBoletinesPublicados,
  getAccionesEditoriales,
  isBoletinPublicado,
} from "../src/lib/boletin-editor-status";
import { contenidoBase, type Boletin } from "../src/lib/boletines-store";

function crearBoletinPrueba(overrides: Partial<Boletin> = {}): Boletin {
  const baseContenido = contenidoBase("Primera quincena de noviembre 2026");
  return {
    id: "b-test-1",
    numero: "Boletín N° 10",
    periodo: "Primera quincena de noviembre 2026",
    estado: "Borrador",
    generado: "01/11/2026 08:00",
    generadoPor: "Analista Climático",
    version: "v1.0",
    localidades: ["puno", "panao"],
    secciones: ["Portada", "Resumen", "Clima", "Impacto", "Actualidad"],
    contenido: baseContenido,
    ...overrides,
  };
}

test("UX Boletines: separación estricta entre Construcción y Publicados", () => {
  const borrador = crearBoletinPrueba({ id: "b1", estado: "Borrador" });
  const revision = crearBoletinPrueba({ id: "b2", estado: "Pendiente de aprobación" });
  const aprobado = crearBoletinPrueba({ id: "b3", estado: "Aprobado" });
  const publicado = crearBoletinPrueba({
    id: "b4",
    estado: "Enviado",
    enviadoEn: "02/11/2026 10:00",
    aprobadoPor: "Gerencia de Riesgos",
  });

  const todos = [borrador, revision, aprobado, publicado];

  assert.equal(isBoletinPublicado(aprobado), false, "Aprobado pendiente de publicación debe quedar en Construcción");
  assert.equal(isBoletinPublicado(publicado), true);

  const construccion = filtrarBoletinesConstruccion(todos);
  assert.deepEqual(
    construccion.map((b) => b.id),
    ["b1", "b2", "b3"],
  );

  const publicados = filtrarBoletinesPublicados(todos);
  assert.deepEqual(
    publicados.map((b) => b.id),
    ["b4"],
  );
});

test("UX Boletines: filtros de Construcción y Publicados funcionan correctamente", () => {
  const b1 = crearBoletinPrueba({
    id: "b1",
    numero: "Boletín N° 11",
    estado: "Borrador",
    generadoPor: "Ana Ruiz",
  });
  const b2 = crearBoletinPrueba({
    id: "b2",
    numero: "Boletín N° 12",
    estado: "Aprobado",
    generadoPor: "Luis Perez",
  });
  const p1 = crearBoletinPrueba({
    id: "p1",
    numero: "Boletín N° 09",
    estado: "Enviado",
    enviadoEn: "15/10/2026 18:00",
    aprobadoPor: "Carlos Vega",
  });

  const porEstado = filtrarBoletinesConstruccion([b1, b2, p1], { estado: "Aprobado" });
  assert.deepEqual(porEstado.map((b) => b.id), ["b2"]);

  const porBusqueda = filtrarBoletinesConstruccion([b1, b2, p1], { busqueda: "ana ruiz" });
  assert.deepEqual(porBusqueda.map((b) => b.id), ["b1"]);

  const pubAnioMes = filtrarBoletinesPublicados([b1, b2, p1], { anio: "2026", mes: "10" });
  assert.deepEqual(pubAnioMes.map((b) => b.id), ["p1"]);

  const pubOtroMes = filtrarBoletinesPublicados([b1, b2, p1], { anio: "2026", mes: "05" });
  assert.equal(pubOtroMes.length, 0);
});

test("UX Boletines: evaluación de estado por página refleja datos completos, pendientes y revisión", () => {
  const borradorVacio = crearBoletinPrueba({
    estado: "Borrador",
    contenido: {
      ...contenidoBase("Sin periodo"),
      titulo: "",
      bajada: "",
      resumenEjecutivo: {
        panorama: "Sin datos",
        fenomenosClave: "",
        territoriosAtencion: "",
        mensajeNegocio: "",
      },
      contextoNacional: {
        enfen: "",
        senamhi: "",
        cenepred: "",
        midagri: "",
        sintesis: "",
      },
      noticiasRelevantes: [],
      implicanciasAgenda: [],
    },
  });

  const paginasVacio = evaluarEstadoPaginasBoletin(borradorVacio);
  assert.equal(paginasVacio.length, 5);
  assert.equal(paginasVacio[0].estado, "Con información pendiente");
  assert.equal(paginasVacio[1].estado, "Con información pendiente");
  assert.equal(paginasVacio[2].estado, "Con información pendiente");
  assert.equal(paginasVacio[4].estado, "Con información pendiente");

  const enRevision = crearBoletinPrueba({ estado: "Pendiente de aprobación" });
  const paginasRevision = evaluarEstadoPaginasBoletin(enRevision);
  assert.equal(paginasRevision[0].estado, "Requiere revisión");
});

test("UX Boletines: acciones editoriales ocultan operaciones no autorizadas según rol y estado", () => {
  const accionesAdn = getAccionesEditoriales({ estado: "Borrador" }, "ADN");
  assert.equal(accionesAdn.puedeEditar, false);
  assert.equal(accionesAdn.puedeEnviarRevision, false);
  assert.equal(accionesAdn.puedeAprobar, false);
  assert.equal(accionesAdn.puedePublicar, false);

  const accionesAnalistaBorrador = getAccionesEditoriales({ estado: "Borrador" }, "Analista");
  assert.equal(accionesAnalistaBorrador.puedeGuardar, true);
  assert.equal(accionesAnalistaBorrador.puedeEnviarRevision, true);
  assert.equal(accionesAnalistaBorrador.puedePublicar, false);

  const accionesAnalistaRevision = getAccionesEditoriales(
    { estado: "Pendiente de aprobación" },
    "Analista",
  );
  assert.equal(accionesAnalistaRevision.puedeAprobar, false);

  const accionesGerenciaRevision = getAccionesEditoriales(
    { estado: "Pendiente de aprobación" },
    "Productos/Riesgos",
  );
  assert.equal(accionesGerenciaRevision.puedeAprobar, true);
  assert.equal(accionesGerenciaRevision.puedeDevolver, true);

  const accionesAdminAprobado = getAccionesEditoriales({ estado: "Aprobado" }, "Administrador");
  assert.equal(accionesAdminAprobado.puedePublicar, true);
  assert.equal(accionesAdminAprobado.puedeEditar, false);
});

/**
 * Suite de Pruebas — Entregable 3C:
 * Persistencia deduplicada, bitácora de sincronización, endpoints protegidos
 * y trazabilidad de revisión editorial humana.
 */

import { describe, test } from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import {
  SourceIngestionService,
  type ListPublicationsFilter,
  type ReviewPublicationInput,
  type SourceCollectionLog,
  type SourcesPersistenceRepo,
  type StoredPublicationRecord,
} from "../src/server/services/bulletin/source-ingestion.service";
import type { NormalizedPublicationRecord } from "../src/server/services/bulletin/source-normalizer";
import { AgroperuConnector, EnfenConnector, parsePrensaNacionalRss, SenamhiConnector } from "../src/server/services/bulletin/connectors";
import {
  handleGetPublicationDocument,
  handleListSourcePublications,
  handleReviewPublication,
  handleSyncSources,
  type AuthenticatedActor,
} from "../src/server/api/v1/sources";

function buildMockPdf(pageTexts: string[]): Uint8Array {
  const parts: string[] = ["%PDF-1.4\n"];
  for (const text of pageTexts) {
    const escaped = text
      .split("\n")
      .map((line) => `(${line.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")}) Tj T*`)
      .join("\n");
    const stream = `BT\n/F1 12 Tf\n${escaped}\nET`;
    const compressed = zlib.deflateSync(Buffer.from(stream, "latin1"));
    parts.push(`1 0 obj\n<< /Length ${compressed.length} /Filter /FlateDecode >>\nstream\n`);
    parts.push(compressed.toString("latin1"));
    parts.push("\nendstream\nendobj\n");
  }
  return new Uint8Array(Buffer.from(parts.join(""), "latin1"));
}

function createInMemorySourcesRepo(): SourcesPersistenceRepo & {
  rows: StoredPublicationRecord[];
  syncLogs: SourceCollectionLog[];
} {
  const rows: StoredPublicationRecord[] = [];
  const syncLogs: SourceCollectionLog[] = [];
  let seq = 1;

  return {
    rows,
    syncLogs,
    async getExistingHashes() {
      return new Set(rows.map((r) => r.hashDedup));
    },
    async getProcessedEditionKeys() {
      const keys = new Set<string>();
      for (const r of rows) {
        const k = (r.rawMetadata as any)?.editionKey;
        if (r.institucionId === "agroperu_informa" && typeof k === "string") keys.add(k);
      }
      return keys;
    },
    async insertPublications(records: NormalizedPublicationRecord[]) {
      const inserted: StoredPublicationRecord[] = [];
      for (const r of records) {
        if (rows.some((ex) => ex.hashDedup === r.hashDedup)) continue;
        const stored: StoredPublicationRecord = {
          ...r,
          id: `pub-uuid-${seq++}`,
          estadoRevision: "Pendiente",
          revisadoPor: null,
          revisadoAt: null,
          motivoRevision: null,
          resumenEditorial: null,
        };
        rows.push(stored);
        inserted.push(stored);
      }
      return inserted;
    },
    async insertSyncLogs(logs: SourceCollectionLog[]) {
      syncLogs.push(...logs);
    },
    async listPublications(filters: ListPublicationsFilter = {}) {
      let res = [...rows];
      if (filters.estadoRevision) res = res.filter((r) => r.estadoRevision === filters.estadoRevision);
      if (filters.estadoVigencia) res = res.filter((r) => r.estadoVigencia === filters.estadoVigencia);
      if (filters.institucionId) res = res.filter((r) => r.institucionId === filters.institucionId);
      if (filters.limit) res = res.slice(0, filters.limit);
      return res;
    },
    async getPublicationById(id: string) {
      return rows.find((r) => r.id === id) ?? null;
    },
    async reviewPublication(id: string, input: ReviewPublicationInput) {
      const target = rows.find((r) => r.id === id);
      if (!target) return null;
      target.estadoRevision = input.estadoRevision;
      target.revisadoPor = input.revisadoPor;
      target.revisadoAt = new Date().toISOString();
      target.motivoRevision = input.motivoRevision ?? null;
      if (input.resumenEditorial !== undefined) {
        target.resumenEditorial = input.resumenEditorial;
      }
      return target;
    },
  };
}

describe("Entregable 3C: Persistencia, sincronización, endpoints y seguridad", () => {
  test("1. Sincronización, segunda ejecución idempotente y manejo de fallos por fuente", async () => {
    const repo = createInMemorySourcesRepo();
    const refDate = new Date("2026-11-23T12:00:00Z");

    const catalogHtml = `<a href="https://www.agroperu.pe/wp-content/uploads/2026/11/ed-125.pdf">Edición N° 125</a><span>21/11/2026</span>`;
    const pdfBuffer = buildMockPdf([
      "NOTICIA: Mercados rurales de café en el norte\nComercialización directa fortalece ingresos.",
      "REPORTAJE: Heladas en Puno exigen resguardo nocturno\nProductores protegen papa y alpacas.",
    ]);

    const connectors = [new EnfenConnector(), new SenamhiConnector(), new AgroperuConnector()];
    const ctx = {
      fechaReferencia: refDate,
      fetchText: async (url: string) => {
        if (url.includes("senamhi")) throw new Error("HTTP 503 SENAMHI no disponible");
        if (url.includes("agroperu")) return catalogHtml;
        return `<div><a href="/institucion/enfen/informes-publicaciones/c17">Comunicado Oficial ENFEN N° 17-2026</a><p>22/11/2026.</p></div>`;
      },
      fetchBuffer: async () => pdfBuffer,
    };

    // Primera ejecución
    const run1 = await SourceIngestionService.syncAllSources(ctx, repo, connectors);
    assert.strictEqual(run1.insertedCount, 3); // 1 ENFEN + 2 artículos AGROPERÚ
    assert.strictEqual(repo.syncLogs.length, 3);
    assert.strictEqual(repo.syncLogs.find((l) => l.fuenteId === "senamhi")?.estado, "Error");
    assert.ok(repo.rows.every((r) => r.estadoRevision === "Pendiente"));

    const agroArt = repo.rows.find((r) => r.institucionId === "agroperu_informa");
    assert.deepStrictEqual((agroArt?.rawMetadata as any)?.evaluacionIa, { estado: "pendiente_evaluacion" });

    // Segunda ejecución idempotente (sin duplicados y sin reprocesar edición 125)
    let pdfDownloadedAgain = false;
    const run2 = await SourceIngestionService.syncAllSources(
      {
        ...ctx,
        fetchBuffer: async () => {
          pdfDownloadedAgain = true;
          return pdfBuffer;
        },
      },
      repo,
      connectors
    );
    assert.strictEqual(run2.insertedCount, 0);
    assert.strictEqual(pdfDownloadedAgain, false);
    assert.strictEqual(repo.rows.length, 3);
  });

  test("2. Seguridad de endpoints: 401 sin token, 403 rol no autorizado, 200 rol editorial", async () => {
    const repo = createInMemorySourcesRepo();
    await repo.insertPublications([
      {
        institucionId: "enfen",
        institucionNombre: "ENFEN",
        titulo: "Comunicado ENFEN N° 17-2026",
        enlaceOriginal: "https://enfen.gob.pe/c17",
        urlCanonica: "https://enfen.gob.pe/c17",
        hashDedup: "hash-enfen-17",
        tipoDocumento: "Comunicado",
        fenomenos: ["ENSO/FEN"],
        ambitoTerritorial: "Nacional",
        localidadesRelacionadas: [],
        fechaPublicacion: "2026-11-22",
        fechaConsulta: "2026-11-23T12:00:00Z",
        vigenciaFuente: null,
        proximaRevisionEditorial: "2026-12-07",
        estadoVigencia: "Sin vencimiento definido",
        estadoRevision: "Pendiente",
        resumenFuente: "Condición No Activo.",
        relevanciaScore: 55,
        relevanciaMotivos: [],
      },
    ]);

    const actors: Record<string, AuthenticatedActor> = {
      "token-adn": { userId: "u-adn", email: "adn@losandes.pe", rol: "ADN" },
      "token-editor": { userId: "u-riesgos", email: "riesgos@losandes.pe", rol: "Productos/Riesgos" },
    };
    const verifyBearerToken = async (t: string) => actors[t] ?? null;

    // Sin token -> 401
    const resUnauth = await handleReviewPublication(
      repo.rows[0]!.id,
      new Request("http://localhost/api/v1/sources/publications/x/review", {
        method: "PATCH",
        body: JSON.stringify({ estadoRevision: "Aprobada" }),
      }),
      { repo, verifyBearerToken }
    );
    assert.strictEqual(resUnauth.status, 401);

    // Rol ADN -> 403 Forbidden (no puede aprobar publicaciones)
    const resForbidden = await handleReviewPublication(
      repo.rows[0]!.id,
      new Request("http://localhost/api/v1/sources/publications/x/review", {
        method: "PATCH",
        headers: { Authorization: "Bearer token-adn", "Content-Type": "application/json" },
        body: JSON.stringify({ estadoRevision: "Aprobada" }),
      }),
      { repo, verifyBearerToken }
    );
    assert.strictEqual(resForbidden.status, 403);

    // Rol ADN tampoco puede disparar sync -> 403
    const resSyncForbidden = await handleSyncSources(
      new Request("http://localhost/api/v1/sources/sync", {
        method: "POST",
        headers: { Authorization: "Bearer token-adn" },
      }),
      { repo, verifyBearerToken, connectors: [] }
    );
    assert.strictEqual(resSyncForbidden.status, 403);

    // Rol Productos/Riesgos -> 200 OK y registra usuario + fecha
    const resApprove = await handleReviewPublication(
      repo.rows[0]!.id,
      new Request("http://localhost/api/v1/sources/publications/x/review", {
        method: "PATCH",
        headers: { Authorization: "Bearer token-editor", "Content-Type": "application/json" },
        body: JSON.stringify({
          estadoRevision: "Aprobada",
          motivoRevision: "Verificado contra fuente oficial ENFEN",
        }),
      }),
      { repo, verifyBearerToken }
    );
    assert.strictEqual(resApprove.status, 200);
    const bodyApprove = await resApprove.json();
    assert.strictEqual(bodyApprove.data.estadoRevision, "Aprobada");
    assert.strictEqual(bodyApprove.data.revisadoPor, "riesgos@losandes.pe");
    assert.ok(bodyApprove.data.revisadoAt);
  });

  test("3. Consulta de pendientes, bloqueo de no aprobadas y acceso a página exacta de AGROPERÚ", async () => {
    const repo = createInMemorySourcesRepo();
    const actors: Record<string, AuthenticatedActor> = {
      "token-editor": { userId: "u-riesgos", email: "riesgos@losandes.pe", rol: "Productos/Riesgos" },
    };
    const verifyBearerToken = async (t: string) => actors[t] ?? null;

    await repo.insertPublications([
      {
        institucionId: "agroperu_informa",
        institucionNombre: "AGROPERÚ Informa",
        titulo: "Heladas en Puno exigen resguardo nocturno",
        enlaceOriginal: "https://www.agroperu.pe/wp-content/uploads/2026/11/ed-125.pdf#page=2",
        urlCanonica: "https://www.agroperu.pe/wp-content/uploads/2026/11/ed-125.pdf#page=2",
        hashDedup: "hash-agro-p2",
        tipoDocumento: "Nota oficial",
        fenomenos: ["Heladas"],
        ambitoTerritorial: "Puno",
        localidadesRelacionadas: ["ayaviri"],
        fechaPublicacion: "2026-11-21",
        fechaConsulta: "2026-11-23T12:00:00Z",
        vigenciaFuente: null,
        proximaRevisionEditorial: "2026-12-07",
        estadoVigencia: "Sin vencimiento definido",
        estadoRevision: "Pendiente",
        resumenFuente: "Productores protegen papa y alpacas.",
        relevanciaScore: 95, // Score alto, pero pendiente
        relevanciaMotivos: [],
        rawMetadata: {
          numeroEdicion: "Edición N° 125",
          paginaInicio: 2,
          paginaFin: 2,
          enlacePdfOriginal: "https://www.agroperu.pe/wp-content/uploads/2026/11/ed-125.pdf",
        },
      },
      {
        institucionId: "senamhi",
        institucionNombre: "SENAMHI",
        titulo: "Aviso Meteorológico N° 240",
        enlaceOriginal: "https://www.senamhi.gob.pe/?p=aviso-240",
        urlCanonica: "https://www.senamhi.gob.pe/?p=aviso-240",
        hashDedup: "hash-senamhi-240",
        tipoDocumento: "Aviso",
        fenomenos: ["Heladas"],
        ambitoTerritorial: "Puno",
        localidadesRelacionadas: ["ayaviri"],
        fechaPublicacion: "2026-11-22",
        fechaConsulta: "2026-11-23T12:00:00Z",
        vigenciaFuente: "2026-11-26",
        proximaRevisionEditorial: "2026-11-26",
        estadoVigencia: "Vigente",
        estadoRevision: "Pendiente",
        resumenFuente: "Descenso nocturno.",
        relevanciaScore: 70,
        relevanciaMotivos: [],
      },
    ]);

    // Consulta de pendientes por endpoint
    const listUrl = new URL("http://localhost/api/v1/sources/publications?estado_revision=Pendiente");
    const resList = await handleListSourcePublications(
      new Request(listUrl.toString(), { headers: { Authorization: "Bearer token-editor" } }),
      listUrl,
      { repo, verifyBearerToken }
    );
    assert.strictEqual(resList.status, 200);
    const listBody = await resList.json();
    assert.strictEqual(listBody.total, 2);

    // Mientras ambas estén Pendiente, ninguna aparece en el boletín
    const approvedBefore = await SourceIngestionService.getApprovedPublicationsForBulletin(10, repo);
    assert.strictEqual(approvedBefore.length, 0);

    // Rechazar la de AGROPERÚ (aunque tenga score 95) y aprobar SENAMHI
    await SourceIngestionService.reviewPublication(
      repo.rows[0]!.id,
      { estadoRevision: "Rechazada", revisadoPor: "riesgos@losandes.pe", motivoRevision: "No aplica" },
      repo
    );
    await SourceIngestionService.reviewPublication(
      repo.rows[1]!.id,
      { estadoRevision: "Aprobada", revisadoPor: "riesgos@losandes.pe" },
      repo
    );

    const approvedAfter = await SourceIngestionService.getApprovedPublicationsForBulletin(10, repo);
    assert.strictEqual(approvedAfter.length, 1);
    assert.strictEqual(approvedAfter[0]?.institucionId, "senamhi");

    // Acceso directo a documento original y página #page=2 de AGROPERÚ
    const resDoc = await handleGetPublicationDocument(
      repo.rows[0]!.id,
      new Request(`http://localhost/api/v1/sources/publications/${repo.rows[0]!.id}/document`, {
        headers: { Authorization: "Bearer token-editor" },
      }),
      { repo, verifyBearerToken }
    );
    assert.strictEqual(resDoc.status, 200);
    const docBody = await resDoc.json();
    assert.strictEqual(docBody.data.paginaInicio, 2);
    assert.strictEqual(docBody.data.numeroEdicion, "Edición N° 125");
    assert.ok(docBody.data.enlaceOriginal.endsWith("#page=2"));
  });

  test("4. Migración 0004 agrega auditoría de revisión y RLS restrictivo", () => {
    const sqlPath = path.resolve(process.cwd(), "supabase/migrations/0004_fuentes_revision_audit.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");
    assert.ok(sql.includes("ADD COLUMN IF NOT EXISTS revisado_por"));
    assert.ok(sql.includes("ADD COLUMN IF NOT EXISTS revisado_at"));
    assert.ok(sql.includes("ADD COLUMN IF NOT EXISTS motivo_revision"));
    assert.ok(sql.includes("FOR UPDATE TO authenticated"));
    assert.ok(sql.includes("'Productos/Riesgos', 'Administrador'"));
  });

  test("5. getApprovedPublicationsForBulletin con refDate excluye noticias vencidas o de meses anteriores", async () => {
    const repo = createInMemorySourcesRepo();
    await repo.insertPublications([
      {
        institucionId: "senamhi",
        institucionNombre: "SENAMHI",
        titulo: "Aviso de noviembre ya vencido",
        enlaceOriginal: "https://www.senamhi.gob.pe/?p=aviso-nov-1",
        urlCanonica: "https://www.senamhi.gob.pe/?p=aviso-nov-1",
        hashDedup: "hash-nov-vencido",
        tipoDocumento: "Aviso",
        fenomenos: ["Heladas"],
        ambitoTerritorial: "Puno",
        localidadesRelacionadas: ["ayaviri"],
        fechaPublicacion: "2026-11-22",
        fechaConsulta: "2026-11-23T12:00:00Z",
        vigenciaFuente: "2026-11-26",
        proximaRevisionEditorial: "2026-11-26",
        estadoVigencia: "Vigente",
        estadoRevision: "Pendiente",
        resumenFuente: "Aviso vencido.",
        relevanciaScore: 80,
        relevanciaMotivos: [],
      },
      {
        institucionId: "midagri",
        institucionNombre: "MIDAGRI",
        titulo: "Nota antigua sin vencimiento pero con revisión vencida",
        enlaceOriginal: "https://www.gob.pe/midagri/nota-oct",
        urlCanonica: "https://www.gob.pe/midagri/nota-oct",
        hashDedup: "hash-rev-vencida",
        tipoDocumento: "Nota oficial",
        fenomenos: ["Lluvias"],
        ambitoTerritorial: "Nacional",
        localidadesRelacionadas: [],
        fechaPublicacion: "2026-11-01",
        fechaConsulta: "2026-11-02T12:00:00Z",
        vigenciaFuente: null,
        proximaRevisionEditorial: "2026-11-30",
        estadoVigencia: "Sin vencimiento definido",
        estadoRevision: "Pendiente",
        resumenFuente: "Nota antigua.",
        relevanciaScore: 70,
        relevanciaMotivos: [],
      },
      {
        institucionId: "senamhi",
        institucionNombre: "SENAMHI",
        titulo: "Aviso vigente de diciembre",
        enlaceOriginal: "https://www.senamhi.gob.pe/?p=aviso-dic-1",
        urlCanonica: "https://www.senamhi.gob.pe/?p=aviso-dic-1",
        hashDedup: "hash-dic-vigente",
        tipoDocumento: "Aviso",
        fenomenos: ["Lluvias"],
        ambitoTerritorial: "Junín",
        localidadesRelacionadas: ["jauja"],
        fechaPublicacion: "2026-12-03",
        fechaConsulta: "2026-12-03T12:00:00Z",
        vigenciaFuente: "2026-12-08",
        proximaRevisionEditorial: "2026-12-08",
        estadoVigencia: "Vigente",
        estadoRevision: "Pendiente",
        resumenFuente: "Aviso vigente diciembre.",
        relevanciaScore: 90,
        relevanciaMotivos: [],
      },
    ]);

    for (const row of repo.rows) {
      await SourceIngestionService.reviewPublication(
        row.id,
        { estadoRevision: "Aprobada", revisadoPor: "riesgos@losandes.pe" },
        repo
      );
    }

    const decRefDate = new Date("2026-12-05T12:00:00Z");
    const freshInDec = await SourceIngestionService.getApprovedPublicationsForBulletin(10, repo, decRefDate);
    assert.strictEqual(freshInDec.length, 1);
    assert.strictEqual(freshInDec[0]?.hashDedup, "hash-dic-vigente");
  });

  test("6. parsePrensaNacionalRss extrae noticias climáticas de diarios nacionales y descarta antiguas o ajenas", () => {
    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0"><channel>
        <item>
          <title>SENAMHI alerta lluvias intensas en la sierra central y sur - RPP</title>
          <link>https://rpp.pe/peru/clima/lluvias-sierra</link>
          <pubDate>Tue, 01 Dec 2026 10:00:00 GMT</pubDate>
          <source url="https://rpp.pe">RPP</source>
          <description>Precipitaciones moderadas a fuertes en Junín y Puno.</description>
        </item>
        <item>
          <title>Estreno de cine en Lima este fin de semana - El Comercio</title>
          <link>https://elcomercio.pe/luces/cine</link>
          <pubDate>Tue, 01 Dec 2026 11:00:00 GMT</pubDate>
          <source url="https://elcomercio.pe">El Comercio</source>
        </item>
        <item>
          <title>Heladas registradas en octubre en Puno - Andina</title>
          <link>https://andina.pe/heladas-octubre</link>
          <pubDate>Thu, 15 Oct 2026 10:00:00 GMT</pubDate>
          <source url="https://andina.pe">Andina</source>
        </item>
      </channel></rss>`;

    const items = parsePrensaNacionalRss(rssXml, new Date("2026-12-03T12:00:00Z"));
    assert.strictEqual(items.length, 1);
    assert.strictEqual(items[0]?.institucionId, "prensa_nacional");
    assert.strictEqual(items[0]?.institucionNombre, "RPP");
    assert.strictEqual(items[0]?.tipoDocumento, "Nota oficial");
    assert.ok(items[0]?.titulo.includes("lluvias intensas"));
  });

  test("7. getPublicationsForBulletin completa automáticamente con pendientes recientes si no hay aprobadas suficientes", async () => {
    const repo = createInMemorySourcesRepo();
    await repo.insertPublications([
      {
        institucionId: "prensa_nacional",
        institucionNombre: "El Comercio",
        titulo: "Lluvias en sierra norte elevan caudal de ríos en Cajamarca",
        enlaceOriginal: "https://elcomercio.pe/peru/lluvias-cajamarca",
        urlCanonica: "https://elcomercio.pe/peru/lluvias-cajamarca",
        hashDedup: "hash-prensa-pendiente-1",
        tipoDocumento: "Nota oficial",
        fenomenos: ["Lluvias"],
        ambitoTerritorial: "Cajamarca",
        localidadesRelacionadas: ["jaen"],
        fechaPublicacion: "2026-12-02",
        fechaConsulta: "2026-12-03T12:00:00Z",
        vigenciaFuente: null,
        proximaRevisionEditorial: "2026-12-18",
        estadoVigencia: "Sin vencimiento definido",
        estadoRevision: "Pendiente",
        resumenFuente: "Incremento de lluvias en Jaén y San Ignacio.",
        relevanciaScore: 85,
        relevanciaMotivos: [],
      },
      {
        institucionId: "senamhi",
        institucionNombre: "SENAMHI",
        titulo: "Aviso rechazado manualmente",
        enlaceOriginal: "https://www.senamhi.gob.pe/?p=rechazado",
        urlCanonica: "https://www.senamhi.gob.pe/?p=rechazado",
        hashDedup: "hash-rechazado-1",
        tipoDocumento: "Aviso",
        fenomenos: ["Heladas"],
        ambitoTerritorial: "Puno",
        localidadesRelacionadas: [],
        fechaPublicacion: "2026-12-02",
        fechaConsulta: "2026-12-03T12:00:00Z",
        vigenciaFuente: "2026-12-10",
        proximaRevisionEditorial: "2026-12-10",
        estadoVigencia: "Vigente",
        estadoRevision: "Rechazada",
        resumenFuente: "No incluir.",
        relevanciaScore: 95,
        relevanciaMotivos: [],
      },
    ]);

    await SourceIngestionService.reviewPublication(
      repo.rows[1]!.id,
      { estadoRevision: "Rechazada", revisadoPor: "riesgos@losandes.pe" },
      repo
    );

    const selected = await SourceIngestionService.getPublicationsForBulletin(
      8,
      repo,
      new Date("2026-12-03T12:00:00Z")
    );
    assert.strictEqual(selected.length, 1);
    assert.strictEqual(selected[0]?.hashDedup, "hash-prensa-pendiente-1");
  });
});

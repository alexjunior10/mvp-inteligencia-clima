/**
 * Suite de Pruebas — Entregable 3B:
 * Conectores de fuentes oficiales (ENFEN, SENAMHI, CENEPRED, COEN/INDECI, MIDAGRI, ANA, INIA, IGP)
 * y conector especializado AGROPERÚ Informa (catálogo de ediciones + PDF página a página).
 */

import { describe, test } from "node:test";
import assert from "node:assert";
import zlib from "node:zlib";
import { SourceIngestionService } from "../src/server/services/bulletin/source-ingestion.service";
import {
  AgroperuConnector,
  CenepredConnector,
  CoenIndeciConnector,
  EnfenConnector,
  SenamhiConnector,
  createAnaConnector,
  createIgpConnector,
  createIniaConnector,
  createMidagriConnector,
  extractPdfPagesFromBuffer,
} from "../src/server/services/bulletin/connectors";
import { canonicalizeUrl } from "../src/server/services/bulletin/source-normalizer";

function buildMockPdfWithFlatePages(pageTexts: string[]): Uint8Array {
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

describe("Entregable 3B: Conectores oficiales y AGROPERÚ Informa", () => {
  test("1. Conectores oficiales prioritarios y complementarios extraen con trazabilidad y estado Pendiente", async () => {
    const refDate = new Date("2026-11-23T12:00:00Z");
    const fixtures: Record<string, string> = {
      enfen: `<article><a href="/institucion/enfen/informes-publicaciones/123-comunicado-15">Comunicado Oficial ENFEN N° 15-2026</a><p>20 de noviembre de 2026. Condición No Activo en Niño 1+2.</p></article>`,
      senamhi: `<div><a href="/?p=aviso-meteorologico&n=235">Aviso Meteorológico N° 235: Descenso de temperatura nocturna en sierra sur</a><p>Emisión: 22/11/2026. Vigencia hasta el 26/11/2026. Nivel Naranja en Puno y Ayacucho.</p></div>`,
      cenepred: `<div><a href="/institucion/cenepred/informes-publicaciones/escenario-heladas">Escenario de riesgo por bajas temperaturas y heladas 2026</a><p>Publicado el 18/11/2026 para sierra centro y sur.</p></div>`,
      indeci: `<div><a href="/institucion/indeci/noticias/reporte-heladas">Reporte de emergencia por heladas y lluvias en Puno y Huánuco</a><p>22/11/2026. Afectación a vías rurales y pasturas.</p><a href="/institucion/indeci/noticias/simulacro-oficina">Capacitación administrativa interna</a></div>`,
      midagri: `<div><a href="/institucion/midagri/noticias/avance-siembras">MIDAGRI informa avance de siembras de campaña 2026-2027</a><p>21/11/2026.</p></div>`,
      ana: `<div><a href="/institucion/ana/noticias/monitoreo-cuencas">ANA monitorea disponibilidad hídrica en cuencas del sur</a><p>21/11/2026.</p></div>`,
      inia: `<div><a href="/institucion/inia/noticias/papa-tolerante">INIA libera variedad de papa tolerante a heladas</a><p>19/11/2026.</p></div>`,
      igp: `<div><a href="/institucion/igp/noticias/boletin-enso">IGP publica boletín técnico ENSO noviembre 2026</a><p>20/11/2026.</p></div>`,
    };

    const fetchText = async (url: string) => {
      if (url.includes("enfen")) return fixtures.enfen!;
      if (url.includes("senamhi")) return fixtures.senamhi!;
      if (url.includes("cenepred")) return fixtures.cenepred!;
      if (url.includes("indeci")) return fixtures.indeci!;
      if (url.includes("midagri")) return fixtures.midagri!;
      if (url.includes("ana")) return fixtures.ana!;
      if (url.includes("inia")) return fixtures.inia!;
      if (url.includes("igp")) return fixtures.igp!;
      throw new Error(`URL no esperada: ${url}`);
    };

    const connectors = [
      new EnfenConnector(),
      new SenamhiConnector(),
      new CenepredConnector(),
      new CoenIndeciConnector(),
      createMidagriConnector(),
      createAnaConnector(),
      createIniaConnector(),
      createIgpConnector(),
    ];

    const summary = await SourceIngestionService.collectFromConnectors(
      { fechaReferencia: refDate, fetchText },
      connectors
    );

    assert.strictEqual(summary.logs.length, 8);
    assert.ok(summary.logs.every((l) => l.estado === "Exitoso"));
    assert.strictEqual(summary.records.length, 8);

    for (const rec of summary.records) {
      assert.strictEqual(rec.estadoRevision, "Pendiente");
      assert.ok(rec.enlaceOriginal.startsWith("https://"));
    }

    const senamhiRec = summary.records.find((r) => r.institucionId === "senamhi");
    assert.strictEqual(senamhiRec?.vigenciaFuente, "2026-11-26");
    assert.strictEqual(senamhiRec?.estadoVigencia, "Vigente");

    const enfenRec = summary.records.find((r) => r.institucionId === "enfen");
    assert.strictEqual(enfenRec?.vigenciaFuente, null);
    assert.strictEqual(enfenRec?.estadoVigencia, "Sin vencimiento definido");
  });

  test("2. Aislamiento de fallos y deduplicación: un error en una fuente no detiene las demás ni inventa noticias", async () => {
    const refDate = new Date("2026-11-23T12:00:00Z");
    const fetchText = async (url: string) => {
      if (url.includes("senamhi")) {
        throw new Error("Timeout HTTP 504 en SENAMHI");
      }
      return `<div><a href="/institucion/enfen/informes-publicaciones/c16">Comunicado Oficial ENFEN N° 16-2026</a><p>22/11/2026.</p></div>`;
    };

    const summary1 = await SourceIngestionService.collectFromConnectors(
      { fechaReferencia: refDate, fetchText },
      [new SenamhiConnector(), new EnfenConnector()]
    );

    const senamhiLog = summary1.logs.find((l) => l.fuenteId === "senamhi");
    const enfenLog = summary1.logs.find((l) => l.fuenteId === "enfen");

    assert.strictEqual(senamhiLog?.estado, "Error");
    assert.strictEqual(senamhiLog?.nuevas, 0);
    assert.ok(senamhiLog?.error?.includes("Timeout HTTP 504"));

    assert.strictEqual(enfenLog?.estado, "Exitoso");
    assert.strictEqual(enfenLog?.nuevas, 1);
    assert.strictEqual(summary1.records.length, 1);

    // Segunda corrida con hashes ya existentes -> 0 nuevas, 1 duplicada omitida
    const existingHashes = new Set(summary1.records.map((r) => r.hashDedup));
    const summary2 = await SourceIngestionService.collectFromConnectors(
      { fechaReferencia: refDate, fetchText },
      [new EnfenConnector()],
      existingHashes
    );
    assert.strictEqual(summary2.records.length, 0);
    assert.strictEqual(summary2.logs[0]?.duplicadasOmitidas, 1);
  });

  test("3. AGROPERÚ Informa extrae artículos individuales de PDF, conserva páginas/edición y omite ediciones ya procesadas", async () => {
    const refDate = new Date("2026-11-23T12:00:00Z");
    const catalogHtml = `
      <div class="ediciones">
        <a href="https://www.agroperu.pe/wp-content/uploads/2026/11/agroperu-edicion-120.pdf">Edición N° 120 - Noviembre 2026</a>
        <span>Publicado el 20 de noviembre de 2026</span>
        <a href="https://www.agroperu.pe/wp-content/uploads/2026/10/agroperu-edicion-119.pdf">Edición N° 119 - Octubre 2026</a>
      </div>
    `;

    const pdfEd120 = buildMockPdfWithFlatePages([
      "NOTICIA: Financiamiento rural y tasa agraria nacional 2026\nEl sector agrario nacional accede a nuevas líneas de crédito y seguro agrario para campañas de arroz y maíz.",
      "REPORTAJE: Heladas afectan papa y quinua en Puno\nProductores de Puno refuerzan cobertizos y prevención ante descenso térmico nocturno.",
    ]);

    const processedEd119 = new Set([
      canonicalizeUrl("https://www.agroperu.pe/wp-content/uploads/2026/10/agroperu-edicion-119.pdf"),
    ]);

    const pagesCheck = await extractPdfPagesFromBuffer(pdfEd120);
    assert.strictEqual(pagesCheck.length, 2);

    const connector = new AgroperuConnector();
    const res = await connector.fetchLatest({
      fechaReferencia: refDate,
      processedEditionKeys: processedEd119,
      fetchText: async () => catalogHtml,
      fetchBuffer: async (pdfUrl) => {
        if (pdfUrl.includes("119")) {
          throw new Error("No debería descargar edición 119 ya procesada");
        }
        return pdfEd120;
      },
    });

    assert.strictEqual(res.estado, "Exitoso");
    // Extrae ambos artículos sin descartar el artículo nacional aunque no mencione las 29 localidades
    assert.strictEqual(res.items.length, 2);

    const art1 = res.items[0]!;
    assert.strictEqual(art1.institucionId, "agroperu_informa");
    assert.ok(art1.enlaceOriginal.endsWith("#page=1"));
    assert.strictEqual(art1.rawMetadata?.numeroEdicion, "Edición N° 120");
    assert.strictEqual(art1.rawMetadata?.paginaInicio, 1);
    assert.strictEqual(art1.rawMetadata?.categoriaTematica, "Financiamiento y desarrollo rural");
    assert.deepStrictEqual(art1.rawMetadata?.evaluacionIa, { estado: "pendiente_evaluacion" });

    const art2 = res.items[1]!;
    assert.ok(art2.enlaceOriginal.endsWith("#page=2"));
    assert.strictEqual(art2.rawMetadata?.categoriaTematica, "Clima y riesgos agroclimáticos");

    // Ingesta completa valida que entran como Pendiente
    const summary = await SourceIngestionService.collectFromConnectors(
      {
        fechaReferencia: refDate,
        processedEditionKeys: processedEd119,
        fetchText: async () => catalogHtml,
        fetchBuffer: async () => pdfEd120,
      },
      [connector]
    );
    assert.strictEqual(summary.records.length, 2);
    assert.ok(summary.records.every((r) => r.estadoRevision === "Pendiente"));
  });

  test("4. AGROPERÚ Informa marca requiere_ocr sin inventar texto cuando el PDF no tiene capa legible", async () => {
    const refDate = new Date("2026-11-23T12:00:00Z");
    const catalogHtml = `<a href="https://www.agroperu.pe/wp-content/uploads/2026/11/edicion-121.pdf">Edición N° 121</a>`;
    const scannedPdfEmptyText = new Uint8Array(Buffer.from("%PDF-1.4\n%%EOF", "latin1"));

    const connector = new AgroperuConnector();
    const res = await connector.fetchLatest({
      fechaReferencia: refDate,
      fetchText: async () => catalogHtml,
      fetchBuffer: async () => scannedPdfEmptyText,
    });

    assert.strictEqual(res.estado, "Exitoso");
    assert.strictEqual(res.items.length, 1);
    assert.strictEqual(res.items[0]?.rawMetadata?.estadoExtraccion, "requiere_ocr");
    assert.ok(res.items[0]?.resumenFuente.includes("requiere OCR"));
  });
});

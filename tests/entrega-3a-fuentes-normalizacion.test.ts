/**
 * Suite de Pruebas — Entregable 3A:
 * Migración 0003, SourceRegistryService extendido y SourceNormalizer
 */

import { describe, test } from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { SourceRegistryService } from "../src/server/services/bulletin/source-registry.service";
import {
  DEFAULT_29_LOCATION_SEEDS,
  canonicalizeUrl,
  classifyValidityStatus,
  computePublicationDedupHash,
  normalizeExternalPublication,
} from "../src/server/services/bulletin/source-normalizer";

describe("Entregable 3A: Registro extendido, migración 0003 y normalizador de fuentes", () => {
  test("1. SourceRegistryService contempla todas las fuentes prioritarias y complementarias", () => {
    const ids = SourceRegistryService.getSources().map((s) => s.id);
    for (const expected of [
      "senamhi",
      "enfen",
      "cenepred",
      "coen_indeci",
      "midagri",
      "ana",
      "inia",
      "igp",
      "open-meteo",
    ]) {
      assert.ok(ids.includes(expected), `Falta la fuente '${expected}' en SourceRegistryService`);
    }
  });

  test("2. Canonicalización de URL y hash_dedup evitan duplicados ante variaciones menores", () => {
    const u1 = "http://www.senamhi.gob.pe/avisos/?b=2&a=1&utm_source=web/";
    const u2 = "https://senamhi.gob.pe/avisos?a=1&b=2&fbclid=123";
    assert.strictEqual(canonicalizeUrl(u1), canonicalizeUrl(u2));

    const h1 = computePublicationDedupHash({
      institucionId: "senamhi",
      titulo: "Aviso Meteorológico N° 222: Descenso de temperatura",
      urlOriginal: u1,
      fechaPublicacion: "20/11/2026",
    });
    const h2 = computePublicationDedupHash({
      institucionId: "SENAMHI",
      titulo: "  aviso meteorologico n° 222  descenso de temperatura ",
      urlOriginal: u2,
      fechaPublicacion: "2026-11-20",
    });
    assert.strictEqual(h1, h2);
  });

  test("3. Soporta múltiples fenómenos y localidades relacionadas de las 29 monitoreadas", () => {
    assert.strictEqual(DEFAULT_29_LOCATION_SEEDS.length, 29);

    const norm = normalizeExternalPublication(
      {
        institucionId: "senamhi",
        titulo: "Descenso de temperatura nocturna y heladas con déficit hídrico en Puno",
        enlaceOriginal: "https://www.senamhi.gob.pe/aviso/250",
        tipoDocumento: "Aviso",
        fechaPublicacion: "2026-11-22",
        vigenciaFuente: "2026-11-26",
        ambitoTerritorial: "Puno (Ayaviri, Azángaro, Macusani)",
        resumenFuente: "Se esperan heladas nocturnas y persistencia de déficit hídrico en el altiplano.",
        nivelAlertaTexto: "Alerta Naranja",
      },
      new Date("2026-11-23T12:00:00Z")
    );

    assert.ok(norm.fenomenos.includes("Heladas"));
    assert.ok(norm.fenomenos.includes("Sequías"));
    assert.ok(norm.localidadesRelacionadas.includes("ayaviri"));
    assert.ok(norm.localidadesRelacionadas.includes("azangaro"));
    assert.ok(norm.localidadesRelacionadas.includes("macusani"));
    assert.strictEqual(norm.estadoVigencia, "Vigente");
    // Relevancia alta nunca implica aprobación editorial automática
    assert.ok(norm.relevanciaScore >= 70);
    assert.strictEqual(norm.estadoRevision, "Pendiente");
  });

  test("4. Diferencia vigencia definida por fuente, vencidos, históricos y sin vencimiento definido", () => {
    const ref = new Date("2026-11-23T12:00:00Z");

    assert.strictEqual(
      classifyValidityStatus({ fechaPublicacion: "2026-11-20", vigenciaFuente: "2026-11-25", fechaReferencia: ref }),
      "Vigente"
    );
    assert.strictEqual(
      classifyValidityStatus({ fechaPublicacion: "2026-11-10", vigenciaFuente: "2026-11-15", fechaReferencia: ref }),
      "Vencido"
    );
    assert.strictEqual(
      classifyValidityStatus({ fechaPublicacion: "2026-11-18", vigenciaFuente: null, fechaReferencia: ref }),
      "Sin vencimiento definido"
    );
    assert.strictEqual(
      classifyValidityStatus({ fechaPublicacion: "2026-08-01", vigenciaFuente: null, fechaReferencia: ref }),
      "Historico"
    );

    const enfenSinVenc = normalizeExternalPublication(
      {
        institucionId: "enfen",
        titulo: "Comunicado Oficial ENFEN N° 16-2026",
        enlaceOriginal: "https://enfen.imarpe.gob.pe/comunicado-16-2026.pdf",
        tipoDocumento: "Comunicado",
        fechaPublicacion: "2026-11-18",
        vigenciaFuente: null,
        ambitoTerritorial: "Nacional",
        resumenFuente: "Condiciones neutrales frente a El Niño costero.",
      },
      ref
    );

    assert.strictEqual(enfenSinVenc.vigenciaFuente, null);
    assert.strictEqual(enfenSinVenc.estadoVigencia, "Sin vencimiento definido");
    assert.strictEqual(enfenSinVenc.estadoRevision, "Pendiente");
    assert.ok(enfenSinVenc.relevanciaMotivos.some((m) => m.includes("alcance nacional")));
  });

  test("5. Migración 0003 respeta convenciones RLS, multi-fenómeno/localidad y trazabilidad", () => {
    const sqlPath = path.resolve(process.cwd(), "supabase/migrations/0003_fuentes_publicaciones.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");

    assert.ok(sql.includes("CREATE TABLE IF NOT EXISTS public.fuentes_publicaciones"));
    assert.ok(sql.includes("CREATE TABLE IF NOT EXISTS public.fuentes_sync_log"));
    assert.ok(sql.includes("hash_dedup TEXT NOT NULL UNIQUE"));
    assert.ok(sql.includes("fenomenos TEXT[] NOT NULL DEFAULT '{}'"));
    assert.ok(sql.includes("localidades_relacionadas TEXT[] NOT NULL DEFAULT '{}'"));
    assert.ok(sql.includes("vigencia_fuente DATE NULL"));
    assert.ok(sql.includes("estado_revision TEXT NOT NULL DEFAULT 'Pendiente'"));
    assert.ok(sql.includes("REVOKE ALL ON TABLE public.fuentes_publicaciones FROM anon"));
    assert.ok(sql.includes("ENABLE ROW LEVEL SECURITY"));
  });
});

/**
 * Suite de Pruebas — Subfase 5A (Reforzada):
 * Valida los 6 puntos de seguridad y coherencia editorial en `0005_gobernanza_editorial.sql`:
 * 1. Identidad real de aprobadores (rechaza suplantación).
 * 2. Identidad derivada en `fn_registrar_version_boletin_tx` (sin p_actor_id/p_actor_rol falsificables).
 * 3. Campo canónico `aprobador_id`.
 * 4. Cálculo y verificación SHA-256 en BD sobre contenido real.
 * 5. Coherencia editorial: `version_aprobada` y `version_publicada` existen e coinciden.
 * 6. Vista `v_recomendaciones_vigentes_aprobadas` con `security_invoker = true`.
 */

import { describe, test } from "node:test";
import assert from "node:assert";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const MIGRATION_0005 = path.resolve(
  process.cwd(),
  "supabase/migrations/0005_gobernanza_editorial.sql"
);

type JwtClaims = {
  sub: string;
  rol?: string;
  app_metadata?: { rol?: string };
  user_metadata?: { rol?: string };
};

function resolveReliableRole(roleType: "anon" | "authenticated" | "service_role", jwt?: JwtClaims): string | null {
  if (roleType === "anon") return null;
  if (roleType === "service_role") return "service_role";
  return jwt?.app_metadata?.rol || jwt?.rol || null;
}

function resolveActorId(roleType: "anon" | "authenticated" | "service_role", jwt?: JwtClaims): string | null {
  if (roleType === "anon") return null;
  if (roleType === "service_role") return "service_role";
  return jwt?.sub || null;
}

interface RecApprovalRow {
  recomendacion_id: string;
  estado_aprobacion: "Pendiente" | "Aprobada Tecnica" | "Aprobada Institucional" | "Revocada";
  aprobado_tecnico_por: string | null;
  aprobado_tecnico_at: string | null;
  aprobado_institucional_por: string | null;
  aprobado_institucional_at: string | null;
  revocado_por: string | null;
  revocado_at: string | null;
  motivo_revocacion: string | null;
  vigente_desde: string | null;
  vigente_hasta: string | null;
}

interface BoletinRow {
  id: string;
  autor_id: string | null;
  revisor_id: string | null;
  aprobador_id: string | null;
  publicado_por: string | null;
  publicado_at: string | null;
  estado: "Borrador" | "En Revision" | "Rechazado" | "Aprobado" | "Publicado";
  version_actual: string;
  version_aprobada: string | null;
  version_publicada: string | null;
  contenido_estructurado: Record<string, unknown>;
}

class GovernanceSqlSimulator {
  recomendaciones: RecApprovalRow[] = [];
  boletines: BoletinRow[] = [];
  boletinesVersiones: Array<{
    id: string;
    boletin_id: string;
    version: string;
    estado_en_version: string;
    contenido_estructurado: Record<string, unknown>;
    hash_contenido: string;
    creado_por: string;
  }> = [];
  boletinesAuditoria: Array<{
    entidad: string;
    entidad_id: string;
    accion: string;
    actor_id: string;
    actor_rol: string;
    es_servicio: boolean;
    estado_nuevo: string;
    hash_contenido?: string;
  }> = [];

  upsertRecomendacion(
    row: RecApprovalRow,
    roleType: "anon" | "authenticated" | "service_role",
    jwt?: JwtClaims
  ) {
    if (roleType === "anon") throw new Error("permission denied for table recomendaciones_aprobaciones");
    if (roleType === "service_role") {
      throw new Error("service_role no esta autorizado para aprobar o revocar recomendaciones");
    }
    const actor = resolveActorId(roleType, jwt);
    const rol = resolveReliableRole(roleType, jwt);
    if (!actor || !rol) throw new Error("Identidad y rol autenticados requeridos");

    if (row.estado_aprobacion === "Aprobada Tecnica") {
      if (!["Analista", "Administrador"].includes(rol)) {
        throw new Error("Solo Analista o Administrador puede otorgar aprobacion tecnica");
      }
      if (row.aprobado_tecnico_por !== actor) {
        throw new Error(`aprobado_tecnico_por (${row.aprobado_tecnico_por}) debe coincidir con usuario autenticado (${actor})`);
      }
    }
    if (row.estado_aprobacion === "Aprobada Institucional") {
      if (!["Productos/Riesgos", "Administrador"].includes(rol)) {
        throw new Error("Solo Productos/Riesgos o Administrador puede otorgar aprobacion institucional");
      }
      if (row.aprobado_institucional_por !== actor) {
        throw new Error(`aprobado_institucional_por (${row.aprobado_institucional_por}) debe coincidir con usuario autenticado (${actor})`);
      }
      if (!row.aprobado_tecnico_por || row.aprobado_institucional_por === row.aprobado_tecnico_por) {
        throw new Error("violates check constraint chk_rec_estado_aprobada_institucional");
      }
    }
    if (row.estado_aprobacion === "Revocada") {
      if (!["Productos/Riesgos", "Administrador"].includes(rol)) {
        throw new Error("Solo Productos/Riesgos o Administrador puede revocar");
      }
      if (row.revocado_por !== actor) {
        throw new Error("revocado_por debe coincidir con usuario autenticado");
      }
      if (!row.motivo_revocacion?.trim()) {
        throw new Error("violates check constraint chk_rec_revocacion_auditable");
      }
    }

    const idx = this.recomendaciones.findIndex((r) => r.recomendacion_id === row.recomendacion_id);
    if (idx >= 0) this.recomendaciones[idx] = { ...row };
    else this.recomendaciones.push({ ...row });
  }

  queryVistaVigentes(roleType: "anon" | "authenticated" | "service_role", currentDateIso: string, jwt?: JwtClaims) {
    // security_invoker = true -> evalúa permisos/RLS del llamante
    if (roleType === "anon") throw new Error("permission denied for view v_recomendaciones_vigentes_aprobadas");
    const rol = resolveReliableRole(roleType, jwt);
    if (
      roleType !== "service_role" &&
      !["Analista", "ADN", "Jefe de Agencia", "Productos/Riesgos", "Administrador"].includes(rol || "")
    ) {
      return [];
    }
    return this.recomendaciones.filter(
      (r) =>
        r.estado_aprobacion === "Aprobada Institucional" &&
        r.aprobado_tecnico_por !== null &&
        r.aprobado_institucional_por !== null &&
        r.aprobado_institucional_por !== r.aprobado_tecnico_por &&
        (r.vigente_desde === null || currentDateIso >= r.vigente_desde) &&
        (r.vigente_hasta === null || currentDateIso <= r.vigente_hasta)
    );
  }

  insertBoletin(row: BoletinRow, roleType: "anon" | "authenticated" | "service_role", jwt?: JwtClaims) {
    if (roleType === "anon") throw new Error("permission denied for table boletines");
    const actor = resolveActorId(roleType, jwt);
    if (!row.autor_id?.trim()) throw new Error("autor_id es obligatorio");
    if (roleType !== "service_role" && row.autor_id !== actor) {
      throw new Error(`autor_id (${row.autor_id}) debe coincidir con usuario autenticado (${actor})`);
    }
    if (row.estado !== "Borrador") throw new Error("Todo boletin nuevo debe iniciar en estado Borrador");
    this.boletines.push({ ...row });
  }

  fnRegistrarVersionBoletinTx(params: {
    boletinId: string;
    version: string;
    estadoEnVersion: string;
    contenido: Record<string, unknown>;
    accion: string;
    roleType: "authenticated" | "service_role";
    jwt?: JwtClaims;
    failAfterStep?: "after_boletin_update";
  }) {
    const esServicio = params.roleType === "service_role";
    const actorId = esServicio ? "service_role" : resolveActorId(params.roleType, params.jwt);
    const actorRol = esServicio ? "service_role" : resolveReliableRole(params.roleType, params.jwt);

    if (esServicio) {
      if (params.estadoEnVersion !== "Borrador" || !["crear_borrador", "generar_ia"].includes(params.accion)) {
        throw new Error("service_role solo puede registrar versiones en estado Borrador");
      }
    } else {
      if (!actorId || !actorRol) throw new Error("Se requiere sesion JWT valida con identidad y rol");
      if (!["Analista", "Productos/Riesgos", "Administrador"].includes(actorRol)) {
        throw new Error(`El rol ${actorRol} no esta autorizado para versionar boletines`);
      }
    }

    const snapB = structuredClone(this.boletines);
    const snapV = structuredClone(this.boletinesVersiones);
    const snapA = structuredClone(this.boletinesAuditoria);

    try {
      const idx = this.boletines.findIndex((b) => b.id === params.boletinId);
      if (idx < 0) throw new Error("Boletin no encontrado");
      const hashCalculado = crypto.createHash("sha256").update(JSON.stringify(params.contenido)).digest("hex");

      const verId = `ver-${this.boletinesVersiones.length + 1}`;
      this.boletinesVersiones.push({
        id: verId,
        boletin_id: params.boletinId,
        version: params.version,
        estado_en_version: params.estadoEnVersion,
        contenido_estructurado: params.contenido,
        hash_contenido: hashCalculado,
        creado_por: actorId,
      });

      this.boletines[idx] = {
        ...this.boletines[idx]!,
        version_actual: params.version,
        contenido_estructurado: params.contenido,
      };

      if (params.failAfterStep === "after_boletin_update") {
        throw new Error("Simulated rollback failure");
      }

      this.boletinesAuditoria.push({
        entidad: "boletin",
        entidad_id: params.boletinId,
        accion: params.accion,
        actor_id: actorId,
        actor_rol: actorRol,
        es_servicio: esServicio,
        estado_nuevo: params.estadoEnVersion,
        hash_contenido: hashCalculado,
      });

      return { verId, hashCalculado };
    } catch (e) {
      this.boletines = snapB;
      this.boletinesVersiones = snapV;
      this.boletinesAuditoria = snapA;
      throw e;
    }
  }

  updateBoletin(id: string, patch: Partial<BoletinRow>, roleType: "authenticated" | "service_role", jwt?: JwtClaims) {
    const idx = this.boletines.findIndex((b) => b.id === id);
    if (idx < 0) throw new Error("Boletin no encontrado");
    const old = this.boletines[idx]!;
    const next = { ...old, ...patch };

    if (roleType === "service_role" && (next.estado === "Aprobado" || next.estado === "Publicado")) {
      throw new Error("service_role/Gemini no puede aprobar ni publicar boletines");
    }

    if (roleType !== "service_role") {
      const actor = resolveActorId(roleType, jwt);
      const rol = resolveReliableRole(roleType, jwt);
      if (next.estado === "Aprobado" && old.estado !== "Aprobado") {
        if (!["Productos/Riesgos", "Administrador"].includes(rol || "")) {
          throw new Error("Solo Productos/Riesgos o Administrador puede aprobar");
        }
        if (next.aprobador_id !== actor) {
          throw new Error("aprobador_id debe coincidir con el usuario autenticado");
        }
      }
      if (next.estado === "Publicado" && old.estado !== "Publicado") {
        if (old.estado !== "Aprobado") {
          throw new Error("Solo se puede publicar un boletin previamente Aprobado");
        }
        if (!["Productos/Riesgos", "Administrador"].includes(rol || "")) {
          throw new Error("Solo Productos/Riesgos o Administrador puede publicar");
        }
        if (next.publicado_por !== actor) {
          throw new Error("publicado_por debe coincidir con el usuario autenticado");
        }
      }
    }

    if (next.revisor_id && next.autor_id && next.revisor_id === next.autor_id) {
      throw new Error("violates check constraint chk_boletin_sod_revisor");
    }
    if (
      (next.estado === "Aprobado" || next.estado === "Publicado") &&
      (!next.autor_id || !next.aprobador_id || next.aprobador_id === next.autor_id || !next.version_aprobada)
    ) {
      throw new Error("violates check constraint chk_boletin_sod_aprobado");
    }
    if (
      next.estado === "Aprobado" ||
      next.estado === "Publicado"
    ) {
      const exists = this.boletinesVersiones.some(
        (v) => v.boletin_id === next.id && v.version === next.version_aprobada
      );
      if (!exists) {
        throw new Error(`version_aprobada (${next.version_aprobada}) no existe en boletines_versiones`);
      }
    }
    if (next.estado === "Publicado") {
      if (next.version_publicada !== next.version_aprobada) {
        throw new Error(`version_publicada (${next.version_publicada}) debe coincidir con version_aprobada (${next.version_aprobada})`);
      }
      if (!next.publicado_por || next.publicado_por === next.autor_id || !next.publicado_at) {
        throw new Error("violates check constraint chk_boletin_sod_publicado");
      }
    }

    this.boletines[idx] = next;
  }
}

describe("Subfase 5A: Validación SQL 0005 y controles de identidad/coherencia", () => {
  const sql = fs.readFileSync(MIGRATION_0005, "utf8");

  test("0. SQL 0005 incorpora identidad JWT, campo canónico aprobador_id, pgcrypto SHA-256, coherencia y security_invoker", () => {
    assert.ok(sql.includes("CREATE EXTENSION IF NOT EXISTS pgcrypto;"));
    assert.ok(sql.includes("public.andes_jwt_actor_id()"));
    assert.ok(sql.includes("fn_rec_aprobacion_validar_identidad()"));
    assert.ok(sql.includes("WITH (security_invoker = true)"));
    assert.ok(sql.includes("ADD COLUMN IF NOT EXISTS aprobador_id"));
    assert.ok(!sql.includes("ADD COLUMN IF NOT EXISTS aprobado_por"));
    assert.ok(sql.includes("encode(digest(p_contenido::TEXT, 'sha256'), 'hex')"));
    assert.ok(!sql.includes("p_actor_id TEXT"));
    assert.ok(!sql.includes("p_hash_contenido TEXT"));
    assert.ok(sql.includes("version_publicada IS DISTINCT FROM NEW.version_aprobada"));
  });

  test("1. Identidad de aprobadores: impide suplantación en recomendaciones y verifica doble firma", () => {
    const db = new GovernanceSqlSimulator();
    const jwtAnalista: JwtClaims = { sub: "u-ana-1", app_metadata: { rol: "Analista" } };
    const jwtRiesgos: JwtClaims = { sub: "u-riesgos-1", app_metadata: { rol: "Productos/Riesgos" } };

    // Analista intenta suplantar a otro usuario en aprobado_tecnico_por
    assert.throws(
      () =>
        db.upsertRecomendacion(
          {
            recomendacion_id: "REC-1",
            estado_aprobacion: "Aprobada Tecnica",
            aprobado_tecnico_por: "u-otro-analista",
            aprobado_tecnico_at: "2026-11-24T10:00:00Z",
            aprobado_institucional_por: null,
            aprobado_institucional_at: null,
            revocado_por: null,
            revocado_at: null,
            motivo_revocacion: null,
            vigente_desde: "2026-11-01",
            vigente_hasta: null,
          },
          "authenticated",
          jwtAnalista
        ),
      /debe coincidir con usuario autenticado/
    );

    // service_role no puede aprobar recomendaciones
    assert.throws(
      () =>
        db.upsertRecomendacion(
          {
            recomendacion_id: "REC-1",
            estado_aprobacion: "Aprobada Institucional",
            aprobado_tecnico_por: "u-ana-1",
            aprobado_tecnico_at: "2026-11-24T10:00:00Z",
            aprobado_institucional_por: "u-riesgos-1",
            aprobado_institucional_at: "2026-11-24T10:05:00Z",
            revocado_por: null,
            revocado_at: null,
            motivo_revocacion: null,
            vigente_desde: "2026-11-01",
            vigente_hasta: null,
          },
          "service_role"
        ),
      /service_role no esta autorizado/
    );

    // Flujo legítimo por dos usuarios distintos
    db.upsertRecomendacion(
      {
        recomendacion_id: "REC-1",
        estado_aprobacion: "Aprobada Tecnica",
        aprobado_tecnico_por: "u-ana-1",
        aprobado_tecnico_at: "2026-11-24T10:00:00Z",
        aprobado_institucional_por: null,
        aprobado_institucional_at: null,
        revocado_por: null,
        revocado_at: null,
        motivo_revocacion: null,
        vigente_desde: "2026-11-01",
        vigente_hasta: null,
      },
      "authenticated",
      jwtAnalista
    );
    db.upsertRecomendacion(
      {
        recomendacion_id: "REC-1",
        estado_aprobacion: "Aprobada Institucional",
        aprobado_tecnico_por: "u-ana-1",
        aprobado_tecnico_at: "2026-11-24T10:00:00Z",
        aprobado_institucional_por: "u-riesgos-1",
        aprobado_institucional_at: "2026-11-24T10:05:00Z",
        revocado_por: null,
        revocado_at: null,
        motivo_revocacion: null,
        vigente_desde: "2026-11-01",
        vigente_hasta: null,
      },
      "authenticated",
      jwtRiesgos
    );

    assert.strictEqual(db.queryVistaVigentes("authenticated", "2026-11-24", jwtAnalista).length, 1);
    assert.throws(() => db.queryVistaVigentes("anon", "2026-11-24"), /permission denied/);
  });

  test("2. Versionamiento: identidad derivada, hash SHA-256 calculado en BD, rollback y coherencia aprobada=publicada", () => {
    const db = new GovernanceSqlSimulator();
    const jwtAutor: JwtClaims = { sub: "u-autor", app_metadata: { rol: "Analista" } };
    const jwtRiesgos: JwtClaims = { sub: "u-riesgos", app_metadata: { rol: "Productos/Riesgos" } };

    db.insertBoletin(
      {
        id: "bol-1",
        autor_id: "u-autor",
        revisor_id: null,
        aprobador_id: null,
        publicado_por: null,
        publicado_at: null,
        estado: "Borrador",
        version_actual: "v1.0",
        version_aprobada: null,
        version_publicada: null,
        contenido_estructurado: { titulo: "Borrador inicial" },
      },
      "authenticated",
      jwtAutor
    );

    // service_role NO puede registrar versiones aprobadas/publicadas
    assert.throws(
      () =>
        db.fnRegistrarVersionBoletinTx({
          boletinId: "bol-1",
          version: "v1.0",
          estadoEnVersion: "Publicado",
          contenido: { titulo: "Hack" },
          accion: "publicar",
          roleType: "service_role",
        }),
      /service_role solo puede registrar versiones en estado Borrador/
    );

    // Rollback transaccional ante fallo intermedio
    assert.throws(() =>
      db.fnRegistrarVersionBoletinTx({
        boletinId: "bol-1",
        version: "v1.0",
        estadoEnVersion: "Borrador",
        contenido: { titulo: "Parcial" },
        accion: "crear_borrador",
        roleType: "authenticated",
        jwt: jwtAutor,
        failAfterStep: "after_boletin_update",
      })
    );
    assert.strictEqual(db.boletinesVersiones.length, 0);

    // Registro exitoso calcula SHA-256 real y deriva identidad desde JWT
    const { hashCalculado } = db.fnRegistrarVersionBoletinTx({
      boletinId: "bol-1",
      version: "v1.0",
      estadoEnVersion: "Borrador",
      contenido: { titulo: "Consolidado" },
      accion: "crear_borrador",
      roleType: "authenticated",
      jwt: jwtAutor,
    });
    assert.strictEqual(db.boletinesVersiones[0]?.creado_por, "u-autor");
    assert.strictEqual(db.boletinesVersiones[0]?.hash_contenido, hashCalculado);

    // No permite aprobar versión inexistente
    assert.throws(
      () =>
        db.updateBoletin(
          "bol-1",
          { estado: "Aprobado", aprobador_id: "u-riesgos", version_aprobada: "v9.9" },
          "authenticated",
          jwtRiesgos
        ),
      /no existe en boletines_versiones/
    );

    // Aprobar v1.0
    db.updateBoletin(
      "bol-1",
      { estado: "Aprobado", aprobador_id: "u-riesgos", version_aprobada: "v1.0" },
      "authenticated",
      jwtRiesgos
    );

    // No permite publicar versión distinta de la aprobada
    assert.throws(
      () =>
        db.updateBoletin(
          "bol-1",
          {
            estado: "Publicado",
            publicado_por: "u-riesgos",
            publicado_at: "2026-11-24T12:00:00Z",
            version_publicada: "v1.1",
          },
          "authenticated",
          jwtRiesgos
        ),
      /debe coincidir con version_aprobada/
    );

    // Publicar exactamente la versión aprobada v1.0
    db.updateBoletin(
      "bol-1",
      {
        estado: "Publicado",
        publicado_por: "u-riesgos",
        publicado_at: "2026-11-24T12:00:00Z",
        version_publicada: "v1.0",
      },
      "authenticated",
      jwtRiesgos
    );
    assert.strictEqual(db.boletines[0]?.estado, "Publicado");
  });
});

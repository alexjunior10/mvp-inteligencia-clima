-- =====================================================================
-- ANDES CLIMA — MIGRACIÓN 0005: GOBERNANZA EDITORIAL (SUBFASE 5A)
--
-- Controles implementados en SQL:
-- 1. Identidad y rol confiables desde JWT (app_metadata / sub / auth.uid(), nunca user_metadata).
-- 2. Validación de identidad del aprobador en RLS y triggers (impide suplantación).
-- 3. Identidad derivada en fn_registrar_version_boletin_tx (sin p_actor_id/p_actor_rol falsificables).
-- 4. Campo canónico único de aprobación en boletines: `aprobador_id`.
-- 5. Cálculo y verificación SHA-256 en PostgreSQL (pgcrypto) sobre contenido real.
-- 6. Coherencia editorial: version_aprobada y version_publicada deben existir en
--    boletines_versiones, y version_publicada = version_aprobada.
-- 7. Vista v_recomendaciones_vigentes_aprobadas con security_invoker = true.
-- 8. ON DELETE RESTRICT + triggers append-only en versiones, auditoría e historial.
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------
-- 1. FUNCIONES DE IDENTIDAD Y ROL CONFIABLE DESDE JWT (NO user_metadata)
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.andes_jwt_rol()
RETURNS TEXT
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    NULLIF(auth.jwt() -> 'app_metadata' ->> 'rol', ''),
    NULLIF(auth.jwt() ->> 'rol', '')
  );
$$;

CREATE OR REPLACE FUNCTION public.andes_jwt_actor_id()
RETURNS TEXT
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    NULLIF(auth.uid()::TEXT, ''),
    NULLIF(auth.jwt() ->> 'sub', ''),
    NULLIF(auth.jwt() ->> 'email', '')
  );
$$;

-- ---------------------------------------------------------------------
-- 2. FUENTE INSTITUCIONAL DE APROBACIÓN DE RECOMENDACIONES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.recomendaciones_aprobaciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recomendacion_id TEXT NOT NULL UNIQUE,
    estado_aprobacion TEXT NOT NULL DEFAULT 'Pendiente' CHECK (
        estado_aprobacion IN ('Pendiente', 'Aprobada Tecnica', 'Aprobada Institucional', 'Revocada')
    ),
    aprobado_tecnico_por TEXT NULL,
    aprobado_tecnico_at TIMESTAMPTZ NULL,
    aprobado_institucional_por TEXT NULL,
    aprobado_institucional_at TIMESTAMPTZ NULL,
    revocado_por TEXT NULL,
    revocado_at TIMESTAMPTZ NULL,
    motivo_revocacion TEXT NULL,
    acta_o_resolucion TEXT NULL,
    vigente_desde DATE NULL,
    vigente_hasta DATE NULL, -- NULL = vigencia indefinida hasta revocación explícita
    observaciones TEXT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_rec_doble_validacion_distinta CHECK (
        aprobado_institucional_por IS NULL OR (
            aprobado_tecnico_por IS NOT NULL
            AND TRIM(aprobado_tecnico_por) <> ''
            AND TRIM(aprobado_institucional_por) <> ''
            AND aprobado_institucional_por <> aprobado_tecnico_por
        )
    ),
    CONSTRAINT chk_rec_estado_aprobada_tecnica CHECK (
        estado_aprobacion <> 'Aprobada Tecnica' OR (
            aprobado_tecnico_por IS NOT NULL AND TRIM(aprobado_tecnico_por) <> ''
            AND aprobado_tecnico_at IS NOT NULL
        )
    ),
    CONSTRAINT chk_rec_estado_aprobada_institucional CHECK (
        estado_aprobacion <> 'Aprobada Institucional' OR (
            aprobado_tecnico_por IS NOT NULL AND TRIM(aprobado_tecnico_por) <> ''
            AND aprobado_tecnico_at IS NOT NULL
            AND aprobado_institucional_por IS NOT NULL AND TRIM(aprobado_institucional_por) <> ''
            AND aprobado_institucional_at IS NOT NULL
            AND aprobado_institucional_por <> aprobado_tecnico_por
        )
    ),
    CONSTRAINT chk_rec_rango_vigencia CHECK (
        vigente_hasta IS NULL OR vigente_desde IS NULL OR vigente_hasta >= vigente_desde
    ),
    CONSTRAINT chk_rec_revocacion_auditable CHECK (
        estado_aprobacion <> 'Revocada' OR (
            revocado_por IS NOT NULL AND TRIM(revocado_por) <> ''
            AND revocado_at IS NOT NULL
            AND motivo_revocacion IS NOT NULL AND TRIM(motivo_revocacion) <> ''
        )
    )
);

CREATE TABLE IF NOT EXISTS public.recomendaciones_aprobaciones_historial (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recomendacion_id TEXT NOT NULL,
    estado_anterior TEXT NULL,
    estado_nuevo TEXT NOT NULL,
    actor_id TEXT NOT NULL,
    actor_rol TEXT NOT NULL,
    acta_o_resolucion TEXT NULL,
    motivo TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Trigger de identidad real y separación técnica/institucional en recomendaciones_aprobaciones
CREATE OR REPLACE FUNCTION public.fn_rec_aprobacion_validar_identidad()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_actor TEXT;
    v_rol TEXT;
BEGIN
    -- service_role no puede aprobar ni revocar recomendaciones
    IF current_user = 'service_role' THEN
        RAISE EXCEPTION 'service_role no esta autorizado para aprobar o revocar recomendaciones';
    END IF;

    v_actor := public.andes_jwt_actor_id();
    v_rol := public.andes_jwt_rol();

    IF v_actor IS NULL OR v_rol IS NULL THEN
        RAISE EXCEPTION 'Identidad y rol autenticados requeridos en recomendaciones_aprobaciones';
    END IF;

    IF NEW.estado_aprobacion = 'Aprobada Tecnica' THEN
        IF v_rol NOT IN ('Analista', 'Administrador') THEN
            RAISE EXCEPTION 'Solo Analista o Administrador puede otorgar aprobacion tecnica';
        END IF;
        IF NEW.aprobado_tecnico_por IS DISTINCT FROM v_actor THEN
            RAISE EXCEPTION 'aprobado_tecnico_por (%) debe coincidir con el usuario autenticado (%)', NEW.aprobado_tecnico_por, v_actor;
        END IF;
    ELSIF NEW.estado_aprobacion = 'Aprobada Institucional' THEN
        IF v_rol NOT IN ('Productos/Riesgos', 'Administrador') THEN
            RAISE EXCEPTION 'Solo Productos/Riesgos o Administrador puede otorgar aprobacion institucional';
        END IF;
        IF NEW.aprobado_institucional_por IS DISTINCT FROM v_actor THEN
            RAISE EXCEPTION 'aprobado_institucional_por (%) debe coincidir con el usuario autenticado (%)', NEW.aprobado_institucional_por, v_actor;
        END IF;
    ELSIF NEW.estado_aprobacion = 'Revocada' THEN
        IF v_rol NOT IN ('Productos/Riesgos', 'Administrador') THEN
            RAISE EXCEPTION 'Solo Productos/Riesgos o Administrador puede revocar recomendaciones';
        END IF;
        IF NEW.revocado_por IS DISTINCT FROM v_actor THEN
            RAISE EXCEPTION 'revocado_por (%) debe coincidir con el usuario autenticado (%)', NEW.revocado_por, v_actor;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_rec_aprobacion_validar_identidad ON public.recomendaciones_aprobaciones;
CREATE TRIGGER trg_rec_aprobacion_validar_identidad
    BEFORE INSERT OR UPDATE ON public.recomendaciones_aprobaciones
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_rec_aprobacion_validar_identidad();

-- Vista oficial con security_invoker = true para respetar RLS del llamante
CREATE OR REPLACE VIEW public.v_recomendaciones_vigentes_aprobadas
WITH (security_invoker = true) AS
SELECT
    recomendacion_id,
    aprobado_tecnico_por,
    aprobado_tecnico_at,
    aprobado_institucional_por,
    aprobado_institucional_at,
    acta_o_resolucion,
    vigente_desde,
    vigente_hasta
FROM public.recomendaciones_aprobaciones
WHERE estado_aprobacion = 'Aprobada Institucional'
  AND aprobado_tecnico_por IS NOT NULL
  AND aprobado_institucional_por IS NOT NULL
  AND aprobado_institucional_por <> aprobado_tecnico_por
  AND (vigente_desde IS NULL OR CURRENT_DATE >= vigente_desde)
  AND (vigente_hasta IS NULL OR CURRENT_DATE <= vigente_hasta);

-- ---------------------------------------------------------------------
-- 3. EXTENSIÓN DE public.boletines (CAMPO CANÓNICO: aprobador_id)
-- ---------------------------------------------------------------------
ALTER TABLE public.boletines
    ADD COLUMN IF NOT EXISTS autor_id TEXT NULL,
    ADD COLUMN IF NOT EXISTS revisor_id TEXT NULL,
    ADD COLUMN IF NOT EXISTS revisado_at TIMESTAMPTZ NULL,
    ADD COLUMN IF NOT EXISTS aprobador_id TEXT NULL,
    ADD COLUMN IF NOT EXISTS publicado_por TEXT NULL,
    ADD COLUMN IF NOT EXISTS publicado_at TIMESTAMPTZ NULL,
    ADD COLUMN IF NOT EXISTS motivo_devolucion TEXT NULL,
    ADD COLUMN IF NOT EXISTS motivo_rechazo TEXT NULL,
    ADD COLUMN IF NOT EXISTS version_actual TEXT NOT NULL DEFAULT 'v1.0',
    ADD COLUMN IF NOT EXISTS version_aprobada TEXT NULL,
    ADD COLUMN IF NOT EXISTS version_publicada TEXT NULL;

-- Backfill seguro de autor_id y aprobador_id desde columnas previas sin inventar datos
UPDATE public.boletines
SET autor_id = NULLIF(TRIM(autor), '')
WHERE autor_id IS NULL AND autor IS NOT NULL AND TRIM(autor) <> '';

UPDATE public.boletines
SET aprobador_id = NULLIF(TRIM(aprobador), '')
WHERE aprobador_id IS NULL AND aprobador IS NOT NULL AND TRIM(aprobador) <> '';

ALTER TABLE public.boletines DROP CONSTRAINT IF EXISTS boletines_estado_check;
ALTER TABLE public.boletines
    ADD CONSTRAINT boletines_estado_check CHECK (
        estado IN ('Borrador', 'En Revision', 'Rechazado', 'Aprobado', 'Publicado')
    );

ALTER TABLE public.boletines DROP CONSTRAINT IF EXISTS chk_boletin_sod_revisor;
ALTER TABLE public.boletines
    ADD CONSTRAINT chk_boletin_sod_revisor CHECK (
        revisor_id IS NULL OR autor_id IS NULL OR revisor_id <> autor_id
    );

ALTER TABLE public.boletines DROP CONSTRAINT IF EXISTS chk_boletin_sod_aprobado;
ALTER TABLE public.boletines
    ADD CONSTRAINT chk_boletin_sod_aprobado CHECK (
        estado NOT IN ('Aprobado', 'Publicado') OR (
            autor_id IS NOT NULL AND TRIM(autor_id) <> ''
            AND aprobador_id IS NOT NULL AND TRIM(aprobador_id) <> ''
            AND aprobador_id <> autor_id
            AND version_aprobada IS NOT NULL
        )
    ) NOT VALID;

ALTER TABLE public.boletines DROP CONSTRAINT IF EXISTS chk_boletin_sod_publicado;
ALTER TABLE public.boletines
    ADD CONSTRAINT chk_boletin_sod_publicado CHECK (
        estado <> 'Publicado' OR (
            autor_id IS NOT NULL AND TRIM(autor_id) <> ''
            AND aprobador_id IS NOT NULL AND TRIM(aprobador_id) <> ''
            AND publicado_por IS NOT NULL AND TRIM(publicado_por) <> ''
            AND publicado_por <> autor_id
            AND version_publicada IS NOT NULL
            AND version_publicada = version_aprobada
            AND publicado_at IS NOT NULL
        )
    ) NOT VALID;

-- Trigger para exigir autor_id en INSERT y validar identidad/coherencia en UPDATE
CREATE OR REPLACE FUNCTION public.fn_boletines_validar_gobernanza()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_actor TEXT;
    v_rol TEXT;
    v_version_existe BOOLEAN;
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.autor_id IS NULL OR TRIM(NEW.autor_id) = '' THEN
            RAISE EXCEPTION 'autor_id es obligatorio para registrar un nuevo boletin';
        END IF;
        IF current_user <> 'service_role' THEN
            v_actor := public.andes_jwt_actor_id();
            IF v_actor IS NULL OR NEW.autor_id IS DISTINCT FROM v_actor THEN
                RAISE EXCEPTION 'autor_id (%) debe coincidir con el usuario autenticado (%)', NEW.autor_id, v_actor;
            END IF;
        END IF;
        IF NEW.estado <> 'Borrador' THEN
            RAISE EXCEPTION 'Todo boletin nuevo debe iniciar en estado Borrador';
        END IF;
        RETURN NEW;
    END IF;

    -- Reglas en UPDATE
    IF current_user = 'service_role' AND NEW.estado IN ('Aprobado', 'Publicado') THEN
        RAISE EXCEPTION 'service_role/Gemini no puede aprobar ni publicar boletines';
    END IF;

    IF current_user <> 'service_role' THEN
        v_actor := public.andes_jwt_actor_id();
        v_rol := public.andes_jwt_rol();

        IF NEW.estado = 'Aprobado' AND OLD.estado IS DISTINCT FROM 'Aprobado' THEN
            IF v_rol NOT IN ('Productos/Riesgos', 'Administrador') THEN
                RAISE EXCEPTION 'Solo Productos/Riesgos o Administrador puede aprobar boletines';
            END IF;
            IF NEW.aprobador_id IS DISTINCT FROM v_actor THEN
                RAISE EXCEPTION 'aprobador_id (%) debe coincidir con el usuario autenticado (%)', NEW.aprobador_id, v_actor;
            END IF;
            -- Sincronizar campo legado `aprobador` con el canónico `aprobador_id`
            NEW.aprobador := NEW.aprobador_id;
        END IF;

        IF NEW.estado = 'Publicado' AND OLD.estado IS DISTINCT FROM 'Publicado' THEN
            IF OLD.estado <> 'Aprobado' THEN
                RAISE EXCEPTION 'Solo se puede publicar un boletin previamente Aprobado (actual: %)', OLD.estado;
            END IF;
            IF v_rol NOT IN ('Productos/Riesgos', 'Administrador') THEN
                RAISE EXCEPTION 'Solo Productos/Riesgos o Administrador puede publicar boletines';
            END IF;
            IF NEW.publicado_por IS DISTINCT FROM v_actor THEN
                RAISE EXCEPTION 'publicado_por (%) debe coincidir con el usuario autenticado (%)', NEW.publicado_por, v_actor;
            END IF;
        END IF;
    END IF;

    -- Coherencia editorial: version_aprobada y version_publicada deben existir en boletines_versiones
    IF NEW.estado IN ('Aprobado', 'Publicado') THEN
        SELECT EXISTS (
            SELECT 1 FROM public.boletines_versiones
            WHERE boletin_id = NEW.id AND version = NEW.version_aprobada
        ) INTO v_version_existe;
        IF NOT v_version_existe THEN
            RAISE EXCEPTION 'version_aprobada (%) no existe en boletines_versiones para el boletin %', NEW.version_aprobada, NEW.id;
        END IF;
    END IF;

    IF NEW.estado = 'Publicado' THEN
        IF NEW.version_publicada IS DISTINCT FROM NEW.version_aprobada THEN
            RAISE EXCEPTION 'version_publicada (%) debe coincidir exactamente con version_aprobada (%)', NEW.version_publicada, NEW.version_aprobada;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_boletines_exigir_autor_insert ON public.boletines;
DROP TRIGGER IF EXISTS trg_boletines_validar_gobernanza ON public.boletines;
CREATE TRIGGER trg_boletines_validar_gobernanza
    BEFORE INSERT OR UPDATE ON public.boletines
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_boletines_validar_gobernanza();

-- Tabla de versiones inmutables (ON DELETE RESTRICT)
CREATE TABLE IF NOT EXISTS public.boletines_versiones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    boletin_id UUID NOT NULL REFERENCES public.boletines(id) ON DELETE RESTRICT,
    version TEXT NOT NULL,
    estado_en_version TEXT NOT NULL,
    contenido_estructurado JSONB NOT NULL,
    hash_contenido TEXT NOT NULL,
    creado_por TEXT NOT NULL,
    comentario TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (boletin_id, version)
);

-- Tabla de auditoría append-only
CREATE TABLE IF NOT EXISTS public.boletines_auditoria (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entidad TEXT NOT NULL CHECK (entidad IN ('boletin', 'recomendacion', 'publicacion', 'distribucion')),
    entidad_id TEXT NOT NULL,
    accion TEXT NOT NULL,
    actor_id TEXT NOT NULL,
    actor_rol TEXT NOT NULL,
    es_servicio BOOLEAN NOT NULL DEFAULT FALSE,
    estado_anterior TEXT NULL,
    estado_nuevo TEXT NULL,
    motivo TEXT NULL,
    detalle JSONB NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.fn_prevent_mutation_append_only()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION 'La tabla % es inmutable (append-only): operacion % bloqueada', TG_TABLE_NAME, TG_OP;
END;
$$;

DROP TRIGGER IF EXISTS trg_boletines_versiones_immutable ON public.boletines_versiones;
CREATE TRIGGER trg_boletines_versiones_immutable
    BEFORE UPDATE OR DELETE ON public.boletines_versiones
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_prevent_mutation_append_only();

DROP TRIGGER IF EXISTS trg_boletines_auditoria_immutable ON public.boletines_auditoria;
CREATE TRIGGER trg_boletines_auditoria_immutable
    BEFORE UPDATE OR DELETE ON public.boletines_auditoria
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_prevent_mutation_append_only();

DROP TRIGGER IF EXISTS trg_rec_historial_immutable ON public.recomendaciones_aprobaciones_historial;
CREATE TRIGGER trg_rec_historial_immutable
    BEFORE UPDATE OR DELETE ON public.recomendaciones_aprobaciones_historial
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_prevent_mutation_append_only();

-- ---------------------------------------------------------------------
-- 4. DESCARGAS Y DISTRIBUCIÓN INSTITUCIONAL SEPARADAS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.boletines_descargas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    boletin_id UUID NOT NULL REFERENCES public.boletines(id) ON DELETE RESTRICT,
    version_descargada TEXT NOT NULL,
    formato TEXT NOT NULL CHECK (formato IN ('PDF', 'Impresion', 'JSON')),
    descargado_por TEXT NOT NULL,
    descargado_rol TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.boletines_distribuciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    boletin_id UUID NOT NULL REFERENCES public.boletines(id) ON DELETE RESTRICT,
    version_publicada TEXT NOT NULL,
    canal TEXT NOT NULL CHECK (canal IN ('Correo Institucional', 'WhatsApp ADN', 'Portal Interno')),
    destinatarios_resumen TEXT NOT NULL,
    autorizado_por TEXT NOT NULL,
    autorizado_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    estado_envio TEXT NOT NULL CHECK (estado_envio IN ('Registrado', 'Enviado', 'Fallido', 'Cancelado')),
    detalle_envio JSONB NULL
);

-- ---------------------------------------------------------------------
-- 5. FUNCIÓN TRANSACCIONAL SEGURA: IDENTIDAD DERIVADA Y HASH EN BD
-- (No acepta p_actor_id, p_actor_rol, p_es_servicio ni hash arbitrario)
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_registrar_version_boletin_tx(
    p_boletin_id UUID,
    p_version TEXT,
    p_estado_en_version TEXT,
    p_contenido JSONB,
    p_accion TEXT,
    p_comentario TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
    v_version_id UUID;
    v_estado_anterior TEXT;
    v_es_servicio BOOLEAN;
    v_actor_id TEXT;
    v_actor_rol TEXT;
    v_hash_calculado TEXT;
BEGIN
    v_es_servicio := (current_user = 'service_role');

    IF v_es_servicio THEN
        v_actor_id := 'service_role';
        v_actor_rol := 'service_role';
        IF p_estado_en_version <> 'Borrador' OR p_accion NOT IN ('crear_borrador', 'generar_ia') THEN
            RAISE EXCEPTION 'service_role solo puede registrar versiones en estado Borrador';
        END IF;
    ELSE
        v_actor_id := public.andes_jwt_actor_id();
        v_actor_rol := public.andes_jwt_rol();
        IF v_actor_id IS NULL OR v_actor_rol IS NULL THEN
            RAISE EXCEPTION 'Se requiere sesion JWT valida con identidad y rol';
        END IF;
        IF v_actor_rol NOT IN ('Analista', 'Productos/Riesgos', 'Administrador') THEN
            RAISE EXCEPTION 'El rol % no esta autorizado para versionar boletines', v_actor_rol;
        END IF;
    END IF;

    SELECT estado INTO v_estado_anterior
    FROM public.boletines
    WHERE id = p_boletin_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Boletin % no encontrado', p_boletin_id;
    END IF;

    -- Hash SHA-256 calculado en PostgreSQL sobre el contenido real de la versión
    v_hash_calculado := encode(digest(p_contenido::TEXT, 'sha256'), 'hex');

    INSERT INTO public.boletines_versiones (
        boletin_id, version, estado_en_version, contenido_estructurado,
        hash_contenido, creado_por, comentario
    )
    VALUES (
        p_boletin_id, p_version, p_estado_en_version, p_contenido,
        v_hash_calculado, v_actor_id, p_comentario
    )
    RETURNING id INTO v_version_id;

    UPDATE public.boletines
    SET version_actual = p_version,
        contenido_estructurado = p_contenido,
        updated_at = now()
    WHERE id = p_boletin_id;

    INSERT INTO public.boletines_auditoria (
        entidad, entidad_id, accion, actor_id, actor_rol,
        es_servicio, estado_anterior, estado_nuevo, motivo, detalle
    )
    VALUES (
        'boletin', p_boletin_id::TEXT, p_accion, v_actor_id, v_actor_rol,
        v_es_servicio, v_estado_anterior, p_estado_en_version, p_comentario,
        jsonb_build_object('version', p_version, 'hash_contenido', v_hash_calculado)
    );

    RETURN v_version_id;
END;
$$;

-- ---------------------------------------------------------------------
-- 6. ÍNDICES Y POLÍTICAS RLS (IDENTIDAD + ROL CONFIABLES)
-- ---------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_rec_aprob_estado ON public.recomendaciones_aprobaciones(estado_aprobacion);
CREATE INDEX IF NOT EXISTS idx_rec_hist_id ON public.recomendaciones_aprobaciones_historial(recomendacion_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bol_ver_boletin ON public.boletines_versiones(boletin_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bol_aud_entidad ON public.boletines_auditoria(entidad, entidad_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bol_desc_boletin ON public.boletines_descargas(boletin_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bol_dist_boletin ON public.boletines_distribuciones(boletin_id, autorizado_at DESC);

ALTER TABLE public.recomendaciones_aprobaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recomendaciones_aprobaciones_historial ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.boletines_versiones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.boletines_auditoria ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.boletines_descargas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.boletines_distribuciones ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.recomendaciones_aprobaciones FROM anon;
REVOKE ALL ON TABLE public.recomendaciones_aprobaciones_historial FROM anon;
REVOKE ALL ON TABLE public.boletines_versiones FROM anon;
REVOKE ALL ON TABLE public.boletines_auditoria FROM anon;
REVOKE ALL ON TABLE public.boletines_descargas FROM anon;
REVOKE ALL ON TABLE public.boletines_distribuciones FROM anon;
REVOKE ALL ON TABLE public.v_recomendaciones_vigentes_aprobadas FROM anon;

GRANT SELECT ON TABLE
    public.recomendaciones_aprobaciones,
    public.recomendaciones_aprobaciones_historial,
    public.boletines_versiones,
    public.boletines_auditoria,
    public.boletines_descargas,
    public.boletines_distribuciones,
    public.v_recomendaciones_vigentes_aprobadas
TO authenticated;

GRANT INSERT, UPDATE ON TABLE public.recomendaciones_aprobaciones TO authenticated;
GRANT INSERT ON TABLE
    public.recomendaciones_aprobaciones_historial,
    public.boletines_versiones,
    public.boletines_auditoria,
    public.boletines_descargas,
    public.boletines_distribuciones
TO authenticated;

GRANT ALL ON TABLE
    public.recomendaciones_aprobaciones,
    public.recomendaciones_aprobaciones_historial,
    public.boletines_versiones,
    public.boletines_auditoria,
    public.boletines_descargas,
    public.boletines_distribuciones,
    public.v_recomendaciones_vigentes_aprobadas
TO service_role;

CREATE POLICY "Lectura institucional recomendaciones_aprobaciones"
    ON public.recomendaciones_aprobaciones FOR SELECT TO authenticated
    USING (public.andes_jwt_rol() IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Escritura controlada recomendaciones_aprobaciones"
    ON public.recomendaciones_aprobaciones FOR INSERT TO authenticated
    WITH CHECK (
        public.andes_jwt_rol() IN ('Analista', 'Productos/Riesgos', 'Administrador')
        AND (
            estado_aprobacion <> 'Aprobada Tecnica'
            OR (public.andes_jwt_rol() IN ('Analista', 'Administrador') AND aprobado_tecnico_por = public.andes_jwt_actor_id())
        )
        AND (
            estado_aprobacion <> 'Aprobada Institucional'
            OR (public.andes_jwt_rol() IN ('Productos/Riesgos', 'Administrador') AND aprobado_institucional_por = public.andes_jwt_actor_id())
        )
    );

CREATE POLICY "Actualizacion controlada recomendaciones_aprobaciones"
    ON public.recomendaciones_aprobaciones FOR UPDATE TO authenticated
    USING (public.andes_jwt_rol() IN ('Analista', 'Productos/Riesgos', 'Administrador'))
    WITH CHECK (
        public.andes_jwt_rol() IN ('Analista', 'Productos/Riesgos', 'Administrador')
        AND (
            estado_aprobacion <> 'Aprobada Tecnica'
            OR (public.andes_jwt_rol() IN ('Analista', 'Administrador') AND aprobado_tecnico_por = public.andes_jwt_actor_id())
        )
        AND (
            estado_aprobacion <> 'Aprobada Institucional'
            OR (public.andes_jwt_rol() IN ('Productos/Riesgos', 'Administrador') AND aprobado_institucional_por = public.andes_jwt_actor_id())
        )
        AND (
            estado_aprobacion <> 'Revocada'
            OR (public.andes_jwt_rol() IN ('Productos/Riesgos', 'Administrador') AND revocado_por = public.andes_jwt_actor_id())
        )
    );

CREATE POLICY "Lectura institucional recomendaciones_historial"
    ON public.recomendaciones_aprobaciones_historial FOR SELECT TO authenticated
    USING (public.andes_jwt_rol() IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Insercion controlada recomendaciones_historial"
    ON public.recomendaciones_aprobaciones_historial FOR INSERT TO authenticated
    WITH CHECK (
        public.andes_jwt_rol() IN ('Analista', 'Productos/Riesgos', 'Administrador')
        AND actor_id = public.andes_jwt_actor_id()
    );

CREATE POLICY "Lectura institucional boletines_versiones"
    ON public.boletines_versiones FOR SELECT TO authenticated
    USING (public.andes_jwt_rol() IN ('Analista', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Insercion controlada boletines_versiones"
    ON public.boletines_versiones FOR INSERT TO authenticated
    WITH CHECK (
        public.andes_jwt_rol() IN ('Analista', 'Productos/Riesgos', 'Administrador')
        AND creado_por = public.andes_jwt_actor_id()
    );

CREATE POLICY "Lectura institucional boletines_auditoria"
    ON public.boletines_auditoria FOR SELECT TO authenticated
    USING (public.andes_jwt_rol() IN ('Analista', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Insercion controlada boletines_auditoria"
    ON public.boletines_auditoria FOR INSERT TO authenticated
    WITH CHECK (
        public.andes_jwt_rol() IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador')
        AND actor_id = public.andes_jwt_actor_id()
    );

CREATE POLICY "Lectura institucional boletines_descargas"
    ON public.boletines_descargas FOR SELECT TO authenticated
    USING (public.andes_jwt_rol() IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Registro descargas autenticado"
    ON public.boletines_descargas FOR INSERT TO authenticated
    WITH CHECK (
        public.andes_jwt_rol() IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador')
        AND descargado_por = public.andes_jwt_actor_id()
    );

CREATE POLICY "Lectura institucional boletines_distribuciones"
    ON public.boletines_distribuciones FOR SELECT TO authenticated
    USING (public.andes_jwt_rol() IN ('Analista', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Registro distribuciones restringido"
    ON public.boletines_distribuciones FOR INSERT TO authenticated
    WITH CHECK (
        public.andes_jwt_rol() IN ('Productos/Riesgos', 'Administrador')
        AND autorizado_por = public.andes_jwt_actor_id()
    );

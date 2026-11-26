-- =====================================================================
-- ANDES CLIMA — MIGRACIÓN 0003: FUENTES OFICIALES Y PUBLICACIONES
-- Entregable 3A: Persistencia, deduplicación, trazabilidad y vigencia
-- Nota: Mantiene las convenciones RLS y de privilegios de 0001 y 0002.
-- =====================================================================

-- 1. TABLA: fuentes_publicaciones
-- Almacena publicaciones oficiales recopiladas con soporte multi-fenómeno,
-- multi-localidad (cruce con las 29 localidades únicas) y separación estricta
-- entre puntaje de relevancia y estado de revisión editorial humana.
CREATE TABLE IF NOT EXISTS public.fuentes_publicaciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institucion_id TEXT NOT NULL,
    institucion_nombre TEXT NOT NULL,
    titulo TEXT NOT NULL,
    enlace_original TEXT NOT NULL,
    url_canonica TEXT NOT NULL,
    hash_dedup TEXT NOT NULL UNIQUE,
    tipo_documento TEXT NOT NULL CHECK (
        tipo_documento IN (
            'Aviso',
            'Comunicado',
            'Escenario de riesgo',
            'Reporte de emergencia',
            'Boletin tecnico',
            'Nota oficial'
        )
    ),
    fenomenos TEXT[] NOT NULL DEFAULT '{}',
    ambito_territorial TEXT NOT NULL,
    localidades_relacionadas TEXT[] NOT NULL DEFAULT '{}',
    fecha_publicacion DATE NOT NULL,
    fecha_consulta TIMESTAMPTZ NOT NULL DEFAULT now(),
    vigencia_fuente DATE NULL,                 -- NULL cuando la fuente oficial no define vencimiento
    proxima_revision_editorial DATE NOT NULL,
    estado_vigencia TEXT NOT NULL CHECK (
        estado_vigencia IN ('Vigente', 'Vencido', 'Historico', 'Sin vencimiento definido')
    ),
    estado_revision TEXT NOT NULL DEFAULT 'Pendiente' CHECK (
        estado_revision IN ('Pendiente', 'Aprobada', 'Rechazada', 'Requiere revision')
    ),
    resumen_fuente TEXT NOT NULL,
    resumen_editorial TEXT,
    relevancia_score INTEGER NOT NULL DEFAULT 0,
    relevancia_motivos TEXT[] NOT NULL DEFAULT '{}',
    raw_metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. TABLA: fuentes_sync_log
-- Bitácora de recolecciones periódicas por fuente oficial.
CREATE TABLE IF NOT EXISTS public.fuentes_sync_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fuente_id TEXT NOT NULL,
    ejecutado_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    estado TEXT NOT NULL CHECK (estado IN ('Exitoso', 'Parcial', 'Error')),
    nuevas INTEGER NOT NULL DEFAULT 0,
    duplicadas_omitidas INTEGER NOT NULL DEFAULT 0,
    errores INTEGER NOT NULL DEFAULT 0,
    detalle TEXT
);

-- 3. ÍNDICES DE CONSULTA Y DEDUPLICACIÓN
CREATE INDEX IF NOT EXISTS idx_fuentes_pub_hash ON public.fuentes_publicaciones(hash_dedup);
CREATE INDEX IF NOT EXISTS idx_fuentes_pub_estado ON public.fuentes_publicaciones(estado_revision, estado_vigencia);
CREATE INDEX IF NOT EXISTS idx_fuentes_pub_fecha ON public.fuentes_publicaciones(fecha_publicacion DESC);
CREATE INDEX IF NOT EXISTS idx_fuentes_pub_institucion ON public.fuentes_publicaciones(institucion_id);
CREATE INDEX IF NOT EXISTS idx_fuentes_pub_fenomenos ON public.fuentes_publicaciones USING GIN(fenomenos);
CREATE INDEX IF NOT EXISTS idx_fuentes_pub_localidades ON public.fuentes_publicaciones USING GIN(localidades_relacionadas);
CREATE INDEX IF NOT EXISTS idx_fuentes_sync_fuente ON public.fuentes_sync_log(fuente_id, ejecutado_at DESC);

-- 4. SEGURIDAD, CONTROL DE ACCESO Y RLS (SIGUIENDO 0001 Y 0002)
ALTER TABLE public.fuentes_publicaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fuentes_sync_log ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.fuentes_publicaciones FROM anon;
REVOKE ALL ON TABLE public.fuentes_sync_log FROM anon;

GRANT ALL ON TABLE public.fuentes_publicaciones TO service_role;
GRANT ALL ON TABLE public.fuentes_sync_log TO service_role;

GRANT SELECT ON TABLE public.fuentes_publicaciones TO authenticated;
GRANT SELECT ON TABLE public.fuentes_sync_log TO authenticated;

CREATE POLICY "Lectura institucional autorizada fuentes_publicaciones"
    ON public.fuentes_publicaciones
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Lectura institucional autorizada fuentes_sync_log"
    ON public.fuentes_sync_log
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

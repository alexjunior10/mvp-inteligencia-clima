-- =====================================================================
-- ANDES CLIMA — MIGRACIÓN 0004: AUDITORÍA DE REVISIÓN DE PUBLICACIONES
-- Entregable 3C: Trazabilidad de aprobación/rechazo y RLS restrictivo
-- =====================================================================

-- 1. Columnas de auditoría editorial sobre public.fuentes_publicaciones
ALTER TABLE public.fuentes_publicaciones
    ADD COLUMN IF NOT EXISTS revisado_por TEXT NULL,
    ADD COLUMN IF NOT EXISTS revisado_at TIMESTAMPTZ NULL,
    ADD COLUMN IF NOT EXISTS motivo_revision TEXT NULL;

CREATE INDEX IF NOT EXISTS idx_fuentes_pub_revisado_at
    ON public.fuentes_publicaciones(revisado_at DESC);

-- 2. Permisos de actualización restringidos en columna y rol
-- Ningún usuario anónimo tiene acceso; solo roles editoriales/administrativos pueden revisar.
GRANT UPDATE (
    estado_revision,
    resumen_editorial,
    revisado_por,
    revisado_at,
    motivo_revision,
    updated_at
) ON TABLE public.fuentes_publicaciones TO authenticated;

CREATE POLICY "Revision editorial restringida fuentes_publicaciones"
    ON public.fuentes_publicaciones
    FOR UPDATE TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Productos/Riesgos', 'Administrador'))
    WITH CHECK (auth.jwt() ->> 'rol' IN ('Productos/Riesgos', 'Administrador'));

-- =====================================================================
-- ANDES CLIMA — MIGRACIÓN 0006: ALINEAR RLS DE boletines CON andes_jwt_rol()
--
-- Motivo:
--   0001_initial_schema.sql evaluaba `auth.jwt() ->> 'rol'` (claim raíz),
--   mientras que Supabase Auth almacena el rol en `app_metadata.rol`,
--   leído por `public.andes_jwt_rol()` (introducida en 0005).
--   Esta migración no destructiva actualiza las políticas RLS de `boletines`
--   para que los usuarios autenticados con JWT puedan leer, editar, aprobar
--   y publicar conforme a 0005_gobernanza_editorial.sql.
-- =====================================================================

DROP POLICY IF EXISTS "Lectura institucional autorizada boletines" ON public.boletines;
CREATE POLICY "Lectura institucional autorizada boletines"
    ON public.boletines FOR SELECT TO authenticated
    USING (
        public.andes_jwt_rol() IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador')
    );

DROP POLICY IF EXISTS "Gestion exclusiva boletines para Riesgos y Admin" ON public.boletines;
CREATE POLICY "Gestion exclusiva boletines para Riesgos y Admin"
    ON public.boletines FOR ALL TO authenticated
    USING (public.andes_jwt_rol() IN ('Analista', 'Productos/Riesgos', 'Administrador'))
    WITH CHECK (public.andes_jwt_rol() IN ('Analista', 'Productos/Riesgos', 'Administrador'));

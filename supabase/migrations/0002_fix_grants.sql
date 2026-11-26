-- =====================================================================
-- ANDES CLIMA — MIGRACIÓN 0002: PERMISOS Y PRIVILEGIOS DE ROL (IDEMPOTENTE)
-- Basado en: Blueprint Técnico Oficial v1.2 (Seguridad y Mínimo Privilegio)
-- =====================================================================

-- 1. ESQUEMA PUBLIC
GRANT USAGE ON SCHEMA public TO authenticated, service_role;
REVOKE ALL ON SCHEMA public FROM anon;
GRANT USAGE ON SCHEMA public TO anon; -- Solo resolución de tipos/funciones públicas, CERO tablas.

-- 2. BLOQUEO TOTAL Y ABSOLUTO PARA EL ROL ANÓNIMO (anon)
-- Principio: Cero SELECT público. Ninguna tabla es visible anónimamente.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon;

ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon;

-- 3. PERMISOS PARA EL BACKEND / INGESTA (service_role)
-- Privilegios completos para scripts de ingesta reproducible y persistencia backend.
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;

-- 4. PERMISOS PARA USUARIOS AUTENTICADOS (authenticated)
-- IMPORTANTE: Los permisos de tabla permiten la evaluación de RLS.
-- RLS está habilitado en todas las tablas; ninguna fila se lee ni escribe
-- sin una política explícita que valide auth.jwt() ->> 'rol'.

-- 4.1. Lectura en las 10 tablas (gobernada por las políticas de SELECT institucionales)
GRANT SELECT ON TABLE 
    localidades,
    configuracion_reglas,
    variables_regla,
    umbrales_localidad_regla,
    pronosticos_meteorologicos,
    riesgos_calculados,
    cultivos,
    matriz_impacto_agronomico,
    alertas_climaticas,
    boletines
TO authenticated;

-- 4.2. Escritura restringida únicamente en tablas con políticas de modificación
-- (Solo usuarios con rol 'Productos/Riesgos' o 'Administrador' según RLS)
GRANT INSERT, UPDATE, DELETE ON TABLE
    configuracion_reglas,
    variables_regla,
    umbrales_localidad_regla,
    boletines
TO authenticated;

-- 4.3. Actualización de estado en alertas institucionales
GRANT UPDATE ON TABLE alertas_climaticas TO authenticated;

-- 4.4. Uso de secuencias para inserciones autenticadas
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO authenticated;

-- 5. REAFIRMAR RLS EN LAS 10 TABLAS (POR SEGURIDAD DEFENSIVA)
ALTER TABLE localidades ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracion_reglas ENABLE ROW LEVEL SECURITY;
ALTER TABLE variables_regla ENABLE ROW LEVEL SECURITY;
ALTER TABLE umbrales_localidad_regla ENABLE ROW LEVEL SECURITY;
ALTER TABLE pronosticos_meteorologicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE riesgos_calculados ENABLE ROW LEVEL SECURITY;
ALTER TABLE cultivos ENABLE ROW LEVEL SECURITY;
ALTER TABLE matriz_impacto_agronomico ENABLE ROW LEVEL SECURITY;
ALTER TABLE alertas_climaticas ENABLE ROW LEVEL SECURITY;
ALTER TABLE boletines ENABLE ROW LEVEL SECURITY;

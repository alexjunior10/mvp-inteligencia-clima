-- =====================================================================
-- ANDES CLIMA — MIGRACIÓN 0001: ESQUEMA OFICIAL INICIAL V1 - V2
-- Basado en: Blueprint Técnico Oficial v1.2 (Sección 4)
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================================
-- 1. TABLA: localidades (11 Localidades Piloto Oficiales)
-- =====================================================================
CREATE TABLE IF NOT EXISTS localidades (
    id TEXT PRIMARY KEY,                       -- Slug: 'ayaviri', 'azangaro', 'asillo', etc.
    nombre TEXT NOT NULL,                      -- 'Ayaviri'
    oficina TEXT NOT NULL,                     -- 'Oficina Ayaviri'
    departamento TEXT NOT NULL,                -- 'Puno'
    provincia TEXT NOT NULL,                   -- 'Melgar'
    distrito TEXT NOT NULL,                    -- 'Ayaviri'
    latitud NUMERIC(9,6) NOT NULL,             -- -14.881940
    longitud NUMERIC(9,6) NOT NULL,            -- -70.590000
    altitud_msnm INTEGER,                      -- NULL si no está validado en la fuente maestra
    altitud_estado TEXT DEFAULT 'Pendiente de validación',
    zona TEXT NOT NULL,                        -- 'Sierra', 'Centro', 'Norte', etc.
    fenomeno_principal TEXT NOT NULL,          -- 'Heladas' o 'Lluvias'
    fenomeno_secundario TEXT,                  -- 'Sequías'
    prioridad_mvp TEXT NOT NULL,               -- 'Heladas' o 'Lluvias'
    contexto_fen BOOLEAN DEFAULT FALSE,
    fuente_ubicacion TEXT DEFAULT 'Productos / Riesgos',
    activo BOOLEAN DEFAULT TRUE,
    archivo_origen TEXT NOT NULL DEFAULT 'Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx',
    hoja_origen TEXT NOT NULL DEFAULT '01_Territorio_Piloto',
    fila_origen INTEGER,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================================
-- 2. TABLA: configuracion_reglas (Cabecera de Reglas Versionadas)
-- =====================================================================
CREATE TABLE IF NOT EXISTS configuracion_reglas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo_regla TEXT NOT NULL,                -- 'HELADAS_CANDIDATA_V1', 'LLUVIAS_CANDIDATA_V1'
    fenomeno TEXT NOT NULL,                    -- 'Heladas', 'Lluvias'
    version INTEGER NOT NULL DEFAULT 1,
    estado_calibracion TEXT NOT NULL CHECK (
        estado_calibracion IN ('Pendiente de calibracion', 'Calibrado', 'Oficial')
    ),
    descripcion TEXT,
    archivo_origen TEXT NOT NULL,              -- 'Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx'
    hoja_origen TEXT NOT NULL,                 -- '06_Reglas_Heladas'
    fila_origen TEXT NOT NULL,                 -- 'Fila 2 a 4'
    vigente_desde DATE NOT NULL DEFAULT CURRENT_DATE,
    vigente_hasta DATE,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(codigo_regla, version)
);

-- =====================================================================
-- 3. TABLA: variables_regla (Ponderaciones Versionadas)
-- =====================================================================
CREATE TABLE IF NOT EXISTS variables_regla (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    regla_id UUID NOT NULL REFERENCES configuracion_reglas(id) ON DELETE CASCADE,
    variable_nombre TEXT NOT NULL,             -- 'Tmin', 'Nubosidad', 'Viento', 'Precipitacion'
    variable_open_meteo TEXT NOT NULL,         -- 'temperature_2m_min', 'cloud_cover', 'precipitation_sum'
    peso NUMERIC(4,2) NOT NULL,                -- 0.70, 0.15, 0.60
    unidad TEXT NOT NULL,                      -- '°C', '%', 'm/s', 'mm'
    que_mide TEXT,
    horizonte_dias INTEGER DEFAULT 7,
    fuente_justificacion TEXT,
    fila_origen INTEGER                        -- Fila exacta del Excel de origen
);

-- =====================================================================
-- 4. TABLA: umbrales_localidad_regla (Umbrales 1-5 Específicos por Localidad)
-- =====================================================================
CREATE TABLE IF NOT EXISTS umbrales_localidad_regla (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    regla_id UUID NOT NULL REFERENCES configuracion_reglas(id) ON DELETE CASCADE,
    localidad_id TEXT NOT NULL REFERENCES localidades(id),
    variable_nombre TEXT NOT NULL,
    puntaje INTEGER NOT NULL CHECK (puntaje BETWEEN 1 AND 5),
    operador TEXT NOT NULL CHECK (operador IN ('<', '<=', '>', '>=', 'BETWEEN')),
    valor_min NUMERIC(8,2),
    valor_max NUMERIC(8,2),
    etiqueta_rango TEXT NOT NULL,              -- ej: '<= -2.7°C', '0.4–1.8°C'
    interpretacion TEXT NOT NULL,              -- ej: 'Muy alta', 'Vigilancia'
    archivo_origen TEXT NOT NULL,
    hoja_origen TEXT NOT NULL,
    fila_origen INTEGER NOT NULL,              -- Fila exacta de la tabla de percentiles
    UNIQUE(regla_id, localidad_id, variable_nombre, puntaje)
);

-- =====================================================================
-- 5. TABLA: pronosticos_meteorologicos (Serie Diaria de Open-Meteo)
-- =====================================================================
CREATE TABLE IF NOT EXISTS pronosticos_meteorologicos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    localidad_id TEXT NOT NULL REFERENCES localidades(id),
    fecha DATE NOT NULL,
    hora_actualizacion TIMESTAMPTZ NOT NULL,
    temperatura_min NUMERIC(4,1),
    temperatura_max NUMERIC(4,1),
    precipitacion_sum NUMERIC(6,2),
    precipitacion_horas NUMERIC(4,1),
    precipitacion_prob_max NUMERIC(4,1),
    velocidad_viento_max NUMERIC(5,2),
    nubosidad_promedio NUMERIC(4,1),
    weather_code INTEGER,
    es_pronostico BOOLEAN DEFAULT TRUE,
    fuente TEXT DEFAULT 'Open-Meteo',
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(localidad_id, fecha, fuente)
);

-- =====================================================================
-- 6. TABLA: riesgos_calculados (Salida Determinística del Motor)
-- =====================================================================
CREATE TABLE IF NOT EXISTS riesgos_calculados (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    localidad_id TEXT NOT NULL REFERENCES localidades(id),
    fecha_pronostico DATE NOT NULL,
    fecha_calculo TIMESTAMPTZ NOT NULL DEFAULT now(),
    fenomeno TEXT NOT NULL,                    -- 'Heladas', 'Lluvias'
    regla_id UUID NOT NULL REFERENCES configuracion_reglas(id),
    estado_evaluacion TEXT NOT NULL CHECK (
        estado_evaluacion IN ('CALCULADO_OFICIAL', 'CALCULADO_PRELIMINAR', 'NO_CALIBRATED_RULE')
    ),
    score_numerico NUMERIC(3,2) CHECK (score_numerico BETWEEN 1.00 AND 5.00), -- NULL si NO_CALIBRATED_RULE
    nivel_riesgo TEXT CHECK (
        nivel_riesgo IN ('Muy bajo', 'Bajo', 'Moderado', 'Alto', 'Muy alto')
    ),                                         -- NULL si NO_CALIBRATED_RULE
    variables_detalle JSONB NOT NULL,          -- Auditoría de variables
    genera_alerta BOOLEAN DEFAULT FALSE,       -- Solo TRUE si estado_evaluacion = 'CALCULADO_OFICIAL'
    accion_adn_sugerida TEXT,
    mensaje_cliente_institucional TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================================
-- 7. TABLA: cultivos (Catálogo de Especies Agrícolas de la Matriz)
-- =====================================================================
CREATE TABLE IF NOT EXISTS cultivos (
    id TEXT PRIMARY KEY,                       -- 'papa', 'quinua', 'cafe', 'cacao', etc.
    nombre TEXT NOT NULL,
    categoria TEXT NOT NULL                    -- 'Tubérculo', 'Grano andino', 'Frutal', 'Leguminosa'
);

-- =====================================================================
-- 8. TABLA: matriz_impacto_agronomico (620 Reglas Maestras)
-- =====================================================================
CREATE TABLE IF NOT EXISTS matriz_impacto_agronomico (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    correlativo_origen INTEGER NOT NULL,       -- Columna 'Campo' (1 a 620)
    localidad_id TEXT NOT NULL REFERENCES localidades(id),
    cultivo_id TEXT NOT NULL REFERENCES cultivos(id),
    fenomeno TEXT NOT NULL,                    -- 'Heladas', 'Lluvias'
    fase_fenologica TEXT NOT NULL,             -- 'Siembra/Preparación', 'Floración', etc.
    periodo_aproximado TEXT NOT NULL,          -- 'Set-Nov', 'Dic-Feb'
    sensibilidad TEXT NOT NULL CHECK (
        sensibilidad IN ('Baja', 'Media', 'Alta', 'Muy alta', 'Crítica')
    ),
    condicion_climatica_relevante TEXT,
    umbral_critico TEXT,
    impacto_agronomico TEXT NOT NULL,
    posible_consecuencia TEXT NOT NULL,
    nivel_impacto INTEGER NOT NULL CHECK (nivel_impacto BETWEEN 1 AND 5),
    fuente_agronomica TEXT NOT NULL,
    url_referencia TEXT,
    observaciones_supuestos TEXT,
    estado_validacion TEXT NOT NULL CHECK (
        estado_validacion IN ('Validado', 'Preliminar', 'Pendiente de validación')
    ),
    archivo_origen TEXT DEFAULT 'Matriz_Fenologica_Impacto_Climatico_CajaLosAndes.xlsx',
    hoja_origen TEXT DEFAULT 'Matriz_Principal',
    fila_origen INTEGER NOT NULL,              -- Fila física del Excel maestro
    fecha_ingestion TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================================
-- 9. TABLA: alertas_climaticas (Eventos Oficiales Activos)
-- =====================================================================
CREATE TABLE IF NOT EXISTS alertas_climaticas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    localidad_id TEXT NOT NULL REFERENCES localidades(id),
    fenomeno TEXT NOT NULL,
    nivel_riesgo TEXT NOT NULL CHECK (nivel_riesgo IN ('Moderado', 'Alto', 'Muy alto')),
    score_numerico NUMERIC(3,2) NOT NULL,
    horizonte_dias INTEGER NOT NULL,
    indicador_principal TEXT NOT NULL,
    deteccion_timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
    fuente TEXT NOT NULL DEFAULT 'Open-Meteo + Matriz Oficial ANDES CLIMA',
    estado TEXT NOT NULL DEFAULT 'Nueva' CHECK (
        estado IN ('Nueva', 'Vigente', 'En seguimiento', 'Cerrada')
    ),
    nueva_desde_ultimo_boletin BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================================
-- 10. TABLA: boletines (Documentos Editoriales con Trazabilidad HITL)
-- =====================================================================
CREATE TABLE IF NOT EXISTS boletines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo TEXT UNIQUE NOT NULL,               -- 'BOL-2026-10-01'
    tipo TEXT NOT NULL CHECK (tipo IN ('Semanal', 'Quincenal', 'Mensual', 'Extraordinario')),
    periodo_desde DATE NOT NULL,
    periodo_hasta DATE NOT NULL,
    estado TEXT NOT NULL DEFAULT 'Borrador' CHECK (
        estado IN ('Borrador', 'En Revision', 'Aprobado', 'Publicado')
    ),
    contenido_estructurado JSONB NOT NULL,
    metadata_ia JSONB,
    autor TEXT NOT NULL,
    revisor TEXT,
    aprobador TEXT,
    aprobado_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================================
-- ÍNDICES ESTRATÉGICOS DE RENDIMIENTO
-- =====================================================================
CREATE INDEX IF NOT EXISTS idx_pronosticos_loc_fecha ON pronosticos_meteorologicos(localidad_id, fecha);
CREATE INDEX IF NOT EXISTS idx_riesgos_loc_fecha ON riesgos_calculados(localidad_id, fecha_pronostico);
CREATE INDEX IF NOT EXISTS idx_impacto_loc_cultivo ON matriz_impacto_agronomico(localidad_id, cultivo_id, fenomeno);
CREATE INDEX IF NOT EXISTS idx_alertas_activas ON alertas_climaticas(estado, nivel_riesgo);
CREATE INDEX IF NOT EXISTS idx_umbrales_regla_loc ON umbrales_localidad_regla(regla_id, localidad_id);

-- =====================================================================
-- 11. SEGURIDAD, CONTROL DE ACCESO Y RLS (CERO SELECT PÚBLICO)
-- =====================================================================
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

-- Revocación absoluta de privilegios al rol anónimo (anon)
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;

-- Políticas de lectura institucional autenticada (Consumo vía API / backend autenticado)
CREATE POLICY "Lectura institucional autorizada localidades" ON localidades
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Lectura institucional autorizada reglas" ON configuracion_reglas
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Lectura institucional autorizada variables" ON variables_regla
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Lectura institucional autorizada umbrales" ON umbrales_localidad_regla
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Lectura institucional autorizada pronosticos" ON pronosticos_meteorologicos
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Lectura institucional autorizada riesgos" ON riesgos_calculados
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Lectura institucional autorizada cultivos" ON cultivos
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Lectura institucional autorizada impacto" ON matriz_impacto_agronomico
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Lectura institucional autorizada alertas" ON alertas_climaticas
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

CREATE POLICY "Lectura institucional autorizada boletines" ON boletines
    FOR SELECT TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Analista', 'ADN', 'Jefe de Agencia', 'Productos/Riesgos', 'Administrador'));

-- Escritura restringida: Solo Productos/Riesgos y Administrador pueden modificar reglas y boletines
CREATE POLICY "Gestion exclusiva reglas para Riesgos y Admin" ON configuracion_reglas
    FOR ALL TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Productos/Riesgos', 'Administrador'))
    WITH CHECK (auth.jwt() ->> 'rol' IN ('Productos/Riesgos', 'Administrador'));

CREATE POLICY "Gestion exclusiva variables para Riesgos y Admin" ON variables_regla
    FOR ALL TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Productos/Riesgos', 'Administrador'))
    WITH CHECK (auth.jwt() ->> 'rol' IN ('Productos/Riesgos', 'Administrador'));

CREATE POLICY "Gestion exclusiva umbrales para Riesgos y Admin" ON umbrales_localidad_regla
    FOR ALL TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Productos/Riesgos', 'Administrador'))
    WITH CHECK (auth.jwt() ->> 'rol' IN ('Productos/Riesgos', 'Administrador'));

CREATE POLICY "Gestion exclusiva boletines para Riesgos y Admin" ON boletines
    FOR ALL TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Productos/Riesgos', 'Administrador'))
    WITH CHECK (auth.jwt() ->> 'rol' IN ('Productos/Riesgos', 'Administrador'));

-- =====================================================================
-- 12. PERMISOS EXPLÍCITOS DE ROL (MÍNIMO PRIVILEGIO)
-- =====================================================================
-- 1. Esquema
GRANT USAGE ON SCHEMA public TO authenticated, service_role;
REVOKE ALL ON SCHEMA public FROM anon;
GRANT USAGE ON SCHEMA public TO anon;

-- 2. Rol Anónimo (Cero acceso a tablas ni secuencias)
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon;

-- 3. Backend / Ingesta (service_role)
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;

-- 4. Usuarios Autenticados (authenticated - regulados por RLS)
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

GRANT INSERT, UPDATE, DELETE ON TABLE
    configuracion_reglas,
    variables_regla,
    umbrales_localidad_regla,
    boletines
TO authenticated;

GRANT UPDATE ON TABLE alertas_climaticas TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO authenticated;

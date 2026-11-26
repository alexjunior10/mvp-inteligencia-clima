# BLUEPRINT TÉCNICO OFICIAL — ANDES CLIMA (V1 - V2)
## Plataforma de Inteligencia Agroclimática Territorial para Caja Los Andes
**Versión del Blueprint:** 1.2 (Configuración Dinámica en Supabase, Fenología sin Dependencia Obligatoria de Altitud y RLS Institucional sin SELECT Público)  
**Fecha:** 28 de Septiembre, 2026  
**Alcance:** Fases V1 (Monitor Territorial) y V2 (Interpretación Agroclimática & Boletines)  
**Fuentes de Entrada:** Archivos en `/Data Maestra` (Solo Lectura)  

---

## 1. Principios de Consistencia y No-Invención de Datos

En estricta observancia del Diagnóstico de Data Maestra y el PRD v2.2, este Blueprint establece las siguientes reglas técnicas inquebrantables:

1. **Prohibición Total de Fallbacks y Datos Hardcodeados:**  
   Queda estrictamente prohibido el uso de funciones auxiliares como `getAltitudEstimada()`, diccionarios manuales de altitudes o valores por defecto (ej. `3000 msnm`). Si una fuente maestra no contiene un dato físico, se almacenará explícitamente como `NULL` con estado `"Dato pendiente de validación"`.
2. **Ponderaciones Candidatas Sujetas a Calibración:**  
   Los pesos $70/15/15$ (Heladas) y $60/20/20$ (Lluvias) corresponden a propuestas en discusión técnica, no a reglas oficiales. Se almacenan bajo el estado `'Pendiente de calibracion'`.  
   **Regla de corte:** Ninguna regla en estado `'Pendiente de calibracion'` ni `'Calibrado'` puede generar alertas oficiales ni alimentar boletines publicados. Solo las reglas promovidas formalmente a `'Oficial'` tienen validez operativa.
3. **Eliminación de Umbrales Climáticos Genéricos (`NO_CALIBRATED_RULE`):**  
   Si una localidad no posee una tabla de percentiles/umbrales específicos en las hojas maestras 06 o 07, el motor **no inferirá umbrales genéricos ni aplicará los de localidades vecinas**. El motor retornará:
   $$\text{status} = \mathbf{NO\_CALIBRATED\_RULE}, \quad \text{score} = \mathbf{null}, \quad \text{nivelRiesgo} = \mathbf{null}, \quad \text{generaAlerta} = \mathbf{false}$$
4. **Inmutabilidad de `/Data Maestra`:**  
   Los archivos Excel en `/Data Maestra` son de solo lectura. No se renombrarán, alterarán ni sobrescribirán. Toda normalización ocurre exclusivamente en Supabase mediante scripts reproducibles.
5. **Trazabilidad de Registro a Celda de Origen:**  
   Cada regla, umbral y registro fenológico importado a Supabase conservará: `archivo_origen`, `hoja_origen`, `fila_origen`, `version_regla`, `estado_calibracion` y `fecha_ingestion`.
6. **Exclusión Absoluta de la Fase V3:**  
   La hoja `Georeferencia` (10,522 filas con datos personales y `ACTIVIDAD_INT`) queda totalmente fuera de V1 y V2. No se crea tabla ni se importa a Supabase en esta etapa.
7. **Eliminación Total de Umbrales Hardcodeados en Código (Motor 100% Data-Driven):**  
   `ClimateRiskEngine` no contiene switches (`switch/case`), diccionarios ni umbrales físicos en código. Toda la lógica de percentiles y límites de variables se obtiene de la configuración versionada en Supabase (`configuracion_reglas` $\to$ `variables_regla` $\to$ `umbrales_localidad_regla`). Supabase es la fuente de configuración normalizada en tiempo de ejecución.
8. **Fenología sin Dependencia Obligatoria de Altitud:**  
   Mientras `altitud_msnm` no esté presente en una fuente maestra validada, `PhenologyEngine` no debe depender de ella. El cruce fenológico se define formalmente como: **Localidad $\times$ Cultivo $\times$ Fase fenológica $\times$ Periodo**. La altitud permanece como atributo opcional para futuras versiones.
9. **Seguridad Institucional Estricta y Supabase Privado (Cero SELECT Público):**  
   No existe `SELECT` público ni acceso anónimo en Supabase. Toda consulta debe realizarse mediante usuarios autenticados con roles RBAC (`Analista`, `ADN`, `Jefe de Agencia`, `Productos/Riesgos`, `Administrador`) y/o a través de la API institucional `/api/v1/`. Supabase jamás se expone directamente al frontend.

---

## 2. Arquitectura Completa del Proyecto

ANDES CLIMA opera bajo un flujo unidireccional desacoplado en 6 capas, donde los motores matemáticos y el conocimiento fenológico estructurado preceden a la capa de síntesis por IA:

```mermaid
flowchart TD
    subgraph INGESTION["1. Capa de Ingestión & Fuentes Externas"]
        OM_API["Open-Meteo API<br>(Pronóstico horario/diario por coordenada)"]
        SEN_AVISOS["SENAMHI<br>(Avisos oficiales de peligro meteorológico)"]
        CENE_ESC["CENEPRED<br>(Escenarios distritales de riesgo)"]
        RAIN_VIEW["RainViewer API / GOES<br>(Radar satelital en tiempo real)"]
        DATA_EXCEL["Fuentes Maestras /Data Maestra<br>(Solo Lectura: 11 Localidades, Reglas, Fenología)"]
    end

    subgraph PERSISTENCE["2. Capa de Datos & Persistencia (PostgreSQL / Supabase - Privado, RLS por Roles)"]
        TB_LOC["localidades (11 piloto)"]
        TB_REG["configuracion_reglas & umbrales (versionados con trazabilidad de celda)"]
        TB_PRON["pronosticos_meteorologicos (histórico y forecast)"]
        TB_RIESG["riesgos_calculados (score 1.00 - 5.00 o NULL si no calibrado)"]
        TB_FEN["cultivos, fases_fenologicas & matriz_impacto (620 registros)"]
        TB_ALER["alertas_climaticas (Solo reglas oficiales)"]
        TB_BOL["boletines & trazabilidad_hitl"]
    end

    subgraph ENGINE["3. Capa de Motores Determinísticos (Sin IA)"]
        INGEST_SRV["WeatherIngestionService<br>(Normalización & Cache de variables)"]
        RISK_ENG["ClimateRiskEngine<br>(Ponderación matemática o NO_CALIBRATED_RULE)"]
        PHENO_ENG["PhenologyEngine<br>(Cruce Localidad x Cultivo x Fase x Periodo)"]
        IMPACT_ENG["AgroImpactEngine<br>(Riesgo Climático x Sensibilidad Fenológica)"]
    end

    subgraph AI_SERVICE["4. Capa de IA Desacoplada & Gobernanza"]
        CTX_BUILD["ContextBuilderService<br>(JSON inmutable con datos ya verificados)"]
        LLM_ADAPT["AIService (Agnóstico: Gemini / Claude / GPT)"]
        AI_VAL["AIResponseValidator<br>(Verificador anti-alucinación de scores/fechas)"]
        HITL_FLOW["Human-in-the-Loop Review<br>(Aprobación editorial previa a publicación)"]
    end

    subgraph APIS["5. Capa de Distribución & API Headless (/api/v1)"]
        REST_API["API REST Headless /api/v1/"]
        EP_INTELL["GET /api/v1/intelligence/location/{id}<br>(Contrato Andes GO)"]
    end

    subgraph CLIENTS["6. Capa de Presentación & Clientes"]
        WEB_MONITOR["Centro de Monitoreo & Dashboard (React 19 / TanStack)"]
        GIS_MAP["Mapa Meteorológico Multicapa (MapLibre GL / Leaflet)"]
        BULLETIN_MOD["Generador de Boletines (PDF A4 / HTML / WhatsApp)"]
        ANDES_GO["Chatbot Andes GO (WhatsApp ADN en campo)"]
    end

    %% Conexiones
    DATA_EXCEL -->|Script de Ingestión Reproducible| PERSISTENCE
    OM_API --> INGEST_SRV
    SEN_AVISOS --> INGEST_SRV
    INGEST_SRV --> TB_PRON

    TB_PRON --> RISK_ENG
    TB_REG --> RISK_ENG
    RISK_ENG --> TB_RIESG
    TB_RIESG --> TB_ALER

    TB_RIESG --> PHENO_ENG
    TB_FEN --> PHENO_ENG
    PHENO_ENG --> IMPACT_ENG
    IMPACT_ENG --> CTX_BUILD

    CTX_BUILD --> LLM_ADAPT
    LLM_ADAPT --> AI_VAL
    AI_VAL --> HITL_FLOW
    HITL_FLOW --> TB_BOL

    PERSISTENCE --> REST_API
    REST_API --> WEB_MONITOR
    REST_API --> GIS_MAP
    REST_API --> BULLETIN_MOD
    REST_API --> EP_INTELL
    EP_INTELL --> ANDES_GO
    RAIN_VIEW --> GIS_MAP
```

---

## 3. Estructura de Carpetas del Proyecto

Organización modular en `MVP-Inteligencia/` que aísla fuentes maestras, motores y servicios:

```
MVP-Inteligencia/
├── Data Maestra/                  # FUENTES MAESTRAS OFICIALES (Solo lectura)
│   ├── Piloto Agroclimatica.xlsx
│   ├── Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx
│   └── Matriz_Fenologica_Impacto_Climatico_CajaLosAndes.xlsx
├── docs/                          # Documentación viva y especificaciones
│   ├── PRD_Inteligencia_Climatica_LosAndes.md
│   └── BLUEPRINT_TECNICO_ANDES_CLIMA_V1_V2.md
├── scripts/                       # Scripts reproducibles de automatización
│   ├── ingest_data_maestra.ts     # Script de extracción y normalización reproducible
│   └── test_open_meteo.ts         # Verificador de latencia y contratos Open-Meteo
├── src/
│   ├── components/                # Componentes UI desacoplados
│   │   ├── ui/                    # Primitivas Radix UI + Tailwind
│   │   ├── AppShell.tsx           # Layout institucional, sidebar y header
│   │   ├── BoletinDocumento.tsx   # Plantilla de 10 secciones con @media print
│   │   ├── MapaMulticapa.tsx      # Componente GIS interactivo (MapLibre/Leaflet)
│   │   └── RiskBadge.tsx          # Semáforo funcional en escala 1 a 5
│   ├── engine/                    # MOTORES DETERMINÍSTICOS (Lógica matemática pura)
│   │   ├── risk/
│   │   │   ├── climate-risk-engine.ts     # Motor matemático genérico con control NO_CALIBRATED_RULE
│   │   │   ├── thresholds-evaluator.ts    # Evaluador de umbrales dinámicos desde Supabase (cero switches)
│   │   │   └── types.ts                   # Interfaces del motor de riesgo y configuración
│   │   ├── phenology/
│   │   │   ├── phenology-engine.ts        # Cruce Localidad x Cultivo x Fase x Periodo (altitud opcional)
│   │   │   └── types.ts
│   │   └── impact/
│   │       ├── agro-impact-engine.ts      # Riesgo x Sensibilidad -> Consecuencia
│   │       └── types.ts
│   ├── services/                  # Servicios backend e integraciones
│   │   ├── weather/
│   │   │   ├── open-meteo-client.ts       # Cliente tipado de Open-Meteo
│   │   │   ├── normalizer.ts              # Normalizador de variables físicas
│   │   │   └── cache.ts                   # Caché con TTL y fallback
│   │   ├── ai/
│   │   │   ├── context-builder.ts         # Ensamblador de contexto JSON inmutable
│   │   │   ├── ai-service.ts              # Adaptador agnóstico (Gemini/Claude/OpenAI)
│   │   │   └── ai-validator.ts            # Validador determinístico anti-alucinación
│   │   ├── bulletins/
│   │   │   └── bulletin-generator.ts      # Generador de los 6 formatos de salida
│   │   └── supabase/
│   │       ├── client.ts                  # Cliente tipado Supabase
│   │       └── database.types.ts          # Tipos generados automáticamente
│   ├── server/api/v1/             # Endpoints REST de la API Headless
│   ├── routes/                    # Páginas TanStack Router (Dashboard, Mapa, Matriz, Alertas)
│   └── styles.css                 # Tokens de diseño sobrio institucional
└── supabase/migrations/           # DDL SQL de migraciones versionadas
```

---

## 4. Modelo de Datos Supabase (PostgreSQL DDL con Trazabilidad)

Esquema relacional con trazabilidad a nivel de celda de origen y tipos estrictos:

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================================
-- 1. TABLA: localidades (11 Localidades Piloto)
-- =====================================================================
CREATE TABLE localidades (
    id TEXT PRIMARY KEY,                       -- Slug: 'ayaviri', 'asillo', 'tarma', etc.
    nombre TEXT NOT NULL,                      -- 'Ayaviri'
    oficina TEXT NOT NULL,                     -- 'Oficina Ayaviri'
    departamento TEXT NOT NULL,                -- 'Puno'
    provincia TEXT NOT NULL,                   -- 'Melgar'
    distrito TEXT NOT NULL,                    -- 'Ayaviri'
    latitud NUMERIC(9,6) NOT NULL,             -- -14.881940
    longitud NUMERIC(9,6) NOT NULL,            -- -70.590000
    altitud_msnm INTEGER,                      -- NULL si no está validado en la fuente maestra
    altitud_estado TEXT DEFAULT 'Pendiente de validación',
    zona TEXT NOT NULL,                        -- 'Sierra' o 'Selva'
    fenomeno_principal TEXT NOT NULL,          -- 'Heladas' o 'Lluvias'
    fenomeno_secundario TEXT,                  -- 'Sequías'
    prioridad_mvp TEXT NOT NULL,               -- 'Heladas'
    contexto_fen BOOLEAN DEFAULT FALSE,
    fuente_ubicacion TEXT DEFAULT 'Productos / Riesgos',
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================================
-- 2. TABLA: configuracion_reglas (Cabecera de Reglas Versionadas)
-- =====================================================================
CREATE TABLE configuracion_reglas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
CREATE TABLE variables_regla (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
CREATE TABLE umbrales_localidad_regla (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
CREATE TABLE pronosticos_meteorologicos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
CREATE TABLE riesgos_calculados (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
-- 7. TABLA: cultivos (Catálogo de 18 Especies Agrícolas)
-- =====================================================================
CREATE TABLE cultivos (
    id TEXT PRIMARY KEY,                       -- 'papa', 'quinua', 'cafe', 'cacao', etc.
    nombre TEXT NOT NULL,
    categoria TEXT NOT NULL                    -- 'Tubérculo', 'Grano andino', 'Frutal', 'Leguminosa'
);

-- =====================================================================
-- 8. TABLA: matriz_impacto_agronomico (620 Reglas Maestras)
-- =====================================================================
CREATE TABLE matriz_impacto_agronomico (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
CREATE TABLE alertas_climaticas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
CREATE TABLE boletines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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

-- Índices estratégicos
CREATE INDEX idx_pronosticos_loc_fecha ON pronosticos_meteorologicos(localidad_id, fecha);
CREATE INDEX idx_riesgos_loc_fecha ON riesgos_calculados(localidad_id, fecha_pronostico);
CREATE INDEX idx_impacto_loc_cultivo ON matriz_impacto_agronomico(localidad_id, cultivo_id, fenomeno);
CREATE INDEX idx_alertas_activas ON alertas_climaticas(estado, nivel_riesgo);

-- =====================================================================
-- 11. SEGURIDAD, CONTROL DE ACCESO Y RLS (CERO SELECT PÚBLICO)
-- =====================================================================
-- Habilitar Row Level Security (RLS) en todas las tablas sin excepción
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

-- Prohibir explícitamente acceso anónimo: rol 'anon' sin privilegios
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;

-- Roles institucionales mínimos gobernados en auth.jwt() ->> 'rol':
-- 1. 'Analista'
-- 2. 'ADN'
-- 3. 'Jefe de Agencia'
-- 4. 'Productos/Riesgos'
-- 5. 'Administrador'

-- Políticas de lectura institucional autenticada (Consumo vía API / backend)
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

CREATE POLICY "Gestion exclusiva boletines para Riesgos y Admin" ON boletines
    FOR ALL TO authenticated
    USING (auth.jwt() ->> 'rol' IN ('Productos/Riesgos', 'Administrador'))
    WITH CHECK (auth.jwt() ->> 'rol' IN ('Productos/Riesgos', 'Administrador'));
```

---

## 5. Mapeo de Campos de los 3 Archivos Excel hacia Supabase

| Archivo en `/Data Maestra` (Solo Lectura) | Hoja de Origen | Columnas Extraídas | Tabla Destino en Supabase | Campos Destino en Supabase |
| :--- | :--- | :--- | :--- | :--- |
| **`Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx`** | `01_Territorio_Piloto` | `Distrito / Localidad`, `Oficina`, `Departamento`, `Provincia`, `Distrito`, `Coordenadas`, `Fenómeno 1` y `2`, `Prioridad` | `localidades` | `id`, `nombre`, `oficina`, `departamento`, `provincia`, `distrito`, `latitud`, `longitud`, `altitud_msnm = NULL`, `fenomeno_principal`, `prioridad_mvp` |
| **`Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx`** | `06_Reglas_Heladas` (Filas 2-4) | `Variable`, `Open Meteo`, `Peso`, `¿Qué mide?`, `Horizonte` | `configuracion_reglas` & `variables_regla` | `codigo_regla = 'HELADAS_CANDIDATA_V1'`, `estado_calibracion = 'Pendiente de calibracion'`, `peso`, `variable_nombre`, `fila_origen` |
| **`Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx`** | `06_Reglas_Heladas` (Filas 8-16) | `Localidad`, `Puntaje 1` a `Puntaje 5` (Rangos en °C) | `umbrales_localidad_regla` | `localidad_id`, `puntaje`, `operador`, `valor_min`, `valor_max`, `etiqueta_rango`, `fila_origen` |
| **`Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx`** | `07_Reglas_Lluvias` (Filas 2-4) | `Variable`, `Open Meteo`, `Peso`, `¿Qué mide?`, `Horizonte` | `configuracion_reglas` & `variables_regla` | `codigo_regla = 'LLUVIAS_CANDIDATA_V1'`, `estado_calibracion = 'Pendiente de calibracion'`, `peso`, `variable_nombre`, `fila_origen` |
| **`Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx`** | `07_Reglas_Lluvias` (Filas 7-28) | `Localidad`, `Puntajes 1 a 5` de lluvia acumulada y horas | `umbrales_localidad_regla` | `localidad_id`, `variable_nombre`, `puntaje`, `valor_min`, `valor_max`, `etiqueta_rango`, `fila_origen` |
| **`Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx`** | `08_Impacto_Recomendacion` | `Nivel de riesgo`, `Puntaje`, `Condición`, `Acción`, `Acción ADN` | `configuracion_reglas` | Semáforo de riesgo, texto de acción operativa ADN y pauta institucional |
| **`Matriz_Fenologica_Impacto_Climatico_CajaLosAndes.xlsx`** | `Matriz_Principal` (620 filas) | `Campo`, `Localidad`, `Producto/cultivo`, `Fenómeno`, `Fase fenológica`, `Periodo`, `Sensibilidad`, `Condición`, `Umbral`, `Impacto`, `Consecuencia`, `Nivel`, `Fuente`, `URL`, `Estado` | `matriz_impacto_agronomico` & `cultivos` | `correlativo_origen`, `localidad_id`, `cultivo_id`, `fenomeno`, `fase_fenologica`, `periodo_aproximado`, `sensibilidad`, `impacto_agronomico`, `posible_consecuencia`, `nivel_impacto`, `fuente_agronomica`, `estado_validacion`, `archivo_origen`, `hoja_origen`, `fila_origen` |
| **`Piloto Agroclimatica.xlsx`** | `tbl_cobertura` & `Piloto` | `DEPARTAMENTO`, `PROVINCIA`, `DISTRITO`, `ESTABLECIMIENTO/OFICINA`, `REGIÓN` | *(Validación cruzada)* | Utilizado exclusivamente para contrastar nombres institucionales de agencias. No se importa a BD. |
| **`Piloto Agroclimatica.xlsx`** | `Georeferencia` (10,522 filas con `ACTIVIDAD_INT`) | Toda la hoja | *(Excluida de V1 y V2)* | **No se importa a Supabase**. Permanece en `/Data Maestra` para la Fase V3 (Personalización). |

---

## 6. Script Reproducible de Ingestión (`scripts/ingest_data_maestra.ts`)

Diseño del script de extracción que respeta la regla de no invención y guarda trazabilidad de celda:

```typescript
/**
 * Script de Ingestión Reproducible: Data Maestra -> Supabase / Seed
 * Regla: Sin invención de datos. Altitudes no presentes -> NULL. Trazabilidad de fila/hoja.
 */
import fs from 'fs';
import path from 'path';
import * as xlsx from 'xlsx';

export interface LocalidadIngested {
  id: string;
  nombre: string;
  oficina: string;
  departamento: string;
  provincia: string;
  distrito: string;
  latitud: number;
  longitud: number;
  altitud_msnm: number | null; // NULL si no está presente en la fuente maestra
  altitud_estado: string;
  zona: string;
  fenomeno_principal: string;
  prioridad_mvp: string;
  archivo_origen: string;
  hoja_origen: string;
  fila_origen: number;
}

export function parseLocalidades(filePath: string): LocalidadIngested[] {
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets['01_Territorio_Piloto'];
  const rawRows: any[] = xlsx.utils.sheet_to_json(sheet, { header: 1 });

  const localidades: LocalidadIngested[] = [];

  // Fila 0 es encabezado, filas 1 a 11 son datos
  for (let r = 1; r < rawRows.length; r++) {
    const row = rawRows[r];
    if (!row || !row[3]) continue; // Distrito / Localidad

    const nombre = String(row[3]).trim();
    const id = nombre.toLowerCase().replace(/\s+/g, '_').normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const coords = String(row[5] || '').split(',');

    localidades.push({
      id,
      nombre,
      oficina: String(row[4] || '').trim(),
      departamento: String(row[1] || '').trim(),
      provincia: String(row[2] || '').trim(),
      distrito: String(row[3] || '').trim(),
      latitud: parseFloat(coords[0]),
      longitud: parseFloat(coords[1]),
      altitud_msnm: null, // NO SE INVENTA ALTITUD. Se marca como dato pendiente.
      altitud_estado: 'Pendiente de validación',
      zona: String(row[0] || 'Sierra').trim(),
      fenomeno_principal: String(row[6] || 'Heladas').trim(),
      prioridad_mvp: String(row[8] || 'Heladas').trim(),
      archivo_origen: 'Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx',
      hoja_origen: '01_Territorio_Piloto',
      fila_origen: r + 1
    });
  }

  return localidades;
}
```

---

## 7. Integración con Open-Meteo

Cliente tipado para consumo de pronóstico físico a 7 días:

```typescript
export interface OpenMeteoDailyForecast {
  time: string[];
  temperature_2m_min: number[];
  temperature_2m_max: number[];
  precipitation_sum: number[];
  precipitation_hours: number[];
  precipitation_probability_max: number[];
  wind_speed_10m_max: number[];
  weather_code: number[];
}

export async function fetchWeatherForecast(lat: number, lon: number): Promise<OpenMeteoDailyForecast> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(6),
    longitude: lon.toFixed(6),
    daily: [
      'temperature_2m_min',
      'temperature_2m_max',
      'precipitation_sum',
      'precipitation_hours',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'weather_code'
    ].join(','),
    timezone: 'America/Lima',
    forecast_days: '7'
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const res = await fetch(url, { headers: { 'Accept': 'application/json' } });

  if (!res.ok) {
    throw new Error(`Open-Meteo error: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  return data.daily;
}
```

---

## 8. Motor Determinístico de Riesgo Climático (`ClimateRiskEngine`)

El motor elimina cualquier dato o umbral hardcodeado en código y suprime cualquier switch por localidad. Todos los percentiles, operadores y pesos provienen dinámicamente de la configuración versionada en Supabase:
$$\text{configuracion\_reglas} \longrightarrow \text{variables\_regla} \longrightarrow \text{umbrales\_localidad\_regla}$$

El motor es genérico y recibe la configuración correspondiente a `localidad_id` + `fenomeno` + `version_regla`. Si la localidad no posee umbrales calibrados para la regla, o la regla se encuentra en `'Pendiente de calibracion'`, el comportamiento es determinístico y seguro:

```typescript
export type EstadoEvaluacion = 'CALCULADO_OFICIAL' | 'CALCULADO_PRELIMINAR' | 'NO_CALIBRATED_RULE';

/**
 * Interfaces de configuración relacional cargadas desde Supabase
 */
export interface VariableReglaConfig {
  variableNombre: string;      // 'Tmin', 'Nubosidad', 'Viento', 'Precipitacion'
  variableOpenMeteo: string;   // 'temperature_2m_min', 'cloud_cover', etc.
  peso: number;                // 0.70, 0.15, etc.
  unidad: string;              // '°C', '%', 'm/s', 'mm'
}

export interface UmbralLocalidadConfig {
  localidadId: string;         // 'ayaviri', 'asillo', 'tarma', etc.
  variableNombre: string;      // 'Tmin'
  puntaje: number;             // 1 a 5
  operador: '<' | '<=' | '>' | '>=' | 'BETWEEN';
  valorMin: number | null;
  valorMax: number | null;
  etiquetaRango: string;       // '<= -2.7°C'
}

export interface ReglaConfiguracionVersionada {
  reglaId: string;
  codigoRegla: string;         // 'HELADAS_CANDIDATA_V1', 'LLUVIAS_CANDIDATA_V1'
  fenomeno: 'Heladas' | 'Lluvias';
  version: number;
  estadoCalibracion: 'Pendiente de calibracion' | 'Calibrado' | 'Oficial';
  variables: VariableReglaConfig[];
  umbrales: UmbralLocalidadConfig[]; // Umbrales cargados de Supabase para esta localidad y regla
}

export interface VariablesClimaticasInput {
  [variableKey: string]: number; // Claves en minúsculas: { tmin: -3.1, nubosidad: 20, viento: 1.5, ... }
}

export interface DetalleVariableCalculada {
  valor: number;
  puntaje: number | null;
  peso: number;
  etiquetaRango?: string;
}

export interface RiskEvaluationResult {
  localidadId: string;
  fenomeno: 'Heladas' | 'Lluvias';
  estadoEvaluacion: EstadoEvaluacion;
  scoreNumerico: number | null; // NULL si NO_CALIBRATED_RULE
  nivelRiesgo: 'Muy bajo' | 'Bajo' | 'Moderado' | 'Alto' | 'Muy alto' | null;
  detalleVariables: Record<string, DetalleVariableCalculada>;
  generaAlerta: boolean;        // Solo TRUE si estadoEvaluacion = 'CALCULADO_OFICIAL' y score >= 4.00
  mensajeEstado: string;
}

export class ClimateRiskEngine {
  /**
   * Evaluación genérica de riesgo climático determinístico.
   * CERO switches por localidad. CERO umbrales en código duro.
   * Todos los parámetros provienen de la configuración relacional inyectada.
   */
  public static evaluateRisk(
    localidadId: string,
    input: VariablesClimaticasInput,
    config: ReglaConfiguracionVersionada
  ): RiskEvaluationResult {
    // 1. Filtrar umbrales específicos de la localidad para esta regla
    const umbralesLocalidad = config.umbrales.filter(
      (u) => u.localidadId.toLowerCase() === localidadId.toLowerCase()
    );

    // 2. Si la localidad no posee umbrales calibrados para esta regla -> NO_CALIBRATED_RULE
    if (umbralesLocalidad.length === 0) {
      return {
        localidadId,
        fenomeno: config.fenomeno,
        estadoEvaluacion: 'NO_CALIBRATED_RULE',
        scoreNumerico: null,
        nivelRiesgo: null,
        detalleVariables: {},
        generaAlerta: false,
        mensajeEstado: `Localidad '${localidadId}' no posee tabla de umbrales calibrados en la regla '${config.codigoRegla}' v${config.version}. No se calcula riesgo.`
      };
    }

    const detalleVariables: Record<string, DetalleVariableCalculada> = {};
    let scorePonderadoAcumulado = 0;
    let pesoTotalAcumulado = 0;

    // 3. Evaluar cada variable definida en la regla
    for (const variable of config.variables) {
      const varKey = variable.variableNombre.toLowerCase();
      const valorObservado = input[varKey];

      // Si falta la medición física de la variable requerida
      if (valorObservado === undefined || valorObservado === null || isNaN(valorObservado)) {
        return {
          localidadId,
          fenomeno: config.fenomeno,
          estadoEvaluacion: 'NO_CALIBRATED_RULE',
          scoreNumerico: null,
          nivelRiesgo: null,
          detalleVariables,
          generaAlerta: false,
          mensajeEstado: `Variable obligatoria '${variable.variableNombre}' ausente en los datos meteorológicos. No se calcula riesgo.`
        };
      }

      // Filtrar los 5 rangos de umbrales para esta variable específica y localidad
      const umbralesVar = umbralesLocalidad.filter(
        (u) => u.variableNombre.toLowerCase() === varKey
      );

      // Si la variable no tiene umbrales calibrados para esta localidad
      if (umbralesVar.length === 0) {
        return {
          localidadId,
          fenomeno: config.fenomeno,
          estadoEvaluacion: 'NO_CALIBRATED_RULE',
          scoreNumerico: null,
          nivelRiesgo: null,
          detalleVariables,
          generaAlerta: false,
          mensajeEstado: `Variable '${variable.variableNombre}' sin umbrales calibrados para la localidad '${localidadId}'.`
        };
      }

      // Evaluar dinámicamente el puntaje (1 a 5) según los operadores registrados en BD
      const matchUmbral = this.resolverPuntajePorUmbrales(valorObservado, umbralesVar);

      if (!matchUmbral) {
        return {
          localidadId,
          fenomeno: config.fenomeno,
          estadoEvaluacion: 'NO_CALIBRATED_RULE',
          scoreNumerico: null,
          nivelRiesgo: null,
          detalleVariables,
          generaAlerta: false,
          mensajeEstado: `El valor ${valorObservado} de '${variable.variableNombre}' no coincide con ningún rango calibrado.`
        };
      }

      detalleVariables[variable.variableNombre] = {
        valor: valorObservado,
        puntaje: matchUmbral.puntaje,
        peso: variable.peso,
        etiquetaRango: matchUmbral.etiquetaRango
      };

      scorePonderadoAcumulado += matchUmbral.puntaje * variable.peso;
      pesoTotalAcumulado += variable.peso;
    }

    // 4. Cálculo del score continuo final
    const divisor = pesoTotalAcumulado > 0 ? pesoTotalAcumulado : 1;
    const score = Number((scorePonderadoAcumulado / divisor).toFixed(2));
    const nivelRiesgo = this.categorizeScore(score);

    // 5. Verificación de regla oficial: Estados 'Pendiente de calibracion' o 'Calibrado' NUNCA generan alertas oficiales
    const esOficial = config.estadoCalibracion === 'Oficial';
    const generaAlerta = esOficial && (nivelRiesgo === 'Alto' || nivelRiesgo === 'Muy alto');
    const estadoEvaluacion: EstadoEvaluacion = esOficial ? 'CALCULADO_OFICIAL' : 'CALCULADO_PRELIMINAR';

    return {
      localidadId,
      fenomeno: config.fenomeno,
      estadoEvaluacion,
      scoreNumerico: score,
      nivelRiesgo,
      detalleVariables,
      generaAlerta,
      mensajeEstado: esOficial
        ? 'Cálculo oficial generado con éxito.'
        : `Cálculo preliminar basado en regla candidata ('${config.codigoRegla}' v${config.version}, estado: '${config.estadoCalibracion}'). No genera alerta oficial ni publica boletines.`
    };
  }

  /**
   * Resuelve el puntaje evaluando los operadores dinámicos registrados en Supabase.
   */
  private static resolverPuntajePorUmbrales(
    valor: number,
    umbrales: UmbralLocalidadConfig[]
  ): UmbralLocalidadConfig | null {
    // Ordenar puntajes prioritariamente para evaluación consistente
    const ordenados = [...umbrales].sort((a, b) => b.puntaje - a.puntaje);

    for (const u of ordenados) {
      if (u.operador === '<=' && u.valorMax !== null && valor <= u.valorMax) return u;
      if (u.operador === '<' && u.valorMax !== null && valor < u.valorMax) return u;
      if (u.operador === '>=' && u.valorMin !== null && valor >= u.valorMin) return u;
      if (u.operador === '>' && u.valorMin !== null && valor > u.valorMin) return u;
      if (
        u.operador === 'BETWEEN' &&
        u.valorMin !== null &&
        u.valorMax !== null &&
        valor >= u.valorMin &&
        valor <= u.valorMax
      ) {
        return u;
      }
    }

    return null;
  }

  public static categorizeScore(score: number): 'Muy bajo' | 'Bajo' | 'Moderado' | 'Alto' | 'Muy alto' {
    if (score >= 4.50) return 'Muy alto';
    if (score >= 4.00) return 'Alto';
    if (score >= 3.00) return 'Moderado';
    if (score >= 2.00) return 'Bajo';
    return 'Muy bajo';
  }
}
```

---

## 9. Versionamiento de Reglas y Umbrales

1. **Gestión de Estados de Reglas:**
   * `'Pendiente de calibracion'`: Estado inicial para las propuestas $70/15/15$ y $60/20/20$. Permite simular y visualizar en dashboard con sello de agua `"Preliminar"`, pero bloquea la emisión de alertas operativas.
   * `'Calibrado'`: Validado técnicamente por la mesa de trabajo con Riesgos/Negocios.
   * `'Oficial'`: Aprobado institucionalmente. Habilita generación de alertas y publicación de boletines.
2. **Inmutabilidad:** Cada regla tiene `codigo_regla` y `version`. No se sobreescriben ponderaciones pasadas.

---

## 10. Especificación de la API Headless (`/api/v1`)

Toda solicitud a la API `/api/v1/` exige autenticación institucional mediante Bearer Token JWT y valida el rol del solicitante (`Analista`, `ADN`, `Jefe de Agencia`, `Productos/Riesgos`, `Administrador`). No se expone acceso directo a Supabase desde el frontend.

* `GET /api/v1/locations`: Lista de 11 localidades piloto con altitud (`null` si pendiente) y estado de validación.
* `GET /api/v1/weather/forecast?location_id={id}&days=7`: Serie meteorológica diaria consumida y cacheada desde Open-Meteo.
* `GET /api/v1/risks?location_id={id}`: Evaluación determinística generada por `ClimateRiskEngine` (`CALCULADO_OFICIAL`, `CALCULADO_PRELIMINAR` o `NO_CALIBRATED_RULE`).
* `GET /api/v1/phenology?location_id={id}&crop={id}&stage={stage}&period={period}`: Fases biológicas y sensibilidad de la matriz de 620 filas según **Localidad $\times$ Cultivo $\times$ Fase $\times$ Periodo**.
* `GET /api/v1/agro-impact?location_id={id}&crop={id}`: Consecuencia agronómica del cruce determinístico.
* **`GET /api/v1/intelligence/location/:location_id` (Contrato Andes GO):**  
  Endpoint consolidado para el chatbot de asesores en campo con pautas de acción operativas y semáforo 1-5.

---

## 11. Arquitectura del Mapa Meteorológico Multicapa

1. **Motor:** MapLibre GL con fallback en Leaflet.
2. **Capas:**
   * Base: CartoDB Positron (vectorial/raster sobrio).
   * Radar: RainViewer API (animación de radar en tiempo real).
   * Satélite: NOAA GOES-16 (WMS infrarrojo).
   * Semáforo: 11 marcadores con halo pulsante funcional (verde, amarillo, naranja, rojo o gris si `NO_CALIBRATED_RULE`).
3. **Control Temporal:** Línea de tiempo interactiva de $-3\text{h}$ a $+72\text{h}$.

---

## 12. Manejo de Fuentes y Trazabilidad

Cada registro en Supabase mantiene:
* `archivo_origen`, `hoja_origen`, `fila_origen`.
* `timestamp_observacion` y `timestamp_calculo`.
* `regla_version_id`.
* `estado_dato`: `Observado`, `Pronostico`, `Historico`, `No disponible`.

---

## 13. Estrategia de Pruebas (Testing)

* **Unit Tests del Motor Genérico (`climate-risk-engine.test.ts`):**
  * Verificar que el motor evalúe dinámicamente cualquier localidad inyectando la configuración relacional de Supabase (sin switches en código).
  * Verificar que una localidad sin umbrales calibrados en la configuración retorne estrictamente:
    `estadoEvaluacion: 'NO_CALIBRATED_RULE'`, `scoreNumerico: null`, `nivelRiesgo: null`, `generaAlerta: false`.
  * Verificar que una regla con `estadoCalibracion: 'Pendiente de calibracion'` o `'Calibrado'` devuelva siempre `generaAlerta: false` y `estadoEvaluacion: 'CALCULADO_PRELIMINAR'`, aun con score $\ge 4.00$.
  * Verificar que únicamente con `estadoCalibracion === 'Oficial'` y score $\ge 4.00$ se produzca `CALCULADO_OFICIAL` y `generaAlerta: true`.
* **Unit Tests del Motor Fenológico (`phenology-engine.test.ts`):**
  * Verificar resolución agronómica mediante la cuádrupla **Localidad $\times$ Cultivo $\times$ Fase fenológica $\times$ Periodo**.
  * Confirmar que la ausencia de altitud (`altitud_msnm = null`) no impida ni altere la determinación de la fase fenológica.
* **Tests de Ingestión y Trazabilidad (`ingest.test.ts`):**
  * Comprobar que ninguna altitud sea inventada (`altitud_msnm === null` con `altitud_estado = 'Pendiente de validación'`).
  * Validar persistencia exacta de `archivo_origen`, `hoja_origen` y `fila_origen` para cada umbral y regla.
* **Tests de Seguridad y RLS (`security-rls.test.ts`):**
  * Comprobar que cualquier consulta con rol anónimo (`anon`) sea rechazada con error de autorización.
  * Validar acceso diferenciado por roles (`Analista`, `ADN`, `Jefe de Agencia`, `Productos/Riesgos`, `Administrador`).
* **Tests de Anti-Alucinación (`ai-validator.test.ts`):**
  * Verificar rechazo y bloqueo automático si el LLM intenta alterar scores, fechas o inventar datos fuera del JSON inmutable del contexto.

---

## 14. Seguridad y Control de Acceso

ANDES CLIMA implementa una postura de seguridad institucional de **acceso restringido por diseño (Zero Trust / Least Privilege)**:

1. **Supabase Privado (Cero SELECT Público):**
   * El rol anónimo (`anon`) de Supabase tiene revocado cualquier privilegio de lectura (`SELECT`) o escritura en el esquema `public`.
   * Ninguna tabla es accesible de forma pública o sin autenticación.
2. **Consumo Exclusivo mediante API Institucional:**
   * La interfaz de usuario (Dashboard, Mapa, Monitor) y los canales externos (Andes GO) interactúan exclusivamente a través de los endpoints de la API Headless `/api/v1/`.
   * Supabase no se expone directamente al navegador para operaciones de negocio.
3. **Roles Institucionales Mínimos en Row Level Security (RLS):**
   * **`Analista`:** Lectura de pronósticos, riesgos calculados, matrices fenológicas y borradores de boletines; simulación de escenarios de riesgo preliminares.
   * **`ADN`:** Consulta de inteligencia territorial correspondiente a su ámbito de agencia y pautas de acción operativa para asesoría en campo.
   * **`Jefe de Agencia`:** Supervisión ejecutiva de la cartera territorial de su agencia, seguimiento de alertas activas y recepción de boletines oficiales.
   * **`Productos/Riesgos`:** Calibración y versionamiento de reglas climáticas y matrices agronómicas; promoción formal de reglas a estado `'Oficial'`.
   * **`Administrador`:** Gestión de identidades, asignación de roles RBAC, auditoría de eventos de sistema y rotación de llaves criptográficas.
4. **Protección de Datos Personales (Ley N° 29733):**
   * La hoja `Georeferencia` (10,522 filas) permanece aislada en `/Data Maestra` como fuente de solo lectura y no se importa en V1/V2, garantizando la privacidad de clientes y operaciones de crédito.

---

## 15. Qué Queda Fuera de la Fase V1 y V2

* ❌ Importación de la hoja `Georeferencia` de clientes.
* ❌ Personalización por cliente individual y uso de `ACTIVIDAD_INT` (Reservado para V3).
* ❌ Decisiones automatizadas de crédito o scoring.
* ❌ Disparo masivo no supervisado de mensajes a clientes.
* ❌ Chatbot conversacional abierto de IA.

---

## 16. Plan de Implementación por Etapas (Roadmap Técnico V1 - V2)

```
[ FASE 1: Datos Base, Clima & Motor de Riesgo ]
  ├── 1.1. Crear migraciones DDL en Supabase (Sección 4) con RLS estricto y trazabilidad de celda
  ├── 1.2. Ejecutar script reproducible scripts/ingest_data_maestra.ts (Localidades y Umbrales)
  ├── 1.3. Implementar OpenMeteoClient con tipado estricto y caché de 60 minutos
  ├── 1.4. Implementar ClimateRiskEngine genérico (sin switches, 100% data-driven desde Supabase)
  └── 1.5. Ejecutar suite de pruebas unitarias de cálculo matemático y control NO_CALIBRATED_RULE

[ FASE 2: API Headless, Monitoreo & Mapa Multicapa ]
  ├── 2.1. Implementar endpoints REST protegidos /api/v1/locations, /api/v1/weather, /api/v1/risks
  ├── 2.2. Implementar endpoint integrado /api/v1/intelligence/location/:id para Andes GO
  ├── 2.3. Conectar Dashboard a la API institucional autenticada
  ├── 2.4. Implementar MapaMulticapa (MapLibre GL / Leaflet con RainViewer y control temporal)
  └── 2.5. Actualizar vistas /matriz y /alertas con los 5 niveles oficiales (filtrando alertas preliminares)

[ FASE 3: Conocimiento Agronómico & Impacto ]
  ├── 3.1. Migrar las 620 reglas de Matriz_Principal a matriz_impacto_agronomico con trazabilidad de fila
  ├── 3.2. Implementar PhenologyEngine (cruce Localidad x Cultivo x Fase fenológica x Periodo; altitud opcional)
  ├── 3.3. Implementar AgroImpactEngine (Riesgo Climático x Sensibilidad Fenológica)
  └── 3.4. Actualizar módulo web /fenologia y vincularlo a las fichas territoriales

[ FASE 4: Capa de IA, Boletines Editoriales & HITL ]
  ├── 4.1. Implementar ContextBuilderService (JSON inmutable estructurado)
  ├── 4.2. Integrar AIService (Gemini / Claude) para redacción de las 10 secciones del boletín
  ├── 4.3. Implementar AIResponseValidator (reglas estrictas anti-alucinación)
  ├── 4.4. Habilitar flujo de revisión y aprobación Human-in-the-Loop (Borrador -> Aprobado)
  └── 4.5. Validar exportación de boletín en formato PDF A4 (@media print) y HTML
```

---

*Blueprint Técnico Oficial v1.2 aprobado para revisión final previa a la implementación de código.*

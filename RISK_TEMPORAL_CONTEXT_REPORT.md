# INFORME DE IMPLEMENTACIÓN: CONTEXTO TEMPORAL DEL RIESGO
## FASE 2E — Fecha Crítica y Pico Diario de Precipitación
**Fecha:** 01 de Octubre de 2026  
**Sistema:** ANDES CLIMA — Plataforma de Inteligencia Agroclimática Territorial  
**Estado:** Producción / Verificado (102/102 tests pasando, Build Nitro/Vite exitoso)

---

## 1. Auditoría Previa y Diagnóstico

Durante la auditoría técnica de los contratos de API y motores determinísticos:
- Se verificó que `OpenMeteoClient` normaliza 7 días de pronóstico diario en `forecast.dias`, con atributos por fecha (`temperaturaMin`, `precipitacionSum`, etc.).
- En `src/server/api/v1/risks.ts`, el endpoint realizaba la agregación para el motor:
  - **Heladas:** `Math.min(...tmins)` obtenía el mínimo semanal de temperatura.
  - **Lluvias:** `precips.reduce((a, b) => a + b, 0)` sumaba la precipitación de los 7 días.
- Sin embargo, `ClimateRiskDTO` no retornaba la fecha ni la semántica temporal asociada a dichos valores, por lo que el frontend mostraba por gobernanza: `"Fecha no disponible"`.

---

## 2. Decisión Funcional y Técnica Adoptada

Siguiendo el principio de **No-Invención** y respetando estrictamente la física de cada fenómeno:

### 2.1. HELADAS: Condición Crítica Puntual
- **Causa del riesgo:** Temperatura mínima extrema del horizonte de 7 días.
- **Contexto temporal:** Ocurre en un día calendario específico (`d.fecha`).
- **Semántica:** `"Condición crítica prevista: DD mes."`
- **Trazabilidad:** La fecha acompaña directamente al valor que ya utilizaba el motor (`valor_detonante`).

### 2.2. LLUVIAS: Riesgo Acumulado Semanal + Contexto de Pico Diario
- **Causa del riesgo:** Precipitación acumulada de los 7 días completos (`precips.reduce`). No existe una fecha puntual única para una suma multidiaria; asociar los 30.1 mm a un solo día hubiera sido conceptualmente falso.
- **Contexto temporal:** Se identifica el día con la mayor precipitación diaria (`valor_pico_diario` y `fecha_pico_diario`).
- **Semántica:** `"Mayor precipitación diaria prevista: XX.X mm · DD mes."`
- **Distinción:** El pico diario **NO** sustituye al acumulado de 7 días ni recalcula el score; se expone exclusivamente como contexto de interpretabilidad temporal.

---

## 3. Tratamiento Determinístico de Empates y Datos Nulos

- **Empates cronológicos:** Si dos o más días presentan exactamente el mismo extremo (ej. -3.7 °C en Heladas o 18.5 mm en Lluvias), se selecciona de forma determinista la **primera ocurrencia cronológica** (`break` tras la primera coincidencia).
- **Datos nulos o incompletos:** Si `forecast.dias` no tiene valores o el motor responde `DATOS_INSUFICIENTES`, los campos temporales permanecen estrictamente `null`.
- **Regla no calibrada (`NO_CALIBRATED_RULE`):** Todos los campos de contexto temporal se anulan (`null`), evitando proyectar falsas previsiones cuando no existe una tabla de calibración oficial.
- **Riesgo ≠ Alerta:** La presencia de contexto temporal no altera la gobernanza: las reglas preliminares conservan `genera_alerta = false`.

---

## 4. Extensión del DTO (`ClimateRiskDTO`)

En `src/server/api/v1/types.ts` y reexportado en `src/lib/api/types.ts`:
```typescript
export interface ClimateRiskDTO {
  // Campos determinísticos preexistentes...
  location_id: string;
  localidad: string;
  fenomeno: string;
  codigo_resultado: ResultCode;
  score: number | null;
  nivel_riesgo: RiskLevel | null;
  nivel_riesgo_etiqueta: string | null;
  genera_alerta: boolean;
  valores_utilizados: Record<string, number | null>;
  detalle_variables: Record<string, VariableRiskDetailDTO>;
  
  // FASE 2E: Contexto temporal determinístico
  fecha_critica?: string | null;
  variable_detonante?: string | null;
  valor_detonante?: number | null;
  unidad_detonante?: string | null;
  fecha_pico_diario?: string | null;
  valor_pico_diario?: number | null;
  unidad_pico_diario?: string | null;
}
```

---

## 5. Implementación en Frontend (Consumo Directo sin Cálculos)

Se implementó `formatContextoTemporal(risk)` en [`src/lib/risk-utils.ts`](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia/src/lib/risk-utils.ts) y se conectó en:

1. **Atención Prioritaria ([`src/routes/index.tsx`](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia/src/routes/index.tsx)):**
   - **Heladas:**
     `Línea 1:` 🟠 Ayaviri · Puno | Alto  
     `Línea 2:` ❄ Heladas · Temperatura mínima: -3.7 °C | Evaluación preliminar  
     `Línea 3:` 📅 Condición crítica prevista: 01 oct. | Score: 4.25 / 5.00  
   - **Lluvias:**
     `Línea 1:` 🔴 Aucayacu · Huánuco | Muy alto  
     `Línea 2:` 🌧 Lluvias · Precipitación acumulada: 30.1 mm | Evaluación preliminar  
     `Línea 3:` 📅 Mayor precipitación diaria prevista: 14.3 mm · 01 oct. | Score: 4.80 / 5.00  
2. **Cajón de Detalle ([`src/components/LocalityRiskDrawer.tsx`](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia/src/components/LocalityRiskDrawer.tsx)):**
   - Presenta la etiqueta y valor contextual exactos sin recalcular fechas en React.
3. **Tooltip del Mapa ([`src/components/MapaRiesgo.tsx`](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia/src/components/MapaRiesgo.tsx)):**
   - Muestra la semántica correspondiente (`Condición crítica` vs. `Pico diario`).

---

## 6. Validación Real con Open-Meteo Comercial

Se ejecutó la consulta en vivo de pronósticos y riesgos para verificar la trazabilidad matemática y temporal:

### 6.1. Ayaviri (Heladas)
```text
Serie diaria Open-Meteo Ayaviri:
  2026-10-01 | Tmin: -3.7 °C  <-- Mínimo extremo del horizonte 7D
  2026-10-02 | Tmin: -0.1 °C
  2026-10-03 | Tmin: -1.1 °C
  2026-10-04 | Tmin:  0.9 °C
  2026-10-05 | Tmin:  1.0 °C
  2026-10-06 | Tmin:  3.0 °C
  2026-10-07 | Tmin:  2.3 °C

Respuesta GET /api/v1/risks:
  Score: 4.25 | Nivel: Alto | Código: CALCULADO_PRELIMINAR
  Variable detonante: "Temperatura mínima"
  Valor detonante: -3.7 °C
  Fecha crítica: "2026-10-01"
  Fecha pico diario: null
```

### 6.2. Aucayacu (Lluvias)
```text
Serie diaria Open-Meteo Aucayacu:
  2026-10-01 | Precipitación diaria: 14.3 mm  <-- Pico diario máximo
  2026-10-02 | Precipitación diaria:  5.1 mm
  2026-10-03 | Precipitación diaria:  0.9 mm
  2026-10-04 | Precipitación diaria:  3.7 mm
  2026-10-05 | Precipitación diaria:  3.0 mm
  2026-10-06 | Precipitación diaria:  0.5 mm
  2026-10-07 | Precipitación diaria:  2.6 mm
  Suma acumulada de 7 días: 30.1 mm

Respuesta GET /api/v1/risks:
  Score: 4.80 | Nivel: Muy alto | Código: CALCULADO_PRELIMINAR
  Variable detonante: "Precipitación acumulada"
  Valor detonante (7D): 30.1 mm
  Fecha crítica: null (estrictamente null para acumulados)
  Fecha pico diario: "2026-10-01"
  Valor pico diario: 14.3 mm
```

---

## 7. Batería de Pruebas y Regresión

Se validó el conjunto de pruebas en `tests/frontend-api-integration.test.ts` cubriendo los 18 requerimientos:
- **Heladas:** Tmin extrema, empates cronológicos, datos nulos, `NO_CALIBRATED_RULE`, `DATOS_INSUFICIENTES`, invariancia de score y nivel.
- **Lluvias:** Acumulado semanal 7D intacto, detección de pico diario, fecha del pico, empates cronológicos, datos nulos, invariancia de score.
- **API & Seguridad:** Inclusión de los 7 campos en el JSON, cero datos de clientes en respuestas, cero exposición de API key en logs o respuestas.

### Resultados Globales:
- **Pruebas automáticas:** **102 / 102 tests superados (0 fallidos, 0 cancelados, 0 omitidos)**.
- **Build de producción:** **Exitoso (código 0)** con Vite y SSR Nitro.

---

## 8. Confirmación de Integridad Territorial

Se ratifica que durante esta fase:
- **NO** se alteraron los 3 archivos Excel de Data Maestra.
- **NO** se modificaron los 225 umbrales de Supabase Cloud.
- **NO** se modificaron los pesos matemáticos (70/15/15 para Heladas, 60/20/20 para Lluvias).
- **NO** se alteró `ClimateRiskEngine` ni la lógica de alerta oficial.
- **NO** se calculó ninguna fecha en React (`Math.min`, `Math.max` o `find` prohibidos en frontend).
- **NO** se modificó el layout 65/35, mapa ni KPIs del Centro de Monitoreo.

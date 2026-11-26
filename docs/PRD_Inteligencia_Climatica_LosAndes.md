# ANDES CLIMA — Especificación y PRD Oficial
## Plataforma de Inteligencia Agroclimática Territorial para Caja Los Andes
**Versión:** 2.2 (Gobernanza de Calibración, Datos Maestros y ACTIVIDAD_INT)  
**Entorno / Cliente:** Caja Los Andes — Microfinanzas Rurales y Agropecuarias  
**Clasificación:** Documento Rector de Producto, Arquitectura y Gobernanza Técnica  
**Repositorio Oficial de Datos Maestros:** Carpeta `/data` del proyecto  

---

## 1. Contexto del Proyecto

ANDES CLIMA es una plataforma institucional de inteligencia agroclimática desarrollada para Caja Los Andes.

Su objetivo es fortalecer la capacidad institucional para:
* Monitorear condiciones meteorológicas en tiempo real y pronósticos.
* Identificar y calificar riesgos climáticos de forma objetiva y determinística.
* Interpretar su posible impacto agronómico sobre actividades agrícolas y pecuarias.
* Contextualizar el riesgo según localidad, altitud, cultivo y fase fenológica.
* Generar alertas operativas y boletines institucionales con rigor técnico y editorial.
* Apoyar a Asesores de Negocio (ADN), jefaturas de agencia, Producto Agropecuario, Riesgos y Gerencias.
* Entregar inteligencia estructurada a canales digitales como **Andes GO** y servicios de mensajería preventiva.

### 1.1. Identidad Conceptual
ANDES CLIMA **NO es una aplicación meteorológica convencional** (no se limita a reportar el tiempo diario).  
Tampoco debe presentarse como una **"aplicación de inteligencia artificial"**.

Debe operar como un:
> **CENTRO DE MONITOREO E INTELIGENCIA AGROCLIMÁTICA TERRITORIAL**

La inteligencia artificial es una capacidad interna de traducción y síntesis, no el elemento visual o conceptual del producto. La plataforma transmite:
* Conocimiento territorial y agroecológico.
* Meteorología aplicada.
* Realidad agrícola y pecuaria de campo.
* Gestión preventiva y acompañamiento institucional.
* Trazabilidad rigurosa y verificabilidad.
* Solidez institucional y confiabilidad financiera.

> *"Esta plataforma entiende lo que está ocurriendo en el territorio agrícola."* (Percepción objetivo del usuario).

---

## 2. Estado Real del Proyecto (Diagnóstico de Madurez)

Para evitar que se interprete el PRD como un sistema ya construido en su totalidad, la siguiente matriz sintetiza el estado real de desarrollo e ingeniería en el repositorio:

| Componente | Estado Real | Observación Técnica |
| :--- | :---: | :--- |
| **PRD y Especificación** | ✅ Definido | Versión 2.2 aprobada y documentada en este archivo. |
| **Fuentes maestras (`/data`)** | ✅ Disponibles | 4 archivos Excel maestros depositados físicamente en la carpeta `/data`. |
| **Localidades piloto** | ✅ Disponibles | 16 localidades con coordenadas y catálogo agroecológico en `/data`. |
| **Prototipo UI & Shell Web** | 🟡 Parcial | AppShell, Radix UI y maqueta editorial en React 19 / TanStack Router. |
| **Open-Meteo Ingestión** | 🔧 Por implementar | Actualmente se usan datos simulados estáticos en memoria (`climate-data.ts`). |
| **Motor determinístico de riesgo** | 🔧 Pendiente | Reglas matemáticas en escala 1.00-5.00 pendientes de programación. |
| **Calibración de reglas** | ⏳ Pendiente | Ponderaciones sujetas a sesión interáreas de Riesgos/Negocios. |
| **Motor de Fenología** | 🔧 Pendiente | Lógica de cruce Localidad $\to$ Altitud $\to$ Fase fenológica pendiente. |
| **Impacto agropecuario** | 🔧 Pendiente | Algoritmo de cruce Riesgo Climático $\times$ Sensibilidad pendiente. |
| **Servicio de IA desacoplada** | 🔧 Pendiente | Context Builder y AI Validator no programados en backend. |
| **Mapa meteorológico multicapa** | 🔧 Pendiente | Prototipo actual usa SVG estático; migración GIS a MapLibre/Leaflet pendiente. |
| **API Headless (`/api/v1/`)** | 🔧 Pendiente | Contratos definidos; endpoints REST no programados en backend. |
| **Personalización por cliente** | 🔜 Fase V3 | Padrón disponible en `/data`; requiere normalización de `ACTIVIDAD_INT`. |
| **Integración con Andes GO** | 🔜 Fase V5 | Dependiente del despliegue del endpoint unificado y canales. |

---

## 3. Taxonomía de Estados y Criterios de Validación

Para evitar ambigüedades técnicas entre lo planificado y lo existente, el sistema adopta una taxonomía formal de 7 estados:

| Estado | Definición Operativa y Metodológica |
| :--- | :--- |
| **Regla definida** | Regla matemática o agronómica con fórmula, variables, umbrales y pesos aprobados oficialmente en la matriz maestra. |
| **Regla pendiente de calibración** | Estructura de regla identificada pero cuyos pesos o umbrales están sujetos a calibración interáreas (Riesgos/Negocios/Clima). No se asumen valores por defecto. |
| **Dato disponible** | Información física existente, cargada y accesible en el sistema o fuentes maestras autorizadas (`/data` o APIs oficiales). |
| **Dato pendiente de validación** | Información preliminar o no contrastada en campo; el sistema debe etiquetarla explícitamente y no utilizarla para recomendaciones automáticas definitivas. |
| **Funcionalidad especificada** | Requerimiento de negocio o técnico documentado en este PRD con alcance, entradas y salidas definidas, pero sin código funcional en el repositorio. |
| **Funcionalidad implementada** | Código fuente programado, compilable y desplegado en el repositorio activo. |
| **Funcionalidad validada** | Código implementado que cuenta con pruebas unitarias, verificación de datos contra matrices maestras y aprobación funcional de las áreas usuarias. |

---

## 4. Fuentes Maestras del Sistema (Carpeta `/data`)

> [!IMPORTANT]
> **FUENTES DE VERDAD MAESTRAS:**
> Los archivos depositados físicamente en la carpeta `/data` del proyecto constituyen la única fuente de verdad documental y paramétrica. Para evitar errores de ejecución, se registran sus nombres físicos exactos:
>
> 1. [`/data/MVP_CLIMA_MATRIZ.xlsx`](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia/data/MVP_CLIMA_MATRIZ.xlsx):  
>    Localidades oficiales, ponderaciones base, umbrales de puntuación 1-5, series meteorológicas base, catálogo institucional de mensajes y pautas de acción ADN.
> 2. [`/data/Cuadro_Maestro_Fenologico_Papa_Peru_2025_2026 (1).xlsx`](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia/data/Cuadro_Maestro_Fenologico_Papa_Peru_2025_2026%20(1).xlsx)  
>    *(Disponible también con alias normalizado: `/data/Cuadro_Maestro_Fenologico_Papa_Peru_2025_2026.xlsx`)*:  
>    Localidades ancla, fases fenológicas, calendarios regionales por macrozonas y sensibilidades agroclimáticas para el cultivo de papa.
> 3. [`/data/Modelo de confiabilidad  - Clima (2).xlsx`](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia/data/Modelo%20de%20confiabilidad%20%20-%20Clima%20(2).xlsx)  
>    *(Disponible también con alias normalizado: `/data/Modelo_de_confiabilidad_Clima.xlsx`)*:  
>    Tolerancias meteorológicas, variables técnicas de Open-Meteo y configuración de confiabilidad analítica.
> 4. [`/data/Padron_Clientes_CajaLosAndes_1788471433326.xlsx`](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia/data/Padron_Clientes_CajaLosAndes_1788471433326.xlsx)  
>    *(Disponible también con alias normalizado: `/data/Padron_Clientes_CajaLosAndes.xlsx`)*:  
>    Datos georreferenciados de cartera y campo `ACTIVIDAD_INT` para la futura fase de personalización (V3).
>
> **Regla de verificación obligatoria:** Antes de programar o ejecutar cualquier cálculo en el motor, el sistema y los desarrolladores deben verificar el valor directamente contra estas fuentes maestras. Antigravity no debe asumir ni deducir parámetros fuera de estos archivos.

---

## 5. Objetivo de Negocio y Roadmap de Evolución

ANDES CLIMA apoya la gestión preventiva del riesgo agropecuario y la toma de decisiones en el negocio rural de Caja Los Andes.

La plataforma transita progresivamente por 5 estadios:
$$\text{MONITOREAR} \longrightarrow \text{INTERPRETAR} \longrightarrow \text{PERSONALIZAR} \longrightarrow \text{ACTUAR} \longrightarrow \text{INTEGRARSE CON ANDES GO}$$

### Roadmap Oficial en 5 Fases:
* **V1 — Monitor:** Clima + mapa interactivo + localidades + riesgos calculados por matriz determinística.
* **V2 — Interpretar:** Fenología + impacto agronómico + recomendaciones validadas + boletines + servicio desacoplado de IA.
* **V3 — Personalizar:** Clientes + cartera crediticia + cultivos específicos + alertas personalizadas.
* **V4 — Actuar:** Alertas operativas + eventos + flujos de trabajo en agencias.
* **V5 — Andes GO:** Integración API headless + asistente para asesores ADN + WhatsApp institucional.

> [!CAUTION]
> **Prudencia institucional:** La plataforma **no debe afirmar** que reduce directamente la mora o protege la cartera crediticia hasta que existan métricas observadas y evidencia estadística institucional que lo demuestren.

---

## 6. Principio Fundamental del Sistema: Separación de Capas

La plataforma separa de manera estricta y obligatoria:
1. **Datos Meteorológicos** (variables físicas observadas o pronosticadas).
2. **Riesgo Climático** (severidad meteorológica calculada por reglas matemáticas).
3. **Contexto Fenológico** (etapa del ciclo biológico del cultivo en cada localidad).
4. **Impacto Agropecuario** (consecuencia productiva según sensibilidad del cultivo).
5. **Recomendaciones** (medidas preventivas agronómicas validadas institucionalmente).
6. **Comunicación Generada por IA** (traducción y síntesis de lenguaje accesible).

### Flujo de Información Unidireccional:
```mermaid
flowchart TD
    A[Fuentes de Información: Open-Meteo, SENAMHI, ENFEN, CENEPRED, Satélite] --> B[Ingestión y Normalización de Datos]
    B --> C[Datos Meteorológicos Estructurados]
    C --> D[Motor Determinístico de Riesgo Climático]
    D --> E[Contexto Fenológico por Localidad y Altitud]
    E --> F[Motor de Impacto Agropecuario]
    F --> G[Contexto Estructurado Inmutable]
    G --> H[Servicio Desacoplado de IA - LLM Service]
    H --> I[AI Response Validator - Reglas Anti-Alucinación]
    I --> J[Human-in-the-Loop - Validación y Aprobación]
    J --> K[Canales: Dashboard / Mapa / Boletines / API / Andes GO]
```

---

## 7. Regla de Oro del Proyecto (Prohibición de Invención)

> [!CAUTION]
> **REGLA DE ORO: EL SISTEMA NO DEBE INVENTAR:**
> * Umbrales climáticos o pesos de variables.
> * Niveles de riesgo o fórmulas de ponderación.
> * Cultivos, calendarios o fases fenológicas.
> * Sensibilidad o vulnerabilidad biológica.
> * Impactos agronómicos o consecuencias productivas.
> * Recomendaciones técnicas de mitigación.
> * Fuentes de datos, lecturas meteorológicas o fechas.
> * Localidades, coordenadas o relaciones artificiales entre cultivos y oficinas.

Toda la información debe provenir exclusivamente de las matrices maestras en `/data` o de fuentes externas oficiales autorizadas.

Si un dato no existe o no está validado, **no inventar**; se debe desplegar explícitamente:
* `"Información no disponible"`
* `"Información pendiente de validación"`
* `"Fuente temporalmente no disponible"`

---

## 8. Motores Determinísticos de Riesgo Climático

El motor de riesgo es estrictamente matemático y determinístico. **La IA jamás calcula ni altera el nivel de riesgo.**

### 8.1. Escala Universal de Severidad (1.00 a 5.00)
El cálculo produce un score continuo centralizado:

| Rango Numérico | Nivel de Riesgo | Color Funcional | Significado Operativo |
| :---: | :---: | :---: | :--- |
| **1.00 – 1.99** | **Muy bajo** | 🟢 Verde Claro | Condiciones normales sin riesgo relevante. |
| **2.00 – 2.99** | **Bajo** | 🟢 Verde | Monitoreo estándar; sin afectación productiva prevista. |
| **3.00 – 3.99** | **Moderado** | 🟡 Amarillo | Señal de vigilancia; preparación preventiva. |
| **4.00 – 4.49** | **Alto** | 🟠 Naranja | Alerta preventiva; requiere evaluación de cartera expuesta. |
| **4.50 – 5.00** | **Muy alto** | 🔴 Rojo | Alerta crítica inmediata; contacto prioritario con productores. |

### 8.2. Ambigüedad de Ponderaciones y Regla de Calibración
> [!WARNING]
> **CLÁUSULA DE CALIBRACIÓN OBLIGATORIA:**  
> **Hasta que la calibración interáreas sea formalmente aprobada, ninguna de las alternativas de ponderación descritas en este documento debe considerarse regla productiva vigente.**  
> Antigravity y el motor técnico **no deben adoptar arbitrariamente una opción sobre otra** (por ejemplo, tomar 60/20/10/10 simplemente porque aparece documentada primero). Todos los pesos y umbrales deben almacenarse como parámetros en la base de datos dentro de la tabla versionada `configuracion_reglas`.

#### Variables y Alternativas en Discusión:
* **Matriz de Heladas:**
  * Variables candidatas: Temperatura mínima ($T_{\min}$), velocidad del viento, nubosidad / Weather Code, horizonte temporal (días restantes).
  * Alternativa A (Matriz Excel `/data`): $T_{\min}: 60\%$, Viento: $20\%$, Weather Code: $10\%$, Días restantes: $10\%$.
  * Alternativa B (Propuesta de Calibración): $T_{\min}: 70\%$, Nubosidad: $15\%$, Viento: $15\%$.
  * *Estado:* **Pendiente de calibración.**
* **Matriz de Precipitaciones en Exceso:**
  * Variables candidatas: Lluvia acumulada (`rain_sum`), horas de precipitación (`precipitation_hours`), probabilidad máxima (`precipitation_probability_max`), condición de tiempo (`weather_code`).
  * Alternativa A (Matriz Excel `/data`): Lluvia acumulada: $40\%$, Horas: $25\%$, Probabilidad: $25\%$, Weather Code: $10\%$.
  * Alternativa B (Propuesta de Calibración): Lluvia acumulada: $60\%$, Horas: $20\%$, Probabilidad: $20\%$.
  * *Estado:* **Pendiente de calibración.**

---

## 9. Principio: Riesgo Climático $\neq$ Impacto Agropecuario

Este principio es **mandatorio en toda la plataforma**:
* **Riesgo Climático:** Severidad física de una variable meteorológica.
* **Impacto Agropecuario:** Consecuencia agronómica y económica concreta sobre un cultivo o crianza específica en una etapa biológica determinada.

$$\text{Riesgo Climático (Físico)} + \text{Cultivo} + \text{Fase Fenológica} + \text{Sensibilidad Local} = \text{Impacto Agropecuario Real}$$

> [!NOTE]
> **EJEMPLO ILUSTRATIVO — NO FUENTE DE DATOS:**  
> *Una temperatura mínima pronosticada de $-3^\circ\text{C}$ produce un Riesgo Climático de Helada "Muy Alto" (5 pts). Sin embargo, si en dicha localidad el cultivo de papa se encuentra en fase de "Descanso" poscosecha, el Impacto Agronómico es "Bajo o Nulo". Por el contrario, en fase de "Emergencia o Floración", el Impacto Agronómico es "Crítico". Los datos reales se extraen exclusivamente de `/data/Cuadro_Maestro_Fenologico_Papa_Peru_2025_2026 (1).xlsx`.*

---

## 10. Matriz Fenológica y Clave de Integración

### 10.1. Clave de Integración
> [!IMPORTANT]
> La **ÚNICA clave común** de integración entre la matriz climática y la matriz agronómica es:
> $$\mathbf{LOCALIDAD\_ID}$$
> No se deben inventar claves compuestas artificiales. La jerarquía de consulta es:
> $$\text{LOCALIDAD} \longrightarrow \text{CULTIVO} \longrightarrow \text{FASE FENOLÓGICA} \longrightarrow \text{FENÓMENO} \longrightarrow \text{IMPACTO}$$

### 10.2. Estructura del Catálogo Fenológico
Para cada registro agronómico validado se preserva:
* `localidad_id` / `localidad_ancla`
* `cultivo` (Papa, Arroz, Café, Cacao, Plátano, Maíz, Quinua, Ganado vacuno/camélido)
* `fase_fenologica` (Descanso, Siembra, Emergencia, Crecimiento vegetativo, Botón floral, Floración, Maduración, Cosecha)
* `periodo_mes`
* `sensibilidad_por_fenomeno` (Helada, Exceso hídrico, Déficit)
* `impacto_agronomico`
* `consecuencia_productiva`
* `recomendacion_validada`
* `fuente` (MIDAGRI, SENAMHI, INIA, Cuadro Maestro 2025-2026)
* `estado_validacion` (`Validado`, `Preliminar`, `Pendiente`, `Por validar`)

---

## 11. Cartera de Clientes y Atributo `ACTIVIDAD_INT` (Fase V3)

Para la futura fase de personalización del negocio rural (V3), el sistema procesará el padrón de clientes depositado en [`/data/Padron_Clientes_CajaLosAndes_1788471433326.xlsx`](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia/data/Padron_Clientes_CajaLosAndes_1788471433326.xlsx).

### 11.1. Tratamiento del Atributo `ACTIVIDAD_INT`
* **Actividad económica declarada del cliente:**  
  El campo `ACTIVIDAD_INT` del padrón constituye un atributo declarado de actividad económica del cliente. Puede utilizarse como señal de personalización en la Fase V3, sujeto a normalización y validación.
* **Prohibición estricta de inferencia:**  
  `ACTIVIDAD_INT` **no debe interpretarse automáticamente como cultivo específico, ubicación de parcela ni actividad productiva vigente**.  
  La relación entre cliente, actividad y ubicación productiva deberá validarse antes de generar impactos o recomendaciones personalizadas. La cercanía de un cliente a un distrito papero no autoriza a asumir que cultiva papa si no está verificado en los registros.

### 11.2. Arquitectura de Datos para la Personalización (V3)
```
Cliente
 ├── ID cliente (DNI / Código)
 ├── Latitud
 ├── Longitud
 ├── Localidad / Agencia
 └── Actividad declarada
       └── ACTIVIDAD_INT
```

### 11.3. Flujo de Información para Personalización:
$$\text{Cliente} \longrightarrow \text{Ubicación} \longrightarrow \text{Localidad / Zona Climática} \longrightarrow \text{Riesgo Climático} \longrightarrow \text{Actividad Declarada (ACTIVIDAD\_INT)} \longrightarrow \text{Conocimiento Agronómico Validado} \longrightarrow \text{Impacto} \longrightarrow \text{Alerta Personalizada}$$

Este flujo garantiza aprovechar la riqueza del padrón de colocaciones sin vulnerar la Regla de Oro de no inventar relaciones.

---

## 12. Motor de Recomendaciones y Mensajes Institucionales

Las recomendaciones técnicas deben provenir exclusivamente de conocimiento agronómico previamente validado. La plataforma puede adaptar, resumir y redactar el mensaje, pero **no inventar recomendaciones agronómicas desde cero**.

Si no existe una pauta validada, el sistema emite:
> *"Actualmente no existe una recomendación técnica validada para esta combinación de localidad, cultivo y condición climática."*

### Matriz Institucional de Mensajes y Pauta ADN (Fuente: `/data/MVP_CLIMA_MATRIZ.xlsx`):
| Nivel de Riesgo | Anticipación | Objetivo | Mensaje Sugerido al Cliente | Acción Operativa para el Asesor ADN |
| :--- | :---: | :---: | :--- | :--- |
| **Bajo** | 7 – 14 días | Informar | Condiciones normales pronosticadas. Manténgase informado sobre los próximos pronósticos. | Sin acción. Solo monitoreo de control desde el dashboard. |
| **Moderado** | 5 – 7 días | Preparar | Se pronostica un evento climático moderado en los próximos días. Le recomendamos revisar las medidas preventivas habituales para proteger su actividad agropecuaria. | No requiere contacto. El ADN solo monitorea la evolución del riesgo. |
| **Alto** | 3 – 4 días | Prevenir | Se pronostica un evento climático de riesgo alto en su zona. Tome las medidas preventivas habituales para proteger sus cultivos o ganado. Si necesita orientación o apoyo financiero, comuníquese con Caja Los Andes. Estamos para acompañarlo. | Revisar la cartera priorizada de clientes expuestos y evaluar contacto preventivo según el tipo de cliente. |
| **Muy Alto** | 1 – 2 días | Actuar | Se pronostica un evento climático de riesgo muy alto en su zona. Active las medidas de protección habituales para su actividad agropecuaria. Si necesita apoyo financiero, comuníquese con Caja Los Andes. Estamos para acompañarlo. | Contactar prioritariamente a los clientes con mayor exposición al riesgo y brindar acompañamiento oportuno. |

---

## 13. Arquitectura de IA Desacoplada e Invisible

La IA opera como un componente de servicio interno backend, nunca como el protagonista de la interfaz.

```
[ Motores de Riesgo e Impacto ] 
              ↓ 
      [ Context Builder ]          ← Crea JSON inmutable con datos ya verificados
              ↓ 
       [ AI Service ]              ← Agnóstico: Gemini / Anthropic / OpenAI / On-Premise
              ↓ 
  [ AI Response Validator ]        ← Validación determinística de integridad
              ↓ 
    [ Human-in-the-Loop ]          ← Aprobación analista/gerencial (Boletines)
              ↓ 
      [ Salida Final ]
```

### 13.1. Context Builder
Ensambla un contexto estructurado inmutable que contiene:
* Localidad, fecha/hora, fuente y estado de actualización.
* Variables meteorológicas numéricas observadas y pronóstico.
* Riesgo climático calculado (score y nivel).
* Cultivo, fase fenológica y nivel de sensibilidad.
* Impacto agronómico y recomendaciones pre-validadas.
* Fuentes oficiales acreditadas y estados de validación.

### 13.2. AI Response Validator (Reglas de Aceptación)
La respuesta del modelo de lenguaje es rechazada si:
1. Altera el nivel de riesgo o contradice el score numérico.
2. Introduce valores numéricos de temperatura o lluvia no presentes en el contexto.
3. Inventa fechas, localidades, cultivos o fuentes no citadas.
4. Redacta consejos agronómicos sin respaldo cuando el estado es "Por validar".
5. Transforma un pronóstico probabilístico en una afirmación categórica de certeza.

---

## 14. Especificación de la API Headless (`/api/v1/`)

La plataforma es **API-first**. La interfaz web es solo un consumidor; los canales digitales como **Andes GO** consumen directamente estos contratos:

```
GET  /api/v1/locations
GET  /api/v1/locations/{location_id}
GET  /api/v1/weather/current?location_id={id}
GET  /api/v1/weather/forecast?location_id={id}&days={n}
GET  /api/v1/risks?location_id={id}
GET  /api/v1/alerts?location_id={id}
GET  /api/v1/phenology?location_id={id}&crop={crop_id}
GET  /api/v1/agro-impact?location_id={id}&crop={crop_id}
GET  /api/v1/intelligence/location/{location_id}      ← [CONTRATO DEFINIDO — PENDIENTE DE IMPLEMENTACIÓN]
POST /api/v1/assistant/query
POST /api/v1/bulletins/generate
POST /api/v1/recommendations/generate
```

### Contrato del Endpoint Unificado para Andes GO
**Estado:** *Contrato definido — pendiente de implementación en el backend.*

> [!NOTE]
> **EJEMPLO ILUSTRATIVO — NO FUENTE DE DATOS:**  
> *Estructura representativa del contrato JSON definido para Andes GO. Los campos reales se llenarán dinámicamente desde las matrices oficiales cuando el endpoint sea programado.*

```json
{
  "localidad": {
    "id": "ayaviri",
    "nombre": "Ayaviri",
    "departamento": "Puno",
    "altitud_msnm": 3907
  },
  "timestamp": "2026-09-28T18:00:00Z",
  "clima": {
    "t_min": -1.2,
    "t_max": 14.5,
    "viento_max_kmh": 18.0,
    "precipitacion_mm": 0.0,
    "fuente": "Open-Meteo"
  },
  "riesgo": {
    "fenomeno": "Helada",
    "score": 4.25,
    "nivel": "Alto",
    "horizonte": "3 días",
    "explicacion": "Descenso térmico bajo cero con cielo despejado y rachas moderadas de viento."
  },
  "agronomia": {
    "cultivo": "Papa",
    "fase_fenologica": "Siembra / Emergencia",
    "sensibilidad": "Alta",
    "impacto_potencial": "Riesgo de daño en brotes tiernos por helada matinal",
    "consecuencia_productiva": "Retraso en implantación y merma potencial de rendimiento",
    "recomendacion_validada": "Realizar aporque alto preventivo para cubrir brotes emergentes.",
    "estado_validacion": "Validado",
    "fuente": "Cuadro Maestro Fenológico 2025-2026"
  },
  "comunicacion_adn": {
    "objetivo": "Prevenir",
    "accion_sugerida": "Revisar cartera de clientes en zonas bajas y coordinar visita preventiva.",
    "mensaje_cliente": "Se pronostica un evento climático de riesgo alto en su zona. Tome las medidas preventivas habituales para proteger sus cultivos..."
  }
}
```

---

## 15. Criterios de Aceptación del MVP y Matriz de Estado

Todos los criterios corresponden a metas del producto MVP. Se clasifican bajo la taxonomía oficial:

| ID | Criterio de Aceptación del MVP | Estado en Repositorio | Verificación Técnica Real |
| :---: | :--- | :---: | :--- |
| **CA-01** | Catálogo de localidades georreferenciadas vinculado a datos de Open-Meteo | [ ] Pendiente | Especificado en PRD y presente en `/data/MVP_CLIMA_MATRIZ.xlsx`. En el código actual las coordenadas están mockeadas en memoria en `climate-data.ts`. |
| **CA-02** | Motor determinístico de riesgo calculando scores en escala 1.00 a 5.00 para Heladas y Precipitaciones | [ ] Pendiente | Especificado. El código actual usa una regla cualitativa de 3 niveles ("Alto", "Medio", "Bajo") sin ponderación decimal. |
| **CA-03** | Mapeo de contexto fenológico para el cultivo de Papa según calendario regional y altitud | [ ] Pendiente | Especificado y disponible en `/data/Cuadro_Maestro_Fenologico_Papa_Peru_2025_2026 (1).xlsx`. Aún no implementado en la aplicación web. |
| **CA-04** | Separación estricta entre el cálculo de riesgo y la generación de recomendaciones | [ ] Pendiente | Especificado metodológicamente. Pendiente de implementación en el backend/arquitectura de servicios. |
| **CA-05** | Centro de generación de boletines con soporte de exportación a PDF (A4) y HTML | [ ] Implementado (Prototipo UI) | Funcionalidad implementada a nivel visual en `BoletinDocumento.tsx` con `@media print`, pero alimentada con datos simulados en memoria (`boletines-store.tsx`). |
| **CA-06** | Endpoint unificado `/api/v1/intelligence/location/{location_id}` activo y documentado para Andes GO | [ ] Pendiente | Contrato especificado en PRD. No existe backend de endpoints ni servidor Express/Supabase Edge Functions configurado en el repo. |
| **CA-07** | Ausencia de alucinaciones o invención de datos (AI Response Validator) | [ ] Pendiente | Especificado como componente de gobernanza. Pendiente de implementación en capa de servicios. |
| **CA-08** | Interfaz con diseño GIS institucional y profesional, libre de clichés visuales de IA | [ ] Implementado (Base) | Componentes UI y AppShell construidos con Radix y Tailwind sobrio. Mapa actual requiere migración de SVG estático a MapLibre/Leaflet multicapa. |

---

*Documento aprobado como especificación técnica rectora para la plataforma ANDES CLIMA de Caja Los Andes.*

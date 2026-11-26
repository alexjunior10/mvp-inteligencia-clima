# ANDES CLIMA — REPORTE DE REDISEÑO UX/UI: CENTRO DE MONITOREO (`/`)
**Detección Rápida de Riesgos Territoriales y Vigilancia Agroclimática**  
**Fecha:** 01 de Octubre de 2026  
**Documento:** `FASE_HOME_MONITORING_UX_REPORT.md`  
**Estado:** ✅ IMPLEMENTADO, TESTEADO (81/81) Y EN PRODUCCIÓN

---

## 1. RESUMEN EJECUTIVO

Se completó la reingeniería UX/UI de la pantalla principal (`/` — Centro de Monitoreo) transformándola de una vista dispersa con bloques verticales a un **Centro Institucional de Monitoreo e Inteligencia Agroclimática Territorial**. 

La nueva interfaz cumple con el principio rector:
> **MIRAR → DETECTAR → PRIORIZAR → ENTRAR AL DETALLE**  
> Permitiendo a un usuario institucional responder en **menos de 5 segundos** dónde se ubican los principales riesgos del territorio nacional y en **menos de 10 segundos** qué fenómeno lo genera y qué localidades requieren atención prioritaria.

---

## 2. PROBLEMAS ENCONTRADOS EN EL HOME ANTERIOR

1. **Inescalabilidad Estructural (8 tarjetas verticales gigantes):**  
   El diseño dependía de renderizar una tarjeta grande para cada localidad (`San Miguel`, `Aucayacu`, `Panao`, `Jauja`, `Tarma`, `Asillo`, `Ayaviri`, `Azángaro`, etc.). Con 11 localidades ya saturaba el scroll vertical; con 30, 50 o 100 localidades la interfaz colapsaba funcionalmente.
2. **Estética de Dashboard Bancario / CRM:**  
   KPIs y tarjetas genéricas con aspecto de billetera digital o fintech, alejados del rigor institucional y agroclimático.
3. **Pérdida de Protagonismo del Mapa:**  
   El mapa territorial quedaba comprimido y relegado por una lista infinita de tarjetas pesadas.
4. **Falta de Claridad Temporal en el Horizonte Operativo:**  
   No se expresaba con nitidez qué período estaba bajo vigilancia (los 7 días operativos) ni el rango de fechas reales pronosticadas.
5. **Confusión entre Riesgo y Alerta Oficial:**  
   Un nivel de riesgo "Alto" o "Muy alto" podía ser malinterpretado como una alerta de emergencia emitida, sin explicitar que se trataba de evaluaciones preliminares del motor algorítmico territorial.
6. **Manejo Inconsistente de Nombres de Propiedades API:**  
   Discrepancias entre `camelCase` (`nivelRiesgo`, `codigoResultado`) y `snake_case` (`nivel_riesgo_etiqueta`, `codigo_resultado`) que podían provocar badges grises o ausencia de color.

---

## 3. NUEVA ARQUITECTURA DE INFORMACIÓN Y JERARQUÍA VISUAL

Se implementó la jerarquía institucional aprobada:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ CABECERA INSTITUCIONAL                                                      │
│ CENTRO DE MONITOREO — Vigilancia territorial agroclimática                  │
│ [Horizonte de vigilancia: Próximos 7 días (01/10/2026 – 07/10/2026)]        │
├─────────────────────────────────────────────────────────────────────────────┤
│ 4 KPIs INSTITUCIONALES (Sin estética bancaria)                              │
│ [11 Localidades]    [En Atención Prioritaria]   [0 Alertas]   [Actualizado] │
├──────────────────────────────────────┬──────────────────────────────────────┤
│ PANORAMA ESPACIAL (PROTAGONISTA)     │ PANEL COMPACTO DE ATENCIÓN           │
│                                      │                                      │
│ Mapa Territorial Nacional Interactivo│ • Distribución por Severidad         │
│ • 5 Niveles oficiales con halos     │ • Filtro rápido por fenómeno         │
│ • Tooltips compactos                 │ • Tabla compacta priorizada (Top 6/8)│
│ • Click abre Drawer de Inspección    │ • [Ver todas las localidades →]      │
├──────────────────────────────────────┴──────────────────────────────────────┤
│ FENÓMENOS EN VIGILANCIA AGROCLIMÁTICA                                        │
│ ❄ Heladas (Activo)  🌧 Lluvias (Activo)  💧 Déficit Hídrico (En calibración) │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. CÓMO SE RESOLVIÓ LA ESCALABILIDAD (11 → 50 → 100+ LOCALIDADES)

1. **Eliminación Total de las Tarjetas Gigantes:**  
   Se removió el bloque vertical de tarjetas grandes de localidades.
2. **Tabla / Fila Compacta de Alta Densidad de Información:**  
   Cada localidad ocupa una sola fila compacta estructurada en:
   - Indicador de color y nombre de la localidad con su departamento.
   - Fenómeno meteorológico con icono institucional funcional.
   - Badge oficial de nivel de riesgo (color + etiqueta textual accesible).
   - Condición física detonante real (`Tmin` o `Precipitación acumulada` según `valores_utilizados`).
   - Estado de gobernanza (`Evaluación preliminar` o `Evaluación oficial`).
   - Acción rápida `Detalle →` que abre el drawer lateral.
3. **Ventana Priorizada Inicial (Top 6 / Top 8):**  
   La vista inicial solo muestra los puntos más críticos del territorio. Un botón interactivo *"Ver todas las localidades (11) ↓"* permite expandir la lista en la misma vista sin desbordar el diseño.
4. **Escalabilidad Comprobada en Tests:**  
   Se probó con un dataset sintético de 150 localidades; la función de ordenamiento y segmentación slicing opera en tiempo sub-milisegundo.

---

## 5. ORDENAMIENTO DETERMINÍSTICO Y NIVELES DE RIESGO

### Escala Oficial de 5 Niveles
La plataforma implementa rigurosamente los 5 niveles oficiales con soporte accesible (color + texto, sin depender solo del color):

| Nivel Oficial | Color Hex | Clase Tailwind | Significado Operativo |
| :--- | :--- | :--- | :--- |
| **Muy alto** | `#DC2626` | `text-risk-very-high / bg-risk-very-high-soft` | Riesgo crítico inminente |
| **Alto** | `#EA580C` | `text-risk-high / bg-risk-high-soft` | Riesgo severo prioritario |
| **Moderado** | `#D97706` | `text-amber-700 / bg-amber-50` | Precaución y monitoreo continuo |
| **Bajo** | `#16A34A` | `text-emerald-700 / bg-emerald-50` | Condiciones dentro de umbrales normales |
| **Muy bajo** | `#22C55E` | `text-emerald-600 / bg-emerald-50/50` | Condiciones favorables |
| **Sin datos** | `#6B7280` | `text-muted-foreground / bg-muted` | Información insuficiente / no calibrada |

### Criterio de Priorización Determinístico
Implementado en `src/lib/risk-utils.ts` (`getPrioridadOrden`):
1. **Nivel de severidad:** `Muy alto (1)` > `Alto (2)` > `Moderado (3)` > `Bajo (4)` > `Muy bajo (5)` > `Sin datos (6)`.
2. **Empate en nivel:** Desempate por `score` numérico descendente (entregado por el backend).
3. **Ausencia de datos:** Las localidades sin datos o con `DATOS_INSUFICIENTES` van al final y **jamás** se transforman en "Bajo riesgo".

---

## 6. DIFERENCIACIÓN VISUAL: RIESGO vs ALERTA OFICIAL

Se garantiza institucionalmente que **Riesgo ≠ Alerta Oficial**:
- **Badge de Riesgo:** Muestra el nivel algorítmico territorial (`Alto`, `Muy alto`) con el estado `"Evaluación preliminar"`.
- **KPI de Alertas:** Muestra explícitamente `0 Alertas Oficiales Emitidas`.
- **Gobernanza:** Si `genera_alerta = false` (o regla en estado `Pendiente de calibración`), la plataforma no emite alarma sonora ni etiqueta de "Alerta", informando: *"Regla no oficial / En calibración institucional"*.

---

## 7. HORIZONTE TEMPORAL Y NO-INVENCIÓN DE FECHAS

- **Horizonte Visible:**  
  La cabecera incluye el indicador de horizonte operativo:  
  `Horizonte de vigilancia: Próximos 7 días (01/10/2026 – 07/10/2026)`
- **Origen de Fechas:**  
  Las fechas inicial y final se extraen directamente del array de pronóstico devuelto por `/api/v1/weather/forecast` para la serie de 7 días de Open-Meteo Comercial. No se hardcodean ni inventan fechas.
- **Sin Slider en Home:**  
  El Centro de Monitoreo representa la síntesis del horizonte de 7 días. El análisis temporal detallado hora a hora permanece en `/mapa`.

---

## 8. DRAWER DE INSPECCIÓN: `LocalityRiskDrawer`

Se desarrolló un componente modular y reutilizable (`src/components/LocalityRiskDrawer.tsx`) basado en `@radix-ui/react-dialog` (Sheet lateral):
- Se activa tanto al hacer clic en un marcador del **Mapa** como al seleccionar una fila de la **Lista de Atención**.
- **Contenido:**
  - Nombre, Departamento, Provincia y Distrito oficial.
  - Coordenadas oficiales y estado de altitud (`Pendiente de validación`).
  - Nivel de riesgo, score preliminar (`X.XX / 5.00`) y estado institucional.
  - Variables físicas detonantes reales ingeridas del backend (`Tmin: -3.7°C`, `Precipitación acumulada: XX mm`, `Viento`, etc.).
  - Recomendaciones agronómicas preliminares según calibración.
  - Enlaces de profundización con parámetro de consulta oficial:
    - `/pronostico?location_id=[id]`
    - `/mapa?location_id=[id]`
    - `/riesgos?location_id=[id]`

---

## 9. CONFIRMACIÓN DE NO-CÁLCULO EN FRONTEND

Se verificó el cumplimiento estricto del principio de arquitectura:
- El frontend **NO calcula scores**.
- El frontend **NO aplica umbrales**.
- El frontend **NO inventa fechas ni variables detonantes**.
- El frontend **NO modifica motores backend, reglas, Supabase ni archivos Excel**.
- Todos los datos provienen de los hooks reales `useLocations()`, `useAllLocationsRisks()` y `useWeatherForecast()`.

---

## 10. RESULTADOS DE PRUEBAS Y COMPILACIÓN

### 10.1. Pruebas Automatizadas (Node.js Test Runner)
Se ejecutaron todas las suites de prueba del proyecto:

```bash
npx tsx --test tests/*.test.ts
```
**Resultado:**  
- **Suites:** 9 suites  
- **Tests totales:** 81 tests  
- **Pass:** 81 tests (100%)  
- **Fail:** 0  
- **Duración:** ~10.6 segundos  

Incluyendo las nuevas pruebas específicas de la FASE:
- `6. Orden de Prioridad: Respeta estrictamente Muy alto > Alto > Moderado > Bajo > Muy bajo > Sin datos` (Pass)
- `7. Escalabilidad y Ordenamiento: Ordena listas grandes (11, 50, 100+) determinísticamente por nivel y score` (Pass)
- `8. Seguridad de Estado Sin Datos: Ausencia de datos jamás se convierte en riesgo Bajo` (Pass)
- `9. Diferenciación Estricta: Riesgo Alto no equivale a Alerta Oficial` (Pass)
- `10. Componente LocalityRiskDrawer: Reutilizable, modular y sin dependencias mock` (Pass)

### 10.2. Compilación de Producción (Nitro + Vite)
```bash
npm run build
```
**Resultado:**  
- Client build: `✓ built in 20.12s` (2300 módulos transformados)
- SSR build: `✓ built in 3.75s` (139 módulos transformados)
- Nitro server bundle: `✓ built in 2.84s`
- Zero errores de TypeScript o bundling.

---

## 11. ARCHIVOS MODIFICADOS Y CREADOS

1. `src/routes/index.tsx` *(Modificado)*: Rediseño completo del Centro de Monitoreo territorial, sustitución de tarjetas por tabla compacta escalable y cabecera de horizonte 7D.
2. `src/components/LocalityRiskDrawer.tsx` *(Creado)*: Drawer lateral unificado para inspección de localidades desde el mapa y la lista prioritaria.
3. `src/lib/risk-utils.ts` *(Modificado)*: Implementación de la función `getPrioridadOrden(nivel)` con rangos ordinales 1 a 6.
4. `src/lib/api/client.ts` *(Modificado)*: Normalizador bidireccional de respuestas API (`camelCase` ↔ `snake_case`).
5. `tests/frontend-api-integration.test.ts` *(Modificado)*: Incorporación de 5 tests específicos de ordenamiento, escalabilidad, seguridad de estados y drawer.
6. `FASE_HOME_MONITORING_UX_REPORT.md` *(Creado)*: Documentación y reporte técnico de la entrega.

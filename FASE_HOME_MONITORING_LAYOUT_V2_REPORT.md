# ANDES CLIMA — REPORTE DE ITERACIÓN UX/UI: COMPOSICIÓN Y JERARQUÍA DEL CENTRO DE MONITOREO (`/`)
**Fase:** HOME UX/UI V2 — Composición, Jerarquía y Detección Sin Scroll  
**Fecha:** 01 de Octubre de 2026  
**Documento:** `FASE_HOME_MONITORING_LAYOUT_V2_REPORT.md`  
**Estado:** ✅ IMPLEMENTADO, TESTEADO (81/81) Y EN PRODUCCIÓN

---

## 1. RESUMEN EJECUTIVO

En esta segunda iteración de diseño sobre el **Centro de Monitoreo (`/`)**, se resolvió la composición espacial para aprovechar la totalidad del ancho de pantalla en monitores de escritorio, situando el **Mapa Territorial Nacional** y el **Panel de Atención Prioritaria** en una disposición lado a lado (`65%` mapa / `35%` panel de atención).

El resultado permite que un usuario institucional, en un monitor de escritorio estándar de 1080p, responda de inmediato y **en el primer viewport (sin hacer scroll)**:
> **1. SITUACIÓN GENERAL (KPIs con desglose real)**  
> **2. MAPA TERRITORIAL PROTAGONISTA (Localidades identificadas con etiquetas cartográficas nítidas)**  
> **3. LOCALIDADES PRIORITARIAS (Panel lateral con filas compactas, nivel y condición física detonante)**  
> **4. DETALLE PROFUNDO (Drawer lateral unificado al hacer clic en mapa o lista)**

---

## 2. PROBLEMAS IDENTIFICADOS Y RESUELTOS

| Problema Previo | Causa Técnica | Solución Implementada |
| :--- | :--- | :--- |
| **Espacio vacío excesivo a la derecha** | `AppShell.tsx` restringía el ancho a `max-w-7xl` (1280px). | Se amplió a `max-w-[1720px] px-4 sm:px-6 lg:px-8`, permitiendo que el contenido se expanda de forma equilibrada en pantallas anchas. |
| **Obligación de hacer scroll** | El Mapa y la lista de Atención Prioritaria estaban apilados verticalmente. | **Composición lado a lado en desktop:** Grid responsivo de 12 columnas (`lg:col-span-7 xl:col-span-8` para Mapa y `lg:col-span-5 xl:col-span-4` para Atención). |
| **Puntos del mapa anónimos** | Los marcadores eran solo círculos de colores sin texto identificador. | Se incorporaron **etiquetas cartográficas inteligentes (`<text>`)** con offsets personalizados anti-colisión para las 11 localidades y `paintOrder: stroke fill` de alto contraste. |
| **Mapa pequeño y secundario** | Lienzo de altura reducida y escala insuficiente. | Se aumentó la escala de proyección a `1720` y la altura del contenedor a `h-[480px] xl:h-[530px]`, convirtiéndolo en el centro visual de la pantalla. |
| **KPIs de atención sin contexto** | Solo mostraba un número estático ("8") sin explicar la gravedad. | Se enriqueció dinámicamente: `8 En Atención Prioritaria` acompañado de `3 Muy alto · 5 Alto` calculado a partir del agrupamiento de datos reales del backend. |
| **Atención desalineada** | Alturas dispares entre componentes principales. | Contenedores con `items-stretch` y alturas sincronizadas para verse como una única unidad integrada: **Panorama Territorial**. |

---

## 3. NUEVA COMPOSICIÓN DEL PRIMER VIEWPORT

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ CENTRO DE MONITOREO                                                         │
│ Vigilancia territorial agroclimática · Detección rápida de riesgos          │
│ [Horizonte de vigilancia: Próximos 7 días (01/10/2026 – 07/10/2026)]        │
│                                                                             │
│ [11 Localidades]   [8 En Atención (3 Muy alto · 5 Alto)]  [0 Alertas] [Act] │
├──────────────────────────────────────┬──────────────────────────────────────┤
│ PANORAMA ESPACIAL (65% ANCHO)        │ ATENCIÓN PRIORITARIA (35% ANCHO)     │
│                                      │                                      │
│ • Escala 1720 centrada en Perú       │ • Indicador de riesgo + Nombre       │
│ • Localidades con nombre visible:    │ • Fenómeno + Variable detonante real │
│     Aucayacu 🔴   Panao 🔴           │ • Nivel oficial + Estado Preliminar  │
│     Tarma 🟠      Jauja 🟠           │ • Top 6 compacto                     │
│     Ayaviri 🟠    Azángaro 🟠        │ • [Ver todas las localidades (11) ↓] │
│ • Tooltip compacto en hover          │ • [Matriz de riesgos →]              │
│ • Click abre Drawer de Inspección    │ • Click en fila abre mismo Drawer    │
├──────────────────────────────────────┴──────────────────────────────────────┤
│ FENÓMENOS EN VIGILANCIA AGROCLIMÁTICA (Franja horizontal compacta)          │
│ ❄ Heladas: 7 locs   🌧 Lluvias: 4 locs   💨 Viento: 0 locs   💧 Déficit: En cal │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. DETALLE DE MEJORAS EN EL MAPA Y ETIQUETAS CARTOGRÁFICAS

### Identificación Territorial Inteligente
Para evitar que las localidades cercanas colisionen (particularmente en el altiplano de Puno y el valle del Mantaro en Junín), se implementó una matriz de posicionamiento cartográfico:

- **Ayaviri:** `dx: -10, dy: 3, textAnchor: 'end'` (a la izquierda del punto).
- **Azángaro:** `dx: +10, dy: 4, textAnchor: 'start'` (a la derecha del punto).
- **Asillo:** `dx: 0, dy: -11, textAnchor: 'middle'` (arriba del punto).
- **Jauja:** `dx: -10, dy: 3, textAnchor: 'end'` (a la izquierda del punto).
- **Tarma:** `dx: +9, dy: -5, textAnchor: 'start'` (arriba a la derecha).
- **Pampas:** `dx: -10, dy: 3, textAnchor: 'end'` (a la izquierda).
- **Los Morochucos:** `dx: +9, dy: 3, textAnchor: 'start'` (a la derecha).
- **Panao:** `dx: +9, dy: 3, textAnchor: 'start'` (a la derecha).
- **Aucayacu:** `dx: +9, dy: -4, textAnchor: 'start'` (a la derecha).
- **San Miguel:** `dx: -10, dy: 3, textAnchor: 'end'` (a la izquierda).
- **Jaén:** `dx: +9, dy: -4, textAnchor: 'start'` (a la derecha).

Todas las etiquetas cuentan con `stroke: var(--background)` de `2.75px` y `paintOrder: stroke fill`, garantizando legibilidad total sobre fondos claros y oscuros sin interferir con las fronteras departamentales.

---

## 5. PANEL DE ATENCIÓN PRIORITARIA (COMPACTO Y ESCALABLE)

1. **Jerarquía Visual de Cada Fila:**
   - **Indicador:** Círculo de color oficial según el nivel de severidad.
   - **Localidad y Región:** Nombre en negrita de fácil escaneo con departamento.
   - **Fenómeno:** Icono institucional funcional (❄ / 🌧).
   - **Variable detonante física real:** Muestra `Tmin: -3.7°C` o `Precip: XX mm` proveniente de `valores_utilizados` entregado por la API (sin inventar datos).
   - **Nivel de riesgo:** Texto claro con color institucional (`Muy alto`, `Alto`, `Moderado`).
   - **Gobernanza:** `Evaluación preliminar` (garantizando la distinción Riesgo ≠ Alerta Oficial).
2. **Escalabilidad Comprobada:**
   - Modo inicial: Top 6 priorizado.
   - Toggle interactivo: *"Ver todas las localidades (11) ↓"* / *"Mostrar Top 6 ↑"*.
   - Si la red crece a 50 o 100 localidades, el contenedor mantiene `overflow-y-auto` con scroll interno sin romper el viewport general.

---

## 6. VALIDACIÓN Y PRUEBAS AUTOMATIZADAS

### 6.1. Suite de Pruebas (Node.js Test Runner)
```bash
npx tsx --test tests/*.test.ts
```
**Resultado:**  
- **Suites:** 9 suites ejecutadas  
- **Tests totales:** 81 tests  
- **Aprobados:** 81 tests (100% pass)  
- **Fallos:** 0  
- **Tiempo de ejecución:** ~10.9 segundos  

### 6.2. Compilación de Producción (Nitro + Vite)
```bash
npm run build
```
**Resultado:**  
- Client build: `✓ built in 6.73s`
- SSR environment: `✓ built in 2.27s`
- Nitro output: `✓ Generated public .output/public`
- **Zero errores de tipado TypeScript y zero errores de bundling.**

---

## 7. CONFIRMACIÓN DE INTEGRIDAD DEL SISTEMA

- **Integridad del Backend:** No se modificaron motores (`ClimateRiskEngine`, `PhenologyEngine`, `AgroImpactEngine`), ni rutas `/api/v1`, ni `OpenMeteoClient`, ni Supabase Cloud.
- **Integridad de Datos Maestros:** No se modificaron ni renombraron los archivos Excel de la carpeta `/Data Maestra`.
- **Integridad de Reglas y Umbrales:** Los 225 umbrales y reglas territoriales permanecen 100% intactos.
- **Cero Mocks:** No se reintrodujo ningún archivo mock ni llamadas a `climate-data.ts` en las rutas operativas.
- **No-Cálculo en Frontend:** El frontend se limita estrictamente a mapear y ordenar DTOs recibidos del backend.

---

## 8. ARCHIVOS MODIFICADOS

1. `src/components/AppShell.tsx`: Ampliación del ancho de lienzo principal a `max-w-[1720px]` con padding horizontal responsivo.
2. `src/components/MapaRiesgo.tsx`: Incorporación de etiquetas cartográficas inteligentes (`showLabels`), desplazamientos anti-colisión, altura personalizable (`heightClass`) y ordenamiento determinístico de riesgos.
3. `src/routes/index.tsx`: Rediseño de la composición principal lado a lado (Mapa 65% / Atención 35%), compactación de KPIs y franja horizontal de fenómenos.
4. `FASE_HOME_MONITORING_LAYOUT_V2_REPORT.md`: Registro documental de la iteración.

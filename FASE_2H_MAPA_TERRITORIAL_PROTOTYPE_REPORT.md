# REPORTE OFICIAL — FASE 2H: PROTOTIPO DE MAPA TERRITORIAL DE ANDES CLIMA
## Plataforma de Inteligencia Agroclimática Territorial — Caja Los Andes
**Documento Técnico y de Gobernanza Cartográfica**  
**Fecha:** 19/10/2026  
**Estado:** PROTOTIPO VISUAL IMPLEMENTADO, VALIDADO Y COMPILADO (BUILD EXITOSO — 15/15 TESTS OK)

---

## 1. TECNOLOGÍA CARTOGRÁFICA ACTUAL

El mapa base de ANDES CLIMA está implementado sobre la arquitectura vectorial:
* **Librería de Proyección y Geometría:** `react-simple-maps` (v5.0.5) montada sobre primitivas matemáticas de proyección cartográfica `d3-geo` (`geoMercator`) y gestión interactiva con `ZoomableGroup`.
* **Fuentes Geográficas:**
  1. [`peru-departments.json`](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia%20CLIMA/src/data/peru-departments.json): GeoJSON normalizado con los 25 departamentos del Perú (`FeatureCollection`).
  2. [`peru-outline.json`](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia%20CLIMA/src/data/peru-outline.json): Silueta exterior perimétrica continua del territorio nacional (`strokeWidth={1.75}`).
* **Renderizado:** SVG vectorial nativo sin dependencias de servicios externos ni servidores de teselas (tiles).

---

## 2. TECNOLOGÍA EVALUADA

Se llevó a cabo una auditoría técnica comparativa frente a alternativas de la industria:

| Solución Evaluada | Ventajas Técnicas | Desventajas / Restricciones en ANDES CLIMA | Veredicto |
| :--- | :--- | :--- | :---: |
| **SVG + D3-Geo (`react-simple-maps`)** (Actual) | Cero costo operativo, sin claves API, carga inmediata (<50ms), renderizado vectorial nítido en React 19, compatibilidad total con filtros SVG (hillshade, sombras perimetrales, gradientes radiales) y CSS Keyframes. | Requiere calibrar proyecciones manualmente para regiones muy extensas; no maneja mapas de satélite rasterizados nativos. | **MANTENER Y POTENCIAR** |
| **Leaflet / React-Leaflet** | Buen soporte de plugins GIS y marcadores DOM interactivos. | Añade ~140 kB de dependencias; renderizado híbrido canvas/DOM; requiere servidor de tiles cartográficos; relieve sombreado requiere capas rasterizadas pesadas. | **DESCARTADO** |
| **MapLibre GL JS** | Excelente renderizado WebGL 3D, mapas continuos vectoriales y rotación de cámara. | Exige WebGL activo (mayor consumo de GPU en agencias rurales); peso elevado del bundle (~700 kB); requiere tilesets alojados (servicios pagos como MapTiler/Mapbox o infraestructura de vector tiles propia); viola la directriz de cero servicios pagos y cero API keys nuevas. | **DESCARTADO** |

---

## 3. DECISIÓN DE MANTENER / REEMPLAZAR

**Decisión:** **MANTENER Y EXTENDER LA ARQUITECTURA SVG NATIVA.**  
*Razón técnica:* Permite alcanzar con exactitud milimétrica la jerarquía institucional requerida (relieve andino 2.5D, sombras cartográficas suaves, coropletas departamentales sustentadas e influencia espacial continua con `<radialGradient>`), garantizando **cero costos de infraestructura**, **cero exposición de credenciales cartográficas**, **cero fricción en el navegador** y compatibilidad 100% fluida con TanStack Start y Tailwind CSS v4.

---

## 4. CAMBIOS VISUALES INTRODUCIDOS

1. **Evolución del Lienzo (De "Puntos Aislados" a "Comportamiento Espacial"):**
   * Antes: Un mapa plano neutro donde únicamente se visualizaban marcadores puntuales sin contexto territorial circundante.
   * Ahora: El territorio peruano expresa visualmente la intensidad del riesgo agroclimático, permitiendo al usuario identificar de un solo vistazo las macrozonas prioritarias.
2. **Distribución y Escala Cartográfica Mejorada:**
   * El Perú ahora ocupa entre el **70% y 75%** del ancho útil del mapa (`mapScale={2280}`, `center={[-75.2, -9.3]}`), reduciendo drásticamente los espacios muertos laterales sin recortar ninguna frontera.
3. **Control Dual de Representación Territorial:**
   * Switch interactivo en cabecera:
     - `Departamentos`: Coropleta institucional sustentada.
     - `Influencia Espacial`: Prototipo exploratorio continuo.
4. **Selectores de Perspectiva y Fenómeno en la Cabecera:**
   * Selector `Zona: [ Todo el territorio (Nacional) ]` (preparado arquitectónicamente para roles).
   * Selector `Fenómeno: [ Todos (Dominante) | Lluvias | Heladas | Viento | Déficit hídrico (En calibración) ]`.

---

## 5. TIPO DE REPRESENTACIÓN TERRITORIAL UTILIZADA (GOBERNANZA: NO INVENTAR DATOS)

Siguiendo de forma rigurosa el mandato metodológico de **no inventar mediciones meteorológicas**, se implementaron dos modalidades complementarias:

### Modalidad 1: Coropleta Departamental Sustentada (Por Defecto)
* Solo se colorean las geometrías departamentales donde Caja Los Andes cuenta con **estaciones piloto activas y sustentadas**:
  - **Puno** (Ayaviri, Asillo, Azángaro)
  - **Junín** (Jauja, Tarma)
  - **Huancavelica** (Pampas)
  - **Huánuco** (Aucayacu, Panao)
  - **Ayacucho** (Los Morochucos)
  - **Cajamarca** (Jaén, San Miguel)
* El color del departamento refleja la **severidad máxima evaluada** entre sus localidades para el fenómeno seleccionado.
* Los 19 departamentos restantes sin localidades piloto (ej. Loreto, Ucayali, Lima, Ica, Arequipa) **se mantienen en tono fisiográfico neutro** con el rótulo oficial en leyenda: `⚪ Sin monitoreo en piloto`.

### Modalidad 2: Capa de Influencia Espacial Radial (Prototipo Exploratorio)
* Al activar `Influencia Espacial`, el sistema proyecta gradientes radiales SVG (`<radialGradient>`) que irradian sutilmente desde las coordenadas físicas de las localidades piloto sobre el relieve andino.
* Se incluye una advertencia técnica institucional en pantalla:
  > *ℹ Prototipo visual exploratorio: Simulación de gradiente espacial (no medición meteorológica oficial).*

---

## 6. CÓMO SE REPRESENTAN LOS NIVELES DE RIESGO

Se respeta de manera irrestricta la semántica de la escala de 5 niveles de ANDES CLIMA:

| Nivel de Riesgo | Relleno Territorial (Departamentos) | Borde Departamental | Marcador Puntual | Halo / Efecto Visual |
| :--- | :--- | :--- | :--- | :--- |
| 🔴 **Muy alto** | `fill-red-500/25` (`#fee2e2`) | `stroke-red-500/75` (0.95px) | Rojo institucional (`#ef4444`) | Halo con pulso suave de vigilancia (`animate-surveillance-pulse`) |
| 🟠 **Alto** | `fill-orange-500/25` (`#ffedd5`) | `stroke-orange-500/75` (0.95px) | Naranja (`#f97316`) | Halo discreto estático (r=11, opacidad 25%) |
| 🟡 **Moderado** | `fill-amber-500/25` (`#fef3c7`) | `stroke-amber-500/75` (0.95px) | Amarillo cálido (`#eab308`) | Marcador estático sin halo |
| 🟢 **Bajo** | `fill-emerald-500/20` (`#dcfce7`) | `stroke-emerald-500/75` (0.95px) | Verde institucional (`#22c55e`) | Marcador discreto estático |
| 🟢 **Muy bajo** | `fill-sky-500/20` (`#e0f2fe`) | `stroke-sky-500/65` (0.95px) | Verde agua / celeste (`#10b981`) | Marcador discreto estático |
| ⚪ **Sin monitoreo** | Fondo fisiográfico neutro (`slate-100`) | `stroke-slate-300` (0.65px) | Gris neutro (`#94a3b8`) | Sin animación ni halo |

---

## 7. IMPLEMENTACIÓN DEL PULSO DE VIGILANCIA

* **Aplicación Exclusiva:** Únicamente activo en localidades con riesgo **Muy alto**.
* **Semántica Oficial:** El pulso significa estrictamente **Prioridad de vigilancia**. **NO** significa alerta oficial emitida (la emisión de alerta oficial depende de la gobernanza de calibración del backend).
* **Cinemática:** Ciclo lento de 2.8 segundos (`surveillancePulse`) con expansión de radio y desvanecimiento progresivo de opacidad (60% $\to$ 12% $\to$ 60%). Cero parpadeos bruscos ni efectos agresivos.
* **Accesibilidad Universal:** Cumplimiento de `prefers-reduced-motion: reduce`: si el usuario tiene habilitada la reducción de movimiento en su sistema operativo, la animación se desactiva instantáneamente y se presenta un halo concéntrico estático.

---

## 8. INTERACCIÓN MAPA ↔ ATENCIÓN PRIORITARIA

Se implementó sincronización bidireccional completa y coordinada entre ambas columnas:
1. **Atención Prioritaria $\to$ Mapa:**
   * Al pasar el cursor sobre una tarjeta del panel derecho, el marcador correspondiente en el mapa se resalta.
   * Al hacer clic sobre una tarjeta, el mapa se centra suavemente en las coordenadas de la localidad (`setPosition({ coordinates: [lon, lat], zoom: 1.5 })`) y se activa el anillo azul institucional (`stroke-brand-blue`).
2. **Mapa $\to$ Atención Prioritaria:**
   * Al pasar el cursor sobre un marcador, la tarjeta correspondiente en Atención Prioritaria refleja el estado hovered.
   * Al hacer clic en un marcador, se abre la ficha técnica agroclimática (drawer) y se enfoca la tarjeta correspondiente.
3. **Sincronización del Filtro de Fenómeno:**
   * Modificar el fenómeno en el selector superior del mapa actualiza de manera simultánea el mapa territorial y el listado de Atención Prioritaria.

---

## 9. VERIFICACIÓN DE COORDENADAS

Las 11 localidades piloto conservan de forma inalterada sus coordenadas físicas exactas:

| Localidad | Departamento | Latitud Oficial | Longitud Oficial | Coordenadas Intactas |
| :--- | :--- | :---: | :---: | :---: |
| **Ayaviri** | Puno | `-14.88194` | `-70.59000` | ✅ Sí |
| **Azángaro** | Puno | `-14.90972` | `-70.19722` | ✅ Sí |
| **Asillo** | Puno | `-14.79333` | `-70.35472` | ✅ Sí |
| **Los Morochucos** | Ayacucho | `-13.56083` | `-74.19556` | ✅ Sí |
| **Pampas** | Huancavelica | `-12.39861` | `-74.86972` | ✅ Sí |
| **Jauja** | Junín | `-11.77500` | `-75.49694` | ✅ Sí |
| **Tarma** | Junín | `-11.41889` | `-75.68972` | ✅ Sí |
| **Panao** | Huánuco | `-9.89889` | `-75.99167` | ✅ Sí |
| **Aucayacu** | Huánuco | `-8.93139` | `-76.11583` | ✅ Sí |
| **Jaén** | Cajamarca | `-5.70806` | `-78.80778` | ✅ Sí |
| **San Miguel** | Cajamarca | `-7.00000` | `-78.85000` | ✅ Sí |

---

## 10. VERIFICACIÓN DE QUE EL MOTOR DE RIESGO NO FUE ALTERADO

* **Cero Recálculo:** Ni [MapaRiesgo.tsx](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia%20CLIMA/src/components/MapaRiesgo.tsx) ni [src/routes/index.tsx](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia%20CLIMA/src/routes/index.tsx) alteran scores, fórmulas, umbrales ni ponderaciones de las matrices maestras.
* **Consumo Estricto de DTOs:** Toda la información presentada proviene directamente del backend determinístico (`allRisks[locId]` proveído por `/api/v1/risks` y `ClimateRiskEngine`).
* **Backend y Base de Datos:** Cero modificaciones en motores, tablas de Supabase o reglas maestras de Excel.

---

## 11. PRUEBAS AUTOMATIZADAS (15/15 TESTS APROBADOS)

Se ejecutó la suite combinada de pruebas unitarias y de integración (`fase-2g-mapa-visual.test.ts` y `fase-2h-mapa-territorial.test.ts`):

```
▶ FASE 2G: Evolución Visual del Mapa Territorial
  ✔ 1. Coordenadas oficiales: Las 11 localidades mantienen intactas sus coordenadas geográficas
  ✔ 2. Gobernanza de Riesgo: El mapa no calcula scores, umbrales ni modifica niveles del backend
  ✔ 3. Escala Oficial de Colores: Colores corresponden exactamente a los niveles del sistema
  ✔ 4. Gobernanza del Pulso: Prioridad de vigilancia ≠ Alerta oficial emitida y respeto a prefers-reduced-motion
  ✔ 5. Proximidad de Etiquetas: Todas las 11 localidades cuentan con cuadrante y configuración de etiquetas
  ✔ 6. Relieve y Geometría: GeoJSON contiene los 25 departamentos y clasifica la Cordillera Andina
  ✔ 7. Jerarquía Cartográfica: Silueta exterior continua de ~1.75px, sombra perimetral y contraste de regiones
✔ FASE 2G: Evolución Visual del Mapa Territorial (9.88ms)

▶ FASE 2H: Prototipo de Mapa Territorial de ANDES CLIMA
  ✔ 1. Coordenadas oficiales: Las 11 localidades piloto mantienen intactas sus coordenadas geográficas
  ✔ 2. Gobernanza de Cálculo: El mapa no calcula scores, umbrales ni fórmulas en frontend
  ✔ 3. Nomenclatura Oficial: La capa se denomina "Riesgo Meteorológico Territorial" y no "Impacto Agroclimático"
  ✔ 4. No-Invención de Datos: Solo departamentos con estaciones piloto tienen color de riesgo; los otros 19 son neutros
  ✔ 5. Control del Fenómeno: El mapa y la vista soportan selección de fenómenos con calibración explícita
  ✔ 6. Contexto según Rol: Arquitectura visual con selector de zona "Todo el territorio" preparada
  ✔ 7. Semántica del Pulso: El pulso visual representa prioridad de vigilancia y respeta prefers-reduced-motion
  ✔ 8. Capas Territoriales: Soporta modo Departamentos sustentados e Influencia Espacial exploratoria
✔ FASE 2H: Prototipo de Mapa Territorial de ANDES CLIMA (5.29ms)

Total: 15 aprobadas, 0 fallidas, 0 canceladas.
```

---

## 12. COMPILACIÓN DE PRODUCCIÓN (BUILD EXITOSO)

Se ejecutó `npm run build` con TanStack Start, Nitro y Vite:
* **Estado:** `✓ built in 1.83s`
* **Errores de Tipos TypeScript:** `0 errores`
* **Empaquetado SSR y Cliente:** Concluido exitosamente sin advertencias críticas.

---

## 13. LIMITACIONES DEL PROTOTIPO VISUAL

1. **Escala de Agregación Departamental:** En la modalidad de coropleta, al pintar el polígono departamental completo en base a 1 o 3 localidades, departamentos muy extensos como Cajamarca o Puno asumen un tinte general derivado de sus estaciones piloto. Esto es idóneo para un prototipo macroterritorial, pero no debe confundirse con una medición microclimática a nivel de parcela.
2. **Influencia Radial Teórica:** La capa de influencia espacial continua utiliza distancias radiales cartográficas fijas (proximidad espacial euclidiana), sin modelar microcuencas orográficas ni barreras de altitud complejas. Por ello, se mantiene rotulada estrictamente como representación exploratoria.

---

## 14. RECOMENDACIÓN PARA LA SIGUIENTE ITERACIÓN

1. **Incorporar Geometrías Provinciales:** En la siguiente fase cartográfica, vincular las localidades piloto a geometrías a nivel de **provincia o distrito** (ej. provincia de Melgar para Ayaviri, provincia de Tarma para Tarma), lo que permitirá una delimitación espacial mucho más quirúrgica sin pintar todo el departamento.
2. **Habilitar Filtros por Agencia en Fase 3:** Una vez integrado el padrón maestro de clientes y agencias de Caja Los Andes, vincular el selector de zona (`Todo el territorio` $\to$ `Mi agencia` $\to$ `Mi zona`) para realizar zoom automático sobre la jurisdicción crediticia de cada usuario.

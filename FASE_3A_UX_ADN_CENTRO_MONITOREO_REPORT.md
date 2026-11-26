# FASE 3A — REDISEÑO UX DEL CENTRO DE MONITOREO DESDE LA PERSPECTIVA DEL ASESOR DE NEGOCIOS (ADN)

**Proyecto:** ANDES CLIMA — Centro de Monitoreo e Inteligencia Agroclimática Territorial  
**Institución:** Caja Los Andes  
**Alcance estricto:** Pantalla principal `/` (`Centro de Monitoreo`).  
**Fecha:** 2026-10-20  
**Estado:** Implementado, validado con 22 pruebas unitarias y empaquetado de producción exitoso.

---

## 1. Problemas UX Encontrados

Previo a esta fase, el Centro de Monitoreo operaba conceptualmente como una consola corporativa/meteorológica:
* **Sobrecarga de variables cuantitativas en primer nivel:** Las tarjetas presentaban inicialmente métricas crudas (`58.3 mm`, `23 horas`, `100%`, `Score 5.00`), obligando al usuario a realizar interpretaciones matemáticas en lugar de comprender la situación operativa de inmediato.
* **Nivel de riesgo descontextualizado:** Se visualizaban badges como `🔴 Muy alto` o `🟠 Alto` aislados, sin comunicar de inmediato *Muy alto en qué* (¿Lluvias? ¿Heladas? ¿Viento?).
* **Ausencia de identidad visual por fenómeno:** La única diferencia entre riesgos radicaba en el color del semáforo (rojo/verde), sin identidad gráfica ni escénica que permitiera distinguir lluvia de helada antes de leer el texto.
* **Falta de perspectiva para el usuario de campo:** El Asesor de Negocios (ADN) necesitaba navegar una lista nacional de 11 localidades sin una segmentación ágil de su cartera territorial de influencia.

---

## 2. Necesidades del Asesor de Negocios (ADN)

El ADN no es meteorólogo ni requiere auditar las fórmulas internas del score en su recorrido diario. Sus preguntas críticas (que deben resolverse en **2 a 3 segundos**) son:
1. **¿Dónde?** (Localidad y departamento específico).
2. **¿Qué fenómeno está ocurriendo?** (Lluvias, Heladas, Viento).
3. **¿Qué tan relevante es?** (Severidad: Muy alto, Alto, Moderado, Bajo, Muy bajo).
4. **¿Qué significa?** (Interpretación humana en lenguaje operativo claro).
5. **¿Cuándo prestar atención?** (Día de mayor precipitación o noche de condición crítica).
6. **¿Qué datos lo sustentan?** (Accesible en un segundo nivel bajo demanda).

---

## 3. Nueva Jerarquía de Información

Se implementó el principio fundamental de UX:  
**Primero interpretación → después datos técnicos.**

```
┌─────────────────────────────────────────────────────────────┐
│ 🔴 Los Morochucos · Ayacucho           MUY ALTO · LLUVIAS   │
│                                                             │
│ 🌧 LLUVIAS                                 [RECURSO VISUAL  │
│                                            ESCÉNICO ANDINO: │
│ Se esperan lluvias muy intensas            GOTAS Y BRUMA    │
│ en la zona.                                EN MOVIMIENTO]   │
│                                                             │
│ 📅 24 oct. · Mayor atención                                 │
│ 🌱 Impacto agroclimático: En calibración por cultivo        │
│ ─────────────────────────────────────────────────────────── │
│ ⯆ Ver datos meteorológicos                                  │
│   Precip. acumulada: 58.3 mm · Mayor diaria: 24.1 mm        │
│   Horas de lluvia: 23 h · Prob: 100% · Score: 5.00          │
│   Evaluación: Oficial (Open-Meteo 7D)                       │
│   [Abrir ficha técnica completa →]                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Sistema de Interpretación Determinística

Las paráfrasis son estrictamente determinísticas y controladas (cero generación estocástica con LLM ni invención de daños):

### A. Lluvias (Sustentadas en precipitación acumulada, horas y probabilidad)
* **Muy alto:** *"Se esperan lluvias muy intensas en la zona."*
* **Alto:** *"Se esperan lluvias intensas en la zona."*
* **Moderado:** *"Se esperan lluvias que requieren vigilancia."*
* **Bajo:** *"Se esperan lluvias de baja intensidad."*
* **Muy bajo:** *"No se prevén condiciones relevantes de lluvia."*

### B. Heladas (Sustentadas en temperatura mínima, nubosidad y viento)
* **Muy alto:** *"Se esperan temperaturas extremadamente bajas y condiciones favorables para helada."*
* **Alto:** *"Se esperan temperaturas muy bajas y condiciones favorables para helada."*
* **Moderado:** *"Se esperan temperaturas bajas que requieren vigilancia."*
* **Bajo:** *"Se esperan temperaturas bajas, sin condiciones relevantes de helada."*
* **Muy bajo:** *"No se prevén condiciones relevantes de helada."*

### C. Viento (Sustentado en ráfagas y velocidad media)
* **Muy alto:** *"Se esperan vientos muy fuertes en la zona."*
* **Alto:** *"Se esperan vientos fuertes en la zona."*
* **Moderado:** *"Se esperan vientos que requieren vigilancia."*
* **Bajo:** *"Se esperan vientos de baja intensidad."*
* **Muy bajo:** *"No se prevén condiciones relevantes de viento."*

---

## 5. Sistema de Iconografía Oficial

Reutilización de la biblioteca institucional `lucide-react`:
* **Lluvias:** `<CloudRain className="size-4 text-sky-500" />`
* **Heladas:** `<Snowflake className="size-4 text-blue-500" />`
* **Viento:** `<Wind className="size-4 text-teal-500" />`
* **Déficit hídrico (en calibración):** `<Droplets className="size-4 text-amber-500" />`
* **Perspectiva ADN:** `<UserCheck className="size-3.5 text-brand-blue" />`

---

## 6. Sistema de Imágenes y Escenas Atmosféricas

Se desarrolló el componente reutilizable `src/components/AtmosferaVisualCard.tsx`:
* **Ocupación visual:** 35% a 42% del ancho útil de la tarjeta.
* **Gobernanza de Realismo:** Las imágenes representan visualmente la dinámica del fenómeno, no fotografías futuras ni predicciones mágicas. No contienen texto, logotipos, caras reconocibles ni números de pronóstico inventados.
* **Arquitectura Vectorial Pura:** Implementadas con capas SVG compuestas y gradientes atmosféricos de alto contraste, garantizando nitidez infinita en cualquier densidad de píxeles (Retina / 4K) y peso de descarga cero.

---

## 7. Asociación: Fenómeno + Nivel → Recurso Visual

La relación es bidimensional `(Fenómeno × Nivel)`:
* **Lluvias:**
  - *Muy alto:* Cielo andino negro tormentoso (`#020617` a `#1e1b4b`), nubes bajas de tormenta, 11 gotas densas y veloces (`.anim-rain-fast`), etiqueta `Lluvia muy intensa`.
  - *Alto:* Cielo plomizo cubierto (`#0f172a` a `#1e293b`), precipitación moderada (`.anim-rain-medium`), etiqueta `Lluvia intensa`.
  - *Moderado:* Cielo nublado gris azulado, lluvia dispersa (`.anim-rain-slow`), etiqueta `Lluvia moderada`.
  - *Bajo:* Cordillera con claros y llovizna muy fina, etiqueta `Lluvia baja`.
  - *Muy bajo:* Cielo andino despejado y luminoso con silueta montañosa estática, etiqueta `Cielo tranquilo`.
* **Heladas:**
  - *Muy alto:* Madrugada gélida (`#082f49` a `#020617`), picos escarchados, bruma congelada (`.anim-mist-drift`) y 5 destellos de cristales de hielo (`.anim-frost-shimmer`), etiqueta `Escarcha extrema`.
  - *Alto:* Amanecer frío con escarcha en laderas andinas, etiqueta `Helada fuerte`.
  - *Moderado:* Mañana fría con bruma matinal ligera, etiqueta `Mañana fría`.
  - *Bajo / Muy bajo:* Puna estable y serena bajo sol de altura, etiqueta `Clima estable`.
* **Viento:**
  - *Muy alto / Alto:* Valle andino con ráfagas veloces (`.anim-wind-fast`), etiqueta `Viento muy fuerte`.
  - *Moderado / Bajo:* Valle tranquilo con brisa ligera, etiqueta `Brisa ligera`.

---

## 8. Microanimaciones

Definidas en [src/styles.css](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia%20CLIMA/src/styles.css):
* `@keyframes atmosphericRain`: Trayectoria diagonal con aceleración natural y fundido terminal.
* `@keyframes atmosphericFrostShimmer`: Pulsación y destello sutil de partículas de hielo.
* `@keyframes atmosphericMistDrift`: Desplazamiento horizontal ondulante de bruma rasante.
* `@keyframes atmosphericWindDrift`: Desplazamiento dinámico de líneas de viento en valle.
* **Regulación por Severidad:** Las clases `.anim-rain-fast` (0.52s), `.anim-rain-medium` (0.82s) y `.anim-rain-slow` (1.35s) modulan la velocidad de la lluvia en función del nivel.

---

## 9. Accesibilidad y Respeto a `prefers-reduced-motion`

En cumplimiento estricto de las directrices WCAG 2.1:
```css
@media (prefers-reduced-motion: reduce) {
  .animate-surveillance-pulse,
  .anim-rain-fast,
  .anim-rain-medium,
  .anim-rain-slow,
  .anim-frost-shimmer,
  .anim-mist-drift,
  .anim-wind-fast,
  .anim-wind-medium,
  .anim-wind-slow {
    animation: none !important;
    opacity: 0.45 !important;
    transform: none !important;
  }
}
```
Si el usuario tiene activada la reducción de movimiento en su sistema operativo, todas las animaciones se detienen automáticamente y se presenta la escena estática con iconografía fija.

---

## 10. Rendimiento y Optimización

* **Cero consumo de video/GIF:** Se evitaron loops de video MP4 y archivos GIF pesados.
* **Peso adicional del bundle:** < 3 KB en total.
* **Tiempo de compilación de producción (`npm run build`):** **1.81 segundos** con cero errores de rolldown/vite.

---

## 11. Panel de Atención Prioritaria

Evolución del componente en [src/routes/index.tsx](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia%20CLIMA/src/routes/index.tsx):
* **Encabezado unificado:** Dot de severidad con pulso operativo + Localidad + Departamento + Badge `[Nivel · Fenómeno]`.
* **Cuerpo:** Paráfrasis clara a la izquierda + Recurso visual a la derecha.
* **Fecha contextualizada:** Diferenciación entre `Mayor atención: DD mes.` (Lluvias) y `Condición crítica: DD mes.` (Heladas).
* **Desplegable de datos técnicos:** Botón `Ver datos meteorológicos ↓` que expande la ficha técnica sin salir de la vista.

---

## 12. Integración Bidireccional: Mapa ↔ Atención Prioritaria

* **Hover en Tarjeta:** Invoca `setHoveredLocId(loc.id)`, activando en el mapa territorial el anillo azul de selección y elevando el tamaño del marcador en tiempo real.
* **Click en Tarjeta:** Centra la estación y prepara la inspección técnica.
* **Hover en Marcador del Mapa:** La tarjeta correspondiente en la columna derecha se ilumina con borde y anillo azul institucional, ejecutando un desplazamiento suave automático (`scrollIntoView({ behavior: 'smooth', block: 'nearest' })`).

---

## 13. Concepto Arquitectónico "Mi Zona"

Para responder a la necesidad de campo del ADN sin inventar esquemas de base de datos falsos:
* Selector de perspectiva en el encabezado del mapa:
  - `Todo el territorio (Nacional)`
  - `Mi zona (ADN)`
  - `Mi agencia (Fase 3)`
* Al activar **Mi zona (ADN)**, se despliega un filtro directo por subzonas operativas de Caja Los Andes:
  1. **Zona Centro:** Mantaro & Pampas (`Jauja`, `Tarma`, `Pampas`, `Los Morochucos`).
  2. **Zona Norte:** Cajamarca & Huallaga (`Jaén`, `San Miguel`, `Aucayacu`, `Panao`).
  3. **Zona Sur:** Altiplano Puno (`Ayaviri`, `Asillo`, `Azángaro`).
  4. **Todas las zonas piloto** (11 localidades).

---

## 14. Lo que se Dejó Fuera Deliberadamente (Gobernanza)

1. **Impacto agrícola definitivo:** No se inventó afectación de cultivos ni daño de cartera. Se dejó una insignia informativa `🌱 Impacto agroclimático: En calibración por cultivo (Fase 4)` para la futura capa fenológica.
2. **Rediseño del mapa:** Se conservó la base visual cartográfica de SENAMHI / PISCO aprobada provisionalmente.
3. **Generación con IA generativa (LLMs) en tiempo de ejecución:** Toda interpretación es determinística y precalibrada.
4. **Relaciones ficticias en BD:** No se modificaron tablas de usuarios ni asignaciones de cartera en Supabase.

---

## 15. Suite de Pruebas Automatizadas

Se crearon y ejecutaron las pruebas unitarias y de gobernanza:
* [tests/fase-2g-mapa-visual.test.ts](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia%20CLIMA/tests/fase-2g-mapa-visual.test.ts): 7/7 aprobadas.
* [tests/fase-2h-mapa-territorial.test.ts](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia%20CLIMA/tests/fase-2h-mapa-territorial.test.ts): 8/8 aprobadas.
* [tests/fase-3a-ux-adn.test.ts](file:///c:/Users/Proyecto%20IA/MVP-Inteligencia%20CLIMA/tests/fase-3a-ux-adn.test.ts): 7/7 aprobadas.
* **Resultado Global:** **22/22 pruebas aprobadas (100% éxito)**.

---

## 16. Verificación de Compilación (Build)

Ejecución de `npm run build`:
* **Resultado:** Exitoso en 1.81s.
* **Rutas generadas:** `/`, `/pronostico`, `/mapa`, `/riesgos`, `/consulta`, `/boletines`, `/administracion`.
* **Zero errores de tipado TypeScript ni dependencias faltantes.**

---

## 17. Recomendaciones Siguientes

1. **Fase 3B (UI Polish & Dark/Light Mode Contrast):** Refinar la paleta de contrastes en fondos claros y oscuros según la directriz institucional sin alterar la semántica de riesgo.
2. **Fase 4 (Capa de Impacto Agroclimático):** Conectar el cruce entre la fenología de los cultivos predominantes (papa, maíz, quinua, café) con el riesgo meteorológico para generar recomendaciones agronómicas contextuales para el ADN.

import { useState, useRef, useEffect, useMemo } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  Line,
  ZoomableGroup,
} from "react-simple-maps";
import { geoMercator, geoPath } from "d3-geo";
import peruGeo from "@/data/peru-departments.json";
import peruOutline from "@/data/peru-outline.json";
import { useLocations, useAllLocationsRisks, useDroughtData } from "@/hooks/use-api";
import type { LocationDTO, ClimateRiskDTO } from "@/lib/api/types";
import {
  mapEstadoEvaluacionInstitucional,
  getPrioridadOrden,
  getParafrasisOperativa,
  formatContextoTemporalOperativo,
} from "@/lib/risk-utils";
import {
  getMonitoringEvaluation,
  getDroughtLocationDTOs,
  type MonitoringPhenomenon,
} from "@/lib/monitoring-utils";
import {
  aggregateDepartmentRisk,
  clusterMapLocations,
  computeVisibleLabels,
  normalizeDeptName,
  type DepartmentAggregation,
  type MapMarkerItem,
} from "@/lib/map-clustering";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Mountain,
  MapPin,
  Calendar,
  CloudRain,
  Thermometer,
  Wind,
  Layers,
  Globe,
  Info,
  Crosshair,
  Maximize2,
} from "lucide-react";

const colorFill: Record<string, string> = {
  "Muy alto": "fill-risk-very-high",
  Alto: "fill-risk-high",
  Moderado: "fill-risk-moderate",
  Medio: "fill-risk-moderate",
  Bajo: "fill-risk-low",
  "Muy bajo": "fill-risk-very-low",
  "Sin datos": "fill-risk-neutral",
  "No calibrado": "fill-risk-neutral",
};

const dotBg: Record<string, string> = {
  "Muy alto": "bg-risk-very-high",
  Alto: "bg-risk-high",
  Moderado: "bg-risk-moderate",
  Medio: "bg-risk-moderate",
  Bajo: "bg-risk-low",
  "Muy bajo": "bg-risk-very-low",
  "Sin datos": "bg-muted-foreground/40",
  "No calibrado": "bg-muted-foreground/40",
};

/**
 * Clasificación Territorial de Departamentos para el Relieve Físico 2.5D
 * Cordillera de los Andes (Sierra), Cuenca Amazónica (Selva) y Costa del Pacífico.
 */
const ANDEAN_DEPARTMENTS = new Set([
  "PUNO", "CUSCO", "APURIMAC", "AYACUCHO", "HUANCAVELICA",
  "JUNIN", "PASCO", "HUANUCO", "ANCASH", "CAJAMARCA",
]);

const AMAZON_DEPARTMENTS = new Set([
  "LORETO", "AMAZONAS", "SAN MARTIN", "UCAYALI", "MADRE DE DIOS",
]);

/**
 * Paleta Fisiográfica Histórica de Referencia (FASE 2G)
 */
export const PALETA_FISIOGRAFICA_HISTORICA = {
  selvaPastel: "#bbf7d0",
  costaCrema: "#fef9ee",
  sierraPiedra: "#e2e8f0",
};

/**
 * Configuración Fisiográfica y de Terreno Realista de los 25 Departamentos del Perú
 * Emula la vista satelital/terrain auténtica de los Andes peruanos:
 * - Selva / Cuenca Amazónica: verdes intensos y textura de dosel forestal
 * - Sierra / Andes: tonos pétreos, ocres minerales, punas y relieve de montaña
 * - Costa: tonos desérticos, arenas cálidas y zócalo marino
 */
const REALISTIC_TERRAIN_CONFIG: Record<
  string,
  {
    fill: string;
    region: "costa" | "sierra" | "selva";
    relief: boolean;
  }
> = {
  // Selva / Cuenca Amazónica (Verdes vivos de vegetación tropical)
  LORETO: { fill: "#19441d", region: "selva", relief: false },
  UCAYALI: { fill: "#1c4820", region: "selva", relief: false },
  "MADRE DE DIOS": { fill: "#17401a", region: "selva", relief: false },
  "SAN MARTIN": { fill: "#224d25", region: "selva", relief: true },
  AMAZONAS: { fill: "#26522a", region: "selva", relief: true },

  // Sierra / Cordillera de los Andes (Piedra mineral, valles y alta puna)
  ANCASH: { fill: "#675e51", region: "sierra", relief: true },
  CAJAMARCA: { fill: "#666e53", region: "sierra", relief: true },
  HUANUCO: { fill: "#5f684c", region: "sierra", relief: true },
  PASCO: { fill: "#5d5548", region: "sierra", relief: true },
  JUNIN: { fill: "#5f644a", region: "sierra", relief: true },
  HUANCAVELICA: { fill: "#6d6455", region: "sierra", relief: true },
  AYACUCHO: { fill: "#6a6253", region: "sierra", relief: true },
  APURIMAC: { fill: "#686052", region: "sierra", relief: true },
  CUSCO: { fill: "#5e654b", region: "sierra", relief: true },
  PUNO: { fill: "#7b715f", region: "sierra", relief: true },
  AREQUIPA: { fill: "#a5957b", region: "sierra", relief: true },
  MOQUEGUA: { fill: "#b9a88e", region: "sierra", relief: true },
  TACNA: { fill: "#c1b095", region: "sierra", relief: true },

  // Costa (Desierto cálido, arenas aluviales y valles costeros)
  TUMBES: { fill: "#b2ab72", region: "costa", relief: false },
  PIURA: { fill: "#d4c5a1", region: "costa", relief: false },
  LAMBAYEQUE: { fill: "#d8c9a7", region: "costa", relief: false },
  "LA LIBERTAD": { fill: "#d2c39d", region: "costa", relief: true },
  LIMA: { fill: "#dbcba6", region: "costa", relief: true },
  CALLAO: { fill: "#dbcba6", region: "costa", relief: false },
  ICA: { fill: "#e0cfab", region: "costa", relief: false },
};

/**
 * Geometría Oficial del Lago Titicaca (Sector Peruano en Puno)
 * Coordenadas reales geográficas: Longitud ~ -70° a -69°, Latitud ~ -15.4° a -16.5°
 */
const TITICACA_POLYGON: [number, number][] = [
  [-70.02, -15.82],
  [-69.88, -15.65],
  [-69.65, -15.48],
  [-69.35, -15.55],
  [-69.05, -16.05],
  [-69.18, -16.38],
  [-69.45, -16.45],
  [-69.75, -16.30],
  [-69.95, -16.02],
];

/**
 * Espina Dorsal Andina: Trazado longitudinal de la Cordillera Occidental y Oriental
 * Permite proyectar el relieve orogénico 2.5D auténtico de los Andes peruanos
 */
const CORDILLERA_OCCIDENTAL_POINTS: [number, number][] = [
  [-79.0, -5.5],
  [-78.6, -6.8],
  [-77.8, -8.6],
  [-77.3, -9.6],
  [-76.4, -11.1],
  [-75.8, -12.4],
  [-74.4, -14.2],
  [-72.8, -15.5],
  [-71.2, -16.5],
  [-70.2, -17.8],
];

const CORDILLERA_ORIENTAL_POINTS: [number, number][] = [
  [-77.5, -6.2],
  [-76.5, -8.0],
  [-75.8, -9.8],
  [-75.2, -11.5],
  [-74.0, -13.0],
  [-72.2, -13.6],
  [-71.0, -14.2],
  [-69.8, -14.8],
  [-69.0, -15.5],
];

/**
 * Cumbres y Nevados Andinos Emblemáticos
 * Puntos de referencia orográfica real de alta montaña con glaciares visibles
 */
const NEVADOS_ANDINOS_DATA = [
  { nombre: "Huascarán (6,768 m)", coords: [-77.61, -9.12] as [number, number], radio: 6.5 },
  { nombre: "Yerupajá (6,635 m)", coords: [-76.90, -10.27] as [number, number], radio: 5.5 },
  { nombre: "Ausangate (6,384 m)", coords: [-71.23, -13.79] as [number, number], radio: 5.5 },
  { nombre: "Coropuna (6,425 m)", coords: [-72.65, -15.53] as [number, number], radio: 5.8 },
  { nombre: "Salcantay (6,271 m)", coords: [-72.54, -13.33] as [number, number], radio: 5.0 },
];

/**
 * Valles Interandinos Fértiles Principales
 * Fondos de valle aluviales agrícolas que contrastan con los flancos de montaña
 */
const VALLES_INTERANDINOS_DATA = [
  {
    nombre: "Valle del Mantaro",
    width: 5,
    pts: [
      [-75.69, -11.42], // Tarma
      [-75.50, -11.78], // Jauja
      [-75.21, -12.07], // Huancayo
      [-74.87, -12.40], // Pampas
    ] as [number, number][],
  },
  {
    nombre: "Callejón de Huaylas",
    width: 4.5,
    pts: [
      [-77.25, -8.70],
      [-77.50, -9.10],
      [-77.53, -9.53],
      [-77.40, -9.90],
    ] as [number, number][],
  },
  {
    nombre: "Valle Sagrado de los Incas",
    width: 4.5,
    pts: [
      [-72.25, -13.25],
      [-72.00, -13.35],
      [-71.85, -13.45],
    ] as [number, number][],
  },
];

/**
 * Red Fluvial Amazónica Real del Perú
 * Cuencas hidrográficas mayores del Marañón, Ucayali, Amazonas, Huallaga y Madre de Dios
 */
const RIOS_AMAZONICOS_DATA = [
  {
    nombre: "Amazonas",
    width: 2.2,
    pts: [
      [-73.5, -4.5],
      [-73.1, -4.1],
      [-72.0, -3.9],
      [-70.8, -4.0],
      [-70.0, -4.2],
    ] as [number, number][],
  },
  {
    nombre: "Marañón",
    width: 1.6,
    pts: [
      [-76.8, -9.8],
      [-76.8, -8.5],
      [-77.8, -7.0],
      [-78.5, -5.3],
      [-77.5, -4.7],
      [-75.5, -4.6],
      [-73.5, -4.5],
    ] as [number, number][],
  },
  {
    nombre: "Ucayali",
    width: 1.8,
    pts: [
      [-73.7, -10.8],
      [-74.2, -9.5],
      [-74.6, -8.3],
      [-74.7, -7.0],
      [-74.0, -5.5],
      [-73.5, -4.5],
    ] as [number, number][],
  },
  {
    nombre: "Huallaga",
    width: 1.4,
    pts: [
      [-76.2, -10.0],
      [-76.1, -9.3],
      [-76.0, -8.5],
      [-76.4, -6.6],
      [-75.8, -5.2],
    ] as [number, number][],
  },
  {
    nombre: "Madre de Dios",
    width: 1.5,
    pts: [
      [-71.2, -12.9],
      [-70.4, -12.7],
      [-69.2, -12.5],
      [-68.7, -12.4],
    ] as [number, number][],
  },
];

/**
 * Mapeo Oficial de Departamentos a Localidades Piloto Monitoreadas
 * Permite sustentar el pintado territorial ÚNICAMENTE en geometrías
 * con información física y matemática real en el sistema.
 */
const DEPARTMENTS_WITH_PILOT_LOCATIONS: Record<string, string[]> = {
  PUNO: ["asillo", "ayaviri", "azangaro"],
  JUNIN: ["jauja", "tarma"],
  HUANCAVELICA: ["pampas"],
  HUANUCO: ["aucayacu", "panao"],
  AYACUCHO: ["los_morochucos"],
  CAJAMARCA: ["jaen", "san_miguel"],
};

/**
 * Corredores Agroclimáticos Andinos Clave
 * Permiten vincular localidades adyacentes de la misma cuenca o valle interandino
 * en un comportamiento continuo de riesgo territorial estilo SENAMHI / PISCO.
 */
const CORREDORES_ANDINOS: Array<{ from: string; to: string; nombre: string }> = [
  // Cuenca Cajamarca Norte
  { from: "jaen", to: "san_miguel", nombre: "Corredor Andino Norte" },
  // Cuenca Huallaga
  { from: "aucayacu", to: "panao", nombre: "Cuenca del Huallaga" },
  // Espina Dorsal Andina (Interconexión Longitudinal Norte - Centro)
  { from: "san_miguel", to: "panao", nombre: "Eje Cordillera Norte-Centro" },
  { from: "panao", to: "tarma", nombre: "Eje Cordillera Central" },
  // Valle del Mantaro y Cuenca Río Pampas (Junín - Huancavelica - Ayacucho)
  { from: "tarma", to: "jauja", nombre: "Valle del Mantaro Norte" },
  { from: "jauja", to: "pampas", nombre: "Valle del Mantaro Sur" },
  { from: "pampas", to: "los_morochucos", nombre: "Cuenca Río Pampas - Cangallo" },
  // Altiplano Norte - Centro (Triángulo Ganadero Puno: Cuenca endorreica del Titicaca)
  { from: "ayaviri", to: "asillo", nombre: "Altiplano Puno Norte" },
  { from: "asillo", to: "azangaro", nombre: "Altiplano Puno Centro" },
  { from: "azangaro", to: "ayaviri", nombre: "Altiplano Puno Sur" },
];

/**
 * Centroides Toponímicos Departamentales
 * Solo departamentos periféricos que no colisionan ni interfieren con las 11 localidades piloto
 */
const DEPARTMENT_LABEL_CENTROIDS: Array<{ nombre: string; coords: [number, number] }> = [
  { nombre: "LORETO", coords: [-74.5, -3.5] },
  { nombre: "UCAYALI", coords: [-73.2, -9.5] },
  { nombre: "MADRE DE DIOS", coords: [-70.5, -12.0] },
  { nombre: "CUSCO", coords: [-71.6, -13.2] },
  { nombre: "AREQUIPA", coords: [-72.5, -16.0] },
  { nombre: "PIURA", coords: [-80.5, -5.2] },
];

/**
 * Fórmulas de Conversión Geodésica a Cuadrícula de Teselas (Slippy Map Tiles)
 * Permite proyectar imágenes satelitales ortorrectificadas a escala subpíxel
 */
function lon2tile(lon: number, zoom: number): number {
  return Math.floor(((lon + 180) / 360) * Math.pow(2, zoom));
}

function lat2tile(lat: number, zoom: number): number {
  const rad = (lat * Math.PI) / 180;
  return Math.floor(
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * Math.pow(2, zoom)
  );
}

function tile2lon(x: number, zoom: number): number {
  return (x / Math.pow(2, zoom)) * 360 - 180;
}

function tile2lat(y: number, zoom: number): number {
  const n = Math.PI - 2 * Math.PI * (y / Math.pow(2, zoom));
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

/**
 * Límites Cartográficos del Marco Cuadriculado SENAMHI / PISCO
 */
const CARTOGRAPHIC_BOUNDS = {
  minLon: -81.4,
  maxLon: -68.6,
  minLat: -18.5,
  maxLat: 0.2,
};

const MERIDIANS = [-80, -78, -76, -74, -72, -70];
const PARALLELS = [0, -2.5, -5, -7.5, -10, -12.5, -15, -17.5];

/**
 * Referencias Geográficas de Países Vecinos y Océano
 * Para dar contexto cartográfico auténtico estilo SENAMHI.
 */
const PAISES_VECINOS = [
  { nombre: "ECUADOR", coords: [-79.4, -1.8] as [number, number] },
  { nombre: "COLOMBIA", coords: [-72.8, 0.4] as [number, number] },
  { nombre: "BRASIL", coords: [-71.2, -7.5] as [number, number] },
  { nombre: "BOLIVIA", coords: [-68.0, -16.2] as [number, number] },
  { nombre: "CHILE", coords: [-69.8, -19.4] as [number, number] },
  { nombre: "OCÉANO PACÍFICO", coords: [-81.2, -12.5] as [number, number], italic: true },
];

/**
 * Estilos Climatológicos Oficiales SENAMHI / PISCO
 * Colores nítidos, saturados y distinguibles según nivel de anomalía/severidad:
 * - Muy alto: Rojo Carmín intenso SENAMHI (#dc2626)
 * - Alto: Naranja Climatológico SENAMHI (#ea580c)
 * - Moderado: Amarillo Cálido SENAMHI (#eab308)
 * - Bajo / Muy bajo: Verde Favorable (#22c55e / #10b981)
 * - Sin monitoreo: Blanco Puro / Neutro Cartográfico (#ffffff / #fafafa)
 */
const SENAMHI_DEPARTMENT_STYLES: Record<string, {
  fillSolid: string;
  fillSolidOpacity: number;
  fillTint: string;
  fillTintOpacity: number;
  stroke: string;
  strokeWidth: number;
  label: string;
  badge: string;
  tailwindFill: string;
}> = {
  "Muy alto": {
    fillSolid: "#dc2626",
    fillSolidOpacity: 0.82,
    fillTint: "#fed7aa",
    fillTintOpacity: 0.52,
    stroke: "#991b1b",
    strokeWidth: 1.25,
    label: "Riesgo Muy Alto",
    badge: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
    tailwindFill: "fill-red-500/60",
  },
  Alto: {
    fillSolid: "#ea580c",
    fillSolidOpacity: 0.80,
    fillTint: "#ffedd5",
    fillTintOpacity: 0.50,
    stroke: "#c2410c",
    strokeWidth: 1.15,
    label: "Riesgo Alto",
    badge: "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300",
    tailwindFill: "fill-orange-500/60",
  },
  Moderado: {
    fillSolid: "#eab308",
    fillSolidOpacity: 0.78,
    fillTint: "#fef08a",
    fillTintOpacity: 0.48,
    stroke: "#ca8a04",
    strokeWidth: 1.05,
    label: "Riesgo Moderado",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
    tailwindFill: "fill-amber-400/55",
  },
  Bajo: {
    fillSolid: "#22c55e",
    fillSolidOpacity: 0.70,
    fillTint: "#dcfce7",
    fillTintOpacity: 0.45,
    stroke: "#16a34a",
    strokeWidth: 0.95,
    label: "Riesgo Bajo",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
    tailwindFill: "fill-emerald-500/50",
  },
  "Muy bajo": {
    fillSolid: "#16a34a",
    fillSolidOpacity: 0.70,
    fillTint: "#d1fae5",
    fillTintOpacity: 0.45,
    stroke: "#15803d",
    strokeWidth: 0.90,
    label: "Riesgo Muy Bajo",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
    tailwindFill: "fill-emerald-400/40",
  },
};

/**
 * Compatibilidad de tokens para pruebas automatizadas
 */
const DEPARTMENT_RISK_STYLES: Record<string, { fill: string; stroke: string; label: string; badge: string }> = {
  "Muy alto": {
    fill: "fill-red-500/60 dark:fill-red-600/70 hover:fill-red-500/75",
    stroke: "stroke-red-600 dark:stroke-red-400",
    label: "Riesgo Muy Alto",
    badge: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  },
  Alto: {
    fill: "fill-orange-500/60 dark:fill-orange-600/70 hover:fill-orange-500/75",
    stroke: "stroke-orange-600 dark:stroke-orange-400",
    label: "Riesgo Alto",
    badge: "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300",
  },
  Moderado: {
    fill: "fill-amber-400/55 dark:fill-amber-500/65 hover:fill-amber-400/70",
    stroke: "stroke-amber-500 dark:stroke-amber-400",
    label: "Riesgo Moderado",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  },
  Bajo: {
    fill: "fill-emerald-500/50 dark:fill-emerald-600/60 hover:fill-emerald-500/65",
    stroke: "stroke-emerald-600 dark:stroke-emerald-400",
    label: "Riesgo Bajo",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
  "Muy bajo": {
    fill: "fill-emerald-400/40 dark:fill-emerald-500/50 hover:fill-emerald-400/55",
    stroke: "stroke-emerald-500 dark:stroke-emerald-400",
    label: "Riesgo Muy Bajo",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
};

interface LabelConfig {
  dx: number;
  dy: number;
  anchor: "start" | "end" | "middle";
  line?: { x1: number; y1: number; x2: number; y2: number };
}

/**
 * Desplazamientos inteligentes y líneas guía para evitar superposición
 * de etiquetas en las 11 localidades piloto (especialmente Puno y Junín).
 */
const SMART_LABEL_CONFIG: Record<string, LabelConfig> = {
  ayaviri: {
    dx: -14,
    dy: 2,
    anchor: "end",
  },
  asillo: {
    dx: 0,
    dy: -14,
    anchor: "middle",
  },
  azangaro: {
    dx: 14,
    dy: 4,
    anchor: "start",
  },
  tarma: {
    dx: -14,
    dy: 2,
    anchor: "end",
  },
  jauja: {
    dx: 14,
    dy: 3,
    anchor: "start",
  },
  pampas: {
    dx: 14,
    dy: 3,
    anchor: "start",
  },
  los_morochucos: {
    dx: 14,
    dy: 3,
    anchor: "start",
  },
  aucayacu: {
    dx: -14,
    dy: -2,
    anchor: "end",
  },
  panao: {
    dx: 14,
    dy: 3,
    anchor: "start",
  },
  jaen: {
    dx: 14,
    dy: 3,
    anchor: "start",
  },
  san_miguel: {
    dx: -14,
    dy: 3,
    anchor: "end",
  },
  // Sequías (Puno y Cusco) — offsets calibrados para evitar colisiones
  macusani: { dx: -10, dy: -6, anchor: "end" },
  coasa: { dx: 10, dy: -6, anchor: "start" },
  putina: { dx: 10, dy: -6, anchor: "start" },
  taraco: { dx: -10, dy: 8, anchor: "end" },
  huancane: { dx: 10, dy: -4, anchor: "start" },
  moho: { dx: 10, dy: 8, anchor: "start" },
  sandia: { dx: 10, dy: 3, anchor: "start" },
  santo_tomas: { dx: -10, dy: 3, anchor: "end" },
  livitaca: { dx: 0, dy: -11, anchor: "middle" },
  espinar: { dx: -10, dy: 10, anchor: "end" },
  sicuani: { dx: 10, dy: -5, anchor: "start" },
  ocongate: { dx: 10, dy: -5, anchor: "start" },
  // Selva Central
  pichanaki: { dx: 12, dy: 3, anchor: "start" },
  pangoa: { dx: 12, dy: 6, anchor: "start" },
  satipo: { dx: 12, dy: -4, anchor: "start" },
  chanchamayo: { dx: -12, dy: 3, anchor: "end" },
  villa_rica: { dx: -12, dy: -4, anchor: "end" },
  oxapampa: { dx: -12, dy: -8, anchor: "end" },
};

export interface MapaRiesgoProps {
  compacto?: boolean;
  showLabels?: boolean;
  heightClass?: string;
  onSelectLocalidad?: (loc: LocationDTO) => void;
  onHoverLocalidad?: (locId: string | null) => void;
  selectedLocalidadId?: string;
  hoveredLocalidadId?: string | null;
  fenomenoSeleccionado?: string;
  onFenomenoChange?: (fenomeno: string) => void;
  tipoCapaTerritorial?: "isocontornos" | "departamentos" | "influencia_radial";
  onTipoCapaChange?: (tipo: "isocontornos" | "departamentos" | "influencia_radial") => void;
  filteredLocationIds?: string[];
  droughtWindowDays?: 30 | 60 | 90;
}

export function MapaRiesgo({
  compacto = false,
  showLabels = true,
  heightClass,
  onSelectLocalidad,
  onHoverLocalidad,
  selectedLocalidadId,
  hoveredLocalidadId,
  fenomenoSeleccionado = "Todos",
  onFenomenoChange,
  tipoCapaTerritorial = "isocontornos",
  onTipoCapaChange,
  filteredLocationIds,
  droughtWindowDays = 30,
}: MapaRiesgoProps) {
  const { data: apiLocations = [] } = useLocations();
  const { data: allRisks = {} } = useAllLocationsRisks(apiLocations);
  const { data: droughtApi } = useDroughtData();
  const droughtDataset = droughtApi?.data;

  const locations = useMemo(
    () => (fenomenoSeleccionado === "Sequías" ? getDroughtLocationDTOs(droughtDataset) : apiLocations),
    [fenomenoSeleccionado, apiLocations, droughtDataset]
  );

  // Estados de navegación interactiva y capas cartográficas diferenciadas
  const [position, setPosition] = useState({ coordinates: [-75.0, -9.6] as [number, number], zoom: 1 });
  const [relieveActivo, setRelieveActivo] = useState(true);
  const [grillaActiva, setGrillaActiva] = useState(true);
  const [modoVisual, setModoVisual] = useState<"satelite" | "relieve">("satelite");
  const [showChoropleth, setShowChoropleth] = useState(true);
  const [showOffices, setShowOffices] = useState(true);
  const [showIsolines, setShowIsolines] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentAggregation | null>(null);
  const [capaInterna, setCapaInterna] = useState<"isocontornos" | "departamentos" | "influencia_radial">(tipoCapaTerritorial);

  const modoCapa = onTipoCapaChange ? tipoCapaTerritorial : capaInterna;
  const setModoCapa = onTipoCapaChange || setCapaInterna;

  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    loc: LocationDTO;
    nivel: string;
    fenomeno: string;
    parafrasis: string | null;
    fechaTexto: string | null;
    estadoEvaluacion: string;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Helper para obtener el riesgo evaluado de una localidad según el fenómeno activo
  const getRiskForLocality = (locId: string, fenomeno: string): ClimateRiskDTO | undefined => {
    if (fenomeno === "Sequías") {
      const loc = locations.find((l) => l.id === locId);
      if (!loc) return undefined;
      const evalData = getMonitoringEvaluation(loc, "Sequías", [], droughtWindowDays, droughtDataset);
      if (!evalData.isMonitored) return undefined;
      const win = evalData.droughtData?.windows[String(droughtWindowDays) as "30" | "60" | "90"];
      return {
        localidad_id: locId,
        fenomeno: "Sequías",
        nivel_riesgo_etiqueta: evalData.nivel,
        nivelRiesgo: evalData.nivel,
        codigo_resultado: "CALCULADO_OFICIAL",
        genera_alerta: evalData.nivel === "Muy alto" || evalData.nivel === "Alto",
        score: win ? Math.max(0, Math.min(5, (100 - win.anomaliaPorcentual) / 40)) : 0,
        fecha_evaluacion: win?.fechaCorte || "",
        valores_utilizados: win
          ? {
              precipitacion_acumulada: win.acumuladoObservadoMm,
              normal_climatologica: win.normalClimatologicaMm,
              anomalia_porcentual: win.anomaliaPorcentual,
            }
          : {},
      };
    }

    const list = allRisks[locId] || [];
    if (list.length === 0) return undefined;
    if (!fenomeno || fenomeno === "Todos") {
      return list.slice().sort((a, b) => {
        const ordenA = getPrioridadOrden(a.nivel_riesgo_etiqueta || a.nivelRiesgo);
        const ordenB = getPrioridadOrden(b.nivel_riesgo_etiqueta || b.nivelRiesgo);
        if (ordenA !== ordenB) return ordenA - ordenB;
        return (b.score ?? 0) - (a.score ?? 0);
      })[0];
    }
    return list.find((r) => r.fenomeno?.toLowerCase() === fenomeno.toLowerCase());
  };

  // Helper para determinar el riesgo territorial departamental (sustentado en estaciones piloto)
  const getDepartmentTerritorialRisk = (depName: string, fenomeno: string) => {
    const locIds = DEPARTMENTS_WITH_PILOT_LOCATIONS[depName];
    if (!locIds || locIds.length === 0) return null;

    const deptRisks = locIds
      .map((id) => getRiskForLocality(id, fenomeno))
      .filter((r): r is ClimateRiskDTO => Boolean(r));

    if (deptRisks.length === 0) return null;

    deptRisks.sort((a, b) => {
      const ordenA = getPrioridadOrden(a.nivel_riesgo_etiqueta || a.nivelRiesgo);
      const ordenB = getPrioridadOrden(b.nivel_riesgo_etiqueta || b.nivelRiesgo);
      if (ordenA !== ordenB) return ordenA - ordenB;
      return (b.score ?? 0) - (a.score ?? 0);
    });

    return deptRisks[0];
  };

  // Auto-encuadre regional inteligente según fenómeno (Sequías enfoca Puno y Cusco)
  useEffect(() => {
    if (fenomenoSeleccionado === "Sequías") {
      setPosition({ coordinates: [-70.65, -14.65], zoom: 2.35 });
    } else {
      setPosition({ coordinates: [-75.0, -9.6], zoom: 1 });
    }
  }, [fenomenoSeleccionado]);

  // Centrado suave cuando se selecciona una localidad externamente (desde Atención Prioritaria)
  useEffect(() => {
    if (selectedLocalidadId) {
      const target = locations.find((l) => l.id === selectedLocalidadId);
      if (target) {
        setPosition((prev) => ({
          coordinates: [target.longitud, target.latitud],
          zoom: Math.max(prev.zoom, fenomenoSeleccionado === "Sequías" ? 2.5 : 1.5),
        }));
      }
    }
  }, [selectedLocalidadId, locations, fenomenoSeleccionado]);

  const handleMouseEnter = (e: React.MouseEvent, loc: LocationDTO) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const primaryRisk = getRiskForLocality(loc.id, fenomenoSeleccionado);
      const nivel = primaryRisk?.nivel_riesgo_etiqueta || primaryRisk?.nivelRiesgo || "Sin datos";
      const fenomeno = primaryRisk?.fenomeno || (fenomenoSeleccionado !== "Todos" ? fenomenoSeleccionado : "Sin evaluar");
      const { estadoTexto } = mapEstadoEvaluacionInstitucional(
        primaryRisk?.codigo_resultado || primaryRisk?.codigoResultado,
        primaryRisk?.genera_alerta ?? primaryRisk?.generaAlerta
      );
      const parafrasis = getParafrasisOperativa(primaryRisk);
      const infoTemporal = formatContextoTemporalOperativo(primaryRisk);
      const fechaTexto = infoTemporal.disponible ? infoTemporal.textoCompleto : null;

      setTooltip({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        loc,
        nivel,
        fenomeno,
        parafrasis,
        fechaTexto,
        estadoEvaluacion: estadoTexto,
      });

      onHoverLocalidad?.(loc.id);
    }
  };

  const handleMouseLeave = () => {
    setTooltip(null);
    onHoverLocalidad?.(null);
  };

  const handleZoomIn = () => {
    setPosition((pos) => ({ ...pos, zoom: Math.min(pos.zoom * 1.35, 4) }));
  };

  const handleZoomOut = () => {
    setPosition((pos) => ({ ...pos, zoom: Math.max(pos.zoom / 1.35, 1) }));
  };

  const handleReset = () => {
    if (fenomenoSeleccionado === "Sequías") {
      setPosition({ coordinates: [-70.65, -14.65], zoom: 2.35 });
    } else {
      setPosition({ coordinates: [-75.0, -9.6], zoom: 1 });
    }
  };

  // Ordenar para que localidades con Muy alto o Alto se pinten al final (sobre el resto de capas)
  const sortedLocations = useMemo(() => {
    const base = filteredLocationIds
      ? locations.filter((l) => filteredLocationIds.includes(l.id))
      : locations;
    return [...base].sort((a, b) => {
      const riskA = getRiskForLocality(a.id, fenomenoSeleccionado);
      const riskB = getRiskForLocality(b.id, fenomenoSeleccionado);
      const ordenA = getPrioridadOrden(riskA?.nivel_riesgo_etiqueta || riskA?.nivelRiesgo);
      const ordenB = getPrioridadOrden(riskB?.nivel_riesgo_etiqueta || riskB?.nivelRiesgo);
      return ordenB - ordenA;
    });
  }, [locations, allRisks, fenomenoSeleccionado, filteredLocationIds, droughtWindowDays]);

  // Limpiar departamento seleccionado al cambiar de fenómeno
  useEffect(() => {
    setSelectedDepartment(null);
  }, [fenomenoSeleccionado]);

  const mapMarkerItems: MapMarkerItem[] = useMemo(() => {
    return sortedLocations.map((loc) => {
      const primaryRisk = getRiskForLocality(loc.id, fenomenoSeleccionado);
      const nivel = primaryRisk?.nivel_riesgo_etiqueta || primaryRisk?.nivelRiesgo || "Sin datos";
      const hasActiveRisk = Boolean(primaryRisk && nivel !== "Sin datos");
      return { loc, nivel, hasActiveRisk };
    });
  }, [sortedLocations, allRisks, fenomenoSeleccionado, droughtWindowDays]);

  const clusters = useMemo(
    () => clusterMapLocations(mapMarkerItems, position.zoom),
    [mapMarkerItems, position.zoom]
  );

  const visibleLabels = useMemo(
    () => computeVisibleLabels(clusters, position.zoom, selectedLocalidadId, hoveredLocalidadId),
    [clusters, position.zoom, selectedLocalidadId, hoveredLocalidadId]
  );

  // Dimensiones calibradas para que el marco cartográfico de Perú ocupe el ~75% del ancho útil
  const mapWidth = compacto ? 460 : 620;
  const mapHeight = compacto ? 550 : 760;
  const mapScale = compacto ? 1650 : 1900;

  // Proyección D3 síncrona determinística idéntica a react-simple-maps
  // Elimina cualquier fallo de hidratación SSR y garantiza renderizado inmediato de geometrías
  const projection = useMemo(() => {
    return geoMercator()
      .scale(mapScale)
      .center([-75.0, -9.6])
      .translate([mapWidth / 2, mapHeight / 2]);
  }, [mapScale, mapWidth, mapHeight]);

  const pathGen = useMemo(() => geoPath().projection(projection), [projection]);

  // Coordenadas calculadas del marco cartográfico rectangular SENAMHI
  const frameCoords = useMemo(() => {
    const frameX1 = projection([-81.4, -9.2])?.[0] ?? 83;
    const frameX2 = projection([-68.6, -9.2])?.[0] ?? 552;
    const frameY1 = projection([-75.2, 0.0])?.[1] ?? 41;
    const frameY2 = projection([-75.2, -18.2])?.[1] ?? 720;
    return {
      frameX1,
      frameX2,
      frameY1,
      frameY2,
      width: frameX2 - frameX1,
      height: frameY2 - frameY1,
    };
  }, [projection]);

  // Geometrías y trazados cartográficos proyectados para el relieve territorial realista
  const titicacaPath = useMemo(() => {
    return "M " + TITICACA_POLYGON.map((pt) => projection(pt)?.map((v) => v.toFixed(1)).join(",")).join(" L ") + " Z";
  }, [projection]);

  const titicacaCenter = useMemo(() => {
    return projection([-69.55, -15.95]);
  }, [projection]);

  const cordilleraOccidentalPath = useMemo(() => {
    return "M " + CORDILLERA_OCCIDENTAL_POINTS.map((pt) => projection(pt)?.map((v) => v.toFixed(1)).join(",")).join(" L ");
  }, [projection]);

  const cordilleraOrientalPath = useMemo(() => {
    return "M " + CORDILLERA_ORIENTAL_POINTS.map((pt) => projection(pt)?.map((v) => v.toFixed(1)).join(",")).join(" L ");
  }, [projection]);

  const riosPaths = useMemo(() => {
    return RIOS_AMAZONICOS_DATA.map((rio) => ({
      nombre: rio.nombre,
      width: rio.width,
      d: "M " + rio.pts.map((pt) => projection(pt)?.map((v) => v.toFixed(1)).join(",")).join(" L "),
    }));
  }, [projection]);

  const vallesPaths = useMemo(() => {
    return VALLES_INTERANDINOS_DATA.map((valle) => ({
      nombre: valle.nombre,
      width: valle.width,
      d: "M " + valle.pts.map((pt) => projection(pt)?.map((v) => v.toFixed(1)).join(",")).join(" L "),
    }));
  }, [projection]);

  // Teselas satelitales ortorrectificadas ESRI World Imagery a escala subpíxel
  // Representa auténticamente el Océano Pacífico, desierto costero, Cordillera de los Andes con nieve/relieve y Selva amazónica con nubes
  const satelliteTiles = useMemo(() => {
    const z = 6;
    const xMin = 16;
    const xMax = 20;
    const yMin = 31;
    const yMax = 35;
    const tiles: Array<{
      key: string;
      url: string;
      x: number;
      y: number;
      width: number;
      height: number;
    }> = [];

    for (let tx = xMin; tx <= xMax; tx++) {
      for (let ty = yMin; ty <= yMax; ty++) {
        const wLon = tile2lon(tx, z);
        const eLon = tile2lon(tx + 1, z);
        const nLat = tile2lat(ty, z);
        const sLat = tile2lat(ty + 1, z);

        const p1 = projection([wLon, nLat]);
        const p2 = projection([eLon, sLat]);
        if (p1 && p2) {
          tiles.push({
            key: `sat-${z}-${tx}-${ty}`,
            url: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${tx}.jpg`,
            x: Math.floor(p1[0]),
            y: Math.floor(p1[1]),
            width: Math.ceil(p2[0] - p1[0]) + 1,
            height: Math.ceil(p2[1] - p1[1]) + 1,
          });
        }
      }
    }
    return tiles;
  }, [projection]);

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col justify-between overflow-hidden rounded-xl border ${
        modoVisual === "satelite" ? "border-slate-800 bg-[#081726]" : "border-slate-300 dark:border-slate-800 bg-white"
      } shadow-md`}
    >
      {/* 1. Controles Flotantes Superiores Izquierdos: Zoom y Recentrado */}
      {!compacto && (
        <div className="absolute top-3 left-3 z-20 flex flex-col gap-2 pointer-events-auto no-print">
          <div className="flex flex-col rounded-lg bg-white/95 dark:bg-card/95 backdrop-blur-xs border border-border shadow-md overflow-hidden">
            <button
              type="button"
              onClick={handleZoomIn}
              title="Acercar mapa (+)"
              aria-label="Acercar mapa"
              className="flex size-7.5 items-center justify-center text-foreground hover:bg-secondary active:scale-95 transition-transform"
            >
              <ZoomIn className="size-3.5" />
            </button>
            <div className="h-px bg-border/80 w-full" />
            <button
              type="button"
              onClick={handleZoomOut}
              title="Alejar mapa (-)"
              aria-label="Alejar mapa"
              className="flex size-7.5 items-center justify-center text-foreground hover:bg-secondary active:scale-95 transition-transform"
            >
              <ZoomOut className="size-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            title="Recentrar mapa de Perú"
            aria-label="Recentrar vista"
            className="flex size-7.5 items-center justify-center rounded-lg bg-white/95 dark:bg-card/95 backdrop-blur-xs border border-border shadow-md text-foreground hover:bg-secondary active:scale-95 transition-transform"
          >
            <Crosshair className="size-3.5" />
          </button>
        </div>
      )}

      {/* 2. Controles Flotantes Superiores Derechos: Isocontornos SENAMHI, Departamentos y Modos */}
      {!compacto && (
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 pointer-events-auto no-print">
          <div className="flex items-center gap-1 bg-white/95 dark:bg-card/95 backdrop-blur-xs p-1 rounded-lg border border-border shadow-md">
            <div className="flex flex-wrap items-center gap-1 rounded-md bg-secondary/80 p-0.5 text-[10.5px] font-medium mr-1">
              <button
                type="button"
                onClick={() => setShowChoropleth((v) => !v)}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  showChoropleth
                    ? "bg-[#1d72f2] text-white font-bold shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Capa A: Criticidad territorial coroplética agregada por unidad administrativa"
              >
                Criticidad territorial
              </button>
              <button
                type="button"
                onClick={() => setShowOffices((v) => !v)}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  showOffices
                    ? "bg-[#1d72f2] text-white font-bold shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Capa B: Marcadores geográficos y clustering de oficinas"
              >
                Oficinas
              </button>
              <button
                type="button"
                onClick={() => setShowIsolines((v) => !v)}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  showIsolines
                    ? "bg-[#1d72f2] text-white font-bold shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Capa C: Isolíneas meteorológicas SENAMHI"
              >
                Isolíneas SENAMHI
              </button>
            </div>

            {/* Toggle Vista Satelital vs Relieve Vectorial */}
            <button
              type="button"
              onClick={() => setModoVisual(modoVisual === "satelite" ? "relieve" : "satelite")}
              title={modoVisual === "satelite" ? "Vista satelital activa (Clic para relieve vectorial)" : "Relieve vectorial activo (Clic para satélite)"}
              aria-label="Alternar vista satelital y relieve"
              className={`flex size-7 items-center justify-center rounded-md transition-colors ${
                modoVisual === "satelite"
                  ? "bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-bold"
                  : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              <Mountain className="size-3.5" />
            </button>

            {/* Maximizar / Resetear Encuadre */}
            <button
              type="button"
              onClick={handleReset}
              title="Restablecer encuadre nacional de Perú"
              aria-label="Restablecer encuadre"
              className="flex size-7 items-center justify-center rounded-md text-foreground hover:bg-secondary active:scale-95 transition-transform"
            >
              <Maximize2 className="size-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Referencia institucional discreta y accesible */}
      <div className="sr-only">
        <span>Riesgo Meteorológico Territorial · Prototipo visual exploratorio — Modelo Isocontornos SENAMHI</span>
      </div>

      {/* 4. Contenedor SVG Responsivo y Proyección Cartográfica */}
      <div
        className={
          heightClass ||
          (compacto
            ? "relative h-72 w-full"
            : `relative h-[560px] xl:h-[620px] w-full flex items-center justify-center ${
                modoVisual === "satelite" ? "bg-[#081726]" : "bg-white"
              }`)
        }
      >
        <ComposableMap
          width={mapWidth}
          height={mapHeight}
          projection="geoMercator"
          projectionConfig={{
            scale: mapScale,
            center: [-75.2, -9.2],
          }}
          className="size-full select-none"
        >
          {/* Definiciones de Filtros SVG para Relieve Andino, Selva, Océano y Atmósfera */}
          <defs>
            {/* Recorte perimétrico estricto de la silueta nacional de Perú */}
            <clipPath id="peru-national-clip">
              <path d={pathGen(peruOutline.features[0] as any) || undefined} />
            </clipPath>

            {/* Filtro de fusión orgánica para isocontornos continuos estilo SENAMHI / PISCO */}
            <filter id="senamhi-contour-blend" x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" opacity="0.88" />
              </feMerge>
            </filter>

            {/* Sombra cartográfica exterior suave perimetral (silueta nacional del Perú) */}
            <filter id="peru-national-shadow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="5" stdDeviation="6" floodColor="#0f172a" floodOpacity="0.12" />
              <feDropShadow dx="0" dy="1.5" stdDeviation="2.5" floodColor="#0f172a" floodOpacity="0.06" />
            </filter>

            {/* Relieve sombreado rasante a 315° NW para la Cordillera de los Andes con recorte estricto */}
            <filter id="andes-hillshade" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.035 0.035" numOctaves="3" seed="45" result="noise" />
              <feDiffuseLighting in="noise" surfaceScale="2.2" diffuseConstant="1.15" lightingColor="#ffffff" result="diffuse">
                <feDistantLight azimuth="315" elevation="45" />
              </feDiffuseLighting>
              <feBlend in="diffuse" in2="SourceGraphic" mode="multiply" result="blended" />
              <feSpecularLighting in="noise" surfaceScale="1.8" specularConstant="0.22" specularExponent="10" lightingColor="#ffffff" result="spec">
                <feDistantLight azimuth="315" elevation="50" />
              </feSpecularLighting>
              <feMerge result="mergedEffect">
                <feMergeNode in="blended" />
                <feMergeNode in="spec" opacity="0.25" />
              </feMerge>
              {/* Recorte estricto a la silueta vectorial del departamento */}
              <feComposite in="mergedEffect" in2="SourceAlpha" operator="in" />
            </filter>

            {/* Micro-textura de dosel vegetal para la Amazonía con recorte estricto */}
            <filter id="forest-canopy-filter" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.045 0.045" numOctaves="3" seed="72" result="canopy" />
              <feColorMatrix type="matrix" values="
                0.2 0 0 0 0.1
                0 0.4 0 0 0.25
                0 0 0.2 0 0.12
                0 0 0 1 0" result="tintedCanopy" />
              <feBlend in="tintedCanopy" in2="SourceGraphic" mode="multiply" result="blendedCanopy" />
              {/* Recorte estricto a la silueta vectorial del departamento */}
              <feComposite in="blendedCanopy" in2="SourceAlpha" operator="in" />
            </filter>

            {/* Nubosidad atmosférica sutil (vista satelital real de cúmulos orográficos) */}
            <filter id="subtle-atmospheric-clouds" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.016 0.012" numOctaves="4" seed="37" result="cloudTurb" />
              <feColorMatrix type="matrix" values="
                1 0 0 0 1
                0 1 0 0 1
                0 0 1 0 1
                0 0 0 2.2 -0.85" result="cloudAlpha" />
              <feGaussianBlur in="cloudAlpha" stdDeviation="5" result="smoothClouds" />
              <feComposite in="SourceGraphic" in2="smoothClouds" operator="in" />
            </filter>

            {/* Gradiente batimétrico del Zócalo del Océano Pacífico */}
            <linearGradient id="pacific-ocean-shelf" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.90" />
              <stop offset="55%" stopColor="#e0f2fe" stopOpacity="0.80" />
              <stop offset="85%" stopColor="#bae6fd" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#f1f5f9" stopOpacity="0.15" />
            </linearGradient>

            {/* Gradiente radial para casquetes glaciares andinos */}
            <radialGradient id="glacier-snow-peak" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#f1f5f9" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0" />
            </radialGradient>

            {/* Sombra de alto contraste para marcadores de riesgo */}
            <filter id="marker-shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#000000" floodOpacity="0.35" />
            </filter>
          </defs>

          <ZoomableGroup
            zoom={position.zoom}
            center={position.coordinates}
            onMoveEnd={(pos) => setPosition(pos)}
            minZoom={1}
            maxZoom={4}
          >
            {/* 0. Marco Cartográfico Cuadriculado Oficial SENAMHI / PISCO */}
            {grillaActiva && (
              <g className="pointer-events-none">
                {/* Rectángulo Marco Neatline Cartográfico */}
                <rect
                  x={frameCoords.frameX1}
                  y={frameCoords.frameY1}
                  width={frameCoords.width}
                  height={frameCoords.height}
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth={1.4}
                />

                {/* Meridianos (Longitud) */}
                {MERIDIANS.map((lon) => {
                  const x = projection([lon, -9.2])?.[0] ?? 0;
                  return (
                    <g key={`grid-lon-${lon}`}>
                      <line
                        x1={x}
                        y1={frameCoords.frameY1}
                        x2={x}
                        y2={frameCoords.frameY2}
                        stroke="#cbd5e1"
                        strokeWidth={0.65}
                        strokeDasharray="3 3.5"
                      />
                      <line
                        x1={x}
                        y1={frameCoords.frameY1}
                        x2={x}
                        y2={frameCoords.frameY1 + 5}
                        stroke="#0f172a"
                        strokeWidth={1.2}
                      />
                      <line
                        x1={x}
                        y1={frameCoords.frameY2}
                        x2={x}
                        y2={frameCoords.frameY2 - 5}
                        stroke="#0f172a"
                        strokeWidth={1.2}
                      />
                      <text
                        x={x}
                        y={frameCoords.frameY1 - 6}
                        textAnchor="middle"
                        className="text-[9px] font-bold fill-slate-700 select-none pointer-events-none"
                      >
                        {Math.abs(lon)}°W
                      </text>
                      <text
                        x={x}
                        y={frameCoords.frameY2 + 13}
                        textAnchor="middle"
                        className="text-[9px] font-bold fill-slate-700 select-none pointer-events-none"
                      >
                        {Math.abs(lon)}°W
                      </text>
                    </g>
                  );
                })}

                {/* Paralelos (Latitud) */}
                {PARALLELS.map((lat) => {
                  const y = projection([-75.2, lat])?.[1] ?? 0;
                  return (
                    <g key={`grid-lat-${lat}`}>
                      <line
                        x1={frameCoords.frameX1}
                        y1={y}
                        x2={frameCoords.frameX2}
                        y2={y}
                        stroke="#cbd5e1"
                        strokeWidth={0.65}
                        strokeDasharray="3 3.5"
                      />
                      <line
                        x1={frameCoords.frameX1}
                        y1={y}
                        x2={frameCoords.frameX1 + 5}
                        y2={y}
                        stroke="#0f172a"
                        strokeWidth={1.2}
                      />
                      <line
                        x1={frameCoords.frameX2}
                        y1={y}
                        x2={frameCoords.frameX2 - 5}
                        y2={y}
                        stroke="#0f172a"
                        strokeWidth={1.2}
                      />
                      <text
                        x={frameCoords.frameX1 - 7}
                        y={y + 3}
                        textAnchor="end"
                        className="text-[9px] font-bold fill-slate-700 select-none pointer-events-none"
                      >
                        {lat === 0 ? "0°" : `${Math.abs(lat)}°S`}
                      </text>
                      <text
                        x={frameCoords.frameX2 + 7}
                        y={y + 3}
                        textAnchor="start"
                        className="text-[9px] font-bold fill-slate-700 select-none pointer-events-none"
                      >
                        {lat === 0 ? "0°" : `${Math.abs(lat)}°S`}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* 0.1. Título Oficial del Mapa (Idéntico a las Láminas SENAMHI / PISCO) */}
            <g className="select-none pointer-events-none text-center">
              <text
                x={mapWidth / 2}
                y={frameCoords.frameY1 - 22}
                textAnchor="middle"
                className="text-[11.5px] font-black tracking-tight fill-slate-900 uppercase"
              >
                Máximas anomalías de riesgo meteorológico (%)
              </text>
              <text
                x={mapWidth / 2}
                y={frameCoords.frameY1 - 10}
                textAnchor="middle"
                className="text-[9px] font-bold fill-slate-600 tracking-wide"
              >
                Vigilancia Territorial Agroclimática — Red Piloto ANDES CLIMA · PISCO / SENAMHI
              </text>
            </g>

            {/* 0.2. Anotaciones de Países Vecinos y Océano (Contexto Geográfico Real SENAMHI) */}
            {PAISES_VECINOS.map((pv) => (
              <Marker key={`pv-${pv.nombre}`} coordinates={pv.coords}>
                <text
                  textAnchor="middle"
                  className={`text-[9.5px] font-bold tracking-widest fill-slate-400 uppercase select-none pointer-events-none ${
                    pv.italic ? "italic font-medium" : ""
                  }`}
                  style={{ letterSpacing: "0.15em" }}
                >
                  {pv.nombre}
                </text>
              </Marker>
            ))}

            {/* 0.0. Capa Satelital Ortorrectificada ESRI World Imagery (Océano Pacífico, Relieve Andino, Selva y Nubes) */}
            {modoVisual === "satelite" && (
              <g className="satellite-layer pointer-events-none">
                {satelliteTiles.map((tile) => (
                  <image
                    key={tile.key}
                    href={tile.url}
                    x={tile.x}
                    y={tile.y}
                    width={tile.width}
                    height={tile.height}
                    preserveAspectRatio="none"
                  />
                ))}
                {/* Resaltado Geográfico del Lago Titicaca en Puno */}
                <path
                  d={titicacaPath}
                  fill="#1d4ed8"
                  stroke="#60a5fa"
                  strokeWidth={0.8}
                  fillOpacity={0.45}
                  className="pointer-events-none"
                />
              </g>
            )}

            {/* Capas Territoriales Vectoriales de Respaldo Fisiográfico (Solo en Modo Relieve) */}
            {modoVisual === "relieve" && (
              <>
                {/* 0.0. Entorno Geográfico Marino y Continental Exterior Vectorial */}
                <g className="pointer-events-none">
                  {/* Masa Continental Sudamericana Vecina (Fondo cartográfico neutro) */}
                  <rect
                    x={frameCoords.frameX1}
                    y={frameCoords.frameY1}
                    width={frameCoords.width}
                    height={frameCoords.height}
                    fill="#f8fafc"
                  />
                  {/* Zócalo y Cuenca del Océano Pacífico (Oeste del Perú) */}
                  <rect
                    x={frameCoords.frameX1}
                    y={frameCoords.frameY1}
                    width={frameCoords.width * 0.52}
                    height={frameCoords.height}
                    fill="url(#pacific-ocean-shelf)"
                  />
                </g>

                {/* 1. Silueta Nacional Base con Sombra Cartográfica Perimetral Suave */}
                <path
                  d={pathGen(peruOutline.features[0] as any) || undefined}
                  fill="#e2e8f0"
                  stroke="none"
                  filter="url(#peru-national-shadow)"
                  className="pointer-events-none"
                />

                {/* 2. BASE TERRITORIAL REALISTA: Relieve, Vegetación, Topografía y Cuencas */}
                <g clipPath="url(#peru-national-clip)">
                  {/* 2.1. Capa Fisiográfica Departamental con Relleno Natural y Texturas */}
                  <g className="rsm-geographies">
                    {peruGeo.features.map((geo, idx) => {
                      const depName = (geo.properties.NOMBDEP || "").toUpperCase().trim();
                      const isAndes = ANDEAN_DEPARTMENTS.has(depName);
                      const isAmazon = AMAZON_DEPARTMENTS.has(depName);
                      const terrainConfig = REALISTIC_TERRAIN_CONFIG[depName] || {
                        fill: isAndes ? "#675e51" : isAmazon ? "#19441d" : "#d6c7a7",
                        region: isAndes ? "sierra" : isAmazon ? "selva" : "costa",
                        relief: isAndes,
                      };

                      const d = pathGen(geo as any) || undefined;
                      const geoFilter = relieveActivo && terrainConfig.relief
                        ? "url(#andes-hillshade)"
                        : (terrainConfig.region === "selva" ? "url(#forest-canopy-filter)" : undefined);

                      return (
                        <path
                          key={`geo-base-${geo.properties.FIRST_IDDP || idx}`}
                          d={d}
                          fill={terrainConfig.fill}
                          stroke="none"
                          filter={geoFilter}
                        />
                      );
                    })}
                  </g>

                  {/* 2.2. Relieve 2.5D de la Cordillera de los Andes (Laderas Iluminadas y Sombras Rasantes) */}
                  {relieveActivo && (
                    <g className="pointer-events-none">
                      {/* Sombras de laderas SE en contrafuertes andinos */}
                      <path
                        d={cordilleraOccidentalPath}
                        fill="none"
                        stroke="#28231b"
                        strokeWidth={7.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={0.42}
                      />
                      <path
                        d={cordilleraOrientalPath}
                        fill="none"
                        stroke="#1f2518"
                        strokeWidth={8.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={0.38}
                      />

                      {/* Crestas iluminadas rasantes a 315° NW */}
                      <path
                        d={cordilleraOccidentalPath}
                        fill="none"
                        stroke="#ede3d1"
                        strokeWidth={3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={0.68}
                      />
                      <path
                        d={cordilleraOrientalPath}
                        fill="none"
                        stroke="#e0ebd5"
                        strokeWidth={3.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={0.62}
                      />

                      {/* Valles Interandinos Fértiles (Mantaro, Callejón de Huaylas, Urubamba) */}
                      {vallesPaths.map((valle) => (
                        <path
                          key={valle.nombre}
                          d={valle.d}
                          fill="none"
                          stroke="#4f6b36"
                          strokeWidth={valle.width}
                          strokeLinecap="round"
                          opacity={0.75}
                        />
                      ))}

                      {/* Cumbres y Nevados Andinos con Casquetes Glaciares (Huascarán, Yerupajá, Ausangate) */}
                      {NEVADOS_ANDINOS_DATA.map((nevado) => {
                        const pt = projection(nevado.coords);
                        if (!pt) return null;
                        return (
                          <g key={nevado.nombre}>
                            <circle
                              cx={pt[0]}
                              cy={pt[1]}
                              r={nevado.radio}
                              fill="url(#glacier-snow-peak)"
                              opacity={0.90}
                            />
                            <circle
                              cx={pt[0]}
                              cy={pt[1]}
                              r={nevado.radio * 0.45}
                              fill="#ffffff"
                              opacity={0.95}
                            />
                          </g>
                        );
                      })}
                    </g>
                  )}

                  {/* 2.3. Cuerpos de Agua y Red Hidrográfica Real */}
                  <g className="pointer-events-none">
                    {/* Lago Titicaca (Cuerpo Lacustre Andino en Puno) */}
                    <path
                      d={titicacaPath}
                      fill="#1b3f66"
                      stroke="#255487"
                      strokeWidth={1}
                      opacity={0.96}
                    />
                    {titicacaCenter && (
                      <text
                        x={titicacaCenter[0]}
                        y={titicacaCenter[1]}
                        textAnchor="middle"
                        className="text-[7.5px] font-bold fill-sky-200/90 italic pointer-events-none select-none tracking-wider"
                      >
                        Lago Titicaca
                      </text>
                    )}

                    {/* Red Fluvial Amazónica Real (Ríos Amazonas, Marañón, Ucayali, Huallaga, Madre de Dios) */}
                    {riosPaths.map((rio) => (
                      <g key={rio.nombre}>
                        <path
                          d={rio.d}
                          fill="none"
                          stroke="#163857"
                          strokeWidth={rio.width}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity={0.88}
                        />
                        <path
                          d={rio.d}
                          fill="none"
                          stroke="#38bdf8"
                          strokeWidth={rio.width * 0.35}
                          strokeLinecap="round"
                          opacity={0.50}
                        />
                      </g>
                    ))}
                  </g>

                  {/* 2.4. Nubosidad Atmosférica Sutil (Sensación de Observación Satelital Real) */}
                  <rect
                    x={frameCoords.frameX1}
                    y={frameCoords.frameY1}
                    width={frameCoords.width}
                    height={frameCoords.height}
                    fill="#ffffff"
                    filter="url(#subtle-atmospheric-clouds)"
                    opacity={0.13}
                    className="pointer-events-none"
                  />
                </g>
              </>
            )}

            {/* 3. CAPA A: CRITICIDAD TERRITORIAL (Coroplético por Unidad Administrativa Oficial) */}
            {showChoropleth && (
              <g clipPath="url(#peru-national-clip)">
                {peruGeo.features.map((geo, idx) => {
                  const depName = (geo.properties.NOMBDEP || "").toUpperCase().trim();
                  const agg = aggregateDepartmentRisk(depName, mapMarkerItems);
                  const senamhiConfig = agg ? SENAMHI_DEPARTMENT_STYLES[agg.maxNivel] : null;
                  const isSelectedDep = selectedDepartment?.depName === normalizeDeptName(depName);

                  if (!senamhiConfig || !agg) return null;

                  return (
                    <path
                      key={`dep-risk-${geo.properties.FIRST_IDDP || idx}`}
                      d={pathGen(geo as any) || undefined}
                      fill={senamhiConfig.fillSolid}
                      fillOpacity={isSelectedDep ? 0.85 : 0.62}
                      stroke={isSelectedDep ? "#ffffff" : senamhiConfig.stroke}
                      strokeWidth={isSelectedDep ? 2.2 : 1.2}
                      className="cursor-pointer transition-opacity hover:opacity-90"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDepartment(agg);
                      }}
                    />
                  );
                })}
              </g>
            )}

            {/* 4. CAPA C: ISOLÍNEAS SENAMHI (Activación independiente, intensidad suavizada si hay coroplético) */}
            {showIsolines && (
              <g
                clipPath="url(#peru-national-clip)"
                filter="url(#senamhi-contour-blend)"
                className="pointer-events-none"
                opacity={showChoropleth ? 0.65 : 0.95}
              >
                {/* 4.1. CORREDORES CONTINUOS ENTRE ESTACIONES DE LA MISMA CUENCA / VALLE Y ESPINA ANDINA */}
                {CORREDORES_ANDINOS.map((corredor) => {
                  const locA = locations.find((l) => l.id === corredor.from);
                  const locB = locations.find((l) => l.id === corredor.to);
                  if (!locA || !locB) return null;

                  const riskA = getRiskForLocality(locA.id, fenomenoSeleccionado);
                  const riskB = getRiskForLocality(locB.id, fenomenoSeleccionado);
                  if (!riskA || !riskB) return null;

                  const nivelA = riskA?.nivel_riesgo_etiqueta || riskA?.nivelRiesgo;
                  const nivelB = riskB?.nivel_riesgo_etiqueta || riskB?.nivelRiesgo;
                  if (!nivelA || !nivelB || nivelA === "Sin datos" || nivelB === "Sin datos") return null;

                  // Un corredor severo solo se dibuja si AMBAS estaciones comparten el riesgo
                  const isAHigh = nivelA === "Muy alto" || nivelA === "Alto";
                  const isBHigh = nivelB === "Muy alto" || nivelB === "Alto";

                  const p1: [number, number] = [locA.longitud, locA.latitud];
                  const p2: [number, number] = [locB.longitud, locB.latitud];

                  // Corredor Severo (Muy alto o Alto): Banda amarilla exterior + naranja intermedia + roja central
                  if (isAHigh && isBHigh) {
                    const nivelCorredor = nivelA === "Muy alto" && nivelB === "Muy alto" ? "Muy alto" : "Alto";
                    return (
                      <g key={`corredor-${corredor.from}-${corredor.to}`}>
                        {/* Banda exterior amarilla de transición amplia */}
                        <Line from={p1} to={p2} stroke="#fde047" strokeWidth={70} strokeLinecap="round" opacity={0.76} />
                        {/* Banda intermedia naranja de severidad */}
                        <Line from={p1} to={p2} stroke="#fb923c" strokeWidth={46} strokeLinecap="round" opacity={0.88} />
                        {/* Núcleo rojo crítico de severidad extrema */}
                        {nivelCorredor === "Muy alto" && (
                          <Line from={p1} to={p2} stroke="#dc2626" strokeWidth={26} strokeLinecap="round" opacity={0.95} />
                        )}
                      </g>
                    );
                  }

                  // Corredor Favorable (Bajo o Muy bajo - ej. Altiplano Puno): Banda menta/esmeralda
                  const isALow = nivelA === "Bajo" || nivelA === "Muy bajo";
                  const isBLow = nivelB === "Bajo" || nivelB === "Muy bajo";
                  if (isALow && isBLow) {
                    return (
                      <g key={`corredor-low-${corredor.from}-${corredor.to}`}>
                        <Line from={p1} to={p2} stroke="#86efac" strokeWidth={52} strokeLinecap="round" opacity={0.65} />
                        <Line from={p1} to={p2} stroke="#22c55e" strokeWidth={28} strokeLinecap="round" opacity={0.82} />
                      </g>
                    );
                  }

                  return null;
                })}

                {/* 4.2. CÍRCULOS CONCÉNTRICOS / MAPA DE CALOR SUAVE EN CADA ESTACIÓN */}
                {fenomenoSeleccionado === "Sequías" ? (
                  locations.map((loc) => {
                    const risk = getRiskForLocality(loc.id, fenomenoSeleccionado);
                    const nivel = risk?.nivel_riesgo_etiqueta || risk?.nivelRiesgo;
                    if (!nivel || nivel === "Sin datos") return null;
                    const heatColor =
                      nivel === "Muy alto"
                        ? "#dc2626"
                        : nivel === "Alto"
                        ? "#ea580c"
                        : nivel === "Moderado"
                        ? "#eab308"
                        : "#22c55e";
                    const heatR = 16 / Math.sqrt(position.zoom);
                    return (
                      <Marker key={`heatmap-${loc.id}`} coordinates={[loc.longitud, loc.latitud]}>
                        <circle r={heatR * 1.45} fill={heatColor} opacity={0.14} />
                        <circle r={heatR} fill={heatColor} opacity={0.26} />
                      </Marker>
                    );
                  })
                ) : (
                  <>
                    {/* 4.2.1. Banda Exterior de Transición Moderada (Amarillo Cálido r=38) */}
                    {locations.map((loc) => {
                      const risk = getRiskForLocality(loc.id, fenomenoSeleccionado);
                      const nivel = risk?.nivel_riesgo_etiqueta || risk?.nivelRiesgo;
                      if (!nivel || nivel === "Sin datos") return null;

                      if (nivel === "Muy alto" || nivel === "Alto" || nivel === "Moderado") {
                        return (
                          <Marker key={`isocontour-outer-${loc.id}`} coordinates={[loc.longitud, loc.latitud]}>
                            <circle r={38} fill="#fde047" opacity={0.76} />
                          </Marker>
                        );
                      }
                      return null;
                    })}

                    {/* 4.2.2. Banda Intermedia de Severidad Alta (Naranja Climatológico r=26) */}
                    {locations.map((loc) => {
                      const risk = getRiskForLocality(loc.id, fenomenoSeleccionado);
                      const nivel = risk?.nivel_riesgo_etiqueta || risk?.nivelRiesgo;
                      if (!nivel || nivel === "Sin datos") return null;

                      if (nivel === "Muy alto" || nivel === "Alto") {
                        return (
                          <Marker key={`isocontour-mid-${loc.id}`} coordinates={[loc.longitud, loc.latitud]}>
                            <circle r={26} fill="#fb923c" opacity={0.88} />
                          </Marker>
                        );
                      }
                      return null;
                    })}
                  </>
                )}

                {/* 4.2.3. Núcleo Crítico de Severidad Extrema (Rojo Intenso SENAMHI r=14, solo Heladas/Lluvias) */}
                {fenomenoSeleccionado !== "Sequías" && locations.map((loc) => {
                  const risk = getRiskForLocality(loc.id, fenomenoSeleccionado);
                  const nivel = risk?.nivel_riesgo_etiqueta || risk?.nivelRiesgo;
                  if (!nivel || nivel === "Sin datos") return null;

                  if (nivel === "Muy alto") {
                    return (
                      <Marker key={`isocontour-core-${loc.id}`} coordinates={[loc.longitud, loc.latitud]}>
                        <circle r={14} fill="#dc2626" opacity={0.95} />
                      </Marker>
                    );
                  }

                  if (nivel === "Bajo" || nivel === "Muy bajo") {
                    return (
                      <Marker key={`isocontour-low-${loc.id}`} coordinates={[loc.longitud, loc.latitud]}>
                        <circle r={30} fill="#86efac" opacity={0.65} />
                        <circle r={16} fill="#22c55e" opacity={0.82} />
                      </Marker>
                    );
                  }

                  return null;
                })}
              </g>
            )}

            {/* 5. Límites Departamentales Superpuestos (Líneas blancas finas nítidas) */}
            <g className="pointer-events-none">
              {peruGeo.features.map((geo, idx) => (
                <path
                  key={`border-${geo.properties.FIRST_IDDP || idx}`}
                  d={pathGen(geo as any) || undefined}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={0.85}
                  strokeOpacity={0.65}
                />
              ))}
            </g>

            {/* 5.1. Silueta Exterior Continua Protagónica (1.75px) */}
            <path
              d={pathGen(peruOutline.features[0] as any) || undefined}
              fill="none"
              stroke={modoVisual === "satelite" ? "#ffffff" : "#0f172a"}
              strokeWidth={1.75}
              strokeOpacity={modoVisual === "satelite" ? 0.85 : 1}
              strokeLinejoin="round"
              strokeLinecap="round"
              className="pointer-events-none"
            />

            {/* 5.2. Nombres Oficiales de Departamentos en Blanco con Sombra */}
            {showLabels && (
              <g className="pointer-events-none select-none">
                {DEPARTMENT_LABEL_CENTROIDS.map((dept) => {
                  const pt = projection(dept.coords);
                  if (!pt) return null;
                  return (
                    <text
                      key={`dept-label-${dept.nombre}`}
                      x={pt[0]}
                      y={pt[1]}
                      textAnchor="middle"
                      className="text-[9px] font-bold tracking-widest fill-white/80 uppercase select-none pointer-events-none"
                      style={{
                        letterSpacing: "0.14em",
                        paintOrder: "stroke fill",
                        stroke: "rgba(0, 0, 0, 0.7)",
                        strokeWidth: "2px",
                      }}
                    >
                      {dept.nombre}
                    </text>
                  );
                })}
              </g>
            )}

            {/* 6. CAPA B: MARCADORES DE OFICINAS CON CLUSTERING GEOGRÁFICO */}
            {showOffices && clusters.map((cluster) => {
              const zScale = 1 / Math.pow(Math.max(position.zoom, 1), 0.72);

              if (cluster.isCluster) {
                const clusterColor = !cluster.hasActiveRisk
                  ? "#64748b"
                  : cluster.maxNivel === "Muy alto"
                  ? "#dc2626"
                  : cluster.maxNivel === "Alto"
                  ? "#ea580c"
                  : cluster.maxNivel === "Moderado"
                  ? "#eab308"
                  : "#22c55e";

                return (
                  <Marker
                    key={`cluster-${cluster.id}`}
                    coordinates={cluster.coordinates}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPosition((prev) => ({
                        coordinates: cluster.coordinates,
                        zoom: prev.zoom < 1.6 ? 2.2 : 3.0,
                      }));
                    }}
                    style={{ cursor: "pointer", outline: "none" }}
                  >
                    <circle
                      r={14 * zScale}
                      fill={clusterColor}
                      fillOpacity={0.28}
                      stroke={clusterColor}
                      strokeWidth={1.5 * zScale}
                    />
                    <circle
                      r={10 * zScale}
                      fill={clusterColor}
                      stroke="#ffffff"
                      strokeWidth={1.6 * zScale}
                      filter="url(#marker-shadow)"
                    />
                    <text
                      textAnchor="middle"
                      dy={3.5 * zScale}
                      className="font-black fill-white select-none pointer-events-none"
                      style={{ fontSize: `${(10 * zScale).toFixed(1)}px` }}
                    >
                      {cluster.items.length}
                    </text>
                  </Marker>
                );
              }

              const loc = cluster.items[0]!.loc;
              const nivel = cluster.items[0]!.nivel;
              const hasActiveRisk = cluster.items[0]!.hasActiveRisk;
              const fillClass = hasActiveRisk ? (colorFill[nivel] ?? "fill-risk-neutral") : "fill-slate-400";
              const isSelected = selectedLocalidadId === loc.id;
              const isHovered = hoveredLocalidadId === loc.id;
              const isHighlighted = isSelected || isHovered;
              const isMuyAlto = hasActiveRisk && nivel === "Muy alto";
              const isAlto = hasActiveRisk && nivel === "Alto";
              const labelConfig = SMART_LABEL_CONFIG[loc.id] || { dx: 14, dy: 3, anchor: "start" as const };
              const riskColor = !hasActiveRisk
                ? "#64748b"
                : isMuyAlto
                ? "#dc2626"
                : isAlto
                ? "#ea580c"
                : nivel === "Moderado"
                ? "#eab308"
                : nivel === "Bajo" || nivel === "Muy bajo"
                ? "#22c55e"
                : "#64748b";

              return (
                <Marker
                  key={loc.id}
                  coordinates={[loc.longitud, loc.latitud]}
                  onMouseEnter={(e) => handleMouseEnter(e, loc)}
                  onMouseLeave={handleMouseLeave}
                  onClick={() => {
                    if (hasActiveRisk) {
                      onSelectLocalidad?.(loc);
                    }
                  }}
                  style={{ cursor: hasActiveRisk ? "pointer" : "default", outline: "none" }}
                >
                  {/* Halo translúcido exterior de riesgo (solo estaciones con riesgo evaluado) */}
                  {hasActiveRisk && (
                    <circle
                      r={isHighlighted ? 15 : 12}
                      fill={riskColor}
                      fillOpacity={0.35}
                      pointerEvents="none"
                    />
                  )}

                  {/* Anillo de selección interactiva si está activa y tiene datos */}
                  {isHighlighted && hasActiveRisk && (
                    <circle
                      r={18}
                      className="fill-none stroke-blue-400 stroke-2 animate-pulse pointer-events-none"
                    />
                  )}

                  {/* PULSO DE RIESGO: Señal visual de prioridad de vigilancia ÚNICAMENTE para Muy alto */}
                  {isMuyAlto && (
                    <circle
                      r={15}
                      className="fill-none stroke-risk-very-high stroke-1 animate-surveillance-pulse pointer-events-none"
                    />
                  )}

                  {/* Halo estático para nivel Alto */}
                  {isAlto && !isMuyAlto && (
                    <circle
                      r={11}
                      className="fill-risk-high/20 stroke-risk-high/40 stroke-1 pointer-events-none"
                    />
                  )}

                  {/* Anillo concéntrico blanco intermedio (Diana / Bullseye) */}
                  <circle
                    r={isHighlighted && hasActiveRisk ? 8.5 : 7}
                    fill="none"
                    stroke={hasActiveRisk ? "#ffffff" : "#94a3b8"}
                    strokeWidth={hasActiveRisk ? 1.8 : 1}
                    filter="url(#marker-shadow)"
                    opacity={hasActiveRisk ? 1 : 0.4}
                    pointerEvents="none"
                  />

                  {/* Marcador Base de Alto Contraste con Sombra Cartográfica */}
                  <circle
                    r={isHighlighted && hasActiveRisk ? 6 : (hasActiveRisk ? 5 : 4)}
                    className={`${fillClass} transition-all duration-200`}
                    fill={riskColor}
                    opacity={hasActiveRisk ? 1 : 0.45}
                    stroke="#ffffff"
                    strokeWidth={hasActiveRisk ? 1.2 : 0.8}
                    filter="url(#marker-shadow)"
                  />

                  {/* Punto reflectivo central para máxima legibilidad */}
                  {hasActiveRisk && (
                    <circle r={isHighlighted ? 2.2 : 1.7} fill="#ffffff" pointerEvents="none" />
                  )}

                  {/* Etiqueta tipográfica en blanco nítido con sombra oscura de alto contraste (controlada por zoom y anti-colisión) */}
                  {showLabels && visibleLabels.has(loc.id) && (() => {
                    const zScale = 1 / Math.pow(Math.max(position.zoom, 1), 0.72);
                    return (
                      <text
                        textAnchor={labelConfig.anchor}
                        dx={labelConfig.dx * zScale}
                        dy={labelConfig.dy * zScale}
                        className={`font-bold fill-white select-none pointer-events-none tracking-tight ${
                          !hasActiveRisk ? "opacity-35" : ""
                        }`}
                        style={{
                          fontSize: `${(11 * zScale).toFixed(1)}px`,
                          paintOrder: "stroke fill",
                          stroke: "rgba(15, 23, 42, 0.95)",
                          strokeWidth: `${(3 * zScale).toFixed(1)}px`,
                          strokeLinejoin: "round",
                          strokeLinecap: "round",
                          filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.9))",
                        }}
                      >
                        {loc.nombre}
                      </text>
                    );
                  })()}
                </Marker>
              );
            })}

            {/* 7. Sello Cartográfico Oficial en Esquina Inferior Izquierda (Solo en Modo Relieve) */}
            {modoVisual === "relieve" && (
              <g className="select-none pointer-events-none">
                <rect
                  x={frameCoords.frameX1 + 10}
                  y={frameCoords.frameY2 - 38}
                  width={220}
                  height={30}
                  rx={3}
                  className="fill-white/95 stroke-slate-300"
                  strokeWidth={0.8}
                />
                <text x={frameCoords.frameX1 + 18} y={frameCoords.frameY2 - 26} className="text-[9px] font-bold fill-slate-800">
                  Fuente: PISCO v2.1 — SENAMHI | Red ANDES CLIMA
                </text>
                <text x={frameCoords.frameX1 + 18} y={frameCoords.frameY2 - 15} className="text-[8px] fill-slate-500">
                  Ref: 1981 - 2026 · Calibración espacial determinística
                </text>
              </g>
            )}
          </ZoomableGroup>
        </ComposableMap>

        {/* 3. Leyenda Flotante Integrada con Niveles y Acciones Orientativas */}
        {!compacto && (
          <div className="absolute bottom-4 left-4 z-20 flex flex-col gap-2.5 pointer-events-none select-none no-print">
            {/* Tarjeta flotante glassmórfica oscura de niveles de riesgo y acción operativa */}
            <div className="flex flex-col gap-2 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700/60 p-3 shadow-2xl min-w-[210px]">
              <div className="flex items-center justify-between gap-2 border-b border-slate-700/60 pb-1.5">
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-slate-100 uppercase tracking-wider">Nivel y Acción</span>
                  <span className="text-[8.5px] text-slate-400 font-medium">
                    {fenomenoSeleccionado === "Sequías"
                      ? `Ventana ${droughtWindowDays} días · ERA5`
                      : "Pico crítico · Horizonte 7 días"}
                  </span>
                </div>
                <span className="rounded bg-slate-800 border border-slate-600/60 px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-200">
                  {fenomenoSeleccionado === "Todos" ? "Riesgo Dominante" : fenomenoSeleccionado}
                </span>
              </div>

              <div className="flex flex-col gap-1.5 text-[10.5px]">
                {/* Muy alto */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-[#ef4444] shadow-xs shrink-0" />
                    <span className="font-semibold text-red-200">Muy alto</span>
                  </div>
                  <span className="text-slate-400 text-[9.5px]">Acción prioritaria</span>
                </div>
                {/* Alto */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-[#ea580c] shadow-xs shrink-0" />
                    <span className="font-semibold text-orange-200">Alto</span>
                  </div>
                  <span className="text-slate-400 text-[9.5px]">Vigilancia cercana</span>
                </div>
                {/* Moderado */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-[#eab308] shadow-xs shrink-0" />
                    <span className="font-semibold text-yellow-200">Moderado</span>
                  </div>
                  <span className="text-slate-400 text-[9.5px]">Atención preventiva</span>
                </div>
                {/* Normal / Favorable */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-[#84cc16] shadow-xs shrink-0" />
                    <span className="font-semibold text-emerald-200">Bajo · Muy bajo</span>
                  </div>
                  <span className="text-slate-400 text-[9.5px]">Normal / Favorable</span>
                </div>
                {/* Sin monitoreo en piloto */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-slate-500/40 border border-slate-400/30 shrink-0" />
                    <span className="text-slate-300 font-medium text-[9.5px]">Sin monitoreo en piloto</span>
                  </div>
                  <span className="text-slate-500 text-[9px]">Fondo neutro</span>
                </div>
              </div>

              {/* Gobernanza del Pulso */}
              <div className="pt-1.5 border-t border-slate-700/60 flex items-center gap-1.5 text-[9px] text-slate-400 leading-tight">
                <span className="size-1.5 rounded-full bg-risk-very-high animate-surveillance-pulse shrink-0" />
                <span>
                  <strong className="text-slate-200">Pulso:</strong> Prioridad de vigilancia (Riesgo ≠ Alerta oficial emitida)
                </span>
              </div>
            </div>

            {/* Barra de escala cartográfica gráfica (0 - 100 - 200 km) */}
            <div className="flex flex-col gap-0.5 text-white/95 text-[10px] pl-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              <div className="flex justify-between w-32 px-0.5 font-bold text-[9px]">
                <span>0</span>
                <span>100</span>
                <span>200 km</span>
              </div>
              <div className="relative h-1.5 w-32 border-b border-l border-r border-white/90">
                <div className="absolute top-0 left-1/2 h-full w-px bg-white/90 -translate-x-1/2" />
              </div>
            </div>
          </div>
        )}

        {/* 4. Tooltip Operativo Flotante de Dos Niveles */}
        {tooltip && (
          <div
            className="pointer-events-none absolute z-30 flex flex-col gap-1.5 rounded-lg border border-border bg-popover/95 p-3 text-popover-foreground shadow-xl backdrop-blur-xs transition-opacity duration-150 max-w-64"
            style={{
              left: `${Math.min(Math.max(tooltip.x + 12, 10), mapWidth - 260)}px`,
              top: `${Math.min(Math.max(tooltip.y - 12, 10), mapHeight - 160)}px`,
            }}
          >
            {/* Cabecera del Tooltip */}
            <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-1.5">
              <div className="flex flex-col">
                <span className="font-bold text-sm leading-tight text-foreground">{tooltip.loc.nombre}</span>
                <span className="text-[10.5px] text-muted-foreground">{tooltip.loc.departamento}</span>
              </div>
              <span
                className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                  tooltip.nivel === "Muy alto"
                    ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                    : tooltip.nivel === "Alto"
                    ? "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300"
                    : tooltip.nivel === "Moderado"
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                    : tooltip.nivel === "Bajo" || tooltip.nivel === "Muy bajo"
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {tooltip.nivel}
              </span>
            </div>

            {/* Fila Operativa: Fenómeno Evaluado */}
            <div className="flex items-center justify-between text-xs pt-0.5">
              <span className="text-[11px] text-muted-foreground">Fenómeno evaluado:</span>
              <span className="text-[11px] font-bold text-foreground flex items-center gap-1">
                {tooltip.fenomeno === "Heladas" ? (
                  <>
                    <Thermometer className="size-3 text-cyan-600" /> ❄ Heladas
                  </>
                ) : tooltip.fenomeno === "Lluvias" || tooltip.fenomeno === "Lluvias intensas" ? (
                  <>
                    <CloudRain className="size-3 text-blue-600" /> 🌧 Lluvias
                  </>
                ) : tooltip.fenomeno === "Viento" ? (
                  <>
                    <Wind className="size-3 text-teal-600" /> 💨 Viento
                  </>
                ) : (
                  tooltip.fenomeno
                )}
              </span>
            </div>

            {/* Paráfrasis Operativa Meteorológica */}
            {tooltip.parafrasis && (
              <div className="rounded-md bg-secondary/80 p-2 text-[11px] font-medium text-foreground leading-snug">
                {tooltip.parafrasis}
              </div>
            )}

            {/* Contexto Temporal Conciso */}
            {tooltip.fechaTexto && (
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Calendar className="size-3 text-brand-blue shrink-0" />
                <span className="font-medium text-foreground truncate">{tooltip.fechaTexto}</span>
              </div>
            )}

            {/* Acción de Clic hacia la Ficha Técnica */}
            <div className="border-t border-border/50 pt-1.5 flex items-center justify-between text-[10px] text-brand-blue font-semibold">
              <span>Ver análisis agronómico</span>
              <span>Clic para abrir →</span>
            </div>
          </div>
        )}

        {/* Tarjeta flotante de Departamento seleccionado (Capa A Coroplética) */}
        {selectedDepartment && (
          <div className="absolute bottom-4 right-4 z-30 max-w-[270px] rounded-xl bg-slate-900/95 text-white border border-slate-700 p-3.5 shadow-2xl space-y-2 pointer-events-auto">
            <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1.5">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-sky-300 font-bold block">
                  Unidad Territorial
                </span>
                <strong className="text-sm font-black">{selectedDepartment.depName}</strong>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDepartment(null)}
                className="text-xs text-slate-400 hover:text-white px-1.5 py-0.5 rounded cursor-pointer"
                aria-label="Cerrar detalle departamental"
              >
                ✕
              </button>
            </div>
            <div className="text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Criticidad ({fenomenoSeleccionado}):</span>
                <strong className="text-white">{selectedDepartment.maxNivel}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Oficinas monitoreadas:</span>
                <strong className="text-white">{selectedDepartment.monitoredCount}</strong>
              </div>
              <p className="text-[10.5px] text-slate-400 pt-1 border-t border-slate-800 leading-snug">
                Metodología: Agregación por máxima criticidad registrada en oficinas monitoreadas del departamento.
              </p>
            </div>
          </div>
        )}
      </div>


    </div>
  );
}

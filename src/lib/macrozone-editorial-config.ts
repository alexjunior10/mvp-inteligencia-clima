/**
 * Configuración Editorial Territorial por Macrozona — ANDES CLIMA (Fase B)
 *
 * Independiente de `ClimateRiskEngine` (no altera umbrales, puntajes ni ponderaciones).
 * Define:
 * 1. Las prioridades editoriales iniciales por macrozona.
 * 2. La matriz auditable de correspondencia de las 29 localidades únicas registradas,
 *    conservando sustentos geográficos reales (departamento, provincia, zona en BD, altitud)
 *    y señalando explícitamente las localidades con asignación o altitud pendiente de validación.
 * 3. Los estados epistémicos obligatorios para no mezclar observaciones, pronósticos,
 *    anomalías históricas, criticidad calculada, sin datos y no calibrado.
 */

import type { PhenomenonName } from "./boletin-contract-v2";

export type MacrozonaEditorialId = "sur_altoandino" | "centro" | "norte";

export type EstadoEpistemicoDato =
  | "OBSERVADO"
  | "PRONOSTICADO"
  | "ANOMALIA_HISTORICA"
  | "CRITICIDAD_CALCULADA"
  | "SIN_DATOS"
  | "NO_CALIBRADO";

export type EstadoAsignacionMacrozona = "confirmada" | "pendiente_confirmacion";

export interface MacrozonaEditorialConfig {
  id: MacrozonaEditorialId;
  nombre: string;
  etiquetaCorta: string;
  fenomenosPrioritarios: PhenomenonName[];
  enfoqueNarrativo: string;
  departamentosReferencia: string[];
}

export interface LocalidadMacrozonaMapping {
  localidadId: string;
  nombre: string;
  departamento: string;
  provincia: string;
  macrozonaId: MacrozonaEditorialId;
  estadoAsignacion: EstadoAsignacionMacrozona;
  evaluaHeladasAltoandinas: boolean;
  fenomenosCobertura: PhenomenonName[];
  sustentoTerritorial: string;
  observacionValidacion?: string;
}

export const MACROZONAS_EDITORIALES_CONFIG: Record<MacrozonaEditorialId, MacrozonaEditorialConfig> = {
  sur_altoandino: {
    id: "sur_altoandino",
    nombre: "Sur Altoandino",
    etiquetaCorta: "Sur Altoandino",
    fenomenosPrioritarios: ["Lluvias", "Sequías"],
    enfoqueNarrativo:
      "Comportamiento de precipitaciones previstas, déficit o exceso hídrico respecto a la normal histórica (30/60/90d), persistencia de sequía y perspectivas agropecuarias.",
    departamentosReferencia: ["Puno", "Cusco"],
  },
  centro: {
    id: "centro",
    nombre: "Centro",
    etiquetaCorta: "Centro",
    fenomenosPrioritarios: ["Lluvias"],
    enfoqueNarrativo:
      "Acumulados de precipitación, distribución entre valles interandinos y selva central, episodios intensos y seguimiento de localidades expuestas (incluyendo heladas donde aplique).",
    departamentosReferencia: ["Junín", "Pasco", "Huánuco", "Huancavelica", "Ayacucho"],
  },
  norte: {
    id: "norte",
    nombre: "Norte",
    etiquetaCorta: "Norte",
    fenomenosPrioritarios: ["Lluvias"],
    enfoqueNarrativo:
      "Precipitaciones previstas, acumulados a 14 días, diferencias territoriales y seguimiento preventivo de zonas expuestas.",
    departamentosReferencia: ["Cajamarca"],
  },
};

export const EJE_HELADAS_ALTOANDINAS_CONFIG = {
  id: "heladas_altoandinas" as const,
  nombre: "Localidades altoandinas con evaluación de heladas",
  fenomenosPrioritarios: ["Heladas"] as PhenomenonName[],
  enfoqueNarrativo:
    "Descensos térmicos nocturnos, exposición territorial por encima de 3,000 m s. n. m. y medidas preventivas para cultivos y ganado.",
  localidadesIds: [
    "los_morochucos",
    "pampas",
    "jauja",
    "tarma",
    "asillo",
    "ayaviri",
    "azangaro",
  ],
};

/**
 * Matriz auditable de las 29 localidades únicas de ANDES CLIMA.
 * Contrastada contra `public.localidades` (17 activas) + `DROUGHT_ERA5_DATA` (15 calibradas, 3 compartidas).
 */
export const MATRIZ_TERRITORIAL_29_LOCALIDADES: Record<string, LocalidadMacrozonaMapping> = {
  // --- NORTE (2 localidades) ---
  jaen: {
    localidadId: "jaen",
    nombre: "Jaén",
    departamento: "Cajamarca",
    provincia: "Jaén",
    macrozonaId: "norte",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Lluvias"],
    sustentoTerritorial: "BD localidades: zona='Norte', Cajamarca (-5.6883, -78.7917).",
    observacionValidacion: "altitud_msnm nula en BD (Pendiente de validación).",
  },
  san_miguel: {
    localidadId: "san_miguel",
    nombre: "San Miguel",
    departamento: "Cajamarca",
    provincia: "San Miguel",
    macrozonaId: "norte",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Lluvias"],
    sustentoTerritorial: "BD localidades: zona='Norte', Cajamarca (-6.9931, -78.8356).",
    observacionValidacion: "altitud_msnm nula en BD (Pendiente de validación).",
  },

  // --- CENTRO (11 confirmadas + 1 en transición pendiente de confirmación) ---
  pampas: {
    localidadId: "pampas",
    nombre: "Pampas",
    departamento: "Huancavelica",
    provincia: "Tayacaja",
    macrozonaId: "centro",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: true,
    fenomenosCobertura: ["Lluvias", "Heladas"],
    sustentoTerritorial: "BD localidades: zona='Centro', Huancavelica, 3260 m s. n. m.",
  },
  jauja: {
    localidadId: "jauja",
    nombre: "Jauja",
    departamento: "Junín",
    provincia: "Jauja",
    macrozonaId: "centro",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: true,
    fenomenosCobertura: ["Lluvias", "Heladas"],
    sustentoTerritorial: "BD localidades: zona='Centro', Junín, 3406 m s. n. m.",
  },
  tarma: {
    localidadId: "tarma",
    nombre: "Tarma",
    departamento: "Junín",
    provincia: "Tarma",
    macrozonaId: "centro",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: true,
    fenomenosCobertura: ["Lluvias", "Heladas"],
    sustentoTerritorial: "BD localidades: zona='Centro', Junín, 3051 m s. n. m.",
  },
  chanchamayo: {
    localidadId: "chanchamayo",
    nombre: "Chanchamayo",
    departamento: "Junín",
    provincia: "Chanchamayo",
    macrozonaId: "centro",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Lluvias"],
    sustentoTerritorial: "BD localidades: zona='Selva Central', Junín, 751 m s. n. m.",
  },
  pichanaki: {
    localidadId: "pichanaki",
    nombre: "Pichanaki",
    departamento: "Junín",
    provincia: "Chanchamayo",
    macrozonaId: "centro",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Lluvias"],
    sustentoTerritorial: "BD localidades: zona='Selva Central', Junín, 525 m s. n. m.",
  },
  satipo: {
    localidadId: "satipo",
    nombre: "Satipo",
    departamento: "Junín",
    provincia: "Satipo",
    macrozonaId: "centro",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Lluvias"],
    sustentoTerritorial: "BD localidades: zona='Selva Central', Junín, 632 m s. n. m.",
  },
  pangoa: {
    localidadId: "pangoa",
    nombre: "Pangoa",
    departamento: "Junín",
    provincia: "Satipo",
    macrozonaId: "centro",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Lluvias"],
    sustentoTerritorial: "BD localidades: zona='Selva Central', Junín, 650 m s. n. m.",
  },
  oxapampa: {
    localidadId: "oxapampa",
    nombre: "Oxapampa",
    departamento: "Pasco",
    provincia: "Oxapampa",
    macrozonaId: "centro",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Lluvias"],
    sustentoTerritorial: "BD localidades: zona='Selva Central', Pasco, 1814 m s. n. m.",
  },
  villa_rica: {
    localidadId: "villa_rica",
    nombre: "Villa Rica",
    departamento: "Pasco",
    provincia: "Oxapampa",
    macrozonaId: "centro",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Lluvias"],
    sustentoTerritorial: "BD localidades: zona='Selva Central', Pasco, 1467 m s. n. m.",
  },
  aucayacu: {
    localidadId: "aucayacu",
    nombre: "Aucayacu",
    departamento: "Huánuco",
    provincia: "Leoncio Prado",
    macrozonaId: "centro",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Lluvias"],
    sustentoTerritorial: "BD localidades: zona='Centro Oriente', Huánuco (-8.9324, -76.1051).",
    observacionValidacion: "altitud_msnm nula en BD (Pendiente de validación).",
  },
  panao: {
    localidadId: "panao",
    nombre: "Panao",
    departamento: "Huánuco",
    provincia: "Pachitea",
    macrozonaId: "centro",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Lluvias"],
    sustentoTerritorial: "BD localidades: zona='Centro Oriente', Huánuco (-9.8975, -75.9942).",
    observacionValidacion: "altitud_msnm nula en BD (Pendiente de validación).",
  },
  los_morochucos: {
    localidadId: "los_morochucos",
    nombre: "Los Morochucos",
    departamento: "Ayacucho",
    provincia: "Cangallo",
    macrozonaId: "centro",
    estadoAsignacion: "pendiente_confirmacion",
    evaluaHeladasAltoandinas: true,
    fenomenosCobertura: ["Lluvias", "Heladas"],
    sustentoTerritorial:
      "BD localidades: zona='Ayacucho' (3327 m s. n. m.), sin serie ERA5 de Sequías y con par Lluvias+Heladas análogo a Huancavelica.",
    observacionValidacion:
      "Asignación provisional a Centro (transición Centro-Sur / Ayacucho); pendiente confirmación editorial si debe agruparse en Centro o Sur Altoandino.",
  },

  // --- SUR ALTOANDINO (15 localidades: 10 Puno + 5 Cusco) ---
  asillo: {
    localidadId: "asillo",
    nombre: "Asillo",
    departamento: "Puno",
    provincia: "Azángaro",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: true,
    fenomenosCobertura: ["Heladas", "Sequías"],
    sustentoTerritorial: "BD localidades + ERA5: Puno (Azángaro), 3909 m s. n. m.",
  },
  azangaro: {
    localidadId: "azangaro",
    nombre: "Azángaro",
    departamento: "Puno",
    provincia: "Azángaro",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: true,
    fenomenosCobertura: ["Heladas", "Sequías"],
    sustentoTerritorial: "BD localidades + ERA5: Puno (Azángaro), 3860 m s. n. m.",
  },
  ayaviri: {
    localidadId: "ayaviri",
    nombre: "Ayaviri",
    departamento: "Puno",
    provincia: "Melgar",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: true,
    fenomenosCobertura: ["Heladas", "Sequías"],
    sustentoTerritorial: "BD localidades + ERA5: Puno (Melgar), 3910 m s. n. m.",
  },
  coasa: {
    localidadId: "coasa",
    nombre: "Coasa",
    departamento: "Puno",
    provincia: "Carabaya",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Sequías"],
    sustentoTerritorial: "Serie ERA5 calibrada: Puno (Carabaya), 3775 m s. n. m.",
  },
  huancane: {
    localidadId: "huancane",
    nombre: "Huancané",
    departamento: "Puno",
    provincia: "Huancané",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Sequías"],
    sustentoTerritorial: "Serie ERA5 calibrada: Puno (Huancané), 3841 m s. n. m.",
  },
  macusani: {
    localidadId: "macusani",
    nombre: "Macusani",
    departamento: "Puno",
    provincia: "Carabaya",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Sequías"],
    sustentoTerritorial: "Serie ERA5 calibrada: Puno (Carabaya), 4315 m s. n. m.",
  },
  moho: {
    localidadId: "moho",
    nombre: "Moho",
    departamento: "Puno",
    provincia: "Moho",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Sequías"],
    sustentoTerritorial: "Serie ERA5 calibrada: Puno (Moho), 3840 m s. n. m.",
  },
  putina: {
    localidadId: "putina",
    nombre: "Putina",
    departamento: "Puno",
    provincia: "San Antonio de Putina",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Sequías"],
    sustentoTerritorial: "Serie ERA5 calibrada: Puno (San Antonio de Putina), 3878 m s. n. m.",
  },
  sandia: {
    localidadId: "sandia",
    nombre: "Sandia",
    departamento: "Puno",
    provincia: "Sandia",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "pendiente_confirmacion",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Sequías"],
    sustentoTerritorial: "Serie ERA5 calibrada: Puno (Sandia), 2178 m s. n. m.",
    observacionValidacion:
      "Pertenece administrativamente a Puno con serie ERA5 activa, pero su altitud (2178 m s. n. m.) corresponde a valle/vertiente oriental; pendiente confirmar si mantiene agrupación Sur Altoandino.",
  },
  taraco: {
    localidadId: "taraco",
    nombre: "Taraco",
    departamento: "Puno",
    provincia: "Huancané",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Sequías"],
    sustentoTerritorial: "Serie ERA5 calibrada: Puno (Huancané), 3825 m s. n. m.",
  },
  espinar: {
    localidadId: "espinar",
    nombre: "Espinar",
    departamento: "Cusco",
    provincia: "Espinar",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Sequías"],
    sustentoTerritorial: "Serie ERA5 calibrada: Cusco (Espinar), 3928 m s. n. m.",
  },
  livitaca: {
    localidadId: "livitaca",
    nombre: "Livitaca",
    departamento: "Cusco",
    provincia: "Chumbivilcas",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Sequías"],
    sustentoTerritorial: "Serie ERA5 calibrada: Cusco (Chumbivilcas), 3752 m s. n. m.",
  },
  ocongate: {
    localidadId: "ocongate",
    nombre: "Ocongate",
    departamento: "Cusco",
    provincia: "Quispicanchi",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Sequías"],
    sustentoTerritorial: "Serie ERA5 calibrada: Cusco (Quispicanchi), 3533 m s. n. m.",
  },
  santo_tomas: {
    localidadId: "santo_tomas",
    nombre: "Santo Tomás",
    departamento: "Cusco",
    provincia: "Chumbivilcas",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Sequías"],
    sustentoTerritorial: "Serie ERA5 calibrada: Cusco (Chumbivilcas), 3660 m s. n. m.",
  },
  sicuani: {
    localidadId: "sicuani",
    nombre: "Sicuani",
    departamento: "Cusco",
    provincia: "Canchis",
    macrozonaId: "sur_altoandino",
    estadoAsignacion: "confirmada",
    evaluaHeladasAltoandinas: false,
    fenomenosCobertura: ["Sequías"],
    sustentoTerritorial: "Serie ERA5 calibrada: Cusco (Canchis), 3550 m s. n. m.",
  },
};

/**
 * Resuelve la macrozona editorial de una localidad consultando primero la matriz explícita
 * y dejando registro si no estuviese mapeada, sin inventar clasificaciones silenciosas.
 */
export function resolveMacrozonaEditorial(localidad: {
  id: string;
  departamento?: string | null | undefined;
  zona?: string | null | undefined;
}): {
  macrozonaId: MacrozonaEditorialId;
  estadoAsignacion: EstadoAsignacionMacrozona;
  evaluaHeladasAltoandinas: boolean;
  observacionValidacion?: string;
} {
  const key = localidad.id.toLowerCase().trim();
  const explicit = MATRIZ_TERRITORIAL_29_LOCALIDADES[key];
  if (explicit) {
    return {
      macrozonaId: explicit.macrozonaId,
      estadoAsignacion: explicit.estadoAsignacion,
      evaluaHeladasAltoandinas: explicit.evaluaHeladasAltoandinas,
      ...(explicit.observacionValidacion ? { observacionValidacion: explicit.observacionValidacion } : {}),
    };
  }

  const d = (localidad.departamento || "").toLowerCase();
  const z = (localidad.zona || "").toLowerCase();
  if (z.includes("norte") || d.includes("cajamarca") || d.includes("piura") || d.includes("amazonas")) {
    return {
      macrozonaId: "norte",
      estadoAsignacion: "pendiente_confirmacion",
      evaluaHeladasAltoandinas: false,
      observacionValidacion: "Localidad no listada en matriz base de 29; asignación preliminar por departamento/zona.",
    };
  }
  if (d.includes("puno") || d.includes("cusco")) {
    return {
      macrozonaId: "sur_altoandino",
      estadoAsignacion: "pendiente_confirmacion",
      evaluaHeladasAltoandinas: false,
      observacionValidacion: "Localidad no listada en matriz base de 29; asignación preliminar por departamento.",
    };
  }
  return {
    macrozonaId: "centro",
    estadoAsignacion: "pendiente_confirmacion",
    evaluaHeladasAltoandinas: false,
    observacionValidacion: "Localidad sin asignación confirmada en matriz base de 29.",
  };
}

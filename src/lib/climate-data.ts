export type OfficialRiskLevel = "Muy bajo" | "Bajo" | "Moderado" | "Alto" | "Muy alto";

export type RiskLevel =
  | OfficialRiskLevel
  | "Medio"
  | "Sin datos"
  | "No calibrado"
  | "Datos insuficientes"
  | "Regla no calibrada"
  | "Información no disponible";

export type RiskStatus =
  | "Evaluación oficial"
  | "Evaluación en calibración"
  | "Alerta activa"
  | "En evaluación"
  | "Información no disponible para evaluar"
  | "Información insuficiente"
  | "Cálculo oficial"
  | "Cálculo preliminar"
  | "Alerta oficial"
  | "Regla no calibrada"
  | "Datos insuficientes"
  | "Información no disponible";

export type Macroregion = "Altoandino" | "Costa" | "Selva";

export type Localidad = {
  id: string;
  nombre: string;
  region: string;
  provincia?: string;
  macroregion: Macroregion;
  oficina: string;
  lat: number;
  lng: number;
  altitud_msnm?: number | null;
};

export type Fuente = {
  id: string;
  nombre: string;
  tipo: string;
  metodo: string;
  ultimaActualizacion: string;
  estado: "Activo" | "Degradado" | "Inactivo";
  registros: number;
  descripcion: string;
};

export type MatrizFila = {
  id: string;
  localidad: string;
  fenomeno: string;
  variable: string;
  valor: string;
  horizonte: string;
  regla: string;
  nivel: RiskLevel;
};

export type Alerta = {
  id: string;
  localidad: string;
  fenomeno: string;
  nivel: RiskLevel;
  horizonte: string;
  indicador: string;
  deteccion: string;
  fuente: string;
  explicacion: string;
  estado: "Nueva" | "Vigente" | "En seguimiento" | "Cerrada" | "Alerta activa";
  nuevaDesdeUltimoBoletin: boolean;
};

export type ReglaDecision = {
  id: string;
  fenomeno: string;
  variable: string;
  muyAlto?: string;
  alto: string;
  moderado: string;
  medio?: string;
  bajo: string;
  muyBajo?: string;
  fuente: string;
};

export type RolInstitucional = "Asesor de Negocios (ADN)" | "Jefe de Agencia" | "Productos y Riesgos" | "Administrador";

export const USUARIO = {
  nombre: "Alex Ojeda",
  cargo: "Inteligencia de Negocios Agropecuario",
  rol: "Asesor de Negocios (ADN)" as RolInstitucional,
  iniciales: "AO",
};

export const ULTIMA_ACTUALIZACION = "30/09/2026 07:30";
export const PROXIMO_BOLETIN = "01/10/2026";

/**
 * 11 Localidades Piloto Oficiales de ANDES CLIMA
 * Pampas pertenece estrictamente a Huancavelica (Tayacaja).
 * V1/V2: Datos de cartera y clientes NO se muestran en interfaz operativa.
 */
export const LOCALIDADES: Localidad[] = [
  { id: "ayaviri", nombre: "Ayaviri", region: "Puno", provincia: "Melgar", macroregion: "Altoandino", oficina: "Oficina Ayaviri", lat: -14.88194, lng: -70.59000 },
  { id: "azangaro", nombre: "Azángaro", region: "Puno", provincia: "Azángaro", macroregion: "Altoandino", oficina: "Oficina Azángaro", lat: -14.9097, lng: -70.1972 },
  { id: "asillo", nombre: "Asillo", region: "Puno", provincia: "Azángaro", macroregion: "Altoandino", oficina: "Oficina Asillo", lat: -14.7928, lng: -70.3561 },
  { id: "los_morochucos", nombre: "Los Morochucos", region: "Ayacucho", provincia: "Cangallo", macroregion: "Altoandino", oficina: "Oficina Los Morochucos", lat: -13.5568, lng: -74.1955 },
  { id: "pampas", nombre: "Pampas", region: "Huancavelica", provincia: "Tayacaja", macroregion: "Altoandino", oficina: "Oficina Pampas", lat: -12.3989, lng: -74.8667 },
  { id: "jauja", nombre: "Jauja", region: "Junín", provincia: "Jauja", macroregion: "Altoandino", oficina: "Oficina Jauja", lat: -11.7056, lng: -75.5183 },
  { id: "tarma", nombre: "Tarma", region: "Junín", provincia: "Tarma", macroregion: "Altoandino", oficina: "Oficina Tarma", lat: -11.4167, lng: -75.6833 },
  { id: "panao", nombre: "Panao", region: "Huánuco", provincia: "Pachitea", macroregion: "Altoandino", oficina: "Oficina Panao", lat: -9.8975, lng: -75.9942 },
  { id: "aucayacu", nombre: "Aucayacu", region: "Huánuco", provincia: "Leoncio Prado", macroregion: "Selva", oficina: "Oficina Aucayacu", lat: -8.9324, lng: -76.1051 },
  { id: "jaen", nombre: "Jaén", region: "Cajamarca", provincia: "Jaén", macroregion: "Selva", oficina: "Oficina Jaén", lat: -5.6883, lng: -78.7917 },
  { id: "san_miguel", nombre: "San Miguel", region: "Cajamarca", provincia: "San Miguel", macroregion: "Altoandino", oficina: "EOB San Miguel", lat: -6.9931, lng: -78.8356 },
];

export const FUENTES: Fuente[] = [
  {
    id: "open-meteo",
    nombre: "Open-Meteo",
    tipo: "Servicio meteorológico continuo",
    metodo: "Actualización automática",
    ultimaActualizacion: "Actualización horaria continua",
    estado: "Activo",
    registros: 15360,
    descripcion: "Pronóstico horario y diario de 7 días para las 11 localidades piloto.",
  },
  {
    id: "senamhi",
    nombre: "SENAMHI",
    tipo: "Boletín institucional oficial",
    metodo: "Avisos y pronósticos",
    ultimaActualizacion: "29/09/2026",
    estado: "Activo",
    registros: 148,
    descripcion: "Avisos meteorológicos, escenarios de heladas y pronóstico estacional.",
  },
  {
    id: "enfen",
    nombre: "ENFEN",
    tipo: "Comunicado oficial público",
    metodo: "Seguimiento quincenal",
    ultimaActualizacion: "15/09/2026",
    estado: "Activo",
    registros: 12,
    descripcion: "Monitoreo oficial de condiciones El Niño / La Niña y temperaturas marinas.",
  },
  {
    id: "cenepred",
    nombre: "CENEPRED",
    tipo: "Escenarios de riesgo distrital",
    metodo: "Coberturas periódicas",
    ultimaActualizacion: "20/09/2026",
    estado: "Activo",
    registros: 64,
    descripcion: "Escenarios de susceptibilidad por heladas y lluvias a nivel distrital.",
  },
  {
    id: "indeci",
    nombre: "INDECI",
    tipo: "Reportes de emergencia",
    metodo: "Consolidado situacional",
    ultimaActualizacion: "28/09/2026",
    estado: "Activo",
    registros: 96,
    descripcion: "Emergencias declaradas y registros de eventos climáticos severos.",
  },
  {
    id: "midagri",
    nombre: "MIDAGRI",
    tipo: "Información agropecuaria",
    metodo: "Estadística sectorial",
    ultimaActualizacion: "25/09/2026",
    estado: "Activo",
    registros: 210,
    descripcion: "Calendario de siembras, superficie de campaña y fenología de cultivos.",
  },
];

/**
 * Matriz descriptiva territorial correspondiente a las 11 localidades piloto.
 * Escala oficial de 5 niveles.
 */
export const MATRIZ: MatrizFila[] = [
  { id: "m1", localidad: "Ayaviri", fenomeno: "Heladas", variable: "Temperatura mínima", valor: "-2.1 °C", horizonte: "3 días", regla: "Tmin < -0.8 °C", nivel: "Alto" },
  { id: "m2", localidad: "Azángaro", fenomeno: "Heladas", variable: "Temperatura mínima", valor: "-1.5 °C", horizonte: "3 días", regla: "Tmin < -0.8 °C", nivel: "Alto" },
  { id: "m3", localidad: "Asillo", fenomeno: "Heladas", variable: "Temperatura mínima", valor: "-0.2 °C", horizonte: "3 días", regla: "-0.8 ≤ Tmin < 0.4 °C", nivel: "Moderado" },
  { id: "m4", localidad: "Los Morochucos", fenomeno: "Heladas", variable: "Temperatura mínima", valor: "1.2 °C", horizonte: "3 días", regla: "0.4 ≤ Tmin < 1.8 °C", nivel: "Moderado" },
  { id: "m5", localidad: "Pampas", fenomeno: "Lluvias intensas", variable: "Precipitación acumulada", valor: "42.5 mm", horizonte: "5 días", regla: "35 ≤ PP < 55 mm", nivel: "Moderado" },
  { id: "m6", localidad: "Jauja", fenomeno: "Lluvias intensas", variable: "Precipitación acumulada", valor: "28.0 mm", horizonte: "5 días", regla: "PP < 30 mm", nivel: "Bajo" },
  { id: "m7", localidad: "Tarma", fenomeno: "Lluvias intensas", variable: "Precipitación acumulada", valor: "31.2 mm", horizonte: "5 días", regla: "30 ≤ PP < 50 mm", nivel: "Moderado" },
  { id: "m8", localidad: "Panao", fenomeno: "Lluvias intensas", variable: "Precipitación acumulada", valor: "68.4 mm", horizonte: "4 días", regla: "PP ≥ 60 mm", nivel: "Alto" },
  { id: "m9", localidad: "Aucayacu", fenomeno: "Lluvias intensas", variable: "Precipitación acumulada", valor: "85.0 mm", horizonte: "4 días", regla: "PP ≥ 75 mm", nivel: "Muy alto" },
  { id: "m10", localidad: "Jaén", fenomeno: "Déficit hídrico", variable: "Días sin lluvia", valor: "12 días", horizonte: "10 días", regla: "10 ≤ Días < 18", nivel: "Moderado" },
  { id: "m11", localidad: "San Miguel", fenomeno: "Lluvias intensas", variable: "Precipitación acumulada", valor: "22.0 mm", horizonte: "5 días", regla: "PP < 35 mm", nivel: "Bajo" },
];

export const REGLAS: ReglaDecision[] = [
  {
    id: "r1",
    fenomeno: "Heladas",
    variable: "Temperatura mínima nocturna (Tmin)",
    muyAlto: "Tmin < -2.7 °C",
    alto: "-2.7 ≤ Tmin < -0.8 °C",
    moderado: "-0.8 ≤ Tmin < 0.4 °C",
    medio: "-0.8 ≤ Tmin < 0.4 °C",
    bajo: "0.4 ≤ Tmin < 1.8 °C",
    muyBajo: "Tmin ≥ 1.8 °C",
    fuente: "SENAMHI + Modelo de calibración Altiplano",
  },
  {
    id: "r2",
    fenomeno: "Lluvias intensas",
    variable: "Precipitación acumulada 5 días",
    muyAlto: "PP ≥ 80 mm",
    alto: "55 ≤ PP < 80 mm",
    moderado: "35 ≤ PP < 55 mm",
    medio: "35 ≤ PP < 55 mm",
    bajo: "20 ≤ PP < 35 mm",
    muyBajo: "PP < 20 mm",
    fuente: "SENAMHI + Calibración de Cuencas",
  },
  {
    id: "r3",
    fenomeno: "Granizo",
    variable: "Probabilidad de precipitación convectiva",
    alto: "Prob ≥ 70 %",
    moderado: "40 – 69 %",
    medio: "40 – 69 %",
    bajo: "< 40 %",
    fuente: "Monitoreo meteorológico",
  },
  {
    id: "r4",
    fenomeno: "Déficit hídrico",
    variable: "Días secos consecutivos",
    alto: "≥ 18 días",
    moderado: "10 – 17 días",
    medio: "10 – 17 días",
    bajo: "< 10 días",
    fuente: "MIDAGRI + Monitoreo meteorológico",
  },
];

/**
 * Alertas Oficiales Activas emitidas a las agencias.
 * Exactamente 2 alertas activas vigentes: Panao (Alto) y Aucayacu (Muy alto).
 */
export const ALERTAS: Alerta[] = [
  {
    id: "a-panao",
    localidad: "Panao",
    fenomeno: "Lluvias intensas",
    nivel: "Alto",
    horizonte: "4 días",
    indicador: "PP 68.4 mm acumulados",
    deteccion: "30/09/2026 07:30",
    fuente: "SENAMHI / Open-Meteo",
    explicacion: "Precipitación acumulada persistente en cabecera de cuenca con potencial saturación de suelos en laderas agrícolas.",
    estado: "Alerta activa",
    nuevaDesdeUltimoBoletin: true,
  },
  {
    id: "a-aucayacu",
    localidad: "Aucayacu",
    fenomeno: "Lluvias intensas",
    nivel: "Muy alto",
    horizonte: "4 días",
    indicador: "PP 85.0 mm torrenciales",
    deteccion: "30/09/2026 07:30",
    fuente: "SENAMHI / Open-Meteo",
    explicacion: "Episodio de precipitación torrencial en selva alta con probabilidad de encharcamiento en parcelas bajas.",
    estado: "Alerta activa",
    nuevaDesdeUltimoBoletin: true,
  },
];

export const FENOMENOS = [
  "Heladas",
  "Lluvias intensas",
  "Déficit hídrico",
  "Granizo",
  "Vientos fuertes",
];

export const HORIZONTES = ["2 días", "3 días", "4 días", "5 días", "7 días"];

export const NIVELES: OfficialRiskLevel[] = [
  "Muy alto",
  "Alto",
  "Moderado",
  "Bajo",
  "Muy bajo",
];



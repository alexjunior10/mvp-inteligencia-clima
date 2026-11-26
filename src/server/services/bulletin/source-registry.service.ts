/**
 * Catálogo Oficial de Fuentes Agrometeorológicas — ANDES CLIMA
 * Registra y gestiona los metadatos de las fuentes oficiales autorizadas.
 */

export type SourceConnectorType =
  | 'senamhi_avisos'
  | 'enfen_pdf'
  | 'cenepred_escenarios'
  | 'coen_reportes'
  | 'gobpe_html'
  | 'agroperu_revista_pdf'
  | 'prensa_nacional_rss'
  | 'api_numerica';

export interface OfficialSource {
  id: string;
  nombre: string;
  siglas: string;
  tipo:
    | 'Meteorológico'
    | 'Oceanográfico'
    | 'Riesgo y Desastres'
    | 'Sectorial Agrario'
    | 'Hídrico'
    | 'Investigación'
    | 'Editorial Especializada';
  urlOficial: string;
  frecuenciaActualizacion: string;
  nivelConfianza: 'Primario Oficial' | 'Satelital / Numérico' | 'Estadístico Nacional' | 'Editorial Especializada';
  descripcion: string;
  conectorTipo?: SourceConnectorType;
  frecuenciaHoras?: number;
  alcanceNacional?: boolean;
}

export const REGISTRO_FUENTES_OFICIALES: OfficialSource[] = [
  {
    id: 'senamhi',
    nombre: 'Servicio Nacional de Meteorología e Hidrología del Perú',
    siglas: 'SENAMHI',
    tipo: 'Meteorológico',
    urlOficial: 'https://www.senamhi.gob.pe/?p=aviso-meteorologico',
    frecuenciaActualizacion: 'Diaria / En tiempo real (Avisos de 24 a 72h)',
    nivelConfianza: 'Primario Oficial',
    descripcion: 'Avisos meteorológicos dinámicos, estaciones convencionales y automáticas de superficie.',
    conectorTipo: 'senamhi_avisos',
    frecuenciaHoras: 6,
    alcanceNacional: false,
  },
  {
    id: 'enfen',
    nombre: 'Comisión Multisectorial encargada del Estudio Nacional del Fenómeno El Niño',
    siglas: 'ENFEN',
    tipo: 'Oceanográfico',
    urlOficial: 'https://enfen.gob.pe/comunicados-oficiales',
    frecuenciaActualizacion: 'Quincenal / Mensual',
    nivelConfianza: 'Primario Oficial',
    descripcion: 'Monitoreo de anomalías en TSM región Niño 1+2 y Niño 3.4 para alertas costeras.',
    conectorTipo: 'enfen_pdf',
    frecuenciaHoras: 24,
    alcanceNacional: true,
  },
  {
    id: 'cenepred',
    nombre: 'Centro Nacional de Estimación, Prevención y Reducción del Riesgo de Desastres',
    siglas: 'CENEPRED',
    tipo: 'Riesgo y Desastres',
    urlOficial: 'https://sigrid.cenepred.gob.pe/',
    frecuenciaActualizacion: 'Estacional / Por escenario',
    nivelConfianza: 'Primario Oficial',
    descripcion: 'Escenarios distritales de exposición y susceptibilidad a heladas, lluvias, déficit hídrico e inundaciones.',
    conectorTipo: 'cenepred_escenarios',
    frecuenciaHoras: 24,
    alcanceNacional: true,
  },
  {
    id: 'coen_indeci',
    nombre: 'Centro de Operaciones de Emergencia Nacional / Instituto Nacional de Defensa Civil',
    siglas: 'COEN / INDECI',
    tipo: 'Riesgo y Desastres',
    urlOficial: 'https://www.gob.pe/indeci',
    frecuenciaActualizacion: 'Diaria (Reportes de emergencia)',
    nivelConfianza: 'Primario Oficial',
    descripcion: 'Reportes de emergencias, daños territoriales e impacto en vías rurales y medios de vida.',
    conectorTipo: 'coen_reportes',
    frecuenciaHoras: 6,
    alcanceNacional: false,
  },
  {
    id: 'midagri',
    nombre: 'Ministerio de Desarrollo Agrario y Riego — Sistema de Información Estadística Agraria (SIEA)',
    siglas: 'MIDAGRI',
    tipo: 'Sectorial Agrario',
    urlOficial: 'https://www.gob.pe/midagri',
    frecuenciaActualizacion: 'Quincenal / Mensual',
    nivelConfianza: 'Estadístico Nacional',
    descripcion: 'Comunicados sectoriales, avance de siembras, cosechas y atención agraria ante emergencias.',
    conectorTipo: 'gobpe_html',
    frecuenciaHoras: 12,
    alcanceNacional: true,
  },
  {
    id: 'ana',
    nombre: 'Autoridad Nacional del Agua',
    siglas: 'ANA',
    tipo: 'Hídrico',
    urlOficial: 'https://www.gob.pe/ana',
    frecuenciaActualizacion: 'Diaria / Semanal',
    nivelConfianza: 'Primario Oficial',
    descripcion: 'Monitoreo de disponibilidad hídrica en cuencas, reservorios y alertas de caudales.',
    conectorTipo: 'gobpe_html',
    frecuenciaHoras: 24,
    alcanceNacional: false,
  },
  {
    id: 'inia',
    nombre: 'Instituto Nacional de Innovación Agraria',
    siglas: 'INIA',
    tipo: 'Investigación',
    urlOficial: 'https://www.gob.pe/inia',
    frecuenciaActualizacion: 'Semanal / Quincenal',
    nivelConfianza: 'Primario Oficial',
    descripcion: 'Comunicados técnicos sobre manejo de cultivos, variedades tolerantes y sanidad agraria.',
    conectorTipo: 'gobpe_html',
    frecuenciaHoras: 24,
    alcanceNacional: true,
  },
  {
    id: 'igp',
    nombre: 'Instituto Geofísico del Perú',
    siglas: 'IGP',
    tipo: 'Investigación',
    urlOficial: 'https://www.gob.pe/igp',
    frecuenciaActualizacion: 'Quincenal / Mensual',
    nivelConfianza: 'Primario Oficial',
    descripcion: 'Boletines técnicos sobre evolución ENSO/El Niño y monitoreo geofísico nacional.',
    conectorTipo: 'gobpe_html',
    frecuenciaHoras: 24,
    alcanceNacional: true,
  },
  {
    id: 'agroperu_informa',
    nombre: 'AGROPERÚ Informa — Revista Agraria Especializada',
    siglas: 'AGROPERÚ Informa',
    tipo: 'Editorial Especializada',
    urlOficial: 'https://www.agroperu.pe/informa/ediciones/',
    frecuenciaActualizacion: 'Periódica (Por edición)',
    nivelConfianza: 'Editorial Especializada',
    descripcion: 'Revista especializada del sector agropecuario con artículos, entrevistas y reportajes.',
    conectorTipo: 'agroperu_revista_pdf',
    frecuenciaHoras: 168,
    alcanceNacional: true,
  },
  {
    id: 'prensa_nacional',
    nombre: 'Principales Diarios Nacionales (El Comercio, RPP, La República, Andina, Gestión)',
    siglas: 'Prensa Nacional',
    tipo: 'Editorial Especializada',
    urlOficial: 'https://andina.pe/',
    frecuenciaActualizacion: 'Diaria (Noticias climáticas y agropecuarias)',
    nivelConfianza: 'Editorial Especializada',
    descripcion: 'Cobertura diaria de eventos climáticos, lluvias, heladas, sequías y contexto agropecuario nacional.',
    conectorTipo: 'prensa_nacional_rss',
    frecuenciaHoras: 12,
    alcanceNacional: true,
  },
  {
    id: 'open-meteo',
    nombre: 'Open-Meteo Numerical Weather API (Modelos ECMWF IFS / GFS)',
    siglas: 'Open-Meteo',
    tipo: 'Meteorológico',
    urlOficial: 'https://open-meteo.com/',
    frecuenciaActualizacion: 'Cada 6 horas (Pronóstico horario a 14 días)',
    nivelConfianza: 'Satelital / Numérico',
    descripcion: 'Pronóstico de alta resolución para temperatura mínima, precipitación, vientos y archivo ERA5.',
    conectorTipo: 'api_numerica',
    frecuenciaHoras: 6,
    alcanceNacional: false,
  },
];

export class SourceRegistryService {
  static getSources(): OfficialSource[] {
    return REGISTRO_FUENTES_OFICIALES;
  }

  static getSourceById(id: string): OfficialSource | undefined {
    return REGISTRO_FUENTES_OFICIALES.find((s) => s.id === id);
  }
}

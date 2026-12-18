/**
 * Catálogo Territorial acotado a las 3 Zonas Piloto del Copiloto Climático Light:
 * 1. Panao / Pachitea (Huánuco)
 * 2. José Crespo y Castillo - Aucayacu / Leoncio Prado (Huánuco)
 * 3. Los Morochucos / Cangallo (Ayacucho)
 * Incluye los 3 distritos sede piloto y los distritos inmediatos atendidos por esas 3 agencias.
 */
import { type VocacionEconomica } from './oficinas-boletin-catalog';

export interface DistritoCopilotoItem {
  id: string;
  departamento: string;
  provincia: string;
  distrito: string;
  lat: number;
  lng: number;
  oficinaReferencia: string;
  vocaciones: VocacionEconomica[];
  piloto?: boolean;
  etiquetaPiloto?: string;
}

export const AGENCIAS_PILOTO_IDS = [
  'panao-huanuco',
  'aucayacu-huanuco',
  'morochucos-ayacucho',
] as const;

const DISTRITOS_PILOTO_AMBITO: DistritoCopilotoItem[] = [
  // 1. ZONA PILOTO PANAO (Pachitea, Huánuco)
  {
    id: 'panao-huanuco',
    departamento: 'Huánuco',
    provincia: 'Pachitea',
    distrito: 'Panao',
    lat: -9.8975,
    lng: -75.9939,
    oficinaReferencia: 'OFICINA - PANAO',
    vocaciones: ['Agrícola', 'Pecuario'],
    piloto: true,
    etiquetaPiloto: 'Piloto Riesgos · Pachitea',
  },
  {
    id: 'chaglla-huanuco',
    departamento: 'Huánuco',
    provincia: 'Pachitea',
    distrito: 'Chaglla',
    lat: -9.8408,
    lng: -75.9019,
    oficinaReferencia: 'OFICINA - PANAO',
    vocaciones: ['Agrícola'],
  },
  {
    id: 'molino-huanuco',
    departamento: 'Huánuco',
    provincia: 'Pachitea',
    distrito: 'Molino',
    lat: -9.9144,
    lng: -76.0206,
    oficinaReferencia: 'OFICINA - PANAO',
    vocaciones: ['Agrícola', 'Pecuario'],
  },
  {
    id: 'umari-huanuco',
    departamento: 'Huánuco',
    provincia: 'Pachitea',
    distrito: 'Umari',
    lat: -9.8658,
    lng: -76.0508,
    oficinaReferencia: 'OFICINA - PANAO',
    vocaciones: ['Agrícola'],
  },

  // 2. ZONA PILOTO JOSÉ CRESPO Y CASTILLO - AUCAYACU (Leoncio Prado, Huánuco)
  {
    id: 'aucayacu-huanuco',
    departamento: 'Huánuco',
    provincia: 'Leoncio Prado',
    distrito: 'José Crespo y Castillo (Aucayacu)',
    lat: -8.9269,
    lng: -76.1156,
    oficinaReferencia: 'OFICINA - AUCAYACU',
    vocaciones: ['Agrícola', 'PYME'],
    piloto: true,
    etiquetaPiloto: 'Piloto Riesgos · Alto Huallaga',
  },

  // 3. ZONA PILOTO LOS MOROCHUCOS (Cangallo, Ayacucho)
  {
    id: 'morochucos-ayacucho',
    departamento: 'Ayacucho',
    provincia: 'Cangallo',
    distrito: 'Los Morochucos (Pampa Cangallo)',
    lat: -13.5536,
    lng: -74.1972,
    oficinaReferencia: 'OFICINA - MOROCHUCOS',
    vocaciones: ['Pecuario', 'Agrícola'],
    piloto: true,
    etiquetaPiloto: 'Piloto Riesgos · Cangallo',
  },
  {
    id: 'cangallo-ayacucho',
    departamento: 'Ayacucho',
    provincia: 'Cangallo',
    distrito: 'Cangallo',
    lat: -13.6286,
    lng: -74.1444,
    oficinaReferencia: 'OFICINA - MOROCHUCOS',
    vocaciones: ['Pecuario', 'Agrícola'],
  },
];

export const UBIGEO_COPILOTO_CATALOG: DistritoCopilotoItem[] = DISTRITOS_PILOTO_AMBITO;

export const DEPARTAMENTOS_UBIGEO: string[] = Array.from(
  new Set(UBIGEO_COPILOTO_CATALOG.map((d) => d.departamento))
).sort((a, b) => a.localeCompare(b, 'es'));

export const DEPARTAMENTOS_CLIENTES_ORDEN = [
  'Cajamarca',
  'Lambayeque',
  'Junín',
  'Pasco',
  'Cusco',
  'Puno',
] as const;

export type DepartamentoClientes = (typeof DEPARTAMENTOS_CLIENTES_ORDEN)[number];

export const UBIGEO_CLIENTES_CATALOG: DistritoCopilotoItem[] = [
  // NORTE: CAJAMARCA
  { id: 'cajamarca-cajamarca', departamento: 'Cajamarca', provincia: 'Cajamarca', distrito: 'Cajamarca', lat: -7.1617, lng: -78.5128, oficinaReferencia: 'OFICINA - CAJAMARCA', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'bambamarca-cajamarca', departamento: 'Cajamarca', provincia: 'Hualgayoc', distrito: 'Bambamarca', lat: -6.6833, lng: -78.5167, oficinaReferencia: 'OFICINA - BAMBAMARCA', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'cajabamba-cajamarca', departamento: 'Cajamarca', provincia: 'Cajabamba', distrito: 'Cajabamba', lat: -7.6236, lng: -78.0469, oficinaReferencia: 'OFICINA - CAJABAMBA', vocaciones: ['Agrícola', 'Pecuario'] },
  { id: 'chota-cajamarca', departamento: 'Cajamarca', provincia: 'Chota', distrito: 'Chota', lat: -6.5614, lng: -78.6486, oficinaReferencia: 'OFICINA - CHOTA', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'cutervo-cajamarca', departamento: 'Cajamarca', provincia: 'Cutervo', distrito: 'Cutervo', lat: -6.3792, lng: -78.8178, oficinaReferencia: 'OFICINA - CUTERVO', vocaciones: ['Agrícola', 'Pecuario'] },
  { id: 'jaen-cajamarca', departamento: 'Cajamarca', provincia: 'Jaén', distrito: 'Jaén', lat: -5.7089, lng: -78.8078, oficinaReferencia: 'OFICINA - JAEN', vocaciones: ['Agrícola', 'PYME'] },

  // NORTE: LAMBAYEQUE
  { id: 'chiclayo-lambayeque', departamento: 'Lambayeque', provincia: 'Chiclayo', distrito: 'Chiclayo', lat: -6.7714, lng: -79.8409, oficinaReferencia: 'OFICINA - CHICLAYO', vocaciones: ['PYME', 'Pecuario'] },
  { id: 'lambayeque-lambayeque', departamento: 'Lambayeque', provincia: 'Lambayeque', distrito: 'Lambayeque', lat: -6.7011, lng: -79.9061, oficinaReferencia: 'OFICINA - CHICLAYO', vocaciones: ['Agrícola', 'Pecuario'] },
  { id: 'ferrenafe-lambayeque', departamento: 'Lambayeque', provincia: 'Ferreñafe', distrito: 'Ferreñafe', lat: -6.6389, lng: -79.7889, oficinaReferencia: 'OFICINA - CHICLAYO', vocaciones: ['Agrícola', 'Pecuario'] },
  { id: 'motupe-lambayeque', departamento: 'Lambayeque', provincia: 'Lambayeque', distrito: 'Motupe', lat: -6.1536, lng: -79.7139, oficinaReferencia: 'OFICINA - CHICLAYO', vocaciones: ['Agrícola', 'Pecuario'] },
  { id: 'olmos-lambayeque', departamento: 'Lambayeque', provincia: 'Lambayeque', distrito: 'Olmos', lat: -5.9844, lng: -79.7444, oficinaReferencia: 'OFICINA - CHICLAYO', vocaciones: ['Agrícola', 'Pecuario'] },

  // CENTRO: JUNÍN
  { id: 'huancayo-junin', departamento: 'Junín', provincia: 'Huancayo', distrito: 'Huancayo', lat: -12.0651, lng: -75.2049, oficinaReferencia: 'OFICINA - HUANCAYO', vocaciones: ['Agrícola', 'Pecuario', 'PYME'] },
  { id: 'concepcion-junin', departamento: 'Junín', provincia: 'Concepción', distrito: 'Concepción', lat: -11.9186, lng: -75.3133, oficinaReferencia: 'OFICINA - CONCEPCION', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'jauja-junin', departamento: 'Junín', provincia: 'Jauja', distrito: 'Jauja', lat: -11.775, lng: -75.4967, oficinaReferencia: 'OFICINA - JAUJA', vocaciones: ['Agrícola', 'Pecuario'] },
  { id: 'tarma-junin', departamento: 'Junín', provincia: 'Tarma', distrito: 'Tarma', lat: -11.4189, lng: -75.6897, oficinaReferencia: 'OFICINA - TARMA', vocaciones: ['Agrícola', 'Pecuario'] },
  { id: 'chupaca-junin', departamento: 'Junín', provincia: 'Chupaca', distrito: 'Chupaca', lat: -12.0619, lng: -75.2886, oficinaReferencia: 'OFICINA - CHUPACA', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'junin-junin', departamento: 'Junín', provincia: 'Junín', distrito: 'Junín', lat: -11.1589, lng: -75.9931, oficinaReferencia: 'OFICINA - JUNIN', vocaciones: ['Pecuario'] },
  { id: 'chanchamayo-junin', departamento: 'Junín', provincia: 'Chanchamayo', distrito: 'Chanchamayo (La Merced)', lat: -11.0564, lng: -75.3319, oficinaReferencia: 'OFICINA - CHANCHAMAYO', vocaciones: ['Agrícola', 'PYME'] },

  // CENTRO: PASCO
  { id: 'chaupimarca-pasco', departamento: 'Pasco', provincia: 'Pasco', distrito: 'Chaupimarca (Cerro de Pasco)', lat: -10.6836, lng: -76.2564, oficinaReferencia: 'OFICINA - PASCO', vocaciones: ['Pecuario', 'PYME'] },
  { id: 'yanahuanca-pasco', departamento: 'Pasco', provincia: 'Daniel Alcides Carrión', distrito: 'Yanahuanca', lat: -10.4917, lng: -76.5167, oficinaReferencia: 'OFICINA - YANAHUANCA', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'oxapampa-pasco', departamento: 'Pasco', provincia: 'Oxapampa', distrito: 'Oxapampa', lat: -10.5775, lng: -75.4017, oficinaReferencia: 'OFICINA - OXAPAMPA', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'villa-rica-pasco', departamento: 'Pasco', provincia: 'Oxapampa', distrito: 'Villa Rica', lat: -10.7367, lng: -75.2683, oficinaReferencia: 'OFICINA - VILLA RICA', vocaciones: ['Agrícola', 'Pecuario'] },

  // SUR: CUSCO
  { id: 'anta-cusco', departamento: 'Cusco', provincia: 'Anta', distrito: 'Anta (Izcuchaca)', lat: -13.4622, lng: -72.1489, oficinaReferencia: 'OFICINA - ANTA', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'urcos-cusco', departamento: 'Cusco', provincia: 'Quispicanchi', distrito: 'Urcos', lat: -13.6861, lng: -71.6228, oficinaReferencia: 'OFICINA - ARICA URCOS', vocaciones: ['Agrícola', 'Pecuario'] },
  { id: 'cusco-cusco', departamento: 'Cusco', provincia: 'Cusco', distrito: 'San Sebastián / Cusco', lat: -13.5269, lng: -71.9367, oficinaReferencia: 'OFICINA - CACHIMAYO SAN SEBASTIAN', vocaciones: ['PYME', 'Agrícola'] },
  { id: 'sicuani-cusco', departamento: 'Cusco', provincia: 'Canchis', distrito: 'Sicuani', lat: -14.2694, lng: -71.2261, oficinaReferencia: 'OFICINA - SICUANI', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'espinar-cusco', departamento: 'Cusco', provincia: 'Espinar', distrito: 'Espinar (Yauri)', lat: -14.7931, lng: -71.4106, oficinaReferencia: 'OFICINA - ESPINAR', vocaciones: ['Pecuario'] },
  { id: 'santo-tomas-cusco', departamento: 'Cusco', provincia: 'Chumbivilcas', distrito: 'Santo Tomás', lat: -14.4472, lng: -72.0833, oficinaReferencia: 'OFICINA - SANTO TOMAS', vocaciones: ['Pecuario'] },

  // SUR: PUNO (Norte lechero/quesero + Altiplano)
  { id: 'ayaviri-puno', departamento: 'Puno', provincia: 'Melgar', distrito: 'Ayaviri', lat: -14.8819, lng: -70.5889, oficinaReferencia: 'OFICINA - AYAVIRI', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'asillo-puno', departamento: 'Puno', provincia: 'Azángaro', distrito: 'Asillo', lat: -14.7889, lng: -70.3556, oficinaReferencia: 'OFICINA - ASILLO', vocaciones: ['Pecuario'] },
  { id: 'azangaro-puno', departamento: 'Puno', provincia: 'Azángaro', distrito: 'Azángaro', lat: -14.9089, lng: -70.1958, oficinaReferencia: 'OFICINA - AZANGARO', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'taraco-puno', departamento: 'Puno', provincia: 'Huancané', distrito: 'Taraco', lat: -15.2981, lng: -69.9839, oficinaReferencia: 'OFICINA - TARACO', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'huancane-puno', departamento: 'Puno', provincia: 'Huancané', distrito: 'Huancané', lat: -15.2022, lng: -69.7611, oficinaReferencia: 'OFICINA - HUANCANE', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'ilave-puno', departamento: 'Puno', provincia: 'El Collao', distrito: 'Ilave', lat: -16.0856, lng: -69.6353, oficinaReferencia: 'OFICINA - ILAVE', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'acora-puno', departamento: 'Puno', provincia: 'Puno', distrito: 'Ácora', lat: -15.9667, lng: -69.8, oficinaReferencia: 'OFICINA - ACORA', vocaciones: ['Pecuario', 'Agrícola'] },
  { id: 'puno-puno', departamento: 'Puno', provincia: 'Puno', distrito: 'Puno', lat: -15.8402, lng: -70.0219, oficinaReferencia: 'OFICINA - PUNO', vocaciones: ['Pecuario', 'PYME'] },
  { id: 'juliaca-puno', departamento: 'Puno', provincia: 'San Román', distrito: 'Juliaca', lat: -15.4997, lng: -70.1333, oficinaReferencia: 'OFICINA - JULIACA', vocaciones: ['PYME', 'Pecuario'] },
  { id: 'macusani-puno', departamento: 'Puno', provincia: 'Carabaya', distrito: 'Macusani', lat: -14.0725, lng: -70.4319, oficinaReferencia: 'OFICINA - MACUSANI', vocaciones: ['Pecuario'] },
  { id: 'coata-puno', departamento: 'Puno', provincia: 'Puno', distrito: 'Coata', lat: -15.5681, lng: -69.9278, oficinaReferencia: 'OFICINA - COATA', vocaciones: ['Pecuario'] },
  { id: 'desaguadero-puno', departamento: 'Puno', provincia: 'Chucuito', distrito: 'Desaguadero', lat: -16.5656, lng: -69.0417, oficinaReferencia: 'OFICINA - DESAGUADERO', vocaciones: ['Pecuario', 'PYME'] },
  { id: 'yunguyo-puno', departamento: 'Puno', provincia: 'Yunguyo', distrito: 'Yunguyo', lat: -16.2439, lng: -69.0931, oficinaReferencia: 'OFICINA - YUNGUYO', vocaciones: ['Agrícola', 'Pecuario'] },
];

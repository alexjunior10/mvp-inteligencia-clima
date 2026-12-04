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

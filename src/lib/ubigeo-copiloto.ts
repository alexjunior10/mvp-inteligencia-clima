/**
 * Catálogo Territorial Departamento -> Provincia -> Distrito para el Copiloto Climático Light.
 * Construido a partir de la red de 37 oficinas / 67 establecimientos más distritos clave de los
 * 7 departamentos habilitados (con soporte de geocodificación libre para cualquier otro distrito).
 */
import { OFICINAS_BOLETIN_CATALOG, type VocacionEconomica } from './oficinas-boletin-catalog';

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

const DISTRITOS_BASE: DistritoCopilotoItem[] = [
  // 3 AGENCIAS PILOTO PRIORITARIAS (Acuerdo Riesgos: Panao, Aucayacu y Morochucos)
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
    etiquetaPiloto: 'Piloto Riesgos · Centro Oriente',
  },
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
    etiquetaPiloto: 'Piloto Riesgos · Centro Oriente',
  },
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
    etiquetaPiloto: 'Piloto Riesgos · Ayacucho',
  },
  // Distritos adicionales frecuentes por departamento habilitado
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
  {
    id: 'chupaca-junin',
    departamento: 'Junín',
    provincia: 'Chupaca',
    distrito: 'Chupaca',
    lat: -12.0617,
    lng: -75.2883,
    oficinaReferencia: 'OFICINA - HUANCAYO',
    vocaciones: ['Agrícola', 'Pecuario', 'PYME'],
  },
  {
    id: 'concepcion-junin',
    departamento: 'Junín',
    provincia: 'Concepción',
    distrito: 'Concepción',
    lat: -11.9186,
    lng: -75.3128,
    oficinaReferencia: 'OFICINA - HUANCAYO',
    vocaciones: ['Pecuario', 'Agrícola'],
  },
  {
    id: 'acobamba-huancavelica',
    departamento: 'Huancavelica',
    provincia: 'Acobamba',
    distrito: 'Acobamba',
    lat: -12.8428,
    lng: -74.5683,
    oficinaReferencia: 'OFICINA - HUANCAVELICA',
    vocaciones: ['Agrícola', 'Pecuario'],
  },
  {
    id: 'san-miguel-cajamarca',
    departamento: 'Cajamarca',
    provincia: 'San Miguel',
    distrito: 'San Miguel',
    lat: -7.0011,
    lng: -78.8506,
    oficinaReferencia: 'OFICINA - CAJAMARCA',
    vocaciones: ['Pecuario', 'Agrícola'],
  },
];

const DEPARTAMENTOS_COPILOTO = new Set([
  'Puno',
  'Cusco',
  'Ayacucho',
  'Huancavelica',
  'Junín',
  'Huánuco',
  'Cajamarca',
]);

function buildCatalog(): DistritoCopilotoItem[] {
  const list: DistritoCopilotoItem[] = [...DISTRITOS_BASE];
  const seen = new Set(
    list.map((d) => `${d.departamento.toLowerCase()}|${d.distrito.toLowerCase()}`)
  );

  for (const ofi of OFICINAS_BOLETIN_CATALOG) {
    if (!DEPARTAMENTOS_COPILOTO.has(ofi.departamento)) continue;
    for (const est of ofi.establecimientosDetalle) {
      const cleanDist = est.nombre
        .replace(/^OFICINA\s*-\s*/i, '')
        .replace(/^EOB\s+/i, '')
        .trim();
      const key = `${ofi.departamento.toLowerCase()}|${cleanDist.toLowerCase()}`;
      if (seen.has(key)) continue;
      // Evitar duplicar si ya está Aucayacu / Panao / Morochucos como piloto
      if (
        (cleanDist.toLowerCase() === 'panao' && ofi.departamento === 'Huánuco') ||
        (cleanDist.toLowerCase() === 'aucayacu' && ofi.departamento === 'Huánuco') ||
        (cleanDist.toLowerCase() === 'morochucos' && ofi.departamento === 'Ayacucho')
      ) {
        continue;
      }
      seen.add(key);
      list.push({
        id: `${ofi.id}-${cleanDist.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        departamento: ofi.departamento,
        provincia: ofi.provincia,
        distrito: cleanDist,
        lat: est.lat,
        lng: est.lng,
        oficinaReferencia: ofi.oficina,
        vocaciones: est.vocacion,
      });
    }
  }

  return list.sort((a, b) => {
    if (a.piloto && !b.piloto) return -1;
    if (!a.piloto && b.piloto) return 1;
    return (
      a.departamento.localeCompare(b.departamento, 'es') ||
      a.provincia.localeCompare(b.provincia, 'es') ||
      a.distrito.localeCompare(b.distrito, 'es')
    );
  });
}

export const UBIGEO_COPILOTO_CATALOG: DistritoCopilotoItem[] = buildCatalog();

export const DEPARTAMENTOS_UBIGEO: string[] = Array.from(
  new Set(UBIGEO_COPILOTO_CATALOG.map((d) => d.departamento))
).sort((a, b) => a.localeCompare(b, 'es'));

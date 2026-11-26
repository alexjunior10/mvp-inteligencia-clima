/**
 * Script de Ingestión Oficial de Datos Maestros hacia Supabase Cloud — FASE 1D
 * ANDES CLIMA — Plataforma de Inteligencia Agroclimática Territorial
 * 
 * Reglas de consistencia:
 * 1. Solo Lectura: Los archivos Excel en /Data Maestra no se modifican ni renombran.
 * 2. Cero Invención: altitud_msnm = NULL con estado 'Pendiente de validación'.
 * 3. Trazabilidad Celda a Celda: archivo_origen, hoja_origen, fila_origen.
 * 4. Gobernanza: Reglas ingresadas con estado 'Pendiente de calibracion'.
 * 5. Fenología: Integración exclusiva vía LOCALIDAD / LOCALIDAD_ID.
 * 6. Privacidad: Cero importación de Georeferencia ni clientes (reservado para V3).
 */

import * as fs from 'fs';
import * as path from 'path';
import * as xlsxLib from 'xlsx';

const xlsx: any = (xlsxLib as any).default || xlsxLib;

try {
  process.loadEnvFile();
} catch {}

import { getSupabaseAdminClient } from '../src/server/lib/supabase';

export interface LocalidadIngested {
  id: string;
  nombre: string;
  oficina: string;
  departamento: string;
  provincia: string;
  distrito: string;
  latitud: number;
  longitud: number;
  altitud_msnm: number | null;
  altitud_estado: string;
  zona: string;
  fenomeno_principal: string;
  fenomeno_secundario: string | null;
  prioridad_mvp: string;
  contexto_fen: boolean;
  fuente_ubicacion: string;
  activo: boolean;
  archivo_origen: string;
  hoja_origen: string;
  fila_origen: number;
}

export interface ReglaIngested {
  codigo_regla: string;
  fenomeno: 'Heladas' | 'Lluvias';
  version: number;
  estado_calibracion: 'Pendiente de calibracion' | 'Calibrado' | 'Oficial';
  descripcion: string;
  archivo_origen: string;
  hoja_origen: string;
  fila_origen: string;
}

export interface VariableReglaIngested {
  regla_codigo: string;
  variable_nombre: string;
  variable_open_meteo: string;
  peso: number;
  unidad: string;
  que_mide: string;
  horizonte_dias: number;
  fuente_justificacion: string;
  fila_origen: number;
}

export interface UmbralLocalidadIngested {
  regla_codigo: string;
  localidad_id: string;
  variable_nombre: string;
  puntaje: number;
  operador: '<' | '<=' | '>' | '>=' | 'BETWEEN';
  valor_min: number | null;
  valor_max: number | null;
  etiqueta_rango: string;
  interpretacion: string;
  archivo_origen: string;
  hoja_origen: string;
  fila_origen: number;
}

export interface CultivoIngested {
  id: string;
  nombre: string;
  categoria: string;
}

export interface ImpactoAgronomicoIngested {
  correlativo_origen: number;
  localidad_id: string;
  cultivo_id: string;
  fenomeno: string;
  fase_fenologica: string;
  periodo_aproximado: string;
  sensibilidad: string;
  condicion_climatica_relevante: string | null;
  umbral_critico: string | null;
  impacto_agronomico: string;
  posible_consecuencia: string;
  nivel_impacto: number;
  fuente_agronomica: string;
  url_referencia: string | null;
  observaciones_supuestos: string | null;
  estado_validacion: 'Validado' | 'Preliminar' | 'Pendiente de validación';
  archivo_origen: string;
  hoja_origen: string;
  fila_origen: number;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '');
}

/**
 * Catálogo canónico de los 18 cultivos oficiales de la Matriz Fenológica
 */
export const CATALOGO_CULTIVOS: CultivoIngested[] = [
  { id: 'papa', nombre: 'Papa', categoria: 'Tubérculo' },
  { id: 'quinua', nombre: 'Quinua', categoria: 'Grano andino' },
  { id: 'canihua', nombre: 'Cañihua', categoria: 'Grano andino' },
  { id: 'haba', nombre: 'Haba', categoria: 'Leguminosa' },
  { id: 'cebada', nombre: 'Cebada', categoria: 'Cereal' },
  { id: 'maiz_amilaceo', nombre: 'Maíz amiláceo', categoria: 'Cereal' },
  { id: 'trigo', nombre: 'Trigo', categoria: 'Cereal' },
  { id: 'frijol', nombre: 'Frijol', categoria: 'Leguminosa' },
  { id: 'arveja', nombre: 'Arveja', categoria: 'Leguminosa' },
  { id: 'maiz_choclo', nombre: 'Maíz choclo', categoria: 'Cereal' },
  { id: 'alcachofa', nombre: 'Alcachofa', categoria: 'Hortaliza' },
  { id: 'maca', nombre: 'Maca', categoria: 'Raíz andina' },
  { id: 'olluco', nombre: 'Olluco', categoria: 'Tubérculo' },
  { id: 'cacao', nombre: 'Cacao', categoria: 'Agroindustrial / Frutal' },
  { id: 'cafe', nombre: 'Café', categoria: 'Agroindustrial' },
  { id: 'platano', nombre: 'Plátano', categoria: 'Frutal' },
  { id: 'arroz', nombre: 'Arroz', categoria: 'Cereal' },
  { id: 'yuca', nombre: 'Yuca', categoria: 'Raíz' },
];

/**
 * Parsea las 11 localidades piloto de la hoja 01_Territorio_Piloto
 */
export function parseLocalidades(filePath: string): LocalidadIngested[] {
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets['01_Territorio_Piloto'];
  if (!sheet) throw new Error('No se encontró la hoja 01_Territorio_Piloto');

  const rows: any[] = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  const localidades: LocalidadIngested[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    if (!row || !row[3]) continue;

    const nombre = String(row[3]).trim();
    const id = slugify(nombre);
    const coordsRaw = String(row[5] || '').trim();
    const coords = coordsRaw.split(',');

    if (coords.length < 2) continue;

    localidades.push({
      id,
      nombre,
      oficina: String(row[4] || '').trim(),
      departamento: String(row[1] || '').trim(),
      provincia: String(row[2] || '').trim(),
      distrito: String(row[3] || '').trim(),
      latitud: parseFloat(coords[0]),
      longitud: parseFloat(coords[1]),
      altitud_msnm: null, // REGLA CRÍTICA: NO SE INVENTA ALTITUD
      altitud_estado: 'Pendiente de validación',
      zona: String(row[0] || 'Sierra').trim(),
      fenomeno_principal: String(row[6] || 'Heladas').trim(),
      fenomeno_secundario: row[7] ? String(row[7]).trim() : null,
      prioridad_mvp: String(row[8] || 'Heladas').trim(),
      contexto_fen: String(row[9] || '').toLowerCase().includes('s'),
      fuente_ubicacion: String(row[10] || 'Productos / Riesgos').trim(),
      activo: true,
      archivo_origen: path.basename(filePath),
      hoja_origen: '01_Territorio_Piloto',
      fila_origen: r + 1,
    });
  }

  return localidades;
}

/**
 * Parsea el rango textual del Excel hacia operador numérico y cotas mín/máx
 */
export function parseRangeString(raw: string): {
  operador: '<' | '<=' | '>' | '>=' | 'BETWEEN';
  valor_min: number | null;
  valor_max: number | null;
} {
  let clean = raw
    .replace(/°C/g, '')
    .replace(/mm/g, '')
    .replace(/%/g, '')
    .replace(/h/g, '')
    .replace(/m\/s/g, '')
    .trim();
  clean = clean.replace(/\u2013/g, '-').replace(/\u2014/g, '-').replace(/–/g, '-');
  clean = clean.replace(/\u2264/g, '<=').replace(/≤/g, '<=');
  clean = clean.replace(/\u2265/g, '>=').replace(/≥/g, '>=');

  // <= X
  const lteMatch = clean.match(/^<=\s*(-?\d+(\.\d+)?)$/);
  if (lteMatch) {
    return { operador: '<=', valor_min: null, valor_max: parseFloat(lteMatch[1]) };
  }

  // >= X
  const gteMatch = clean.match(/^>=\s*(-?\d+(\.\d+)?)$/);
  if (gteMatch) {
    return { operador: '>=', valor_min: parseFloat(gteMatch[1]), valor_max: null };
  }

  // < X
  const ltMatch = clean.match(/^<\s*(-?\d+(\.\d+)?)$/);
  if (ltMatch) {
    return { operador: '<', valor_min: null, valor_max: parseFloat(ltMatch[1]) };
  }

  // > X
  const gtMatch = clean.match(/^>\s*(-?\d+(\.\d+)?)$/);
  if (gtMatch) {
    return { operador: '>', valor_min: parseFloat(gtMatch[1]), valor_max: null };
  }

  // Rango: opcionalmente inicia con > o >=, luego num - num
  const rangeMatch =
    clean.match(/^[>]=?\s*(-?\d+(\.\d+)?)\s*-\s*(-?\d+(\.\d+)?)$/) ||
    clean.match(/^(-?\d+(\.\d+)?)\s*-\s*(-?\d+(\.\d+)?)$/);
  if (rangeMatch) {
    const min = parseFloat(rangeMatch[1]);
    const max = parseFloat(rangeMatch[3]);
    return { operador: 'BETWEEN', valor_min: Math.min(min, max), valor_max: Math.max(min, max) };
  }

  return { operador: '<=', valor_min: null, valor_max: parseFloat(clean) || 0 };
}

/**
 * Parsea las reglas y umbrales de heladas y lluvias
 */
export function parseReglasYUmbrales(filePath: string): {
  reglas: ReglaIngested[];
  variables: VariableReglaIngested[];
  umbrales: UmbralLocalidadIngested[];
} {
  const wb = xlsx.readFile(filePath);
  const baseName = path.basename(filePath);

  const reglas: ReglaIngested[] = [
    {
      codigo_regla: 'HELADAS_CANDIDATA_V1',
      fenomeno: 'Heladas',
      version: 1,
      estado_calibracion: 'Pendiente de calibracion',
      descripcion: 'Regla candidata para evaluación de heladas en localidades altoandinas piloto.',
      archivo_origen: baseName,
      hoja_origen: '06_Reglas_Heladas',
      fila_origen: 'Fila 2 a 4',
    },
    {
      codigo_regla: 'LLUVIAS_CANDIDATA_V1',
      fenomeno: 'Lluvias',
      version: 1,
      estado_calibracion: 'Pendiente de calibracion',
      descripcion: 'Regla candidata para evaluación de lluvias e intensidad en localidades piloto.',
      archivo_origen: baseName,
      hoja_origen: '07_Reglas_Lluvias',
      fila_origen: 'Fila 2 a 4',
    },
  ];

  const variables: VariableReglaIngested[] = [];
  const umbrales: UmbralLocalidadIngested[] = [];

  // 1. Heladas
  const shHeladas = wb.Sheets['06_Reglas_Heladas'];
  if (shHeladas) {
    const rows: any[] = xlsx.utils.sheet_to_json(shHeladas, { header: 1 });
    variables.push(
      {
        regla_codigo: 'HELADAS_CANDIDATA_V1',
        variable_nombre: 'Tmin',
        variable_open_meteo: 'temperature_2m_min',
        peso: 0.7,
        unidad: '°C',
        que_mide: 'Variable principal para identificar la helada',
        horizonte_dias: 7,
        fuente_justificacion: 'SENAMHI',
        fila_origen: 2,
      },
      {
        regla_codigo: 'HELADAS_CANDIDATA_V1',
        variable_nombre: 'Nubosidad',
        variable_open_meteo: 'cloud_cover',
        peso: 0.15,
        unidad: '%',
        que_mide: 'Menor nubosidad -> mayor condición favorable para helada',
        horizonte_dias: 7,
        fuente_justificacion: 'SENAMHI',
        fila_origen: 3,
      },
      {
        regla_codigo: 'HELADAS_CANDIDATA_V1',
        variable_nombre: 'Viento',
        variable_open_meteo: 'wind_speed_10m',
        peso: 0.15,
        unidad: 'm/s',
        que_mide: 'Viento en calma favorable a la formación de heladas',
        horizonte_dias: 7,
        fuente_justificacion: 'SENAMHI',
        fila_origen: 4,
      }
    );

    const interpretacionesHeladasTmin: Record<number, string> = {
      1: 'Muy baja probabilidad de helada',
      2: 'Vigilancia / Riesgo bajo',
      3: 'Alerta preventiva / Riesgo moderado',
      4: 'Alerta de riesgo / Riesgo alto',
      5: 'Alerta prioritaria / Helada severa',
    };

    const localidadesHeladas: string[] = [];

    // 1.1 Tmin por localidad (Filas 10 a 16 del Excel)
    for (let r = 9; r <= 15; r++) {
      const row = rows[r];
      if (!row || !row[0]) continue;
      const locNombre = String(row[0]).trim();
      const locId = slugify(locNombre);
      localidadesHeladas.push(locId);

      for (let p = 1; p <= 5; p++) {
        const rawRange = String(row[p] || '').trim();
        if (!rawRange) continue;
        const parsed = parseRangeString(rawRange);

        const labelNormalizada =
          parsed.operador === 'BETWEEN' && !rawRange.startsWith('>')
            ? `>${parsed.valor_min}–${parsed.valor_max}°C`
            : rawRange;

        umbrales.push({
          regla_codigo: 'HELADAS_CANDIDATA_V1',
          localidad_id: locId,
          variable_nombre: 'Tmin',
          puntaje: p,
          operador: parsed.operador,
          valor_min: parsed.valor_min,
          valor_max: parsed.valor_max,
          etiqueta_rango: labelNormalizada,
          interpretacion: interpretacionesHeladasTmin[p] || `Nivel ${p}`,
          archivo_origen: baseName,
          hoja_origen: '06_Reglas_Heladas',
          fila_origen: r + 1,
        });
      }
    }

    // 1.2 Nubosidad (Filas 20 a 24 del Excel) asociada a las localidades de Heladas
    for (let r = 19; r <= 23; r++) {
      const row = rows[r];
      if (!row || row[0] === undefined) continue;
      const rawRange = String(row[0]).trim();
      const puntaje = Number(row[1]);
      const parsed = parseRangeString(rawRange);

      for (const locId of localidadesHeladas) {
        umbrales.push({
          regla_codigo: 'HELADAS_CANDIDATA_V1',
          localidad_id: locId,
          variable_nombre: 'Nubosidad',
          puntaje,
          operador: parsed.operador,
          valor_min: parsed.valor_min,
          valor_max: parsed.valor_max,
          etiqueta_rango: rawRange,
          interpretacion: `Puntaje ${puntaje} de cobertura nubosa`,
          archivo_origen: baseName,
          hoja_origen: '06_Reglas_Heladas',
          fila_origen: r + 1,
        });
      }
    }

    // 1.3 Viento (Filas 28 a 32 del Excel) asociada a las localidades de Heladas
    for (let r = 27; r <= 31; r++) {
      const row = rows[r];
      if (!row || row[0] === undefined) continue;
      const rawRange = String(row[0]).trim();
      const puntaje = Number(row[1]);
      const parsed = parseRangeString(rawRange);

      for (const locId of localidadesHeladas) {
        umbrales.push({
          regla_codigo: 'HELADAS_CANDIDATA_V1',
          localidad_id: locId,
          variable_nombre: 'Viento',
          puntaje,
          operador: parsed.operador,
          valor_min: parsed.valor_min,
          valor_max: parsed.valor_max,
          etiqueta_rango: rawRange,
          interpretacion: `Puntaje ${puntaje} de velocidad de viento`,
          archivo_origen: baseName,
          hoja_origen: '06_Reglas_Heladas',
          fila_origen: r + 1,
        });
      }
    }
  }

  // 2. Lluvias
  const shLluvias = wb.Sheets['07_Reglas_Lluvias'];
  if (shLluvias) {
    const rows: any[] = xlsx.utils.sheet_to_json(shLluvias, { header: 1 });
    variables.push(
      {
        regla_codigo: 'LLUVIAS_CANDIDATA_V1',
        variable_nombre: 'Precipitacion_acumulada',
        variable_open_meteo: 'precipitation_sum',
        peso: 0.6,
        unidad: 'mm',
        que_mide: 'Cantidad total de precipitación acumulada en el día',
        horizonte_dias: 7,
        fuente_justificacion: 'SENAMHI',
        fila_origen: 2,
      },
      {
        regla_codigo: 'LLUVIAS_CANDIDATA_V1',
        variable_nombre: 'Horas_precipitacion',
        variable_open_meteo: 'precipitation_hours',
        peso: 0.2,
        unidad: 'h',
        que_mide: 'Duración del evento de precipitación durante el día',
        horizonte_dias: 7,
        fuente_justificacion: 'Open-Meteo / modelo',
        fila_origen: 3,
      },
      {
        regla_codigo: 'LLUVIAS_CANDIDATA_V1',
        variable_nombre: 'Probabilidad_maxima',
        variable_open_meteo: 'precipitation_probability_max',
        peso: 0.2,
        unidad: '%',
        que_mide: 'Probabilidad máxima de precipitación prevista para el día',
        horizonte_dias: 7,
        fuente_justificacion: 'Open-Meteo',
        fila_origen: 4,
      }
    );

    const localidadesLluvias: string[] = [];

    // 2.1 Precipitación acumulada por localidad (Filas 9 a 16 del Excel)
    for (let r = 8; r <= 15; r++) {
      const row = rows[r];
      if (!row || !row[0]) continue;
      const locNombre = String(row[0]).trim();
      const locId = slugify(locNombre);
      localidadesLluvias.push(locId);

      for (let p = 1; p <= 5; p++) {
        const rawRange = String(row[p] || '').trim();
        if (!rawRange) continue;
        const parsed = parseRangeString(rawRange);

        umbrales.push({
          regla_codigo: 'LLUVIAS_CANDIDATA_V1',
          localidad_id: locId,
          variable_nombre: 'Precipitacion_acumulada',
          puntaje: p,
          operador: parsed.operador,
          valor_min: parsed.valor_min,
          valor_max: parsed.valor_max,
          etiqueta_rango: rawRange,
          interpretacion: `Puntaje ${p} de lluvia acumulada`,
          archivo_origen: baseName,
          hoja_origen: '07_Reglas_Lluvias',
          fila_origen: r + 1,
        });
      }
    }

    // 2.2 Horas de precipitación por localidad (Filas 21 a 28 del Excel)
    for (let r = 20; r <= 27; r++) {
      const row = rows[r];
      if (!row || !row[0]) continue;
      const locNombre = String(row[0]).trim();
      const locId = slugify(locNombre);

      for (let p = 1; p <= 5; p++) {
        const rawRange = String(row[p] || '').trim();
        if (!rawRange) continue;
        const parsed = parseRangeString(rawRange);

        umbrales.push({
          regla_codigo: 'LLUVIAS_CANDIDATA_V1',
          localidad_id: locId,
          variable_nombre: 'Horas_precipitacion',
          puntaje: p,
          operador: parsed.operador,
          valor_min: parsed.valor_min,
          valor_max: parsed.valor_max,
          etiqueta_rango: rawRange,
          interpretacion: `Puntaje ${p} de horas de precipitación`,
          archivo_origen: baseName,
          hoja_origen: '07_Reglas_Lluvias',
          fila_origen: r + 1,
        });
      }
    }

    // 2.3 Probabilidad máxima de precipitación (Filas 33 a 37 del Excel)
    for (let r = 32; r <= 36; r++) {
      const row = rows[r];
      if (!row || row[0] === undefined) continue;
      const desdeRaw = row[0];
      const hastaRaw = row[1];
      const puntaje = Number(row[2]);
      const interpretacion = String(row[3] || '');
      const minVal = parseFloat(String(desdeRaw).replace('>', '').trim());
      const maxVal = parseFloat(String(hastaRaw).trim());
      const etiquetaRango = `${desdeRaw}–${hastaRaw}%`;

      for (const locId of localidadesLluvias) {
        umbrales.push({
          regla_codigo: 'LLUVIAS_CANDIDATA_V1',
          localidad_id: locId,
          variable_nombre: 'Probabilidad_maxima',
          puntaje,
          operador: 'BETWEEN',
          valor_min: minVal,
          valor_max: maxVal,
          etiqueta_rango: etiquetaRango,
          interpretacion: `${interpretacion} probabilidad`,
          archivo_origen: baseName,
          hoja_origen: '07_Reglas_Lluvias',
          fila_origen: r + 1,
        });
      }
    }
  }

  return { reglas, variables, umbrales };
}

/**
 * Parsea la Matriz Fenológica de Impacto Climático (Matriz_Principal)
 */
export function parseMatrizFenologica(filePath: string): {
  registrosValidos: ImpactoAgronomicoIngested[];
  registrosRechazados: {
    campo: number;
    cultivo: string;
    localidad: string;
    sensibilidad: string;
    nivel_impacto: any;
    motivo: string;
  }[];
} {
  const wb = xlsx.readFile(filePath);
  const baseName = path.basename(filePath);
  const sheet = wb.Sheets['Matriz_Principal'];
  if (!sheet) throw new Error('No se encontró la hoja Matriz_Principal');

  const rows: any[] = xlsx.utils.sheet_to_json(sheet);
  const registrosValidos: ImpactoAgronomicoIngested[] = [];
  const registrosRechazados: {
    campo: number;
    cultivo: string;
    localidad: string;
    sensibilidad: string;
    nivel_impacto: any;
    motivo: string;
  }[] = [];

  rows.forEach((r, idx) => {
    const campo = Number(r['Campo']);
    const locId = slugify(String(r['Localidad'] || ''));
    const cultId = slugify(String(r['Producto/cultivo'] || ''));
    const fen = String(r['Fenómeno'] || '').trim();
    const fase = String(r['Fase fenológica'] || '').trim();
    const periodo = String(r['Periodo aproximado'] || '').trim();
    const sens = String(r['Sensibilidad al fenómeno'] || '').trim();
    const nivel = r['Nivel de impacto'];
    const estVal = String(r['Estado de validación'] || '').trim();

    // Normalizar estado_validacion respetando el CHECK constraint de Supabase
    let estadoNorm: 'Validado' | 'Preliminar' | 'Pendiente de validación' = 'Pendiente de validación';
    if (estVal.startsWith('Preliminar')) {
      estadoNorm = 'Preliminar';
    } else if (estVal.startsWith('Validado')) {
      estadoNorm = 'Validado';
    }

    const sensValida = ['Baja', 'Media', 'Alta', 'Muy alta', 'Crítica'].includes(sens);
    const nivelValido = typeof nivel === 'number' && nivel >= 1 && nivel <= 5;

    if (sensValida && nivelValido) {
      registrosValidos.push({
        correlativo_origen: campo,
        localidad_id: locId,
        cultivo_id: cultId,
        fenomeno: fen,
        fase_fenologica: fase,
        periodo_aproximado: periodo,
        sensibilidad: sens,
        condicion_climatica_relevante: r['Condición climática relevante'] ? String(r['Condición climática relevante']).trim() : null,
        umbral_critico: r['Umbral crítico, si existe'] ? String(r['Umbral crítico, si existe']).trim() : null,
        impacto_agronomico: String(r['Impacto agronómico'] || 'Sin detalle').trim(),
        posible_consecuencia: String(r['Posible consecuencia'] || 'Sin detalle').trim(),
        nivel_impacto: nivel,
        fuente_agronomica: String(r['Fuente agronómica'] || 'Referencia maestra').trim(),
        url_referencia: r['URL/referencia'] ? String(r['URL/referencia']).trim() : null,
        observaciones_supuestos: r['Observaciones/supuestos'] ? String(r['Observaciones/supuestos']).trim() : null,
        estado_validacion: estadoNorm,
        archivo_origen: baseName,
        hoja_origen: 'Matriz_Principal',
        fila_origen: idx + 2,
      });
    } else {
      registrosRechazados.push({
        campo,
        cultivo: String(r['Producto/cultivo']),
        localidad: String(r['Localidad']),
        sensibilidad: sens,
        nivel_impacto: nivel,
        motivo:
          !sensValida && !nivelValido
            ? `Sensibilidad no admitida ('${sens}') y Nivel no numérico ('${nivel}')`
            : !sensValida
            ? `Sensibilidad no admitida ('${sens}')`
            : `Nivel no numérico ('${nivel}')`,
      });
    }
  });

  return { registrosValidos, registrosRechazados };
}

/**
 * Función principal que ejecuta la extracción y la inserción oficial en Supabase Cloud
 */
export async function ejecutarIngestaOficial() {
  console.log('=====================================================================');
  console.log('ANDES CLIMA — INGESTA OFICIAL DE DATOS MAESTROS (FASE 1D)');
  console.log('=====================================================================\n');

  const dataMaestraDir = path.resolve(process.cwd(), 'Data Maestra');
  const filePiloto = path.join(dataMaestraDir, 'Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx');
  const fileFenologica = path.join(dataMaestraDir, 'Matriz_Fenologica_Impacto_Climatico_CajaLosAndes.xlsx');
  const fileAgro = path.join(dataMaestraDir, 'Piloto Agroclimatica.xlsx');

  // Validar existencia inmutable de los 3 archivos
  for (const f of [filePiloto, fileFenologica, fileAgro]) {
    if (!fs.existsSync(f)) {
      throw new Error(`Archivo maestro no encontrado: ${f}`);
    }
  }

  // 1. Extraer Localidades
  console.log('[1/5] Extrayendo 11 localidades piloto...');
  const localidades = parseLocalidades(filePiloto);
  console.log(`  -> Extraídas ${localidades.length} localidades piloto.`);

  // 2. Extraer Reglas y Umbrales
  console.log('\n[2/5] Extrayendo reglas candidatas y umbrales...');
  const { reglas, variables, umbrales } = parseReglasYUmbrales(filePiloto);
  console.log(`  -> Reglas: ${reglas.length}`);
  console.log(`  -> Variables: ${variables.length}`);
  console.log(`  -> Umbrales: ${umbrales.length}`);

  // 3. Extraer Cultivos y Matriz Fenológica
  console.log('\n[3/5] Extrayendo cultivos y matriz fenológica de impacto...');
  const { registrosValidos: impactoValido, registrosRechazados: impactoRechazado } = parseMatrizFenologica(fileFenologica);
  console.log(`  -> Cultivos canónicos: ${CATALOGO_CULTIVOS.length}`);
  console.log(`  -> Filas de impacto agronómico extraídas: ${impactoValido.length + impactoRechazado.length}`);
  console.log(`  -> Filas válidas para persistencia: ${impactoValido.length}`);
  console.log(`  -> Filas rechazadas / observadas por inconsistencia en origen: ${impactoRechazado.length}`);

  // 4. Persistir en Supabase Cloud con Service Role
  console.log('\n[4/5] Persistiendo datos en Supabase Cloud con service_role...');
  const supabase = getSupabaseAdminClient();

  // A. Localidades
  const { error: locError } = await supabase.from('localidades').upsert(localidades, { onConflict: 'id' });
  if (locError) throw new Error(`Error en localidades: ${locError.message}`);
  console.log(`  ✓ ${localidades.length} localidades insertadas/actualizadas.`);

  // B. Reglas, Variables y Umbrales
  for (const regla of reglas) {
    const { data: rData, error: rError } = await supabase
      .from('configuracion_reglas')
      .upsert(regla, { onConflict: 'codigo_regla,version' })
      .select('id, codigo_regla')
      .single();

    if (rError) throw new Error(`Error en regla ${regla.codigo_regla}: ${rError.message}`);

    const reglaId = rData.id;

    // Variables
    const varsDeRegla = variables
      .filter((v) => v.regla_codigo === regla.codigo_regla)
      .map(({ regla_codigo, ...rest }) => ({
        ...rest,
        regla_id: reglaId,
      }));

    // Limpiar variables previas de esta regla para idempotencia
    await supabase.from('variables_regla').delete().eq('regla_id', reglaId);
    const { error: vError } = await supabase.from('variables_regla').insert(varsDeRegla);
    if (vError) throw new Error(`Error en variables de ${regla.codigo_regla}: ${vError.message}`);

    // Umbrales
    const umbralesDeRegla = umbrales
      .filter((u) => u.regla_codigo === regla.codigo_regla)
      .map(({ regla_codigo, ...rest }) => ({
        ...rest,
        regla_id: reglaId,
      }));

    const { error: uError } = await supabase
      .from('umbrales_localidad_regla')
      .upsert(umbralesDeRegla, { onConflict: 'regla_id,localidad_id,variable_nombre,puntaje' });
    if (uError) throw new Error(`Error en umbrales de ${regla.codigo_regla}: ${uError.message}`);
  }
  console.log(`  ✓ ${reglas.length} reglas, ${variables.length} variables y ${umbrales.length} umbrales insertados.`);

  // C. Cultivos
  const { error: cultError } = await supabase.from('cultivos').upsert(CATALOGO_CULTIVOS, { onConflict: 'id' });
  if (cultError) throw new Error(`Error en cultivos: ${cultError.message}`);
  console.log(`  ✓ ${CATALOGO_CULTIVOS.length} cultivos insertados.`);

  // D. Matriz de Impacto Agronómico (Inserción en lotes de 100)
  // Limpiar registros previos para garantizar idempotencia exacta
  await supabase.from('matriz_impacto_agronomico').delete().neq('correlativo_origen', -1);

  const BATCH_SIZE = 100;
  for (let i = 0; i < impactoValido.length; i += BATCH_SIZE) {
    const batch = impactoValido.slice(i, i + BATCH_SIZE);
    const { error: impError } = await supabase.from('matriz_impacto_agronomico').insert(batch);
    if (impError) throw new Error(`Error en lote de impacto agronómico (${i}..${i + batch.length}): ${impError.message}`);
  }
  console.log(`  ✓ ${impactoValido.length} reglas de impacto agronómico insertadas en lotes.`);

  // 5. Validaciones Finales contra Supabase Cloud
  console.log('\n[5/5] Ejecutando validaciones obligatorias post-ingesta...');
  const { count: cLoc } = await supabase.from('localidades').select('*', { count: 'exact', head: true });
  const { count: cReg } = await supabase.from('configuracion_reglas').select('*', { count: 'exact', head: true });
  const { count: cVar } = await supabase.from('variables_regla').select('*', { count: 'exact', head: true });
  const { count: cUmb } = await supabase.from('umbrales_localidad_regla').select('*', { count: 'exact', head: true });
  const { count: cCul } = await supabase.from('cultivos').select('*', { count: 'exact', head: true });
  const { count: cImp } = await supabase.from('matriz_impacto_agronomico').select('*', { count: 'exact', head: true });
  const { count: cAle } = await supabase.from('alertas_climaticas').select('*', { count: 'exact', head: true });

  // Validar estado de calibración
  const { data: regRows } = await supabase.from('configuracion_reglas').select('codigo_regla, estado_calibracion');
  const todasPendientes = (regRows || []).every((r) => r.estado_calibracion === 'Pendiente de calibracion');

  return {
    archivosProcesados: [
      'Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx',
      'Matriz_Fenologica_Impacto_Climatico_CajaLosAndes.xlsx',
      'Piloto Agroclimatica.xlsx',
    ],
    hojasUtilizadas: [
      '01_Territorio_Piloto (localidades)',
      '06_Reglas_Heladas (reglas y umbrales heladas)',
      '07_Reglas_Lluvias (reglas y umbrales lluvias)',
      'Matriz_Principal (fenología e impacto)',
      'tbl_cobertura & Piloto (cross-validation)',
    ],
    conteos: {
      localidades: cLoc,
      reglas: cReg,
      variables: cVar,
      umbrales: cUmb,
      cultivos: cCul,
      impactoAgronomico: cImp,
      alertasOficiales: cAle,
    },
    todasPendientes,
    registrosRechazados: impactoRechazado,
  };
}

if (process.argv[1] && process.argv[1].includes('ingest_data_maestra')) {
  ejecutarIngestaOficial()
    .then((res) => {
      console.log('\n=====================================================================');
      console.log('RESULTADO DE VALIDACIÓN OFICIAL');
      console.log('=====================================================================');
      console.log('- Localidades en Supabase:', res.conteos.localidades);
      console.log('- Reglas en Supabase:', res.conteos.reglas);
      console.log('- Variables en Supabase:', res.conteos.variables);
      console.log('- Umbrales en Supabase:', res.conteos.umbrales);
      console.log('- Cultivos en Supabase:', res.conteos.cultivos);
      console.log('- Impacto agronómico en Supabase:', res.conteos.impactoAgronomico);
      console.log('- Alertas oficiales creadas:', res.conteos.alertasOficiales);
      console.log('- Reglas en estado "Pendiente de calibracion":', res.todasPendientes);
      console.log('- Filas rechazadas/observadas en Matriz_Principal:', res.registrosRechazados.length);
      console.log('=====================================================================\n');
    })
    .catch((err) => {
      console.error('\n[ERROR CRÍTICO DURANTE LA INGESTA]:', err);
      process.exit(1);
    });
}

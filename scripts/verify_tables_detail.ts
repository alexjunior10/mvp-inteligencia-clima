/**
 * Verificador Detallado de Migración DDL en Supabase Cloud — FASE 1C
 * ANDES CLIMA
 */

try {
  process.loadEnvFile();
} catch {}

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const url = process.env.SUPABASE_URL || '';
const service = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const anon = process.env.SUPABASE_ANON_KEY || '';

const TABLAS_ESPERADAS = [
  'localidades',
  'configuracion_reglas',
  'variables_regla',
  'umbrales_localidad_regla',
  'pronosticos_meteorologicos',
  'riesgos_calculados',
  'cultivos',
  'matriz_impacto_agronomico',
  'alertas_climaticas',
  'boletines',
];

export async function auditarEsquemaSupabase() {
  if (!url || !service) {
    throw new Error('Variables de entorno no configuradas');
  }

  const clientAdmin = createClient(url, service, { auth: { persistSession: false } });
  const clientAnon = createClient(url, anon, { auth: { persistSession: false } });

  console.log('=====================================================================');
  console.log('AUDITORÍA DE MIGRACIÓN SUPABASE CLOUD — FASE 1C');
  console.log('Proyecto:', url.replace('https://', '').split('.')[0]);
  console.log('=====================================================================\n');

  const resultadoTablas: Record<string, { existe: boolean; anonBloqueado: boolean; filas: number }> = {};
  const errores: string[] = [];

  // 1. Verificar cada tabla con Admin y Anon
  for (const tabla of TABLAS_ESPERADAS) {
    // Admin query con limit(0) para forzar comprobación de tabla real
    const { data: adminData, error: adminError } = await clientAdmin
      .from(tabla)
      .select('*')
      .limit(0);

    const existe = !adminError;

    // Anon query: debe ser rechazada (error de permisos o RLS)
    const { data: anonData, error: anonError } = await clientAnon
      .from(tabla)
      .select('*')
      .limit(1);

    const anonBloqueado = Boolean(anonError);

    resultadoTablas[tabla] = {
      existe,
      anonBloqueado,
      filas: 0,
    };

    if (adminError) {
      errores.push(`Tabla '${tabla}': ${adminError.code} - ${adminError.message}`);
    }
  }

  // 2. Verificar que los 3 Excel originales estén intactos
  const dataDir = path.resolve(process.cwd(), 'Data Maestra');
  const excels = [
    'Matriz_Fenologica_Impacto_Climatico_CajaLosAndes.xlsx',
    'Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx',
    'Piloto Agroclimatica.xlsx',
  ];
  const excelsIntactos = excels.every((f) => fs.existsSync(path.join(dataDir, f)));

  // 3. Resumen
  const tablasCreadas = Object.keys(resultadoTablas).filter((t) => resultadoTablas[t].existe);
  const tablasFaltantes = TABLAS_ESPERADAS.filter((t) => !resultadoTablas[t].existe);
  const todasAnonBloqueadas = TABLAS_ESPERADAS.every((t) => resultadoTablas[t]?.anonBloqueado);

  return {
    tablasCreadas,
    tablasFaltantes,
    todasAnonBloqueadas,
    excelsIntactos,
    resultadoTablas,
    errores,
  };
}

if (process.argv[1] && process.argv[1].includes('verify_tables_detail')) {
  auditarEsquemaSupabase().then((res) => {
    console.log('Tablas Creadas (' + res.tablasCreadas.length + '/10):', res.tablasCreadas);
    console.log('Tablas Faltantes:', res.tablasFaltantes);
    console.log('Anon Bloqueado en todas las tablas:', res.todasAnonBloqueadas);
    console.log('Archivos Excel en Data Maestra Intactos:', res.excelsIntactos);
    if (res.errores.length > 0) {
      console.log('\nDetalle de Estado:', res.errores);
    }
  });
}

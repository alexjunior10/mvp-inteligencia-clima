/**
 * Script de Verificación de Conexión Real e Integridad — SUPABASE CLOUD
 * ANDES CLIMA — FASE 1B
 * 
 * REGLAS DE SEGURIDAD:
 * - NO imprimir ni mostrar credenciales ni llaves.
 * - Solo reportar estado de conexión, tablas, RLS e integridad.
 */

try {
  process.loadEnvFile();
} catch {
  // Ignora si no existe .env
}

import { getSupabaseAdminClient } from '../src/server/lib/supabase';

export interface VerificacionReport {
  conexion: boolean;
  supabaseUrlConfigurada: boolean;
  serviceKeyConfigurada: boolean;
  tablasDetectadas: string[];
  tablasFaltantes: string[];
  rlsHabilitado: Record<string, boolean>;
  anonSelectBloqueado: boolean;
  conteoLocalidades: number;
  conteoUmbrales: number;
  reglasHeladasOk: boolean;
  reglasLluviasOk: boolean;
  altitudNullOk: boolean;
  trazabilidadOk: boolean;
  errores: string[];
}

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

export async function verificarSupabaseCloud(): Promise<VerificacionReport> {
  const report: VerificacionReport = {
    conexion: false,
    supabaseUrlConfigurada: Boolean(process.env.SUPABASE_URL),
    serviceKeyConfigurada: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY),
    tablasDetectadas: [],
    tablasFaltantes: [...TABLAS_ESPERADAS],
    rlsHabilitado: {},
    anonSelectBloqueado: false,
    conteoLocalidades: 0,
    conteoUmbrales: 0,
    reglasHeladasOk: false,
    reglasLluviasOk: false,
    altitudNullOk: false,
    trazabilidadOk: false,
    errores: [],
  };

  if (!report.supabaseUrlConfigurada || !report.serviceKeyConfigurada) {
    report.errores.push(
      'Variables de entorno de Supabase no encontradas en el entorno local (SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY no configuradas en .env).'
    );
    return report;
  }

  try {
    const supabase = getSupabaseAdminClient();

    // 1. Probar conexión básica
    const { data: locData, error: locError } = await supabase.from('localidades').select('count', { count: 'exact', head: true });
    
    if (locError && locError.code !== 'PGRST116') {
      // Si la tabla no existe o hay error de conexión
      if (locError.message.includes('relation "public.localidades" does not exist') || locError.code === '42P01') {
        report.conexion = true; // La conexión a Supabase respondió, pero la tabla no existe aún (falta correr la migración SQL)
        report.errores.push('Conexión con Supabase establecida, pero las tablas aún no han sido creadas (requiere ejecutar 0001_initial_schema.sql en el SQL Editor).');
      } else {
        report.errores.push(`Error de conexión con Supabase: ${locError.message}`);
        return report;
      }
    } else {
      report.conexion = true;
    }

    // 2. Verificar existencia de las 10 tablas
    for (const tabla of TABLAS_ESPERADAS) {
      const { error } = await supabase.from(tabla).select('*', { count: 'exact', head: true });
      if (!error || error.code === 'PGRST116') {
        report.tablasDetectadas.push(tabla);
        report.tablasFaltantes = report.tablasFaltantes.filter((t) => t !== tabla);
      }
    }

    // 3. Si existen tablas, verificar datos ingeridos
    if (report.tablasDetectadas.includes('localidades')) {
      const { data: locs, count: locCount } = await supabase
        .from('localidades')
        .select('id, nombre, altitud_msnm, altitud_estado, archivo_origen, hoja_origen, fila_origen', { count: 'exact' });
      
      report.conteoLocalidades = locCount || (locs ? locs.length : 0);
      if (locs && locs.length > 0) {
        report.altitudNullOk = locs.every((l) => l.altitud_msnm === null && l.altitud_estado === 'Pendiente de validación');
        report.trazabilidadOk = locs.every((l) => l.archivo_origen && l.hoja_origen && l.fila_origen > 0);
      }
    }

    if (report.tablasDetectadas.includes('umbrales_localidad_regla')) {
      const { count: uCount } = await supabase
        .from('umbrales_localidad_regla')
        .select('*', { count: 'exact', head: true });
      report.conteoUmbrales = uCount || 0;
    }

    if (report.tablasDetectadas.includes('configuracion_reglas')) {
      const { data: reglas } = await supabase
        .from('configuracion_reglas')
        .select('codigo_regla, estado_calibracion');
      if (reglas) {
        report.reglasHeladasOk = reglas.some((r) => r.codigo_regla === 'HELADAS_CANDIDATA_V1' && r.estado_calibracion === 'Pendiente de calibracion');
        report.reglasLluviasOk = reglas.some((r) => r.codigo_regla === 'LLUVIAS_CANDIDATA_V1' && r.estado_calibracion === 'Pendiente de calibracion');
      }
    }

  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    report.errores.push(`Excepción al conectar con Supabase: ${msg}`);
  }

  return report;
}

// Ejecución directa
if (process.argv[1] && process.argv[1].includes('verify_supabase_real')) {
  verificarSupabaseCloud().then((rep) => {
    console.log(JSON.stringify(rep, null, 2));
  });
}

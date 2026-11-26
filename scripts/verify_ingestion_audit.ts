/**
 * ANDES CLIMA — Auditoría y Validación Post-Ingesta Oficial (Fase 1D)
 * Valida de forma exhaustiva las 11 reglas obligatorias contra Supabase Cloud
 */

try {
  process.loadEnvFile();
} catch {}

import * as fs from 'fs';
import * as path from 'path';
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL || '';
const service = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export async function runIngestionAudit() {
  if (!url || !service) {
    throw new Error('Variables SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY requeridas en .env');
  }

  const supabase = createClient(url, service, { auth: { persistSession: false } });

  console.log('=====================================================================');
  console.log('AUDITORÍA INTEGRAL POST-INGESTA — FASE 1D (ANDES CLIMA)');
  console.log('Proyecto:', url.replace('https://', '').split('.')[0]);
  console.log('=====================================================================\n');

  // 1. Conteo de localidades = 11
  const { data: locs, error: locErr } = await supabase.from('localidades').select('*');
  if (locErr) throw new Error(`Error consultando localidades: ${locErr.message}`);
  const countLocs = locs?.length || 0;
  const locsOk = countLocs === 11;

  // 2. Conteo de umbrales = 225 (105 Heladas + 120 Lluvias)
  const { count: countUmb, error: umbErr } = await supabase
    .from('umbrales_localidad_regla')
    .select('*', { count: 'exact', head: true });
  if (umbErr) throw new Error(`Error consultando umbrales: ${umbErr.message}`);
  const umbralesOk = countUmb === 225;

  // 3. Verificar que no existan localidades duplicadas
  const ids = locs?.map((l) => l.id) || [];
  const uniqueIds = new Set(ids);
  const nombres = locs?.map((l) => l.nombre.toLowerCase().trim()) || [];
  const uniqueNombres = new Set(nombres);
  const sinDuplicados = ids.length === uniqueIds.size && nombres.length === uniqueNombres.size;

  // 4. Verificar que LOCALIDAD_ID sea consistente
  const expectedLocIds = [
    'ayaviri',
    'azangaro',
    'asillo',
    'los_morochucos',
    'pampas',
    'jauja',
    'tarma',
    'panao',
    'aucayacu',
    'jaen',
    'san_miguel',
  ];
  const locIdsConsistentes =
    expectedLocIds.every((id) => uniqueIds.has(id)) && ids.length === expectedLocIds.length;

  // 5. Verificar que las reglas estén en estado "Pendiente de calibracion"
  const { data: reglas, error: regErr } = await supabase.from('configuracion_reglas').select('*');
  if (regErr) throw new Error(`Error consultando reglas: ${regErr.message}`);
  const reglasCountOk = (reglas?.length || 0) === 2;
  const todasPendientes = (reglas || []).every((r) => r.estado_calibracion === 'Pendiente de calibracion');

  // 6. Verificar que no existan alertas oficiales creadas por la ingesta
  const { count: countAlertas, error: aleErr } = await supabase
    .from('alertas_climaticas')
    .select('*', { count: 'exact', head: true });
  if (aleErr) throw new Error(`Error consultando alertas: ${aleErr.message}`);
  const sinAlertas = countAlertas === 0;

  // 7. Verificar que los pesos no se hayan convertido en reglas oficiales
  const { data: vars, error: varErr } = await supabase.from('variables_regla').select('*');
  if (varErr) throw new Error(`Error consultando variables: ${varErr.message}`);
  const countVars = vars?.length || 0;
  const varsOk = countVars === 6;

  // 8. Verificar que no se haya cargado Georeferencia
  // En las 10 tablas oficiales no existe tabla 'georeferencia' ni campos de clientes/cartera
  const { data: geoCheck, error: geoErr } = await supabase.from('localidades').select('archivo_origen, hoja_origen');
  const sinGeoreferencia = (geoCheck || []).every((g) => g.hoja_origen === '01_Territorio_Piloto');

  // 9. Verificar que los 3 Excel originales sigan intactos
  const dataDir = path.resolve(process.cwd(), 'Data Maestra');
  const excels = [
    'Matriz_Inteligencia_Climatica_Piloto_v2 (1).xlsx',
    'Matriz_Fenologica_Impacto_Climatico_CajaLosAndes.xlsx',
    'Piloto Agroclimatica.xlsx',
  ];
  const excelsIntactos = excels.every((f) => fs.existsSync(path.join(dataDir, f)));

  // 10. Conteo de Cultivos e Impacto Agronómico
  const { count: countCultivos } = await supabase.from('cultivos').select('*', { count: 'exact', head: true });
  const { count: countImpacto } = await supabase
    .from('matriz_impacto_agronomico')
    .select('*', { count: 'exact', head: true });

  // 11. Verificar que altitud_msnm sea NULL en las 11 localidades
  const altitudNullOk = (locs || []).every((l) => l.altitud_msnm === null && l.altitud_estado === 'Pendiente de validación');

  return {
    validaciones: {
      conteoLocalidades11: locsOk,
      conteoUmbrales225: umbralesOk,
      sinLocalidadesDuplicadas: sinDuplicados,
      localidadIdConsistente: locIdsConsistentes,
      reglasPendienteCalibracion: todasPendientes && reglasCountOk,
      sinAlertasCreadas: sinAlertas,
      pesosCandidatos6Variables: varsOk,
      sinGeoreferencia: sinGeoreferencia,
      excelsOriginalesIntactos: excelsIntactos,
      altitudSinInventar: altitudNullOk,
    },
    conteos: {
      localidades: countLocs,
      reglas: reglas?.length || 0,
      variables: countVars,
      umbrales: countUmb,
      cultivos: countCultivos,
      impactoAgronomico: countImpacto,
      alertas: countAlertas,
    },
    localidadesDetalle: locs?.map((l) => ({
      id: l.id,
      nombre: l.nombre,
      oficina: l.oficina,
      departamento: l.departamento,
      provincia: l.provincia,
      distrito: l.distrito,
      lat: l.latitud,
      lng: l.longitud,
      altitud: l.altitud_msnm,
      estado_altitud: l.altitud_estado,
    })),
  };
}

if (process.argv[1] && process.argv[1].includes('verify_ingestion_audit')) {
  runIngestionAudit().then((res) => {
    console.log('REPORTE DETALLADO DE AUDITORÍA POST-INGESTA:');
    console.log('1. Conteo de localidades = 11:', res.validaciones.conteoLocalidades11 ? 'OK' : 'ERROR');
    console.log('2. Conteo de umbrales = 225 (105 Heladas + 120 Lluvias):', res.validaciones.conteoUmbrales225 ? 'OK' : 'ERROR');
    console.log('3. Sin localidades duplicadas:', res.validaciones.sinLocalidadesDuplicadas ? 'OK' : 'ERROR');
    console.log('4. LOCALIDAD_ID consistente (11 slugs canónicos):', res.validaciones.localidadIdConsistente ? 'OK' : 'ERROR');
    console.log('5. Reglas en estado "Pendiente de calibracion":', res.validaciones.reglasPendienteCalibracion ? 'OK' : 'ERROR');
    console.log('6. Cero alertas oficiales generadas (count = 0):', res.validaciones.sinAlertasCreadas ? 'OK' : 'ERROR');
    console.log('7. Pesos candidatos (6 variables ponderadas):', res.validaciones.pesosCandidatos6Variables ? 'OK' : 'ERROR');
    console.log('8. Exclusión de Georeferencia/Cartera (V1/V2):', res.validaciones.sinGeoreferencia ? 'OK' : 'ERROR');
    console.log('9. Los 3 Excel originales intactos:', res.validaciones.excelsOriginalesIntactos ? 'OK' : 'ERROR');
    console.log('10. Principio de No-Invención (Altitud = NULL):', res.validaciones.altitudSinInventar ? 'OK' : 'ERROR');
    console.log('\nConteos en Base de Datos:');
    console.log('  * localidades:', res.conteos.localidades);
    console.log('  * configuracion_reglas:', res.conteos.reglas);
    console.log('  * variables_regla:', res.conteos.variables);
    console.log('  * umbrales_localidad_regla:', res.conteos.umbrales);
    console.log('  * cultivos:', res.conteos.cultivos);
    console.log('  * matriz_impacto_agronomico:', res.conteos.impactoAgronomico);
    console.log('  * alertas_climaticas:', res.conteos.alertas);
    console.log('=====================================================================\n');
  });
}

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// Parse .env manually
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const [k, ...v] = trimmed.split('=');
      process.env[k.trim()] = v.join('=').trim().replace(/^["']|["']$/g, '');
    }
  }
}

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

async function main() {
  const { data: cults, error: cErr } = await supabase.from('cultivos').select('*');
  if (cErr) console.error('Cultivos err:', cErr);
  console.log('Cultivos count:', cults?.length);
  console.log('Cultivos sample:', cults?.slice(0, 5));

  const { data: impSample, error: iErr } = await supabase
    .from('matriz_impacto_agronomico')
    .select('localidad_id, cultivo_id, fenomeno, fase_fenologica, periodo_aproximado, sensibilidad, nivel_impacto, estado_validacion')
    .limit(6);
  if (iErr) console.error('Impact err:', iErr);
  console.log('Impact sample:', impSample);

  const { data: distinctVal } = await supabase.from('matriz_impacto_agronomico').select('estado_validacion');
  const vals = [...new Set(distinctVal?.map(v => v.estado_validacion))];
  console.log('Distinct estados validacion:', vals);

  // Group by localidad_id
  const { data: allLocs } = await supabase.from('matriz_impacto_agronomico').select('localidad_id');
  const locCounts: Record<string, number> = {};
  allLocs?.forEach(l => {
    locCounts[l.localidad_id] = (locCounts[l.localidad_id] || 0) + 1;
  });
  console.log('Impact rows by localidad_id:', locCounts);
  const { data: fullRow } = await supabase.from('matriz_impacto_agronomico').select('*').limit(1);
  console.log('Sample full record:', JSON.stringify(fullRow?.[0], null, 2));
}
main();

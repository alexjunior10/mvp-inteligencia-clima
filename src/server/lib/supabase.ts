import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Cliente Privado de Supabase — ANDES CLIMA
 * REGLA INSTITUCIONAL: Este módulo se ejecuta exclusivamente en el servidor (backend/scripts).
 * NUNCA importar ni ejecutar en el navegador/frontend.
 */

try {
  process.loadEnvFile();
} catch {
  // Ignora si no existe .env en el entorno
}

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || '';

if (!supabaseUrl && process.env.NODE_ENV !== 'test') {
  console.warn('[ANDES CLIMA] ADVERTENCIA: SUPABASE_URL no está configurada en las variables de entorno.');
}

/**
 * Cliente con privilegios administrativos (service_role) para scripts de ingesta y tareas de fondo.
 */
export function getSupabaseAdminClient(): SupabaseClient {
  const key = supabaseServiceRoleKey || supabaseAnonKey;
  if (!supabaseUrl || !key) {
    throw new Error('Credenciales de Supabase no configuradas (SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY requeridas).');
  }
  return createClient(supabaseUrl, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Cliente autenticado con token JWT para respetar RLS en peticiones de usuarios.
 */
export function getSupabaseUserClient(jwtToken: string): SupabaseClient {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Credenciales de Supabase no configuradas (SUPABASE_URL y SUPABASE_ANON_KEY requeridas).');
  }
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

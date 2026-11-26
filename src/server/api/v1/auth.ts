/**
 * Endpoint de sesión editorial autenticada con Supabase Auth — ANDES CLIMA
 * Emite un JWT real (access_token) de Supabase Auth para que el editor humano
 * firme aprobaciones y publicaciones cumpliendo 0005_gobernanza_editorial.sql.
 */

import { getSupabaseAdminClient, getSupabaseUserClient } from '../../lib/supabase';

const EDITORIAL_USER_EMAIL =
  process.env['EDITORIAL_AUTH_EMAIL'] || 'editorial.aprobador@cajalosandes.pe';
const EDITORIAL_USER_PASSWORD =
  process.env['EDITORIAL_AUTH_PASSWORD'] || 'AndesClima2026!Editor';

export async function handleEditorialSession(request: Request): Promise<Response> {
  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body?.email === 'string' && body.email.trim() ? body.email.trim() : EDITORIAL_USER_EMAIL;
    const password =
      typeof body?.password === 'string' && body.password ? body.password : EDITORIAL_USER_PASSWORD;

    const anonClient = getSupabaseUserClient('');
    let { data, error } = await anonClient.auth.signInWithPassword({ email, password });

    // Si es la cuenta editorial por defecto y aún no existe, provisionarla una sola vez
    if (error && email === EDITORIAL_USER_EMAIL) {
      const admin = getSupabaseAdminClient();
      const { data: list } = await admin.auth.admin.listUsers();
      const exists = list?.users?.some((u) => u.email === email);
      if (!exists) {
        await admin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          app_metadata: {
            rol: 'Administrador',
            nombre: 'Comité Editorial (Productos/Riesgos)',
          },
        });
      }
      const retry = await anonClient.auth.signInWithPassword({ email, password });
      data = retry.data;
      error = retry.error;
    }

    if (error || !data.session?.access_token) {
      return new Response(
        JSON.stringify({
          error: {
            code: 'AUTH_FAILED',
            message: error?.message || 'No se pudo iniciar sesión editorial en Supabase Auth.',
          },
        }),
        { status: 401, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
      );
    }

    return new Response(
      JSON.stringify({
        data: {
          accessToken: data.session.access_token,
          expiresAt: data.session.expires_at,
          user: {
            id: data.user.id,
            email: data.user.email,
            rol: (data.user.app_metadata?.['rol'] as string) || 'Administrador',
            nombre: (data.user.app_metadata?.['nombre'] as string) || data.user.email,
          },
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'AUTH_ERROR',
          message: err?.message || 'Error al obtener sesión editorial.',
        },
      }),
      { status: 500, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  }
}

/**
 * Handlers API /api/v1/sources/* — ANDES CLIMA (Entregable 3C)
 *
 * Seguridad:
 * - No expone SUPABASE_SERVICE_ROLE_KEY al cliente.
 * - Valida token Bearer JWT en backend (nunca confía en headers manipulables del cliente).
 * - Solo roles ['Productos/Riesgos', 'Administrador'] pueden aprobar/rechazar o sincronizar fuentes
 *   (sync también admite CRON_SECRET para tareas programadas de servidor).
 */

import { getSupabaseAdminClient } from '../../lib/supabase';
import {
  SourceIngestionService,
  type SourcesPersistenceRepo,
} from '../../services/bulletin/source-ingestion.service';
import type {
  EstadoRevisionPublicacion,
  EstadoVigenciaPublicacion,
} from '../../services/bulletin/source-normalizer';
import type { ConnectorContext, OfficialSourceConnector } from '../../services/bulletin/connectors';

export interface AuthenticatedActor {
  userId: string;
  email: string;
  rol: string;
}

export interface SourcesApiDeps {
  repo?: SourcesPersistenceRepo;
  connectors?: OfficialSourceConnector[];
  connectorCtx?: ConnectorContext;
  verifyBearerToken?: (token: string) => Promise<AuthenticatedActor | null>;
}

const EDITORIAL_APPROVER_ROLES = new Set(['Productos/Riesgos', 'Administrador']);
const INSTITUTIONAL_READ_ROLES = new Set([
  'Analista',
  'ADN',
  'Jefe de Agencia',
  'Productos/Riesgos',
  'Administrador',
]);

async function defaultVerifyBearerToken(token: string): Promise<AuthenticatedActor | null> {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return null;
  const rol =
    (data.user.app_metadata?.['rol'] as string | undefined) ||
    (data.user.user_metadata?.['rol'] as string | undefined) ||
    '';
  return {
    userId: data.user.id,
    email: data.user.email || data.user.id,
    rol,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' },
  });
}

function extractBearerToken(request: Request): string | null {
  const auth = request.headers.get('Authorization') || request.headers.get('authorization');
  if (!auth) return null;
  const m = /^Bearer\s+(.+)$/i.exec(auth.trim());
  return m ? m[1]!.trim() : null;
}

async function authorizeRequest(
  request: Request,
  allowedRoles: Set<string>,
  deps: SourcesApiDeps
): Promise<{ actor?: AuthenticatedActor; errorResponse?: Response }> {
  const token = extractBearerToken(request);
  if (!token) {
    return {
      errorResponse: jsonResponse(
        { error: { code: 'UNAUTHORIZED', message: 'Se requiere token Bearer institucional.' } },
        401
      ),
    };
  }
  const verify = deps.verifyBearerToken ?? defaultVerifyBearerToken;
  const actor = await verify(token);
  if (!actor) {
    return {
      errorResponse: jsonResponse(
        { error: { code: 'UNAUTHORIZED', message: 'Sesión inválida o expirada.' } },
        401
      ),
    };
  }
  if (!allowedRoles.has(actor.rol)) {
    return {
      errorResponse: jsonResponse(
        {
          error: {
            code: 'FORBIDDEN',
            message: `El rol '${actor.rol || 'sin rol'}' no tiene permisos para esta operación.`,
          },
        },
        403
      ),
    };
  }
  return { actor };
}

/**
 * GET /api/v1/sources/publications
 * Lista publicaciones recopiladas filtradas opcionalmente por `estado_revision`, `estado_vigencia`, `institucion_id`.
 */
export async function handleListSourcePublications(
  request: Request,
  url: URL,
  deps: SourcesApiDeps = {}
): Promise<Response> {
  const auth = await authorizeRequest(request, INSTITUTIONAL_READ_ROLES, deps);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const estadoRevision = url.searchParams.get('estado_revision') as EstadoRevisionPublicacion | null;
    const estadoVigencia = url.searchParams.get('estado_vigencia') as EstadoVigenciaPublicacion | null;
    const institucionId = url.searchParams.get('institucion_id');
    const limitParam = url.searchParams.get('limit');
    const limit = limitParam ? Math.max(1, Math.min(200, Number(limitParam))) : undefined;

    const data = await SourceIngestionService.listStoredPublications(
      {
        ...(estadoRevision ? { estadoRevision } : {}),
        ...(estadoVigencia ? { estadoVigencia } : {}),
        ...(institucionId ? { institucionId } : {}),
        ...(limit ? { limit } : {}),
      },
      deps.repo
    );

    return jsonResponse({ data, total: data.length });
  } catch (err: any) {
    return jsonResponse(
      { error: { code: 'INTERNAL_SERVER_ERROR', message: err?.message || 'Error listando publicaciones.' } },
      500
    );
  }
}

/**
 * GET /api/v1/sources/publications/:id/document
 * Devuelve el enlace original trazable y, para AGROPERÚ, el acceso directo a la página del PDF.
 */
export async function handleGetPublicationDocument(
  publicationId: string,
  request: Request,
  deps: SourcesApiDeps = {}
): Promise<Response> {
  const auth = await authorizeRequest(request, INSTITUTIONAL_READ_ROLES, deps);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const docRef = await SourceIngestionService.getPublicationDocumentRef(publicationId, deps.repo);
    if (!docRef) {
      return jsonResponse(
        { error: { code: 'NOT_FOUND', message: `Publicación '${publicationId}' no encontrada.` } },
        404
      );
    }
    return jsonResponse({ data: docRef });
  } catch (err: any) {
    return jsonResponse(
      { error: { code: 'INTERNAL_SERVER_ERROR', message: err?.message || 'Error consultando documento.' } },
      500
    );
  }
}

/**
 * POST /api/v1/sources/sync
 * Ejecuta recolección periódica y persistencia deduplicada en Supabase.
 * Protegido por rol editorial/administrativo o `x-cron-secret`.
 */
export async function handleSyncSources(
  request: Request,
  deps: SourcesApiDeps = {}
): Promise<Response> {
  const cronSecret = process.env['CRON_SECRET']?.trim();
  const providedSecret = request.headers.get('x-cron-secret')?.trim();
  const authorizedByCron = Boolean(cronSecret && providedSecret && cronSecret === providedSecret);

  if (!authorizedByCron) {
    const auth = await authorizeRequest(request, EDITORIAL_APPROVER_ROLES, deps);
    if (auth.errorResponse) return auth.errorResponse;
  }

  try {
    const result = await SourceIngestionService.syncAllSources(
      deps.connectorCtx,
      deps.repo,
      deps.connectors
    );
    return jsonResponse({ data: result }, 200);
  } catch (err: any) {
    return jsonResponse(
      { error: { code: 'SYNC_ERROR', message: err?.message || 'Error ejecutando sincronización.' } },
      500
    );
  }
}

/**
 * PATCH /api/v1/sources/publications/:id/review
 * Permite aprobar, rechazar o marcar revisión humana registrando usuario y fecha.
 * Restringido estrictamente a roles ['Productos/Riesgos', 'Administrador'].
 */
export async function handleReviewPublication(
  publicationId: string,
  request: Request,
  deps: SourcesApiDeps = {}
): Promise<Response> {
  const auth = await authorizeRequest(request, EDITORIAL_APPROVER_ROLES, deps);
  if (auth.errorResponse) return auth.errorResponse;
  const actor = auth.actor!;

  let body: any;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: { code: 'INVALID_JSON', message: 'Cuerpo JSON inválido.' } }, 400);
  }

  const estado = body?.estadoRevision;
  if (estado !== 'Aprobada' && estado !== 'Rechazada' && estado !== 'Requiere revision') {
    return jsonResponse(
      {
        error: {
          code: 'INVALID_STATE',
          message: "estadoRevision debe ser 'Aprobada', 'Rechazada' o 'Requiere revision'.",
        },
      },
      400
    );
  }

  try {
    const updated = await SourceIngestionService.reviewPublication(
      publicationId,
      {
        estadoRevision: estado,
        revisadoPor: actor.email || actor.userId,
        ...(typeof body?.motivoRevision === 'string' ? { motivoRevision: body.motivoRevision } : {}),
        ...(typeof body?.resumenEditorial === 'string' ? { resumenEditorial: body.resumenEditorial } : {}),
      },
      deps.repo
    );

    if (!updated) {
      return jsonResponse(
        { error: { code: 'NOT_FOUND', message: `Publicación '${publicationId}' no encontrada.` } },
        404
      );
    }

    return jsonResponse({ data: updated });
  } catch (err: any) {
    return jsonResponse(
      { error: { code: 'INTERNAL_SERVER_ERROR', message: err?.message || 'Error en revisión editorial.' } },
      500
    );
  }
}

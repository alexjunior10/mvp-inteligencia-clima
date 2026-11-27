/**
 * Handlers para /api/v1/bulletins — ANDES CLIMA
 * Expone endpoints REST para generación con IA, consulta y persistencia de boletines editoriales.
 */

import { BulletinService } from '../../services/bulletin/bulletin.service';
import type { ContenidoBoletin, EstadoBoletin } from '../../../lib/boletines-store';

export async function handleGetBulletins(): Promise<Response> {
  try {
    const list = await BulletinService.list();
    return new Response(JSON.stringify({ data: list }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'BULLETINS_FETCH_ERROR',
          message: err?.message || 'Error al obtener los boletines.',
        },
      }),
      { status: 500, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  }
}

export async function handleGenerateBulletin(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const { tipo = 'Quincenal', desde, hasta, localidades, secciones, autor } = body || {};

    if (tipo === 'Extraordinario' && (!desde || !hasta)) {
      return new Response(
        JSON.stringify({
          error: {
            code: 'MISSING_DATE_RANGE',
            message: "Para boletines extraordinarios, los parámetros 'desde' y 'hasta' son requeridos (formato YYYY-MM-DD).",
          },
        }),
        { status: 400, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
      );
    }

    const nuevoBoletin = await BulletinService.generate({
      tipo,
      desde,
      hasta,
      localidades,
      secciones,
      autor,
    });

    return new Response(JSON.stringify({ data: nuevoBoletin }), {
      status: 201,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  } catch (err: any) {
    const message = err?.message || 'Error durante la generación del boletín.';
    const isHistorical = message.includes('INFORMACION_HISTORICA_NO_DISPONIBLE');
    return new Response(
      JSON.stringify({
        error: {
          code: isHistorical ? 'HISTORICAL_DATA_UNAVAILABLE' : 'GENERATION_ERROR',
          message,
        },
      }),
      {
        status: isHistorical ? 400 : 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}

function extractBearerToken(request: Request): string | undefined {
  const auth = request.headers.get('Authorization') || request.headers.get('authorization');
  if (!auth) return undefined;
  const m = /^Bearer\s+(.+)$/i.exec(auth.trim());
  return m ? m[1]!.trim() : undefined;
}

export async function handleUpdateBulletin(id: string, request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const contenido: ContenidoBoletin = body?.contenido;
    const usuario = typeof body?.usuario === 'string' ? body.usuario : undefined;
    const comentario = typeof body?.comentario === 'string' ? body.comentario : undefined;
    const jwtToken = extractBearerToken(request);

    if (!contenido) {
      return new Response(
        JSON.stringify({
          error: {
            code: 'MISSING_CONTENT',
            message: "El cuerpo de la petición debe incluir 'contenido'.",
          },
        }),
        { status: 400, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
      );
    }

    const result = await BulletinService.updateContent(id, contenido, usuario, comentario, jwtToken);
    return new Response(JSON.stringify({ data: result }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  } catch (err: any) {
    const message = err?.message || 'Error al actualizar el boletín.';
    const isImmutable = /PUBLICADO/i.test(message);
    return new Response(
      JSON.stringify({
        error: {
          code: isImmutable ? 'IMMUTABLE_BULLETIN' : 'UPDATE_ERROR',
          message,
        },
      }),
      { status: isImmutable ? 409 : 500, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  }
}

export async function handleRegenerateBulletin(id: string, request: Request): Promise<Response> {
  try {
    const body = await request.json().catch(() => ({}));
    const autor = typeof body?.autor === 'string' ? body.autor : undefined;
    const actualizado = await BulletinService.regenerate(id, autor);
    return new Response(JSON.stringify({ data: actualizado }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  } catch (err: any) {
    const message = err?.message || 'Error al regenerar el boletín.';
    const isConflict = message.includes('No se puede regenerar');
    const isNotFound = message.includes('no encontrado');
    return new Response(
      JSON.stringify({
        error: {
          code: isNotFound ? 'NOT_FOUND' : isConflict ? 'INVALID_STATE' : 'REGENERATION_ERROR',
          message,
        },
      }),
      {
        status: isNotFound ? 404 : isConflict ? 409 : 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}

export async function handleUpdateBulletinStatus(id: string, request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const { estado, usuario, observaciones, destinatarios } = body || {};
    const jwtToken = extractBearerToken(request);

    if (!estado) {
      return new Response(
        JSON.stringify({
          error: {
            code: 'MISSING_STATUS',
            message: "El campo 'estado' es requerido.",
          },
        }),
        { status: 400, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
      );
    }

    const result = await BulletinService.updateStatus(id, estado as EstadoBoletin, usuario, {
      ...(typeof observaciones === 'string' ? { observaciones } : {}),
      ...(typeof destinatarios === 'number' ? { destinatarios } : {}),
      ...(jwtToken ? { jwtToken } : {}),
    });
    return new Response(
      JSON.stringify({ data: { success: result.success, estado, boletin: result.boletin } }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  } catch (err: any) {
    const message = err?.message || 'Error al actualizar el estado del boletín.';
    const isValidation = /Transición no permitida|observaciones|no encontrado/i.test(message);
    const isGovernance = /service_role|autorizado|coincidir/i.test(message);
    return new Response(
      JSON.stringify({
        error: {
          code: isGovernance ? 'GOVERNANCE_ERROR' : isValidation ? 'INVALID_TRANSITION' : 'STATUS_UPDATE_ERROR',
          message,
        },
      }),
      {
        status: isGovernance ? 403 : isValidation ? 409 : 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}

export async function handleGetBulletinHistory(id: string): Promise<Response> {
  try {
    const history = await BulletinService.getHistory(id);
    return new Response(JSON.stringify({ data: history }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'HISTORY_FETCH_ERROR',
          message: err?.message || 'Error al obtener el historial del boletín.',
        },
      }),
      { status: 500, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  }
}

export async function handleDeleteBulletin(id: string, request: Request): Promise<Response> {
  try {
    const body = await request.json().catch(() => ({}));
    const usuario = typeof body?.usuario === 'string' ? body.usuario : undefined;
    const result = await BulletinService.deleteBulletin(id, usuario);
    return new Response(JSON.stringify({ data: result }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  } catch (err: any) {
    const message = err?.message || 'Error al eliminar el boletín.';
    const isNotFound = /no encontrado/i.test(message);
    const isConflict = /APROBADO|PUBLICADO/i.test(message);
    return new Response(
      JSON.stringify({
        error: {
          code: isNotFound ? 'NOT_FOUND' : isConflict ? 'IMMUTABLE_BULLETIN' : 'DELETE_ERROR',
          message,
        },
      }),
      {
        status: isNotFound ? 404 : isConflict ? 409 : 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}

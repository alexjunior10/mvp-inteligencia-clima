/**
 * Enrutador principal de la API Headless /api/v1 — ANDES CLIMA
 * FASE 2B: PASO 1
 */

import { handleGetLocations } from './locations';
import { handleGetWeatherForecast } from './weather';
import { handleGetWeatherGrid } from './weather-grid';
import { handleGetRisks } from './risks';
import { handleGetRulesMatrix } from './rules-matrix';
import { handleGetPhenology } from './phenology';
import { handleGetAgroImpact } from './agro-impact';
import { handleGetDrought } from './drought';
import {
  handleDeleteBulletin,
  handleGetBulletins,
  handleGetBulletinHistory,
  handleGenerateBulletin,
  handleRegenerateBulletin,
  handleUpdateBulletin,
  handleUpdateBulletinStatus,
} from './bulletins';
import {
  handleGetPublicationDocument,
  handleListSourcePublications,
  handleReviewPublication,
  handleSyncSources,
} from './sources';
import { handleEditorialSession } from './auth';
import { handleEvaluateCopiloto, handleGeocodeAddress } from './copiloto';
import { handleGetCopilotoMetrics, handleTrackCopilotoEvent } from './copiloto-metrics';
import { handleGetClientesMetrics, handleTrackClientesEvent } from './clientes-metrics';
import { handleGetBoletinOficina } from './boletin-oficina';

export async function handleApiV1Request(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/+$/, ''); // Normalizar trailing slash

  // Soporte preflight CORS
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  }

  let response: Response;

  // Enrutamiento de métodos GET
  if (request.method === 'GET') {
    switch (pathname) {
      case '/api/v1/locations':
        response = await handleGetLocations();
        break;

      case '/api/v1/copiloto/geocode':
        response = await handleGeocodeAddress(url);
        break;

      case '/api/v1/copiloto/metrics':
        response = await handleGetCopilotoMetrics(url);
        break;

      case '/api/v1/clientes/metrics':
        response = await handleGetClientesMetrics(url);
        break;

      case '/api/v1/weather/forecast':
        response = await handleGetWeatherForecast(url);
        break;

      case '/api/v1/weather/grid':
        response = await handleGetWeatherGrid(url);
        break;

      case '/api/v1/risks':
        response = await handleGetRisks(url);
        break;

      case '/api/v1/rules/matrix':
        response = await handleGetRulesMatrix(url);
        break;

      case '/api/v1/phenology':
        response = await handleGetPhenology(url);
        break;

      case '/api/v1/agro-impact':
        response = await handleGetAgroImpact(url);
        break;

      case '/api/v1/drought':
        response = await handleGetDrought();
        break;

      case '/api/v1/bulletins':
        response = await handleGetBulletins();
        break;

      case '/api/v1/boletin-oficina':
        response = await handleGetBoletinOficina(url);
        break;

      case '/api/v1/sources/publications':
        response = await handleListSourcePublications(request, url);
        break;

      default: {
        const docMatch = pathname.match(/^\/api\/v1\/sources\/publications\/([^/]+)\/document$/);
        const historyMatch = pathname.match(/^\/api\/v1\/bulletins\/([^/]+)\/history$/);
        if (historyMatch) {
          response = await handleGetBulletinHistory(historyMatch[1]!);
        } else if (docMatch) {
          response = await handleGetPublicationDocument(docMatch[1]!, request);
        } else {
          response = new Response(
            JSON.stringify({
              error: {
                code: 'ENDPOINT_NOT_FOUND',
                message: `El endpoint '${pathname}' no existe en la API /api/v1.`,
              },
            }),
            {
              status: 404,
              headers: { 'Content-Type': 'application/json; charset=utf-8' },
            }
          );
        }
        break;
      }
    }
  } else if (request.method === 'POST') {
    const regenerateMatch = pathname.match(/^\/api\/v1\/bulletins\/([^/]+)\/regenerate$/);
    if (pathname === '/api/v1/bulletins/generate') {
      response = await handleGenerateBulletin(request);
    } else if (pathname === '/api/v1/auth/editorial-session') {
      response = await handleEditorialSession(request);
    } else if (regenerateMatch) {
      response = await handleRegenerateBulletin(regenerateMatch[1]!, request);
    } else if (pathname === '/api/v1/sources/sync') {
      response = await handleSyncSources(request);
    } else if (pathname === '/api/v1/copiloto/evaluate') {
      response = await handleEvaluateCopiloto(request);
    } else if (pathname === '/api/v1/copiloto/track') {
      response = await handleTrackCopilotoEvent(request);
    } else if (pathname === '/api/v1/clientes/track') {
      response = await handleTrackClientesEvent(request);
    } else {
      response = new Response(
        JSON.stringify({
          error: {
            code: 'ENDPOINT_NOT_FOUND',
            message: `El endpoint '${pathname}' no existe en la API /api/v1 para POST.`,
          },
        }),
        {
          status: 404,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }
  } else if (request.method === 'PUT') {
    const match = pathname.match(/^\/api\/v1\/bulletins\/([^/]+)$/);
    if (match) {
      response = await handleUpdateBulletin(match[1]!, request);
    } else {
      response = new Response(
        JSON.stringify({
          error: {
            code: 'ENDPOINT_NOT_FOUND',
            message: `El endpoint '${pathname}' no existe en la API /api/v1 para PUT.`,
          },
        }),
        {
          status: 404,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }
  } else if (request.method === 'PATCH') {
    const match = pathname.match(/^\/api\/v1\/bulletins\/([^/]+)\/status$/);
    const reviewMatch = pathname.match(/^\/api\/v1\/sources\/publications\/([^/]+)\/review$/);
    if (match) {
      response = await handleUpdateBulletinStatus(match[1]!, request);
    } else if (reviewMatch) {
      response = await handleReviewPublication(reviewMatch[1]!, request);
    } else {
      response = new Response(
        JSON.stringify({
          error: {
            code: 'ENDPOINT_NOT_FOUND',
            message: `El endpoint '${pathname}' no existe en la API /api/v1 para PATCH.`,
          },
        }),
        {
          status: 404,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }
  } else if (request.method === 'DELETE') {
    const deleteMatch = pathname.match(/^\/api\/v1\/bulletins\/([^/]+)$/);
    if (deleteMatch) {
      response = await handleDeleteBulletin(deleteMatch[1]!, request);
    } else {
      response = new Response(
        JSON.stringify({
          error: {
            code: 'ENDPOINT_NOT_FOUND',
            message: `El endpoint '${pathname}' no existe en la API /api/v1 para DELETE.`,
          },
        }),
        {
          status: 404,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }
  } else {
    response = new Response(
      JSON.stringify({
        error: {
          code: 'METHOD_NOT_ALLOWED',
          message: `El método '${request.method}' no está permitido para este endpoint.`,
        },
      }),
      {
        status: 405,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  // Inyectar headers CORS en todas las respuestas
  const headers = new Headers(response.headers);
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

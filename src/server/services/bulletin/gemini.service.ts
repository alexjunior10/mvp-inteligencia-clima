/**
 * Adaptador de Redacción y Curación Asistida con Gemini API — ANDES CLIMA (Entregable 4A)
 *
 * Se ejecuta EXCLUSIVAMENTE en el servidor. GEMINI_API_KEY nunca se expone al cliente.
 * Capacidades 4A:
 * 1. Curación individual de publicaciones (AGROPERÚ Informa y fuentes oficiales):
 *    clasifica relevancia (Alta/Media/Baja/No relevante), identifica temas, fenómenos,
 *    cultivos, actividades y territorios (sin descartar alcance nacional), genera resumen
 *    conservando fuente/fecha/enlace/edición/páginas y NUNCA aprueba editorialmente.
 * 2. Redacción narrativa [G] sobre ContenidoBoletinV2 usando GroundTruthContext:
 *    solo redacta campos narrativos [G]; mantiene intactos todos los campos determinísticos [D],
 *    criticidad y bloqueo de recomendaciones no aprobadas.
 * 3. Telemetría de modelo, fecha, tokens, errores y fallback determinístico seguro.
 */

import type { ContenidoBoletinV2 } from '../../../lib/boletin-contract-v2';
import type { ContenidoBoletin } from '../../../lib/boletines-store';
import type { GroundTruthContext } from './context-builder.service';
import type { NormalizedPublicationRecord } from './source-normalizer';

export interface AIAttemptAudit {
  intento: number;
  proveedor: string;
  modelo: string;
  statusHttp?: number;
  codigoError?: string;
  mensajeError?: string;
  duracionMs: number;
  tokensPrompt?: number;
  tokensCompletion?: number;
  esReintento: boolean;
  causaReintento?: string;
  motivoFallback?: string;
  timestamp: string;
}

export interface GeminiClientDeps {
  apiKey?: string;
  model?: string;
  baseUrl?: string;
  fetchFn?: typeof fetch;
}

export type NivelRelevanciaIA = 'Alta relevancia' | 'Relevancia media' | 'Baja relevancia' | 'No relevante';

export interface PublicationAIEvaluation {
  estado: 'evaluada' | 'pendiente_evaluacion' | 'omitida_sin_texto';
  clasificacionRelevancia?: NivelRelevanciaIA;
  motivoClasificacion?: string;
  categoriaTematica?: string;
  temas?: string[];
  fenomenos?: string[];
  cultivosYActividades?: string[];
  territoriosMencionados?: string[];
  alcanceNacionalOSectorial?: boolean;
  aporteRiesgosCrediticios?: { util: boolean; motivo: string };
  aporteADN?: { util: boolean; motivo: string };
  resumenContextualizado?: string;
  evidenciaDiferenciacion?: 'noticia_editorial' | 'comunicado_oficial' | 'reporte_emergencia';
  trazabilidadDocumento: {
    institucion: string;
    fechaPublicacion: string;
    titulo: string;
    enlaceOriginal: string;
    numeroEdicion?: string;
    paginaInicio?: number;
    paginaFin?: number;
  };
  contentHashEvaluado: string;
  modeloUtilizado: string;
  fechaGeneracion: string;
  tokensPrompt?: number;
  tokensCompletion?: number;
  esFallbackDeterministico: boolean;
  errorDiagnostico?: string;
  reprocesadoOmitido?: boolean;
}

export interface GeminiBulletinNarrativePayload {
  pagina1Portada?: {
    titular?: string;
    bajada?: string;
    ejesTematicos?: Array<{ tema?: string; resumenCorto?: string }>;
    hallazgosQuincena?: Array<{
      fenomeno?: 'Sequías' | 'Lluvias' | 'Heladas' | 'Vientos' | 'General';
      titulo?: string;
      resumenCorto?: string;
    }>;
  };
  pagina2Ejecutivo?: {
    tituloMensajeClave?: string;
    sintesisPanorama?: string;
    directrizAgencias?: string;
    tresClaves?: {
      clima?: string;
      impactoAgropecuario?: string;
      oportunidadPrevencion?: string;
    };
    perspectivasMacrozona?: Array<{
      macrozonaId?: 'sur_altoandino' | 'centro' | 'norte';
      perspectivaPeriodo?: string;
      resumenLluvias?: string;
      resumenSequias?: string;
      resumenHeladas?: string;
    }>;
    accionesAdn?: Array<{
      categoria?: 'agua' | 'proteccion' | 'seguimiento';
      titulo?: string;
      detalle?: string;
    }>;
    enSintesis?: string;
    resumenMacroRegiones?: Array<{
      macroRegion?: string;
      sintesis?: string;
      accionADN?: string;
    }>;
  };
  pagina3Clima?: {
    resumenCondiciones?: {
      temperaturas?: string;
      precipitacion?: string;
      vientos?: string;
      coberturaLluvias?: string;
    };
    explicacionEvolucion?: string;
    interpretacionLluvias?: string;
    interpretacionTemperaturas?: string;
    implicanciasRurales?: {
      agua?: string;
      cultivos?: string;
      ganaderia?: string;
    };
  };
  pagina4Impacto?: {
    narrativasRecomendacionesAprobadas?: Record<string, string>;
  };
  pagina5Actualidad?: {
    resumenesNoticias?: Record<string, { resumen?: string; relevanciaAgro?: string }>;
  };
  evidencias?: Array<{ campo: string; fuente: string; respaldo: string }>;
}

export interface GeminiGenerationResult {
  contenido: ContenidoBoletin;
  v2?: ContenidoBoletinV2;
  evidencias?: Array<{ campo: string; fuente: string; respaldo: string }>;
  proveedor: 'gemini';
  modeloUtilizado: string;
  fechaGeneracion: string;
  tokensPrompt?: number;
  tokensCompletion?: number;
  esFallbackDeterministico: boolean;
  duracionMs: number;
  errorDiagnostico?: string;
  motivoFallback?: string;
  intentos?: AIAttemptAudit[];
}

interface RawGeminiJsonResult {
  ok: boolean;
  parsed?: any;
  modeloUtilizado: string;
  fechaGeneracion: string;
  tokensPrompt?: number;
  tokensCompletion?: number;
  duracionMs: number;
  errorDiagnostico?: string;
  motivoFallback?: string;
  intentos: AIAttemptAudit[];
}

export class GeminiService {
  static getApiKey(deps?: GeminiClientDeps): string {
    return deps?.apiKey ?? (process.env['GEMINI_API_KEY'] || '');
  }

  static getModel(deps?: GeminiClientDeps): string {
    return deps?.model ?? (process.env['GEMINI_MODEL'] || 'gemini-flash-lite-latest');
  }

  static getBaseUrl(deps?: GeminiClientDeps): string {
    return (deps?.baseUrl ?? (process.env['GEMINI_BASE_URL'] || 'https://generativelanguage.googleapis.com/v1beta')).replace(
      /\/+$/,
      ''
    );
  }

  static async listAvailableModels(customKey?: string): Promise<{
    exito: boolean;
    modelos: string[];
    error?: string;
  }> {
    const apiKey = customKey || this.getApiKey();
    if (!apiKey) {
      return { exito: false, modelos: [], error: 'GEMINI_API_KEY no configurada.' };
    }
    try {
      const url = `${this.getBaseUrl()}/models`;
      const res = await fetch(url, {
        method: 'GET',
        headers: { 'x-goog-api-key': apiKey },
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        return {
          exito: false,
          modelos: [],
          error: `Error HTTP ${res.status}: ${(errBody as any)?.error?.message || res.statusText}`,
        };
      }
      const data: any = await res.json();
      const models = Array.isArray(data.models)
        ? data.models.map((m: any) => m.name?.replace(/^models\//, '') || '')
        : [];
      return { exito: true, modelos: models.filter(Boolean) };
    } catch (err: any) {
      return { exito: false, modelos: [], error: err?.message || 'Error de conexión al consultar modelos.' };
    }
  }

  /**
   * Cliente HTTP unificado hacia Gemini API (con telemetría, reintento único en 503 y fallback seguro).
   */
  private static async invokeGeminiJson(
    systemPrompt: string,
    userPrompt: string,
    deps: GeminiClientDeps = {},
    maxOutputTokens = 4096
  ): Promise<RawGeminiJsonResult> {
    const inicio = Date.now();
    const fechaGeneracion = new Date().toISOString();
    const apiKey = this.getApiKey(deps);
    const activeModel = this.getModel(deps);
    const fetchFn = deps.fetchFn ?? fetch;
    const intentos: AIAttemptAudit[] = [];

    if (process.env['MOCK_DETERMINISTIC_TESTS'] === 'true' && !deps.fetchFn) {
      return {
        ok: false,
        modeloUtilizado: `${activeModel} (test_deterministic_mock)`,
        fechaGeneracion,
        duracionMs: 0,
        errorDiagnostico: 'TEST_DETERMINISTIC_MOCK',
        motivoFallback: 'Modo de test determinístico activado.',
        intentos,
      };
    }

    if (!apiKey) {
      return {
        ok: false,
        modeloUtilizado: `${activeModel} (no_key_deterministic_fallback)`,
        fechaGeneracion,
        duracionMs: Date.now() - inicio,
        errorDiagnostico: 'GEMINI_API_KEY_NOT_CONFIGURED',
        motivoFallback: 'GEMINI_API_KEY no configurada en el servidor',
        intentos,
      };
    }

    const url = `${this.getBaseUrl(deps)}/models/${activeModel}:generateContent`;
    const requestBody = {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.15,
        maxOutputTokens,
        responseMimeType: 'application/json',
      },
    };

    const inicio1 = Date.now();
    let response: Response;
    let reintentoRealizado = false;

    try {
      response = await fetchFn(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(requestBody),
      });
    } catch (netErr: any) {
      intentos.push({
        intento: 1,
        proveedor: 'gemini',
        modelo: activeModel,
        codigoError: 'NETWORK_ERROR',
        mensajeError: netErr?.message || 'Error de red',
        duracionMs: Date.now() - inicio1,
        esReintento: false,
        motivoFallback: 'Error de conexión con Gemini',
        timestamp: new Date().toISOString(),
      });
      return {
        ok: false,
        modeloUtilizado: `${activeModel} (network_error_fallback)`,
        fechaGeneracion,
        duracionMs: Date.now() - inicio,
        errorDiagnostico: 'NETWORK_ERROR',
        motivoFallback: 'Error de conexión con Gemini',
        intentos,
      };
    }

    if (!response.ok && response.status === 503) {
      intentos.push({
        intento: 1,
        proveedor: 'gemini',
        modelo: activeModel,
        statusHttp: 503,
        codigoError: 'SERVICE_UNAVAILABLE',
        mensajeError: 'HTTP 503 en Google AI Studio',
        duracionMs: Date.now() - inicio1,
        esReintento: false,
        causaReintento: 'HTTP 503',
        timestamp: new Date().toISOString(),
      });
      await new Promise((r) => setTimeout(r, 50));
      reintentoRealizado = true;
      try {
        response = await fetchFn(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify(requestBody),
        });
      } catch (retryErr: any) {
        return {
          ok: false,
          modeloUtilizado: `${activeModel} (retry_failed_fallback)`,
          fechaGeneracion,
          duracionMs: Date.now() - inicio,
          errorDiagnostico: 'HTTP_503_RETRY_NETWORK_ERROR',
          motivoFallback: retryErr?.message || 'Error de red en reintento tras 503',
          intentos,
        };
      }
    }

    const duracionHttp = Date.now() - inicio1;

    if (!response.ok) {
      const errorJson: any = await response.json().catch(() => ({}));
      const status = response.status;
      const errMsg = errorJson?.error?.message || response.statusText || `HTTP ${status}`;
      const codigoError = status === 429 ? 'RESOURCE_EXHAUSTED' : status === 404 ? 'MODEL_NOT_FOUND' : `HTTP_${status}`;
      intentos.push({
        intento: reintentoRealizado ? 2 : 1,
        proveedor: 'gemini',
        modelo: activeModel,
        statusHttp: status,
        codigoError,
        mensajeError: errMsg,
        duracionMs: duracionHttp,
        esReintento: reintentoRealizado,
        motivoFallback: errMsg,
        timestamp: new Date().toISOString(),
      });
      return {
        ok: false,
        modeloUtilizado: `${activeModel} (${codigoError.toLowerCase()}_fallback)`,
        fechaGeneracion,
        duracionMs: Date.now() - inicio,
        errorDiagnostico: codigoError,
        motivoFallback: errMsg,
        intentos,
      };
    }

    const data: any = await response.json().catch(() => null);
    const usage = data?.usageMetadata;
    const promptTokens = typeof usage?.promptTokenCount === 'number' ? usage.promptTokenCount : undefined;
    const completionTokens = typeof usage?.candidatesTokenCount === 'number' ? usage.candidatesTokenCount : undefined;
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return {
        ok: false,
        modeloUtilizado: `${activeModel} (empty_response_fallback)`,
        fechaGeneracion,
        ...(promptTokens !== undefined ? { tokensPrompt: promptTokens } : {}),
        ...(completionTokens !== undefined ? { tokensCompletion: completionTokens } : {}),
        duracionMs: Date.now() - inicio,
        errorDiagnostico: 'EMPTY_RESPONSE',
        motivoFallback: 'Respuesta vacía de Gemini',
        intentos,
      };
    }

    let parsed: any;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return {
        ok: false,
        modeloUtilizado: `${activeModel} (json_parse_fallback)`,
        fechaGeneracion,
        ...(promptTokens !== undefined ? { tokensPrompt: promptTokens } : {}),
        ...(completionTokens !== undefined ? { tokensCompletion: completionTokens } : {}),
        duracionMs: Date.now() - inicio,
        errorDiagnostico: 'INVALID_JSON_OUTPUT',
        motivoFallback: 'JSON inválido devuelto por Gemini',
        intentos,
      };
    }

    intentos.push({
      intento: reintentoRealizado ? 2 : 1,
      proveedor: 'gemini',
      modelo: activeModel,
      statusHttp: 200,
      duracionMs: duracionHttp,
      ...(promptTokens !== undefined ? { tokensPrompt: promptTokens } : {}),
      ...(completionTokens !== undefined ? { tokensCompletion: completionTokens } : {}),
      esReintento: reintentoRealizado,
      timestamp: new Date().toISOString(),
    });

    return {
      ok: true,
      parsed,
      modeloUtilizado: activeModel,
      fechaGeneracion,
      ...(promptTokens !== undefined ? { tokensPrompt: promptTokens } : {}),
      ...(completionTokens !== undefined ? { tokensCompletion: completionTokens } : {}),
      duracionMs: Date.now() - inicio,
      intentos,
    };
  }

  /**
   * 1. Curación inteligente de publicaciones (AGROPERÚ Informa y fuentes oficiales).
   * - Evita reprocesar si ya fue evaluada con el mismo `hashDedup`.
   * - No inventa texto si el PDF requiere OCR.
   * - No descarta artículos nacionales aunque no mencionen las 29 localidades.
   * - Nunca aprueba editorialmente (`estadoRevision` permanece intacto).
   */
  static async evaluatePublication(
    pub: NormalizedPublicationRecord,
    deps: GeminiClientDeps = {}
  ): Promise<PublicationAIEvaluation> {
    const meta = (pub.rawMetadata || {}) as Record<string, unknown>;
    const contentHashEvaluado = `${pub.hashDedup}:${pub.resumenFuente.length}`;
    const prevEval = meta['evaluacionIa'] as Partial<PublicationAIEvaluation> | undefined;

    const trazabilidadDocumento: PublicationAIEvaluation['trazabilidadDocumento'] = {
      institucion: pub.institucionNombre,
      fechaPublicacion: pub.fechaPublicacion,
      titulo: pub.titulo,
      enlaceOriginal: pub.enlaceOriginal,
      ...(typeof meta['numeroEdicion'] === 'string' ? { numeroEdicion: meta['numeroEdicion'] } : {}),
      ...(typeof meta['paginaInicio'] === 'number' ? { paginaInicio: meta['paginaInicio'] } : {}),
      ...(typeof meta['paginaFin'] === 'number' ? { paginaFin: meta['paginaFin'] } : {}),
    };

    // Idempotencia: evitar reprocesar artículos ya evaluados sin cambios
    if (
      prevEval?.estado === 'evaluada' &&
      prevEval.contentHashEvaluado === contentHashEvaluado &&
      prevEval.clasificacionRelevancia
    ) {
      return {
        ...(prevEval as PublicationAIEvaluation),
        trazabilidadDocumento,
        reprocesadoOmitido: true,
      };
    }

    // No inventar si el PDF es escaneado / requiere OCR
    if (meta['estadoExtraccion'] === 'requiere_ocr') {
      return {
        estado: 'omitida_sin_texto',
        trazabilidadDocumento,
        contentHashEvaluado,
        modeloUtilizado: 'none (requiere_ocr)',
        fechaGeneracion: new Date().toISOString(),
        esFallbackDeterministico: true,
        errorDiagnostico: 'EXTRACCION_INCOMPLETA_OCR',
      };
    }

    const textoAnalizar =
      typeof meta['textoExtraido'] === 'string' && meta['textoExtraido'].trim().length > 0
        ? meta['textoExtraido']
        : pub.resumenFuente;

    const systemPrompt = `Eres analista editorial de Caja Los Andes — ANDES CLIMA.
Evalúa UNA publicación agropecuaria/climática y devuelve SOLO JSON válido.
REGLAS ESTRICTAS:
1. No inventes datos, cifras, localidades ni fechas que no aparezcan en el texto.
2. No descartes artículos de interés nacional o sectorial por no mencionar las 29 localidades monitoreadas.
3. No interpretes una experiencia individual como afectación general del territorio o de la cartera.
4. No presentes artículos editoriales (como AGROPERÚ Informa) como alertas oficiales meteorológicas.
5. Conserva explícitamente en tu resumen la institución (${pub.institucionNombre}), fecha (${pub.fechaPublicacion}) y carácter de fuente.
Devuelve JSON con:
{
  "clasificacionRelevancia": "Alta relevancia" | "Relevancia media" | "Baja relevancia" | "No relevante",
  "motivoClasificacion": string,
  "categoriaTematica": string,
  "temas": string[],
  "fenomenos": string[],
  "cultivosYActividades": string[],
  "territoriosMencionados": string[],
  "alcanceNacionalOSectorial": boolean,
  "aporteRiesgosCrediticios": { "util": boolean, "motivo": string },
  "aporteADN": { "util": boolean, "motivo": string },
  "resumenContextualizado": string
}`;

    const userPrompt = JSON.stringify({
      institucion: pub.institucionNombre,
      tipoDocumento: pub.tipoDocumento,
      esFuenteEditorialEspecializada: Boolean(meta['esFuenteEditorialEspecializada']),
      titulo: pub.titulo,
      fechaPublicacion: pub.fechaPublicacion,
      vigenciaFuente: pub.vigenciaFuente,
      ambitoTerritorial: pub.ambitoTerritorial,
      enlaceOriginal: pub.enlaceOriginal,
      numeroEdicion: meta['numeroEdicion'] ?? null,
      paginas: meta['paginaInicio'] ? `${meta['paginaInicio']}-${meta['paginaFin'] ?? meta['paginaInicio']}` : null,
      texto: textoAnalizar,
    });

    const res = await this.invokeGeminiJson(systemPrompt, userPrompt, deps, 1500);

    if (!res.ok || !res.parsed) {
      return {
        estado: 'pendiente_evaluacion',
        trazabilidadDocumento,
        contentHashEvaluado,
        modeloUtilizado: res.modeloUtilizado,
        fechaGeneracion: res.fechaGeneracion,
        ...(res.tokensPrompt !== undefined ? { tokensPrompt: res.tokensPrompt } : {}),
        ...(res.tokensCompletion !== undefined ? { tokensCompletion: res.tokensCompletion } : {}),
        esFallbackDeterministico: true,
        ...(res.errorDiagnostico ? { errorDiagnostico: res.errorDiagnostico } : {}),
      };
    }

    const p = res.parsed;
    const nivelesValidos: NivelRelevanciaIA[] = [
      'Alta relevancia',
      'Relevancia media',
      'Baja relevancia',
      'No relevante',
    ];
    const clasificacionRelevancia: NivelRelevanciaIA = nivelesValidos.includes(p.clasificacionRelevancia)
      ? p.clasificacionRelevancia
      : 'Relevancia media';

    return {
      estado: 'evaluada',
      clasificacionRelevancia,
      motivoClasificacion: String(p.motivoClasificacion || 'Evaluado por contexto sectorial/territorial.'),
      categoriaTematica: String(p.categoriaTematica || meta['categoriaTematica'] || 'General'),
      temas: Array.isArray(p.temas) ? p.temas.map(String) : [],
      fenomenos: Array.isArray(p.fenomenos) ? p.fenomenos.map(String) : pub.fenomenos,
      cultivosYActividades: Array.isArray(p.cultivosYActividades) ? p.cultivosYActividades.map(String) : [],
      territoriosMencionados: Array.isArray(p.territoriosMencionados)
        ? p.territoriosMencionados.map(String)
        : [pub.ambitoTerritorial],
      alcanceNacionalOSectorial: Boolean(p.alcanceNacionalOSectorial),
      aporteRiesgosCrediticios: {
        util: Boolean(p.aporteRiesgosCrediticios?.util),
        motivo: String(p.aporteRiesgosCrediticios?.motivo || ''),
      },
      aporteADN: {
        util: Boolean(p.aporteADN?.util),
        motivo: String(p.aporteADN?.motivo || ''),
      },
      resumenContextualizado: String(p.resumenContextualizado || pub.resumenFuente),
      evidenciaDiferenciacion: meta['esFuenteEditorialEspecializada']
        ? 'noticia_editorial'
        : pub.tipoDocumento === 'Reporte de emergencia'
          ? 'reporte_emergencia'
          : 'comunicado_oficial',
      trazabilidadDocumento,
      contentHashEvaluado,
      modeloUtilizado: res.modeloUtilizado,
      fechaGeneracion: res.fechaGeneracion,
      ...(res.tokensPrompt !== undefined ? { tokensPrompt: res.tokensPrompt } : {}),
      ...(res.tokensCompletion !== undefined ? { tokensCompletion: res.tokensCompletion } : {}),
      esFallbackDeterministico: false,
    };
  }

  /**
   * 2 y 3. Contextualización y redacción narrativa [G] sobre ContenidoBoletinV2.
   * Gemini SOLO redacta campos narrativos [G]; todos los campos [D], niveles de riesgo,
   * coordenadas, KPIs y bloqueo de recomendaciones no aprobadas permanecen inalterables.
   */
  static async generateDraft(
    context: GroundTruthContext,
    deps: GeminiClientDeps = {}
  ): Promise<GeminiGenerationResult> {
    const baseV2 = context.v2;

    const systemPrompt = `Eres el redactor jefe agrometeorológico de "Caja Los Andes — ANDES CLIMA".
Redacta EXCLUSIVAMENTE los campos narrativos [G] del boletín usando únicamente el GroundTruthContext.
REGLAS INVIOLABLES:
1. No inventes cifras, fechas, localidades ni niveles de riesgo.
2. Diferencia explícitamente observaciones (ej. ERA5 corte pasado), pronósticos (Open-Meteo hasta 14 días), perspectivas (ENFEN) y noticias.
3. No presentes una noticia como evidencia de afectación real en campo si no está demostrado en el documento.
4. No redactes recomendaciones para localidades cuyo estadoAprobacionRecomendacion sea distinto de "Aprobada".
5. Conserva institución, fecha, título y enlace original de cada noticia.
6. Devuelve JSON con: pagina1Portada { titular, bajada, hallazgosQuincena [{ fenomeno, titulo, resumenCorto }] }, pagina2Ejecutivo { tituloMensajeClave, sintesisPanorama, directrizAgencias, tresClaves { clima, impactoAgropecuario, oportunidadPrevencion }, perspectivasMacrozona [{ macrozonaId, perspectivaPeriodo, resumenLluvias, resumenSequias, resumenHeladas }], accionesAdn [{ categoria: "agua"|"proteccion"|"seguimiento", titulo, detalle }], enSintesis, resumenMacroRegiones }, pagina3Clima { resumenCondiciones, interpretacionLluvias, interpretacionTemperaturas, implicanciasRurales { agua, cultivos, ganaderia } }, pagina4Impacto { narrativasRecomendacionesAprobadas }, pagina5Actualidad { resumenesNoticias }, evidencias.
6c. Reglas estrictas para Página 3 (pagina3Clima):
   - Lenguaje cotidiano para colaboradores no meteorólogos; NUNCA menciones "Open-Meteo", "ERA5", "ECMWF", "anomalía negativa", "déficit pluviométrico", "horizonte de pronóstico" ni "estrés hídrico".
   - interpretacionLluvias (1-2 frases): explica dónde se esperan mayores lluvias y cómo varía Puno (Macusani, Coasa, Sandia, Ayaviri, Azángaro, Asillo) sin generalizar todo Puno ni afirmar que la lluvia prevista resolverá una sequía.
   - interpretacionTemperaturas (1-2 frases): indica qué localidades tendrán las noches más frías y sus °C reales previstos sin afirmar daños confirmados.
   - implicanciasRurales { agua, cultivos, ganaderia } (20-35 palabras c/u): prioriza localidades de Puno, redacta como posibles implicancias y aspectos a observar ("podría", "conviene observar"), diferenciando lluvias observadas (30-90d) de pronóstico (14d), sin repetir la Página 2.
6d. Reglas estrictas para Página 4 Noticias (pagina5Actualidad.resumenesNoticias):
   - Para cada id de noticia en pagina5Actualidad.noticias, redacta resumenesNoticias[id] = { resumen, relevanciaAgro }.
   - resumen (40 a 55 palabras): redacción periodística atractiva y clara explicando de qué trató la noticia, qué cultivos, actividades o regiones involucra y el dato principal, SIN repetir el titular palabra por palabra ni usar tecnicismos.
   - relevanciaAgro (14 a 22 palabras): qué oportunidad o cuidado práctico conviene conversar con los clientes rurales, sin puntajes ni frases administrativas.
6b. Reglas estrictas para Portada (pagina1Portada):
   - titular: conserva exactamente "Perspectivas agroclimáticas" y bajada: "" (vacía, sin párrafos extra sobre la foto).
   - hallazgosQuincena ("Lo que debemos saber esta quincena"): selecciona y redacta hasta 3 hallazgos (2 o 3 según datos disponibles; nunca inventes tarjetas si faltan datos) en lenguaje sencillo de negocio (ej. "Déficit de lluvias persistente", "Lluvias por debajo de lo habitual", "Temperaturas mínimas que requieren atención"). Prioriza localidades de Puno, cubre sequías/lluvias/heladas considerando severidad, persistencia y evolución, NO repitas el mismo hallazgo de la tarjeta destacada (filasTerritoriales[0]) y NO uses "riesgo" ni "alerta oficial" para atención preventiva calculada.
7. Reglas estrictas de contextualización territorial en Página 2 (pagina2Ejecutivo):
   - tituloMensajeClave (8 a 13 palabras): titular directo que destaque la macrozona foco y su condición principal real (ej. "Sur Altoandino: atención a déficit hídrico histórico y bajas temperaturas previstas.").
   - sintesisPanorama (Bloque A, 35 a 55 palabras): céntrate en la macrozona foco respondiendo cuál es la principal condición agroclimática, qué fenómeno merece mayor atención, en qué localidades reales se concentra y su implicancia preventiva. NO mezcles localidades de otras macrozonas sin explicar su relación.
   - tresClaves (Bloque B, 22 a 36 palabras cada uno): clima (resumen interpretativo diferenciando PRONOSTICADO vs ANOMALÍA HISTÓRICA), impactoAgropecuario (amenaza y exposición potencial sin afirmar daños ni pérdidas consumadas ni inventar cultivos), oportunidadPrevencion (prioridad concreta vinculada con fenómeno, localidad, indicador y horizonte temporal).
   - perspectivasMacrozona (Bloque C, para sur_altoandino, centro y norte): redacta perspectivaPeriodo (25 a 42 palabras), resumenLluvias (14 a 24 palabras) y resumenSequias (14 a 24 palabras) usando EXCLUSIVAMENTE los datos e indicadores de esa macrozona en perspectivasMacrozonaBase. NUNCA afirmes que hay sequía solo por poca lluvia pronosticada (cita anomalías ERA5 30/60/90d solo donde existan); NO extrapoles una localidad a toda la macrozona; respeta limitaciones y NO CALIBRADO.
   - accionesAdn (Bloque E, 3 acciones: agua, proteccion, seguimiento): qué debe verificar el ADN, dónde (localidades reales), qué fenómeno motiva y qué indicador respalda (18 a 28 palabras c/u), evitando frases genéricas como "mantenerse informado".
   - enSintesis (Bloque F, 1 o 2 frases): cierre ejecutivo derivado de la página que conecte condición principal, territorios prioritarios, fenómenos y prevención sin introducir datos nuevos.
   - Tono de lectura: usa un español claro, cercano y directo para un asesor de campo (evita tecnicismos o siglas como "ERA5", "ECMWF", "Open-Meteo", "ClimateRiskEngine", "anomalías pluviométricas", "escorrentía", "transitabilidad", "exposición potencial" o "daños consumados"; prefiere "registro histórico", "pronóstico a 14 días", "llovió menos de lo normal", "caminos rurales", "puede ajustar agua o pastos", "sin daños reportados").`;

    const filasAprobadas = baseV2.pagina4Impacto.filasTerritoriales
      .filter((f) => f.estadoAprobacionRecomendacion === 'Aprobada' && f.recomendacionAprobada)
      .map((f) => ({
        localidadId: f.localidadId,
        nombre: f.nombre,
        fenomeno: f.fenomeno,
        nivelRiesgo: f.nivelRiesgo,
        recomendacionAprobada: f.recomendacionAprobada,
      }));

    const topLluvias14d = [...baseV2.pagina3Clima.estacionesMapa]
      .filter((e) => typeof e.ppt14dMm === 'number')
      .sort((a, b) => (b.ppt14dMm ?? 0) - (a.ppt14dMm ?? 0))
      .slice(0, 5)
      .map((e) => ({ nombre: e.nombre, ppt14dMm: e.ppt14dMm }));
    const topMinimas14d = [...baseV2.pagina3Clima.estacionesMapa]
      .filter((e) => typeof e.tmin14d === 'number')
      .sort((a, b) => (a.tmin14d ?? 99) - (b.tmin14d ?? 99))
      .slice(0, 4)
      .map((e) => ({ nombre: e.nombre, tmin14d: e.tmin14d }));
    const topSequias = baseV2.pagina4Impacto.filasTerritoriales
      .slice(0, 5)
      .map((f) => ({ nombre: f.nombre, oficina: f.oficina, fenomeno: f.fenomeno, nivelRiesgo: f.nivelRiesgo }));

    const userPrompt = JSON.stringify({
      metadatos: baseV2.metadatos,
      kpis: baseV2.pagina2Ejecutivo.kpis,
      indicadoresClimaClave: baseV2.pagina2Ejecutivo.indicadoresClimaClave,
      perspectivasMacrozonaBase: baseV2.pagina2Ejecutivo.perspectivasMacrozona,
      topLluvias14d,
      topMinimas14d,
      topSequias,
      macroRegiones: baseV2.pagina2Ejecutivo.resumenMacroRegiones.map((m) => ({
        macroRegion: m.macroRegion,
        nivelAgregado: m.nivelAgregado,
        oficinasClave: m.oficinasClave,
      })),
      estacionesResumen: baseV2.pagina3Clima.estacionesMapa.slice(0, 12),
      bloqueEnfen: baseV2.pagina3Clima.bloqueEnfen,
      filasTerritorialesAprobadasParaNarrativa: filasAprobadas,
      noticiasAprobadas: baseV2.pagina5Actualidad.noticias,
    });

    const res = await this.invokeGeminiJson(systemPrompt, userPrompt, deps, 4096);

    if (!res.ok || !res.parsed) {
      return {
        contenido: context.contenidoBaseCompleto,
        v2: baseV2,
        proveedor: 'gemini',
        modeloUtilizado: res.modeloUtilizado,
        fechaGeneracion: res.fechaGeneracion,
        ...(res.tokensPrompt !== undefined ? { tokensPrompt: res.tokensPrompt } : {}),
        ...(res.tokensCompletion !== undefined ? { tokensCompletion: res.tokensCompletion } : {}),
        esFallbackDeterministico: true,
        duracionMs: res.duracionMs,
        ...(res.errorDiagnostico ? { errorDiagnostico: res.errorDiagnostico } : {}),
        ...(res.motivoFallback ? { motivoFallback: res.motivoFallback } : {}),
        intentos: res.intentos,
      };
    }

    const p = res.parsed as GeminiBulletinNarrativePayload;

    // Fusión estricta: SOLO se actualizan campos [G] permitidos; todo [D] permanece intocable
    const mergedV2: ContenidoBoletinV2 = {
      ...baseV2,
      metadatos: baseV2.metadatos, // [D] inalterable
      pagina1Portada: {
        ...baseV2.pagina1Portada,
        titular: baseV2.pagina1Portada.titular,
        bajada: baseV2.pagina1Portada.bajada,
        ...(baseV2.pagina1Portada.hallazgosQuincena
          ? {
              hallazgosQuincena: baseV2.pagina1Portada.hallazgosQuincena.map((h, idx) => {
                const aiArr = Array.isArray(p.pagina1Portada?.hallazgosQuincena)
                  ? p.pagina1Portada.hallazgosQuincena
                  : [];
                const aiItem = aiArr[idx];
                return {
                  ...h,
                  titulo: aiItem?.titulo?.trim() || h.titulo,
                  resumenCorto: aiItem?.resumenCorto?.trim() || h.resumenCorto,
                };
              }),
            }
          : {}),
        ejesTematicos: baseV2.pagina1Portada.ejesTematicos.map((eje, idx) => {
          const aiHallazgos = Array.isArray(p.pagina1Portada?.hallazgosQuincena)
            ? p.pagina1Portada.hallazgosQuincena
            : [];
          const ejesArr = Array.isArray(p.pagina1Portada?.ejesTematicos)
            ? p.pagina1Portada.ejesTematicos
            : [];
          return {
            tema: aiHallazgos[idx]?.titulo?.trim() || eje.tema,
            resumenCorto:
              aiHallazgos[idx]?.resumenCorto?.trim() ||
              ejesArr[idx]?.resumenCorto?.trim() ||
              eje.resumenCorto,
          };
        }),
        noticiaDestacada: baseV2.pagina1Portada.noticiaDestacada, // [D]
      },
      pagina2Ejecutivo: {
        ...baseV2.pagina2Ejecutivo,
        ...(p.pagina2Ejecutivo?.tituloMensajeClave?.trim() || baseV2.pagina2Ejecutivo.tituloMensajeClave
          ? {
              tituloMensajeClave:
                p.pagina2Ejecutivo?.tituloMensajeClave?.trim() ||
                baseV2.pagina2Ejecutivo.tituloMensajeClave!,
            }
          : {}),
        sintesisPanorama:
          p.pagina2Ejecutivo?.sintesisPanorama?.trim() || baseV2.pagina2Ejecutivo.sintesisPanorama,
        directrizAgencias:
          p.pagina2Ejecutivo?.directrizAgencias?.trim() || baseV2.pagina2Ejecutivo.directrizAgencias,
        ...(baseV2.pagina2Ejecutivo.indicadoresClimaClave
          ? { indicadoresClimaClave: baseV2.pagina2Ejecutivo.indicadoresClimaClave } // [D] inalterable
          : {}),
        ...(baseV2.pagina2Ejecutivo.perspectivasMacrozona
          ? {
              perspectivasMacrozona: baseV2.pagina2Ejecutivo.perspectivasMacrozona.map((basePm) => {
                const rawArr = Array.isArray(p.pagina2Ejecutivo?.perspectivasMacrozona)
                  ? p.pagina2Ejecutivo!.perspectivasMacrozona
                  : [];
                const genPm = rawArr.find((x) => x?.macrozonaId === basePm.macrozonaId);
                const rLluvias = genPm?.resumenLluvias?.trim() || basePm.resumenLluvias;
                const rSequias = genPm?.resumenSequias?.trim() || basePm.resumenSequias;
                const rHeladas = genPm?.resumenHeladas?.trim() || basePm.resumenHeladas;
                return {
                  ...basePm, // [D] preserva condicionObservada, indicadoresRespaldo, localidadesSeguimiento, limitacionesInformacion, estadisticasCobertura
                  perspectivaPeriodo: genPm?.perspectivaPeriodo?.trim() || basePm.perspectivaPeriodo,
                  ...(rLluvias ? { resumenLluvias: rLluvias } : {}),
                  ...(rSequias ? { resumenSequias: rSequias } : {}),
                  ...(rHeladas ? { resumenHeladas: rHeladas } : {}),
                };
              }),
            }
          : {}),
        ...(p.pagina2Ejecutivo?.tresClaves
          ? {
              tresClaves: {
                clima:
                  p.pagina2Ejecutivo.tresClaves.clima?.trim() ||
                  baseV2.pagina2Ejecutivo.tresClaves?.clima ||
                  '',
                impactoAgropecuario:
                  p.pagina2Ejecutivo.tresClaves.impactoAgropecuario?.trim() ||
                  baseV2.pagina2Ejecutivo.tresClaves?.impactoAgropecuario ||
                  '',
                oportunidadPrevencion:
                  p.pagina2Ejecutivo.tresClaves.oportunidadPrevencion?.trim() ||
                  baseV2.pagina2Ejecutivo.tresClaves?.oportunidadPrevencion ||
                  '',
              },
            }
          : {}),
        ...(Array.isArray(p.pagina2Ejecutivo?.accionesAdn) && p.pagina2Ejecutivo.accionesAdn.length > 0
          ? {
              accionesAdn: p.pagina2Ejecutivo.accionesAdn.slice(0, 3).map((a, idx) => {
                const cats: Array<'agua' | 'proteccion' | 'seguimiento'> = ['agua', 'proteccion', 'seguimiento'];
                const cat =
                  a.categoria === 'agua' || a.categoria === 'proteccion' || a.categoria === 'seguimiento'
                    ? a.categoria
                    : cats[idx % 3]!;
                const baseAcc = baseV2.pagina2Ejecutivo.accionesAdn?.[idx];
                return {
                  categoria: cat,
                  titulo: a.titulo?.trim() || baseAcc?.titulo || 'Acción preventiva',
                  detalle: a.detalle?.trim() || baseAcc?.detalle || '',
                  ...(baseAcc?.justificacionTerritorial ? { justificacionTerritorial: baseAcc.justificacionTerritorial } : {}),
                  ...(baseAcc?.fenomenosRelacionados ? { fenomenosRelacionados: baseAcc.fenomenosRelacionados } : {}),
                  ...(baseAcc?.indicadorRespaldo ? { indicadorRespaldo: baseAcc.indicadorRespaldo } : {}),
                  esAprobadaInstitucional: false,
                };
              }),
            }
          : {}),
        ...(p.pagina2Ejecutivo?.enSintesis?.trim()
          ? { enSintesis: p.pagina2Ejecutivo.enSintesis.trim() }
          : {}),
        kpis: baseV2.pagina2Ejecutivo.kpis, // [D] inalterable
        resumenMacroRegiones: baseV2.pagina2Ejecutivo.resumenMacroRegiones.map((m) => {
          const rawMacros = p.pagina2Ejecutivo?.resumenMacroRegiones as unknown;
          const gen = Array.isArray(rawMacros)
            ? rawMacros.find(
                (g: any) =>
                  typeof g?.macroRegion === 'string' &&
                  g.macroRegion.toLowerCase() === m.macroRegion.toLowerCase()
              )
            : rawMacros && typeof rawMacros === 'object'
              ? (rawMacros as Record<string, any>)[m.macroRegion]
              : undefined;
          return {
            macroRegion: m.macroRegion, // [D]
            nivelAgregado: m.nivelAgregado, // [D]
            oficinasClave: m.oficinasClave, // [D]
            sintesis: typeof gen?.sintesis === 'string' && gen.sintesis.trim() ? gen.sintesis.trim() : m.sintesis,
            accionADN: typeof gen?.accionADN === 'string' && gen.accionADN.trim() ? gen.accionADN.trim() : m.accionADN,
          };
        }),
      },
      pagina3Clima: {
        ...baseV2.pagina3Clima,
        notaMetodologica: baseV2.pagina3Clima.notaMetodologica, // [D]
        estacionesMapa: baseV2.pagina3Clima.estacionesMapa, // [D]
        bloqueEnfen: baseV2.pagina3Clima.bloqueEnfen, // [D]
        resumenCondiciones: {
          temperaturas:
            p.pagina3Clima?.resumenCondiciones?.temperaturas?.trim() ||
            baseV2.pagina3Clima.resumenCondiciones?.temperaturas ||
            '',
          precipitacion:
            p.pagina3Clima?.resumenCondiciones?.precipitacion?.trim() ||
            baseV2.pagina3Clima.resumenCondiciones?.precipitacion ||
            '',
          vientos:
            p.pagina3Clima?.resumenCondiciones?.vientos?.trim() ||
            baseV2.pagina3Clima.resumenCondiciones?.vientos ||
            '',
          ...(baseV2.pagina3Clima.resumenCondiciones?.coberturaLluvias
            ? { coberturaLluvias: baseV2.pagina3Clima.resumenCondiciones.coberturaLluvias }
            : {}),
        },
        ...(p.pagina3Clima?.interpretacionLluvias?.trim() || baseV2.pagina3Clima.interpretacionLluvias
          ? {
              interpretacionLluvias:
                p.pagina3Clima?.interpretacionLluvias?.trim() || baseV2.pagina3Clima.interpretacionLluvias!,
            }
          : {}),
        ...(p.pagina3Clima?.interpretacionTemperaturas?.trim() || baseV2.pagina3Clima.interpretacionTemperaturas
          ? {
              interpretacionTemperaturas:
                p.pagina3Clima?.interpretacionTemperaturas?.trim() ||
                baseV2.pagina3Clima.interpretacionTemperaturas!,
            }
          : {}),
        ...(baseV2.pagina3Clima.implicanciasRurales
          ? {
              implicanciasRurales: {
                agua:
                  p.pagina3Clima?.implicanciasRurales?.agua?.trim() ||
                  baseV2.pagina3Clima.implicanciasRurales.agua,
                cultivos:
                  p.pagina3Clima?.implicanciasRurales?.cultivos?.trim() ||
                  baseV2.pagina3Clima.implicanciasRurales.cultivos,
                ganaderia:
                  p.pagina3Clima?.implicanciasRurales?.ganaderia?.trim() ||
                  baseV2.pagina3Clima.implicanciasRurales.ganaderia,
              },
            }
          : {}),
        ...(p.pagina3Clima?.explicacionEvolucion?.trim()
          ? { explicacionEvolucion: p.pagina3Clima.explicacionEvolucion.trim() }
          : {}),
      },
      pagina4Impacto: {
        ...baseV2.pagina4Impacto,
        filasTerritoriales: baseV2.pagina4Impacto.filasTerritoriales.map((f) => {
          // Bloqueo estricto: jamás asignar narrativa a recomendaciones no aprobadas
          if (f.estadoAprobacionRecomendacion !== 'Aprobada' || !f.recomendacionAprobada) {
            return {
              ...f,
              narrativaRecomendacion: null,
            };
          }
          const nar = p.pagina4Impacto?.narrativasRecomendacionesAprobadas?.[f.localidadId]?.trim();
          return {
            ...f,
            narrativaRecomendacion: nar || f.narrativaRecomendacion || null,
          };
        }),
      },
      pagina5Actualidad: {
        ...baseV2.pagina5Actualidad,
        agendaSeguimiento: baseV2.pagina5Actualidad.agendaSeguimiento, // [D]
        noticias: baseV2.pagina5Actualidad.noticias.map((n) => {
          const gen = p.pagina5Actualidad?.resumenesNoticias?.[n.id];
          return {
            ...n, // conserva id, fuente, titular, fechaPublicacion, vigenciaFuente, enlaceOficial
            resumen: gen?.resumen?.trim() || n.resumen,
            relevanciaAgro: gen?.relevanciaAgro?.trim() || n.relevanciaAgro,
          };
        }),
      },
    };

    const contenido: ContenidoBoletin = {
      ...context.contenidoBaseCompleto,
      titulo: mergedV2.pagina1Portada.titular,
      bajada: mergedV2.pagina1Portada.bajada,
      resumenEjecutivo: {
        ...context.contenidoBaseCompleto.resumenEjecutivo,
        panorama: mergedV2.pagina2Ejecutivo.sintesisPanorama,
        mensajeNegocio: mergedV2.pagina2Ejecutivo.directrizAgencias,
      },
      radarTerritorial: context.radarTerritorial,
      periodoEditorial: context.periodoEditorial,
      horizonteMeteorologico: context.horizonteMeteorologico,
      fechaCorteDatos: context.fechaCorteDatos,
      v2: mergedV2,
    };

    return {
      contenido,
      v2: mergedV2,
      ...(Array.isArray(p.evidencias) ? { evidencias: p.evidencias } : {}),
      proveedor: 'gemini',
      modeloUtilizado: res.modeloUtilizado,
      fechaGeneracion: res.fechaGeneracion,
      ...(res.tokensPrompt !== undefined ? { tokensPrompt: res.tokensPrompt } : {}),
      ...(res.tokensCompletion !== undefined ? { tokensCompletion: res.tokensCompletion } : {}),
      esFallbackDeterministico: false,
      duracionMs: res.duracionMs,
      intentos: res.intentos,
    };
  }
}

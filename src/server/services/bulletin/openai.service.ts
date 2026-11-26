/**
 * Servicio de Redacción Asistida con OpenAI — ANDES CLIMA
 * Se ejecuta EXCLUSIVAMENTE en el servidor. La API key nunca se expone al cliente.
 * Si la API key no está configurada, utiliza un fallback determinístico factual.
 */

import type { ContenidoBoletin } from '../../../lib/boletines-store';
import type { GroundTruthContext } from './context-builder.service';
import { AIResponseValidator } from './ai-validator.service';

export interface OpenAIGenerationResult {
  contenido: ContenidoBoletin;
  proveedor: 'openai';
  modeloUtilizado: string;
  tokensPrompt?: number;
  tokensCompletion?: number;
  esFallbackDeterministico: boolean;
  duracionMs: number;
  errorDiagnostico?: string;
}

export class OpenAIService {
  static getApiKey(): string {
    return process.env.OPENAI_API_KEY || '';
  }

  static getBaseUrl(): string {
    return (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
  }

  static getModel(): string {
    return process.env.OPENAI_MODEL || 'gpt-4o-mini';
  }

  static async generateDraft(context: GroundTruthContext): Promise<OpenAIGenerationResult> {
    const inicio = Date.now();
    const apiKey = this.getApiKey();

    if (!apiKey) {
      console.info('[OpenAIService] OPENAI_API_KEY no configurada. Generando borrador determinístico factual.');
      return {
        contenido: context.contenidoBaseCompleto,
        proveedor: 'openai',
        modeloUtilizado: 'deterministic-rules-engine (no_key_fallback)',
        esFallbackDeterministico: true,
        duracionMs: Date.now() - inicio,
        errorDiagnostico: 'OPENAI_API_KEY_NOT_CONFIGURED',
      };
    }

    const systemPrompt = `Eres el redactor jefe agrometeorológico de "Caja Los Andes — ANDES CLIMA".
Tu labor es redactar el borrador quincenal del Boletín Climático consolidado en 4 bloques ejecutivos (máx 4 páginas A4).

REGLAS EDITORIALES Y DE GOBERNANZA ESTRICTAS:
1. NUNCA alteres ni inventes niveles de riesgo. Los niveles de las 11 localidades piloto (Muy alto, Alto, Moderado, Bajo, Muy bajo) provienen del motor determinístico y deben copiarse exactamente.
2. NUNCA inventes fechas de impacto, cifras de temperatura ni milímetros de lluvia no presentes en el Ground Truth.
3. El Resumen Ejecutivo debe contener MÁXIMO 3 hallazgos clave categorizados explícitamente en:
   - "hecho": evento ya observado en las estaciones.
   - "pronostico": proyección meteorológica dinámica a corto plazo (72h).
   - "interpretacion": lectura de sensibilidad agropecuaria para el negocio.
4. Las Noticias Relevantes deben ser MÁXIMO 3 publicaciones oficiales externas. Cada resumen debe contener estrictamente entre 30 y 50 palabras, con su fecha, enlace oficial y relevancia agropecuaria.
5. Las Implicancias y Agenda deben contener MÁXIMO 3 prioridades para las próximas dos semanas. La redacción para el Asesor de Negocios (ADN) debe ser prudente, preventiva y de acompañamiento técnico (evaluar, revisar, sugerir), NUNCA de colocación agresiva ni venta forzada de créditos.
6. Devuelve EXCLUSIVAMENTE un objeto JSON válido con la estructura requerida.`;

    const userPrompt = `A continuación tienes el Ground Truth oficial validado para el periodo "${context.periodo}":
${JSON.stringify({
  periodo: context.periodo,
  radar11Localidades: context.radarTerritorial,
  noticiasOficiales: context.noticiasRelevantes,
  hallazgosClaveBase: context.hallazgosClave,
  agendaADNBase: context.implicanciasAgenda,
  resumenBase: context.contenidoBaseCompleto.resumenEjecutivo,
})}

Redacta el JSON del boletín final manteniendo intactos todos los niveles determinísticos y la estructura de 4 bloques.`;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const response = await fetch(`${this.getBaseUrl()}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: this.getModel(),
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.15,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[OpenAIService] Error HTTP ${response.status}: ${errorText}. Activando fallback.`);
        return {
          contenido: context.contenidoBaseCompleto,
          proveedor: 'openai',
          modeloUtilizado: `${this.getModel()} (api_error_fallback)`,
          esFallbackDeterministico: true,
          duracionMs: Date.now() - inicio,
          errorDiagnostico: `HTTP_${response.status}`,
        };
      }

      const json = await response.json() as any;
      const rawContent = json?.choices?.[0]?.message?.content;
      if (!rawContent) {
        throw new Error('Respuesta vacía de OpenAI');
      }

      const parsed = JSON.parse(rawContent) as Partial<ContenidoBoletin>;
      const validation = AIResponseValidator.validateAndSanitize(parsed, context);

      return {
        contenido: validation.contenidoSaneado,
        proveedor: 'openai',
        modeloUtilizado: this.getModel(),
        tokensPrompt: json?.usage?.prompt_tokens,
        tokensCompletion: json?.usage?.completion_tokens,
        esFallbackDeterministico: false,
        duracionMs: Date.now() - inicio,
      };
    } catch (err: any) {
      console.error(`[OpenAIService] Excepción en llamada OpenAI: ${err.message}. Activando fallback.`);
      return {
        contenido: context.contenidoBaseCompleto,
        proveedor: 'openai',
        modeloUtilizado: `${this.getModel()} (api_error_fallback)`,
        esFallbackDeterministico: true,
        duracionMs: Date.now() - inicio,
        errorDiagnostico: err.message,
      };
    }
  }
}

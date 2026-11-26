/**
 * Servicio de Redacción Asistida con DeepSeek — ANDES CLIMA
 * Se ejecuta EXCLUSIVAMENTE en el servidor. La API key nunca se expone al cliente.
 * Si la API key no está configurada, utiliza un fallback determinístico factual.
 */

import type { ContenidoBoletin } from '../../../lib/boletines-store';
import type { GroundTruthContext } from './context-builder.service';

export interface DeepSeekGenerationResult {
  contenido: ContenidoBoletin;
  modeloUtilizado: string;
  tokensPrompt?: number;
  tokensCompletion?: number;
  esFallbackDeterministico: boolean;
  duracionMs: number;
}

export class DeepSeekService {
  static getApiKey(): string {
    return process.env.DEEPSEEK_API_KEY || '';
  }

  private static getBaseUrl(): string {
    return (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com').replace(/\/+$/, '');
  }

  private static getModel(): string {
    return process.env.DEEPSEEK_MODEL || 'deepseek-chat';
  }

  /**
   * Genera el borrador editorial asistido por LLM o utiliza fallback factual.
   */
  static async generateDraft(context: GroundTruthContext): Promise<DeepSeekGenerationResult> {
    const inicio = Date.now();
    const apiKey = this.getApiKey();

    // Salvaguarda para tests automatizados completamente aislados de la red
    if (process.env.MOCK_DETERMINISTIC_TESTS === 'true' || !apiKey) {
      return {
        contenido: context.contenidoBaseCompleto,
        modeloUtilizado: 'deterministic-rules-engine',
        esFallbackDeterministico: true,
        duracionMs: Date.now() - inicio,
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

    const userPrompt = `A continuación tienes el Ground Truth oficial validado por la matriz para el periodo "${context.periodo}":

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
      const response = await fetch(`${this.getBaseUrl()}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: this.getModel(),
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.15, // Modo factual de alta reproducibilidad
          max_tokens: 3000,
        }),
      });

      if (!response.ok) {
        console.warn(`[DeepSeekService] Error HTTP ${response.status}: ${await response.text()}. Usando fallback.`);
        return {
          contenido: context.contenidoBaseCompleto,
          modeloUtilizado: 'deterministic-rules-engine (api_error_fallback)',
          esFallbackDeterministico: true,
          duracionMs: Date.now() - inicio,
        };
      }

      const data = await response.json();
      const rawContent = data.choices?.[0]?.message?.content;
      if (!rawContent) {
        throw new Error('Respuesta vacía de DeepSeek API');
      }

      const parsed: ContenidoBoletin = JSON.parse(rawContent);

      return {
        contenido: {
          ...context.contenidoBaseCompleto,
          ...parsed,
          // Salvaguarda: mantener los 11 items del radar validados
          radarTerritorial: context.radarTerritorial,
        },
        modeloUtilizado: this.getModel(),
        tokensPrompt: data.usage?.prompt_tokens,
        tokensCompletion: data.usage?.completion_tokens,
        esFallbackDeterministico: false,
        duracionMs: Date.now() - inicio,
      };
    } catch (err: any) {
      console.warn(`[DeepSeekService] Excepción llamando a DeepSeek: ${err?.message}. Activando fallback seguro.`);
      return {
        contenido: context.contenidoBaseCompleto,
        modeloUtilizado: 'deterministic-rules-engine (exception_fallback)',
        esFallbackDeterministico: true,
        duracionMs: Date.now() - inicio,
      };
    }
  }
}

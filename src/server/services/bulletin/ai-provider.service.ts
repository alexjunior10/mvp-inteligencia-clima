/**
 * Despachador y Orquestador de Proveedores LLM — ANDES CLIMA
 * Gestiona de forma unificada la selección del proveedor (Gemini / OpenAI / DeepSeek),
 * soportando contingencia controlada y salvaguarda determinística factual.
 */

import type { ContenidoBoletin } from '../../../lib/boletines-store';
import type { GroundTruthContext } from './context-builder.service';
import { GeminiService, type AIAttemptAudit, type GeminiClientDeps } from './gemini.service';
import { OpenAIService } from './openai.service';

export type LLMProvider = 'gemini' | 'openai' | 'deepseek';

export interface AIGenerationResult {
  contenido: ContenidoBoletin;
  proveedor: string;
  modeloUtilizado: string;
  tokensPrompt?: number;
  tokensCompletion?: number;
  esFallbackDeterministico: boolean;
  duracionMs: number;
  errorDiagnostico?: string;
  motivoFallback?: string;
  intentos?: AIAttemptAudit[];
}

export class AIProviderService {
  /**
   * Determina el proveedor activo según la variable LLM_PROVIDER.
   * En Entregable 4A DeepSeek permanece desactivado; prioriza 'gemini'.
   */
  static getActiveProvider(): LLMProvider {
    const configured = (process.env['LLM_PROVIDER'] || '').trim().toLowerCase();
    if (configured === 'openai') return 'openai';
    // DeepSeek permanece desactivado en Entregable 4A
    return 'gemini';
  }

  /**
   * Genera el borrador editorial delegando en Gemini (o OpenAI si se configura explícitamente).
   * Si falla o no hay clave, retorna el fallback determinístico factual seguro.
   */
  static async generateDraft(
    context: GroundTruthContext,
    geminiDeps: GeminiClientDeps = {}
  ): Promise<AIGenerationResult> {
    const provider = this.getActiveProvider();

    if (provider === 'openai') {
      const res = await OpenAIService.generateDraft(context);
      return {
        ...res,
        ...(res.esFallbackDeterministico ? { motivoFallback: res.errorDiagnostico || 'Fallback en OpenAI' } : {}),
      };
    }

    const res = await GeminiService.generateDraft(context, geminiDeps);

    if (!res.esFallbackDeterministico) {
      return {
        contenido: res.contenido,
        proveedor: res.proveedor,
        modeloUtilizado: res.modeloUtilizado,
        esFallbackDeterministico: false,
        duracionMs: res.duracionMs,
        ...(res.tokensPrompt !== undefined ? { tokensPrompt: res.tokensPrompt } : {}),
        ...(res.tokensCompletion !== undefined ? { tokensCompletion: res.tokensCompletion } : {}),
        ...(res.intentos ? { intentos: res.intentos } : {}),
      };
    }

    return {
      contenido: res.contenido,
      proveedor: 'gemini (fallback determinístico)',
      modeloUtilizado: res.modeloUtilizado,
      esFallbackDeterministico: true,
      duracionMs: res.duracionMs,
      ...(res.tokensPrompt !== undefined ? { tokensPrompt: res.tokensPrompt } : {}),
      ...(res.tokensCompletion !== undefined ? { tokensCompletion: res.tokensCompletion } : {}),
      ...(res.errorDiagnostico ? { errorDiagnostico: res.errorDiagnostico } : {}),
      motivoFallback: res.motivoFallback || 'Fallback determinístico activado',
      ...(res.intentos ? { intentos: res.intentos } : {}),
    };
  }
}

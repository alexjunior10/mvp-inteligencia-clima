/**
 * Catálogo Oficial de Recomendaciones, Alertas y Acciones ADN
 * ANDES CLIMA — FASE 2A
 * Fuente de verdad: Hoja 08_Impacto_Recomendacion (Matriz_Inteligencia_Climatica_Piloto_v2)
 */

import { FenomenoClimatico, NivelRiesgo } from './types';

export interface RecomendacionAccionADN {
  nivelRiesgo: NivelRiesgo;
  puntajeRango: string;
  fenomeno: FenomenoClimatico;
  generaAlertaTexto: string; // 'No' | 'Monitoreo / según condición' | 'Sí'
  excepcionalidad: string;
  anticipacionSugerida: string;
  impactoActividad: string;
  accionADN: string;
  condicionAlertaMarcoGeneral: string;
}

export const PROTOCOLO_OPERATIVO: Record<
  FenomenoClimatico,
  Record<NivelRiesgo, Omit<RecomendacionAccionADN, 'fenomeno' | 'nivelRiesgo'>>
> = {
  Heladas: {
    'Muy bajo': {
      puntajeRango: '1.00–1.99',
      generaAlertaTexto: 'No',
      excepcionalidad: 'Normal',
      anticipacionSugerida: '3–7 días',
      impactoActividad: 'Sin impacto relevante esperado',
      accionADN: 'Sin acción',
      condicionAlertaMarcoGeneral: 'No emitir',
    },
    Bajo: {
      puntajeRango: '2.00–2.99',
      generaAlertaTexto: 'No',
      excepcionalidad: 'Normal',
      anticipacionSugerida: '3–7 días',
      impactoActividad: 'Impacto bajo',
      accionADN: 'Monitorear',
      condicionAlertaMarcoGeneral: 'No emitir',
    },
    Moderado: {
      puntajeRango: '3.00–3.99',
      generaAlertaTexto: 'Monitoreo / según condición',
      excepcionalidad: 'Puede ser inusual',
      anticipacionSugerida: '3–7 días',
      impactoActividad: 'Posible afectación en actividades/productos expuestos',
      accionADN: 'Revisar cartera expuesta / Seguimiento ADN',
      condicionAlertaMarcoGeneral:
        'Alerta preventiva si además es inusual o existe aviso oficial aplicable',
    },
    Alto: {
      puntajeRango: '4.00–4.49',
      generaAlertaTexto: 'Sí',
      excepcionalidad: 'Inusual o condición relevante',
      anticipacionSugerida: '24–72 h / 3–7 días',
      impactoActividad: 'Afectación potencial en actividades y productos',
      accionADN: 'Priorizar seguimiento',
      condicionAlertaMarcoGeneral: 'Alerta de riesgo',
    },
    'Muy alto': {
      puntajeRango: '4.50–5.00',
      generaAlertaTexto: 'Sí',
      excepcionalidad: 'Inusual / extremo',
      anticipacionSugerida: '0–72 h',
      impactoActividad: 'Alta afectación potencial / Mayor exposición de cartera',
      accionADN: 'Atención prioritaria ADN',
      condicionAlertaMarcoGeneral:
        'Alerta prioritaria (especialmente si es inusual o coincide con aviso oficial)',
    },
  },
  Lluvias: {
    'Muy bajo': {
      puntajeRango: '1.00–1.99',
      generaAlertaTexto: 'No',
      excepcionalidad: 'Normal',
      anticipacionSugerida: '3–7 días',
      impactoActividad: 'Sin impacto relevante esperado',
      accionADN: 'Sin acción',
      condicionAlertaMarcoGeneral: 'No emitir',
    },
    Bajo: {
      puntajeRango: '2.00–2.99',
      generaAlertaTexto: 'No',
      excepcionalidad: 'Normal',
      anticipacionSugerida: '3–7 días',
      impactoActividad: 'Impacto bajo',
      accionADN: 'Monitorear',
      condicionAlertaMarcoGeneral: 'No emitir',
    },
    Moderado: {
      puntajeRango: '3.00–3.99',
      generaAlertaTexto: 'Monitoreo / según condición',
      excepcionalidad: 'Puede ser inusual',
      anticipacionSugerida: '3–7 días',
      impactoActividad: 'Posible afectación en actividades/productos expuestos',
      accionADN: 'Revisar cartera expuesta / Seguimiento ADN',
      condicionAlertaMarcoGeneral:
        'Alerta preventiva si además es inusual o existe aviso oficial aplicable',
    },
    Alto: {
      puntajeRango: '4.00–4.49',
      generaAlertaTexto: 'Sí',
      excepcionalidad: 'Inusual o condición relevante',
      anticipacionSugerida: '24–72 h / 3–7 días',
      impactoActividad: 'Afectación potencial en actividades y productos',
      accionADN: 'Priorizar seguimiento',
      condicionAlertaMarcoGeneral: 'Alerta de riesgo',
    },
    'Muy alto': {
      puntajeRango: '4.50–5.00',
      generaAlertaTexto: 'Sí',
      excepcionalidad: 'Inusual / extremo',
      anticipacionSugerida: '0–72 h',
      impactoActividad: 'Alta afectación potencial / Mayor exposición de cartera',
      accionADN: 'Atención prioritaria ADN',
      condicionAlertaMarcoGeneral:
        'Alerta prioritaria (especialmente si es inusual o coincide con aviso oficial)',
    },
  },
};

/**
 * Resuelve la recomendación y acción oficial de ADN según el fenómeno y nivel de riesgo
 */
export function resolverRecomendacionOficial(
  fenomeno: FenomenoClimatico,
  nivelRiesgo: NivelRiesgo,
  diasAnticipacion?: number
): RecomendacionAccionADN {
  const base = PROTOCOLO_OPERATIVO[fenomeno][nivelRiesgo];

  // Si se provee la anticipación en días (ej. horizonte Open-Meteo), modular la urgencia
  let anticipacionAlineada = base.anticipacionSugerida;
  if (diasAnticipacion !== undefined) {
    if (diasAnticipacion <= 3) {
      anticipacionAlineada = `${diasAnticipacion * 24} h (Inmediata / Corto plazo)`;
    } else {
      anticipacionAlineada = `${diasAnticipacion} días (Preventiva / Mediano plazo)`;
    }
  }

  return {
    fenomeno,
    nivelRiesgo,
    puntajeRango: base.puntajeRango,
    generaAlertaTexto: base.generaAlertaTexto,
    excepcionalidad: base.excepcionalidad,
    anticipacionSugerida: anticipacionAlineada,
    impactoActividad: base.impactoActividad,
    accionADN: base.accionADN,
    condicionAlertaMarcoGeneral: base.condicionAlertaMarcoGeneral,
  };
}

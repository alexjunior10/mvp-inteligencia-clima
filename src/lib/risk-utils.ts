/**
 * Utilidades de formato e interpretación institucional de Riesgo Climático
 * ANDES CLIMA — FASE 2D
 * Regla: El frontend NO calcula scores ni riesgos; únicamente presenta
 * los códigos y estados devueltos por el backend institucional.
 */

export function mapEstadoEvaluacionInstitucional(
  codigo?: string | null,
  alertaOficial?: boolean
): {
  estadoTexto: string;
  situacionTexto: string;
  esAlertaActiva: boolean;
} {
  switch (codigo) {
    case 'CALCULADO_OFICIAL':
      return {
        estadoTexto: 'Evaluación oficial',
        situacionTexto: alertaOficial ? 'Alerta activa' : 'En evaluación',
        esAlertaActiva: Boolean(alertaOficial),
      };
    case 'CALCULADO_PRELIMINAR':
      return {
        estadoTexto: 'Evaluación preliminar',
        situacionTexto: 'En evaluación',
        esAlertaActiva: false, // Por regla institucional, preliminar NUNCA genera alerta oficial
      };
    case 'NO_CALIBRATED_RULE':
      return {
        estadoTexto: 'Regla local no calibrada',
        situacionTexto: 'No calibrado',
        esAlertaActiva: false,
      };
    case 'DATOS_INSUFICIENTES':
      return {
        estadoTexto: 'Datos insuficientes para evaluar el riesgo',
        situacionTexto: 'Información insuficiente',
        esAlertaActiva: false,
      };
    case 'NO_DATA':
    default:
      return {
        estadoTexto: 'Información no disponible',
        situacionTexto: 'Sin evaluar',
        esAlertaActiva: false,
      };
  }
}

export function getNivelColorClass(nivel?: string | null): string {
  switch (nivel) {
    case 'Muy alto':
      return 'text-risk-very-high';
    case 'Alto':
      return 'text-risk-high';
    case 'Moderado':
    case 'Medio':
      return 'text-amber-600 dark:text-amber-400';
    case 'Bajo':
      return 'text-emerald-600 dark:text-emerald-400';
    case 'Muy bajo':
      return 'text-emerald-700 dark:text-emerald-300';
    default:
      return 'text-muted-foreground';
  }
}

export function getNivelBgClass(nivel?: string | null): string {
  switch (nivel) {
    case 'Muy alto':
      return 'bg-risk-very-high-soft';
    case 'Alto':
      return 'bg-risk-high-soft';
    case 'Moderado':
    case 'Medio':
      return 'bg-risk-moderate-soft';
    case 'Bajo':
      return 'bg-risk-low-soft';
    case 'Muy bajo':
      return 'bg-risk-very-low-soft';
    default:
      return 'bg-secondary';
  }
}

/**
 * Retorna el rango ordinal de prioridad determinística:
 * 1: Muy alto (máxima prioridad)
 * 2: Alto
 * 3: Moderado
 * 4: Bajo
 * 5: Muy bajo
 * 6: Sin datos / No evaluado (mínima prioridad)
 */
export function getPrioridadOrden(nivel?: string | null): number {
  switch (nivel) {
    case 'Muy alto':
      return 1;
    case 'Alto':
      return 2;
    case 'Moderado':
    case 'Medio':
      return 3;
    case 'Bajo':
      return 4;
    case 'Muy bajo':
      return 5;
    default:
      return 6;
  }
}

export interface InfoCondicionMeteorologica {
  etiqueta: string;
  valor: string;
  textoCompleto: string;
  tooltip: string;
  unidad: string;
}

export interface InfoFechaCritica {
  fechaFormateada: string;
  textoCompleto: string;
  disponible: boolean;
}

/**
 * Traduce abreviaturas técnicas ('Tmin', 'Precip') a lenguaje institucional ('Temperatura mínima', 'Precipitación acumulada')
 * preservando siempre las unidades físicas (°C, mm, km/h) y proveyendo tooltips explicativos sin inventar períodos.
 */
export function formatCondicionMeteorologica(risk?: {
  fenomeno?: string | null;
  valores_utilizados?: Record<string, number | null> | null;
  detalle_variables?: Record<string, { valor: number | null; unidad?: string }> | null;
  variable_detonante?: string | null;
  valor_detonante?: number | null;
  unidad_detonante?: string | null;
}): InfoCondicionMeteorologica | null {
  if (!risk) return null;

  const fen = risk.fenomeno?.toLowerCase() || '';
  const valores = risk.valores_utilizados || {};
  const detalles = risk.detalle_variables || {};

  // Caso 1: Heladas -> Temperatura mínima
  if (fen.includes('helada')) {
    const tminVal = risk.valor_detonante ?? valores.tmin ?? detalles['Tmin']?.valor;
    if (tminVal !== null && tminVal !== undefined && !isNaN(tminVal)) {
      const valStr = `${tminVal} °C`;
      return {
        etiqueta: 'Temperatura mínima',
        valor: valStr,
        textoCompleto: `Temperatura mínima: ${valStr}`,
        tooltip: 'Temperatura mínima prevista: Valor mínimo de temperatura previsto para el horizonte de vigilancia.',
        unidad: '°C',
      };
    }
  }

  // Caso 2: Lluvias / Lluvias intensas -> Precipitación acumulada
  if (fen.includes('lluvia')) {
    const precipVal = risk.valor_detonante ?? valores.precipitacion_acumulada ?? detalles['Precipitacion_acumulada']?.valor;
    if (precipVal !== null && precipVal !== undefined && !isNaN(precipVal)) {
      const valStr = `${precipVal} mm`;
      return {
        etiqueta: 'Precipitación acumulada',
        valor: valStr,
        textoCompleto: `Precipitación acumulada: ${valStr}`,
        tooltip: 'Precipitación acumulada: Cantidad de precipitación prevista para el período indicado.',
        unidad: 'mm',
      };
    }
  }

  // Caso genérico o soporte de variable detonante explícita
  if (risk.variable_detonante && risk.valor_detonante !== null && risk.valor_detonante !== undefined) {
    const unidad = risk.unidad_detonante || '';
    const etiqueta =
      risk.variable_detonante === 'temperatura_minima'
        ? 'Temperatura mínima'
        : risk.variable_detonante === 'precipitacion_acumulada'
        ? 'Precipitación acumulada'
        : risk.variable_detonante;
    const valStr = `${risk.valor_detonante}${unidad ? ` ${unidad}` : ''}`;
    return {
      etiqueta,
      valor: valStr,
      textoCompleto: `${etiqueta}: ${valStr}`,
      tooltip: `${etiqueta} prevista para el horizonte de vigilancia.`,
      unidad,
    };
  }

  return null;
}

const MESES_ES = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'set.', 'oct.', 'nov.', 'dic.'];

/**
 * Normaliza una fecha ISO (YYYY-MM-DD o con timestamp) a formato institucional "DD mes."
 */
export function formatFechaDiaMes(fecha?: string | null): string {
  if (!fecha || typeof fecha !== 'string' || fecha.trim() === '') {
    return 'Fecha no disponible';
  }
  const clean = fecha.split('T')[0];
  const parts = clean.split('-');
  if (parts.length === 3) {
    const dia = parts[2];
    const mesIndex = parseInt(parts[1], 10) - 1;
    if (mesIndex >= 0 && mesIndex < 12) {
      return `${dia} ${MESES_ES[mesIndex]}`;
    }
  }
  return clean;
}

export interface InfoContextoTemporal {
  textoCompleto: string;
  etiqueta: string;
  fechaTexto: string;
  valorTexto?: string | null;
  disponible: boolean;
  tipo: 'HELADA' | 'LLUVIA' | 'NEUTRO';
}

/**
 * FASE 2E: Resuelve el contexto temporal del riesgo distinguiendo estrictamente:
 * - HELADAS: Condición crítica prevista (fecha de la Tmin extrema que sustenta el riesgo)
 * - LLUVIAS: Mayor precipitación diaria prevista (fecha y valor del pico diario dentro del acumulado de 7 días)
 * - REGLA NO CALIBRADA / SIN DATOS: Mantiene neutralidad sin inventar fechas.
 */
export function formatContextoTemporal(risk?: {
  fenomeno?: string | null;
  fecha_critica?: string | null;
  fecha_pico_diario?: string | null;
  valor_pico_diario?: number | null;
  unidad_pico_diario?: string | null;
  codigo_resultado?: string | null;
  codigoResultado?: string | null;
}): InfoContextoTemporal {
  if (!risk) {
    return {
      textoCompleto: 'Contexto temporal no disponible',
      etiqueta: 'Contexto temporal',
      fechaTexto: 'Fecha no disponible',
      disponible: false,
      tipo: 'NEUTRO',
    };
  }

  const codigo = risk.codigo_resultado || risk.codigoResultado;
  if (codigo === 'NO_CALIBRATED_RULE' || codigo === 'DATOS_INSUFICIENTES') {
    return {
      textoCompleto: 'Contexto temporal no disponible',
      etiqueta: 'Contexto temporal',
      fechaTexto: 'Fecha no disponible',
      disponible: false,
      tipo: 'NEUTRO',
    };
  }

  const fen = (risk.fenomeno || '').toLowerCase();

  // Caso 1: Heladas -> Condición crítica prevista: DD mes.
  if (fen.includes('helada')) {
    if (risk.fecha_critica) {
      const fechaTexto = formatFechaDiaMes(risk.fecha_critica);
      return {
        textoCompleto: `Condición crítica prevista: ${fechaTexto}`,
        etiqueta: 'Condición crítica prevista',
        fechaTexto,
        disponible: true,
        tipo: 'HELADA',
      };
    }
    return {
      textoCompleto: 'Condición crítica prevista: Fecha no disponible',
      etiqueta: 'Condición crítica prevista',
      fechaTexto: 'Fecha no disponible',
      disponible: false,
      tipo: 'HELADA',
    };
  }

  // Caso 2: Lluvias -> Mayor precipitación diaria prevista: XX.X mm · DD mes.
  if (fen.includes('lluvia')) {
    if (
      risk.fecha_pico_diario &&
      risk.valor_pico_diario !== null &&
      risk.valor_pico_diario !== undefined &&
      !isNaN(risk.valor_pico_diario)
    ) {
      const fechaTexto = formatFechaDiaMes(risk.fecha_pico_diario);
      const unidad = risk.unidad_pico_diario || 'mm';
      const valorTexto = `${risk.valor_pico_diario} ${unidad}`;
      return {
        textoCompleto: `Mayor precipitación diaria prevista: ${valorTexto} · ${fechaTexto}`,
        etiqueta: 'Mayor precipitación diaria prevista',
        fechaTexto,
        valorTexto,
        disponible: true,
        tipo: 'LLUVIA',
      };
    }
    return {
      textoCompleto: 'Mayor precipitación diaria prevista: Fecha no disponible',
      etiqueta: 'Mayor precipitación diaria prevista',
      fechaTexto: 'Fecha no disponible',
      disponible: false,
      tipo: 'LLUVIA',
    };
  }

  // Fallback genérico si se dispone de fecha crítica
  if (risk.fecha_critica) {
    const fechaTexto = formatFechaDiaMes(risk.fecha_critica);
    return {
      textoCompleto: `Evento previsto: ${fechaTexto}`,
      etiqueta: 'Evento previsto',
      fechaTexto,
      disponible: true,
      tipo: 'NEUTRO',
    };
  }

  return {
    textoCompleto: 'Fecha no disponible',
    etiqueta: 'Evento previsto',
    fechaTexto: 'Fecha no disponible',
    disponible: false,
    tipo: 'NEUTRO',
  };
}

/**
 * Formatea la fecha del evento crítico cuando es provista por el backend.
 * Mantenido para retrocompatibilidad con suites de pruebas existentes.
 */
export function formatFechaCritica(fecha?: string | null): InfoFechaCritica {
  if (!fecha || typeof fecha !== 'string' || fecha.trim() === '') {
    return {
      fechaFormateada: 'Fecha no disponible',
      textoCompleto: 'Evento previsto: Fecha no disponible',
      disponible: false,
    };
  }

  const fechaTexto = formatFechaDiaMes(fecha);
  return {
    fechaFormateada: fechaTexto,
    textoCompleto: `Evento previsto: ${fechaTexto}`,
    disponible: true,
  };
}

/**
 * FASE 2F: Paráfrasis Operativa del Riesgo Agroclimático Territorial
 * Traduce el nivel de riesgo y fenómeno a una lectura operativa rápida
 * basada estrictamente en las variables evaluadas por el motor.
 * Prohibición absoluta de inventar consecuencias agrícolas, daños o granizo.
 */
export function getParafrasisOperativa(risk?: {
  fenomeno?: string | null;
  nivel_riesgo_etiqueta?: string | null;
  nivelRiesgo?: string | null;
  codigo_resultado?: string | null;
  codigoResultado?: string | null;
}): string {
  if (!risk) {
    return 'Información meteorológica no disponible.';
  }

  const codigo = risk.codigo_resultado || risk.codigoResultado;
  if (codigo === 'NO_CALIBRATED_RULE') {
    return 'Regla territorial en proceso de calibración.';
  }
  if (codigo === 'DATOS_INSUFICIENTES') {
    return 'Información meteorológica insuficiente para determinar condiciones operativas.';
  }

  const fen = (risk.fenomeno || '').toLowerCase();
  const nivel = risk.nivel_riesgo_etiqueta || risk.nivelRiesgo || '';

  // 1. HELADAS: Basada estrictamente en Tmin, nubosidad y viento
  if (fen.includes('helada')) {
    switch (nivel) {
      case 'Muy alto':
        return 'Se esperan temperaturas extremadamente bajas y condiciones favorables para helada.';
      case 'Alto':
        return 'Se esperan temperaturas muy bajas y condiciones favorables para helada.';
      case 'Moderado':
      case 'Medio':
        return 'Se esperan temperaturas bajas que requieren vigilancia.';
      case 'Bajo':
        return 'Se esperan temperaturas bajas, sin condiciones relevantes de helada.';
      case 'Muy bajo':
        return 'No se prevén condiciones relevantes de helada.';
      default:
        return 'Monitoreo de temperaturas mínimas y condiciones locales.';
    }
  }

  // 2. LLUVIAS: Basada estrictamente en precipitación acumulada, horas y probabilidad
  if (fen.includes('lluvia')) {
    const valores = (risk as any)?.valores_utilizados || {};
    const detalles = (risk as any)?.detalle_variables || {};
    const horasLluvia = valores.horas_precipitacion ?? detalles['Horas lluvia']?.valor ?? 0;

    switch (nivel) {
      case 'Muy alto':
        if (horasLluvia >= 12) {
          return 'Se esperan lluvias muy fuertes y por varias horas en la zona.';
        }
        return 'Se esperan lluvias muy intensas en la zona.';
      case 'Alto':
        if (horasLluvia >= 12) {
          return 'Se esperan lluvias fuertes y por varias horas en la zona.';
        }
        return 'Se esperan lluvias intensas en la zona.';
      case 'Moderado':
      case 'Medio':
        return 'Se esperan lluvias que requieren vigilancia.';
      case 'Bajo':
        return 'Se esperan lluvias de baja intensidad.';
      case 'Muy bajo':
        return 'No se prevén condiciones relevantes de lluvia.';
      default:
        return 'Monitoreo de precipitaciones previstas en el territorio.';
    }
  }

  // 3. VIENTO: Basada estrictamente en ráfagas y velocidad
  if (fen.includes('viento')) {
    switch (nivel) {
      case 'Muy alto':
        return 'Se esperan vientos muy fuertes en la zona.';
      case 'Alto':
        return 'Se esperan vientos fuertes en la zona.';
      case 'Moderado':
      case 'Medio':
        return 'Se esperan vientos que requieren vigilancia.';
      case 'Bajo':
        return 'Se esperan vientos de baja intensidad.';
      case 'Muy bajo':
        return 'No se prevén condiciones relevantes de viento.';
      default:
        return 'Monitoreo de velocidad de viento en el territorio.';
    }
  }

  // Otros fenómenos o caso genérico
  return 'Condiciones meteorológicas en vigilancia operativa.';
}

const MESES_COMPLETOS_ES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
];

/**
 * Normaliza una fecha ISO (YYYY-MM-DD) a formato institucional largo: "DD de mes"
 * Ej: "2026-10-23" -> "23 de octubre"
 */
export function formatFechaLarga(fechaIso?: string | null): string {
  if (!fechaIso || typeof fechaIso !== 'string' || fechaIso.trim() === '') {
    return 'Fecha no disponible';
  }
  const clean = fechaIso.split('T')[0];
  const parts = clean.split('-');
  if (parts.length === 3) {
    const dia = parseInt(parts[2], 10);
    const mesIdx = parseInt(parts[1], 10) - 1;
    if (mesIdx >= 0 && mesIdx < 12) {
      return `${dia} de ${MESES_COMPLETOS_ES[mesIdx]}`;
    }
  }
  return clean;
}

/**
 * Calcula la distancia relativa en días hacia una fecha de evento:
 * Ej: "en 3 días", "en 2 días", "mañana", "hoy"
 */
export function formatDiasRelativos(fechaIso?: string | null): string | null {
  if (!fechaIso || typeof fechaIso !== 'string' || fechaIso.trim() === '') {
    return null;
  }
  const clean = fechaIso.split('T')[0];
  const parts = clean.split('-');
  if (parts.length !== 3) return null;
  const targetYear = parseInt(parts[0], 10);
  const targetMonth = parseInt(parts[1], 10) - 1;
  const targetDay = parseInt(parts[2], 10);
  const target = new Date(targetYear, targetMonth, targetDay);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffTime = target.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'hoy';
  if (diffDays === 1) return 'mañana';
  if (diffDays === 2) return 'en 2 días';
  if (diffDays > 2 && diffDays <= 7) return `en ${diffDays} días`;
  if (diffDays > 7) return `en ${diffDays} días`;
  return null;
}

export interface InfoMomentoCriticidadADN {
  etiqueta: string;
  fechaLarga: string;
  tiempoRelativo: string | null;
  textoCompleto: string;
  tipo: 'HELADA' | 'LLUVIA' | 'NEUTRO';
  esPicoDiarioLluvia: boolean;
}

/**
 * FASE 3B: Estructura clara del Momento de Mayor Criticidad para el ADN
 * Heladas: "23 de octubre · en 3 días" (Fecha de Tmin crítica del motor)
 * Lluvias: "23 de octubre · en 3 días" (Fecha del mayor pico diario dentro del acumulado 7D)
 */
export function formatMomentoCriticidadADN(risk?: {
  fenomeno?: string | null;
  fecha_critica?: string | null;
  fecha_pico_diario?: string | null;
  codigo_resultado?: string | null;
  codigoResultado?: string | null;
}): InfoMomentoCriticidadADN {
  const codigo = risk?.codigo_resultado || risk?.codigoResultado;
  if (!risk || codigo === 'NO_CALIBRATED_RULE' || codigo === 'DATOS_INSUFICIENTES') {
    return {
      etiqueta: 'MAYOR CRITICIDAD',
      fechaLarga: 'Fecha no disponible',
      tiempoRelativo: null,
      textoCompleto: 'Fecha no disponible',
      tipo: 'NEUTRO',
      esPicoDiarioLluvia: false,
    };
  }

  const fen = (risk.fenomeno || '').toLowerCase();

  // Heladas: sustentada en fecha_critica de Tmin
  if (fen.includes('helada')) {
    const rawFecha = risk.fecha_critica;
    const fechaLarga = formatFechaLarga(rawFecha);
    const rel = formatDiasRelativos(rawFecha);
    return {
      etiqueta: 'MAYOR CRITICIDAD',
      fechaLarga,
      tiempoRelativo: rel,
      textoCompleto: rel ? `${fechaLarga} · ${rel}` : fechaLarga,
      tipo: 'HELADA',
      esPicoDiarioLluvia: false,
    };
  }

  // Lluvias: sustentada en fecha_pico_diario
  if (fen.includes('lluvia')) {
    const rawFecha = risk.fecha_pico_diario || risk.fecha_critica;
    const fechaLarga = formatFechaLarga(rawFecha);
    const rel = formatDiasRelativos(rawFecha);
    return {
      etiqueta: 'MAYOR CRITICIDAD',
      fechaLarga,
      tiempoRelativo: rel,
      textoCompleto: rel ? `${fechaLarga} · ${rel}` : fechaLarga,
      tipo: 'LLUVIA',
      esPicoDiarioLluvia: true,
    };
  }

  // Fallback
  const rawFecha = risk.fecha_critica || risk.fecha_pico_diario;
  const fechaLarga = formatFechaLarga(rawFecha);
  const rel = formatDiasRelativos(rawFecha);
  return {
    etiqueta: 'MAYOR CRITICIDAD',
    fechaLarga,
    tiempoRelativo: rel,
    textoCompleto: rel ? `${fechaLarga} · ${rel}` : fechaLarga,
    tipo: 'NEUTRO',
    esPicoDiarioLluvia: false,
  };
}

export interface InfoDuracionFenomenoADN {
  etiqueta: string;
  valor: string;
  icono: 'clock' | 'thermometer' | 'wind';
  disponible: boolean;
}

/**
 * FASE 3B: Variable meteorológica de duración / tiempo previsto del fenómeno.
 * Para Lluvias: horas reales de precipitación (precipitacionHoras) formateadas como "Hasta X horas".
 * Para Heladas: condición térmica crítica determinística (e.g. "Mínima de -X °C" o "Bajo cero").
 * Para Viento: velocidad máxima prevista ("Hasta X km/h").
 * No inventa datos, usa estrictamente valores evaluados por el backend.
 */
export function formatDuracionFenomenoADN(risk?: {
  fenomeno?: string | null;
  valores_utilizados?: Record<string, number | null> | null;
  detalle_variables?: Record<string, { valor: number | null; unidad?: string }> | null;
  valor_detonante?: number | null;
  unidad_detonante?: string | null;
}): InfoDuracionFenomenoADN {
  const fen = (risk?.fenomeno || '').toLowerCase();
  const valores = risk?.valores_utilizados || {};
  const detalles = risk?.detalle_variables || {};

  if (fen.includes('lluvia')) {
    const horas =
      valores.precipitation_hours ??
      valores.horas_precipitacion ??
      detalles['Horas_precipitacion']?.valor ??
      detalles['horas_precipitacion']?.valor ??
      detalles['Horas lluvia']?.valor;

    if (horas !== null && horas !== undefined && !isNaN(horas) && horas > 0) {
      const horasNum = Math.round(horas);
      return {
        etiqueta: 'Precipitación prevista',
        valor: `Hasta ${horasNum} hora${horasNum === 1 ? '' : 's'}`,
        icono: 'clock',
        disponible: true,
      };
    }
    return {
      etiqueta: 'Precipitación prevista',
      valor: 'Horas variables',
      icono: 'clock',
      disponible: false,
    };
  }

  if (fen.includes('helada')) {
    const tmin = risk?.valor_detonante ?? valores.tmin ?? detalles['Tmin']?.valor;
    if (tmin !== null && tmin !== undefined && !isNaN(tmin)) {
      return {
        etiqueta: 'Condición prevista',
        valor: `Mínima de ${tmin} °C`,
        icono: 'thermometer',
        disponible: true,
      };
    }
    return {
      etiqueta: 'Condición prevista',
      valor: 'Temperaturas bajo cero',
      icono: 'thermometer',
      disponible: true,
    };
  }

  // Viento u otros
  const viento = valores.wind_speed_10m ?? detalles['Viento']?.valor;
  if (viento !== null && viento !== undefined && !isNaN(viento)) {
    return {
      etiqueta: 'Viento previsto',
      valor: `Hasta ${viento} km/h`,
      icono: 'wind',
      disponible: true,
    };
  }

  return {
    etiqueta: 'Vigilancia',
    valor: 'Continua 7 días',
    icono: 'clock',
    disponible: true,
  };
}

export interface InfoContextoTemporalOperativo {
  fechaTexto: string;
  etiqueta: string;
  textoCompleto: string;
  disponible: boolean;
}

/**
 * FASE 2F: Contexto temporal operativo rápido para el panel de Atención Prioritaria
 * Entrega la estructura concisa: "📅 [dd mmm.] · [Mayor precipitación diaria prevista | Condición crítica prevista]"
 */
export function formatContextoTemporalOperativo(risk?: {
  fenomeno?: string | null;
  fecha_critica?: string | null;
  fecha_pico_diario?: string | null;
  valor_pico_diario?: number | null;
  codigo_resultado?: string | null;
  codigoResultado?: string | null;
}): InfoContextoTemporalOperativo {
  if (!risk) {
    return {
      fechaTexto: 'Fecha no disponible',
      etiqueta: 'Evento previsto',
      textoCompleto: 'Contexto temporal no disponible',
      disponible: false,
    };
  }

  const codigo = risk.codigo_resultado || risk.codigoResultado;
  if (codigo === 'NO_CALIBRATED_RULE' || codigo === 'DATOS_INSUFICIENTES') {
    return {
      fechaTexto: 'Fecha no disponible',
      etiqueta: 'Evento previsto',
      textoCompleto: 'Contexto temporal no disponible',
      disponible: false,
    };
  }

  const fen = (risk.fenomeno || '').toLowerCase();

  // Heladas: "01 oct. · Condición crítica prevista"
  if (fen.includes('helada')) {
    if (risk.fecha_critica) {
      const fechaTexto = formatFechaDiaMes(risk.fecha_critica);
      return {
        fechaTexto,
        etiqueta: 'Condición crítica prevista',
        textoCompleto: `${fechaTexto} · Condición crítica prevista`,
        disponible: true,
      };
    }
    return {
      fechaTexto: 'Fecha no disponible',
      etiqueta: 'Condición crítica prevista',
      textoCompleto: 'Condición crítica prevista: Fecha no disponible',
      disponible: false,
    };
  }

  // Lluvias: "01 oct. · Mayor precipitación diaria prevista"
  if (fen.includes('lluvia')) {
    if (risk.fecha_pico_diario) {
      const fechaTexto = formatFechaDiaMes(risk.fecha_pico_diario);
      return {
        fechaTexto,
        etiqueta: 'Mayor precipitación diaria prevista',
        textoCompleto: `${fechaTexto} · Mayor precipitación diaria prevista`,
        disponible: true,
      };
    }
    return {
      fechaTexto: 'Fecha no disponible',
      etiqueta: 'Mayor precipitación diaria prevista',
      textoCompleto: 'Mayor precipitación diaria prevista: Fecha no disponible',
      disponible: false,
    };
  }

  if (risk.fecha_critica) {
    const fechaTexto = formatFechaDiaMes(risk.fecha_critica);
    return {
      fechaTexto,
      etiqueta: 'Evento previsto',
      textoCompleto: `${fechaTexto} · Evento previsto`,
      disponible: true,
    };
  }

  return {
    fechaTexto: 'Fecha no disponible',
    etiqueta: 'Evento previsto',
    textoCompleto: 'Fecha no disponible',
    disponible: false,
  };
}

export interface ItemDetalleTecnico {
  etiqueta: string;
  valor: string;
}

export interface DetalleTecnicoEvaluacion {
  titulo: string;
  subtitulo: string;
  variables: ItemDetalleTecnico[];
  horizonte: string;
  itemsSecundarios?: ItemDetalleTecnico[];
  score: string;
  evaluacion: string;
}

/**
 * FASE 2F: Estructura los datos técnicos para el Tooltip / Hover
 * Permite que los valores numéricos precisos permanezcan accesibles al usuario
 * sin saturar la lectura principal de la tarjeta.
 */
export function getDetalleTecnicoEvaluacion(risk?: {
  fenomeno?: string | null;
  codigo_resultado?: string | null;
  codigoResultado?: string | null;
  score?: number | null;
  valores_utilizados?: Record<string, number | null> | null;
  detalle_variables?: Record<string, { valor: number | null; unidad?: string }> | null;
  valor_detonante?: number | null;
  unidad_detonante?: string | null;
  fecha_critica?: string | null;
  fecha_pico_diario?: string | null;
  valor_pico_diario?: number | null;
  unidad_pico_diario?: string | null;
}): DetalleTecnicoEvaluacion {
  const fen = risk?.fenomeno || 'Sin evaluar';
  const fenLower = fen.toLowerCase();
  const valores = risk?.valores_utilizados || {};
  const detalles = risk?.detalle_variables || {};

  const codigo = risk?.codigo_resultado || risk?.codigoResultado;
  const evaluacion =
    codigo === 'CALCULADO_OFICIAL'
      ? 'Oficial'
      : codigo === 'CALCULADO_PRELIMINAR'
      ? 'Preliminar'
      : mapEstadoEvaluacionInstitucional(codigo).estadoTexto;

  const scoreStr =
    risk?.score !== null && risk?.score !== undefined
      ? `${risk.score.toFixed(2)} / 5.00`
      : 'N/D';

  // Caso 1: Heladas
  if (fenLower.includes('helada')) {
    const tmin = risk?.valor_detonante ?? valores.tmin ?? detalles['Tmin']?.valor;
    const tminStr = tmin !== null && tmin !== undefined && !isNaN(tmin) ? `${tmin} °C` : 'N/D';

    const nub = valores.cloud_cover ?? detalles['Nubosidad']?.valor;
    const nubStr = nub !== null && nub !== undefined && !isNaN(nub) ? `${nub} %` : 'N/D';

    const viento = valores.wind_speed_10m ?? detalles['Viento']?.valor;
    const vientoStr = viento !== null && viento !== undefined && !isNaN(viento) ? `${viento} km/h` : 'N/D';

    return {
      titulo: 'Heladas',
      subtitulo: 'Detalle de evaluación',
      variables: [
        { etiqueta: 'Temperatura mínima:', valor: tminStr },
        { etiqueta: 'Nubosidad:', valor: nubStr },
        { etiqueta: 'Viento máximo:', valor: vientoStr },
      ],
      horizonte: '7 días',
      score: scoreStr,
      evaluacion,
    };
  }

  // Caso 2: Lluvias
  if (fenLower.includes('lluvia')) {
    const precip = risk?.valor_detonante ?? valores.precipitacion_acumulada ?? detalles['Precipitacion_acumulada']?.valor;
    const precipStr = precip !== null && precip !== undefined && !isNaN(precip) ? `${precip} mm` : 'N/D';

    const horas = valores.precipitation_hours ?? detalles['Horas_precipitacion']?.valor;
    const horasStr = horas !== null && horas !== undefined && !isNaN(horas) ? `${horas} h` : 'N/D';

    const prob = valores.precipitation_probability_max ?? detalles['Probabilidad_maxima']?.valor;
    const probStr = prob !== null && prob !== undefined && !isNaN(prob) ? `${prob} %` : 'N/D';

    const picoVal = risk?.valor_pico_diario;
    const picoStr =
      picoVal !== null && picoVal !== undefined && !isNaN(picoVal)
        ? `${picoVal} ${risk?.unidad_pico_diario || 'mm'}`
        : 'N/D';

    const fechaPico = risk?.fecha_pico_diario ? formatFechaDiaMes(risk.fecha_pico_diario) : 'N/D';

    return {
      titulo: 'Lluvias',
      subtitulo: 'Detalle de evaluación',
      variables: [
        { etiqueta: 'Precipitación acumulada:', valor: precipStr },
        { etiqueta: 'Horas de precipitación:', valor: horasStr },
        { etiqueta: 'Probabilidad máxima:', valor: probStr },
      ],
      horizonte: '7 días',
      itemsSecundarios: [
        { etiqueta: 'Mayor precipitación diaria:', valor: picoStr },
        { etiqueta: 'Fecha pico:', valor: fechaPico },
      ],
      score: scoreStr,
      evaluacion,
    };
  }

  // Caso Genérico
  const genericVars: ItemDetalleTecnico[] = [];
  if (risk?.variable_detonante && risk.valor_detonante !== null) {
    genericVars.push({
      etiqueta: `${risk.variable_detonante}:`,
      valor: `${risk.valor_detonante} ${risk.unidad_detonante || ''}`.trim(),
    });
  }

  return {
    titulo: fen,
    subtitulo: 'Detalle de evaluación',
    variables: genericVars.length > 0 ? genericVars : [{ etiqueta: 'Condición:', valor: 'En vigilancia' }],
    horizonte: '7 días',
    score: scoreStr,
    evaluacion,
  };
}




import type { LocalityData, WindowEvaluation } from "@/data/drought-era5-data";

export type WindowDays = 30 | 60 | 90;

export interface WindowSummary {
  days: WindowDays;
  label: string;
  role: string;
  observedMm: number;
  normalMm: number;
  anomalyPct: number;
  code: string;
  friendlyLabel: string;
  colorHex: string;
}

export interface DroughtDetailedRecommendation {
  resumenEjecutivo: string;
  impactoAgronomico: string;
  accionesCartera: string[];
  tendenciaVentanas: {
    titulo: string;
    badge: string;
    badgeTone: "critical" | "warning" | "improving" | "normal" | "excess";
    explicacion: string;
    ventanas: WindowSummary[];
  };
  notaVentanaActiva: string;
}

const WINDOW_ROLE_MAP: Record<WindowDays, { label: string; role: string }> = {
  30: {
    label: "30 Días",
    role: "Estrés hídrico inmediato (suelo superficial y siembra)",
  },
  60: {
    label: "60 Días",
    role: "Sequía agrícola en desarrollo (vigor vegetativo)",
  },
  90: {
    label: "90 Días",
    role: "Tendencia trimestral (reservas, bofedales y pastos)",
  },
};

function buildWindowSummary(days: WindowDays, w: WindowEvaluation): WindowSummary {
  return {
    days,
    label: WINDOW_ROLE_MAP[days].label,
    role: WINDOW_ROLE_MAP[days].role,
    observedMm: w.acumuladoObservadoMm,
    normalMm: w.normalClimatologicaMm,
    anomalyPct: w.anomaliaPorcentual,
    code: w.clasificacion.codigo,
    friendlyLabel: w.clasificacion.etiquetaAmigable,
    colorHex: w.clasificacion.colorHex,
  };
}

function getCrossWindowTrend(
  w30: WindowEvaluation,
  w60: WindowEvaluation,
  w90: WindowEvaluation,
  distrito: string
): DroughtDetailedRecommendation["tendenciaVentanas"] {
  const a30 = w30.anomaliaPorcentual;
  const a60 = w60.anomaliaPorcentual;
  const a90 = w90.anomaliaPorcentual;
  const c30 = w30.clasificacion.codigo;
  const c60 = w60.clasificacion.codigo;
  const c90 = w90.clasificacion.codigo;

  const ventanas = [
    buildWindowSummary(30, w30),
    buildWindowSummary(60, w60),
    buildWindowSummary(90, w90),
  ];

  const isCritical = (c: string) => c === "CRITICAMENTE_ESCASA" || c === "ESCASA";
  const isDeficit = (c: string) =>
    c === "CRITICAMENTE_ESCASA" || c === "ESCASA" || c === "LIGERAMENTE_BAJA";
  const isExcess = (c: string) => c === "ABUNDANTE" || c === "EXCESIVA";

  // Caso 1: Todos en déficit severo/crítico y el último mes empeoró
  if (isCritical(c30) && isCritical(c90) && a30 <= a90 - 15) {
    return {
      titulo: "Sequía Crítica en Agravamiento Reciente",
      badge: "Aceleración del déficit",
      badgeTone: "critical",
      explicacion: `En ${distrito}, el déficit trimestral de 90 días (${a90}%) se agudizó bruscamente en los últimos 30 días (${a30}%). Las lluvias se cortaron en la etapa más sensible, pasando de una escasez sostenida a un estrés hídrico agudo.`,
      ventanas,
    };
  }

  // Caso 2: Todos en déficit crítico/severo de forma sostenida
  if (isCritical(c30) && isCritical(c60) && isCritical(c90)) {
    return {
      titulo: "Sequía Crítica Persistente en los 3 Horizontes",
      badge: "Riesgo estructural alto",
      badgeTone: "critical",
      explicacion: `Tanto a 30 días (${a30}%), como a 60 días (${a60}%) y 90 días (${a90}%), ${distrito} acumula lluvia críticamente por debajo de la normal histórica. El déficit es continuo y afecta tanto el suelo superficial como las reservas de la cuenca.`,
      ventanas,
    };
  }

  // Caso 3: Venía mal a 90d/60d pero en los últimos 30d llovió normal o abundante
  if (isDeficit(c90) && (c30 === "NORMAL" || isExcess(c30))) {
    return {
      titulo: "Señal de Recuperación en los Últimos 30 Días",
      badge: "Alivio reciente",
      badgeTone: "improving",
      explicacion: `Aunque el acumulado a 90 días (${a90}%) refleja déficit previo, las lluvias de los últimos 30 días (${a30 >= 0 ? "+" : ""}${a30}%) muestran un repunte favorable que empieza a devolver humedad superficial al suelo.`,
      ventanas,
    };
  }

  // Caso 4: 90d normal/bueno pero últimos 30d cayeron en déficit severo
  if (!isDeficit(c90) && isCritical(c30)) {
    return {
      titulo: "Corte Abrupto de Lluvias en el Último Mes",
      badge: "Alerta temprana (30d)",
      badgeTone: "warning",
      explicacion: `El trimestre de 90 días aún luce compensado (${a90 >= 0 ? "+" : ""}${a90}%), pero en los últimos 30 días la lluvia cayó a ${a30}%. Esta ventana corta detecta un veranillo o sequía naciente antes de que se refleje en el promedio trimestral.`,
      ventanas,
    };
  }

  // Caso 5: Déficit leve o moderado mixto
  if (isDeficit(c30) || isDeficit(c60) || isDeficit(c90)) {
    return {
      titulo: "Déficit Hídrico Moderado / Monitoreo Activo",
      badge: "Precaución estacional",
      badgeTone: "warning",
      explicacion: `Al cruzar las ventanas de 30d (${a30 >= 0 ? "+" : ""}${a30}%), 60d (${a60 >= 0 ? "+" : ""}${a60}%) y 90d (${a90 >= 0 ? "+" : ""}${a90}%), se observa una disponibilidad de lluvia por debajo del patrón histórico, requiriendo vigilancia de campo.`,
      ventanas,
    };
  }

  // Caso 6: Exceso de lluvias
  if (isExcess(c30) && (isExcess(c60) || isExcess(c90))) {
    return {
      titulo: "Superávit Pluviométrico Sostenido",
      badge: "Exceso de humedad",
      badgeTone: "excess",
      explicacion: `Las ventanas de 30d (+${a30}%), 60d (+${a60}%) y 90d (+${a90}%) muestran lluvias por encima de lo habitual. El riesgo cambia de sequía a saturación de suelos, encharcamiento o enfermedades fungosas.`,
      ventanas,
    };
  }

  return {
    titulo: "Comportamiento Dentro del Rango Esperado",
    badge: "Estabilidad hídrica",
    badgeTone: "normal",
    explicacion: `La evolución entre 30d (${a30 >= 0 ? "+" : ""}${a30}%), 60d (${a60 >= 0 ? "+" : ""}${a60}%) y 90d (${a90 >= 0 ? "+" : ""}${a90}%) mantiene un equilibrio cercano a la mediana histórica de los últimos 30 años.`,
    ventanas,
  };
}

export function buildDroughtRecommendation(
  locality: LocalityData,
  activeWindowDays: WindowDays
): DroughtDetailedRecommendation {
  const w30 = locality.windows["30"];
  const w60 = locality.windows["60"];
  const w90 = locality.windows["90"];
  const active = locality.windows[String(activeWindowDays) as "30" | "60" | "90"];

  const { distrito, altitud_msnm } = locality.info;
  const isAltiplano = altitud_msnm >= 3500;
  const code = active.clasificacion.codigo;
  const obs = active.acumuladoObservadoMm;
  const norm = active.normalClimatologicaMm;
  const anom = active.anomaliaPorcentual;
  const baseAccion =
    active.clasificacion.recomendacionAccion ||
    active.clasificacion.recomendacionOperativa;

  const tendenciaVentanas = getCrossWindowTrend(w30, w60, w90, distrito);

  const notaVentanaActiva =
    activeWindowDays === 30
      ? "Vista 30 días: Mide la humedad superficial reciente, crítica para siembra, germinación y floración."
      : activeWindowDays === 60
      ? "Vista 60 días: Confirma si la falta de lluvia ya está comprometiendo el desarrollo vegetativo del cultivo."
      : "Vista 90 días: Evalúa el impacto estructural del trimestre sobre reservas hídricas, manantiales y pasturas ganaderas.";

  if (code === "CRITICAMENTE_ESCASA") {
    return {
      resumenEjecutivo:
        baseAccion ||
        `En ${distrito}, los ${obs} mm registrados en ${activeWindowDays} días representan un déficit severo de ${anom}% respecto a la normal (${norm} mm), ubicándose en el 10% más seco de los últimos 30 años.`,
      impactoAgronomico: isAltiplano
        ? activeWindowDays === 30
          ? "Suelo superficial seco en piso altoandino: alto riesgo de falla en germinación, retraso de siembras en secano (papa, quinua, avena/cebada) o estrés agudo en plántulas recién emergidas."
          : activeWindowDays === 60
          ? "Estrés hídrico prolongado que reduce el vigor vegetativo de cultivos andinos y frena el rebrote de pastizales naturales (chillihuares) para ganado ovino y vacuno."
          : "Déficit estructural trimestral: compromete bofedales, manantiales y disponibilidad forrajera de la campaña, elevando la vulnerabilidad de la producción agrícola y alpaquera/ganadera."
        : "Déficit agudo en zona de valle/vertiente oriental: estrés hídrico marcado en cultivos de campaña y menor recarga de quebradas para riego.",
      accionesCartera: [
        "Priorizar inspección de campo con asesores en las parcelas financiadas de la zona para verificar si el cultivo logró germinar o si hay acceso a riego auxiliar.",
        "Identificar clientes con créditos de campaña grande expuestos al 100% en secano y clasificar la cartera local bajo vigilancia preventiva.",
        "Evaluar oportunamente medidas de alivio financiero (prórroga de cuota de capital o reprogramación preventiva) antes de que el productor entre en mora legal.",
      ],
      tendenciaVentanas,
      notaVentanaActiva,
    };
  }

  if (code === "ESCASA") {
    return {
      resumenEjecutivo:
        baseAccion ||
        `Precipitación muy por debajo del patrón histórico (${obs} mm vs ${norm} mm esperados; ${anom}%). Situación de alerta climática severa que exige seguimiento cercano.`,
      impactoAgronomico: isAltiplano
        ? activeWindowDays === 30
          ? "Humedad insuficiente en los primeros centímetros del suelo: los cultivos de papa, quinua y forrajes presentan estrés hídrico incipiente si no llueve en los próximos 10 a 15 días."
          : "Pérdida gradual de reserva hídrica en suelos de secano; menor rendimiento potencial esperado y lenta recuperación de praderas naturales."
        : "Déficit relevante que exige optimizar turnos de riego y vigilar cultivos sensibles a la falta de humedad.",
      accionesCartera: [
        "Contactar a clientes y líderes comunales de la zona para validar avance real de siembras o estado fenológico de los cultivos.",
        "Revisar la concentración de desembolsos pendientes en el distrito; recomendar variedades precoces o de menor requerimiento hídrico.",
        "Preparar alertas preventivas para seguimiento de flujo de caja en la próxima cosecha.",
      ],
      tendenciaVentanas,
      notaVentanaActiva,
    };
  }

  if (code === "LIGERAMENTE_BAJA") {
    return {
      resumenEjecutivo:
        baseAccion ||
        `Lluvia moderadamente por debajo de la normal (${obs} mm frente a ${norm} mm; ${anom}%). El déficit es leve pero requiere monitoreo por si se prolonga.`,
      impactoAgronomico: isAltiplano
        ? "Los cultivos andinos y pasturas aún resisten con la humedad residual, pero quedan al límite ante cualquier corte adicional de lluvias o helada nocturna."
        : "Condición ligeramente seca sin daño severo inmediato, aunque vulnerable si persiste la ausencia de lluvias.",
      accionesCartera: [
        "Mantener seguimiento preventivo regular en la ventana de 30 días para detectar a tiempo si la zona pasa a estado de Lluvia Escasa.",
        "Recomendar a los productores labores de conservación de humedad (aporque oportuno y cobertura de suelo).",
      ],
      tendenciaVentanas,
      notaVentanaActiva,
    };
  }

  if (code === "ABUNDANTE") {
    return {
      resumenEjecutivo:
        baseAccion ||
        `Superávit favorable de precipitaciones (${obs} mm frente a ${norm} mm; +${anom}%). Condiciones hídricas positivas para el desarrollo de la campaña.`,
      impactoAgronomico: isAltiplano
        ? "Buena recarga de humedad en suelos de secano y vigoroso rebrote de pastos naturales y bofedales para la ganadería altoandina."
        : "Excelente disponibilidad de agua para cultivos y recarga de fuentes hídricas sin llegar a niveles de desborde.",
      accionesCartera: [
        "Operación crediticia normal con perspectiva favorable de rendimiento agrícola y producción pecuaria.",
        "Vigilar zonas bajas o mal drenadas ante posibles encharcamientos si las lluvias continúan intensificándose.",
      ],
      tendenciaVentanas,
      notaVentanaActiva,
    };
  }

  if (code === "EXCESIVA") {
    return {
      resumenEjecutivo:
        baseAccion ||
        `Lluvias extraordinariamente altas (${obs} mm vs ${norm} mm; +${anom}%), ubicadas en el 20% más lluvioso de la historia. Riesgo por exceso hídrico.`,
      impactoAgronomico: isAltiplano
        ? "Riesgo de anegamiento en pampas planas, pudrición radicular (papa), proliferación de hongos (rancha) y posibles eventos asociados de granizada o desborde de ríos."
        : "Alto riesgo de saturación de suelos, deslizamientos en laderas, crecida de quebradas y caída de flores/frutos.",
      accionesCartera: [
        "Verificar con asesores en campo posibles afectaciones por inundación, granizo o accesibilidad vial en las comunidades financiadas.",
        "Activar evaluación de daños físicos en parcelas ribereñas o de fondo de valle para gestionar seguros agrarios o reprogramaciones puntuales.",
      ],
      tendenciaVentanas,
      notaVentanaActiva,
    };
  }

  if (code === "DATOS_INSUFICIENTES") {
    return {
      resumenEjecutivo:
        "No se emite diagnóstico de riesgo porque la serie satelital presenta días pendientes de consolidación.",
      impactoAgronomico:
        "El motor de calidad rechaza sumas incompletas para evitar falsas alarmas de sequía por falta de datos.",
      accionesCartera: [
        "Esperar el siguiente corte consolidado de ERA5 o consultar estaciones locales del SENAMHI para validar la zona.",
      ],
      tendenciaVentanas,
      notaVentanaActiva,
    };
  }

  // NORMAL
  return {
    resumenEjecutivo:
      baseAccion ||
      `Precipitación dentro del rango histórico normal (${obs} mm frente a ${norm} mm; ${anom >= 0 ? "+" : ""}${anom}%). Condiciones estables para la campaña.`,
    impactoAgronomico: isAltiplano
      ? "Humedad adecuada para el calendario regular de cultivos altoandinos y mantenimiento estable de pastizales."
      : "Condiciones meteorológicas típicas de la temporada sin estrés hídrico significativo.",
    accionesCartera: [
      "Operación regular de cartera: continuar con el cronograma estándar de seguimiento y colocación.",
      "Mantener monitoreo rutinario de la ventana de 30 días para anticipar cualquier cambio brusco de tendencia.",
    ],
    tendenciaVentanas,
    notaVentanaActiva,
  };
}


/**
 * ANDES CLIMA — Repositorio Determinístico de Recomendaciones Agroclimáticas (Matriz V5)
 *
 * Reglas de gobernanza:
 * - No modifica ni recalcula el motor determinístico de criticidad.
 * - Separa recomendaciones resumidas (para Popups del Centro de Monitoreo)
 *   de recomendaciones detalladas (para los módulos /heladas, /lluvias y /sequias).
 * - Los ítems pendientes de validación especializada en V5 se presentan como
 *   orientación general prudente de piloto (sin prescribir dosis, medicamentos,
 *   saca de ganado ni decisiones automáticas de crédito).
 */

import type { MonitoringPhenomenon } from "@/lib/monitoring-utils";

export type TerritoryKey = "altiplano" | "sierra_valles" | "selva" | "todos";

export interface LocationTerritoryContext {
  id?: string | null;
  departamento?: string | null;
  zona?: string | null;
  altitud?: number | null;
}

export function resolveTerritoryKey(loc?: LocationTerritoryContext | null): Exclude<TerritoryKey, "todos"> {
  if (!loc) return "sierra_valles";
  const id = (loc.id || "").toLowerCase();
  const depto = (loc.departamento || "").toLowerCase();
  const zona = (loc.zona || "").toLowerCase();
  const alt = loc.altitud ?? null;

  // Selva alta / selva central / ceja de selva
  if (
    zona.includes("selva") ||
    zona.includes("oriente") ||
    ["pichanaki", "pangoa", "satipo", "chanchamayo", "villa_rica", "oxapampa", "aucayacu", "jaen", "sandia"].includes(id) ||
    (alt !== null && alt < 2300)
  ) {
    return "selva";
  }

  // Altiplano (Puno y Cusco altoandino)
  if (depto.includes("puno") || depto.includes("cusco") || (alt !== null && alt >= 3500)) {
    return "altiplano";
  }

  return "sierra_valles";
}

export interface MatrixRecommendationV5 {
  id: string;
  fenomeno: MonitoringPhenomenon;
  nivel: "Muy alto" | "Alto" | "Moderado" | "Bajo / Muy bajo";
  territoriosCompatibles: string;
  sistemaProductivo: string;
  actividad: string;
  objetivo: string;
  verificacionADN: string;
  recomendacionADN: string;
  accionesADN?: string[];
  orientacionProductor: string[]; // máx 3 puntos
  recursosNecesarios: string;
  institucionApoyo: string;
  seguimiento: string;
  advertencias: string;
  fuenteId: string;
  estadoPiloto: "Validado Piloto V5" | "General Piloto";
  estadoValidacion?: string;
  aprobadoProduccion?: boolean;
}

export interface PopupSummaryV5 {
  idPopup: string;
  idMatrizRef: string;
  fenomeno: MonitoringPhenomenon | "Cualquiera";
  nivel: string;
  sistemaProductivo: string;
  mensajeBreve: string;
  consejoADN: string;
  consejosProductor: [string, string, string];
}

export const MATRIX_RECOMMENDATIONS_V5: MatrixRecommendationV5[] = [
  // ================= HELADAS =================
  {
    id: "REC-H-001",
    fenomeno: "Heladas",
    nivel: "Muy alto",
    territoriosCompatibles: "Sierra altoandina; Altiplano",
    sistemaProductivo: "Pecuario altoandino",
    actividad: "Alpacas y ovinos (crías, gestantes y lactantes)",
    objetivo: "Reducir exposición de animales vulnerables a bajas temperaturas y humedad.",
    verificacionADN: "¿Hay crías, hembras preñadas o lactantes expuestas? ¿Existe refugio seco, limpio y ventilado? ¿Hay alimento protegido y agua disponible?",
    recomendacionADN: "Priorizar contacto y visita solo si el acceso es seguro. Verificar disponibilidad de refugio, alimento y agua; derivar signos de enfermedad a profesional veterinario o SENASA.",
    orientacionProductor: [
      "Resguardar prioritariamente crías y hembras gestantes en refugio existente, limpio, seco y ventilado, evitando hacinamiento.",
      "Mantener el forraje almacenado bajo techo y protegido de la humedad.",
      "Ante tos, secreción nasal o decaimiento, solicitar evaluación veterinaria.",
    ],
    recursosNecesarios: "Refugio existente, alimento conservado, agua, registro de animales vulnerables.",
    institucionApoyo: "AGRO RURAL / Agencia Agraria / SENASA",
    seguimiento: "Contacto durante la alerta; registrar observación y derivación.",
    advertencias: "No prescribir medicamentos, antibióticos, antiparasitarios ni vacunas. No hacinar animales.",
    fuenteId: "F09; F10; F11",
    estadoPiloto: "Validado Piloto V5",
  },
  {
    id: "REC-H-002",
    fenomeno: "Heladas",
    nivel: "Alto",
    territoriosCompatibles: "Sierra altoandina; Altiplano",
    sistemaProductivo: "Pecuario altoandino",
    actividad: "Alpacas, ovinos y vacunos",
    objetivo: "Preparar disponibilidad de alimento y condiciones de resguardo ante bajas temperaturas.",
    verificacionADN: "¿Qué reservas de forraje existen? ¿Están secas y protegidas? ¿El refugio está en condiciones adecuadas?",
    recomendacionADN: "Levantar inventario cualitativo de reservas y verificar almacenamiento desde un lugar seguro. Derivar brechas técnicas a Agencia Agraria / AGRO RURAL.",
    orientacionProductor: [
      "Conservar y almacenar heno o ensilado en un espacio seco y protegido de la humedad.",
      "Revisar que el refugio disponible se mantenga limpio, seco y ventilado.",
      "Consultar con especialista pecuario ante dudas sobre raciones de reserva.",
    ],
    recursosNecesarios: "Forraje conservado, espacio de almacenamiento protegido, infraestructura existente.",
    institucionApoyo: "AGRO RURAL / Agencia Agraria",
    seguimiento: "Revisar reservas antes y durante el periodo de bajas temperaturas.",
    advertencias: "No calcular ni prescribir raciones. No prometer entrega de kits o forraje de programas públicos.",
    fuenteId: "F11; F12; F09",
    estadoPiloto: "Validado Piloto V5",
  },
  {
    id: "REC-H-003",
    fenomeno: "Heladas",
    nivel: "Moderado",
    territoriosCompatibles: "Altiplano; valles interandinos",
    sistemaProductivo: "Agrícola altoandino",
    actividad: "Papa, quinua, habas",
    objetivo: "Identificar exposición del cultivo y documentar condiciones para consulta técnica.",
    verificacionADN: "¿Qué cultivo y variedad tiene? ¿En qué etapa fenológica está? ¿Qué parte de la parcela está expuesta?",
    recomendacionADN: "Registrar cultivo, etapa fenológica, ubicación y síntomas observados. Consultar boletín agroclimático local y derivar medidas a especialista agronómico.",
    orientacionProductor: [
      "Consultar con la Agencia Agraria o técnico local qué medidas corresponden al cultivo y su etapa.",
      "No aplicar riego, coberturas ni productos sin recomendación técnica específica.",
      "Registrar síntomas tras madrugadas despejadas para evaluación especializada.",
    ],
    recursosNecesarios: "Perfil del cultivo, boletín agroclimático local, contacto técnico.",
    institucionApoyo: "Agencia Agraria / INIA / SENAMHI",
    seguimiento: "Revisar después del evento y documentar síntomas sin emitir diagnóstico.",
    advertencias: "No indicar riego antihelada, aplicación foliar, fertilizantes ni quema de forma general.",
    fuenteId: "F10; F13",
    estadoPiloto: "Validado Piloto V5",
  },
  {
    id: "REC-H-005",
    fenomeno: "Heladas",
    nivel: "Alto",
    territoriosCompatibles: "Territorios altoandinos priorizados",
    sistemaProductivo: "Agrícola / infraestructura productiva",
    actividad: "Cultivos protegidos, hortalizas y cultivos andinos",
    objetivo: "Orientación general preventiva e identificación de infraestructura existente.",
    verificacionADN: "¿Existe fitotoldo u otra estructura operativa? ¿Qué cultivo alberga y en qué etapa se encuentra?",
    recomendacionADN: "Registrar estado de infraestructura existente y etapa de cultivos; orientar a consultar en Agencia Agraria / AGRO RURAL sobre recomendaciones locales.",
    orientacionProductor: [
      "Solicitar orientación técnica local sobre el uso y mantenimiento de infraestructura de protección existente.",
      "Consultar con la Agencia Agraria antes de aplicar prácticas térmicas en cultivos en campo abierto.",
      "Mantener seguimiento de avisos oficiales de temperatura mínima del SENAMHI.",
    ],
    recursosNecesarios: "Infraestructura existente, contacto institucional.",
    institucionApoyo: "AGRO RURAL / Agencia Agraria",
    seguimiento: "Verificar estado de infraestructura y consulta institucional.",
    advertencias: "No prometer construcción, entrega, subsidio ni elegibilidad de fitotoldos.",
    fuenteId: "F13; F16",
    estadoPiloto: "General Piloto",
  },
  {
    id: "REC-H-004A",
    fenomeno: "Heladas",
    nivel: "Bajo / Muy bajo",
    territoriosCompatibles: "Altiplano (> 3,800 msnm: Asillo, Ayaviri, Azángaro)",
    sistemaProductivo: "Pecuario, forrajero y agrícola altoandino (Altiplano)",
    actividad: "Vacunos, ovinos, alpacas, producción/venta de forraje (avena, cebada, heno), quinua y papa",
    objetivo: "Aprovechar el periodo estable sin heladas para actualizar el perfil pecuario/forrajero y fortalecer la relación comercial y técnica.",
    verificacionADN: "¿El perfil de hato/cultivo está actualizado? ¿Produce, almacena o comercializa forraje? ¿Qué requerimientos de campaña tiene?",
    recomendacionADN: "Actualizar perfil productivo (ganado, forraje para uso o venta y cultivos), consultar condiciones habituales de pastos y acopio, y registrar necesidades de campaña.",
    accionesADN: [
      "Levantar o actualizar el perfil productivo (vacunos, ovinos, alpacas, hectáreas de avena/cebada forrajera, quinua o papa) y confirmar si comercializa forraje.",
      "Consultar en visita de rutina cómo evoluciona la disponibilidad habitual de agua, pasturas y almacenamiento de heno o ensilado.",
      "Registrar necesidades de capital de trabajo o asistencia técnica reportadas por el productor para su campaña normal.",
    ],
    orientacionProductor: [
      "Continuar con las labores habituales de manejo de ganado, corte o henificado de forraje y calendario agrícola de la zona.",
      "Mantener ordenados y secos los espacios de almacenamiento de forraje para conservar su calidad alimentaria y comercial.",
      "Aprovechar la estabilidad actual para planificar mejoras productivas o consultas con la Agencia Agraria local.",
    ],
    recursosNecesarios: "Perfil productivo actualizado.",
    institucionApoyo: "Agencia Agraria / SENASA / SENAMHI",
    seguimiento: "Visita comercial o técnica de rutina; actualizar perfil.",
    advertencias: "Periodo sin señal crítica de heladas en los próximos 7 días; no requiere medidas de emergencia.",
    fuenteId: "F09; F10",
    estadoPiloto: "Validado Piloto V5",
    aprobadoProduccion: true,
    estadoValidacion: "Aprobado Piloto V5",
  },
  {
    id: "REC-H-004B",
    fenomeno: "Heladas",
    nivel: "Bajo / Muy bajo",
    territoriosCompatibles: "Valle de Tarma (3,051 msnm)",
    sistemaProductivo: "Agrícola hortícola, florícola y pecuario de valle templado (Tarma)",
    actividad: "Hortalizas, flores ornamentales, papa de valle, maíz y crianza familiar (cuyes, vacunos)",
    objetivo: "Aprovechar el periodo sin riesgo térmico para actualizar el perfil hortícola/florícola del cliente y acompañar su campaña comercial.",
    verificacionADN: "¿Qué cultivos de rotación corta tiene? ¿Cuándo proyecta cosecha o venta? ¿Tiene crianza familiar de cuyes o ganado?",
    recomendacionADN: "Actualizar perfil de cultivos de valle (hortalizas, flores, papa, maíz) y crianzas, y registrar necesidades de campaña.",
    accionesADN: [
      "Identificar y actualizar los cultivos de rotación corta del cliente (hortalizas, flores, papa o maíz) y sus fechas previstas de cosecha o venta.",
      "Consultar en visita comercial/técnica sobre disponibilidad habitual de agua de riego y condiciones de galpones para crianza familiar.",
      "Registrar requerimientos de financiamiento o asistencia técnica reportados por el productor durante la campaña normal.",
    ],
    orientacionProductor: [
      "Continuar el manejo agronómico y de riego habitual de hortalizas, flores y cultivos de valle según el calendario local.",
      "Mantener el cuidado rutinario de galpones y crianzas familiares con buena ventilación y limpieza.",
      "Coordinar con el ADN o Agencia Agraria si requiere orientación técnica o comercial para su próxima siembra o cosecha.",
    ],
    recursosNecesarios: "Perfil productivo actualizado.",
    institucionApoyo: "Agencia Agraria / SENAMHI",
    seguimiento: "Seguimiento comercial/técnico de rutina.",
    advertencias: "En Tarma no se prevén heladas en los próximos 7 días; no requiere medidas de emergencia.",
    fuenteId: "F09; F10",
    estadoPiloto: "Validado Piloto V5",
    aprobadoProduccion: true,
    estadoValidacion: "Aprobado Piloto V5",
  },
  {
    id: "REC-H-004C",
    fenomeno: "Heladas",
    nivel: "Bajo / Muy bajo",
    territoriosCompatibles: "Valle del Mantaro (3,406 msnm: Jauja)",
    sistemaProductivo: "Agrícola de valle interandino y ganadería lechera (Jauja)",
    actividad: "Papa, maíz amiláceo, habas, alcachofa/hortalizas, quinua y vacunos lecheros",
    objetivo: "Mantener seguimiento comercial y técnico de rutina actualizando el perfil agrícola y lechero en el Valle del Mantaro.",
    verificacionADN: "¿Qué cultivos de campaña y ganado lechero maneja? ¿Cómo está su disponibilidad habitual de riego y pastos cultivados?",
    recomendacionADN: "Actualizar perfil de cultivos del Mantaro y ganadería lechera, y documentar planes de siembra o cosecha.",
    accionesADN: [
      "Actualizar el perfil productivo registrando cultivos principales (papa, maíz, habas, alcachofa o quinua), etapa actual y hato lechero si aplica.",
      "Verificar en conversación de rutina condiciones habituales de riego, pastos cultivados y conservación de forraje para ganado lechero.",
      "Documentar planes de siembra, cosecha o requerimientos de capital de trabajo del productor.",
    ],
    orientacionProductor: [
      "Continuar con el manejo normal de cultivos de valle y alimentación habitual del ganado lechero según el calendario de campaña.",
      "Mantener en buen estado acequias, pastos cultivados y espacios de acopio de cosecha o leche.",
      "Acudir a la Agencia Agraria o al ADN ante cualquier consulta técnica o requerimiento de campaña.",
    ],
    recursosNecesarios: "Perfil productivo actualizado.",
    institucionApoyo: "Agencia Agraria / SENAMHI",
    seguimiento: "Seguimiento de rutina de campaña.",
    advertencias: "No se prevén heladas en los próximos 7 días en Jauja; no requiere medidas de emergencia.",
    fuenteId: "F09; F10",
    estadoPiloto: "Validado Piloto V5",
    aprobadoProduccion: true,
    estadoValidacion: "Aprobado Piloto V5",
  },
  {
    id: "REC-H-004D",
    fenomeno: "Heladas",
    nivel: "Bajo / Muy bajo",
    territoriosCompatibles: "Sierra intermedia (3,260–3,327 msnm: Pampas, Los Morochucos)",
    sistemaProductivo: "Agrícola y pecuario de sierra intermedia (Tayacaja / Cangallo)",
    actividad: "Papa, habas, cebada, maíz, arveja, vacunos lecheros, ovinos y cuyes",
    objetivo: "Fortalecer el vínculo preventivo con el productor actualizando su perfil agropecuario en un periodo estable sin heladas.",
    verificacionADN: "¿Qué parcelas y crianzas tiene activas? ¿Cómo está la disponibilidad habitual de agua, pasturas y corrales/galpones?",
    recomendacionADN: "Actualizar perfil de parcelas y crianzas de sierra intermedia, y registrar necesidades productivas de campaña.",
    accionesADN: [
      "Actualizar el perfil productivo del cliente identificando sus parcelas (papa, habas, cebada, maíz o arveja) y crianzas (vacunos, ovinos o cuyes).",
      "Consultar sobre la disponibilidad habitual de agua, pasturas y condiciones básicas de resguardo de animales menores y ganado.",
      "Registrar cualquier necesidad productiva o de mejora de infraestructura que el productor plantee para su campaña.",
    ],
    orientacionProductor: [
      "Seguir el calendario agrícola y pecuario habitual de la zona sin aplicar medidas de emergencia.",
      "Mantener la limpieza y ventilación rutinaria de corrales, cobertizos y galpones de cuyes.",
      "Consultar al ADN o Agencia Agraria local si planifica ampliar siembras o mejorar su manejo de pastos.",
    ],
    recursosNecesarios: "Perfil productivo actualizado.",
    institucionApoyo: "Agencia Agraria / SENAMHI",
    seguimiento: "Visita rutinaria de seguimiento.",
    advertencias: "Sin señal crítica de heladas en los próximos 7 días; no requiere medidas de emergencia.",
    fuenteId: "F09; F10",
    estadoPiloto: "Validado Piloto V5",
    aprobadoProduccion: true,
    estadoValidacion: "Aprobado Piloto V5",
  },

  // ================= LLUVIAS =================
  {
    id: "REC-L-001",
    fenomeno: "Lluvias",
    nivel: "Muy alto",
    territoriosCompatibles: "Selva alta y selva central",
    sistemaProductivo: "Agrícola",
    actividad: "Café, cacao y otros cultivos confirmados",
    objetivo: "Reducir exposición de personas y cultivos a condiciones peligrosas durante lluvias intensas.",
    verificacionADN: "¿Hay inundación, quebrada activa o talud inestable? ¿La parcela y accesos son transitables? ¿Hay cosecha o insumos expuestos?",
    recomendacionADN: "Priorizar seguridad personal. No ingresar a cauces, quebradas, taludes ni parcelas inundadas. Registrar afectación solo desde lugar seguro.",
    accionesADN: [
      "Priorizar seguridad personal: no ingresar a cauces, quebradas, taludes inestables ni parcelas inundadas.",
      "Verificar desde lugar seguro si los accesos son transitables y si existe cosecha o insumos expuestos.",
      "Registrar afectaciones reportadas por el productor y derivar evaluación técnica cuando el acceso sea seguro.",
    ],
    orientacionProductor: [
      "Evitar zonas inundadas, quebradas y taludes inestables durante lluvias intensas.",
      "Proteger insumos y cosecha en lugares secos únicamente si puede hacerse sin exponerse.",
      "Solicitar evaluación técnica local cuando las condiciones de acceso sean seguras.",
    ],
    recursosNecesarios: "Canales oficiales de emergencia, contacto de Agencia Agraria / COER.",
    institucionApoyo: "INDECI / COER / Agencia Agraria / SENAMHI",
    seguimiento: "Seguimiento post-evento cuando las autoridades indiquen acceso seguro.",
    advertencias: "No limpiar zanjas, cruzar ríos ni intervenir taludes durante condiciones peligrosas. No diagnosticar enfermedades vegetales.",
    fuenteId: "Guía general piloto V5",
    estadoPiloto: "Validado Piloto V5",
    aprobadoProduccion: true,
    estadoValidacion: "Aprobado Piloto V5",
  },
  {
    id: "REC-L-001B",
    fenomeno: "Lluvias",
    nivel: "Muy alto",
    territoriosCompatibles: "Sierra norte, centro y valles interandinos (San Miguel, Jaén, Los Morochucos, Pampas, Jauja, Tarma)",
    sistemaProductivo: "Agrícola y pecuario de sierra / valle",
    actividad: "Papa, maíz, habas, hortalizas, pasturas, vacunos y ovinos",
    objetivo: "Priorizar seguridad personal y reducir exposición de parcelas en ladera, corrales y alimento ante lluvias muy intensas.",
    verificacionADN: "¿Existen quebradas activas, deslizamientos o caminos bloqueados? ¿Los corrales, parcelas o almacenes presentan anegamiento?",
    recomendacionADN: "Priorizar seguridad personal. No cruzar quebradas ni ingresar a laderas inestables; registrar afectaciones solo desde lugar seguro.",
    accionesADN: [
      "Priorizar seguridad personal: evitar desplazamientos por laderas inestables, quebradas activas o vías interrumpidas.",
      "Contactar al productor por vía segura para registrar si hay anegamiento en parcelas, corrales o almacenes de alimento/cosecha.",
      "Orientar a canales oficiales (INDECI/COER/SENAMHI) y derivar evaluación técnica a Agencia Agraria o SENASA cuando el acceso sea seguro.",
    ],
    orientacionProductor: [
      "Evitar cruzar quebradas, ríos crecidos o transitar por taludes y laderas inestables durante lluvias intensas.",
      "Resguardar animales, forraje, insumos y cosecha en espacios secos y techados únicamente si puede hacerse sin exponerse al peligro.",
      "Solicitar evaluación técnica de la Agencia Agraria o SENASA cuando las autoridades confirmen condiciones seguras.",
    ],
    recursosNecesarios: "Canales oficiales de emergencia, contacto de Agencia Agraria / COER.",
    institucionApoyo: "INDECI / COER / Agencia Agraria / SENAMHI",
    seguimiento: "Seguimiento post-evento cuando las autoridades indiquen acceso seguro.",
    advertencias: "No limpiar zanjas, cruzar cauces ni intervenir taludes durante lluvias intensas. No diagnosticar plagas ni recomendar obras sin diseño técnico.",
    fuenteId: "F09; Guía general piloto V5",
    estadoPiloto: "Validado Piloto V5",
    aprobadoProduccion: true,
    estadoValidacion: "Aprobado Piloto V5",
  },
  {
    id: "REC-L-002",
    fenomeno: "Lluvias",
    nivel: "Alto",
    territoriosCompatibles: "Sierra, Altiplano y zonas de sierra centro/norte",
    sistemaProductivo: "Pecuario",
    actividad: "Alpacas, ovinos, vacunos (según perfil)",
    objetivo: "Evitar exposición de animales y alimento a anegamiento y condiciones inseguras.",
    verificacionADN: "¿Corrales o zonas de descanso están anegados? ¿El alimento está húmedo? ¿Existe ruta y destino seguros?",
    recomendacionADN: "Verificar desde lugar seguro. Registrar anegamiento y alimento comprometido; no ordenar traslado sin confirmar ruta y destino seguros.",
    accionesADN: [
      "Verificar desde lugar seguro si corrales o zonas de descanso presentan anegamiento o exceso de humedad.",
      "Consultar sobre el estado del forraje/alimento almacenado y confirmar si existen rutas seguras antes de sugerir traslados.",
      "Registrar incidencias sanitarias reportadas y derivar a SENASA o Agencia Agraria local.",
    ],
    orientacionProductor: [
      "Proteger el alimento y forraje de la humedad en espacios techados.",
      "Mantener animales fuera de zonas inundables solo si existe una ruta y alternativa segura.",
      "Solicitar evaluación veterinaria si observa cojera, heridas o signos de enfermedad.",
    ],
    recursosNecesarios: "Espacio seguro existente, almacenamiento protegido, asistencia pecuaria.",
    institucionApoyo: "Agencia Agraria / SENASA",
    seguimiento: "Seguimiento después del evento cuando el acceso sea seguro.",
    advertencias: "No cruzar quebradas ni cauces crecidos ni mover ganado hacia áreas sin agua o alimento.",
    fuenteId: "F09 (General Piloto V5)",
    estadoPiloto: "Validado Piloto V5",
    aprobadoProduccion: true,
    estadoValidacion: "Aprobado Piloto V5",
  },
  {
    id: "REC-L-002B",
    fenomeno: "Lluvias",
    nivel: "Alto",
    territoriosCompatibles: "Selva alta, selva central y ceja de selva (Jaén, Satipo, Villa Rica, Chanchamayo, Pangoa, Pichanaki, Oxapampa, Aucayacu)",
    sistemaProductivo: "Agrícola de selva alta y valles cálidos",
    actividad: "Café, cacao, arroz, plátano y frutales",
    objetivo: "Prevenir pérdidas por exceso de humedad, anegamiento y enfermedades fúngicas en cultivos de selva sin exponer al productor.",
    verificacionADN: "¿Las parcelas colindan con quebradas o riberas? ¿Los drenajes y secaderos techados están operativos? ¿En qué etapa está el cultivo?",
    recomendacionADN: "Verificar accesos y drenajes desde lugar seguro, confirmar cultivo/etapa y orientar vigilancia fitosanitaria con SENASA/INIA.",
    accionesADN: [
      "Verificar por vía segura si las parcelas colindan con quebradas/riberas y si cuentan con drenajes limpios o secaderos techados.",
      "Confirmar el cultivo principal (café, cacao, arroz o plátano) y su etapa actual (fructificación, cosecha o secado).",
      "Orientar vigilancia fitosanitaria preventiva con SENASA o Agencia Agraria ante mayor humedad (roya, moniliasis o pudrición).",
    ],
    orientacionProductor: [
      "Mantener limpios los drenajes parcelarios, acequias y diques (en arroz) sin ingresar a cauces crecidos ni taludes inestables.",
      "Resguardar granos cosechados (café/cacao) en espacios techados y ventilados; en cacao, retirar mazorcas enfermas para evitar moniliasis.",
      "Vigilar síntomas de hongos (como roya en café) y consultar con SENASA o la Agencia Agraria antes de aplicar controles.",
    ],
    recursosNecesarios: "Drenajes existentes, secadero techado, contacto SENASA / Agencia Agraria.",
    institucionApoyo: "MIDAGRI / INIA / SENASA / Agencia Agraria / INDECI",
    seguimiento: "Seguimiento preventivo durante la semana lluviosa y post-evento.",
    advertencias: "No cruzar quebradas crecidas ni intervenir taludes inestables. No prescribir dosis de fungicidas o agroquímicos sin evaluación de SENASA/INIA.",
    fuenteId: "F09; Lineamientos MIDAGRI / INIA / SENASA / INDECI",
    estadoPiloto: "Validado Piloto V5",
    aprobadoProduccion: true,
    estadoValidacion: "Aprobado Piloto V5",
  },
  {
    id: "REC-L-003",
    fenomeno: "Lluvias",
    nivel: "Moderado",
    territoriosCompatibles: "Selva alta/central; valles interandinos",
    sistemaProductivo: "Agrícola",
    actividad: "Cultivos permanentes y anuales confirmados",
    objetivo: "Identificar problemas de drenaje y exposición de forma preventiva y segura.",
    verificacionADN: "¿Se acumula agua en la parcela? ¿Hay erosión visible? ¿Existen drenajes previamente construidos accesibles de forma segura?",
    recomendacionADN: "Registrar puntos de acumulación de agua, erosión y estado de drenajes desde zonas seguras; derivar intervenciones técnicas a especialista.",
    accionesADN: [
      "Consultar y registrar puntos de acumulación de agua, erosión visible y estado de drenajes existentes desde zonas seguras.",
      "Actualizar el perfil del cultivo (café, cacao, papa, maíz u otros) y etapa de campaña.",
      "Derivar recomendaciones de drenaje o manejo agronómico a especialista de la Agencia Agraria o INIA.",
    ],
    orientacionProductor: [
      "Consultar con técnico agrario sobre mantenimiento preventivo de drenajes existentes según pendiente.",
      "Mantener limpios los accesos y resguardados los insumos agrícolas en lugares secos.",
      "Observar y reportar acumulaciones de agua o erosión sin intervenir taludes inestables.",
    ],
    recursosNecesarios: "Observación de parcela, asistencia técnica local.",
    institucionApoyo: "Agencia Agraria / INIA",
    seguimiento: "Revisar antes y después del episodio lluvioso cuando sea seguro.",
    advertencias: "No recomendar construcción de zanjas, obras o desvío de agua sin diseño técnico.",
    fuenteId: "Guía general piloto V5",
    estadoPiloto: "Validado Piloto V5",
    aprobadoProduccion: true,
    estadoValidacion: "Aprobado Piloto V5",
  },
  {
    id: "REC-L-004",
    fenomeno: "Lluvias",
    nivel: "Bajo / Muy bajo",
    territoriosCompatibles: "Todos los territorios con actividad confirmada",
    sistemaProductivo: "General",
    actividad: "Actividad productiva confirmada",
    objetivo: "Aprovechar condiciones estables de lluvia para actualizar el perfil productivo y acompañar la campaña.",
    verificacionADN: "¿El perfil productivo está actualizado? ¿Almacena cosecha, alimento e insumos bajo techo? ¿Tiene requerimientos de campaña?",
    recomendacionADN: "Actualizar perfil productivo, verificar condiciones habituales de almacenamiento y accesos, y registrar necesidades de campaña.",
    accionesADN: [
      "Actualizar el perfil productivo del cliente identificando cultivos principales, crianzas y fechas previstas de cosecha o venta.",
      "Verificar de forma preventiva el almacenamiento habitual de insumos, cosecha y forraje bajo techo.",
      "Registrar necesidades comerciales o de asistencia técnica reportadas por el productor y mantener seguimiento de avisos SENAMHI.",
    ],
    orientacionProductor: [
      "Continuar el manejo habitual de la campaña y revisar preventivamente el almacenamiento de insumos y cosecha bajo techo.",
      "Mantener atención periódica a los avisos meteorológicos oficiales del SENAMHI.",
      "Coordinar con el ADN o Agencia Agraria si requiere orientación técnica o comercial para su campaña.",
    ],
    recursosNecesarios: "Perfil productivo, información SENAMHI.",
    institucionApoyo: "SENAMHI / Agencia Agraria",
    seguimiento: "Monitoreo rutinario.",
    advertencias: "No interpretar nivel bajo como ausencia total de peligro ante lluvias locales puntuales.",
    fuenteId: "F09",
    estadoPiloto: "Validado Piloto V5",
    aprobadoProduccion: true,
    estadoValidacion: "Aprobado Piloto V5",
  },

  // ================= SEQUÍAS =================
  {
    id: "REC-S-001",
    fenomeno: "Sequías",
    nivel: "Muy alto",
    territoriosCompatibles: "Altiplano y Sierra altoandina",
    sistemaProductivo: "Pecuario altoandino",
    actividad: "Alpacas, ovinos y vacunos",
    objetivo: "Identificar brechas de agua y alimento y reducir deterioro de medios de vida.",
    verificacionADN: "¿Qué fuentes de agua siguen disponibles? ¿Cómo está la disponibilidad de pastos/forraje? ¿Qué reservas existen?",
    recomendacionADN: "Registrar disponibilidad de agua, pastos y reservas. Derivar manejo de pastoreo o carga animal a especialista; no recomendar venta de animales.",
    accionesADN: [
      "Registrar disponibilidad actual de fuentes de agua, pastos naturales y reservas de forraje conservado.",
      "Identificar clientes con mayor exposición hídrica y evaluar seguimiento comercial preventivo de cartera.",
      "Derivar decisiones de carga animal o rotación de pastoreo a especialista de AGRO RURAL o Agencia Agraria; no recomendar saca de ganado.",
    ],
    orientacionProductor: [
      "Consultar con técnico pecuario sobre alternativas locales de agua, alimentación y manejo del pastoreo.",
      "Proteger fuentes de agua y bofedales de degradación o sobreuso.",
      "No tomar decisiones de venta de animales únicamente por la alerta territorial; evaluar con asesoría técnica.",
    ],
    recursosNecesarios: "Registro de fuentes de agua y forraje, contacto Agencia Agraria / AGRO RURAL.",
    institucionApoyo: "AGRO RURAL / Agencia Agraria / ANA",
    seguimiento: "Seguimiento frecuente según evolución del déficit y acceso.",
    advertencias: "No indicar saca/venta de animales, reducción de hato ni obras hídricas como instrucción directa.",
    fuenteId: "F14; F12",
    estadoPiloto: "Validado Piloto V5",
  },
  {
    id: "REC-S-002",
    fenomeno: "Sequías",
    nivel: "Alto",
    territoriosCompatibles: "Altiplano / Puno (y zonas ganaderas con validación)",
    sistemaProductivo: "Pecuario altoandino",
    actividad: "Ganadería sobre pastos naturales",
    objetivo: "Mejorar observación y manejo preventivo de pastizales ante menor disponibilidad de forraje.",
    verificacionADN: "¿Se observa sobrepastoreo? ¿Qué áreas de descanso existen? ¿Hay reservas de heno?",
    recomendacionADN: "Registrar disponibilidad de pastos, áreas de descanso y reservas; derivar decisiones de rotación o carga animal a técnico local.",
    accionesADN: [
      "Consultar disponibilidad de pastos naturales, áreas de descanso y reservas de heno o avena forrajera.",
      "Actualizar el perfil productivo del cliente y registrar posibles necesidades de capital de trabajo para forraje.",
      "Derivar recomendaciones de rotación o manejo de bofedales a técnico pecuario de la Agencia Agraria.",
    ],
    orientacionProductor: [
      "Consultar con asistencia técnica sobre rotación de áreas de pastoreo y evitar sobrepastoreo.",
      "Reservar áreas de pastos y forraje conservado para los periodos más críticos.",
      "Proteger bofedales y fuentes de agua locales.",
    ],
    recursosNecesarios: "Identificación de áreas de pastoreo, registro de reservas.",
    institucionApoyo: "Agencia Agraria / SENAMHI / AGRO RURAL",
    seguimiento: "Revisar disponibilidad de pastos y reservas de forma periódica.",
    advertencias: "No fijar carga animal ni calendarios de rotación sin evaluación local.",
    fuenteId: "F14; F15; F19",
    estadoPiloto: "Validado Piloto V5",
  },
  {
    id: "REC-S-003",
    fenomeno: "Sequías",
    nivel: "Moderado",
    territoriosCompatibles: "Altiplano / Puno; Sierra altoandina",
    sistemaProductivo: "Pecuario / Agrícola",
    actividad: "Pastos naturales y cultivos de secano",
    objetivo: "Promover conservación de agua y suelo mediante prácticas contextualizadas.",
    verificacionADN: "¿Hay infraestructura de almacenamiento de agua operativa? ¿Cuál es el cultivo o sistema de pastoreo?",
    recomendacionADN: "Registrar infraestructura existente y su condición; derivar propuestas de construcción o uso a autoridad o técnico competente.",
    accionesADN: [
      "Registrar existencia y estado de reservorios, acequias o qochas operativas en la unidad productiva.",
      "Confirmar cultivo de secano o sistema de pastoreo y orientar consulta de boletines agroclimáticos locales.",
      "Derivar propuestas de infraestructura o conservación de humedad de suelo a ANA, INIA o Agencia Agraria.",
    ],
    orientacionProductor: [
      "Consultar con la Agencia Agraria o autoridad local sobre prácticas apropiadas para conservar agua y humedad del suelo.",
      "Evitar la quema de rastrojos o residuos vegetales sin evaluación técnica, para no dejar el suelo desprotegido.",
      "Consultar el pronóstico agroclimático local antes de definir fechas de siembra.",
    ],
    recursosNecesarios: "Infraestructura existente, asistencia técnica local.",
    institucionApoyo: "ANA / Agencia Agraria / SENAMHI / AGRO RURAL",
    seguimiento: "Monitoreo mensual o según evolución del déficit.",
    advertencias: "No construir qochas, reservorios o zanjas ni modificar cauces sin evaluación y permisos.",
    fuenteId: "F14; F11",
    estadoPiloto: "Validado Piloto V5",
  },
  {
    id: "REC-S-004A",
    fenomeno: "Sequías",
    nivel: "Bajo / Muy bajo",
    territoriosCompatibles: "Cuenca lechera y forrajera del Altiplano (Ayaviri, Azángaro, Asillo)",
    sistemaProductivo: "Pecuario vacuno/ovino y forrajero (Ayaviri, Azángaro, Asillo)",
    actividad: "Ganado vacuno lechero/carne, ovinos, producción y venta de forraje (avena, cebada, heno)",
    objetivo: "Mantener seguimiento comercial y técnico de rutina actualizando el perfil ganadero y forrajero sin activar medidas de emergencia.",
    verificacionADN: "¿El perfil de hato vacuno/ovino está actualizado? ¿Produce o vende forraje? ¿Cómo está su reserva habitual de agua y heno?",
    recomendacionADN: "Actualizar perfil productivo (ganado vacuno, ovino y forraje para uso o venta), verificar disponibilidad habitual de agua/reservas y acompañar planes de campaña.",
    accionesADN: [
      "Actualizar perfil productivo identificando número de cabezas (vacunos lecheros/carne y ovinos) y hectáreas de avena, cebada o heno.",
      "Confirmar disponibilidad habitual de agua de bebida, pasturas y almacenamiento de forraje para hato o comercialización.",
      "Registrar necesidades de capital de trabajo o asistencia técnica y revisar la tendencia de balance hídrico a 7 días.",
    ],
    orientacionProductor: [
      "Continuar el manejo habitual del ganado vacuno y ovino, pasturas y conservación de forraje según calendario local.",
      "Mantener ordenados los espacios de almacenamiento de heno o ensilado y vigilar fuentes habituales de agua.",
      "Consultar periódicamente los boletines agroclimáticos del SENAMHI o acercarse a la Agencia Agraria ante dudas de campaña.",
    ],
    recursosNecesarios: "Perfil productivo, boletines SENAMHI.",
    institucionApoyo: "SENAMHI / Agencia Agraria / AGRO RURAL",
    seguimiento: "Monitoreo rutinario ante nuevos avisos.",
    advertencias: "No recomendar obras, cambios de cultivo ni decisiones de carga animal por defecto.",
    fuenteId: "F14; FAO-56 / SENAMHI",
    estadoPiloto: "Validado Piloto V5",
    aprobadoProduccion: true,
    estadoValidacion: "Aprobado Piloto V5",
  },
  {
    id: "REC-S-004B",
    fenomeno: "Sequías",
    nivel: "Bajo / Muy bajo",
    territoriosCompatibles: "Altiplano alpaquero, circunlacustre y valles altos (Puno y Cusco)",
    sistemaProductivo: "Pecuario altoandino y agrícola de secano (Puno y Cusco)",
    actividad: "Alpacas, ovinos, vacunos, papa nativa, quinua, cebada y pastos naturales",
    objetivo: "Monitorear condiciones hídricas y mantener actualizado el perfil productivo sin activar medidas de emergencia.",
    verificacionADN: "¿Se mantiene disponibilidad de agua, bofedales y forraje? ¿Qué cultivos de secano y crianzas maneja el cliente?",
    recomendacionADN: "Actualizar perfil productivo (alpacas, ovinos, vacunos y cultivos de secano), consultar disponibilidad de agua/forraje y revisar balance hídrico 7d.",
    accionesADN: [
      "Actualizar perfil productivo (alpacas, ovinos, vacunos o parcelas de papa, quinua y cebada) y planes de campaña.",
      "Confirmar disponibilidad habitual de agua, bofedales y reservas de forraje en visita comercial o técnica de rutina.",
      "Registrar observaciones reportadas por el productor y mantener seguimiento de boletines agroclimáticos del SENAMHI.",
    ],
    orientacionProductor: [
      "Continuar el manejo habitual de cultivos de secano, bofedales y pastizales.",
      "Consultar periódicamente los boletines agroclimáticos oficiales del SENAMHI.",
      "Comunicar oportunamente cualquier cambio observado en disponibilidad de agua a la Agencia Agraria.",
    ],
    recursosNecesarios: "Perfil productivo, boletines SENAMHI.",
    institucionApoyo: "SENAMHI / Agencia Agraria",
    seguimiento: "Monitoreo rutinario ante nuevos avisos.",
    advertencias: "No recomendar obras, cambios de cultivo ni decisiones de carga animal por defecto.",
    fuenteId: "F14; FAO-56 / SENAMHI",
    estadoPiloto: "Validado Piloto V5",
    aprobadoProduccion: true,
    estadoValidacion: "Aprobado Piloto V5",
  },
];

export const POPUP_SUMMARIES_V5: PopupSummaryV5[] = [
  {
    idPopup: "H-MA-PEC",
    idMatrizRef: "REC-H-001",
    fenomeno: "Heladas",
    nivel: "Muy alto",
    sistemaProductivo: "Pecuario altoandino",
    mensajeBreve: "Alerta de heladas: priorice la revisión de animales vulnerables y condiciones de resguardo.",
    consejoADN: "Verifique refugio, alimento y agua desde lugar seguro; registre signos observados y derive problemas sanitarios.",
    consejosProductor: [
      "Resguardar prioritariamente crías y gestantes en refugio limpio, seco y ventilado.",
      "Mantener el forraje protegido de la humedad y asegurar disponibilidad de agua.",
      "Solicitar evaluación veterinaria ante tos, secreción nasal o decaimiento.",
    ],
  },
  {
    idPopup: "H-A-PEC",
    idMatrizRef: "REC-H-002",
    fenomeno: "Heladas",
    nivel: "Alto",
    sistemaProductivo: "Pecuario altoandino",
    mensajeBreve: "Se prevén bajas temperaturas: revise reservas de forraje y condiciones de resguardo.",
    consejoADN: "Levante disponibilidad de forraje y condiciones de almacenamiento; derive necesidades técnicas.",
    consejosProductor: [
      "Conservar el forraje bajo techo en un espacio seco y protegido de humedad.",
      "Revisar que el cobertizo o refugio se encuentre limpio, seco y ventilado.",
      "Consultar con especialista pecuario ante dudas sobre reservas de alimento.",
    ],
  },
  {
    idPopup: "H-M-AGR",
    idMatrizRef: "REC-H-003",
    fenomeno: "Heladas",
    nivel: "Moderado",
    sistemaProductivo: "Agrícola altoandino",
    mensajeBreve: "Posible exposición de cultivos: confirme cultivo, etapa fenológica y asistencia técnica.",
    consejoADN: "Registre cultivo y etapa; consulte boletín local y derive la medida a técnico agrario.",
    consejosProductor: [
      "Consultar con un técnico qué medidas corresponden a su cultivo y etapa fenológica.",
      "No aplicar riego contra heladas ni productos sin orientación técnica local.",
      "Registrar cualquier síntoma observado en parcela tras madrugadas despejadas.",
    ],
  },
  {
    idPopup: "H-LOW-ALTIPLANO",
    idMatrizRef: "REC-H-004A",
    fenomeno: "Heladas",
    nivel: "Bajo / Muy bajo",
    sistemaProductivo: "Pecuario, forrajero y agrícola altoandino (Altiplano)",
    mensajeBreve: "Sin señal crítica de heladas en 7 días: aproveche la estabilidad para actualizar perfil pecuario y de forraje.",
    consejoADN: "Actualice perfil de hato y producción/venta de forraje; consulte disponibilidad habitual de agua, pastos y requerimientos de campaña.",
    consejosProductor: [
      "Continuar con las labores habituales de ganado, corte o henificado de forraje y calendario agrícola local.",
      "Mantener ordenados y secos los espacios de almacenamiento de forraje para conservar su calidad alimentaria y comercial.",
      "Aprovechar la estabilidad actual para planificar mejoras productivas o consultas con la Agencia Agraria local.",
    ],
  },
  {
    idPopup: "H-LOW-TARMA",
    idMatrizRef: "REC-H-004B",
    fenomeno: "Heladas",
    nivel: "Bajo / Muy bajo",
    sistemaProductivo: "Agrícola hortícola, florícola y pecuario de valle (Tarma)",
    mensajeBreve: "En Tarma no se prevén heladas en 7 días: enfoque la visita en cultivos de rotación corta y campaña comercial.",
    consejoADN: "Actualice cultivos de valle (hortalizas, flores, papa, maíz), fechas de cosecha/venta y requerimientos de campaña.",
    consejosProductor: [
      "Continuar el manejo agronómico y de riego habitual de hortalizas, flores y cultivos de valle según el calendario local.",
      "Mantener el cuidado rutinario de galpones y crianzas familiares con buena ventilación y limpieza.",
      "Coordinar con el ADN o Agencia Agraria si requiere orientación técnica o comercial para su próxima siembra o cosecha.",
    ],
  },
  {
    idPopup: "H-LOW-JAUJA",
    idMatrizRef: "REC-H-004C",
    fenomeno: "Heladas",
    nivel: "Bajo / Muy bajo",
    sistemaProductivo: "Agrícola de valle interandino y ganadería lechera (Jauja)",
    mensajeBreve: "Sin heladas previstas en Jauja en 7 días: mantenga seguimiento comercial y técnico de campaña agrícola y lechera.",
    consejoADN: "Actualice perfil de cultivos del Mantaro y hato lechero; documente planes de siembra, cosecha o capital de trabajo.",
    consejosProductor: [
      "Continuar con el manejo normal de cultivos de valle y alimentación habitual del ganado lechero según el calendario de campaña.",
      "Mantener en buen estado acequias, pastos cultivados y espacios de acopio de cosecha o leche.",
      "Acudir a la Agencia Agraria o al ADN ante cualquier consulta técnica o requerimiento de campaña.",
    ],
  },
  {
    idPopup: "H-LOW-SIERRA",
    idMatrizRef: "REC-H-004D",
    fenomeno: "Heladas",
    nivel: "Bajo / Muy bajo",
    sistemaProductivo: "Agrícola y pecuario de sierra intermedia (Pampas / Los Morochucos)",
    mensajeBreve: "Sin señal crítica de heladas en 7 días: fortalezca el vínculo preventivo y actualice el perfil agropecuario.",
    consejoADN: "Actualice parcelas (papa, habas, cebada, maíz) y crianzas (vacunos, ovinos, cuyes), y registre necesidades de campaña.",
    consejosProductor: [
      "Seguir el calendario agrícola y pecuario habitual de la zona sin aplicar medidas de emergencia.",
      "Mantener la limpieza y ventilación rutinaria de corrales, cobertizos y galpones de cuyes.",
      "Consultar al ADN o Agencia Agraria local si planifica ampliar siembras o mejorar su manejo de pastos.",
    ],
  },
  {
    idPopup: "L-MA-AGR",
    idMatrizRef: "REC-L-001",
    fenomeno: "Lluvias",
    nivel: "Muy alto",
    sistemaProductivo: "Agrícola",
    mensajeBreve: "Lluvias intensas: la seguridad de las personas es prioritaria.",
    consejoADN: "No ingrese a cauces, quebradas, taludes ni parcelas inundadas. Registre desde lugar seguro.",
    consejosProductor: [
      "Evitar zonas inundadas, quebradas activas y taludes inestables durante el evento.",
      "Proteger insumos y cosecha en lugar seco únicamente si no implica exposición al peligro.",
      "Solicitar evaluación técnica local cuando las autoridades indiquen acceso seguro.",
    ],
  },
  {
    idPopup: "L-MA-SIERRA",
    idMatrizRef: "REC-L-001B",
    fenomeno: "Lluvias",
    nivel: "Muy alto",
    sistemaProductivo: "Agrícola y pecuario de sierra / valle",
    mensajeBreve: "Lluvias muy intensas en sierra/valle: priorice seguridad personal y evite laderas o quebradas.",
    consejoADN: "No cruce quebradas ni ingrese a laderas inestables; registre afectaciones por vía segura y derive a COER/Agencia Agraria.",
    consejosProductor: [
      "Evitar cruzar quebradas, ríos crecidos o transitar por taludes y laderas inestables durante lluvias intensas.",
      "Resguardar animales, forraje, insumos y cosecha en espacios secos y techados únicamente sin exponerse al peligro.",
      "Solicitar evaluación técnica de la Agencia Agraria o SENASA cuando las autoridades confirmen acceso seguro.",
    ],
  },
  {
    idPopup: "L-A-PEC",
    idMatrizRef: "REC-L-002",
    fenomeno: "Lluvias",
    nivel: "Alto",
    sistemaProductivo: "Pecuario",
    mensajeBreve: "Lluvias fuertes: vigile anegamiento en corrales y resguardo del alimento.",
    consejoADN: "Verifique desde lugar seguro si hay anegamiento; no ordene traslado sin ruta ni destino seguros.",
    consejosProductor: [
      "Proteger el alimento y forraje de la humedad bajo techo.",
      "Mantener animales fuera de zonas inundables solo si existe ruta y alternativa segura.",
      "Solicitar evaluación veterinaria ante cojeras, heridas o signos de enfermedad.",
    ],
  },
  {
    idPopup: "L-A-SELVA",
    idMatrizRef: "REC-L-002B",
    fenomeno: "Lluvias",
    nivel: "Alto",
    sistemaProductivo: "Agrícola de selva alta y valles cálidos",
    mensajeBreve: "Lluvias altas en selva/ceja de selva: vigile drenajes, secado de cosecha y sanidad (roya/moniliasis).",
    consejoADN: "Confirme cultivo y etapa desde vía segura; verifique drenajes/secaderos y derive sanidad a SENASA/INIA.",
    consejosProductor: [
      "Mantener limpios los drenajes parcelarios y acequias sin ingresar a cauces crecidos ni taludes inestables.",
      "Resguardar granos cosechados (café/cacao) bajo techo y retirar frutos enfermos en cacao.",
      "Consultar con SENASA o la Agencia Agraria ante síntomas de roya, moniliasis u otros hongos.",
    ],
  },
  {
    idPopup: "L-M-AGR",
    idMatrizRef: "REC-L-003",
    fenomeno: "Lluvias",
    nivel: "Moderado",
    sistemaProductivo: "Agrícola",
    mensajeBreve: "Precipitaciones moderadas: vigile drenajes existentes y accesos de forma segura.",
    consejoADN: "Registre puntos de acumulación de agua desde lugar seguro; derive diseño de drenaje a técnico.",
    consejosProductor: [
      "Consultar con técnico agrario sobre mantenimiento preventivo de drenajes existentes.",
      "Mantener insumos y cosecha resguardados en espacios secos.",
      "Reportar erosión o acumulación de agua sin intervenir taludes inestables.",
    ],
  },
  {
    idPopup: "S-MA-PEC",
    idMatrizRef: "REC-S-001",
    fenomeno: "Sequías",
    nivel: "Muy alto",
    sistemaProductivo: "Pecuario altoandino",
    mensajeBreve: "Déficit hídrico severo: revise fuentes de agua, pastos y reservas disponibles.",
    consejoADN: "Registre fuentes de agua, disponibilidad de forraje y condición observada; derive manejo a especialista.",
    consejosProductor: [
      "Consultar con técnico pecuario sobre alternativas de agua, forraje y manejo del pastoreo.",
      "Proteger fuentes de agua y bofedales frente a degradación.",
      "No tomar decisiones de venta de animales solo por la alerta; evaluar con asesoría técnica.",
    ],
  },
  {
    idPopup: "S-A-PEC",
    idMatrizRef: "REC-S-002",
    fenomeno: "Sequías",
    nivel: "Alto",
    sistemaProductivo: "Pecuario altoandino",
    mensajeBreve: "Déficit hídrico alto: priorice manejo preventivo de pastizales y reservas de forraje.",
    consejoADN: "Registre disponibilidad de pastos y reservas; derive rotación de pastoreo a técnico local.",
    consejosProductor: [
      "Consultar con asistencia técnica sobre rotación de áreas de pastoreo y evitar sobrepastoreo.",
      "Reservar áreas de pastos y forraje seco para los periodos más críticos.",
      "Proteger fuentes de agua y bofedales de la zona.",
    ],
  },
  {
    idPopup: "S-M-MIX",
    idMatrizRef: "REC-S-003",
    fenomeno: "Sequías",
    nivel: "Moderado",
    sistemaProductivo: "Pecuario / Agrícola",
    mensajeBreve: "Déficit moderado: oriente prácticas de conservación de agua y consulta técnica.",
    consejoADN: "Registre fuentes de agua e infraestructura existente; derive decisiones de siembra a Agencia Agraria.",
    consejosProductor: [
      "Consultar con la Agencia Agraria prácticas seguras para conservar agua y humedad del suelo.",
      "Evitar la quema de rastrojos sin evaluación técnica para proteger el suelo.",
      "Revisar el pronóstico agroclimático local antes de definir fechas de siembra.",
    ],
  },
  {
    idPopup: "X-LOW-GEN",
    idMatrizRef: "FALLBACK",
    fenomeno: "Cualquiera",
    nivel: "Bajo / Muy bajo",
    sistemaProductivo: "General",
    mensajeBreve: "No se identifica una señal crítica para el fenómeno y periodo consultados.",
    consejoADN: "Mantenga actualizado el perfil productivo y consulte avisos oficiales.",
    consejosProductor: [
      "Continuar el manejo habitual de la unidad productiva según calendario local.",
      "Consultar periódicamente los avisos meteorológicos oficiales del SENAMHI.",
      "Solicitar orientación técnica local si observa cambios puntuales en parcela o ganado.",
    ],
  },
];

const TERRITORY_COMPATIBILITY_MAP: Record<string, TerritoryKey[]> = {
  "REC-H-001": ["altiplano", "sierra_valles"],
  "REC-H-002": ["altiplano", "sierra_valles"],
  "REC-H-003": ["altiplano", "sierra_valles"],
  "REC-H-005": ["altiplano", "sierra_valles"],
  "REC-H-004A": ["altiplano"],
  "REC-H-004B": ["sierra_valles"],
  "REC-H-004C": ["sierra_valles"],
  "REC-H-004D": ["sierra_valles"],
  "REC-H-004": ["todos"],
  "REC-L-001": ["selva"],
  "REC-L-001B": ["altiplano", "sierra_valles"],
  "REC-L-002": ["altiplano", "sierra_valles"],
  "REC-L-002B": ["selva"],
  "REC-L-003": ["todos"],
  "REC-L-004": ["todos"],
  "REC-S-001": ["altiplano", "sierra_valles"],
  "REC-S-002": ["altiplano", "sierra_valles"],
  "REC-S-003": ["altiplano", "sierra_valles"],
  "REC-S-004A": ["altiplano"],
  "REC-S-004B": ["todos"],
  "REC-S-004": ["todos"],
  "FALLBACK": ["todos"],
};

const OFFICE_SPECIFIC_MAP: Record<string, string[]> = {
  "REC-H-004A": ["asillo", "ayaviri", "azangaro"],
  "REC-H-004B": ["tarma"],
  "REC-H-004C": ["jauja"],
  "REC-H-004D": ["pampas", "los_morochucos"],
  "REC-S-004A": ["asillo", "ayaviri", "azangaro"],
  "REC-S-004B": [
    "macusani",
    "coasa",
    "putina",
    "taraco",
    "huancane",
    "moho",
    "sandia",
    "santo_tomas",
    "livitaca",
    "espinar",
    "sicuani",
    "ocongate",
  ],
};

function isTerritoryCompatible(
  matrizId: string,
  territory: Exclude<TerritoryKey, "todos">,
  locationId?: string | null
): boolean {
  const officeList = OFFICE_SPECIFIC_MAP[matrizId];
  if (officeList && locationId) {
    return officeList.includes(locationId.toLowerCase());
  }
  const allowed = TERRITORY_COMPATIBILITY_MAP[matrizId] || ["todos"];
  return allowed.includes("todos") || allowed.includes(territory);
}

function normalizeNivel(nivel: string): "Muy alto" | "Alto" | "Moderado" | "Bajo / Muy bajo" {
  if (nivel === "Muy alto") return "Muy alto";
  if (nivel === "Alto") return "Alto";
  if (nivel === "Moderado" || nivel === "Medio") return "Moderado";
  return "Bajo / Muy bajo";
}

/**
 * Obtiene el resumen compacto V5 para el Pop-up / Drawer del Centro de Monitoreo,
 * filtrando por Fenómeno + Nivel + Ubicación (territorio compatible).
 */
export function getPopupRecommendationV5(
  phenomenon: MonitoringPhenomenon,
  nivel: string,
  location?: LocationTerritoryContext | null
): PopupSummaryV5 {
  const normNivel = normalizeNivel(nivel);
  const territory = resolveTerritoryKey(location);

  if (normNivel === "Bajo / Muy bajo") {
    const exactLow = POPUP_SUMMARIES_V5.find(
      (p) =>
        p.fenomeno === phenomenon &&
        p.nivel === normNivel &&
        isTerritoryCompatible(p.idMatrizRef, territory, location?.id)
    );
    return exactLow || POPUP_SUMMARIES_V5[POPUP_SUMMARIES_V5.length - 1]!;
  }

  // 1. Coincidencia exacta: Fenómeno + Nivel + Territorio
  const exactTerritorial = POPUP_SUMMARIES_V5.find(
    (p) =>
      p.fenomeno === phenomenon &&
      p.nivel === normNivel &&
      isTerritoryCompatible(p.idMatrizRef, territory, location?.id)
  );
  if (exactTerritorial) return exactTerritorial;

  // 2. Fallback seguro por Fenómeno + Territorio (sin mezclar reglas de otro territorio)
  const byPhenomTerritory = POPUP_SUMMARIES_V5.find(
    (p) => p.fenomeno === phenomenon && isTerritoryCompatible(p.idMatrizRef, territory, location?.id)
  );
  if (byPhenomTerritory) return byPhenomTerritory;

  // 3. Fallback neutral general de piloto si no hay regla territorial compatible
  return POPUP_SUMMARIES_V5[POPUP_SUMMARIES_V5.length - 1]!;
}

/**
 * Obtiene las recomendaciones detalladas V5 para los módulos completos
 * (/heladas, /lluvias, /sequias), filtrando por Fenómeno + Nivel + Ubicación + Actividad productiva.
 */
export function getDetailedRecommendationsV5(
  phenomenon: MonitoringPhenomenon,
  nivel?: string | null,
  location?: LocationTerritoryContext | null,
  actividadProductiva?: string | null
): MatrixRecommendationV5[] {
  const territory = resolveTerritoryKey(location);
  const byPhenom = MATRIX_RECOMMENDATIONS_V5.filter((r) => r.fenomeno === phenomenon).map((r) => {
    const isApproved = r.aprobadoProduccion ?? r.estadoPiloto === "Validado Piloto V5";
    return {
      ...r,
      aprobadoProduccion: isApproved,
      estadoValidacion:
        r.estadoValidacion ||
        (isApproved
          ? "Aprobado Piloto V5"
          : "Borrador técnico; pendiente de aprobación por Caja"),
    };
  });

  let pool = location
    ? byPhenom.filter((r) => isTerritoryCompatible(r.id, territory, location.id))
    : byPhenom;

  if (pool.length === 0) pool = byPhenom;

  if (actividadProductiva && actividadProductiva !== "Todas") {
    const actNorm = actividadProductiva.toLowerCase();
    const byAct = pool.filter(
      (r) =>
        r.sistemaProductivo.toLowerCase().includes(actNorm) ||
        r.actividad.toLowerCase().includes(actNorm)
    );
    if (byAct.length > 0) {
      pool = byAct;
    } else {
      return [];
    }
  }

  if (!nivel || nivel === "Sin datos" || nivel === "No calibrado" || nivel === "Sin monitoreo") {
    return pool;
  }

  const normNivel = normalizeNivel(nivel);
  const exact = pool.filter((r) => r.nivel === normNivel);
  return exact.length > 0 ? exact : [];
}


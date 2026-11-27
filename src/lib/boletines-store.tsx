import { createContext, useCallback, useContext, useMemo, useState, useEffect, type ReactNode } from "react";
import { ALERTAS, LOCALIDADES, MATRIZ, USUARIO, type Alerta, type Macroregion, type RiskLevel } from "./climate-data";
import type { ContenidoBoletinV2 } from "./boletin-contract-v2";

export type { ContenidoBoletinV2 } from "./boletin-contract-v2";

export type EstadoBoletin =
  | "BORRADOR"
  | "EN_REVISION"
  | "OBSERVADO"
  | "APROBADO"
  | "PUBLICADO"
  | "Borrador"
  | "Pendiente de aprobación"
  | "Aprobado"
  | "Enviado";

export type EscenarioTerritorial = {
  altoandino: {
    resumen: string;
    fenomenos: string;
    impactosAgro: string;
    fuentes: string[];
  };
  costa: {
    resumen: string;
    fenomenos: string;
    impactosAgro: string;
    fuentes: string[];
  };
  selva: {
    resumen: string;
    fenomenos: string;
    impactosAgro: string;
    fuentes: string[];
  };
};

export type RecomendacionOficina = {
  oficina: string;
  territorio: string;
  situacion: string;
  acciones: string[];
};

export type ImpactoFenomeno = {
  fenomeno: string;
  agricultura: string;
  ganaderia?: string;
  comercioLogistica?: string;
};

export type OportunidadAcompanamiento = {
  titulo: string;
  descripcion: string;
  territorio: string;
  prudencia: string;
};

export type PeriodoEditorial = {
  desde: string; // YYYY-MM-DD
  hasta: string; // YYYY-MM-DD
  etiqueta: string; // ej. "Segunda quincena de octubre 2026"
  tipo: "Quincenal" | "Semanal" | "Mensual" | "Extraordinario";
};

export type HorizonteMeteorologico = {
  desde: string; // YYYY-MM-DD
  hasta: string; // YYYY-MM-DD
  diasValidos: number;
  advertenciaCoherencia: string;
};

export type FechaCorte = {
  timestamp: string; // ISO
  fechaLegible: string;
  descripcion: string;
};

export function getQuincenaActual(d = new Date()): {
  desde: string;
  hasta: string;
  etiqueta: string;
  quincenaNumero: 1 | 2;
  mesNombre: string;
  anio: number;
} {
  const anio = d.getFullYear();
  const mesIndex = d.getMonth();
  const dia = d.getDate();
  const meses = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];
  const mesNombre = meses[mesIndex]!;
  const pad = (n: number) => String(n).padStart(2, "0");

  if (dia <= 15) {
    const desde = `${anio}-${pad(mesIndex + 1)}-01`;
    const hasta = `${anio}-${pad(mesIndex + 1)}-15`;
    return {
      desde,
      hasta,
      etiqueta: `Primera quincena de ${mesNombre} ${anio} (01 al 15 de ${mesNombre})`,
      quincenaNumero: 1,
      mesNombre,
      anio,
    };
  } else {
    const ultimoDia = new Date(anio, mesIndex + 1, 0).getDate();
    const desde = `${anio}-${pad(mesIndex + 1)}-16`;
    const hasta = `${anio}-${pad(mesIndex + 1)}-${pad(ultimoDia)}`;
    return {
      desde,
      hasta,
      etiqueta: `Segunda quincena de ${mesNombre} ${anio} (16 al ${ultimoDia} de ${mesNombre})`,
      quincenaNumero: 2,
      mesNombre,
      anio,
    };
  }
}

export type HallazgoClave = {
  id?: string;
  tipo: "hecho" | "pronostico" | "interpretacion";
  titulo: string;
  descripcion: string;
};

export type RadarLocalidad = {
  localidadId: string;
  nombre: string;
  region: string;
  provincia?: string;
  macroregion: Macroregion;
  oficina: string;
  fenomeno: string;
  nivelRiesgo: RiskLevel;
  fechaCritica?: string;
  tipoFechaCritica?: "Pronóstico dinámico 72h" | "Ventana quincenal" | "Sin evento crítico";
  indicador?: string;
  fuente?: string;
};

export type NoticiaRelevante = {
  id?: string;
  titular: string;
  fuente: string;
  fechaPublicacion: string;
  periodoVigencia: string;
  fechaConsulta: string;
  estadoVigencia: "Vigente" | "Desactualizada" | "En archivo";
  fecha?: string; // Para compatibilidad hacia atrás
  resumen: string; // 30–50 palabras
  relevanciaAgro: string;
  enlaceOficial: string;
};

export type PrioridadAgenda = {
  id?: string;
  prioridad: string;
  territorio: string;
  plazo: string; // "Próximas dos semanas"
  accionSugerida: string;
  oficinas: string[];
};

export type ContenidoBoletin = {
  titulo: string;
  bajada: string;
  periodo: string;
  v2?: ContenidoBoletinV2;

  // Separación explícita de dimensiones temporales
  periodoEditorial?: PeriodoEditorial;
  horizonteMeteorologico?: HorizonteMeteorologico;
  fechaCorteDatos?: FechaCorte;

  // Bloques ejecutivos consolidados (Formato 4 páginas A4)
  hallazgosClave?: HallazgoClave[];
  radarTerritorial?: RadarLocalidad[];
  noticiasRelevantes?: NoticiaRelevante[];
  implicanciasAgenda?: PrioridadAgenda[];

  // 1. Resumen ejecutivo
  resumenEjecutivo: {
    panorama: string;
    fenomenosClave: string;
    territoriosAtencion: string;
    mensajeNegocio: string;
  };
  // 2. Contexto climático nacional
  contextoNacional: {
    enfen: string;
    senamhi: string;
    cenepred: string;
    midagri: string;
    sintesis: string;
  };
  // 3. Escenario por territorio
  escenarioTerritorio: EscenarioTerritorial;
  // 4. Principales alertas
  alertas: Alerta[];
  // 5. Dónde prestar atención (Focalización territorial por oficinas)
  focalizacionAtencion: {
    analisis: string;
    oficinasPrioritarias: {
      oficina: string;
      localidad: string;
      region: string;
      nivelRiesgo: RiskLevel;
      fenomenoPrincipal: string;
    }[];
  };
  // 6. Recomendaciones para la oficina / ADN
  recomendacionesOficina: RecomendacionOficina[];
  // 7. Impacto potencial en la actividad agropecuaria
  impactosPorFenomeno: ImpactoFenomeno[];
  // 8. Recomendaciones personalizadas por actividad económica
  recomendacionesPersonalizadasTexto: string;
  // 9. Posibles oportunidades de acompañamiento
  oportunidadesAcompanamiento: OportunidadAcompanamiento[];
  // 10. Conclusiones
  conclusiones: {
    riesgosPrincipales: string[];
    territoriosAtencion: string[];
    accionesClave: string[];
  };
};

export type HistorialVersionBoletin = {
  id: string;
  version: string;
  estadoEnVersion: string;
  creadoPor: string;
  comentario: string | null;
  hashContenido: string;
  createdAt: string;
};

export type HistorialAuditoriaBoletin = {
  id: string;
  accion: string;
  actorId: string;
  actorRol: string;
  estadoAnterior: string | null;
  estadoNuevo: string | null;
  motivo: string | null;
  detalle: Record<string, unknown> | null;
  createdAt: string;
};

export type Boletin = {
  id: string;
  numero: string;
  periodo: string;
  estado: EstadoBoletin;
  generado: string;
  generadoPor: string;
  ultimaModificacion?: string;
  modificadoPor?: string;
  revisor?: string;
  revisadoEn?: string;
  observaciones?: string;
  aprobadoPor?: string;
  aprobadoEn?: string;
  versionAprobada?: string;
  publicadoPor?: string;
  publicadoEn?: string;
  versionPublicada?: string;
  enviadoEn?: string;
  destinatarios?: number;
  version: string;
  localidades: string[];
  secciones: string[];
  contenido: ContenidoBoletin;
};

export const contenidoBase = (periodo: string): ContenidoBoletin => ({
  titulo: "El clima y su impacto en el agro peruano",
  bajada: "Análisis quincenal, señales de alerta y recomendaciones para productores y asesores de crédito.",
  periodo,
  periodoEditorial: {
    desde: "2026-10-16",
    hasta: "2026-10-31",
    etiqueta: "Segunda quincena de octubre 2026 (16 al 31 de octubre)",
    tipo: "Quincenal",
  },
  horizonteMeteorologico: {
    desde: "2026-10-21",
    hasta: "2026-10-28",
    diasValidos: 7,
    advertenciaCoherencia:
      "El pronóstico numérico físico cubre 7 días a partir de la fecha de corte. Los días previos del período editorial corresponden a registros observados de estaciones.",
  },
  fechaCorteDatos: {
    timestamp: "2026-10-21T07:00:00Z",
    fechaLegible: "21/10/2026 07:00 UTC",
    descripcion: "Corte de modelos ECMWF/GFS y avisos oficiales vigentes",
  },
  // 4 Bloques consolidados ejecutivos
  hallazgosClave: [
    {
      tipo: "hecho",
      titulo: "Descenso térmico nocturno en altiplano sur",
      descripcion: "Temperaturas mínimas bajo cero (-2.1 °C en Ayaviri y -1.8 °C en Azángaro) constatadas por la red de monitoreo.",
    },
    {
      tipo: "pronostico",
      titulo: "Lluvias continuas en selva alta y cabeceras",
      descripcion: "Precipitaciones acumuladas previstas de hasta 85 mm en 4 días en Aucayacu y 58 mm en Panao.",
    },
    {
      tipo: "interpretacion",
      titulo: "Ralentización de siembras en valles por humedad irregular",
      descripcion: "El avance de siembra nacional (24.1%) refleja cautela en valles interandinos hasta la regularización de lluvias.",
    },
  ],
  radarTerritorial: [
    { localidadId: "ayaviri", nombre: "Ayaviri", region: "Puno", provincia: "Melgar", macroregion: "Altoandino", oficina: "Oficina Ayaviri", fenomeno: "Heladas", nivelRiesgo: "Alto", fechaCritica: "23–25 Oct (Madrugadas)", tipoFechaCritica: "Pronóstico dinámico 72h", indicador: "Tmin -2.1 °C", fuente: "SENAMHI / Open-Meteo" },
    { localidadId: "azangaro", nombre: "Azángaro", region: "Puno", provincia: "Azángaro", macroregion: "Altoandino", oficina: "Oficina Azángaro", fenomeno: "Heladas", nivelRiesgo: "Alto", fechaCritica: "23–25 Oct (Madrugadas)", tipoFechaCritica: "Pronóstico dinámico 72h", indicador: "Tmin -1.8 °C", fuente: "SENAMHI / Open-Meteo" },
    { localidadId: "asillo", nombre: "Asillo", region: "Puno", provincia: "Azángaro", macroregion: "Altoandino", oficina: "Oficina Asillo", fenomeno: "Heladas", nivelRiesgo: "Moderado", fechaCritica: "24–25 Oct", tipoFechaCritica: "Pronóstico dinámico 72h", indicador: "Tmin -0.4 °C", fuente: "Open-Meteo" },
    { localidadId: "los_morochucos", nombre: "Los Morochucos", region: "Ayacucho", provincia: "Cangallo", macroregion: "Altoandino", oficina: "Oficina Los Morochucos", fenomeno: "Estrés hídrico", nivelRiesgo: "Moderado", fechaCritica: "Seguimiento 14d", tipoFechaCritica: "Ventana quincenal", indicador: "14 d sin lluvia", fuente: "SENAMHI" },
    { localidadId: "pampas", nombre: "Pampas", region: "Huancavelica", provincia: "Tayacaja", macroregion: "Altoandino", oficina: "Oficina Pampas", fenomeno: "Lluvias intensas", nivelRiesgo: "Moderado", fechaCritica: "24–27 Oct", tipoFechaCritica: "Pronóstico dinámico 72h", indicador: "42.5 mm / 5d", fuente: "Open-Meteo" },
    { localidadId: "jauja", nombre: "Jauja", region: "Junín", provincia: "Jauja", macroregion: "Altoandino", oficina: "Oficina Jauja", fenomeno: "Lluvias regulares", nivelRiesgo: "Bajo", fechaCritica: "Sin evento crítico", tipoFechaCritica: "Sin evento crítico", indicador: "18.2 mm / 7d", fuente: "Open-Meteo" },
    { localidadId: "tarma", nombre: "Tarma", region: "Junín", provincia: "Tarma", macroregion: "Altoandino", oficina: "Oficina Tarma", fenomeno: "Lluvias moderadas", nivelRiesgo: "Moderado", fechaCritica: "25–28 Oct", tipoFechaCritica: "Pronóstico dinámico 72h", indicador: "31.0 mm / 5d", fuente: "Open-Meteo" },
    { localidadId: "panao", nombre: "Panao", region: "Huánuco", provincia: "Pachitea", macroregion: "Altoandino", oficina: "Oficina Panao", fenomeno: "Lluvias intensas", nivelRiesgo: "Alto", fechaCritica: "22–26 Oct", tipoFechaCritica: "Pronóstico dinámico 72h", indicador: "58.4 mm / 4d", fuente: "SENAMHI / Open-Meteo" },
    { localidadId: "aucayacu", nombre: "Aucayacu", region: "Huánuco", provincia: "Leoncio Prado", macroregion: "Selva", oficina: "Oficina Aucayacu", fenomeno: "Lluvias torrenciales", nivelRiesgo: "Muy alto", fechaCritica: "Inmediato 72h", tipoFechaCritica: "Pronóstico dinámico 72h", indicador: "85.0 mm / 4d", fuente: "SENAMHI" },
    { localidadId: "jaen", nombre: "Jaén", region: "Cajamarca", provincia: "Jaén", macroregion: "Selva", oficina: "Oficina Jaén", fenomeno: "Lluvias ligeras", nivelRiesgo: "Bajo", fechaCritica: "Sin evento crítico", tipoFechaCritica: "Sin evento crítico", indicador: "12.0 mm / 7d", fuente: "Open-Meteo" },
    { localidadId: "san_miguel", nombre: "San Miguel", region: "Cajamarca", provincia: "San Miguel", macroregion: "Altoandino", oficina: "EOB San Miguel", fenomeno: "Vientos y llovizna", nivelRiesgo: "Bajo", fechaCritica: "Sin evento crítico", tipoFechaCritica: "Sin evento crítico", indicador: "9.5 mm / 7d", fuente: "Open-Meteo" },
  ],
  noticiasRelevantes: [
    {
      titular: "Aviso Meteorológico N° 222: Descenso de temperatura nocturna en sierra sur",
      fuente: "SENAMHI",
      fechaPublicacion: "20/10/2026",
      periodoVigencia: "21/10/2026 al 24/10/2026",
      fechaConsulta: "21/10/2026",
      estadoVigencia: "Vigente",
      fecha: "20/10/2026",
      resumen: "Se pronostica descenso significativo de la temperatura nocturna en localidades sobre los 3.800 m s. n. m. de la sierra sur. Se esperan registros de hasta -2 °C en valles altos de Puno durante las madrugadas, con ráfagas de viento cercanas a los 35 km/h.",
      relevanciaAgro: "Riesgo de daño térmico foliar en parcelas de papa y quinua en emergencia. Demanda resguardo de crías y provisión de forraje seco en hatos alpaqueros y ovinos.",
      enlaceOficial: "https://www.senamhi.gob.pe/?p=aviso-meteorologico",
    },
    {
      titular: "Comunicado Oficial N° 14-2026: Estado del sistema 'No Activo' para El Niño costero",
      fuente: "Comisión Multisectorial ENFEN",
      fechaPublicacion: "15/10/2026",
      periodoVigencia: "Octubre – Noviembre 2026",
      fechaConsulta: "21/10/2026",
      estadoVigencia: "Vigente",
      fecha: "15/10/2026",
      resumen: "La comisión técnica ratifica el estado de alerta 'No Activo' para El Niño y La Niña costera. Las anomalías de temperatura superficial en la región Niño 1+2 se sitúan en valores neutrales (-0.4 °C), manteniéndose condiciones oceánicas estables para el bimestre en curso.",
      relevanciaAgro: "Condiciones térmicas favorables y previsibilidad hídrica en valles de irrigación de la costa; no se anticipan anomalías pluviales extremas que afecten frutales o cultivos de exportación.",
      enlaceOficial: "https://enfen.gob.pe/comunicados-oficiales",
    },
    {
      titular: "Reporte Quincenal de Avance de Siembras y Dinámica de Cultivos 2026",
      fuente: "MIDAGRI — SIEA",
      fechaPublicacion: "18/10/2026",
      periodoVigencia: "Campaña Agrícola 2026–2027",
      fechaConsulta: "21/10/2026",
      estadoVigencia: "Vigente",
      fecha: "18/10/2026",
      resumen: "El avance de siembras alcanza el 24.1% a nivel nacional, registrando ritmo adecuado en costa y sierra central. En valles interandinos del sur se evidencia cautela de los productores por la disponibilidad irregular de humedad edáfica previa a la siembra principal.",
      relevanciaAgro: "Los productores de secano requieren monitorear el reinicio efectivo de precipitaciones antes de iniciar labores intensivas de arado y siembra en granos andinos.",
      enlaceOficial: "https://siea.midagri.gob.pe/",
    },
  ],
  implicanciasAgenda: [
    {
      prioridad: "Prioridad 1 — Altiplano Sur: Protección pecuaria nocturna y reserva de forraje",
      territorio: "Puno (Oficinas Ayaviri, Azángaro, Asillo)",
      plazo: "Próximas dos semanas",
      accionSugerida: "Contactar preventivamente a productores pecuarios con hatos en pampa. Recomendar resguardo nocturno de terneros en cobertizos y verificación de stock de forraje conservado, sin ofertas comerciales automáticas.",
      oficinas: ["Oficina Ayaviri", "Oficina Azángaro", "Oficina Asillo"],
    },
    {
      prioridad: "Prioridad 2 — Selva Alta: Drenajes parcelarios y prevención de anegamiento",
      territorio: "Huánuco (Oficinas Aucayacu y Panao)",
      plazo: "Próximas dos semanas",
      accionSugerida: "Orientar a productores de cacao, café y maíz sobre limpieza oportuna de zanjas de drenaje para evitar asfixia radicular por lluvias torrenciales, monitoreando la transitabilidad de trochas carrozables.",
      oficinas: ["Oficina Aucayacu", "Oficina Panao"],
    },
    {
      prioridad: "Prioridad 3 — Sierra Central y Valles: Acompañamiento en camas de siembra",
      territorio: "Huancavelica y Junín (Oficinas Pampas, Tarma, Jauja)",
      plazo: "Próximas dos semanas",
      accionSugerida: "Acompañar a clientes de cultivos transitorios (papa y hortalizas) evaluando la humedad efectiva del suelo. Si postergan labores, orientar la adecuación de calendarios con prudencia y soporte técnico.",
      oficinas: ["Oficina Pampas", "Oficina Tarma", "Oficina Jauja"],
    },
  ],
  resumenEjecutivo: {
    panorama:
      "Durante el presente periodo se observa un patrón climático contrastado en el territorio nacional: marcado descenso de temperaturas mínimas nocturnas con riesgo crítico de heladas en el altiplano de Puno, lluvias intensas continuas en la sierra central y norte, y condiciones de estrés hídrico prolongado en valles interandinos de Apurímac y Ayacucho.",
    fenomenosClave:
      "❄️ Heladas meteorológicas en altiplano sur | 🌧️ Lluvias acumuladas y granizo en sierra central | 💧 Estrés hídrico en valles del sur.",
    territoriosAtencion:
      "Atención prioritaria en las oficinas de Ayaviri, Azángaro, Panao, Aucayacu y Pampas, donde se identifican condiciones meteorológicas asociadas a niveles de riesgo alto y muy alto según la evaluación territorial.",
    mensajeNegocio:
      "Se recomienda a los equipos de agencia enfocar el contacto preventivo y de asesoría con productores de ganadería de altura y cultivos de siembra temprana, evaluando posibles necesidades de acompañamiento sin asumir ofertas comerciales automáticas.",
  },
  contextoNacional: {
    enfen:
      "COMUNICADO OFICIAL ENFEN N° 14-2026: Mantiene estado del sistema en 'No Activo' para El Niño y La Niña costero. Las temperaturas superficiales del mar en la región Niño 1+2 se sitúan dentro del rango neutral (-0.4 °C de anomalía), descartando anomalías térmicas costeras severas para el bimestre.",
    senamhi:
      "AVISOS METEOROLÓGICOS SENAMHI N° 218 y 222: Pronostica descenso de temperatura nocturna de moderada a fuerte intensidad en localidades sobre los 3.800 m s. n. m. de la sierra sur (alcanzando valores de hasta -2 °C en Ayaviri y Azángaro). Asimismo, se prevé incremento de precipitaciones en sierra central y selva alta (Aucayacu).",
    cenepred:
      "ESCENARIO DE RIESGO CENEPRED (Septiembre-Noviembre 2026): Identifica distritos de la sierra sur en nivel de riesgo alto por heladas y distritos de ceja de selva expuestos a anegamiento por lluvias intensas.",
    midagri:
      "SISTEMA DE INFORMACIÓN AGROPECUARIA MIDAGRI: Señala avance de siembras del 24% a nivel nacional, con ligera ralentización en la siembra de cereales y leguminosas en valles interandinos debido a la disponibilidad irregular de humedad edáfica.",
    sintesis:
      "Diferenciación metodológica: El reporte ENFEN brinda estabilidad oceánica de largo plazo en costa; las alertas vigentes provienen de modelos meteorológicos dinámicos y avisos de corto/mediano plazo (SENAMHI / Open-Meteo) procesados por la matriz de decisión.",
  },
  escenarioTerritorio: {
    altoandino: {
      resumen:
        "Territorio de máxima concentración de la red de agencias. Se observa un descenso crítico de temperaturas nocturnas en Puno (Ayaviri, Azángaro, Asillo) con afectación en pastos y ganado ovino/vacuno. En Huancavelica (Pampas) y Junín (Jauja, Tarma) se reportan lluvias acumuladas moderadas.",
      fenomenos:
        "Heladas (Tmin < -0.8 °C en Ayaviri y Azángaro), Lluvias intensas (Panao, Aucayacu) y Granizadas aisladas (Jauja).",
      impactosAgro:
        "Riesgo de daño foliar en papa y quinua emergente; estrés térmico en crías de ganado y pérdida de humedad en camas de siembra.",
      fuentes: ["SENAMHI", "Open-Meteo", "CENEPRED", "MIDAGRI"],
    },
    costa: {
      resumen:
        "Condiciones térmicas y marinas dentro de la normalidad estacional según ENFEN. Ausencia de lluvias anómalas o perturbaciones costeras severas en los valles agrícolas irrigados.",
      fenomenos:
        "Temperaturas diurnas templadas; vientos locales moderados en la costa central sin impacto relevante en parcelas.",
      impactosAgro:
        "Campañas de frutales, espárragos y menestras bajo riego tecnificado se desarrollan con normalidad operativa.",
      fuentes: ["ENFEN", "SENAMHI"],
    },
    selva: {
      resumen:
        "Régimen de precipitaciones estacionales activo en selva alta (Aucayacu y Jaén). Precipitaciones acumuladas importantes que requieren monitoreo de drenajes.",
      fenomenos:
        "Lluvias intensas torrenciales en Aucayacu; caudales de ríos en vigilancia preventiva.",
      impactosAgro:
        "Cacao, café y maíz en etapas de desarrollo con adecuada provisión de humedad pero con necesidad de zanjas de drenaje.",
      fuentes: ["SENAMHI", "Open-Meteo"],
    },
  },
  alertas: ALERTAS,
  focalizacionAtencion: {
    analisis:
      "La matriz de decisión identifica alertas en niveles Muy alto y Alto en 4 localidades prioritarias del ámbito piloto oficial.",
    oficinasPrioritarias: [
      { oficina: "Oficina Aucayacu", localidad: "Aucayacu", region: "Huánuco", nivelRiesgo: "Muy alto", fenomenoPrincipal: "Lluvias intensas" },
      { oficina: "Oficina Ayaviri", localidad: "Ayaviri", region: "Puno", nivelRiesgo: "Alto", fenomenoPrincipal: "Heladas" },
      { oficina: "Oficina Azángaro", localidad: "Azángaro", region: "Puno", nivelRiesgo: "Alto", fenomenoPrincipal: "Heladas" },
      { oficina: "Oficina Panao", localidad: "Panao", region: "Huánuco", nivelRiesgo: "Alto", fenomenoPrincipal: "Lluvias intensas" },
      { oficina: "Oficina Pampas", localidad: "Pampas", region: "Huancavelica", nivelRiesgo: "Moderado", fenomenoPrincipal: "Lluvias intensas" },
      { oficina: "Oficina Tarma", localidad: "Tarma", region: "Junín", nivelRiesgo: "Moderado", fenomenoPrincipal: "Lluvias intensas" },
      { oficina: "Oficina Jauja", localidad: "Jauja", region: "Junín", nivelRiesgo: "Bajo", fenomenoPrincipal: "Lluvias regulares" },
    ],
  },
  recomendacionesOficina: [
    {
      oficina: "Oficina Ayaviri (Puno)",
      territorio: "Altoandino",
      situacion: "Riesgo alto de heladas en 3 días (Tmin proyectada de -2.1 °C).",
      acciones: [
        "Identificar y comunicar preventivamente a clientes con crianza pecuaria y parcelas en pampa abierta.",
        "Reforzar recomendaciones de protección de cobertizos, resguardo nocturno de terneros y conservación de forraje.",
        "Revisar el estado general de los clientes en zonas bajas sin asumir necesidades crediticias inmediatas.",
        "Evaluar la pertinencia de acompañamiento técnico-financiero si el cliente manifiesta afectación productiva.",
      ],
    },
    {
      oficina: "Oficina Aucayacu (Huánuco)",
      territorio: "Selva",
      situacion: "Riesgo muy alto por lluvias acumuladas torrenciales (85 mm en 4 días).",
      acciones: [
        "Identificar productores de cacao y maíz en zonas ribereñas susceptibles a inundación.",
        "Recomendar revisión inmediata de zanjas de drenaje y descolmatación de acequias de escorrentía.",
        "Monitorear la transitabilidad de trochas carrozables hacia los centros de acopio.",
        "Acompañar a clientes con orientación oportuna manteniendo un enfoque prudente en cualquier gestión.",
      ],
    },
    {
      oficina: "Oficina Pampas (Huancavelica)",
      territorio: "Altoandino",
      situacion: "Precipitaciones acumuladas moderadas (42.5 mm en 5 días) en Tayacaja.",
      acciones: [
        "Revisar la situación de parcelas de ladera con cultivo de papa nativa.",
        "Acompañar preventivamente a productores en el mantenimiento de acequias de infiltración.",
        "Mantener coordinación estrecha con jefatura de agencia para reportar eventuales anomalías operativas.",
      ],
    },
  ],
  impactosPorFenomeno: [
    {
      fenomeno: "Heladas (Sur Andino)",
      agricultura:
        "Posible quemadura foliar en brotes tiernos de papa, quinua y habas en distritos sobre 3.800 m s. n. m.; retraso en el crecimiento vegetativo.",
      ganaderia:
        "Estrés por bajas temperaturas nocturnas en ganado vacuno y ovino; riesgo de neumonía e hipotermia en crías de alpacas; menor disponibilidad de forraje verde.",
    },
    {
      fenomeno: "Lluvias intensas (Sierra Centro y Selva Alta)",
      agricultura:
        "Riesgo de encharcamiento en suelos pesados de fondo de valle; desprendimiento mecánico de flores y frutos en ceja de montaña.",
      comercioLogistica:
        "Dificultades temporales de transporte de productos agrícolas perecibles hacia ferias locales por lodo en trochas rurales.",
    },
    {
      fenomeno: "Déficit hídrico (Valles Interandinos / Jaén)",
      agricultura:
        "Pérdida de humedad en la capa arable (0–20 cm), condicionando las labores de siembra oportuna.",
      ganaderia:
        "Reducción en la tasa de rebrote de pasturas naturales y menor caudal en bebederos comunales.",
    },
  ],
  recomendacionesPersonalizadasTexto:
    "La plataforma integra un motor de recomendación por perfil de cliente. La actividad económica y cultivo modula la recomendación preventiva sin alterar jamás el nivel de riesgo climático fijado por la matriz.",
  oportunidadesAcompanamiento: [
    {
      titulo: "Infraestructura de protección pecuaria y almacenamiento de forraje",
      territorio: "Puno / Altiplano",
      descripcion:
        "Podría evaluarse la necesidad de financiamiento para cobertizos, henil y conservación de forraje (ensilaje) en agencias con recurrencia de heladas.",
      prudencia:
        "Nota: Sujeto a evaluación crediticia individual del asesor y capacidad de repago del cliente. No constituye preaprobación de producto.",
    },
    {
      titulo: "Manejo de drenajes y tecnificación de parcelas",
      territorio: "Huánuco / Selva Alta",
      descripcion:
        "Podría considerarse el acompañamiento a productores con interés en zanjas de drenaje y protección de riberas frente a lluvias intensas.",
      prudencia:
        "Nota: Requiere verificación técnica de campo y viabilidad económica del cultivo.",
    },
    {
      titulo: "Adecuación preventiva de calendarios de desembolso",
      territorio: "Sierra Central y Tayacaja",
      descripcion:
        "Podría revisarse la reprogramación de desembolsos de campaña para agricultores cuya siembra se haya diferido por comportamiento de lluvias.",
      prudencia:
        "Nota: Requiere informe técnico del asesor de negocios agropecuario y validación de riesgos.",
    },
  ],
  conclusiones: {
    riesgosPrincipales: [
      "Descenso térmico nocturno bajo cero en el altiplano de Puno (Ayaviri, Azángaro, Asillo).",
      "Episodio de lluvias intensas torrenciales en selva alta (Aucayacu).",
      "Precipitaciones continuas en cuencas de cabecera de Huánuco (Panao) y Huancavelica (Pampas).",
    ],
    territoriosAtencion: [
      "Puno (Oficinas Ayaviri, Azángaro, Asillo)",
      "Huánuco (Oficinas Aucayacu, Panao)",
      "Huancavelica (Oficina Pampas)",
      "Junín (Oficinas Tarma, Jauja)",
    ],
    accionesClave: [
      "Priorizar contacto preventivo en clientes de mayor vulnerabilidad según actividad.",
      "Acompañar con recomendaciones técnicas prudentes sin ofertas automáticas de crédito.",
      "Mantener registro en sistema de clientes afectados para seguimiento oportuno.",
    ],
  },
});

const boletinesIniciales: Boletin[] = [
  {
    id: "b004",
    numero: "N.° 45",
    periodo: "Segunda quincena de octubre 2026",
    estado: "Pendiente de aprobación",
    generado: "01/10/2026 07:42",
    generadoPor: USUARIO.nombre,
    version: "v1.0",
    localidades: ["Todas las localidades"],
    secciones: [
      "Resumen ejecutivo",
      "Contexto climático nacional",
      "Escenario por territorio",
      "Principales alertas",
      "¿Dónde debemos prestar atención?",
      "Recomendaciones para la oficina / ADN",
      "Impacto potencial en la actividad agropecuaria",
      "Recomendaciones personalizadas por actividad económica",
      "Posibles oportunidades de acompañamiento",
      "Conclusiones",
    ],
    contenido: contenidoBase("Octubre 2026"),
  },
  {
    id: "b003",
    numero: "Boletín Climático — Septiembre 2026",
    periodo: "Septiembre 2026",
    estado: "Aprobado",
    generado: "16/09/2026 07:38",
    generadoPor: USUARIO.nombre,
    aprobadoPor: "María Chávez",
    aprobadoEn: "16/09/2026 11:20",
    version: "v1.2",
    localidades: ["Todas las localidades"],
    secciones: [
      "Resumen ejecutivo",
      "Contexto climático nacional",
      "Escenario por territorio",
      "Principales alertas",
      "Recomendaciones para la oficina / ADN",
      "Impacto potencial en la actividad agropecuaria",
      "Conclusiones",
    ],
    contenido: contenidoBase("Septiembre 2026"),
  },
  {
    id: "b002",
    numero: "Boletín Climático — Agosto 2026",
    periodo: "Agosto 2026",
    estado: "Enviado",
    generado: "01/09/2026 07:31",
    generadoPor: USUARIO.nombre,
    aprobadoPor: "María Chávez",
    aprobadoEn: "01/09/2026 10:05",
    enviadoEn: "01/09/2026 14:10",
    destinatarios: 63,
    version: "v1.0",
    localidades: ["Todas las localidades"],
    secciones: [
      "Resumen ejecutivo",
      "Contexto climático nacional",
      "Principales alertas",
      "Recomendaciones para la oficina / ADN",
      "Conclusiones",
    ],
    contenido: contenidoBase("Agosto 2026"),
  },
  {
    id: "b001",
    numero: "Extraordinario — Heladas Sur",
    periodo: "16 – 31 agosto 2026",
    estado: "Borrador",
    generado: "16/08/2026 07:44",
    generadoPor: USUARIO.nombre,
    version: "v0.3",
    localidades: ["Puno", "Junín"],
    secciones: ["Resumen ejecutivo", "Principales alertas", "Recomendaciones para la oficina / ADN"],
    contenido: contenidoBase("16 – 31 agosto 2026"),
  },
];

type Ctx = {
  boletines: Boletin[];
  getBoletin: (id: string) => Boletin | undefined;
  crearBoletin: (input: { desde?: string; hasta?: string; tipo?: "Quincenal" | "Extraordinario"; localidades?: string[]; secciones?: string[] }) => Boletin;
  agregarBoletin: (boletin: Boletin) => void;
  actualizarContenido: (id: string, contenido: ContenidoBoletin, comentario?: string) => Promise<Boletin | null>;
  enviarARevision: (id: string) => Promise<void>;
  observarBoletin: (id: string, observaciones: string) => Promise<void>;
  aprobar: (id: string) => Promise<void>;
  enviar: (id: string, destinatarios: number) => Promise<void>;
  regenerar: (id: string) => Promise<Boletin>;
  eliminarBoletin: (id: string) => Promise<void>;
  obtenerHistorial: (id: string) => Promise<{
    versiones: HistorialVersionBoletin[];
    auditoria: HistorialAuditoriaBoletin[];
  }>;
};

const BoletinesContext = createContext<Ctx | null>(null);

const ahora = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

const formatoFecha = (iso: string) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  const meses = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];
  return `${d} ${meses[Number(m) - 1]} ${y}`;
};

export function BoletinesProvider({ children }: { children: ReactNode }) {
  const [boletines, setBoletines] = useState<Boletin[]>(boletinesIniciales);
  const [editorialToken, setEditorialToken] = useState<string | null>(null);

  const ensureEditorialToken = useCallback(async (): Promise<string | null> => {
    if (editorialToken) return editorialToken;
    try {
      const res = await fetch("/api/v1/auth/editorial-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) return null;
      const json = await res.json().catch(() => null);
      const token = json?.data?.accessToken as string | undefined;
      if (token) {
        setEditorialToken(token);
        return token;
      }
    } catch {
      // Ignorar si no hay sesión disponible
    }
    return null;
  }, [editorialToken]);

  useEffect(() => {
    fetch("/api/v1/bulletins")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data && Array.isArray(json.data)) {
          setBoletines(json.data as Boletin[]);
        }
      })
      .catch(() => {});
  }, []);

  const patch = useCallback((id: string, fn: (b: Boletin) => Boletin) => {
    setBoletines((prev) => prev.map((b) => (b.id === id ? fn(b) : b)));
  }, []);

  const actualizarEstadoRemoto = useCallback(
    async (
      id: string,
      estado: "BORRADOR" | "EN_REVISION" | "OBSERVADO" | "APROBADO" | "PUBLICADO",
      extra?: { observaciones?: string; destinatarios?: number },
    ) => {
      const token = await ensureEditorialToken();
      const res = await fetch(`/api/v1/bulletins/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          estado,
          usuario: USUARIO.nombre,
          ...(extra?.observaciones ? { observaciones: extra.observaciones } : {}),
          ...(extra?.destinatarios !== undefined ? { destinatarios: extra.destinatarios } : {}),
        }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          payload?.error?.message || `No se pudo cambiar el estado a ${estado} (HTTP ${res.status}).`,
        );
      }
      if (payload?.data?.boletin) {
        const actualizado = payload.data.boletin as Boletin;
        setBoletines((prev) => prev.map((b) => (b.id === id ? actualizado : b)));
      }
    },
    [ensureEditorialToken],
  );

  const value = useMemo<Ctx>(
    () => ({
      boletines,
      getBoletin: (id) => boletines.find((b) => b.id === id),
      crearBoletin: ({ desde, hasta, tipo = "Quincenal", localidades = ["Todas las localidades"], secciones = [] }) => {
        const q = getQuincenaActual();
        const finalDesde = desde || q.desde;
        const finalHasta = hasta || q.hasta;
        const periodo = `${formatoFecha(finalDesde)} – ${formatoFecha(finalHasta)}`;
        const numero = `Boletín Climático — ${periodo}`;
        const cBase = contenidoBase(periodo);
        cBase.periodoEditorial = {
          desde: finalDesde,
          hasta: finalHasta,
          etiqueta: periodo,
          tipo,
        };
        const nuevo: Boletin = {
          id: `b${Date.now()}`,
          numero,
          periodo,
          estado: "BORRADOR",
          generado: ahora(),
          generadoPor: USUARIO.nombre,
          ultimaModificacion: ahora(),
          modificadoPor: USUARIO.nombre,
          version: "v1.0",
          localidades,
          secciones,
          contenido: cBase,
        };
        setBoletines((prev) => [nuevo, ...prev]);
        return nuevo;
      },
      agregarBoletin: (nuevo) => {
        setBoletines((prev) => [nuevo, ...prev.filter((b) => b.id !== nuevo.id)]);
      },
      actualizarContenido: async (id, contenido, comentario) => {
        patch(id, (b) => ({
          ...b,
          contenido,
          ultimaModificacion: ahora(),
          modificadoPor: USUARIO.nombre,
        }));
        const token = await ensureEditorialToken();
        const res = await fetch(`/api/v1/bulletins/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            contenido,
            usuario: USUARIO.nombre,
            ...(comentario ? { comentario } : {}),
          }),
        });
        const payload = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error(payload?.error?.message || `Error al guardar cambios (HTTP ${res.status}).`);
        }
        if (payload?.data?.boletin) {
          const actualizado = payload.data.boletin as Boletin;
          setBoletines((prev) => prev.map((b) => (b.id === id ? actualizado : b)));
          return actualizado;
        }
        return null;
      },
      enviarARevision: async (id) => {
        await actualizarEstadoRemoto(id, "EN_REVISION");
      },
      observarBoletin: async (id, observaciones) => {
        await actualizarEstadoRemoto(id, "OBSERVADO", { observaciones });
      },
      aprobar: async (id) => {
        await actualizarEstadoRemoto(id, "APROBADO");
      },
      enviar: async (id, destinatarios) => {
        await actualizarEstadoRemoto(id, "PUBLICADO", { destinatarios });
      },
      regenerar: async (id) => {
        const res = await fetch(`/api/v1/bulletins/${id}/regenerate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ autor: USUARIO.nombre }),
        });
        const payload = await res.json().catch(() => null);
        if (!res.ok || !payload?.data) {
          throw new Error(
            payload?.error?.message || `Error al regenerar el boletín (HTTP ${res.status}).`,
          );
        }
        const actualizado: Boletin = payload.data;
        setBoletines((prev) => prev.map((b) => (b.id === id ? actualizado : b)));
        return actualizado;
      },
      eliminarBoletin: async (id) => {
        const res = await fetch(`/api/v1/bulletins/${id}`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ usuario: USUARIO.nombre }),
        });
        const payload = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error(
            payload?.error?.message || `No se pudo eliminar el boletín (HTTP ${res.status}).`,
          );
        }
        setBoletines((prev) => prev.filter((b) => b.id !== id));
      },
      obtenerHistorial: async (id) => {
        const res = await fetch(`/api/v1/bulletins/${id}/history`);
        const payload = await res.json().catch(() => null);
        if (!res.ok || !payload?.data) {
          return { versiones: [], auditoria: [] };
        }
        return payload.data;
      },
    }),
    [boletines, patch, actualizarEstadoRemoto, ensureEditorialToken],
  );

  return <BoletinesContext.Provider value={value}>{children}</BoletinesContext.Provider>;
}

export function useBoletines() {
  const ctx = useContext(BoletinesContext);
  if (!ctx) throw new Error("useBoletines debe usarse dentro de BoletinesProvider");
  return ctx;
}

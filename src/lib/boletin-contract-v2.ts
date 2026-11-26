/**
 * Contrato JSON oficial `ContenidoBoletin v2` — ANDES CLIMA
 *
 * Reglas de gobernanza:
 * - Diferencia explícitamente los campos determinísticos [D] (servicios/motores/BD)
 *   de los campos narrativos [G] (redactados por Gemini sobre GroundTruth o fallback determinístico).
 * - Diferencia cobertura total evaluada (29 localidades únicas) de seleccionadas para publicación.
 * - No incluye valores de demostración presentados como información real.
 * - Las recomendaciones solo se publican si cuentan con aprobación técnica e institucional explícita.
 */

export type PhenomenonName = "Heladas" | "Lluvias" | "Sequías";

export interface LocalidadEvaluadaTrace {
  localidadId: string;
  nombre: string;
  oficina: string;
  fenomenosAsignados: PhenomenonName[];
  estadoDato: "Disponible" | "Sin datos" | "No calibrado";
  incluidaEnPublicacion: boolean;
}

export interface CoberturaBoletinV2 {
  totalEvaluadas: number;
  seleccionadasPublicacion: number;
  criterioSeleccion: string;
  trazabilidadPorFenomeno: {
    Heladas: { evaluadas: number; publicadasIds: string[] };
    Lluvias: { evaluadas: number; publicadasIds: string[] };
    Sequias: { evaluadas: number; publicadasIds: string[] };
  };
  localidadesEvaluadas: LocalidadEvaluadaTrace[];
}

export interface BoletinKpiV2 {
  id: string;
  etiqueta: string;
  valor: string; // ej. "-2.1 °C" o "N/D"
  unidad?: string;
  localidad: string;
  fuente: string;
  horizonte: string;
  estadoTono?: "critico" | "alerta" | "normal" | "neutro";
}

export interface IndicadorClimaPeriodoV2 {
  id: string;
  etiqueta: string;
  valor: string;
  unidad: string;
  ambitoTerritorial: string;
  periodoReferencia: string;
  fuente?: string;
  tipoEvidencia: "OBSERVADO" | "PRONOSTICADO" | "ANOMALIA_HISTORICA";
}

export interface PerspectivaMacrozonaV2 {
  macrozonaId: "sur_altoandino" | "centro" | "norte";
  nombre: string;
  esFocoPrincipal: boolean;
  fenomenosPrioritarios: PhenomenonName[];
  condicionObservada: string; // [D]
  perspectivaPeriodo: string; // [G] validada sobre [D]
  resumenLluvias?: string; // [G/D]
  resumenSequias?: string; // [G/D]
  resumenHeladas?: string; // [G/D]
  indicadoresRespaldo: string[]; // [D]
  localidadesSeguimiento: string[]; // [D]
  implicanciasAgropecuarias: string | null; // [G/D] null si no hay sustento
  limitacionesInformacion: string; // [D] explícito (SIN DATOS / NO CALIBRADO / pendientes)
  estadisticasCobertura: {
    totalLocalidades: number;
    conCriticidadCalculada: number;
    conPronosticoDisponible: number;
    sinDatosCriticidad: number;
    noCalibradas: number;
    pendientesConfirmacionMacrozona: string[];
  };
}

export interface BoletinMacroRegionV2 {
  macroRegion: string;
  nivelAgregado: string;
  oficinasClave: string[];
  sintesis: string; // [G]
  accionADN: string; // [D/G]
}

/** Ranking Top 5 de Foco territorial: niveles provenientes exclusivamente de ClimateRiskEngine / ERA5 */
export interface RankingTerritorialItemV2 {
  posicion: number;
  localidadId: string;
  nombre: string;
  departamento: string;
  fenomeno: PhenomenonName;
  nivelRiesgo: string; // [D] inalterable
  indicadorCorto: string; // [D] ej. "30d −33.1 %" · "Tmin 14d 0.2 °C" · "Ppt 14d 120 mm"
  tipoEvidencia: "ANOMALIA_HISTORICA" | "PRONOSTICADO";
  fuente: string;
  macrozonaId: "sur_altoandino" | "centro" | "norte";
  asignacionPendiente: boolean; // true si la macrozona está pendiente de confirmación
}

/** Comparativo de precipitación pronosticada por macrozona (misma variable, horizonte y fuente) */
export interface ComparativoPrecipitacionMacrozonaV2 {
  macrozonaId: "sur_altoandino" | "centro" | "norte";
  nombre: string;
  fenomenosPrioritarios: PhenomenonName[];
  estadoPronostico: "Disponible" | "Sin datos" | "No evaluado";
  localidadesConPronostico: number;
  totalLocalidades: number;
  minimo: { nombre: string; mm: number } | null;
  maximo: { nombre: string; mm: number } | null;
  estadoCriticidad: "Disponible" | "Sin datos" | "No calibrado" | "No evaluado";
  localidadesConCriticidad: number;
}

/** Evolución de déficit/superávit de lluvia ERA5 a 30/60/90 días respecto a 1991–2020 (solo donde hay serie válida) */
export interface EvolucionSequiaItemV2 {
  localidadId: string;
  nombre: string;
  nivelRiesgo: string; // [D]
  d30: number | null;
  d60: number | null;
  d90: number | null;
  asignacionPendiente: boolean;
}

/** Ventana de atención: fenómeno, localidades y horizonte temporal de seguimiento */
export interface VentanaAtencionV2 {
  fenomeno: PhenomenonName;
  macrozonaNombre: string;
  localidades: string[];
  indicador: string;
  tipoEvidencia: "ANOMALIA_HISTORICA" | "PRONOSTICADO";
  horizonte: { desde: string; hasta: string };
  corteObservacion: string | null;
}

export interface BoletinEstacionMapaV2 {
  localidadId: string;
  nombre: string;
  depto?: string;
  oficina: string;
  lat: number;
  lng: number;
  tmin14d: number | null;
  tmax14d: number | null;
  ppt14dMm: number | null;
  vientoMax14dKmh?: number | null;
  et0MediaMmDia?: number | null;
  anomaliaSequia30dPct?: number | null;
}

export interface BoletinEnfenBloqueV2 {
  comunicado: string;
  estado: string;
  fechaPublicacion: string;
  vigenciaFuente: string | null; // null si la fuente oficial no define vencimiento
  proximaRevisionEditorial: string; // YYYY-MM-DD
  estadoRevision: "Vigente" | "Requiere revision" | "Archivada";
  resumen: string;
  enlaceOficial: string;
}

export interface BoletinFilaTerritorialV2 {
  localidadId: string;
  nombre: string;
  depto?: string;
  oficina: string;
  fenomeno: PhenomenonName;
  nivelRiesgo: string; // [D] inalterable
  exposicionFen: "Muy Alto" | "Alto" | "Moderado" | "No especificado"; // [D]
  indicadorFisico: string; // [D]
  fechaCritica: string; // [D]
  cultivoSistema: string; // [D]
  etapaFenologica?: string; // [D]
  recomendacionId: string | null; // [D]
  estadoAprobacionRecomendacion: "Aprobada" | "Pendiente de aprobacion"; // [D]
  recomendacionAprobada: string | null; // [D] null si no está aprobada
  narrativaRecomendacion?: string | null; // [G] solo si recomendacionAprobada !== null
  pautaFenVisita?: string | null; // [D]
}

export interface BoletinNoticiaV2 {
  id: string;
  categoria: string;
  tipoFuente: "OFICIAL" | "PRENSA";
  fuente: string;
  titular: string;
  fechaPublicacion: string;
  vigenciaFuente: string | null;
  proximaRevisionEditorial: string;
  estadoRevision: "Vigente" | "Requiere revision" | "Archivada";
  resumen: string;
  relevanciaAgro: string;
  enlaceOficial: string;
  imagen?: string;
}

export interface BoletinAgendaItemV2 {
  prioridad: number;
  territorio: string;
  accion: string; // [G] sobre [D]
  plazo: string;
}

export interface HallazgoQuincenaPortadaV2 {
  id?: string;
  fenomeno: PhenomenonName | "Vientos" | "General";
  titulo: string;
  resumenCorto: string;
  localidades?: string[];
  esPuno?: boolean;
}

export interface ContenidoBoletinV2 {
  schemaVersion: "2.0";
  metadatos: {
    codigo: string;
    tipo: "Quincenal" | "Extraordinario";
    periodoEditorial: {
      desde: string;
      hasta: string;
      etiqueta: string;
    };
    horizontePronostico: {
      desde: string;
      hasta: string;
      dias: number;
    };
    fechaCorteDatos: string;
    cobertura: CoberturaBoletinV2;
  };
  pagina1Portada: {
    numeroEdicion: string;
    subtituloPeriodo: string;
    titular: string; // [G]
    bajada: string; // [G]
    ejesTematicos: Array<{ tema: string; resumenCorto: string }>;
    hallazgosQuincena?: HallazgoQuincenaPortadaV2[]; // [D+G] 2 a 3 hallazgos dinámicos
    enfoquePrincipal?: string | null;
    noticiaDestacada: BoletinNoticiaV2 | null;
  };
  pagina2Ejecutivo: {
    tituloMensajeClave?: string; // [G] Titular amarillo de Bloque A (ej. "Sur Altoandino: atención a condiciones de déficit hídrico")
    sintesisPanorama: string; // [G] Bloque A: Mensaje clave del periodo
    directrizAgencias: string; // [G]
    indicadoresClimaClave?: IndicadorClimaPeriodoV2[]; // [D] Bloque B1 (valor, unidad, localidad, periodo, tipoEvidencia)
    tresClaves?: {
      clima: string; // [G]
      impactoAgropecuario: string; // [G] Bloque B2
      oportunidadPrevencion: string; // [G] Bloque B3
    };
    perspectivasMacrozona?: PerspectivaMacrozonaV2[]; // [D+G] Bloque C: Sur Altoandino, Centro, Norte
    accionesAdn?: Array<{
      categoria: "agua" | "proteccion" | "seguimiento";
      titulo: string;
      detalle: string;
      justificacionTerritorial?: string; // [D] dónde
      fenomenosRelacionados?: PhenomenonName[]; // [D] qué fenómeno motiva
      indicadorRespaldo?: string; // [D] qué indicador respalda
      esAprobadaInstitucional: boolean;
    }>;
    enSintesis?: string; // [G] Bloque F: cierre ejecutivo
    rankingTop5?: RankingTerritorialItemV2[]; // [D] Bloque D
    comparativoPrecipitacion?: ComparativoPrecipitacionMacrozonaV2[]; // [D] Bloque C
    evolucionSequia?: EvolucionSequiaItemV2[]; // [D] Bloque B2
    ventanaAtencion?: VentanaAtencionV2; // [D] Bloque B3
    hallazgosClave: Array<{
      tipo: "hecho" | "pronostico" | "interpretacion";
      titulo: string;
      descripcion: string;
      localidadesReferenciadas?: string[];
      cifrasRespaldo?: string[];
    }>;
    kpis: BoletinKpiV2[]; // [D]
    resumenMacroRegiones: BoletinMacroRegionV2[];
  };
  pagina3Clima: {
    notaMetodologica: string;
    resumenCondiciones?: {
      temperaturas?: string;
      precipitacion?: string;
      vientos?: string;
      coberturaLluvias?: string;
    };
    estacionesMapa: BoletinEstacionMapaV2[]; // [D]
    bloqueEnfen: BoletinEnfenBloqueV2 | null; // [D]
    explicacionEvolucion?: string; // [G]
    interpretacionLluvias?: string; // [G]
    interpretacionTemperaturas?: string; // [G]
    implicanciasRurales?: {
      agua: string;
      cultivos: string;
      ganaderia: string;
    };
  };
  pagina4Impacto: {
    resumenPastillas?: {
      cultivosClave?: string;
      etapaFenologica?: string;
      focoAtencion?: string;
      sectorPecuario?: string;
    };
    filasTerritoriales: BoletinFilaTerritorialV2[];
    pautasGenerales?: string[];
  };
  pagina5Actualidad: {
    noticias: BoletinNoticiaV2[];
    agendaSeguimiento: BoletinAgendaItemV2[];
  };
}

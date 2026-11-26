/**
 * Contrato Editorial de Datos para la Portada A4 — ANDES CLIMA
 * Define con rigor las 4 clases de información:
 * Clase A: Datos obtenidos de fuentes externas verificadas (SENAMHI, ENFEN, MIDAGRI, Open-Meteo).
 * Clase B: Datos internos calculados determinísticamente (motores de riesgo, numeración, fechas).
 * Clase C: Texto editorial redactado por Gemini (titular, bajada, síntesis de pilares).
 * Clase D: Elementos estáticos de diseño institucional (colores, logo, tipografía, maquetación A4).
 */

export type EstadoDatoEditorial = "VERIFICADO" | "PARCIAL" | "NO_DISPONIBLE";

export interface FuenteEditorial {
  nombre: string;
  siglas?: string;
  url?: string;
  fechaPublicacion?: string;
  fechaActualizacion?: string;
  fechaConsulta?: string;
  periodoValidez?: string;
  territorio?: string;
  estadoVerificacion: EstadoDatoEditorial;
}

export interface FotoEditorialPortada {
  url: string;
  altText: string;
  descripcion: string;
  procedencia: string;
  credito: string;
  licencia?: string;
  territorio?: string;
  esVerificada: boolean;
}

export interface NoticiaPortada {
  id: string;
  categoria: string; // ej: "COYUNTURA CRÍTICA", "AVISO OFICIAL"
  titularOriginal: string;
  resumenFuente?: string;
  fuente: FuenteEditorial;
  imagenUrl?: string;
  imagenProcedencia?: string;
  imagenUsoVerificado: boolean;
  relevanciaAgro?: string;
  mostrarComoDestacada: boolean;
}

export interface PilarPortada {
  id: "pronostico" | "cultivos" | "alertas" | "recomendaciones";
  titulo: string;
  descripcion: string;
  origen: "VERIFICADO" | "EDITORIAL_GEMINI";
  icono: string;
  colorAcento: string;
}

export interface TextoEditorialPortada {
  titularPrincipal: string;
  bajadaEditorial: string;
  descripcionPronostico: string;
  descripcionCultivos: string;
  descripcionAlertas: string;
  descripcionRecomendaciones: string;
  resumenNoticiaDestacada?: string;
}

export interface DatosPortadaVerificados {
  numeroEdicion?: number;
  codigoEdicion?: string;
  periodoEtiqueta: string;
  subtituloPeriodo?: string; // ej. "16 al 31 de octubre"
  fechaEmision: string; // ej. "01/10/2026 07:42" o "22/10/2026 07:00 UTC"
  rangoPeriodo: {
    inicio: string; // YYYY-MM-DD
    fin: string;    // YYYY-MM-DD
  };
  indicadoresDisponibles: Record<string, unknown>;
  alertas: Array<{
    localidad: string;
    nivel: string;
    fenomeno: string;
    fuente?: string;
  }>;
  noticiaDestacada?: NoticiaPortada;
  fuentes: FuenteEditorial[];
  fotografia: FotoEditorialPortada;
  estadoDatos: EstadoDatoEditorial;
}

export interface PortadaEditorialContract {
  // Clases A y B: Ground Truth determinístico inmutable
  datosVerificados: DatosPortadaVerificados;
  // Clase C: Texto redactado por Gemini dentro de los límites factuales
  editorialGemini: TextoEditorialPortada;
  // Opciones de publicación
  mostrarNoticiaDestacada: boolean;
}

/**
 * Fotografía editorial predeterminada verificada de agricultura peruana
 */
export const FOTO_HERO_PREDETERMINADA: FotoEditorialPortada = {
  url: "/images/boletin/hero-agricultor-riego.jpg",
  altText: "Productor agrícola andino realizando labores de riego en valles interandinos",
  descripcion: "Agricultura familiar y manejo del agua en valles interandinos del Perú",
  procedencia: "Registro institucional de campo · Región Sur (Cusco / Puno)",
  credito: "Caja Los Andes",
  licencia: "Archivo fotográfico institucional · Uso editorial autorizado ANDES CLIMA",
  territorio: "Sierra Sur y Valles Interandinos",
  esVerificada: true,
};

/**
 * Fotografía de respaldo para la noticia de coyuntura crítica
 */
export const FOTO_NOTICIA_PREDETERMINADA = {
  url: "/images/escenas/helada.jpg",
  altText: "Escarcha y descenso térmico en el altiplano andino",
  procedencia: "Monitoreo técnico de campo · Altiplano de Puno",
  licencia: "Uso institucional autorizado",
  esVerificada: true,
};

/**
 * Construye el contrato editorial determinístico por defecto a partir de un boletín
 */
export function construirContratoPortada(
  periodoEtiqueta: string,
  fechaEmision: string,
  numeroEdicion = 45,
  rangoInicio = "2026-10-16",
  rangoFin = "2026-10-31"
): PortadaEditorialContract {
  const fuentes: FuenteEditorial[] = [
    {
      nombre: "SENAMHI",
      siglas: "SENAMHI",
      url: "https://www.senamhi.gob.pe/?p=aviso-meteorologico",
      fechaPublicacion: "20/10/2026",
      fechaConsulta: "21/10/2026",
      periodoValidez: "21/10/2026 al 24/10/2026",
      territorio: "Sierra Sur y Centro",
      estadoVerificacion: "VERIFICADO",
    },
    {
      nombre: "Comisión Multisectorial ENFEN",
      siglas: "ENFEN",
      url: "https://enfen.gob.pe/comunicados-oficiales",
      fechaPublicacion: "15/10/2026",
      fechaConsulta: "21/10/2026",
      periodoValidez: "Octubre – Noviembre 2026",
      territorio: "Costa y Mar Peruano",
      estadoVerificacion: "VERIFICADO",
    },
    {
      nombre: "MIDAGRI — SIEA",
      siglas: "MIDAGRI",
      url: "https://siea.midagri.gob.pe/",
      fechaPublicacion: "18/10/2026",
      fechaConsulta: "21/10/2026",
      periodoValidez: "Campaña Agrícola 2026–2027",
      territorio: "Nacional",
      estadoVerificacion: "VERIFICADO",
    },
  ];

  const noticiaDestacada: NoticiaPortada = {
    id: "noticia-destacada-portada-puno",
    categoria: "COYUNTURA CRÍTICA",
    titularOriginal: "Puno madruga con escarcha: el agua empieza a escasear en el altiplano sur",
    resumenFuente:
      "Tres semanas consecutivas sin lluvias significativas dejan los suelos resecos en valles altos y pastos cortos. Técnicos y productores reportan racionamiento de reservorios en comunidades alpaqueras.",
    fuente: {
      nombre: "Nota técnica de campo · Caja Los Andes",
      fechaPublicacion: "Julio – Agosto 2026",
      fechaConsulta: "21/10/2026",
      periodoValidez: "Campaña en curso",
      territorio: "Altiplano de Puno",
      estadoVerificacion: "VERIFICADO",
    },
    imagenUrl: FOTO_NOTICIA_PREDETERMINADA.url,
    imagenProcedencia: FOTO_NOTICIA_PREDETERMINADA.procedencia,
    imagenUsoVerificado: FOTO_NOTICIA_PREDETERMINADA.esVerificada,
    relevanciaAgro: "Demanda racionamiento preventivo de agua y protección de pastos y hatos alpaqueros.",
    mostrarComoDestacada: true,
  };

  const editorialGemini: TextoEditorialPortada = {
    titularPrincipal: "El clima y su impacto en el agro peruano",
    bajadaEditorial:
      "Análisis quincenal, señales de alerta y recomendaciones para productores y asesores de crédito.",
    descripcionPronostico: "Noches frías en sierra sur; lluvias aisladas en sierra central.",
    descripcionCultivos: "Riesgo en papa y pastos en zonas altoandinas.",
    descripcionAlertas: "Heladas en Puno; vientos en sierra central.",
    descripcionRecomendaciones: "Proteger cultivos sensibles y seguir avisos oficiales.",
    resumenNoticiaDestacada: noticiaDestacada.resumenFuente,
  };

  const datosVerificados: DatosPortadaVerificados = {
    numeroEdicion,
    codigoEdicion: `N.° ${numeroEdicion}`,
    periodoEtiqueta,
    subtituloPeriodo: "16 al 31 de octubre",
    fechaEmision,
    rangoPeriodo: {
      inicio: rangoInicio,
      fin: rangoFin,
    },
    indicadoresDisponibles: {
      tminAltiplano: -2.1,
      lluviasSelvaAltaMm: 85.0,
      avanceSiembraNacionalPct: 24.1,
    },
    alertas: [
      { localidad: "Ayaviri", nivel: "Alto", fenomeno: "Heladas meteorológicas", fuente: "SENAMHI" },
      { localidad: "Azángaro", nivel: "Alto", fenomeno: "Heladas meteorológicas", fuente: "SENAMHI" },
      { localidad: "Aucayacu", nivel: "Muy alto", fenomeno: "Lluvias torrenciales", fuente: "SENAMHI" },
    ],
    noticiaDestacada,
    fuentes,
    fotografia: FOTO_HERO_PREDETERMINADA,
    estadoDatos: "VERIFICADO",
  };

  return {
    datosVerificados,
    editorialGemini,
    mostrarNoticiaDestacada: true,
  };
}

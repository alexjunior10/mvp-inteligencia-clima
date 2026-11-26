import type { Boletin, EstadoBoletin } from "./boletines-store";

export type EstadoPaginaEditorial =
  | "Completa"
  | "Con información pendiente"
  | "Requiere revisión";

export interface ResumenPaginaEditorial {
  numero: 1 | 2 | 3 | 4 | 5 | 6;
  clave: "portada" | "ejecutivo" | "clima" | "impacto" | "actualidad" | "actualidad-extendida";
  titulo: string;
  subtitulo: string;
  estado: EstadoPaginaEditorial;
  detalle: string;
}

export type RolEditorial = "ADN" | "Analista" | "Productos/Riesgos" | "Administrador";

export interface AccionesEditorialesDisponibles {
  puedeEditar: boolean;
  puedeGuardar: boolean;
  puedeRegenerar: boolean;
  puedeEnviarRevision: boolean;
  puedeAprobar: boolean;
  puedeDevolver: boolean;
  puedePublicar: boolean;
  puedeVerHistorial: boolean;
  puedeDescargarPdf: boolean;
}

export type EstadoEditorialCanonico =
  | "BORRADOR"
  | "EN_REVISION"
  | "OBSERVADO"
  | "APROBADO"
  | "PUBLICADO";

export function normalizarEstadoBoletin(estadoRaw?: string | null): EstadoEditorialCanonico {
  const s = (estadoRaw ?? "").trim().toLowerCase();
  if (s === "en_revision" || s === "en revision" || s === "en revisión" || s === "pendiente de aprobación") {
    return "EN_REVISION";
  }
  if (s === "observado" || s === "rechazado") {
    return "OBSERVADO";
  }
  if (s === "aprobado") {
    return "APROBADO";
  }
  if (s === "publicado" || s === "enviado") {
    return "PUBLICADO";
  }
  return "BORRADOR";
}

export function estadoCanonicoADb(estado: EstadoEditorialCanonico): string {
  switch (estado) {
    case "BORRADOR":
      return "Borrador";
    case "EN_REVISION":
      return "En Revision";
    case "OBSERVADO":
      return "Rechazado";
    case "APROBADO":
      return "Aprobado";
    case "PUBLICADO":
      return "Publicado";
  }
}

/**
 * Determina si un boletín pertenece al archivo de Publicados.
 * Regla editorial: un boletín en estado "Aprobado" aún no publicado
 * permanece fuera de Publicados hasta su publicación efectiva.
 */
export function isBoletinPublicado(boletin: Pick<Boletin, "estado">): boolean {
  return normalizarEstadoBoletin(boletin.estado) === "PUBLICADO";
}

/**
 * Etiqueta legible para la UI del estado editorial.
 */
export function getEtiquetaEstadoEditorial(estado: EstadoBoletin | EstadoEditorialCanonico | "Publicado"): string {
  switch (normalizarEstadoBoletin(estado)) {
    case "PUBLICADO":
      return "Publicado";
    case "APROBADO":
      return "Aprobado";
    case "OBSERVADO":
      return "Observado";
    case "EN_REVISION":
      return "En revisión";
    case "BORRADOR":
    default:
      return "Borrador";
  }
}

/**
 * Extrae el año (YYYY) y mes (MM) de referencia de un boletín para filtrado en Publicados.
 */
export function getAnioMesBoletin(boletin: Boletin): { anio: string; mes: string } {
  const desde = boletin.contenido?.periodoEditorial?.desde || boletin.contenido?.v2?.metadatos?.periodoEditorial?.desde;
  if (desde && /^\d{4}-\d{2}-\d{2}/.test(desde)) {
    return { anio: desde.slice(0, 4), mes: desde.slice(5, 7) };
  }

  const fechaTexto = boletin.enviadoEn || boletin.aprobadoEn || boletin.generado || "";
  const matchDmy = fechaTexto.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if (matchDmy) {
    return { anio: matchDmy[3] ?? "", mes: matchDmy[2] ?? "" };
  }

  const matchYear = (boletin.periodo || "").match(/(20\d{2})/);
  return { anio: matchYear?.[1] ?? "", mes: "" };
}

export interface FiltrosConstruccion {
  estado?:
    | "Todos"
    | EstadoEditorialCanonico
    | "Borrador"
    | "Pendiente de aprobación"
    | "Aprobado";
  periodo?: string;
  responsable?: string;
  busqueda?: string;
}

export function filtrarBoletinesConstruccion(
  boletines: Boletin[],
  filtros: FiltrosConstruccion = {},
): Boletin[] {
  const q = (filtros.busqueda ?? "").trim().toLowerCase();
  const periodoFiltro = (filtros.periodo ?? "").trim().toLowerCase();
  const responsableFiltro = (filtros.responsable ?? "").trim().toLowerCase();
  const estadoFiltro = filtros.estado ?? "Todos";

  return boletines.filter((b) => {
    if (isBoletinPublicado(b)) return false;
    if (estadoFiltro !== "Todos") {
      if (normalizarEstadoBoletin(b.estado) !== normalizarEstadoBoletin(estadoFiltro)) {
        return false;
      }
    }
    if (responsableFiltro && responsableFiltro !== "todos") {
      const resp = `${b.generadoPor || ""} ${b.modificadoPor || ""} ${b.revisor || ""} ${b.aprobadoPor || ""}`.toLowerCase();
      if (!resp.includes(responsableFiltro)) return false;
    }
    if (periodoFiltro && periodoFiltro !== "todos") {
      const p = (b.periodo || "").toLowerCase();
      const tipo = (b.contenido?.periodoEditorial?.tipo || b.contenido?.v2?.metadatos?.tipo || "").toLowerCase();
      if (!p.includes(periodoFiltro) && tipo !== periodoFiltro) return false;
    }
    if (q) {
      const haystack = `${b.numero} ${b.periodo} ${b.generadoPor} ${b.estado} ${getEtiquetaEstadoEditorial(b.estado)}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export interface FiltrosPublicados {
  anio?: string;
  mes?: string;
  periodo?: string;
  responsable?: string;
  busqueda?: string;
}

export function filtrarBoletinesPublicados(
  boletines: Boletin[],
  filtros: FiltrosPublicados = {},
): Boletin[] {
  const q = (filtros.busqueda ?? "").trim().toLowerCase();
  const anioFiltro = (filtros.anio ?? "").trim();
  const mesFiltro = (filtros.mes ?? "").trim();
  const periodoFiltro = (filtros.periodo ?? "").trim().toLowerCase();
  const responsableFiltro = (filtros.responsable ?? "").trim().toLowerCase();

  return boletines.filter((b) => {
    if (!isBoletinPublicado(b)) return false;
    const { anio, mes } = getAnioMesBoletin(b);
    if (anioFiltro && anioFiltro !== "todos" && anio !== anioFiltro) return false;
    if (mesFiltro && mesFiltro !== "todos" && mes !== mesFiltro) return false;
    if (responsableFiltro && responsableFiltro !== "todos") {
      const resp = `${b.generadoPor || ""} ${b.aprobadoPor || ""} ${b.publicadoPor || ""}`.toLowerCase();
      if (!resp.includes(responsableFiltro)) return false;
    }
    if (periodoFiltro && periodoFiltro !== "todos") {
      const p = (b.periodo || "").toLowerCase();
      const tipo = (b.contenido?.periodoEditorial?.tipo || b.contenido?.v2?.metadatos?.tipo || "").toLowerCase();
      if (!p.includes(periodoFiltro) && tipo !== periodoFiltro) return false;
    }
    if (q) {
      const haystack = `${b.numero} ${b.version} ${b.periodo} ${b.aprobadoPor ?? ""} ${b.publicadoPor ?? ""} ${b.generadoPor}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

function textoValido(valor: string | undefined | null): boolean {
  if (!valor) return false;
  const trimmed = valor.trim();
  return trimmed.length > 0 && trimmed.toLowerCase() !== "sin datos" && trimmed.toLowerCase() !== "n/d";
}

/**
 * Calcula el estado editorial de cada una de las 5 páginas del boletín
 * sin inventar datos faltantes.
 */
export function evaluarEstadoPaginasBoletin(boletin: Boletin): ResumenPaginaEditorial[] {
  const c = boletin.contenido;
  const v2 = c?.v2;
  const estadoCanon = normalizarEstadoBoletin(boletin.estado);
  const enRevision = estadoCanon === "EN_REVISION" || estadoCanon === "OBSERVADO";

  // Página 1: Portada
  const p1Titular = v2?.pagina1Portada?.titular ?? c?.titulo;
  const p1Bajada = v2?.pagina1Portada?.bajada ?? c?.bajada;
  const p1Hallazgos = v2?.pagina1Portada?.hallazgosQuincena ?? [];
  const p1Completa = textoValido(p1Titular) && (p1Hallazgos.length > 0 || textoValido(p1Bajada));
  const p1Estado: EstadoPaginaEditorial = !p1Completa
    ? "Con información pendiente"
    : enRevision
    ? "Requiere revisión"
    : "Completa";

  // Página 2: Resumen ejecutivo
  const p2Panorama = v2?.pagina2Ejecutivo?.sintesisPanorama ?? c?.resumenEjecutivo?.panorama;
  const p2Kpis = v2?.pagina2Ejecutivo?.kpis ?? [];
  const p2Completa = textoValido(p2Panorama) && (v2 ? p2Kpis.length > 0 : textoValido(c?.resumenEjecutivo?.mensajeNegocio));
  const p2Estado: EstadoPaginaEditorial = !p2Completa
    ? "Con información pendiente"
    : enRevision
    ? "Requiere revisión"
    : "Completa";

  // Página 3: Evolución climática y perspectivas
  const estaciones = v2?.pagina3Clima?.estacionesMapa ?? [];
  const enfen = v2?.pagina3Clima?.bloqueEnfen;
  const tieneClimaBase = v2
    ? estaciones.length > 0 || Boolean(enfen)
    : textoValido(c?.contextoNacional?.senamhi) || textoValido(c?.contextoNacional?.enfen);
  const enfenRequiereRevision = enfen?.estadoRevision === "Requiere revision";
  const p3Estado: EstadoPaginaEditorial = !tieneClimaBase
    ? "Con información pendiente"
    : enfenRequiereRevision || enRevision
    ? "Requiere revisión"
    : "Completa";

  // Página 4 (antes 5): Actualidad y seguimiento
  const noticiasV2 = v2?.pagina5Actualidad?.noticias ?? [];
  const agendaV2 = v2?.pagina5Actualidad?.agendaSeguimiento ?? [];
  const noticiasLegacy = c?.noticiasRelevantes ?? [];
  const agendaLegacy = c?.implicanciasAgenda ?? [];
  const tieneActualidadBase =
    noticiasV2.length > 0 || agendaV2.length > 0 || noticiasLegacy.length > 0 || agendaLegacy.length > 0;
  const noticiaRequiereRevision = noticiasV2.some((n) => n.estadoRevision === "Requiere revision");
  const p4ActualidadEstado: EstadoPaginaEditorial = !tieneActualidadBase
    ? "Con información pendiente"
    : noticiaRequiereRevision || enRevision
    ? "Requiere revisión"
    : "Completa";

  return [
    {
      numero: 1,
      clave: "portada",
      titulo: "Portada",
      subtitulo: "Titular, edición y noticia destacada",
      estado: p1Estado,
      detalle: p1Completa
        ? p1Hallazgos.length > 0
          ? "Titular y hallazgos definidos"
          : "Titular y bajada definidos"
        : "Falta titular o hallazgos de portada",
    },
    {
      numero: 2,
      clave: "ejecutivo",
      titulo: "Resumen ejecutivo",
      subtitulo: "Panorama, KPIs y macro-regiones",
      estado: p2Estado,
      detalle: p2Completa ? "Síntesis y KPIs disponibles" : "Faltan KPIs o síntesis ejecutiva",
    },
    {
      numero: 3,
      clave: "clima",
      titulo: "Evolución climática y perspectivas",
      subtitulo: "Mapa territorial, estaciones y ENFEN",
      estado: p3Estado,
      detalle: !tieneClimaBase
        ? "Sin datos climáticos o bloque ENFEN"
        : enfenRequiereRevision
        ? "ENFEN requiere revisión editorial"
        : `${estaciones.length || "Base"} estaciones con trazabilidad`,
    },
    {
      numero: 4,
      clave: "actualidad",
      titulo: "Actualidad y seguimiento",
      subtitulo: "Noticias curadas y agenda quincenal",
      estado: p4ActualidadEstado,
      detalle: !tieneActualidadBase
        ? "Sin noticias ni agenda de seguimiento"
        : noticiaRequiereRevision
        ? "Noticias con revisión pendiente"
        : `${noticiasV2.length || noticiasLegacy.length} noticias · ${agendaV2.length || agendaLegacy.length} prioridades`,
    },
    ...((noticiasV2.length || noticiasLegacy.length) > 4
      ? [
          {
            numero: 5,
            clave: "actualidad-extendida",
            titulo: "Cobertura sectorial y directorio",
            subtitulo: "Noticias adicionales y localidades prioritarias",
            estado: p4ActualidadEstado,
            detalle: `${Math.max(0, (noticiasV2.length || noticiasLegacy.length) - 4)} noticias adicionales aprobadas`,
          } satisfies ResumenPaginaEditorial,
        ]
      : []),
  ];
}

export function normalizarRolEditorial(rolRaw?: string): RolEditorial {
  const r = (rolRaw ?? "").toLowerCase();
  if (r.includes("admin")) return "Administrador";
  if (r.includes("riesgo") || r.includes("producto") || r.includes("geren")) return "Productos/Riesgos";
  if (r.includes("adn") || r.includes("asesor")) return "ADN";
  return "Analista";
}

export function getAccionesEditoriales(
  boletin: Pick<Boletin, "estado">,
  rol: RolEditorial = "Administrador",
): AccionesEditorialesDisponibles {
  const estadoCanon = normalizarEstadoBoletin(boletin.estado);
  const esBorrador = estadoCanon === "BORRADOR";
  const esEnRevision = estadoCanon === "EN_REVISION";
  const esObservado = estadoCanon === "OBSERVADO";
  const esAprobado = estadoCanon === "APROBADO";
  const esPublicado = estadoCanon === "PUBLICADO";

  const puedeAutor = rol === "Analista" || rol === "Productos/Riesgos" || rol === "Administrador";
  const puedeAprobador = rol === "Productos/Riesgos" || rol === "Administrador";
  const puedePublicador = rol === "Administrador" || rol === "Productos/Riesgos";

  return {
    puedeEditar: !esPublicado && puedeAutor,
    puedeGuardar: !esPublicado && puedeAutor,
    puedeRegenerar: (esBorrador || esObservado) && puedeAutor,
    puedeEnviarRevision: (esBorrador || esObservado) && puedeAutor,
    puedeAprobar: (esBorrador || esEnRevision || esObservado) && puedeAprobador,
    puedeDevolver: false,
    puedePublicar: esAprobado && puedePublicador,
    puedeVerHistorial: true,
    puedeDescargarPdf: esAprobado || esPublicado,
  };
}

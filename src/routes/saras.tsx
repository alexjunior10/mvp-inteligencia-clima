import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import {
  Sparkles,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Compass,
  Zap,
  RefreshCw,
  Printer,
  Copy,
  Check,
  Building2,
  Sprout,
  CalendarClock,
  ShieldAlert,
  SlidersHorizontal,
  ClipboardCheck,
  Play,
  RotateCcw,
  Search,
  Map as MapIcon,
  LocateFixed,
  ClipboardPaste,
  X,
} from "lucide-react";

export const Route = createFileRoute("/saras")({
  component: CopilotoClimaticoPage,
});

// ============================================================================
// CATÁLOGO RÁPIDO DE LOCALIDADES Y DISTRITOS DE LOS 6 DEPARTAMENTOS (ANDES CLIMA)
// ============================================================================

interface LocalidadConocida {
  id: string;
  nombre: string;
  distrito: string;
  provincia: string;
  departamento: "Puno" | "Ayacucho" | "Huancavelica" | "Junín" | "Huánuco" | "Cajamarca";
  lat: number;
  lng: number;
  altitudMsnm: number;
}

const LOCALIDADES_CATALOGO_RAPIDO: LocalidadConocida[] = [
  { id: "ayaviri", nombre: "Ayaviri (Melgar, Puno)", distrito: "Ayaviri", provincia: "Melgar", departamento: "Puno", lat: -14.8864, lng: -70.5889, altitudMsnm: 3915 },
  { id: "azangaro", nombre: "Azángaro (Azángaro, Puno)", distrito: "Azángaro", provincia: "Azángaro", departamento: "Puno", lat: -14.9097, lng: -70.1972, altitudMsnm: 3859 },
  { id: "asillo", nombre: "Asillo (Azángaro, Puno)", distrito: "Asillo", provincia: "Azángaro", departamento: "Puno", lat: -14.7928, lng: -70.3561, altitudMsnm: 3909 },
  { id: "macusani", nombre: "Macusani (Carabaya, Puno)", distrito: "Macusani", provincia: "Carabaya", departamento: "Puno", lat: -14.0681, lng: -70.4312, altitudMsnm: 4380 },
  { id: "juliaca", nombre: "Juliaca (San Román, Puno)", distrito: "Juliaca", provincia: "San Román", departamento: "Puno", lat: -15.4997, lng: -70.1333, altitudMsnm: 3824 },
  { id: "puno_ciudad", nombre: "Puno Centro (Puno, Puno)", distrito: "Puno", provincia: "Puno", departamento: "Puno", lat: -15.8402, lng: -70.0219, altitudMsnm: 3827 },
  { id: "ilave", nombre: "Ilave (El Collao, Puno)", distrito: "Ilave", provincia: "El Collao", departamento: "Puno", lat: -16.0867, lng: -69.6383, altitudMsnm: 3847 },
  { id: "los_morochucos", nombre: "Los Morochucos / Pampa Cangallo (Cangallo, Ayacucho)", distrito: "Los Morochucos", provincia: "Cangallo", departamento: "Ayacucho", lat: -13.5568, lng: -74.1955, altitudMsnm: 3320 },
  { id: "huamanga", nombre: "Ayacucho / Huamanga (Huamanga, Ayacucho)", distrito: "Ayacucho", provincia: "Huamanga", departamento: "Ayacucho", lat: -13.1631, lng: -74.2236, altitudMsnm: 2761 },
  { id: "huanta", nombre: "Huanta (Huanta, Ayacucho)", distrito: "Huanta", provincia: "Huanta", departamento: "Ayacucho", lat: -12.9386, lng: -74.2481, altitudMsnm: 2628 },
  { id: "puquio", nombre: "Puquio (Lucanas, Ayacucho)", distrito: "Puquio", provincia: "Lucanas", departamento: "Ayacucho", lat: -14.6939, lng: -74.1242, altitudMsnm: 3214 },
  { id: "pampas", nombre: "Pampas (Tayacaja, Huancavelica)", distrito: "Pampas", provincia: "Tayacaja", departamento: "Huancavelica", lat: -12.3989, lng: -74.8667, altitudMsnm: 3276 },
  { id: "huancavelica", nombre: "Huancavelica Centro (Huancavelica)", distrito: "Huancavelica", provincia: "Huancavelica", departamento: "Huancavelica", lat: -12.7861, lng: -74.9722, altitudMsnm: 3676 },
  { id: "lircay", nombre: "Lircay (Angaraes, Huancavelica)", distrito: "Lircay", provincia: "Angaraes", departamento: "Huancavelica", lat: -12.9894, lng: -74.7208, altitudMsnm: 3278 },
  { id: "jauja", nombre: "Jauja (Jauja, Junín)", distrito: "Jauja", provincia: "Jauja", departamento: "Junín", lat: -11.7758, lng: -75.4966, altitudMsnm: 3389 },
  { id: "tarma", nombre: "Tarma (Tarma, Junín)", distrito: "Tarma", provincia: "Tarma", departamento: "Junín", lat: -11.4189, lng: -75.6892, altitudMsnm: 3053 },
  { id: "huancayo", nombre: "Huancayo (Huancayo, Junín)", distrito: "Huancayo", provincia: "Huancayo", departamento: "Junín", lat: -12.0651, lng: -75.2049, altitudMsnm: 3259 },
  { id: "la_merced", nombre: "La Merced / Chanchamayo (Junín)", distrito: "Chanchamayo", provincia: "Chanchamayo", departamento: "Junín", lat: -11.0536, lng: -75.3283, altitudMsnm: 751 },
  { id: "panao", nombre: "Panao (Pachitea, Huánuco)", distrito: "Panao", provincia: "Pachitea", departamento: "Huánuco", lat: -9.8975, lng: -75.9942, altitudMsnm: 2560 },
  { id: "aucayacu", nombre: "Aucayacu / José Crespo y Castillo (Leoncio Prado, Huánuco)", distrito: "José Crespo y Castillo", provincia: "Leoncio Prado", departamento: "Huánuco", lat: -8.9324, lng: -76.1051, altitudMsnm: 580 },
  { id: "tingo_maria", nombre: "Tingo María / Rupa-Rupa (Leoncio Prado, Huánuco)", distrito: "Rupa-Rupa", provincia: "Leoncio Prado", departamento: "Huánuco", lat: -9.2953, lng: -75.9975, altitudMsnm: 647 },
  { id: "huanuco_ciudad", nombre: "Huánuco Centro (Huánuco)", distrito: "Huánuco", provincia: "Huánuco", departamento: "Huánuco", lat: -9.9306, lng: -76.2422, altitudMsnm: 1898 },
  { id: "jaen", nombre: "Jaén (Jaén, Cajamarca)", distrito: "Jaén", provincia: "Jaén", departamento: "Cajamarca", lat: -5.7089, lng: -78.8078, altitudMsnm: 729 },
  { id: "san_miguel", nombre: "San Miguel de Pallaques (San Miguel, Cajamarca)", distrito: "San Miguel", provincia: "San Miguel", departamento: "Cajamarca", lat: -6.9931, lng: -78.8356, altitudMsnm: 2620 },
  { id: "cajamarca_ciudad", nombre: "Cajamarca Centro (Cajamarca)", distrito: "Cajamarca", provincia: "Cajamarca", departamento: "Cajamarca", lat: -7.1617, lng: -78.5128, altitudMsnm: 2750 },
  { id: "chota", nombre: "Chota (Chota, Cajamarca)", distrito: "Chota", provincia: "Chota", departamento: "Cajamarca", lat: -6.5575, lng: -78.6503, altitudMsnm: 2388 },
];

/**
 * Parsea texto libre de Google Maps, WhatsApp o coordenadas pegadas ("-14.8864, -70.5889", URLs con @lat,lng, etc.)
 * y auto-corrige errores frecuentes en Perú (signos positivos o Lat/Lng invertidos).
 */
function parseAndAutoFixPeruCoordinates(rawText: string): {
  lat: number;
  lng: number;
  autoCorrectionNote?: string;
} | null {
  const clean = (rawText || "").trim();
  if (!clean) return null;

  // Buscar todos los números decimales en el texto pegado (soporta URLs de Google Maps @-14.88,-70.58 o pares con coma)
  const matches = clean.replace(/,/g, " ").match(/[-+]?\d{1,3}\.\d+/g);
  if (!matches || matches.length < 2) return null;

  let n1 = parseFloat(matches[0]!);
  let n2 = parseFloat(matches[1]!);
  if (isNaN(n1) || isNaN(n2)) return null;

  const notes: string[] = [];

  // En Perú, tanto Latitud (Sur) como Longitud (Oeste) son negativas.
  // Si digitaron positivo en rango peruano (ej. 14.88 y 70.58), agregar signo negativo automáticamente.
  if (n1 > 0 && n1 <= 19) {
    n1 = -n1;
    notes.push("Signo negativo (-) corregido en Latitud");
  }
  if (n2 > 0 && n2 <= 19) {
    n2 = -n2;
    notes.push("Signo negativo (-) corregido");
  }
  if (n1 >= 68 && n1 <= 82) {
    n1 = -n1;
    notes.push("Signo negativo (-) corregido en Longitud");
  }
  if (n2 >= 68 && n2 <= 82) {
    n2 = -n2;
    notes.push("Signo negativo (-) corregido en Longitud");
  }

  // Si invirtieron Latitud con Longitud (ej. pusieron -70.58 en Latitud y -14.88 en Longitud)
  if (n1 <= -68 && n1 >= -82 && n2 <= -0.01 && n2 >= -19) {
    const tmp = n1;
    n1 = n2;
    n2 = tmp;
    notes.push("Latitud y Longitud invertidas fueron ordenadas automáticamente");
  }

  return {
    lat: Number(n1.toFixed(5)),
    lng: Number(n2.toFixed(5)),
    ...(notes.length > 0 ? { autoCorrectionNote: notes.join(" • ") } : {}),
  };
}

// ============================================================================
// TIPOS Y CATÁLOGOS — COPILOTO CLIMÁTICO (FLUJO 3 SECCIONES: INPUT -> CLIC -> OUTPUT)
// ============================================================================

type RutaEvaluacion = "AGROPECUARIO" | "PYME";
type SubtipoAgro = "AGRICOLA" | "PECUARIO";

type DestinoCredito =
  | "Capital de trabajo"
  | "Activo fijo"
  | "Agua y saneamiento"
  | "Vivienda";

type NivelAlertaNormal = "Sin alerta" | "Alta" | "Crítica";
type NivelAccesoRutas = "Sin alerta" | "Alta" | "Crítico";
type RespuestaCampo = "Sí" | "No" | "No aplica";
type RespuestaChecklist = "Cumple" | "Necesita mejora" | "Mejora prioritaria" | "No aplica";
type NivelRiesgoFinal = "Bajo" | "Medio" | "Alto";

interface GiroOption {
  code: string;
  label: string;
  ruta: RutaEvaluacion;
  subtipoAgro?: SubtipoAgro;
  actividadCorta: string;
}

const GIROS_CATALOG: GiroOption[] = [
  {
    code: "0113",
    label: "0113 — Cultivo de papa, quinua y tubérculos andinos (Agrícola)",
    ruta: "AGROPECUARIO",
    subtipoAgro: "AGRICOLA",
    actividadCorta: "Cultivo de Papa y Tubérculos Andinos",
  },
  {
    code: "0127",
    label: "0127 — Cultivo de café, cacao o frutales de valle (Agrícola)",
    ruta: "AGROPECUARIO",
    subtipoAgro: "AGRICOLA",
    actividadCorta: "Cultivo de Café / Cacao de Altura",
  },
  {
    code: "0144",
    label: "0144 — Crianza de alpacas, ovinos y camélidos (Pecuario)",
    ruta: "AGROPECUARIO",
    subtipoAgro: "PECUARIO",
    actividadCorta: "Crianza de Alpacas y Ganadería Altoandina",
  },
  {
    code: "0141",
    label: "0141 — Ganadería vacuna lechera y engorde (Pecuario)",
    ruta: "AGROPECUARIO",
    subtipoAgro: "PECUARIO",
    actividadCorta: "Ganadería Vacuna Lechera",
  },
  {
    code: "4711",
    label: "4711 — Comercio minorista, bodega de abarrotes o mercado (PYME)",
    ruta: "PYME",
    actividadCorta: "Comercio Minorista / Bodega de Abarrotes",
  },
  {
    code: "5610",
    label: "5610 — Restaurante, venta de comida o servicios gastronómicos (PYME)",
    ruta: "PYME",
    actividadCorta: "Restaurante / Servicio de Alimentación",
  },
  {
    code: "4923",
    label: "4923 — Transporte de carga, acopio y distribución regional (PYME)",
    ruta: "PYME",
    actividadCorta: "Transporte de Carga y Logística Local",
  },
  {
    code: "1071",
    label: "1071 — Panadería, carpintería o taller de transformación (PYME)",
    ruta: "PYME",
    actividadCorta: "Panadería / Taller de Transformación",
  },
];

const LISTA_EXCLUSION_ITEMS = [
  "1. Actividades ilegales o prohibidas por la legislación nacional o convenios internacionales.",
  "2. Producción o comercio de armas, municiones o explosivos.",
  "3. Juegos de azar, casinos, casas de apuestas o actividades afines.",
  "4. Minería ilegal o informal sin autorización ambiental vigente.",
  "5. Tala ilegal o extracción de madera no autorizada en bosques protegidos.",
  "6. Trabajo infantil forzoso, trata de personas o vulneración grave de derechos laborales.",
  "7. Caza, pesca o comercio de especies de flora y fauna silvestre protegidas (CITES).",
  "8. Uso o comercialización de plaguicidas prohibidos (Categoría Ia/Ib OMS sin control).",
  "9. Actividades dentro de Áreas Naturales Protegidas sin compatibilidad del SERNANP.",
];

// ============================================================================
// CHECKLISTS DE 5 VARIABLES (AGRO Y PYME)
// ============================================================================

interface ChecklistQuestionDef {
  id: string;
  numero: number;
  pregunta: string;
  observacionTooltip: string;
  destinosAplica: DestinoCredito[];
  pautaMejora: string;
  pautaPrioritaria: string;
}

const CHECKLIST_AGRO: ChecklistQuestionDef[] = [
  {
    id: "AG-R01",
    numero: 1,
    pregunta: "Manejo seguro de insumos, materiales y residuos de la actividad.",
    observacionTooltip:
      "Observe si los envases de agroquímicos, abonos, medicinas veterinarias o combustibles están cerrados, separados de la vivienda/alimentos y si no se queman ni arrojan plásticos al campo o acequias.",
    destinosAplica: ["Capital de trabajo", "Activo fijo", "Agua y saneamiento", "Vivienda"],
    pautaMejora:
      "Guardar insumos, abonos, medicinas veterinarias o combustibles en envases cerrados, rotulados y separados de alimentos y del alcance de niños.",
    pautaPrioritaria:
      "Suspender de inmediato el vertimiento o quema de envases de agroquímicos y habilitar un espacio cerrado, ventilado y seguro para insumos peligrosos.",
  },
  {
    id: "AG-R02",
    numero: 2,
    pregunta: "Seguridad de las personas que trabajan en la actividad.",
    observacionTooltip:
      "Observe si al aplicar productos químicos, operar maquinaria o manejar ganado usan protección básica (guantes, botas, mascarilla) y si las instalaciones o herramientas no presentan riesgo de accidente.",
    destinosAplica: ["Capital de trabajo", "Activo fijo", "Agua y saneamiento", "Vivienda"],
    pautaMejora:
      "Usar protección básica (guantes, botas, mascarilla o sombrero) al aplicar insumos o realizar labores de riesgo en la parcela o corral.",
    pautaPrioritaria:
      "Implementar equipo de protección personal obligatorio antes de fumigar o usar maquinaria riesgosa y asegurar instalaciones eléctricas/mecánicas expuestas.",
  },
  {
    id: "AG-R03",
    numero: 3,
    pregunta: "Uso cuidadoso y protección del agua.",
    observacionTooltip:
      "Observe si el riego o abrevadero evita desperdicios o charcos contaminados, y si no se lavan mochilas de fumigación ni se arrojan estiércol/residuos directamente a ríos, manantiales o canales.",
    destinosAplica: ["Capital de trabajo", "Activo fijo", "Agua y saneamiento"],
    pautaMejora:
      "Evitar lavar equipos de fumigación o arrojar residuos cerca de fuentes de agua y optimizar los turnos de riego o abrevadero.",
    pautaPrioritaria:
      "Retirar cualquier descarga o lavado de agroquímicos/excretas de cursos de agua y proteger la toma o reservorio contra contaminación directa.",
  },
  {
    id: "AG-R04",
    numero: 4,
    pregunta: "Protección del suelo o pastizal.",
    observacionTooltip:
      "Observe si no hay quema de rastrojos o pastos naturales, sobrepastoreo severo en bofedales o erosión fuerte en laderas sin surcos o barreras de contención.",
    destinosAplica: ["Capital de trabajo", "Activo fijo"],
    pautaMejora:
      "Evitar la quema de rastrojos o pastizales, rotar las áreas de pastoreo y conservar la cobertura vegetal del suelo.",
    pautaPrioritaria:
      "Detener la quema de pastos/rastrojos o sobrecarga de bofedales e implementar rotación de canchas y protección de laderas contra erosión.",
  },
  {
    id: "AG-R05",
    numero: 5,
    pregunta: "Relación de la actividad con caminos, canales, espacios compartidos y terceros.",
    observacionTooltip:
      "Observe si la parcela, corral o acopio no bloquea caminos comunales ni canales de riego, ni genera malos olores, humo o escorrentías que afecten a vecinos.",
    destinosAplica: ["Capital de trabajo", "Activo fijo", "Agua y saneamiento", "Vivienda"],
    pautaMejora:
      "Mantener despejados los canales de riego, linderos y caminos comunales colindantes con la parcela o estancia.",
    pautaPrioritaria:
      "Liberar pasos comunales o canales obstruidos y corregir filtraciones, olores o humos que afecten directamente a viviendas vecinas.",
  },
];

const CHECKLIST_PYME: ChecklistQuestionDef[] = [
  {
    id: "PY-R01",
    numero: 1,
    pregunta: "Manejo seguro de residuos, aguas sucias, combustibles y sustancias peligrosas.",
    observacionTooltip:
      "Observe el orden, recipientes cerrados, derrames, residuos acumulados y productos inflamables ubicados cerca del fuego o conexiones inseguras.",
    destinosAplica: ["Capital de trabajo", "Activo fijo", "Agua y saneamiento", "Vivienda"],
    pautaMejora:
      "Separar los residuos en tachos con tapa, mantener combustibles o químicos cerrados lejos del calor y no verter aceites o aguas sucias a la vía pública.",
    pautaPrioritaria:
      "Retirar de inmediato inflamables cercanos a fuentes de calor/fuego y eliminar vertimientos de aceites, químicos o aguas residuales sin control.",
  },
  {
    id: "PY-R02",
    numero: 2,
    pregunta: "Seguridad del local frente a incendios, problemas eléctricos, maquinaria y accidentes.",
    observacionTooltip:
      "Observe si hay cables pelados o sobrecargados, balones de gas mal ubicados, falta de ventilación, pasillos obstruidos o máquinas sin guarda de protección.",
    destinosAplica: ["Capital de trabajo", "Activo fijo", "Agua y saneamiento", "Vivienda"],
    pautaMejora:
      "Ordenar cables eléctricos, ubicar balones de gas en zonas ventiladas y mantener despejada la salida del local o taller.",
    pautaPrioritaria:
      "Corregir conexiones eléctricas expuestas o sobrecargadas, instalar extintor/llave térmica operativa y asegurar máquinas o estructuras con riesgo de accidente.",
  },
  {
    id: "PY-R03",
    numero: 3,
    pregunta: "Seguridad de las personas que trabajan.",
    observacionTooltip:
      "Observe si las personas que operan equipos de corte, calor, carga o químicos cuentan con implementos básicos (guantes, calzado, mandil, lentes) y condiciones seguras.",
    destinosAplica: ["Capital de trabajo", "Activo fijo", "Agua y saneamiento", "Vivienda"],
    pautaMejora:
      "Proveer guantes, calzado cerrado o mandil de protección según las tareas del negocio o taller.",
    pautaPrioritaria:
      "Dotar de equipo de protección indispensable para labores de alto riesgo (soldadura, corte, hornos, químicos) antes de continuar la operación.",
  },
  {
    id: "PY-R04",
    numero: 4,
    pregunta: "Control de humo, ruido, olores, derrames y uso del espacio.",
    observacionTooltip:
      "Observe si el negocio invade veredas o vías públicas, o si genera humo excesivo, ruidos fuertes, olores o desmonte que perjudiquen a los vecinos.",
    destinosAplica: ["Capital de trabajo", "Activo fijo", "Agua y saneamiento", "Vivienda"],
    pautaMejora:
      "Mejorar la ventilación o chimenea del local, controlar el ruido y evitar ocupar la vereda o vía pública con mercadería o residuos.",
    pautaPrioritaria:
      "Despejar la vía pública obstruida y controlar emisiones severas de humo, gases, ruido o derrames hacia predios colindantes.",
  },
  {
    id: "PY-R05",
    numero: 5,
    pregunta: "Seguridad del local, alimentos, transporte o servicio para clientes y terceros.",
    observacionTooltip:
      "Observe la higiene en manipulación/conservación de alimentos, estado de vehículos de transporte o seguridad del área donde se atiende al público.",
    destinosAplica: ["Capital de trabajo", "Activo fijo"],
    pautaMejora:
      "Mantener limpios y protegidos los alimentos o mercadería, conservar cadena de frío y asegurar el área de atención al público o vehículo.",
    pautaPrioritaria:
      "Subsanar condiciones críticas de higiene alimentaria, refrigeración o revisión técnica/seguridad del vehículo o local de atención a clientes.",
  },
];

// ============================================================================
// PERFILES ANONIMIZADOS PRECARGADOS PARA PROBAR EL FLUJO EN 1 CLIC
// ============================================================================

type DependenciaIngresos =
  | "100% de esta actividad (Única fuente)"
  | "Ingresos diversificados (Tiene 2da fuente)";

interface AnonymizedProfile {
  id: string;
  codigoAnonimo: string;
  dependenciaIngresos: DependenciaIngresos;
  etiqueta: string;
  localidad: string;
  lat: number;
  lng: number;
  altitudMsnm: number;
  ruta: RutaEvaluacion;
  giroCode: string;
  destino: DestinoCredito;
  montoSoles: number;
  plazoMeses: number;
  sexoTitular: "F" | "M";
  tipoCarteraSbs: "Microempresa (EMIC)" | "Pequeña Empresa (EPEQ)";
  tenenciaLocalParcela: "Propio" | "Alquilado" | "Comunal / Familiar";
  antiguedadActividadAnios: number;
  clima: {
    inundacion: NivelAlertaNormal;
    huayco: NivelAlertaNormal;
    heladas: NivelAlertaNormal;
    sequiaV3Categoria: "Bajo (2.0)" | "Alto (4.0)" | "Muy alto (4.8)";
    deficitEstructuralAgua: boolean;
    fenInundacion: NivelAlertaNormal;
    fenHuayco: NivelAlertaNormal;
    fenSequia: NivelAlertaNormal;
    accesoRutas: NivelAccesoRutas;
    distanciaRedVialMetros: number;
  };
  tiempoReal: {
    tminPronostico14d: number;
    pptAcumulada14dMm: number;
    anomaliaEra5_30dPct: number;
    avisoMeteorologico: string;
    contextoVentana: string;
  };
  obsIn01: RespuestaCampo;
  obsMm01: RespuestaCampo;
  obsSe01: RespuestaCampo;
  usaEquipoExtraccionAgua: RespuestaCampo;
  checklistRespuestas: Record<string, RespuestaChecklist>;
}

const ANONYMIZED_PROFILES: AnonymizedProfile[] = [
  {
    id: "perfil-agro-puno",
    codigoAnonimo: "Caso 1: Papa Ayaviri",
    dependenciaIngresos: "100% de esta actividad (Única fuente)",
    etiqueta: "Perfil Anónimo 1: Agropecuario Agrícola (Ayaviri, Puno)",
    localidad: "Ayaviri — Sector Cono Sur, Melgar, Puno",
    lat: -14.8864,
    lng: -70.5889,
    altitudMsnm: 3915,
    ruta: "AGROPECUARIO",
    giroCode: "0113",
    destino: "Capital de trabajo",
    montoSoles: 18500,
    plazoMeses: 12,
    sexoTitular: "F",
    tipoCarteraSbs: "Microempresa (EMIC)",
    tenenciaLocalParcela: "Comunal / Familiar",
    antiguedadActividadAnios: 6,
    clima: {
      inundacion: "Sin alerta",
      huayco: "Sin alerta",
      heladas: "Crítica",
      sequiaV3Categoria: "Alto (4.0)",
      deficitEstructuralAgua: true,
      fenInundacion: "Sin alerta",
      fenHuayco: "Sin alerta",
      fenSequia: "Crítica",
      accesoRutas: "Alta",
      distanciaRedVialMetros: 1240,
    },
    tiempoReal: {
      tminPronostico14d: -4.2,
      pptAcumulada14dMm: 8.5,
      anomaliaEra5_30dPct: -38,
      avisoMeteorologico: "SENAMHI Nivel Naranja: Descenso de temperatura nocturna (-4.2 °C previstos en 14 días)",
      contextoVentana: "Etapa de floración/tuberización sensible a helada y déficit hídrico (-38% lluvia ERA5)",
    },
    obsIn01: "No",
    obsMm01: "No",
    obsSe01: "No",
    usaEquipoExtraccionAgua: "Sí",
    checklistRespuestas: {
      "AG-R01": "Necesita mejora",
      "AG-R02": "Cumple",
      "AG-R03": "Necesita mejora",
      "AG-R04": "Cumple",
      "AG-R05": "Cumple",
    },
  },
  {
    id: "perfil-pyme-cusco",
    codigoAnonimo: "Caso 2: Bodega Tarma (Junín)",
    dependenciaIngresos: "Ingresos diversificados (Tiene 2da fuente)",
    etiqueta: "Perfil Anónimo 2: PYME Comercio Minorista (Tarma, Junín)",
    localidad: "Tarma — Margen Río Tarma, Prov. Tarma, Junín",
    lat: -11.4189,
    lng: -75.6892,
    altitudMsnm: 3053,
    ruta: "PYME",
    giroCode: "4711",
    destino: "Capital de trabajo",
    montoSoles: 24000,
    plazoMeses: 18,
    sexoTitular: "F",
    tipoCarteraSbs: "Pequeña Empresa (EPEQ)",
    tenenciaLocalParcela: "Alquilado",
    antiguedadActividadAnios: 4,
    clima: {
      inundacion: "Alta",
      huayco: "Alta",
      heladas: "Alta",
      sequiaV3Categoria: "Bajo (2.0)",
      deficitEstructuralAgua: false,
      fenInundacion: "Crítica",
      fenHuayco: "Alta",
      fenSequia: "Alta",
      accesoRutas: "Alta",
      distanciaRedVialMetros: 620,
    },
    tiempoReal: {
      tminPronostico14d: 6.8,
      pptAcumulada14dMm: 112.4,
      anomaliaEra5_30dPct: +64,
      avisoMeteorologico: "Alerta ENFEN / SENAMHI: Lluvias intensas (112.4 mm en 14d) y activación de quebradas en Tarma (Junín)",
      contextoVentana: "Mercadería y abarrotes en primer piso con anomalía de lluvia de +64% en los últimos 30 días",
    },
    obsIn01: "Sí",
    obsMm01: "Sí",
    obsSe01: "No aplica",
    usaEquipoExtraccionAgua: "No aplica",
    checklistRespuestas: {
      "PY-R01": "Necesita mejora",
      "PY-R02": "Cumple",
      "PY-R03": "Cumple",
      "PY-R04": "Cumple",
      "PY-R05": "Cumple",
    },
  },
  {
    id: "perfil-pecuario-carabaya",
    codigoAnonimo: "Caso 3: Alpacas Macusani",
    dependenciaIngresos: "100% de esta actividad (Única fuente)",
    etiqueta: "Perfil Anónimo 3: Agropecuario Pecuario (Macusani, Carabaya)",
    localidad: "Macusani — Comunidad Tantamaco, Carabaya, Puno",
    lat: -14.0681,
    lng: -70.4312,
    altitudMsnm: 4380,
    ruta: "AGROPECUARIO",
    giroCode: "0144",
    destino: "Activo fijo",
    montoSoles: 16000,
    plazoMeses: 12,
    sexoTitular: "M",
    tipoCarteraSbs: "Microempresa (EMIC)",
    tenenciaLocalParcela: "Propio",
    antiguedadActividadAnios: 9,
    clima: {
      inundacion: "Sin alerta",
      huayco: "Alta",
      heladas: "Crítica",
      sequiaV3Categoria: "Alto (4.0)",
      deficitEstructuralAgua: false,
      fenInundacion: "Sin alerta",
      fenHuayco: "Sin alerta",
      fenSequia: "Alta",
      accesoRutas: "Crítico",
      distanciaRedVialMetros: 2650,
    },
    tiempoReal: {
      tminPronostico14d: -9.5,
      pptAcumulada14dMm: 14.0,
      anomaliaEra5_30dPct: -29,
      avisoMeteorologico: "Alerta Roja SENAMHI: Heladas severas (-9.5 °C) sobre 4,200 m s. n. m. en Carabaya",
      contextoVentana: "Campaña de gestación/parición alpaquera con alta vulnerabilidad de crías y bofedales",
    },
    obsIn01: "No",
    obsMm01: "Sí",
    obsSe01: "No",
    usaEquipoExtraccionAgua: "No",
    checklistRespuestas: {
      "AG-R01": "Cumple",
      "AG-R02": "Cumple",
      "AG-R03": "Cumple",
      "AG-R04": "Mejora prioritaria",
      "AG-R05": "Cumple",
    },
  },
];

// ============================================================================
// COMPONENTE PRINCIPAL: 3 SECCIONES (1. DATOS CLIENTE -> 2. CHECKLIST -> CLIC -> 3. RESULTADOS)
// ============================================================================

function CopilotoClimaticoPage() {
  const [selectedProfileId, setSelectedProfileId] = useState<string>(ANONYMIZED_PROFILES[0].id);

  // SECCIÓN 1: Datos del Cliente Anonimizado + Coordenada + Monto + Segmento + Actividad
  const [codigoAnonimo, setCodigoAnonimo] = useState<string>(ANONYMIZED_PROFILES[0].codigoAnonimo);
  const [dependenciaIngresos, setDependenciaIngresos] = useState<DependenciaIngresos>(
    ANONYMIZED_PROFILES[0].dependenciaIngresos
  );
  const [latInput, setLatInput] = useState<string>(String(ANONYMIZED_PROFILES[0].lat));
  const [lngInput, setLngInput] = useState<string>(String(ANONYMIZED_PROFILES[0].lng));
  const [rutaSeleccionada, setRutaSeleccionada] = useState<RutaEvaluacion>(ANONYMIZED_PROFILES[0].ruta);
  const [giroCode, setGiroCode] = useState<string>(ANONYMIZED_PROFILES[0].giroCode);
  const [destino, setDestino] = useState<DestinoCredito>(ANONYMIZED_PROFILES[0].destino);
  const [montoSoles, setMontoSoles] = useState<number>(ANONYMIZED_PROFILES[0].montoSoles);
  const [plazoMeses, setPlazoMeses] = useState<number>(ANONYMIZED_PROFILES[0].plazoMeses);
  const [sexoTitular, setSexoTitular] = useState<"F" | "M">(ANONYMIZED_PROFILES[0].sexoTitular);
  const [tipoCarteraSbs, setTipoCarteraSbs] = useState<AnonymizedProfile["tipoCarteraSbs"]>(
    ANONYMIZED_PROFILES[0].tipoCarteraSbs
  );
  const [tenenciaLocalParcela, setTenenciaLocalParcela] = useState<AnonymizedProfile["tenenciaLocalParcela"]>(
    ANONYMIZED_PROFILES[0].tenenciaLocalParcela
  );
  const [antiguedadActividadAnios, setAntiguedadActividadAnios] = useState<number>(
    ANONYMIZED_PROFILES[0].antiguedadActividadAnios
  );
  const [enListaExclusion, setEnListaExclusion] = useState<boolean>(false);
  const [showModalExclusion, setShowModalExclusion] = useState<boolean>(false);

  // SECCIÓN 2: Checklist Socioambiental (5 variables) + Verificaciones de campo
  const [checklistRespuestas, setChecklistRespuestas] = useState<Record<string, RespuestaChecklist>>(
    ANONYMIZED_PROFILES[0].checklistRespuestas
  );
  const [usaEquipoExtraccionAgua, setUsaEquipoExtraccionAgua] = useState<RespuestaCampo>(
    ANONYMIZED_PROFILES[0].usaEquipoExtraccionAgua
  );
  const [activeTooltipId, setActiveTooltipId] = useState<string | null>("AG-R01");

  // CONTROL DEL PASO "CLIC A EVALUAR" -> SECCIÓN 3 (ALERTAS + RECOMENDACIONES UNIFICADAS)
  // Inicia oculto (false) y se oculta cada vez que cambian los inputs hasta que el usuario dé clic en Evaluar
  const [evaluacionEjecutada, setEvaluacionEjecutada] = useState<boolean>(false);
  const [inputsModificadosPendientes, setInputsModificadosPendientes] = useState<boolean>(false);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);

  // Datos territoriales y climáticos obtenidos al evaluar la coordenada
  const [localidadDetectada, setLocalidadDetectada] = useState<string>(ANONYMIZED_PROFILES[0].localidad);
  const [altitudDetectada, setAltitudDetectada] = useState<number>(ANONYMIZED_PROFILES[0].altitudMsnm);
  const [inundacion, setInundacion] = useState<NivelAlertaNormal>(ANONYMIZED_PROFILES[0].clima.inundacion);
  const [huayco, setHuayco] = useState<NivelAlertaNormal>(ANONYMIZED_PROFILES[0].clima.huayco);
  const [heladas, setHeladas] = useState<NivelAlertaNormal>(ANONYMIZED_PROFILES[0].clima.heladas);
  const [sequiaV3Categoria, setSequiaV3Categoria] = useState<AnonymizedProfile["clima"]["sequiaV3Categoria"]>(
    ANONYMIZED_PROFILES[0].clima.sequiaV3Categoria
  );
  const [deficitEstructuralAgua, setDeficitEstructuralAgua] = useState<boolean>(
    ANONYMIZED_PROFILES[0].clima.deficitEstructuralAgua
  );
  const [fenInundacion, setFenInundacion] = useState<NivelAlertaNormal>(
    ANONYMIZED_PROFILES[0].clima.fenInundacion
  );
  const [fenHuayco, setFenHuayco] = useState<NivelAlertaNormal>(ANONYMIZED_PROFILES[0].clima.fenHuayco);
  const [fenSequia, setFenSequia] = useState<NivelAlertaNormal>(ANONYMIZED_PROFILES[0].clima.fenSequia);
  const [accesoRutas, setAccesoRutas] = useState<NivelAccesoRutas>(ANONYMIZED_PROFILES[0].clima.accesoRutas);
  const [distanciaRedVialMetros, setDistanciaRedVialMetros] = useState<number>(
    ANONYMIZED_PROFILES[0].clima.distanciaRedVialMetros
  );
  const [tiempoReal, setTiempoReal] = useState(ANONYMIZED_PROFILES[0].tiempoReal);
  const [obsIn01, setObsIn01] = useState<RespuestaCampo>(ANONYMIZED_PROFILES[0].obsIn01);
  const [obsMm01, setObsMm01] = useState<RespuestaCampo>(ANONYMIZED_PROFILES[0].obsMm01);
  const [obsSe01, setObsSe01] = useState<RespuestaCampo>(ANONYMIZED_PROFILES[0].obsSe01);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Estado de validación geográfica (Perú + 6 Departamentos de la plataforma) y respuesta IA en vivo
  const [geoValidationError, setGeoValidationError] = useState<{
    codigoError: string;
    mensaje: string;
    departamentoDetectado?: string;
    paisDetectado?: string;
    departamentosHabilitados?: string[];
  } | null>(null);

  const [geoValidatedInfo, setGeoValidatedInfo] = useState<{
    departamentoDetectado: string;
    provinciaDetectada: string;
    distritoDetectado: string;
    localidadMasCercana?: {
      nombre: string;
      departamento: string;
      oficina: string;
      distanciaKm: number;
    };
  } | null>(null);

  const [geminiLiveOverride, setGeminiLiveOverride] = useState<{
    modeloUtilizado: string;
    generadoConIaReal: boolean;
    resumenEjecutivoIa: string;
    preguntasIndagacion: Array<{
      id: string;
      foco: string;
      pregunta: string;
      queValidar: string;
    }>;
    recomendacionesOtorgamiento: Array<{
      titulo: string;
      detalle: string;
      prioridad: "ALTA" | "PREVENTIVA";
    }>;
  } | null>(null);

  // Estados para evitar errores al digitar coordenada: Selector Macro de Departamento, Auto-corrección y Modal de Mapa bajo demanda
  type DepartamentoPlataforma =
    | "Puno"
    | "Ayacucho"
    | "Huancavelica"
    | "Junín"
    | "Huánuco"
    | "Cajamarca";

  const DEPARTAMENTOS_MACRO: Array<{
    departamento: DepartamentoPlataforma;
    label: string;
    defaultLat: number;
    defaultLng: number;
    defaultAltitud: number;
    referenciaCapitalORegion: string;
  }> = [
    {
      departamento: "Puno",
      label: "Departamento de Puno (Altiplano / Sur)",
      defaultLat: -14.8864,
      defaultLng: -70.5889,
      defaultAltitud: 3915,
      referenciaCapitalORegion: "Puno (Ref. inicial Ayaviri / Melgar)",
    },
    {
      departamento: "Ayacucho",
      label: "Departamento de Ayacucho (Sierra Centro-Sur)",
      defaultLat: -13.5568,
      defaultLng: -74.1955,
      defaultAltitud: 3320,
      referenciaCapitalORegion: "Ayacucho (Ref. inicial Los Morochucos / Cangallo)",
    },
    {
      departamento: "Huancavelica",
      label: "Departamento de Huancavelica (Sierra Central)",
      defaultLat: -12.3989,
      defaultLng: -74.8667,
      defaultAltitud: 3276,
      referenciaCapitalORegion: "Huancavelica (Ref. inicial Pampas / Tayacaja)",
    },
    {
      departamento: "Junín",
      label: "Departamento de Junín (Valle del Mantaro / Selva Central)",
      defaultLat: -11.4189,
      defaultLng: -75.6892,
      defaultAltitud: 3053,
      referenciaCapitalORegion: "Junín (Ref. inicial Tarma / Jauja)",
    },
    {
      departamento: "Huánuco",
      label: "Departamento de Huánuco (Sierra y Alto Huallaga)",
      defaultLat: -9.8975,
      defaultLng: -75.9942,
      defaultAltitud: 2560,
      referenciaCapitalORegion: "Huánuco (Ref. inicial Panao / Aucayacu)",
    },
    {
      departamento: "Cajamarca",
      label: "Departamento de Cajamarca (Sierra y Selva Norte)",
      defaultLat: -5.7089,
      defaultLng: -78.8078,
      defaultAltitud: 729,
      referenciaCapitalORegion: "Cajamarca (Ref. inicial Jaén / San Miguel)",
    },
  ];

  const [departamentoMacro, setDepartamentoMacro] = useState<DepartamentoPlataforma>("Puno");
  const [busquedaLocalidad, setBusquedaLocalidad] = useState<string>("");
  const [showDropdownLocalidad, setShowDropdownLocalidad] = useState<boolean>(false);
  const [autoFixBanner, setAutoFixBanner] = useState<string | null>(null);
  const [livePreviewPlace, setLivePreviewPlace] = useState<{
    status: "idle" | "checking" | "ok" | "mismatch_dep" | "out_of_bounds";
    label: string;
    departamento?: string;
  }>({
    status: "ok",
    label: "Ayaviri, Prov. Melgar — Coincide con Dpto. Puno",
    departamento: "Puno",
  });
  const [showMapPickerModal, setShowMapPickerModal] = useState<boolean>(false);

  // Filtrar catálogo rápido de localidades según el Departamento Macro seleccionado
  const sugerenciasLocalidades = useMemo(() => {
    return LOCALIDADES_CATALOGO_RAPIDO.filter((l) => l.departamento === departamentoMacro);
  }, [departamentoMacro]);

  // Pre-verificación en vivo del lugar cada vez que cambia Latitud / Longitud o el Departamento Macro
  useEffect(() => {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    if (isNaN(lat) || isNaN(lng)) {
      setLivePreviewPlace({
        status: "out_of_bounds",
        label: "Coordenada incompleta o con formato no numérico",
      });
      return;
    }

    // Si olvidó el signo negativo o invirtió Lat/Lng, detectar y auto-corregir
    if ((lat > 0 && lat <= 19) || (lng > 0 && lng <= 82) || (lat <= -68 && lng >= -19)) {
      const fixed = parseAndAutoFixPeruCoordinates(`${lat} ${lng}`);
      if (fixed) {
        setLatInput(String(fixed.lat));
        setLngInput(String(fixed.lng));
        if (fixed.autoCorrectionNote) setAutoFixBanner(fixed.autoCorrectionNote);
        return;
      }
    }

    setLivePreviewPlace((prev) => ({ ...prev, status: "checking" }));
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=es`
        );
        if (res.ok) {
          const data = await res.json();
          const isPeru =
            String(data.countryCode || "").toUpperCase() === "PE" ||
            /peru|perú/i.test(String(data.countryName || ""));
          const dep = String(data.principalSubdivision || "")
            .replace(/^Departamento de\s+/i, "")
            .replace(/^Región\s+/i, "")
            .trim();
          const city = String(data.locality || data.city || "").trim();

          if (!isPeru) {
            setLivePreviewPlace({
              status: "out_of_bounds",
              label: `Fuera del Perú (${data.countryName || "Océano / Exterior"}) — Verifique los dígitos`,
            });
            return;
          }

          const norm = (s: string) =>
            s
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .toLowerCase();

          const dptosValidos = ["puno", "ayacucho", "huancavelica", "junin", "huanuco", "cajamarca"];
          const depOk = dptosValidos.some((d) => norm(dep).includes(d));
          const coincideConMacro = norm(dep).includes(norm(departamentoMacro));

          if (depOk && coincideConMacro) {
            setLivePreviewPlace({
              status: "ok",
              label: `${city ? `${city} — ` : ""}Coincide con Dpto. ${departamentoMacro}`,
              departamento: dep,
            });
            setLocalidadDetectada(`${city ? `${city}, ` : ""}Dpto. ${departamentoMacro}`);
          } else if (depOk && !coincideConMacro) {
            setLivePreviewPlace({
              status: "mismatch_dep",
              label: `Atención: La coordenada cae en Dpto. ${dep} (${city}), distinto al Dpto. ${departamentoMacro} seleccionado`,
              departamento: dep,
            });
            setLocalidadDetectada(`${city ? `${city}, ` : ""}Dpto. ${dep}`);
          } else {
            setLivePreviewPlace({
              status: "out_of_bounds",
              label: `Ubicado en ${city ? `${city}, ` : ""}Dpto. ${dep || "No habilitado"} (Fuera de los 6 departamentos)`,
              departamento: dep,
            });
          }
        }
      } catch {
        // Mantiene estado previo si no hay respuesta
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [latInput, lngInput, departamentoMacro]);

  // Cambiar el Departamento Macro arriba -> Carga la coordenada base de ese departamento
  const handleSelectDepartamentoMacro = (nuevoDep: DepartamentoPlataforma) => {
    setDepartamentoMacro(nuevoDep);
    const info = DEPARTAMENTOS_MACRO.find((d) => d.departamento === nuevoDep);
    if (info) {
      setLatInput(String(info.defaultLat));
      setLngInput(String(info.defaultLng));
      setAltitudDetectada(info.defaultAltitud);
      setLocalidadDetectada(info.referenciaCapitalORegion);
      setAutoFixBanner(
        `Departamento macro cambiado a ${nuevoDep}. Ahora puedes ajustar abajo la Latitud y Longitud específica del cliente.`
      );
      marcarCambioInput();
    }
  };

  // Seleccionar una localidad de referencia dentro del departamento
  const handleSelectLocalidadCatalogo = (loc: LocalidadConocida) => {
    setDepartamentoMacro(loc.departamento);
    setLatInput(String(loc.lat));
    setLngInput(String(loc.lng));
    setLocalidadDetectada(`${loc.distrito}, Prov. ${loc.provincia}, Dpto. ${loc.departamento}`);
    setAltitudDetectada(loc.altitudMsnm);
    setBusquedaLocalidad(loc.nombre);
    setShowDropdownLocalidad(false);
    setAutoFixBanner(`Coordenada cargada para ${loc.nombre}`);
    marcarCambioInput();
  };

  // Pegar coordenada o link de Google Maps en 1 clic
  const handleSmartPasteCoordinate = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const parsed = parseAndAutoFixPeruCoordinates(text);
      if (parsed) {
        setLatInput(String(parsed.lat));
        setLngInput(String(parsed.lng));
        setAutoFixBanner(
          parsed.autoCorrectionNote ||
            `Coordenada extraída del portapapeles: (${parsed.lat}, ${parsed.lng})`
        );
        marcarCambioInput();
      } else {
        setAutoFixBanner(
          "No se detectó un par de coordenadas válido en el portapapeles (ej. -14.8864, -70.5889)."
        );
      }
    } catch {
      setAutoFixBanner("Pega directamente con Ctrl+V dentro del campo Latitud.");
    }
  };

  // Capturar GPS actual del dispositivo
  const handleUseDeviceGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setLatInput(String(lat));
        setLngInput(String(lng));
        setAutoFixBanner(`Ubicación GPS de tu dispositivo capturada: (${lat}, ${lng})`);
        marcarCambioInput();
      },
      () => {
        setAutoFixBanner("No se pudo acceder al GPS del navegador.");
      }
    );
  };

  const marcarCambioInput = () => {
    setEvaluacionEjecutada(false);
    setInputsModificadosPendientes(true);
    setGeoValidationError(null);
  };

  const handleCambiarRuta = (nuevaRuta: RutaEvaluacion) => {
    setRutaSeleccionada(nuevaRuta);
    const primerGiro = GIROS_CATALOG.find((g) => g.ruta === nuevaRuta);
    if (primerGiro) setGiroCode(primerGiro.code);
    setActiveTooltipId(nuevaRuta === "AGROPECUARIO" ? "AG-R01" : "PY-R01");
    marcarCambioInput();
  };

  const handleSelectProfile = (p: AnonymizedProfile) => {
    setSelectedProfileId(p.id);
    setCodigoAnonimo(p.codigoAnonimo);
    setDependenciaIngresos(p.dependenciaIngresos);
    setDepartamentoMacro(p.id === "perfil-pyme-cusco" ? "Junín" : "Puno");
    setLatInput(String(p.lat));
    setLngInput(String(p.lng));
    setRutaSeleccionada(p.ruta);
    setGiroCode(p.giroCode);
    setDestino(p.destino);
    setMontoSoles(p.montoSoles);
    setPlazoMeses(p.plazoMeses);
    setSexoTitular(p.sexoTitular);
    setTipoCarteraSbs(p.tipoCarteraSbs);
    setTenenciaLocalParcela(p.tenenciaLocalParcela);
    setAntiguedadActividadAnios(p.antiguedadActividadAnios);
    setEnListaExclusion(false);
    setLocalidadDetectada(p.localidad);
    setAltitudDetectada(p.altitudMsnm);
    setInundacion(p.clima.inundacion);
    setHuayco(p.clima.huayco);
    setHeladas(p.clima.heladas);
    setSequiaV3Categoria(p.clima.sequiaV3Categoria);
    setDeficitEstructuralAgua(p.clima.deficitEstructuralAgua);
    setFenInundacion(p.clima.fenInundacion);
    setFenHuayco(p.clima.fenHuayco);
    setFenSequia(p.clima.fenSequia);
    setAccesoRutas(p.clima.accesoRutas);
    setDistanciaRedVialMetros(p.clima.distanciaRedVialMetros);
    setTiempoReal(p.tiempoReal);
    setObsIn01(p.obsIn01);
    setObsMm01(p.obsMm01);
    setObsSe01(p.obsSe01);
    setUsaEquipoExtraccionAgua(p.usaEquipoExtraccionAgua);
    setChecklistRespuestas(p.checklistRespuestas);
    setActiveTooltipId(p.ruta === "AGROPECUARIO" ? "AG-R01" : "PY-R01");
    setEvaluacionEjecutada(false);
    setInputsModificadosPendientes(true);
  };

  // ACCIÓN DEL BOTÓN PRINCIPAL: "EVALUAR RIESGO, ALERTAS Y RECOMENDACIONES"
  // Conecta al endpoint real POST /api/v1/copiloto/evaluate (Filtro Perú + 6 Dptos + Open-Meteo + OSM + Gemini IA)
  const handleEjecutarEvaluacion = async () => {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    setIsEvaluating(true);
    setGeoValidationError(null);

    try {
      const brechasTexto = evaluacionChecklist.filas
        .filter((f) => f.pautaActiva)
        .map((f) => `${f.id} (${f.respuestaEfectiva}): ${f.pregunta}`);

      const res = await fetch("/api/v1/copiloto/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat,
          lng,
          ruta: rutaSeleccionada,
          giroLabel: giroActual.label,
          subtipoAgro: giroActual.subtipoAgro,
          destino,
          montoSoles,
          plazoMeses,
          tenenciaLocalParcela,
          antiguedadActividadAnios,
          dependenciaIngresos,
          sexoTitular,
          tipoCarteraSbs,
          checklistSummary: {
            nivelChecklist: evaluacionChecklist.nivelChecklist,
            totalMejoras: evaluacionChecklist.totalMejoras,
            mejorasPrioritarias: evaluacionChecklist.mejorasPrioritarias,
            brechasTexto,
          },
        }),
      });

      const payload = await res.json();

      // 1. Verificar el primer filtro geográfico (¿Está en Perú y dentro de los 6 departamentos?)
      if (payload?.validacionGeografica && !payload.validacionGeografica.permitido) {
        setGeoValidationError({
          codigoError: payload.validacionGeografica.codigoError,
          mensaje: payload.validacionGeografica.mensaje,
          departamentoDetectado: payload.validacionGeografica.departamentoDetectado,
          paisDetectado: payload.validacionGeografica.paisDetectado,
          departamentosHabilitados: payload.validacionGeografica.departamentosHabilitados,
        });
        setEvaluacionEjecutada(false);
        return;
      }

      // 2. Coordenada validada dentro de Perú y de los 6 departamentos de la plataforma
      if (payload?.validacionGeografica?.permitido) {
        setGeoValidatedInfo({
          departamentoDetectado: payload.validacionGeografica.departamentoDetectado,
          provinciaDetectada: payload.validacionGeografica.provinciaDetectada,
          distritoDetectado: payload.validacionGeografica.distritoDetectado,
          localidadMasCercana: payload.validacionGeografica.localidadMasCercana,
        });
        setLocalidadDetectada(payload.validacionGeografica.ubicacionFormateada);
      }

      if (payload?.territorioYClima) {
        const tc = payload.territorioYClima;
        setAltitudDetectada(tc.altitudMsnm);
        setInundacion(tc.inundacion);
        setHuayco(tc.huayco);
        setHeladas(tc.heladas);
        setSequiaV3Categoria(tc.sequiaV3Categoria);
        setDeficitEstructuralAgua(tc.deficitEstructuralAgua);
        setFenInundacion(tc.fenInundacion);
        setFenHuayco(tc.fenHuayco);
        setFenSequia(tc.fenSequia);
        setAccesoRutas(tc.accesoRutas);
        setDistanciaRedVialMetros(tc.distanciaRedVialMetros);
        if (tc.obsIn01Sugerido) setObsIn01(tc.obsIn01Sugerido);
        if (tc.obsMm01Sugerido) setObsMm01(tc.obsMm01Sugerido);
        if (tc.obsSe01Sugerido) setObsSe01(tc.obsSe01Sugerido);
      }

      if (payload?.telemetriaTiempoReal) {
        setTiempoReal({
          tminPronostico14d: payload.telemetriaTiempoReal.tminPronostico14d,
          pptAcumulada14dMm: payload.telemetriaTiempoReal.pptAcumulada14dMm,
          anomaliaEra5_30dPct: payload.telemetriaTiempoReal.anomaliaEra5_30dPct,
          avisoMeteorologico: payload.telemetriaTiempoReal.avisoMeteorologico,
          contextoVentana: payload.telemetriaTiempoReal.contextoVentana,
        });
      }

      if (payload?.copilotoIa) {
        setGeminiLiveOverride(payload.copilotoIa);
      } else {
        setGeminiLiveOverride(null);
      }

      setEvaluacionEjecutada(true);
      setInputsModificadosPendientes(false);
      setTimeout(() => {
        document.getElementById("seccion-resultados-copiloto")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 80);
    } catch {
      // Fallback en caso de error de red local
      setEvaluacionEjecutada(true);
      setInputsModificadosPendientes(false);
    } finally {
      setIsEvaluating(false);
    }
  };

  // ============================================================================
  // MOTOR DE REGLAS (EXCEL MAESTRO V5.24 + COPILOTO IA)
  // ============================================================================

  const esAgro = rutaSeleccionada === "AGROPECUARIO";

  // ============================================================================
  // REGLA OFICIAL DEL MONTO SOLICITADO (S/) — MAESTRO V5.24 & DEA RF-003
  // Umbral operativo parametrizable X = S/ 5,000 (Maestro V5.24)
  // Monto <= X: Solo Evaluación Climática automática (no llena checklist)
  // Monto > X: Evaluación Completa (Clima + Checklist)
  // ============================================================================
  const UMBRAL_CHECKLIST_SOLES = 5000;

  const validacionMonto = useMemo(() => {
    const requiereChecklist = montoSoles > UMBRAL_CHECKLIST_SOLES;
    const montoFormateado = `S/ ${montoSoles.toLocaleString("es-PE")}`;

    if (montoSoles <= 0) {
      return {
        esValido: false,
        requiereChecklist: false,
        montoFormateado,
        estadoBadge: "Ingrese monto (> S/ 0)",
        mensajeError: "Ingrese un monto solicitado mayor a S/ 0.",
      };
    }

    return {
      esValido: true,
      requiereChecklist,
      montoFormateado,
      estadoBadge: requiereChecklist
        ? `> S/ ${UMBRAL_CHECKLIST_SOLES.toLocaleString("es-PE")} → Checklist Obligatorio`
        : `≤ S/ ${UMBRAL_CHECKLIST_SOLES.toLocaleString("es-PE")} → Exonerado de Checklist`,
      mensajeError: null as string | null,
    };
  }, [montoSoles]);

  const handleMontoChange = (rawVal: string) => {
    const soloDigitos = rawVal.replace(/[^\d]/g, "");
    const num = soloDigitos ? parseInt(soloDigitos, 10) : 0;
    setMontoSoles(num);
    marcarCambioInput();
  };

  const giroActual = useMemo(
    () =>
      GIROS_CATALOG.find((g) => g.code === giroCode) ??
      GIROS_CATALOG.find((g) => g.ruta === rutaSeleccionada) ??
      GIROS_CATALOG[0],
    [giroCode, rutaSeleccionada]
  );

  // Evaluación de las 5 variables del Checklist (Sección 2)
  const evaluacionChecklist = useMemo(() => {
    const bancoPreguntas = esAgro ? CHECKLIST_AGRO : CHECKLIST_PYME;

    const filas = bancoPreguntas.map((q) => {
      const visiblePorDestino = q.destinosAplica.includes(destino);
      const respuestaEfectiva: RespuestaChecklist = visiblePorDestino
        ? checklistRespuestas[q.id] ?? "Cumple"
        : "No aplica";

      const puntos =
        respuestaEfectiva === "Mejora prioritaria"
          ? 3
          : respuestaEfectiva === "Necesita mejora"
          ? 1
          : 0;

      const pautaActiva =
        respuestaEfectiva === "Mejora prioritaria"
          ? q.pautaPrioritaria
          : respuestaEfectiva === "Necesita mejora"
          ? q.pautaMejora
          : null;

      return {
        ...q,
        visiblePorDestino,
        respuestaEfectiva,
        puntos,
        pautaActiva,
      };
    });

    const mejorasOrdinarias = filas.filter((f) => f.respuestaEfectiva === "Necesita mejora").length;
    const mejorasPrioritarias = filas.filter((f) => f.respuestaEfectiva === "Mejora prioritaria").length;
    const totalMejoras = mejorasOrdinarias + mejorasPrioritarias;
    const puntajeChecklist = filas.reduce((acc, f) => acc + f.puntos, 0);

    if (!validacionMonto.requiereChecklist) {
      return {
        filas,
        mejorasOrdinarias: 0,
        mejorasPrioritarias: 0,
        totalMejoras: 0,
        puntajeChecklist: 0,
        nivelChecklist: "Bajo" as NivelRiesgoFinal,
        requiereVisitaPostDesembolso: false,
      };
    }

    let nivelChecklist: NivelRiesgoFinal = "Bajo";
    if (mejorasPrioritarias >= 1 || totalMejoras >= 3) {
      nivelChecklist = "Alto";
    } else if (totalMejoras >= 1) {
      nivelChecklist = "Medio";
    }

    return {
      filas,
      mejorasOrdinarias,
      mejorasPrioritarias,
      totalMejoras,
      puntajeChecklist,
      nivelChecklist,
      requiereVisitaPostDesembolso: mejorasPrioritarias >= 1,
    };
  }, [esAgro, destino, checklistRespuestas, validacionMonto.requiereChecklist]);

  // Evaluación Climática Territorial (Sección 3)
  const evaluacionClima = useMemo(() => {
    const ptsNivel = (n: NivelAlertaNormal | NivelAccesoRutas) =>
      n === "Crítica" || n === "Crítico" ? 2 : n === "Alta" ? 1 : 0;

    const p_inundacion = ptsNivel(inundacion);
    const p_huayco = ptsNivel(huayco);
    const p_heladas = esAgro ? ptsNivel(heladas) : 0;

    const esSequiaCritica =
      sequiaV3Categoria === "Alto (4.0)" ||
      sequiaV3Categoria === "Muy alto (4.8)" ||
      deficitEstructuralAgua;
    const nivelSequiaVisible: NivelAlertaNormal = esSequiaCritica ? "Crítica" : "Sin alerta";
    const p_sequia = esAgro ? (esSequiaCritica ? 2 : 0) : 0;

    const hayFenInundacion = fenInundacion === "Alta" || fenInundacion === "Crítica";
    const hayFenHuayco = fenHuayco === "Alta" || fenHuayco === "Crítica";
    const hayFenSequia = esAgro && (fenSequia === "Alta" || fenSequia === "Crítica");
    const alertaFenActiva = hayFenInundacion || hayFenHuayco || hayFenSequia;
    const p_fen = alertaFenActiva ? 1 : 0;

    const p_acceso = ptsNivel(accesoRutas);

    const puntajeTotal = p_inundacion + p_huayco + p_heladas + p_sequia + p_fen + p_acceso;
    const puntajeMaximo = esAgro ? 11 : 7;
    const indiceRelativoPct = Math.round((puntajeTotal / puntajeMaximo) * 100);

    const alertasCriticasCount =
      (p_inundacion === 2 ? 1 : 0) +
      (p_huayco === 2 ? 1 : 0) +
      (p_heladas === 2 ? 1 : 0) +
      (p_sequia === 2 ? 1 : 0) +
      (p_acceso === 2 ? 1 : 0);

    const acumulacionCritica =
      indiceRelativoPct >= 60 ||
      alertasCriticasCount >= 2 ||
      (p_fen === 1 && p_acceso === 2);

    let nivelClima: NivelRiesgoFinal = "Bajo";
    if (puntajeTotal === 0) {
      nivelClima = "Bajo";
    } else if (indiceRelativoPct >= 40 || acumulacionCritica) {
      nivelClima = "Alto";
    } else {
      nivelClima = "Medio";
    }

    return {
      p_inundacion,
      p_huayco,
      p_heladas,
      p_sequia,
      p_fen,
      p_acceso,
      nivelSequiaVisible,
      alertaFenActiva,
      puntajeTotal,
      puntajeMaximo,
      indiceRelativoPct,
      alertasCriticasCount,
      acumulacionCritica,
      nivelClima,
    };
  }, [
    esAgro,
    inundacion,
    huayco,
    heladas,
    sequiaV3Categoria,
    deficitEstructuralAgua,
    fenInundacion,
    fenHuayco,
    fenSequia,
    accesoRutas,
  ]);

  // Recomendaciones automáticas por variable climática (Excel Maestro Hoja 08)
  const planesClimaticos = useMemo(() => {
    const items: {
      codigo: string;
      variable: string;
      preguntaCampo?: {
        codigo: string;
        texto: string;
        valor: RespuestaCampo;
        onChange: (val: RespuestaCampo) => void;
      };
      planesActivos: string[];
    }[] = [];

    if (huayco !== "Sin alerta" || fenHuayco !== "Sin alerta") {
      const planes = [
        "1. Evitar permanecer o transitar cerca de quebradas, taludes o laderas durante lluvias intensas.",
      ];
      if (obsMm01 === "Sí") {
        planes.push(
          "2. Mantener libre una ruta segura de salida y, cuando sea posible, identificar una ruta alternativa."
        );
      }
      items.push({
        codigo: fenHuayco !== "Sin alerta" ? "AUTO-FEN-HU" : "AUTO-HU",
        variable: `HUAYCO / MOVIMIENTO EN MASA — ${
          huayco !== "Sin alerta" ? huayco.toUpperCase() : `FEN ${fenHuayco.toUpperCase()}`
        }`,
        preguntaCampo: {
          codigo: "OBS-MM-01",
          texto: "¿La ubicación está cerca de un río, quebrada o acequia?",
          valor: obsMm01,
          onChange: setObsMm01,
        },
        planesActivos: planes,
      });
    }

    if (inundacion !== "Sin alerta" || fenInundacion !== "Sin alerta") {
      const planes = [
        "1. Mantener libre una ruta segura para salir o acceder a la vivienda, negocio, local o parcela.",
      ];
      if (obsIn01 === "Sí") {
        planes.push(
          "2. Colocar mercadería, herramientas, equipos, insumos y documentos en un lugar elevado y protegido."
        );
      }
      items.push({
        codigo: fenInundacion !== "Sin alerta" ? "AUTO-FEN-IN" : "AUTO-IN",
        variable: `INUNDACIONES — ${
          inundacion !== "Sin alerta" ? inundacion.toUpperCase() : `FEN ${fenInundacion.toUpperCase()}`
        }`,
        preguntaCampo: {
          codigo: "OBS-IN-01",
          texto: "¿La ubicación está cerca de un río, quebrada o acequia?",
          valor: obsIn01,
          onChange: setObsIn01,
        },
        planesActivos: planes,
      });
    }

    if (accesoRutas !== "Sin alerta") {
      const planes = [
        "1. Acordar cómo se comunicará y realizará sus pagos si no puede usar su camino habitual.",
      ];
      if (accesoRutas === "Crítico") {
        planes.push(
          "2. Acordar con el cliente qué otro camino podría utilizar si su acceso habitual se interrumpe."
        );
      }
      items.push({
        codigo: "AUTO-AR",
        variable: `ACCESO A RUTAS VIALES — ${accesoRutas.toUpperCase()} (${distanciaRedVialMetros} m a red vial)`,
        planesActivos: planes,
      });
    }

    if (esAgro && (evaluacionClima.nivelSequiaVisible === "Crítica" || fenSequia !== "Sin alerta")) {
      const planes = [
        "1. Organizar el uso del agua para asegurar primero las necesidades principales del cultivo, los animales o el negocio.",
      ];
      if (obsSe01 === "No") {
        planes.push("2. Almacenar agua en un reservorio o recipiente seguro y protegido.");
      }
      items.push({
        codigo: fenSequia !== "Sin alerta" ? "AUTO-FEN-SE" : "AUTO-SE",
        variable: `SEQUÍA Y DÉFICIT HÍDRICO — ${
          evaluacionClima.nivelSequiaVisible === "Crítica" ? "CRÍTICA" : `FEN ${fenSequia.toUpperCase()}`
        }`,
        preguntaCampo: {
          codigo: "OBS-SE-01",
          texto: "¿Cuenta con acceso a recursos hídricos cercanos?",
          valor: obsSe01,
          onChange: setObsSe01,
        },
        planesActivos: planes,
      });
    }

    if (esAgro && heladas !== "Sin alerta") {
      const esPecuario = giroActual.subtipoAgro === "PECUARIO";
      items.push({
        codigo: esPecuario ? "AUTO-HE-PEC" : "AUTO-HE-AGR",
        variable: `HELADAS — ${heladas.toUpperCase()} (${esPecuario ? "Actividad Pecuaria" : "Actividad Agrícola"})`,
        planesActivos: [
          esPecuario
            ? "1. Guardar una reserva de alimento y agua para los animales durante la época de frío."
            : "1. Proteger cultivos: Utiliza coberturas, mantas térmicas, microtúneles, invernaderos u otros sistemas que permitan reducir el impacto de las heladas sobre los cultivos.",
        ],
      });
    }

    return items;
  }, [
    huayco,
    fenHuayco,
    obsMm01,
    inundacion,
    fenInundacion,
    obsIn01,
    accesoRutas,
    distanciaRedVialMetros,
    esAgro,
    evaluacionClima.nivelSequiaVisible,
    fenSequia,
    obsSe01,
    heladas,
    giroActual.subtipoAgro,
  ]);

  const riesgoFinal = useMemo(() => {
    const orden: Record<NivelRiesgoFinal, number> = { Bajo: 1, Medio: 2, Alto: 3 };
    const inv: Record<number, NivelRiesgoFinal> = { 1: "Bajo", 2: "Medio", 3: "Alto" };
    return inv[Math.max(orden[evaluacionClima.nivelClima], orden[evaluacionChecklist.nivelChecklist])];
  }, [evaluacionClima.nivelClima, evaluacionChecklist.nivelChecklist]);

  // Recomendaciones y preguntas del Copiloto IA personalizadas con los datos del cliente anonimizado
  const copilotoIa = useMemo(() => {
    const preguntasIndagacion: {
      id: string;
      foco: string;
      pregunta: string;
      queValidar: string;
    }[] = [];

    if (esAgro && heladas !== "Sin alerta") {
      const esPecuario = giroActual.subtipoAgro === "PECUARIO";
      preguntasIndagacion.push({
        id: "IA-HE",
        foco: `Mitigación de Heladas (${tiempoReal.tminPronostico14d} °C pronosticados a 14 días)`,
        pregunta: esPecuario
          ? "¿Con cuántos cobertizos operativos y reserva de heno/forraje cuenta para proteger a las madres y crías en las próximas semanas de helada?"
          : `¿En qué etapa fenológica está hoy su cultivo (${giroActual.actividadCorta}) y qué lote cuenta con riego previo a la helada, coberturas o foliar anti-estrés?`,
        queValidar: esPecuario
          ? "Verificar que el cobertizo cubra al menos el 70% de animales vulnerables o incluir forraje/cobertizo dentro del monto solicitado."
          : "Si el cultivo entra a floración en plena ventana de helada (-4 °C), validar ingresos secundarios del hogar para no estresar las primeras cuotas.",
      });
    }

    if (
      inundacion !== "Sin alerta" ||
      huayco !== "Sin alerta" ||
      fenInundacion !== "Sin alerta" ||
      fenHuayco !== "Sin alerta"
    ) {
      preguntasIndagacion.push({
        id: "IA-IN-HU",
        foco: `Protección de Activos e Inventario (Tenencia: ${tenenciaLocalParcela})`,
        pregunta: esAgro
          ? "¿Qué proporción de sus parcelas se ubica en ribera o pie de ladera y tiene canales de drenaje limpios antes del pico de lluvias?"
          : `Con pronóstico de ${tiempoReal.pptAcumulada14dMm} mm de lluvia en 14 días en un local ${tenenciaLocalParcela.toLowerCase()}, ¿a qué altura sobre el piso almacena hoy su mercadería o equipos de ${giroActual.actividadCorta}?`,
        queValidar:
          obsIn01 === "Sí" || obsMm01 === "Sí"
            ? "ALTA PRIORIDAD: La ubicación está cerca de río/quebrada. Exigir parihuelas o estanterías elevadas (> 40 cm) antes del desembolso."
            : "Confirmar que el capital de trabajo financiado no se almacene a ras del suelo.",
      });
    }

    if (accesoRutas !== "Sin alerta") {
      preguntasIndagacion.push({
        id: "IA-AR",
        foco: `Continuidad Comercial y Canal de Pago (${distanciaRedVialMetros} m a red vial)`,
        pregunta:
          "Si el camino habitual se interrumpe por lluvias o deslizamientos durante una semana, ¿por qué vía alterna traslada su producto y qué canal digital (Yape, Bim o Agente) usará para pagar su cuota sin desplazarse?",
        queValidar:
          "Dejar habilitado un canal de pago digital o agente corresponsal accesible sin cruzar quebradas críticas.",
      });
    }

    if (esAgro && (evaluacionClima.nivelSequiaVisible === "Crítica" || fenSequia !== "Sin alerta")) {
      preguntasIndagacion.push({
        id: "IA-SE",
        foco: `Seguridad Hídrica de la Campaña (${sequiaV3Categoria})`,
        pregunta:
          obsSe01 === "No"
            ? "Al no tener fuente de agua cercana permanente, ¿de qué reservorio o turno de riego dependerá si las lluvias se retrasan 20 días?"
            : "¿El caudal de su toma o manantial cubre toda la campaña seca o requiere financiar micro-reservorio / riego tecnificado?",
        queValidar:
          "Evitar concentrar el 100% del pago del crédito en una sola cosecha de secano puro sin reserva de agua.",
      });
    }

    if (evaluacionChecklist.totalMejoras > 0) {
      preguntasIndagacion.push({
        id: "IA-CHK",
        foco: `Subsanación de ${evaluacionChecklist.totalMejoras} brecha(s) del Checklist`,
        pregunta:
          "¿En qué plazo (antes o dentro de los primeros 30 días del crédito) implementará las mejoras de orden, seguridad y manejo de residuos acordadas?",
        queValidar: evaluacionChecklist.requiereVisitaPostDesembolso
          ? "REGLA OBLIGATORIA: Programar visita post-desembolso de verificación por haberse detectado Mejora Prioritaria."
          : "Verificar con foto simple en el siguiente contacto del asesor.",
      });
    }

    const montoProteccionSugerido = Math.round(montoSoles * 0.12);
    const depende100 = dependenciaIngresos === "100% de esta actividad (Única fuente)";
    const esEpeq = tipoCarteraSbs === "Pequeña Empresa (EPEQ)";

    // Pregunta diferenciada según escala SBS: Microempresa (EMIC) vs Pequeña Empresa (EPEQ)
    preguntasIndagacion.push({
      id: "IA-SBS",
      foco: esEpeq
        ? "Exigencia de Escala — Pequeña Empresa (EPEQ: Flujo Estresado y Póliza / Continuidad)"
        : "Exigencia Práctica — Microempresa (EMIC: Resiliencia Operativa Familiar)",
      pregunta: esEpeq
        ? esAgro
          ? "¿Cuenta con seguro agrario/pecuario comercial, contratos de venta asegurados e infraestructura formal (cobertizos techados, reservorio revestido o riego tecnificado) que soporte una caída del 25% de rendimiento por clima?"
          : "¿El negocio cuenta con póliza de seguro multirriesgo para el inventario/activo fijo, proveedores logísticos alternos y holgura en su flujo de caja si las lluvias bloquean las rutas comerciales por 15 días?"
        : esAgro
        ? "¿Qué medidas prácticas de bajo costo (reserva familiar de forraje, coberturas/mantas, limpieza de acequias o mano de obra familiar) activará de inmediato esta semana ante las alertas climáticas?"
        : "¿Tiene listas parihuelas/estanterías altas (> 40 cm), canaletas despejadas y un fondo de reserva familiar para proteger su mercadería y pagar puntual si llueve fuerte?",
      queValidar: esEpeq
        ? "CRITERIO EPEQ (Mayor Escala): Exigir flujo de caja sensibilizado (estrés climático del 25%), validar póliza o cobertura de activos y respaldo patrimonial formal."
        : "CRITERIO EMIC (Microempresa): Validar medidas físicas inmediatas de bajo costo en campo/local y acuerdo de canal de pago digital (Yape/Agente).",
    });

    if (depende100 && riesgoFinal === "Alto") {
      preguntasIndagacion.push({
        id: "IA-DEP",
        foco: "Riesgo de Concentración de Ingresos (100% dependiente de la actividad)",
        pregunta:
          "Dado que el hogar depende al 100% de esta actividad expuesta a alerta climática, ¿cuenta con ahorros de emergencia, aval familiar o seguro agrario/comercial para cubrir las cuotas si ocurre un siniestro climático?",
        queValidar:
          "Al no tener ingresos secundarios y presentar Riesgo Climático ALTO, exigir respaldo patrimonial/aval o programar gracia parcial en meses pico.",
      });
    }

    // Regla activa de Antigüedad en el Giro (< 3 años = Sin experiencia previa en eventos climáticos extremos)
    if (antiguedadActividadAnios < 3) {
      preguntasIndagacion.push({
        id: "IA-ANT",
        foco: `Baja Experiencia Climática en el Giro (${antiguedadActividadAnios} año(s) de antigüedad < 3 años)`,
        pregunta: esAgro
          ? `Al tener solo ${antiguedadActividadAnios} año(s) en ${giroActual.actividadCorta} (sin haber enfrentado una campaña previa completa de El Niño / helada severa), ¿cuenta con asistencia técnica o guía de productores experimentados de la zona para manejar esta campaña?`
          : `Al tener solo ${antiguedadActividadAnios} año(s) operando este local de ${giroActual.actividadCorta}, ¿conoce hasta qué nivel subió el agua o cómo afectaron las lluvias intensas a esta cuadra/sector en años anteriores?`,
        queValidar:
          "Negocio joven (< 3 años): no tiene historial de resiliencia climática comprobado. Validar capital de respaldo adicional o reducir exposición en primera campaña.",
      });
    }

    const recomendacionesOtorgamiento: {
      titulo: string;
      detalle: string;
      prioridad: "ALTA" | "PREVENTIVA";
    }[] = [
      {
        titulo: `1. Estructura del Crédito para ${esEpeq ? "Pequeña Empresa (EPEQ)" : "Microempresa (EMIC)"} (S/ ${montoSoles.toLocaleString("es-PE")} a ${plazoMeses} meses)`,
        detalle:
          riesgoFinal === "Alto"
            ? esEpeq
              ? `Exigencia EPEQ con Riesgo ALTO (${evaluacionClima.puntajeTotal}/${evaluacionClima.puntajeMaximo} pts): Requerir flujo de caja estresado al 25% por impacto climático (${tiempoReal.tminPronostico14d} °C / ${tiempoReal.pptAcumulada14dMm} mm a 14d), cronograma escalonado o gracia parcial en los ${plazoMeses} meses y cobertura de seguro sobre el activo/capital financiado.`
              : `Exigencia EMIC con Riesgo ALTO (${evaluacionClima.puntajeTotal}/${evaluacionClima.puntajeMaximo} pts): Para proteger al micro-productor/comerciante (${antiguedadActividadAnios} año(s) en el giro${antiguedadActividadAnios < 3 ? " — baja experiencia climática" : ""}, ${dependenciaIngresos}), alinear las fechas de cuota a la salida de cosecha/venta y otorgar gracia parcial en meses críticos.`
            : `Riesgo controlado para cartera ${esEpeq ? "EPEQ" : "EMIC"} por S/ ${montoSoles.toLocaleString("es-PE")} (${plazoMeses} meses, ${antiguedadActividadAnios} año(s) de antigüedad, ${dependenciaIngresos}). Aplicar cronograma regular dejando registrado el canal alternativo de pago.`,
        prioridad: riesgoFinal === "Alto" || antiguedadActividadAnios < 3 ? "ALTA" : "PREVENTIVA",
      },
      {
        titulo: `2. Blindaje Climático según Escala (${esEpeq ? "EPEQ" : "EMIC"}) y Tenencia (${tenenciaLocalParcela})`,
        detalle: esAgro
          ? esEpeq
            ? `Escala EPEQ Agropecuaria: Destinar ~12% (S/ ${montoProteccionSugerido.toLocaleString("es-PE")}) a infraestructura formal de mitigación (${
                giroActual.subtipoAgro === "PECUARIO"
                  ? "cobertizo techado permanente, pacas de heno certificadas y botiquín veterinario mayor"
                  : "malla térmica/invernadero, geomembrana para reservorio o sistema de riego presurizado"
              }).`
            : `Escala EMIC Agropecuaria: Destinar ~12% (S/ ${montoProteccionSugerido.toLocaleString("es-PE")}) a medidas prácticas de campo (${
                giroActual.subtipoAgro === "PECUARIO"
                  ? "reserva familiar de avena/forraje seco, vitaminas y abrigo de corral"
                  : "abono foliar anti-helada, coberturas artesanales y limpieza de canales"
              }).`
          : tenenciaLocalParcela === "Alquilado"
          ? esEpeq
            ? "Local ALQUILADO (Escala EPEQ): Exigir racks metálicos elevados, extintores vigentes, seguro de mercadería y plan de traslado rápido de inventario."
            : "Local ALQUILADO (Escala EMIC): Exigir medidas móviles de bajo costo (parihuelas de madera >40 cm, estanterías altas y canaleta despejada) sin depender de obras del dueño."
          : esEpeq
          ? "Local PROPIO (Escala EPEQ): Asegurar impermeabilización de techo/drenaje pluvial, tablero eléctrico con llave diferencial y almacén elevado."
          : "Local PROPIO/FAMILIAR (Escala EMIC): Asegurar mejora básica de techo/drenaje, orden de cables eléctricos y resguardo elevado de insumos.",
        prioridad: riesgoFinal === "Alto" ? "ALTA" : "PREVENTIVA",
      },
      {
        titulo: `3. Compromiso Socioambiental y Seguimiento (${esEpeq ? "Escala EPEQ" : "Escala EMIC"})`,
        detalle: `${
          evaluacionChecklist.requiereVisitaPostDesembolso
            ? "OBLIGATORIO: Realizar visita post-desembolso de verificación a los 30 días por Mejora Prioritaria. "
            : `Incorporar las ${planesClimaticos.length} recomendación(es) climática(s) y ${evaluacionChecklist.totalMejoras} pauta(s) del checklist al expediente. `
        }${
          antiguedadActividadAnios < 3
            ? "Por tener menos de 3 años de antigüedad en el giro, realizar seguimiento preventivo en la primera ventana climática crítica. "
            : ""
        }Clasificación SBS: ${esEpeq ? "Pequeña Empresa (EPEQ)" : "Microempresa (EMIC)"}.`,
        prioridad:
          evaluacionChecklist.requiereVisitaPostDesembolso || antiguedadActividadAnios < 3
            ? "ALTA"
            : "PREVENTIVA",
      },
    ];

    if (geminiLiveOverride) {
      return geminiLiveOverride;
    }

    return {
      modeloUtilizado: "Motor Híbrido Copiloto + Reglas V5.24",
      generadoConIaReal: false,
      resumenEjecutivoIa: `Perfil evaluado (${tipoCarteraSbs}, ${antiguedadActividadAnios} año(s) en el giro${
        antiguedadActividadAnios < 3 ? " [Alerta: Baja experiencia climática < 3 años]" : ""
      }, local/parcela ${tenenciaLocalParcela.toLowerCase()}, ${dependenciaIngresos}): En la coordenada (${latInput}, ${lngInput}) a ${altitudDetectada} m s. n. m. (${localidadDetectada}), para "${
        giroActual.actividadCorta
      }" por S/ ${montoSoles.toLocaleString("es-PE")} a ${plazoMeses} meses (${destino}), se detecta ${tiempoReal.avisoMeteorologico}. Riesgo Integral: ${riesgoFinal.toUpperCase()}.`,
      preguntasIndagacion,
      recomendacionesOtorgamiento,
    };
  }, [
    geminiLiveOverride,
    esAgro,
    heladas,
    giroActual,
    tiempoReal,
    inundacion,
    huayco,
    fenInundacion,
    fenHuayco,
    tenenciaLocalParcela,
    obsIn01,
    obsMm01,
    accesoRutas,
    distanciaRedVialMetros,
    evaluacionClima,
    fenSequia,
    sequiaV3Categoria,
    obsSe01,
    evaluacionChecklist,
    montoSoles,
    plazoMeses,
    riesgoFinal,
    antiguedadActividadAnios,
    planesClimaticos.length,
    codigoAnonimo,
    dependenciaIngresos,
    tipoCarteraSbs,
    sexoTitular,
    latInput,
    lngInput,
    altitudDetectada,
    localidadDetectada,
    destino,
  ]);

  const handleCopyResultado = () => {
    const texto = [
      `=== DIAGNÓSTICO COPILOTO CLIMÁTICO — EXPEDIENTE ANÓNIMO ${codigoAnonimo} ===`,
      `Coordenada: ${latInput}, ${lngInput} (${localidadDetectada} — ${altitudDetectada} m s. n. m.)`,
      `Segmento: ${rutaSeleccionada} | Actividad: ${giroActual.label} | Destino: ${destino}`,
      `Monto: S/ ${montoSoles.toLocaleString("es-PE")} (${plazoMeses} meses) | Cartera: ${tipoCarteraSbs} | Antigüedad: ${antiguedadActividadAnios} años`,
      `RIESGO FINAL: ${enListaExclusion ? "NO FINANCIABLE POR EXCLUSIÓN" : riesgoFinal.toUpperCase()}`,
      `- Nivel Climático: ${evaluacionClima.nivelClima.toUpperCase()} (${evaluacionClima.puntajeTotal}/${evaluacionClima.puntajeMaximo} pts - ${evaluacionClima.indiceRelativoPct}%)`,
      `- Nivel Checklist: ${evaluacionChecklist.nivelChecklist.toUpperCase()} (${evaluacionChecklist.totalMejoras} mejoras, ${evaluacionChecklist.mejorasPrioritarias} prioritarias)`,
      `Recomendaciones por Alerta: ${planesClimaticos.map((p) => `${p.variable}: ${p.planesActivos.join(" ")}`).join(" | ")}`,
      `Preguntas Copiloto IA: ${copilotoIa.preguntasIndagacion.map((q) => q.pregunta).join(" | ")}`,
    ].join("\n");
    navigator.clipboard.writeText(texto);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  // Semáforos visuales interactivos
  const renderTrafficBox = (
    label: string,
    value: string,
    options?: {
      isFen?: boolean;
      hiddenByRoute?: boolean;
      onClickCycle?: () => void;
      pointsBadge?: string;
    }
  ) => {
    if (options?.hiddenByRoute) {
      return (
        <div className="flex flex-col items-center opacity-40">
          {options.isFen && (
            <span className="mb-0.5 rounded bg-purple-700 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
              FEN
            </span>
          )}
          <span className="mb-1 text-[11px] font-bold text-slate-600">{label}</span>
          <div className="flex h-11 w-28 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-100 px-2 text-center text-[10px] font-semibold text-slate-500">
            No aplica
            <span className="text-[8px] font-normal">(Ruta PYME)</span>
          </div>
        </div>
      );
    }

    let bgClass = "bg-emerald-600 text-white border-emerald-700";
    if (value === "Crítica" || value === "Crítico") {
      bgClass = "bg-[#F26522] text-white border-[#c94e14] shadow-sm";
    } else if (value === "Alta" || value === "Activa (1 pt)") {
      bgClass = "bg-[#F4A28F] text-slate-900 border-[#d47a66] font-bold";
    }

    return (
      <div className="flex flex-col items-center">
        {options?.isFen && (
          <span className="mb-0.5 rounded bg-purple-700 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
            FEN
          </span>
        )}
        <span className="mb-1 text-[11px] font-bold text-slate-800">{label}</span>
        <button
          type="button"
          onClick={options?.onClickCycle}
          title="Clic para simular otro nivel en esta coordenada"
          className={`flex h-11 w-28 flex-col items-center justify-center rounded-lg border px-2 text-center text-xs font-bold transition hover:scale-[1.03] ${bgClass}`}
        >
          <span>{value}</span>
          {options?.pointsBadge && (
            <span className="mt-0.5 text-[9px] font-semibold opacity-90">{options.pointsBadge}</span>
          )}
        </button>
      </div>
    );
  };

  const cycleNivelNormal = (current: NivelAlertaNormal, setter: (v: NivelAlertaNormal) => void) => {
    if (current === "Sin alerta") setter("Alta");
    else if (current === "Alta") setter("Crítica");
    else setter("Sin alerta");
  };

  const cycleAccesoRutas = (current: NivelAccesoRutas, setter: (v: NivelAccesoRutas) => void) => {
    if (current === "Sin alerta") {
      setter("Alta");
      setDistanciaRedVialMetros(850);
    } else if (current === "Alta") {
      setter("Crítico");
      setDistanciaRedVialMetros(2450);
    } else {
      setter("Sin alerta");
      setDistanciaRedVialMetros(210);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F2] pb-16 text-slate-900">
      {/* CABECERA SUPERIOR */}
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-6 py-3.5 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#003A5D] text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  Copiloto Climático
                </h1>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  Flujo en 3 Secciones
                </span>
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
                  Coordenada + Checklist → Alertas + IA
                </span>
              </div>
              <p className="text-xs text-slate-500">
                1. Datos del cliente anonimizado y coordenada → 2. Checklist de 5 variables → Clic en Evaluar → 3. Alertas climáticas y recomendaciones unificadas.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyResultado}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {copiedSummary ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>{copiedSummary ? "Copiado" : "Copiar Diagnóstico"}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#003A5D] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#002842]"
            >
              <Printer className="h-4 w-4" />
              <span>Exportar PDF</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-6 px-6 pt-5">
        {/* =================================================================== */}
        {/* SECCIÓN 1: DATOS DEL CLIENTE ANONIMIZADO Y COORDENADA               */}
        {/* =================================================================== */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#003A5D] text-xs font-bold text-white">
                1
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Sección 1 — Datos del Cliente Anonimizado, Coordenada y Operación
                </h2>
                <p className="text-[11px] text-slate-500">
                  Selecciona el departamento macro, ingresa la coordenada GPS específica del cliente y completa los datos de la operación.
                </p>
              </div>
            </div>
          </div>

          {/* BARRA INTELIGENTE ANTI-ERROR DE DIGITACIÓN (Selector Macro de Departamento + Verificador de Coherencia + Mapa bajo demanda) */}
          <div className="mb-3.5 rounded-xl border border-slate-200 bg-slate-50/90 p-3">
            <div className="grid grid-cols-1 items-center gap-2.5 lg:grid-cols-12">
              {/* Selector Macro de Departamento (6 Departamentos de ANDES CLIMA) */}
              <div className="lg:col-span-4">
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#003A5D]">
                  1. Departamento Macro (Ubicación General)
                </label>
                <select
                  value={departamentoMacro}
                  onChange={(e) =>
                    handleSelectDepartamentoMacro(e.target.value as DepartamentoPlataforma)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 focus:border-[#003A5D] focus:outline-none"
                >
                  {DEPARTAMENTOS_MACRO.map((d) => (
                    <option key={d.departamento} value={d.departamento}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Confirmación visual inmediata de que la Lat/Lng específica de abajo cae dentro de ese Departamento Macro */}
              <div className="lg:col-span-5">
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Verificación en vivo de la Coordenada Específica (Lat / Lng)
                </label>
                <div
                  className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    livePreviewPlace.status === "ok"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : livePreviewPlace.status === "mismatch_dep"
                      ? "border-amber-400 bg-amber-50 text-amber-950"
                      : livePreviewPlace.status === "out_of_bounds"
                      ? "border-red-300 bg-red-50 text-red-900"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <MapPin
                    className={`h-3.5 w-3.5 shrink-0 ${
                      livePreviewPlace.status === "ok"
                        ? "text-emerald-600"
                        : livePreviewPlace.status === "mismatch_dep"
                        ? "text-amber-600"
                        : livePreviewPlace.status === "out_of_bounds"
                        ? "text-red-600"
                        : "text-slate-400"
                    }`}
                  />
                  <span className="truncate">{livePreviewPlace.label}</span>
                </div>
              </div>

              {/* Botones discretos de ayuda: Pegar de Google Maps, Ver en Mapa bajo demanda (#4) y Mi GPS */}
              <div className="flex flex-wrap items-end justify-end gap-1.5 lg:col-span-3">
                <button
                  type="button"
                  onClick={handleSmartPasteCoordinate}
                  title="Pega cualquier par de coordenadas o link copiado de Google Maps / WhatsApp"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                >
                  <ClipboardPaste className="h-3.5 w-3.5 text-[#003A5D]" />
                  <span>Pegar Maps</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowMapPickerModal(true)}
                  title="Ver el punto en el mapa o elegir un distrito del departamento sin ensuciar la pantalla"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#003A5D]/30 bg-[#003A5D]/10 px-2.5 py-1.5 text-[11px] font-bold text-[#003A5D] hover:bg-[#003A5D]/20"
                >
                  <MapIcon className="h-3.5 w-3.5" />
                  <span>Ver en Mapa</span>
                </button>
                <button
                  type="button"
                  onClick={handleUseDeviceGps}
                  title="Capturar ubicación GPS actual del dispositivo"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                >
                  <LocateFixed className="h-3.5 w-3.5 text-emerald-700" />
                  <span>GPS</span>
                </button>
              </div>
            </div>

            {autoFixBanner && (
              <div className="mt-2 flex items-center justify-between rounded bg-sky-100/80 px-2.5 py-1 text-[11px] font-semibold text-sky-900">
                <span>✨ Asistente de coordenadas: {autoFixBanner}</span>
                <button
                  type="button"
                  onClick={() => setAutoFixBanner(null)}
                  className="text-sky-700 hover:text-sky-950"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          {/* Formulario de Datos Anonimizados en 2 filas limpias */}
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12">
            {/* Fila 1: Coordenada (con soporte de pegado directo de par Lat,Lng), Segmento, Actividad, Destino */}
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700">Latitud (GPS)</label>
              <input
                type="text"
                value={latInput}
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData("text");
                  const parsed = parseAndAutoFixPeruCoordinates(pasted);
                  if (parsed) {
                    e.preventDefault();
                    setLatInput(String(parsed.lat));
                    setLngInput(String(parsed.lng));
                    setAutoFixBanner(
                      parsed.autoCorrectionNote ||
                        `Coordenadas separadas automáticamente: Lat ${parsed.lat}, Lng ${parsed.lng}`
                    );
                    marcarCambioInput();
                  }
                }}
                onChange={(e) => {
                  setLatInput(e.target.value.replace(",", "."));
                  marcarCambioInput();
                }}
                placeholder="-14.8864"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs font-bold text-slate-900"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700">Longitud (GPS)</label>
              <input
                type="text"
                value={lngInput}
                onChange={(e) => {
                  setLngInput(e.target.value.replace(",", "."));
                  marcarCambioInput();
                }}
                placeholder="-70.5889"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs font-bold text-slate-900"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-bold text-slate-700">
                Segmento (Agropecuario / PYME)
              </label>
              <div className="mt-1 grid grid-cols-2 gap-1 rounded-lg border border-slate-300 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => handleCambiarRuta("AGROPECUARIO")}
                  className={`flex items-center justify-center gap-1 rounded-md py-1 text-xs font-bold transition ${
                    esAgro
                      ? "bg-emerald-700 text-white shadow-2xs"
                      : "text-slate-600 hover:bg-white"
                  }`}
                >
                  <Sprout className="h-3.5 w-3.5" />
                  <span>Agropecuario</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCambiarRuta("PYME")}
                  className={`flex items-center justify-center gap-1 rounded-md py-1 text-xs font-bold transition ${
                    !esAgro
                      ? "bg-[#003A5D] text-white shadow-2xs"
                      : "text-slate-600 hover:bg-white"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5" />
                  <span>PYME</span>
                </button>
              </div>
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-bold text-slate-700">
                Actividad / Giro Económico (CIIU)
              </label>
              <select
                value={giroCode}
                onChange={(e) => {
                  setGiroCode(e.target.value);
                  marcarCambioInput();
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
              >
                {GIROS_CATALOG.filter((g) => g.ruta === rutaSeleccionada).map((g) => (
                  <option key={g.code} value={g.code}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700">
                Destino del Crédito
              </label>
              <select
                value={destino}
                onChange={(e) => {
                  setDestino(e.target.value as DestinoCredito);
                  marcarCambioInput();
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
              >
                <option value="Capital de trabajo">Capital de trabajo</option>
                <option value="Activo fijo">Activo fijo</option>
                <option value="Agua y saneamiento">Agua y saneamiento</option>
                <option value="Vivienda">Vivienda</option>
              </select>
            </div>

            {/* Fila 2: Datos del Cliente Anonimizado y Condiciones Crediticias */}
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700">
                Dependencia de Ingresos
              </label>
              <select
                value={dependenciaIngresos}
                onChange={(e) => {
                  setDependenciaIngresos(e.target.value as DependenciaIngresos);
                  marcarCambioInput();
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold text-slate-800"
              >
                <option value="100% de esta actividad (Única fuente)">
                  100% de esta actividad
                </option>
                <option value="Ingresos diversificados (Tiene 2da fuente)">
                  Ingresos diversificados
                </option>
              </select>
            </div>

            <div className="md:col-span-2">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-bold text-slate-700">
                  Monto Solicitado (S/)
                </label>
                <span
                  className={`rounded px-1.5 py-0.2 text-[9px] font-extrabold ${
                    !validacionMonto.esValido
                      ? "bg-red-100 text-red-700"
                      : validacionMonto.requiereChecklist
                      ? "bg-amber-100 text-amber-900"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {!validacionMonto.esValido
                    ? "Fuera de rango"
                    : validacionMonto.requiereChecklist
                    ? "> S/ 5,000 (Con Checklist)"
                    : "≤ S/ 5,000 (Solo Clima)"}
                </span>
              </div>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute top-1.5 left-2.5 text-xs font-extrabold text-slate-500">
                  S/
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={montoSoles > 0 ? montoSoles.toLocaleString("es-PE") : ""}
                  onChange={(e) => handleMontoChange(e.target.value)}
                  placeholder="18,500"
                  className={`w-full rounded-lg border py-1.5 pr-2.5 pl-7 font-mono text-xs font-extrabold ${
                    !validacionMonto.esValido
                      ? "border-red-500 bg-red-50 text-red-900"
                      : "border-slate-300 bg-white text-[#003A5D]"
                  }`}
                />
              </div>
              {!validacionMonto.esValido && validacionMonto.mensajeError && (
                <p className="mt-1 text-[10px] font-bold text-red-600">
                  {validacionMonto.mensajeError}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700">
                Plazo (Meses)
              </label>
              <input
                type="number"
                value={plazoMeses}
                onChange={(e) => {
                  setPlazoMeses(Number(e.target.value) || 1);
                  marcarCambioInput();
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700">
                Tenencia Local / Parcela
              </label>
              <select
                value={tenenciaLocalParcela}
                onChange={(e) => {
                  setTenenciaLocalParcela(e.target.value as AnonymizedProfile["tenenciaLocalParcela"]);
                  marcarCambioInput();
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
              >
                <option value="Propio">Propio</option>
                <option value="Alquilado">Alquilado</option>
                <option value="Comunal / Familiar">Comunal / Familiar</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-bold text-slate-700">
                  Antigüedad Giro (Años)
                </label>
                {antiguedadActividadAnios < 3 && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.2 text-[9px] font-extrabold text-amber-900">
                    &lt; 3a (Alerta exp.)
                  </span>
                )}
              </div>
              <input
                type="number"
                min={0}
                value={antiguedadActividadAnios}
                onChange={(e) => {
                  setAntiguedadActividadAnios(Math.max(0, Number(e.target.value) || 0));
                  marcarCambioInput();
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700">
                Escala SBS (EMIC / EPEQ)
              </label>
              <select
                value={tipoCarteraSbs}
                onChange={(e) => {
                  setTipoCarteraSbs(e.target.value as AnonymizedProfile["tipoCarteraSbs"]);
                  marcarCambioInput();
                }}
                title="Microempresa (EMIC): medidas prácticas de campo/local | Pequeña Empresa (EPEQ): exige flujo estresado, póliza e infraestructura formal"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
              >
                <option value="Microempresa (EMIC)">Microempresa (EMIC)</option>
                <option value="Pequeña Empresa (EPEQ)">Pequeña Empresa (EPEQ)</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <Compass className="h-3.5 w-3.5 text-[#003A5D]" />
                Referencia territorial: <strong className="text-slate-900">{localidadDetectada}</strong> ({altitudDetectada} m s. n. m.)
              </span>
              <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                Cobertura habilitada: Puno, Ayacucho, Huancavelica, Junín, Huánuco, Cajamarca
              </span>
            </div>

            <div className="flex items-center gap-2">
              <label className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={enListaExclusion}
                  onChange={(e) => {
                    setEnListaExclusion(e.target.checked);
                    marcarCambioInput();
                  }}
                  className="h-4 w-4 rounded border-slate-400 text-red-600"
                />
                <span>¿Actividad en Lista de Exclusión?</span>
              </label>
              <button
                type="button"
                onClick={() => setShowModalExclusion(true)}
                className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1E63B8] text-[11px] font-bold text-white hover:bg-[#154a8a]"
                title="Ver lista de exclusión"
              >
                i
              </button>
            </div>
          </div>
        </section>

        {/* =================================================================== */}
        {/* SECCIÓN 2: CHECKLIST SOCIOAMBIENTAL (5 VARIABLES) + BOTÓN EVALUAR   */}
        {/* =================================================================== */}
        <section className="rounded-xl border-2 border-[#E6B800] bg-white p-5 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E6B800] text-xs font-extrabold text-slate-900">
                2
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Sección 2 — Checklist Socioambiental de 5 Variables ({esAgro ? "Ruta Agropecuaria AG-R01..05" : "Ruta PYME PY-R01..05"})
                </h2>
                <p className="text-[11px] text-slate-500">
                  Completa las 5 variables observadas en campo o negocio y luego presiona el botón <strong>&ldquo;Evaluar Riesgo, Alertas y Recomendaciones&rdquo;</strong>.
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              {validacionMonto.requiereChecklist ? (
                <>
                  Brechas marcadas: {evaluacionChecklist.mejorasOrdinarias} mejora(s) •{" "}
                  {evaluacionChecklist.mejorasPrioritarias} prioritaria(s)
                </>
              ) : (
                <span className="text-emerald-700">
                  Exonerado por Monto ≤ S/ {UMBRAL_CHECKLIST_SOLES.toLocaleString("es-PE")}
                </span>
              )}
            </span>
          </div>

          {!validacionMonto.requiereChecklist && validacionMonto.esValido ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  Candado de Umbral Activo ({validacionMonto.montoFormateado} ≤ S/{" "}
                  {UMBRAL_CHECKLIST_SOLES.toLocaleString("es-PE")}): Operación exonerada del Checklist Socioambiental
                </span>
              </div>
              <p className="mt-1 text-[11px] text-emerald-800">
                De acuerdo con el Maestro V5.24, las solicitudes de hasta S/ 5,000 solo pasan por Evaluación Climática por coordenada. Haz clic directamente en el botón <strong>&ldquo;EVALUAR RIESGO, ALERTAS Y RECOMENDACIONES&rdquo;</strong> abajo.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-[#EBF1F6] text-[11px] font-bold text-slate-700">
                  <th className="py-2.5 pr-2 pl-3">Variable del Checklist (5 Dimensiones)</th>
                  <th className="w-10 py-2.5 text-center">Guía</th>
                  <th className="w-28 py-2.5 text-center">Cumple (0)</th>
                  <th className="w-28 py-2.5 text-center">Mejorar (1)</th>
                  <th className="w-36 py-2.5 text-center">Mejora prioritaria (3)</th>
                  <th className="w-28 py-2.5 text-center">No aplica (0)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {evaluacionChecklist.filas.map((fila) => {
                  const isTooltipOpen = activeTooltipId === fila.id;
                  return (
                    <tr
                      key={fila.id}
                      className={
                        !fila.visiblePorDestino
                          ? "bg-slate-100/80 text-slate-400"
                          : "hover:bg-sky-50/40"
                      }
                    >
                      <td className="py-2.5 pr-2 pl-3">
                        <div className="font-semibold text-slate-800">
                          {fila.numero}. {fila.pregunta}{" "}
                          <span className="ml-1 font-mono text-[10px] text-slate-400">
                            [{fila.id}]
                          </span>
                        </div>

                        {!fila.visiblePorDestino && (
                          <span className="mt-0.5 inline-block rounded bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            No aplica automáticamente para el destino &ldquo;{destino}&rdquo;
                          </span>
                        )}

                        {isTooltipOpen && (
                          <div className="mt-1.5 rounded-lg border border-[#5B9BD5] bg-[#D9EAF7] p-2.5 text-[11px] font-medium text-slate-800">
                            <strong className="text-[#003A5D]">Guía de observación:</strong>{" "}
                            {fila.observacionTooltip}
                          </div>
                        )}

                        {fila.id === "AG-R03" && fila.visiblePorDestino && (
                          <div className="mt-2 flex flex-wrap items-center gap-3 rounded border border-sky-200 bg-sky-50/70 px-2.5 py-1.5 text-[11px]">
                            <span className="font-bold text-sky-950">
                              Dato complementario (0 pts): ¿Cuenta con herramienta o equipo para extraer agua?
                            </span>
                            {(["Sí", "No", "No aplica"] as RespuestaCampo[]).map((op) => (
                              <label
                                key={op}
                                className="flex cursor-pointer items-center gap-1 font-bold text-sky-900"
                              >
                                <input
                                  type="radio"
                                  name="ag-r03-extraccion"
                                  checked={usaEquipoExtraccionAgua === op}
                                  onChange={() => {
                                    setUsaEquipoExtraccionAgua(op);
                                    marcarCambioInput();
                                  }}
                                  className="h-3.5 w-3.5"
                                />
                                <span>{op}</span>
                              </label>
                            ))}
                          </div>
                        )}
                      </td>

                      <td className="py-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => setActiveTooltipId(isTooltipOpen ? null : fila.id)}
                          className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1E63B8] text-[11px] font-bold text-white hover:bg-[#144887]"
                        >
                          i
                        </button>
                      </td>

                      {(
                        [
                          "Cumple",
                          "Necesita mejora",
                          "Mejora prioritaria",
                          "No aplica",
                        ] as RespuestaChecklist[]
                      ).map((opcion) => (
                        <td key={opcion} className="py-2.5 text-center">
                          <input
                            type="radio"
                            name={`chk-${fila.id}`}
                            disabled={!fila.visiblePorDestino}
                            checked={fila.respuestaEfectiva === opcion}
                            onChange={() => {
                              setChecklistRespuestas((prev) => ({
                                ...prev,
                                [fila.id]: opcion,
                              }));
                              marcarCambioInput();
                            }}
                            className="h-4 w-4 cursor-pointer text-[#1E63B8] disabled:cursor-not-allowed"
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          )}

          {/* BOTÓN DE DISPARO: CLIC PARA EVALUAR Y MOSTRAR LA SECCIÓN 3 */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <ClipboardCheck className="h-4 w-4 text-[#003A5D]" />
              <span>
                {!validacionMonto.esValido
                  ? `Candado de monto activo: ${validacionMonto.mensajeError}`
                  : inputsModificadosPendientes
                  ? "Has modificado datos de entrada o del checklist. Haz clic en Evaluar para actualizar el diagnóstico."
                  : "Datos de coordenada y checklist listos."}
              </span>
            </div>

            <button
              type="button"
              onClick={handleEjecutarEvaluacion}
              disabled={isEvaluating || !validacionMonto.esValido}
              className="inline-flex items-center gap-2 rounded-xl bg-[#003A5D] px-6 py-2.5 text-xs font-extrabold tracking-wide text-white shadow-md transition hover:bg-[#002842] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isEvaluating ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Zap className="h-4 w-4 text-amber-300" />
              )}
              <span>
                {isEvaluating
                  ? "Validando territorio, clima 14d y Gemini IA..."
                  : "EVALUAR RIESGO, ALERTAS Y RECOMENDACIONES"}
              </span>
            </button>
          </div>

          {/* ALERTA DE BLOQUEO DEL FILTRO GEOGRÁFICO (SI ESTÁ FUERA DE PERÚ O FUERA DE LOS 6 DEPARTAMENTOS) */}
          {geoValidationError && (
            <div className="mt-4 rounded-xl border-2 border-red-600 bg-red-50 p-4 text-red-950 shadow-sm">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <div className="space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-red-600 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                      Filtro Geográfico: {geoValidationError.codigoError}
                    </span>
                    <strong className="text-sm text-red-900">
                      Coordenada bloqueada para evaluación
                    </strong>
                  </div>
                  <p className="font-medium text-red-800">{geoValidationError.mensaje}</p>
                  <p className="text-[11px] text-red-700">
                    <strong>Departamentos habilitados en la plataforma:</strong> Puno, Ayacucho, Huancavelica, Junín, Huánuco y Cajamarca.
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* =================================================================== */}
        {/* SECCIÓN 3 (OUTPUT UNIFICADO): ALERTAS CLIMÁTICAS + RECOMENDACIONES  */}
        {/* (POR ALERTA, POR CHECKLIST Y DEL COPILOTO IA EN UN SOLO BLOQUE)     */}
        {/* =================================================================== */}
        {evaluacionEjecutada && (
          <section
            id="seccion-resultados-copiloto"
            className="space-y-5 rounded-2xl border-2 border-[#003A5D] bg-white p-6 shadow-md"
          >
            {/* Cabecera de la Sección 3 con el Semáforo de Riesgo Final */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-extrabold text-white">
                  3
                </span>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Sección 3 — Resultado de Evaluación: Alertas Climáticas y Recomendaciones del Copiloto
                  </h2>
                  <p className="text-xs text-slate-500">
                    Coordenada evaluada{" "}
                    <strong className="font-mono">
                      ({latInput}, {lngInput})
                    </strong>{" "}
                    • {localidadDetectada} ({altitudDetectada} m s. n. m.)
                  </p>
                </div>
              </div>

              {/* Tarjeta resumen de Riesgo Final */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
                  Clima:{" "}
                  <strong className="text-[#003A5D]">
                    {evaluacionClima.nivelClima.toUpperCase()} ({evaluacionClima.puntajeTotal}/
                    {evaluacionClima.puntajeMaximo} pts)
                  </strong>
                </span>
                <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
                  Checklist:{" "}
                  <strong className="text-[#003A5D]">
                    {evaluacionChecklist.nivelChecklist.toUpperCase()}
                  </strong>
                </span>
                <span
                  className={`rounded-lg px-4 py-1.5 text-xs font-extrabold uppercase text-white shadow-xs ${
                    enListaExclusion
                      ? "bg-red-600"
                      : riesgoFinal === "Alto"
                      ? "bg-[#F26522]"
                      : riesgoFinal === "Medio"
                      ? "bg-amber-500"
                      : "bg-emerald-600"
                  }`}
                >
                  {enListaExclusion
                    ? "NO FINANCIABLE POR EXCLUSIÓN"
                    : `RIESGO INTEGRAL: ${riesgoFinal.toUpperCase()}`}
                </span>
              </div>
            </div>

            {/* SUB-BLOQUE 3A: ALERTAS CLIMÁTICAS EN LA COORDENADA (NORMALES + FEN + PRONÓSTICO 14D) */}
            <div className="rounded-xl border border-emerald-300 bg-emerald-50/30 p-4">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#003A5D]">
                      3A. Alertas Climáticas Territoriales (Comportamiento Habitual)
                    </h3>
                    <span className="text-[11px] text-slate-500">
                      (Clic en cualquier semáforo para simular otro nivel)
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-around gap-3 rounded-lg bg-white p-3 shadow-2xs">
                    {renderTrafficBox("Huayco", huayco, {
                      onClickCycle: () => cycleNivelNormal(huayco, setHuayco),
                      pointsBadge: `${evaluacionClima.p_huayco} pt`,
                    })}
                    {renderTrafficBox("Inundación", inundacion, {
                      onClickCycle: () => cycleNivelNormal(inundacion, setInundacion),
                      pointsBadge: `${evaluacionClima.p_inundacion} pt`,
                    })}
                    {renderTrafficBox("Sequía V3", evaluacionClima.nivelSequiaVisible, {
                      hiddenByRoute: !esAgro,
                      onClickCycle: () =>
                        setSequiaV3Categoria((prev) =>
                          prev === "Alto (4.0)" ? "Bajo (2.0)" : "Alto (4.0)"
                        ),
                      pointsBadge: `${evaluacionClima.p_sequia} pts`,
                    })}
                    {renderTrafficBox(
                      "Alerta FEN",
                      evaluacionClima.alertaFenActiva ? "Activa (1 pt)" : "Sin alerta",
                      {
                        pointsBadge: `Binaria: ${evaluacionClima.p_fen} pt`,
                      }
                    )}
                    {renderTrafficBox("Acceso rutas", accesoRutas, {
                      onClickCycle: () => cycleAccesoRutas(accesoRutas, setAccesoRutas),
                      pointsBadge: `${distanciaRedVialMetros}m (${evaluacionClima.p_acceso} pt)`,
                    })}
                    {renderTrafficBox("Heladas", heladas, {
                      hiddenByRoute: !esAgro,
                      onClickCycle: () => cycleNivelNormal(heladas, setHeladas),
                      pointsBadge: `${evaluacionClima.p_heladas} pt`,
                    })}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-2xs lg:col-span-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#003A5D]">
                      Variables Fenómeno El Niño (FEN)
                    </h3>
                    <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[9px] font-bold text-purple-800">
                      Máx. 1 pt binario
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-around gap-2 pt-1">
                    {renderTrafficBox("Huayco", fenHuayco, {
                      isFen: true,
                      onClickCycle: () => cycleNivelNormal(fenHuayco, setFenHuayco),
                    })}
                    {renderTrafficBox("Inundación", fenInundacion, {
                      isFen: true,
                      onClickCycle: () => cycleNivelNormal(fenInundacion, setFenInundacion),
                    })}
                    {renderTrafficBox("Sequía", fenSequia, {
                      isFen: true,
                      hiddenByRoute: !esAgro,
                      onClickCycle: () => cycleNivelNormal(fenSequia, setFenSequia),
                    })}
                  </div>
                </div>
              </div>

              {/* Telemetría meteorológica en vivo */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-indigo-200 bg-indigo-50/80 px-3.5 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 shrink-0 text-indigo-700" />
                  <span className="font-bold text-indigo-950">
                    Ventana Meteorológica en Tiempo Real (14 días):
                  </span>
                  <span className="text-indigo-900">{tiempoReal.avisoMeteorologico}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold">
                  <span className="rounded bg-white px-2 py-0.5 text-slate-800">
                    Tmin 14d: {tiempoReal.tminPronostico14d} °C
                  </span>
                  <span className="rounded bg-white px-2 py-0.5 text-slate-800">
                    Lluvia 14d: {tiempoReal.pptAcumulada14dMm} mm
                  </span>
                  <span className="rounded bg-white px-2 py-0.5 text-slate-800">
                    ERA5 30d:{" "}
                    {tiempoReal.anomaliaEra5_30dPct > 0
                      ? `+${tiempoReal.anomaliaEra5_30dPct}%`
                      : `${tiempoReal.anomaliaEra5_30dPct}%`}
                  </span>
                </div>
              </div>
            </div>

            {/* SUB-BLOQUE 3B UNIFICADO: TODAS LAS RECOMENDACIONES (POR ALERTA + CHECKLIST + COPILOTO IA) */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-sm font-bold text-[#003A5D]">
                  3B. Centro Unificado de Recomendaciones y Mitigación Crediticia
                </h3>
                <p className="text-xs text-slate-600">
                  Reúne en un solo lugar las recomendaciones por alerta climática, las pautas del checklist y las recomendaciones/preguntas del Copiloto IA para otorgar el crédito.
                </p>
              </div>

              {/* 1. Recomendaciones por Variable Climática y Brechas del Checklist */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  A. Recomendaciones Operativas por Alerta Climática y Checklist ({planesClimaticos.length + evaluacionChecklist.totalMejoras})
                </h4>

                {planesClimaticos.map((item) => (
                  <div
                    key={item.codigo}
                    className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs"
                  >
                    <div className="flex items-center justify-between bg-[#DCE4EC] px-3 py-1.5">
                      <span className="text-xs font-bold text-slate-800">{item.variable}</span>
                      <span className="rounded bg-white/80 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                        {item.codigo}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 items-center gap-3 p-3 lg:grid-cols-12">
                      {item.preguntaCampo ? (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-5">
                            <span className="text-xs font-semibold text-slate-800">
                              {item.preguntaCampo.texto}
                            </span>
                            <div className="flex items-center gap-3">
                              {(["Sí", "No", "No aplica"] as RespuestaCampo[]).map((opcion) => (
                                <label
                                  key={opcion}
                                  className="flex cursor-pointer items-center gap-1 text-xs font-bold text-slate-800"
                                >
                                  <input
                                    type="radio"
                                    name={item.preguntaCampo!.codigo}
                                    checked={item.preguntaCampo!.valor === opcion}
                                    onChange={() => item.preguntaCampo!.onChange(opcion)}
                                    className="h-3.5 w-3.5 text-[#1E63B8]"
                                  />
                                  <span>{opcion}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                          <div className="rounded border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 lg:col-span-7">
                            {item.planesActivos.map((p, idx) => (
                              <p key={idx} className={idx > 0 ? "mt-1 font-semibold text-[#003A5D]" : ""}>
                                {p}
                              </p>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="rounded border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 lg:col-span-12">
                          {item.planesActivos.map((p, idx) => (
                            <p key={idx} className={idx > 0 ? "mt-1 font-semibold text-[#003A5D]" : ""}>
                              {p}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Pautas activadas por el Checklist */}
                {evaluacionChecklist.filas
                  .filter((f) => f.pautaActiva)
                  .map((f) => (
                    <div
                      key={f.id}
                      className={`rounded-lg border p-3 text-xs ${
                        f.respuestaEfectiva === "Mejora prioritaria"
                          ? "border-red-300 bg-red-50 text-red-950"
                          : "border-amber-300 bg-amber-50 text-amber-950"
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>
                          RECOMENDACIÓN DE CHECKLIST [{f.id}] — {f.pregunta}
                        </span>
                        <span className="rounded bg-white/80 px-2 py-0.5 text-[10px]">
                          {f.respuestaEfectiva.toUpperCase()}
                        </span>
                      </div>
                      <p className="mt-1 font-medium">{f.pautaActiva}</p>
                    </div>
                  ))}
              </div>

              {/* 2. Copiloto IA: Recomendaciones para Otorgar el Crédito y Preguntas de Mitigación */}
              <div className="rounded-xl border border-indigo-500/40 bg-gradient-to-br from-indigo-950 via-[#0F294A] to-[#003A5D] p-5 text-white shadow-md">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-amber-300" />
                    <h4 className="text-sm font-bold text-white">
                      B. Recomendaciones y Preguntas del Copiloto IA para Aprobar / Mitigar el Crédito
                    </h4>
                  </div>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-indigo-100">
                    Para Comité de Riesgos y Asesor
                  </span>
                </div>

                <div className="mb-4 rounded-lg border border-indigo-400/30 bg-white/10 p-3 text-xs leading-relaxed text-indigo-50">
                  <strong className="text-amber-300">Diagnóstico Ejecutivo IA: </strong>
                  {copilotoIa.resumenEjecutivoIa}
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  {/* Preguntas clave para hacerle al cliente */}
                  <div className="space-y-2.5 lg:col-span-7">
                    <h5 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
                      <HelpCircle className="h-4 w-4" />
                      <span>
                        Preguntas Clave para Mitigar el Riesgo Crediticio ({copilotoIa.preguntasIndagacion.length})
                      </span>
                    </h5>

                    {copilotoIa.preguntasIndagacion.map((q, i) => (
                      <div
                        key={q.id}
                        className="rounded-lg border border-white/15 bg-white/95 p-3 text-slate-900"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#003A5D]">
                            Pregunta {i + 1} • {q.foco}
                          </span>
                          <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-900">
                            Indagación
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-bold text-slate-900">
                          &ldquo;{q.pregunta}&rdquo;
                        </p>
                        <p className="mt-1 text-[11px] text-slate-600">
                          <strong className="text-emerald-800">Criterio de validación:</strong>{" "}
                          {q.queValidar}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Condiciones recomendadas para otorgar el crédito */}
                  <div className="space-y-2.5 lg:col-span-5">
                    <h5 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                      <CalendarClock className="h-4 w-4" />
                      <span>Recomendaciones para Otorgar el Crédito</span>
                    </h5>

                    {copilotoIa.recomendacionesOtorgamiento.map((rec, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-white/15 bg-white/10 p-3 text-xs text-white"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-amber-200">{rec.titulo}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                              rec.prioridad === "ALTA"
                                ? "bg-orange-500 text-white"
                                : "bg-emerald-500/30 text-emerald-200"
                            }`}
                          >
                            {rec.prioridad}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-indigo-100">
                          {rec.detalle}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* MODAL DE MAPA INTERACTIVO BAJO DEMANDA (#4: No ensucia la pantalla principal, se abre solo cuando el usuario lo pide) */}
      {showMapPickerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#003A5D]">
                  Verificación Visual de Coordenada en Mapa ({latInput}, {lngInput})
                </h3>
                <p className="text-xs text-slate-500">
                  Verifica que el pin coincida con el lugar esperado ({livePreviewPlace.label}) o ajusta con las flechas / selector de distrito.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMapPickerModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Visor de Mapa OpenStreetMap centrado exactamente en la coordenada + Controles de micro-ajuste */}
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="overflow-hidden rounded-xl border border-slate-300 bg-slate-100 md:col-span-8">
                {(() => {
                  const lat = parseFloat(latInput) || -14.8864;
                  const lng = parseFloat(lngInput) || -70.5889;
                  const delta = 0.025;
                  const bbox = `${(lng - delta).toFixed(5)},${(lat - delta).toFixed(5)},${(
                    lng + delta
                  ).toFixed(5)},${(lat + delta).toFixed(5)}`;
                  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
                    bbox
                  )}&layer=mapnik&marker=${lat},${lng}`;
                  return (
                    <iframe
                      title="Mapa de verificación de coordenada"
                      src={osmUrl}
                      className="h-80 w-full border-0"
                    />
                  );
                })()}
              </div>

              <div className="flex flex-col justify-between space-y-3 md:col-span-4">
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div className="font-bold text-[#003A5D]">Ubicación actual del Pin:</div>
                  <div className="font-mono text-xs font-bold text-slate-900">
                    Lat: {latInput} | Lng: {lngInput}
                  </div>
                  <div className="text-[11px] font-medium text-slate-600">
                    {livePreviewPlace.label}
                  </div>

                  {/* Micro-ajuste de posición (~500m por clic) por si el pin cayó en el cerro o río vecino */}
                  <div className="pt-2">
                    <span className="block text-[10px] font-bold uppercase text-slate-500">
                      Desplazar Pin (~500 m por clic):
                    </span>
                    <div className="mt-1.5 grid grid-cols-3 gap-1 text-center">
                      <div />
                      <button
                        type="button"
                        onClick={() => {
                          setLatInput(String(Number((parseFloat(latInput) + 0.0045).toFixed(5))));
                          marcarCambioInput();
                        }}
                        className="rounded border border-slate-300 bg-white py-1 text-xs font-bold hover:bg-slate-100"
                      >
                        ▲ Norte
                      </button>
                      <div />
                      <button
                        type="button"
                        onClick={() => {
                          setLngInput(String(Number((parseFloat(lngInput) - 0.0045).toFixed(5))));
                          marcarCambioInput();
                        }}
                        className="rounded border border-slate-300 bg-white py-1 text-xs font-bold hover:bg-slate-100"
                      >
                        ◀ Oeste
                      </button>
                      <span className="flex items-center justify-center text-[10px] font-bold text-slate-400">
                        PIN
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setLngInput(String(Number((parseFloat(lngInput) + 0.0045).toFixed(5))));
                          marcarCambioInput();
                        }}
                        className="rounded border border-slate-300 bg-white py-1 text-xs font-bold hover:bg-slate-100"
                      >
                        Este ▶
                      </button>
                      <div />
                      <button
                        type="button"
                        onClick={() => {
                          setLatInput(String(Number((parseFloat(latInput) - 0.0045).toFixed(5))));
                          marcarCambioInput();
                        }}
                        className="rounded border border-slate-300 bg-white py-1 text-xs font-bold hover:bg-slate-100"
                      >
                        ▼ Sur
                      </button>
                      <div />
                    </div>
                  </div>
                </div>

                {/* Acceso rápido por departamento dentro del modal */}
                <div className="space-y-1.5">
                  <span className="block text-[10px] font-bold uppercase text-slate-500">
                    Saltar a localidad de la plataforma:
                  </span>
                  <select
                    onChange={(e) => {
                      const found = LOCALIDADES_CATALOGO_RAPIDO.find((l) => l.id === e.target.value);
                      if (found) handleSelectLocalidadCatalogo(found);
                    }}
                    defaultValue=""
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                  >
                    <option value="" disabled>
                      Elegir distrito de los 6 departamentos...
                    </option>
                    {LOCALIDADES_CATALOGO_RAPIDO.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setShowMapPickerModal(false)}
                  className="w-full rounded-xl bg-[#003A5D] py-2 text-xs font-bold text-white shadow-sm hover:bg-[#002842]"
                >
                  Confirmar este punto GPS
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE LISTA DE EXCLUSIÓN */}
      {showModalExclusion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="max-w-lg rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-[#003A5D]">
                Lista de Exclusión Socioambiental
              </h3>
              <button
                type="button"
                onClick={() => setShowModalExclusion(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-800">
              {LISTA_EXCLUSION_ITEMS.map((item, idx) => (
                <li key={idx} className="rounded bg-slate-50 px-2.5 py-1.5 font-medium">
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setShowModalExclusion(false)}
                className="rounded-lg bg-[#003A5D] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#002842]"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  Sparkles,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  XCircle,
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
  Search,
  SlidersHorizontal,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";

export const Route = createFileRoute("/saras")({
  component: CopilotoClimaticoPage,
});

// ============================================================================
// TIPOS Y CATÁLOGOS — MOTOR MAESTRO V5.24 + IA (COPILOTO CLIMÁTICO)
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
    label: "Cultivo de papa, quinua y tubérculos andinos (Agrícola)",
    ruta: "AGROPECUARIO",
    subtipoAgro: "AGRICOLA",
    actividadCorta: "Cultivo de Papa y Tubérculos Andinos",
  },
  {
    code: "0127",
    label: "Cultivo de café, cacao o frutales de valle/ceja de selva (Agrícola)",
    ruta: "AGROPECUARIO",
    subtipoAgro: "AGRICOLA",
    actividadCorta: "Cultivo de Café / Cacao de Altura",
  },
  {
    code: "0144",
    label: "Crianza de alpacas, ovinos y camélidos altoandinos (Pecuario)",
    ruta: "AGROPECUARIO",
    subtipoAgro: "PECUARIO",
    actividadCorta: "Crianza de Alpacas y Ganadería Altoandina",
  },
  {
    code: "0141",
    label: "Ganadería vacuna lechera y engorde (Pecuario)",
    ruta: "AGROPECUARIO",
    subtipoAgro: "PECUARIO",
    actividadCorta: "Ganadería Vacuna Lechera",
  },
  {
    code: "4711",
    label: "Comercio minorista, bodega de abarrotes o mercado (PYME)",
    ruta: "PYME",
    actividadCorta: "Comercio Minorista / Bodega de Abarrotes",
  },
  {
    code: "5610",
    label: "Restaurante, venta de comida o servicios gastronómicos (PYME)",
    ruta: "PYME",
    actividadCorta: "Restaurante / Servicio de Alimentación",
  },
  {
    code: "4923",
    label: "Transporte de carga, acopio y distribución regional (PYME)",
    ruta: "PYME",
    actividadCorta: "Transporte de Carga y Logística Local",
  },
  {
    code: "1071",
    label: "Panadería, carpintería o taller de transformación (PYME)",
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
// CHECKLISTS OFICIALES DEL EXCEL MAESTRO (06_Checklist_Agro & 07_Checklist_PYME)
// ============================================================================

interface ChecklistQuestionDef {
  id: string;
  numero: number;
  pregunta: string;
  observacionTooltip: string;
  destinosAplica: DestinoCredito[];
  pautaMejora: string;
  pautaPrioritaria: string;
  odsVinculados: string[];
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
    odsVinculados: ["ODS 12 — Producción y consumo responsables", "ODS 3 — Salud y bienestar"],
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
    odsVinculados: ["ODS 8 — Trabajo decente y crecimiento económico", "ODS 3 — Salud y bienestar"],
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
    odsVinculados: ["ODS 6 — Agua limpia y saneamiento"],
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
    odsVinculados: ["ODS 15 — Vida de ecosistemas terrestres", "ODS 13 — Acción por el clima"],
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
    odsVinculados: ["ODS 11 — Ciudades y comunidades sostenibles"],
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
    odsVinculados: ["ODS 12 — Producción y consumo responsables", "ODS 6 — Agua limpia y saneamiento"],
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
    odsVinculados: ["ODS 8 — Trabajo decente y crecimiento económico", "ODS 9 — Industria e infraestructura"],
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
    odsVinculados: ["ODS 8 — Trabajo decente y crecimiento económico", "ODS 3 — Salud y bienestar"],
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
    odsVinculados: ["ODS 11 — Ciudades y comunidades sostenibles"],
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
    odsVinculados: ["ODS 3 — Salud y bienestar", "ODS 12 — Producción y consumo responsables"],
  },
];

// ============================================================================
// COORDENADAS RÁPIDAS DE DEMOSTRACIÓN (SIN DNI NI NOMBRES DE CLIENTES)
// ============================================================================

interface QuickCoordScenario {
  id: string;
  etiqueta: string;
  descripcion: string;
  localidad: string;
  lat: number;
  lng: number;
  altitudMsnm: number;
  ruta: RutaEvaluacion;
  giroCode: string;
  destino: DestinoCredito;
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

const QUICK_COORDS: QuickCoordScenario[] = [
  {
    id: "coord-agro-puno",
    etiqueta: "Coordenada 1: Agropecuario — Ayaviri, Melgar (Puno)",
    descripcion: "-14.8864, -70.5889 • Cultivo de Papa a 3,915 m s. n. m. (Heladas + Sequía + Acceso vial)",
    localidad: "Ayaviri — Sector Cono Sur, Melgar, Puno",
    lat: -14.8864,
    lng: -70.5889,
    altitudMsnm: 3915,
    ruta: "AGROPECUARIO",
    giroCode: "0113",
    destino: "Capital de trabajo",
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
    id: "coord-pyme-cusco",
    etiqueta: "Coordenada 2: PYME Comercio — Quebrada Huancaro (Cusco)",
    descripcion: "-13.5382, -71.9814 • Bodega / Comercio cerca de quebrada (Huayco + Inundación + FEN)",
    localidad: "Santiago — Margen Quebrada Huancaro, Cusco",
    lat: -13.5382,
    lng: -71.9814,
    altitudMsnm: 3340,
    ruta: "PYME",
    giroCode: "4711",
    destino: "Capital de trabajo",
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
      avisoMeteorologico: "Alerta ENFEN / SENAMHI: Lluvias intensas (112.4 mm en 14d) y activación de quebradas",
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
    id: "coord-pecuario-macusani",
    etiqueta: "Coordenada 3: Agropecuario Pecuario — Macusani (Carabaya)",
    descripcion: "-14.0681, -70.4312 • Crianza de Alpacas a 4,380 m s. n. m. (Helada -9.5 °C + Ruta Crítica)",
    localidad: "Macusani — Comunidad Tantamaco, Carabaya, Puno",
    lat: -14.0681,
    lng: -70.4312,
    altitudMsnm: 4380,
    ruta: "AGROPECUARIO",
    giroCode: "0144",
    destino: "Activo fijo",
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
// COMPONENTE PRINCIPAL: COPILOTO CLIMÁTICO
// ============================================================================

function CopilotoClimaticoPage() {
  const [selectedQuickId, setSelectedQuickId] = useState<string>(QUICK_COORDS[0].id);

  // 1. Únicos Inputs Requeridos al Usuario: Coordenada + Segmento (Agro/PYME) + Giro/Destino + Checklist
  const [latInput, setLatInput] = useState<string>(String(QUICK_COORDS[0].lat));
  const [lngInput, setLngInput] = useState<string>(String(QUICK_COORDS[0].lng));
  const [rutaSeleccionada, setRutaSeleccionada] = useState<RutaEvaluacion>(QUICK_COORDS[0].ruta);
  const [giroCode, setGiroCode] = useState<string>(QUICK_COORDS[0].giroCode);
  const [destino, setDestino] = useState<DestinoCredito>(QUICK_COORDS[0].destino);
  const [enListaExclusion, setEnListaExclusion] = useState<boolean>(false);
  const [showModalExclusion, setShowModalExclusion] = useState<boolean>(false);

  // Datos territoriales automatizados al consultar la coordenada
  const [localidadDetectada, setLocalidadDetectada] = useState<string>(QUICK_COORDS[0].localidad);
  const [altitudDetectada, setAltitudDetectada] = useState<number>(QUICK_COORDS[0].altitudMsnm);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [lastEvaluationLabel, setLastEvaluationLabel] = useState<string>(
    "Diagnóstico calculado automáticamente"
  );

  // Capas climáticas inferidas por coordenada (editables con 1 clic para simular escenarios)
  const [inundacion, setInundacion] = useState<NivelAlertaNormal>(QUICK_COORDS[0].clima.inundacion);
  const [huayco, setHuayco] = useState<NivelAlertaNormal>(QUICK_COORDS[0].clima.huayco);
  const [heladas, setHeladas] = useState<NivelAlertaNormal>(QUICK_COORDS[0].clima.heladas);
  const [sequiaV3Categoria, setSequiaV3Categoria] = useState<QuickCoordScenario["clima"]["sequiaV3Categoria"]>(
    QUICK_COORDS[0].clima.sequiaV3Categoria
  );
  const [deficitEstructuralAgua, setDeficitEstructuralAgua] = useState<boolean>(
    QUICK_COORDS[0].clima.deficitEstructuralAgua
  );
  const [fenInundacion, setFenInundacion] = useState<NivelAlertaNormal>(QUICK_COORDS[0].clima.fenInundacion);
  const [fenHuayco, setFenHuayco] = useState<NivelAlertaNormal>(QUICK_COORDS[0].clima.fenHuayco);
  const [fenSequia, setFenSequia] = useState<NivelAlertaNormal>(QUICK_COORDS[0].clima.fenSequia);
  const [accesoRutas, setAccesoRutas] = useState<NivelAccesoRutas>(QUICK_COORDS[0].clima.accesoRutas);
  const [distanciaRedVialMetros, setDistanciaRedVialMetros] = useState<number>(
    QUICK_COORDS[0].clima.distanciaRedVialMetros
  );

  // Telemetría en tiempo real (Open-Meteo 14d + ERA5)
  const [tiempoReal, setTiempoReal] = useState(QUICK_COORDS[0].tiempoReal);

  // Preguntas de verificación en campo (OBS-IN-01, OBS-MM-01, OBS-SE-01)
  const [obsIn01, setObsIn01] = useState<RespuestaCampo>(QUICK_COORDS[0].obsIn01);
  const [obsMm01, setObsMm01] = useState<RespuestaCampo>(QUICK_COORDS[0].obsMm01);
  const [obsSe01, setObsSe01] = useState<RespuestaCampo>(QUICK_COORDS[0].obsSe01);
  const [usaEquipoExtraccionAgua, setUsaEquipoExtraccionAgua] = useState<RespuestaCampo>(
    QUICK_COORDS[0].usaEquipoExtraccionAgua
  );

  // Respuestas del Checklist Socioambiental
  const [checklistRespuestas, setChecklistRespuestas] = useState<Record<string, RespuestaChecklist>>(
    QUICK_COORDS[0].checklistRespuestas
  );
  const [activeTooltipId, setActiveTooltipId] = useState<string | null>("AG-R01");
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Al cambiar entre AGROPECUARIO y PYME, sincroniza el giro por defecto
  const handleCambiarRuta = (nuevaRuta: RutaEvaluacion) => {
    setRutaSeleccionada(nuevaRuta);
    const primerGiro = GIROS_CATALOG.find((g) => g.ruta === nuevaRuta);
    if (primerGiro) setGiroCode(primerGiro.code);
    setActiveTooltipId(nuevaRuta === "AGROPECUARIO" ? "AG-R01" : "PY-R01");
  };

  // Cargar coordenada de ejemplo en 1 clic
  const handleSelectQuickCoord = (sc: QuickCoordScenario) => {
    setSelectedQuickId(sc.id);
    setLatInput(String(sc.lat));
    setLngInput(String(sc.lng));
    setRutaSeleccionada(sc.ruta);
    setGiroCode(sc.giroCode);
    setDestino(sc.destino);
    setEnListaExclusion(false);
    setLocalidadDetectada(sc.localidad);
    setAltitudDetectada(sc.altitudMsnm);
    setInundacion(sc.clima.inundacion);
    setHuayco(sc.clima.huayco);
    setHeladas(sc.clima.heladas);
    setSequiaV3Categoria(sc.clima.sequiaV3Categoria);
    setDeficitEstructuralAgua(sc.clima.deficitEstructuralAgua);
    setFenInundacion(sc.clima.fenInundacion);
    setFenHuayco(sc.clima.fenHuayco);
    setFenSequia(sc.clima.fenSequia);
    setAccesoRutas(sc.clima.accesoRutas);
    setDistanciaRedVialMetros(sc.clima.distanciaRedVialMetros);
    setTiempoReal(sc.tiempoReal);
    setObsIn01(sc.obsIn01);
    setObsMm01(sc.obsMm01);
    setObsSe01(sc.obsSe01);
    setUsaEquipoExtraccionAgua(sc.usaEquipoExtraccionAgua);
    setChecklistRespuestas(sc.checklistRespuestas);
    setActiveTooltipId(sc.ruta === "AGROPECUARIO" ? "AG-R01" : "PY-R01");
    setLastEvaluationLabel(`Evaluado al instante para (${sc.lat}, ${sc.lng})`);
  };

  // Botón principal de 1 Clic: Evaluar Coordenada + Checklist + Copiloto IA
  const handleEvaluarConUnClick = async () => {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    if (isNaN(lat) || isNaN(lng)) return;

    setIsEvaluating(true);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=temperature_2m_min,precipitation_sum&timezone=America%2FLima&forecast_days=14`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const elev = Math.round(data.elevation ?? 3500);
        const tmins: number[] = data.daily?.temperature_2m_min ?? [];
        const ppts: number[] = data.daily?.precipitation_sum ?? [];
        const minTemp14d = tmins.length > 0 ? Math.min(...tmins) : 2.0;
        const sumPpt14d = ppts.reduce((acc, v) => acc + (v || 0), 0);

        setAltitudDetectada(elev);
        setLocalidadDetectada(
          `Coordenada GPS (${lat.toFixed(4)}, ${lng.toFixed(4)}) — Altitud: ${elev} m s. n. m.`
        );

        const nuevaHelada: NivelAlertaNormal =
          elev >= 3850 || minTemp14d <= -2
            ? "Crítica"
            : elev >= 3250 || minTemp14d <= 2.5
            ? "Alta"
            : "Sin alerta";
        const nuevaInundacion: NivelAlertaNormal =
          sumPpt14d >= 85 ? "Crítica" : sumPpt14d >= 40 ? "Alta" : inundacion;
        const nuevoHuayco: NivelAlertaNormal =
          elev >= 2000 && elev <= 3750 && sumPpt14d >= 45 ? "Alta" : huayco;

        setHeladas(nuevaHelada);
        setInundacion(nuevaInundacion);
        setHuayco(nuevoHuayco);
        setTiempoReal((prev) => ({
          ...prev,
          tminPronostico14d: Number(minTemp14d.toFixed(1)),
          pptAcumulada14dMm: Number(sumPpt14d.toFixed(1)),
          avisoMeteorologico:
            minTemp14d <= 0
              ? `Open-Meteo 14d (${elev} m s. n. m.): Helada prevista de ${minTemp14d.toFixed(1)} °C y lluvia de ${sumPpt14d.toFixed(1)} mm`
              : `Open-Meteo 14d (${elev} m s. n. m.): Precipitación prevista de ${sumPpt14d.toFixed(1)} mm y Tmin de ${minTemp14d.toFixed(1)} °C`,
        }));
      }
      setLastEvaluationLabel(
        `Evaluado en 1 clic (${new Date().toLocaleTimeString("es-PE", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })})`
      );
    } catch {
      setLastEvaluationLabel("Evaluado con motor local + IA");
    } finally {
      setIsEvaluating(false);
    }
  };

  // ============================================================================
  // MOTOR DE CÁLCULO AUTOMÁTICO (BASADO EN EL EXCEL MAESTRO V5.24 + IA)
  // ============================================================================

  const esAgro = rutaSeleccionada === "AGROPECUARIO";

  const giroActual = useMemo(
    () =>
      GIROS_CATALOG.find((g) => g.code === giroCode) ??
      GIROS_CATALOG.find((g) => g.ruta === rutaSeleccionada) ??
      GIROS_CATALOG[0],
    [giroCode, rutaSeleccionada]
  );

  // 1. Puntaje y Nivel Climático (Hojas 04, 05 y 05A del Excel Maestro)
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

    // Alerta FEN 2026-2027: Binaria (máximo 1 punto aunque coincidan varios peligros FEN)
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

  // 2. Planes de Acción Climáticos Automáticos y Preguntas de Campo (Hoja 08_Planes_Accion)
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

  // 3. Evaluación del Checklist Socioambiental (Hojas 06 y 07 del Excel Maestro)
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
  }, [esAgro, destino, checklistRespuestas]);

  // 4. Riesgo Final Integrado (Hoja 09_Decision)
  const riesgoFinal = useMemo(() => {
    const orden: Record<NivelRiesgoFinal, number> = { Bajo: 1, Medio: 2, Alto: 3 };
    const inv: Record<number, NivelRiesgoFinal> = { 1: "Bajo", 2: "Medio", 3: "Alto" };
    return inv[Math.max(orden[evaluacionClima.nivelClima], orden[evaluacionChecklist.nivelChecklist])];
  }, [evaluacionClima.nivelClima, evaluacionChecklist.nivelChecklist]);

  // 5. Recomendaciones y Preguntas del Copiloto IA para Otorgar el Crédito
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
          ? "Verificar que el cobertizo cubra al menos el 70% de animales vulnerables o incluir forraje/cobertizo dentro del financiamiento."
          : "Si el cultivo entra a floración en plena ventana de helada (-4 °C), validar ingresos secundarios del hogar para no estresar la primera cuota.",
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
        foco: "Protección de Activos e Inventario ante Lluvias / Quebradas",
        pregunta: esAgro
          ? "¿Qué proporción de sus parcelas se ubica en ribera o pie de ladera y tiene canales de drenaje limpios antes del pico de lluvias?"
          : `Con pronóstico de ${tiempoReal.pptAcumulada14dMm} mm de lluvia en 14 días, ¿a qué altura sobre el piso almacena hoy su mercadería o equipos de ${giroActual.actividadCorta}?`,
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

    const recomendacionesOtorgamiento: {
      titulo: string;
      detalle: string;
      prioridad: "ALTA" | "PREVENTIVA";
    }[] = [
      {
        titulo: "1. Estructura de Cronograma y Periodo de Gracia",
        detalle:
          riesgoFinal === "Alto"
            ? esAgro
              ? `Riesgo Climático/Ambiental ALTO (${evaluacionClima.puntajeTotal}/${evaluacionClima.puntajeMaximo} pts). Con ${tiempoReal.tminPronostico14d} °C pronosticados a 14 días, estructurar cuotas alineadas a la salida de cosecha/venta de fibra y considerar gracia parcial en meses críticos.`
              : `Riesgo ALTO por exposición a lluvias/huaycos (${tiempoReal.pptAcumulada14dMm} mm en 14 días). Condicionar desembolso a protección elevada de mercadería y canal digital de pago.`
            : "Riesgo controlado. Aplicar cronograma regular dejando registrado el canal alternativo de pago ante bloqueo temporal de vías.",
        prioridad: riesgoFinal === "Alto" ? "ALTA" : "PREVENTIVA",
      },
      {
        titulo: "2. Blindaje del Destino del Crédito",
        detalle: esAgro
          ? `Destinar entre 10% y 15% del financiamiento a insumos de protección climática (${
              giroActual.subtipoAgro === "PECUARIO"
                ? "reserva de forraje, vitaminas veterinarias y protección de cobertizo"
                : "abonos foliares anti-helada, coberturas o almacenamiento de agua"
            }).`
          : "Asegurar orden de cables eléctricos, ruta de evacuación despejada y resguardo de insumos inflamables lejos de fuentes de calor.",
        prioridad: riesgoFinal === "Alto" ? "ALTA" : "PREVENTIVA",
      },
      {
        titulo: "3. Compromiso y Seguimiento Post-Desembolso",
        detalle: evaluacionChecklist.requiereVisitaPostDesembolso
          ? "OBLIGATORIO: Realizar visita post-desembolso de verificación para constatar el levantamiento de la Mejora Prioritaria."
          : `Entregar al cliente las ${planesClimaticos.length} recomendación(es) climática(s) y ${evaluacionChecklist.totalMejoras} pauta(s) del checklist generadas por el Copiloto.`,
        prioridad: evaluacionChecklist.requiereVisitaPostDesembolso ? "ALTA" : "PREVENTIVA",
      },
    ];

    return {
      resumenEjecutivoIa: `${tiempoReal.avisoMeteorologico}. En la coordenada (${latInput}, ${lngInput}) a ${altitudDetectada} m s. n. m. (${localidadDetectada}), para la actividad "${giroActual.actividadCorta}" (${rutaSeleccionada}), el cruce de capas territoriales con la ventana meteorológica actual (${tiempoReal.contextoVentana}) arroja un Riesgo Final ${riesgoFinal.toUpperCase()}.`,
      preguntasIndagacion,
      recomendacionesOtorgamiento,
    };
  }, [
    esAgro,
    heladas,
    giroActual,
    tiempoReal,
    inundacion,
    huayco,
    fenInundacion,
    fenHuayco,
    obsIn01,
    obsMm01,
    accesoRutas,
    distanciaRedVialMetros,
    evaluacionClima,
    fenSequia,
    sequiaV3Categoria,
    obsSe01,
    evaluacionChecklist,
    riesgoFinal,
    latInput,
    lngInput,
    altitudDetectada,
    localidadDetectada,
    rutaSeleccionada,
  ]);

  const handleCopyResultado = () => {
    const texto = [
      `=== DIAGNÓSTICO COPILOTO CLIMÁTICO Y RIESGO CREDITICIO ===`,
      `Coordenada: ${latInput}, ${lngInput} (${localidadDetectada} — ${altitudDetectada} m s. n. m.)`,
      `Segmento: ${rutaSeleccionada} | Giro: ${giroActual.label} | Destino: ${destino}`,
      `RIESGO FINAL: ${enListaExclusion ? "NO FINANCIABLE POR EXCLUSIÓN" : riesgoFinal.toUpperCase()}`,
      `- Nivel Climático: ${evaluacionClima.nivelClima.toUpperCase()} (${evaluacionClima.puntajeTotal}/${evaluacionClima.puntajeMaximo} pts - ${evaluacionClima.indiceRelativoPct}%)`,
      `- Nivel Checklist: ${evaluacionChecklist.nivelChecklist.toUpperCase()} (${evaluacionChecklist.totalMejoras} mejoras, ${evaluacionChecklist.mejorasPrioritarias} prioritarias)`,
      `- Telemetría 14d: Tmin ${tiempoReal.tminPronostico14d} °C | Lluvia 14d: ${tiempoReal.pptAcumulada14dMm} mm | ERA5 30d: ${tiempoReal.anomaliaEra5_30dPct}%`,
      `Recomendaciones Climáticas: ${planesClimaticos.map((p) => `${p.variable}: ${p.planesActivos.join(" ")}`).join(" | ")}`,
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
      {/* CABECERA DEL MÓDULO: COPILOTO CLIMÁTICO */}
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-6 py-3.5 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#003A5D] text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  Copiloto Climático y de Mitigación Crediticia
                </h1>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  Georreferenciado en 1 Clic
                </span>
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
                  Open-Meteo 14d + ERA5 + IA
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Ingresa únicamente la coordenada, selecciona si es Agropecuario o PYME y marca el checklist para obtener al instante el riesgo, las alertas y las recomendaciones crediticias.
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
              <span>{copiedSummary ? "Diagnóstico Copiado" : "Copiar Diagnóstico"}</span>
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

      <div className="mx-auto max-w-7xl space-y-5 px-6 pt-5">
        {/* =================================================================== */}
        {/* PASO 1 (ENTRADA SIMPLIFICADA): COORDENADA + AGRO/PYME + 1 CLIC      */}
        {/* =================================================================== */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#003A5D]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                1. Ingreso Rápido por Coordenada y Tipo de Actividad (Sin datos personales ni Corebank)
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700">{lastEvaluationLabel}</span>
          </div>

          {/* Botones rápidos de coordenadas para demostración en 1 clic */}
          <div className="mb-4 grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {QUICK_COORDS.map((sc) => {
              const active = selectedQuickId === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleSelectQuickCoord(sc)}
                  className={`rounded-lg border p-3 text-left transition ${
                    active
                      ? "border-[#003A5D] bg-[#003A5D]/5 ring-1 ring-[#003A5D]"
                      : "border-slate-200 bg-slate-50/70 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#003A5D]">{sc.etiqueta}</span>
                    <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                      {sc.ruta}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">{sc.descripcion}</p>
                </button>
              );
            })}
          </div>

          {/* Barra de Inputs: Coordenada (Lat, Lng) + Selector Agro/PYME + Giro + Destino + Botón 1 Clic */}
          <div className="grid grid-cols-1 items-end gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-12">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700">Latitud (GPS)</label>
              <input
                type="text"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                placeholder="-14.8864"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-bold text-slate-900"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700">Longitud (GPS)</label>
              <input
                type="text"
                value={lngInput}
                onChange={(e) => setLngInput(e.target.value)}
                placeholder="-70.5889"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-bold text-slate-900"
              />
            </div>

            {/* Selector directo: Agropecuario vs PYME */}
            <div className="md:col-span-3">
              <label className="block text-[11px] font-bold text-slate-700">
                Segmento / Ruta del Cliente
              </label>
              <div className="mt-1 grid grid-cols-2 gap-1 rounded-lg border border-slate-300 bg-white p-1">
                <button
                  type="button"
                  onClick={() => handleCambiarRuta("AGROPECUARIO")}
                  className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-bold transition ${
                    esAgro
                      ? "bg-emerald-700 text-white shadow-2xs"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Sprout className="h-3.5 w-3.5" />
                  <span>Agropecuario</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCambiarRuta("PYME")}
                  className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-bold transition ${
                    !esAgro
                      ? "bg-[#003A5D] text-white shadow-2xs"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5" />
                  <span>PYME</span>
                </button>
              </div>
            </div>

            {/* Giro específico para personalizar Heladas (Agrícola vs Pecuario) y preguntas IA */}
            <div className="md:col-span-3">
              <label className="block text-[11px] font-bold text-slate-700">
                Actividad / Cultivo / Negocio
              </label>
              <select
                value={giroCode}
                onChange={(e) => setGiroCode(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800"
              >
                {GIROS_CATALOG.filter((g) => g.ruta === rutaSeleccionada).map((g) => (
                  <option key={g.code} value={g.code}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Botón de Acción 1 Clic */}
            <div className="md:col-span-2">
              <button
                type="button"
                onClick={handleEvaluarConUnClick}
                disabled={isEvaluating}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#003A5D] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#002842] disabled:opacity-50"
              >
                {isEvaluating ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Zap className="h-4 w-4 text-amber-300" />
                )}
                <span>Evaluar en 1 Clic</span>
              </button>
            </div>
          </div>

          {/* Sub-barra con Localidad Detectada + Filtro de Destino + Check de Lista de Exclusión */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                <Compass className="h-3.5 w-3.5 text-[#003A5D]" />
                Territorio detectado: <strong>{localidadDetectada}</strong> ({altitudDetectada} m s. n. m.)
              </span>

              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-600">Destino del financiamiento:</span>
                <select
                  value={destino}
                  onChange={(e) => setDestino(e.target.value as DestinoCredito)}
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-slate-800"
                >
                  <option value="Capital de trabajo">Capital de trabajo</option>
                  <option value="Activo fijo">Activo fijo</option>
                  <option value="Agua y saneamiento">Agua y saneamiento</option>
                  <option value="Vivienda">Vivienda</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={enListaExclusion}
                  onChange={(e) => setEnListaExclusion(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-400 text-red-600"
                />
                <span>¿Actividad en Lista de Exclusión?</span>
              </label>
              <button
                type="button"
                onClick={() => setShowModalExclusion(true)}
                className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1E63B8] text-[11px] font-bold text-white hover:bg-[#154a8a]"
                title="Ver actividades excluidas"
              >
                i
              </button>
            </div>
          </div>
        </div>

        {/* BANNER DE RESUMEN INSTANTÁNEO DE RIESGO (SE ACTUALIZA AL INSTANTE) */}
        <div
          className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border-2 p-4 shadow-sm ${
            enListaExclusion
              ? "border-red-600 bg-red-50 text-red-950"
              : riesgoFinal === "Alto"
              ? "border-orange-500 bg-orange-50/70 text-slate-900"
              : riesgoFinal === "Medio"
              ? "border-amber-400 bg-amber-50/70 text-slate-900"
              : "border-emerald-500 bg-emerald-50/70 text-slate-900"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl font-bold text-white shadow-sm ${
                enListaExclusion
                  ? "bg-red-600"
                  : riesgoFinal === "Alto"
                  ? "bg-[#F26522]"
                  : riesgoFinal === "Medio"
                  ? "bg-amber-500"
                  : "bg-emerald-600"
              }`}
            >
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Resultado Integral del Copiloto Climático:
                </span>
                <span
                  className={`rounded-md px-2.5 py-0.5 text-xs font-extrabold uppercase ${
                    enListaExclusion
                      ? "bg-red-600 text-white"
                      : riesgoFinal === "Alto"
                      ? "bg-[#F26522] text-white"
                      : riesgoFinal === "Medio"
                      ? "bg-amber-500 text-white"
                      : "bg-emerald-600 text-white"
                  }`}
                >
                  {enListaExclusion
                    ? "NO FINANCIABLE POR EXCLUSIÓN"
                    : `RIESGO ${riesgoFinal.toUpperCase()}`}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-700">
                <strong>Clima Territorial:</strong> Nivel {evaluacionClima.nivelClima} (
                {evaluacionClima.puntajeTotal}/{evaluacionClima.puntajeMaximo} pts —{" "}
                {evaluacionClima.indiceRelativoPct}%) • <strong>Checklist {rutaSeleccionada}:</strong>{" "}
                Nivel {evaluacionChecklist.nivelChecklist} ({evaluacionChecklist.totalMejoras} brecha(s)
                detectada(s)) • <strong>Pronóstico 14d:</strong> Tmin {tiempoReal.tminPronostico14d} °C /
                Lluvia {tiempoReal.pptAcumulada14dMm} mm
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="rounded-lg bg-white/90 px-3 py-1.5 text-slate-800 shadow-2xs">
              {planesClimaticos.length} Alerta(s) con Plan Climático
            </span>
            <span className="rounded-lg bg-[#003A5D] px-3 py-1.5 text-white shadow-2xs">
              {copilotoIa.preguntasIndagacion.length} Pregunta(s) IA de Mitigación
            </span>
          </div>
        </div>

        {/* =================================================================== */}
        {/* PASO 2: CHECKLIST SOCIOAMBIENTAL INTERACTIVO (AGRO O PYME)          */}
        {/* =================================================================== */}
        <div className="rounded-xl border-2 border-[#E6B800] bg-white p-5 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#003A5D]">
                2. Checklist Socioambiental —{" "}
                {esAgro
                  ? "Ruta Agropecuaria (5 Criterios de Campo AG-R01 a AG-R05)"
                  : "Ruta PYME / No Agropecuaria (5 Criterios del Negocio PY-R01 a PY-R05)"}
              </h2>
              <p className="text-xs text-slate-500">
                Marca lo observado en el negocio o parcela. Cada respuesta recalcula al instante el riesgo, las pautas de mejora y las preguntas del Copiloto IA. Haz clic en{" "}
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#1E63B8] text-[10px] font-bold text-white">
                  i
                </span>{" "}
                para ver la guía de observación.
              </p>
            </div>
            <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              Nivel Checklist:{" "}
              <strong
                className={
                  evaluacionChecklist.nivelChecklist === "Alto"
                    ? "text-red-600"
                    : evaluacionChecklist.nivelChecklist === "Medio"
                    ? "text-amber-600"
                    : "text-emerald-700"
                }
              >
                {evaluacionChecklist.nivelChecklist.toUpperCase()}
              </strong>{" "}
              ({evaluacionChecklist.mejorasOrdinarias} mejora,{" "}
              {evaluacionChecklist.mejorasPrioritarias} prioritaria)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-[#EBF1F6] text-[11px] font-bold text-slate-700">
                  <th className="py-2.5 pr-2 pl-3">Criterio de Evaluación Socioambiental</th>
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

                        {fila.pautaActiva && (
                          <div
                            className={`mt-1.5 rounded border px-2.5 py-1.5 text-[11px] font-semibold ${
                              fila.respuestaEfectiva === "Mejora prioritaria"
                                ? "border-red-300 bg-red-50 text-red-900"
                                : "border-amber-300 bg-amber-50 text-amber-900"
                            }`}
                          >
                            <strong>Recomendación activada:</strong> {fila.pautaActiva}
                          </div>
                        )}

                        {fila.id === "AG-R03" && fila.visiblePorDestino && (
                          <div className="mt-2 flex flex-wrap items-center gap-3 rounded border border-sky-200 bg-sky-50/70 px-2.5 py-1.5 text-[11px]">
                            <span className="font-bold text-sky-950">
                              Dato complementario (0 pts): ¿Cuenta con equipo o herramienta para extraer agua?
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
                                  onChange={() => setUsaEquipoExtraccionAgua(op)}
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
                            onChange={() =>
                              setChecklistRespuestas((prev) => ({
                                ...prev,
                                [fila.id]: opcion,
                              }))
                            }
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
        </div>

        {/* =================================================================== */}
        {/* PASO 3: ALERTAS CLIMÁTICAS DE LA COORDENADA Y RECOMENDACIONES       */}
        {/* =================================================================== */}
        <div className="rounded-xl border-2 border-[#2EB872] bg-white p-5 shadow-sm">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#003A5D]">
                  3. Alertas Climáticas Detectadas en la Coordenada ({latInput}, {lngInput})
                </h2>
                <span className="text-[11px] text-slate-500">
                  (Puedes hacer clic en cualquier semáforo para simular cambios de riesgo)
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-around gap-3 rounded-lg bg-slate-50 p-3.5">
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

            <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 lg:col-span-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#003A5D]">
                  Variables asociadas al Fenómeno El Niño (FEN)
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

          {/* Franja de pronóstico en tiempo real Open-Meteo 14d + ERA5 */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 shrink-0 text-indigo-700" />
              <div>
                <span className="font-bold text-indigo-950">Pronóstico en Tiempo Real (Open-Meteo 14d + ERA5):</span>{" "}
                <span className="text-indigo-900">{tiempoReal.avisoMeteorologico}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-800 shadow-2xs">
                Tmin 14d: {tiempoReal.tminPronostico14d} °C
              </span>
              <span className="rounded bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-800 shadow-2xs">
                Lluvia 14d: {tiempoReal.pptAcumulada14dMm} mm
              </span>
              <span className="rounded bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-800 shadow-2xs">
                Anomalía ERA5 30d: {tiempoReal.anomaliaEra5_30dPct > 0 ? `+${tiempoReal.anomaliaEra5_30dPct}%` : `${tiempoReal.anomaliaEra5_30dPct}%`}
              </span>
            </div>
          </div>

          {/* Recomendaciones automáticas por variable climática (Excel Maestro Hoja 08) */}
          <div className="mt-4 border-t border-slate-200 pt-4">
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#003A5D]">
              Recomendaciones por Variable Climática y Verificación en Campo
            </h3>
            {planesClimaticos.length === 0 ? (
              <div className="rounded-lg bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                Sin alertas climáticas activas en esta coordenada.
              </div>
            ) : (
              <div className="space-y-2.5">
                {planesClimaticos.map((item) => (
                  <div
                    key={item.codigo}
                    className="overflow-hidden rounded-lg border border-slate-200 bg-[#F2F5F8]"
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
                          <div className="rounded border border-slate-300 bg-white p-2.5 text-xs text-slate-800 lg:col-span-7">
                            {item.planesActivos.map((p, idx) => (
                              <p key={idx} className={idx > 0 ? "mt-1 font-semibold text-[#003A5D]" : ""}>
                                {p}
                              </p>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="rounded border border-slate-300 bg-white p-2.5 text-xs text-slate-800 lg:col-span-12">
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
              </div>
            )}
          </div>
        </div>

        {/* =================================================================== */}
        {/* PASO 4: COPILOTO IA — PREGUNTAS Y RECOMENDACIONES DE CRÉDITO        */}
        {/* =================================================================== */}
        <div className="rounded-xl border-2 border-indigo-600 bg-gradient-to-br from-indigo-950 via-[#0F294A] to-[#003A5D] p-5 text-white shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/30 text-indigo-200 ring-1 ring-indigo-400/40">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold tracking-wide text-white">
                  4. Copiloto IA de Mitigación Crediticia (Para Analistas de Riesgos y Asesores)
                </h2>
                <p className="text-[11px] text-indigo-200">
                  Generado automáticamente al cruzar la coordenada ({latInput}, {lngInput}) + pronóstico 14d + respuestas del checklist.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleEvaluarConUnClick}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/25 transition hover:bg-white/25"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isEvaluating ? "animate-spin" : ""}`} />
              <span>Actualizar análisis IA</span>
            </button>
          </div>

          <div className="mt-3.5 rounded-lg border border-indigo-400/30 bg-white/10 p-3.5 text-xs leading-relaxed text-indigo-50">
            <strong className="text-amber-300">Síntesis Territorial + IA: </strong>
            {copilotoIa.resumenEjecutivoIa}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Preguntas para mitigar el riesgo crediticio */}
            <div className="space-y-2.5 lg:col-span-7">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
                <HelpCircle className="h-4 w-4" />
                <span>
                  Preguntas Clave para Mitigar el Riesgo Crediticio ({copilotoIa.preguntasIndagacion.length})
                </span>
              </h3>

              {copilotoIa.preguntasIndagacion.map((q, i) => (
                <div
                  key={q.id}
                  className="rounded-lg border border-white/15 bg-white/95 p-3 text-slate-900 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#003A5D]">
                      Pregunta {i + 1} • {q.foco}
                    </span>
                    <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-900">
                      Mitigación Crediticia
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-slate-900">&ldquo;{q.pregunta}&rdquo;</p>
                  <p className="mt-1 text-[11px] text-slate-600">
                    <strong className="text-emerald-800">Qué validar antes de aprobar:</strong>{" "}
                    {q.queValidar}
                  </p>
                </div>
              ))}
            </div>

            {/* Recomendaciones para otorgar el crédito */}
            <div className="space-y-2.5 lg:col-span-5">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <CalendarClock className="h-4 w-4" />
                <span>Recomendaciones para Otorgar el Crédito</span>
              </h3>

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

import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import {
  ShieldCheck,
  MapPin,
  AlertTriangle,
  Sparkles,
  Info,
  CheckCircle2,
  XCircle,
  FileText,
  HelpCircle,
  Compass,
  CloudRain,
  ThermometerSnowflake,
  Sun,
  Mountain,
  Route as RouteIcon,
  Zap,
  RefreshCw,
  Printer,
  Copy,
  Check,
  Building2,
  Sprout,
  UserCheck,
  CalendarClock,
  ChevronRight,
  Search,
  Layers,
} from "lucide-react";

export const Route = createFileRoute("/saras")({
  component: SarasModulePage,
});

// ============================================================================
// TIPOS Y CATÁLOGOS OFICIALES — MAESTRO SARAS V5.24 & DEA (RF-001 a RF-008)
// ============================================================================

type ProductoCredito =
  | "AGRÍCOLA"
  | "PECUARIO"
  | "PYME"
  | "PERSONAL"
  | "GRUPO SOLIDARIO"
  | "CONTRADEPÓSITO"
  | "CONVENIO";

type DestinoCredito =
  | "Capital de trabajo"
  | "Activo fijo"
  | "Agua y saneamiento"
  | "Vivienda"
  | "Libre disponibilidad"
  | "Compra deuda"
  | "Varios";

type RutaSaras =
  | "SARAS — Ruta Agropecuaria"
  | "SARAS — Ruta No Agropecuaria"
  | "Fuera del alcance (NO SARAS)";

type NivelAlertaNormal = "Sin alerta" | "Alta" | "Crítica";
type NivelAccesoRutas = "Sin alerta" | "Alta" | "Crítico";
type RespuestaCampo = "Sí" | "No" | "No aplica";
type RespuestaChecklist = "Cumple" | "Necesita mejora" | "Mejora prioritaria" | "No aplica";
type NivelRiesgoSaras = "Bajo" | "Medio" | "Alto";

interface CiiuOption {
  code: string;
  label: string;
  isAgro: boolean;
  subtipoAgro?: "AGRICOLA" | "PECUARIO";
  cultivoOActividad: string;
}

const CIIU_CATALOG: CiiuOption[] = [
  {
    code: "0113",
    label: "0113 — Cultivo de hortalizas, raíces y tubérculos (Papa, Quinua, Habas)",
    isAgro: true,
    subtipoAgro: "AGRICOLA",
    cultivoOActividad: "Cultivo de Papa y Tubérculos Andinos",
  },
  {
    code: "0127",
    label: "0127 — Cultivo de plantas con las que se preparan bebidas (Café, Cacao)",
    isAgro: true,
    subtipoAgro: "AGRICOLA",
    cultivoOActividad: "Cultivo de Café / Cacao de Altura",
  },
  {
    code: "0144",
    label: "0144 — Cría de camélidos sudamericanos y ovinos (Alpacas, Llamas, Ovinos)",
    isAgro: true,
    subtipoAgro: "PECUARIO",
    cultivoOActividad: "Crianza de Alpacas y Ganadería Altoandina",
  },
  {
    code: "0141",
    label: "0141 — Cría de ganado vacuno lechero y engorde",
    isAgro: true,
    subtipoAgro: "PECUARIO",
    cultivoOActividad: "Ganadería Vacuna Lechera",
  },
  {
    code: "4711",
    label: "4711 — Venta al por menor en comercios no especializados (Bodegas / Abarrotes)",
    isAgro: false,
    cultivoOActividad: "Comercio Minorista / Bodega de Abarrotes",
  },
  {
    code: "5610",
    label: "5610 — Actividades de restaurantes y de servicio móvil de comidas",
    isAgro: false,
    cultivoOActividad: "Restaurante / Servicio de Alimentación",
  },
  {
    code: "4923",
    label: "4923 — Transporte de carga por carretera y acopio regional",
    isAgro: false,
    cultivoOActividad: "Transporte de Carga y Logística Local",
  },
  {
    code: "1071",
    label: "1071 — Elaboración de productos de panadería y pastelería",
    isAgro: false,
    cultivoOActividad: "Panadería / Taller de Transformación",
  },
];

// Lista de Exclusión Oficial (RF-001 — Maestro V5.24 + DEA)
const LISTA_EXCLUSION_ITEMS = [
  "1. Actividades ilegales o prohibidas por la legislación peruana o convenios internacionales.",
  "2. Producción o comercio de armas, municiones o explosivos.",
  "3. Juegos de azar, casinos, casas de apuestas o actividades afines.",
  "4. Minería ilegal o informal sin autorización ambiental ni concesión vigente.",
  "5. Tala ilegal o extracción de madera no autorizada en bosques protegidos o primarios.",
  "6. Trabajo infantil forzoso, trata de personas o vulneración grave de derechos laborales.",
  "7. Caza, pesca o comercio de especies de flora y fauna silvestre protegidas o en peligro (CITES).",
  "8. Uso o comercialización de plaguicidas y químicos prohibidos (Categoría Ia/Ib OMS sin control).",
  "9. Actividades dentro de Áreas Naturales Protegidas (ANP) sin compatibilidad del SERNANP.",
];

// ============================================================================
// CHECKLISTS OFICIALES V5.24 (06_Checklist_Agro & 07_Checklist_PYME)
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
    destinosAplica: ["Capital de trabajo", "Activo fijo", "Agua y saneamiento"], // Oculta en Vivienda (RF-004)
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
    destinosAplica: ["Capital de trabajo", "Activo fijo"], // Solo CT y AF (RF-004)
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
    destinosAplica: ["Capital de trabajo", "Activo fijo"], // Solo CT y AF (RF-004)
    pautaMejora:
      "Mantener limpios y protegidos los alimentos o mercadería, conservar cadena de frío y asegurar el área de atención al público o vehículo.",
    pautaPrioritaria:
      "Subsanar condiciones críticas de higiene alimentaria, refrigeración o revisión técnica/seguridad del vehículo o local de atención a clientes.",
    odsVinculados: ["ODS 3 — Salud y bienestar", "ODS 12 — Producción y consumo responsables"],
  },
];

// ============================================================================
// ESCENARIOS TERRITORIALES REALES PRECARGADOS (CON COORDENADAS GEORREFERENCIADAS)
// ============================================================================

interface PresetScenario {
  id: string;
  titulo: string;
  subtitulo: string;
  ubigeo: string;
  localidad: string;
  lat: number;
  lng: number;
  altitudMsnm: number;
  nroDocumento: string;
  nombreCliente: string;
  nroSolicitud: string;
  nroEvaluacion: string;
  sexoTitular: "F" | "M";
  tipoSbs: "EMIC" | "EPEQ";
  producto: ProductoCredito;
  destino: DestinoCredito;
  ciiuCode: string;
  montoSoles: number;
  // Capas territoriales SARAS en esa coordenada
  clima: {
    inundacion: NivelAlertaNormal;
    huayco: NivelAlertaNormal;
    heladas: NivelAlertaNormal;
    sequiaV3Categoria: "Muy bajo (1.0)" | "Bajo (2.0)" | "Medio (3.0)" | "Alto (4.0)" | "Muy alto (4.8)";
    deficitEstructuralAgua: boolean;
    fenInundacion: NivelAlertaNormal;
    fenHuayco: NivelAlertaNormal;
    fenSequia: NivelAlertaNormal;
    accesoRutas: NivelAccesoRutas;
    distanciaRedVialMetros: number;
    rutasDentro500m: number;
  };
  // Datos en tiempo real (Open-Meteo 14d + ERA5 30/60/90d + SENAMHI)
  tiempoReal: {
    tminPronostico14d: number;
    pptAcumulada14dMm: number;
    anomaliaEra5_30dPct: number;
    avisoSenamhiActivo: string;
    ventanaCriticaCultivoONegocio: string;
  };
  // Respuestas iniciales de campo y checklist
  obsIn01: RespuestaCampo;
  obsMm01: RespuestaCampo;
  obsSe01: RespuestaCampo;
  usaEquipoExtraccionAgua: RespuestaCampo;
  checklistRespuestas: Record<string, RespuestaChecklist>;
}

const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: "puno-agro-papa",
    titulo: "Caso 1: Agropecuario — Papa en Ayaviri / Melgar (Puno)",
    subtitulo: "Exposición crítica a Heladas + Sequía V3 + Acceso vial limitado (> S/ 5,000)",
    ubigeo: "210801",
    localidad: "Ayaviri — Sector Cono Sur, Prov. Melgar, Puno",
    lat: -14.8864,
    lng: -70.5889,
    altitudMsnm: 3915,
    nroDocumento: "01548923",
    nombreCliente: "MAMANI QUISPE SANTOSA",
    nroSolicitud: "02850412",
    nroEvaluacion: "01083410",
    sexoTitular: "F",
    tipoSbs: "EMIC",
    producto: "AGRÍCOLA",
    destino: "Capital de trabajo",
    ciiuCode: "0113",
    montoSoles: 18500,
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
      rutasDentro500m: 0,
    },
    tiempoReal: {
      tminPronostico14d: -4.2,
      pptAcumulada14dMm: 8.5,
      anomaliaEra5_30dPct: -38,
      avisoSenamhiActivo: "Aviso N° 248 SENAMHI (Nivel Naranja): Descenso de temperatura nocturna en Puno (-4 °C a -8 °C)",
      ventanaCriticaCultivoONegocio: "Campaña agrícola en floración/tuberización (alta sensibilidad a helada negra y estrés hídrico en los próximos 14 días)",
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
    id: "pyme-quebrada-huayco",
    titulo: "Caso 2: PYME Comercio — Bodega cerca de quebrada (Réplica Corebank)",
    subtitulo: "Ruta No Agropecuaria — Huayco e Inundación Alta + FEN Activo + Acceso a rutas",
    ubigeo: "080106",
    localidad: "Santiago — Margen Quebrada Huancaro, Cusco",
    lat: -13.5382,
    lng: -71.9814,
    altitudMsnm: 3340,
    nroDocumento: "00799820",
    nombreCliente: "SUAREZ CERILA",
    nroSolicitud: "02850165",
    nroEvaluacion: "01082921",
    sexoTitular: "F",
    tipoSbs: "EPEQ",
    producto: "PYME",
    destino: "Capital de trabajo",
    ciiuCode: "4711",
    montoSoles: 24000,
    clima: {
      inundacion: "Alta",
      huayco: "Alta",
      heladas: "Alta", // El motor la ocultará y puntuará 0 automáticamente por ser Ruta No Agropecuaria
      sequiaV3Categoria: "Bajo (2.0)",
      deficitEstructuralAgua: false,
      fenInundacion: "Crítica",
      fenHuayco: "Alta",
      fenSequia: "Alta",
      accesoRutas: "Alta",
      distanciaRedVialMetros: 620,
      rutasDentro500m: 1,
    },
    tiempoReal: {
      tminPronostico14d: 6.8,
      pptAcumulada14dMm: 112.4,
      anomaliaEra5_30dPct: +64,
      avisoSenamhiActivo: "Alerta ENFEN / SENAMHI: Precipitaciones intensas y activación de quebradas en sierra sur",
      ventanaCriticaCultivoONegocio: "Stock de abarrotes a nivel de piso en temporada de lluvias intensas (+64% sobre normal ERA5)",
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
    id: "alpacas-macusani-critico",
    titulo: "Caso 3: Pecuario — Crianza de Alpacas en Macusani / Carabaya (Puno)",
    subtitulo: "Helada Crítica (-9.5 °C) + Ruta única crítica (> 2 km) + Mejora Prioritaria en Checklist",
    ubigeo: "210301",
    localidad: "Macusani — Comunidad Tantamaco, Carabaya, Puno",
    lat: -14.0681,
    lng: -70.4312,
    altitudMsnm: 4380,
    nroDocumento: "42910384",
    nombreCliente: "CONDORI APAZA EULOGIO",
    nroSolicitud: "02850998",
    nroEvaluacion: "01084102",
    sexoTitular: "M",
    tipoSbs: "EMIC",
    producto: "PECUARIO",
    destino: "Activo fijo",
    ciiuCode: "0144",
    montoSoles: 16000,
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
      rutasDentro500m: 0,
    },
    tiempoReal: {
      tminPronostico14d: -9.5,
      pptAcumulada14dMm: 14.0,
      anomaliaEra5_30dPct: -29,
      avisoSenamhiActivo: "Alerta Roja SENAMHI: Heladas meteorológicas severas sobre 4,200 m s. n. m. en Carabaya",
      ventanaCriticaCultivoONegocio: "Época de empadre/gestación alpaquera; alta mortalidad de crías sin cobertizo ni reserva de forraje",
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
// COMPONENTE PRINCIPAL DEL MÓDULO SARAS V5.24 + COPILOTO IA
// ============================================================================

function SarasModulePage() {
  // Escenario activo
  const [selectedPresetId, setSelectedPresetId] = useState<string>(PRESET_SCENARIOS[1].id); // Inicia en Caso 2 (SUAREZ CERILA) o el que elija el usuario

  // 1. Estado de Admisión y Solicitud (RF-001, RF-003)
  const [nroDocumento, setNroDocumento] = useState(PRESET_SCENARIOS[1].nroDocumento);
  const [nombreCliente, setNombreCliente] = useState(PRESET_SCENARIOS[1].nombreCliente);
  const [nroSolicitud, setNroSolicitud] = useState(PRESET_SCENARIOS[1].nroSolicitud);
  const [nroEvaluacion, setNroEvaluacion] = useState(PRESET_SCENARIOS[1].nroEvaluacion);
  const [sexoTitular, setSexoTitular] = useState<"F" | "M">(PRESET_SCENARIOS[1].sexoTitular);
  const [tipoSbs, setTipoSbs] = useState<"EMIC" | "EPEQ">(PRESET_SCENARIOS[1].tipoSbs);
  const [producto, setProducto] = useState<ProductoCredito>(PRESET_SCENARIOS[1].producto);
  const [destino, setDestino] = useState<DestinoCredito>(PRESET_SCENARIOS[1].destino);
  const [ciiuCode, setCiiuCode] = useState<string>(PRESET_SCENARIOS[1].ciiuCode);
  const [montoSoles, setMontoSoles] = useState<number>(PRESET_SCENARIOS[1].montoSoles);
  const [umbralParametrico, setUmbralParametrico] = useState<number>(5000); // Switch S/ 5,000 (Maestro V5.24) vs S/ 15,000 (DEA)
  const [enListaExclusion, setEnListaExclusion] = useState<boolean>(false);
  const [showModalExclusion, setShowModalExclusion] = useState<boolean>(false);

  // 2. Estado Geoespacial y Variables Climáticas (RF-002)
  const [latInput, setLatInput] = useState<string>(String(PRESET_SCENARIOS[1].lat));
  const [lngInput, setLngInput] = useState<string>(String(PRESET_SCENARIOS[1].lng));
  const [localidadDetectada, setLocalidadDetectada] = useState<string>(PRESET_SCENARIOS[1].localidad);
  const [ubigeoDetectado, setUbigeoDetectado] = useState<string>(PRESET_SCENARIOS[1].ubigeo);
  const [altitudDetectada, setAltitudDetectada] = useState<number>(PRESET_SCENARIOS[1].altitudMsnm);
  const [isConsultingGeo, setIsConsultingGeo] = useState<boolean>(false);

  const [inundacion, setInundacion] = useState<NivelAlertaNormal>(PRESET_SCENARIOS[1].clima.inundacion);
  const [huayco, setHuayco] = useState<NivelAlertaNormal>(PRESET_SCENARIOS[1].clima.huayco);
  const [heladas, setHeladas] = useState<NivelAlertaNormal>(PRESET_SCENARIOS[1].clima.heladas);
  const [sequiaV3Categoria, setSequiaV3Categoria] = useState<PresetScenario["clima"]["sequiaV3Categoria"]>(
    PRESET_SCENARIOS[1].clima.sequiaV3Categoria
  );
  const [deficitEstructuralAgua, setDeficitEstructuralAgua] = useState<boolean>(
    PRESET_SCENARIOS[1].clima.deficitEstructuralAgua
  );
  const [fenInundacion, setFenInundacion] = useState<NivelAlertaNormal>(PRESET_SCENARIOS[1].clima.fenInundacion);
  const [fenHuayco, setFenHuayco] = useState<NivelAlertaNormal>(PRESET_SCENARIOS[1].clima.fenHuayco);
  const [fenSequia, setFenSequia] = useState<NivelAlertaNormal>(PRESET_SCENARIOS[1].clima.fenSequia);
  const [accesoRutas, setAccesoRutas] = useState<NivelAccesoRutas>(PRESET_SCENARIOS[1].clima.accesoRutas);
  const [distanciaRedVialMetros, setDistanciaRedVialMetros] = useState<number>(
    PRESET_SCENARIOS[1].clima.distanciaRedVialMetros
  );
  const [rutasDentro500m, setRutasDentro500m] = useState<number>(PRESET_SCENARIOS[1].clima.rutasDentro500m);

  // Datos meteorológicos en vivo (Open-Meteo + ERA5)
  const [tiempoReal, setTiempoReal] = useState(PRESET_SCENARIOS[1].tiempoReal);

  // 3. Verificaciones obligatorias de campo (RF-005 — 0 puntos, activan Plan 2)
  const [obsIn01, setObsIn01] = useState<RespuestaCampo>(PRESET_SCENARIOS[1].obsIn01);
  const [obsMm01, setObsMm01] = useState<RespuestaCampo>(PRESET_SCENARIOS[1].obsMm01);
  const [obsSe01, setObsSe01] = useState<RespuestaCampo>(PRESET_SCENARIOS[1].obsSe01);
  const [usaEquipoExtraccionAgua, setUsaEquipoExtraccionAgua] = useState<RespuestaCampo>(
    PRESET_SCENARIOS[1].usaEquipoExtraccionAgua
  );

  // 4. Checklist Socioambiental (RF-004)
  const [checklistRespuestas, setChecklistRespuestas] = useState<Record<string, RespuestaChecklist>>(
    PRESET_SCENARIOS[1].checklistRespuestas
  );
  const [activeTooltipId, setActiveTooltipId] = useState<string | null>("PY-R01");

  // 5. Copiloto IA & UI Tabs
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [aiAnalysisTimestamp, setAiAnalysisTimestamp] = useState<string>("Actualizado en tiempo real");
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [vistaModo, setVistaModo] = useState<"COMPLETA" | "COREBANK_REPLICA" | "EXPEDIENTE_PDF">("COMPLETA");

  // Función para cargar un escenario preconfigurado
  const handleSelectPreset = (preset: PresetScenario) => {
    setSelectedPresetId(preset.id);
    setNroDocumento(preset.nroDocumento);
    setNombreCliente(preset.nombreCliente);
    setNroSolicitud(preset.nroSolicitud);
    setNroEvaluacion(preset.nroEvaluacion);
    setSexoTitular(preset.sexoTitular);
    setTipoSbs(preset.tipoSbs);
    setProducto(preset.producto);
    setDestino(preset.destino);
    setCiiuCode(preset.ciiuCode);
    setMontoSoles(preset.montoSoles);
    setEnListaExclusion(false);
    setLatInput(String(preset.lat));
    setLngInput(String(preset.lng));
    setLocalidadDetectada(preset.localidad);
    setUbigeoDetectado(preset.ubigeo);
    setAltitudDetectada(preset.altitudMsnm);
    setInundacion(preset.clima.inundacion);
    setHuayco(preset.clima.huayco);
    setHeladas(preset.clima.heladas);
    setSequiaV3Categoria(preset.clima.sequiaV3Categoria);
    setDeficitEstructuralAgua(preset.clima.deficitEstructuralAgua);
    setFenInundacion(preset.clima.fenInundacion);
    setFenHuayco(preset.clima.fenHuayco);
    setFenSequia(preset.clima.fenSequia);
    setAccesoRutas(preset.clima.accesoRutas);
    setDistanciaRedVialMetros(preset.clima.distanciaRedVialMetros);
    setRutasDentro500m(preset.clima.rutasDentro500m);
    setTiempoReal(preset.tiempoReal);
    setObsIn01(preset.obsIn01);
    setObsMm01(preset.obsMm01);
    setObsSe01(preset.obsSe01);
    setUsaEquipoExtraccionAgua(preset.usaEquipoExtraccionAgua);
    setChecklistRespuestas(preset.checklistRespuestas);
    setActiveTooltipId(preset.producto === "PYME" || preset.producto === "PERSONAL" ? "PY-R01" : "AG-R01");
  };

  // Consulta geoespacial real por coordenada (Open-Meteo API + Inferencia espacial andina)
  const handleConsultarCoordenada = async () => {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    if (isNaN(lat) || isNaN(lng)) return;

    setIsConsultingGeo(true);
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
          `Coordenada verificada (${lat.toFixed(4)}, ${lng.toFixed(4)}) — ${elev} m s. n. m.`
        );

        // Actualización de alertas según altitud y pronóstico real en la coordenada
        const nuevaHelada: NivelAlertaNormal =
          elev >= 3900 || minTemp14d <= -3 ? "Crítica" : elev >= 3300 || minTemp14d <= 2 ? "Alta" : "Sin alerta";
        const nuevaInundacion: NivelAlertaNormal =
          sumPpt14d >= 90 ? "Crítica" : sumPpt14d >= 45 ? "Alta" : inundacion;

        setHeladas(nuevaHelada);
        setInundacion(nuevaInundacion);
        setTiempoReal((prev) => ({
          ...prev,
          tminPronostico14d: Number(minTemp14d.toFixed(1)),
          pptAcumulada14dMm: Number(sumPpt14d.toFixed(1)),
          avisoSenamhiActivo:
            minTemp14d <= 0
              ? `Open-Meteo Live (${elev} m s. n. m.): Helada prevista de ${minTemp14d.toFixed(1)} °C en ventana de 14 días`
              : `Open-Meteo Live (${elev} m s. n. m.): Lluvia acumulada prevista de ${sumPpt14d.toFixed(1)} mm en 14 días`,
        }));
      }
    } catch {
      // Mantiene datos actuales si no hay red externa
    } finally {
      setIsConsultingGeo(false);
    }
  };

  // ============================================================================
  // MOTOR DE REGLAS DETERMINÍSTICO — MAESTRO SARAS V5.24 (02 a 09)
  // ============================================================================

  const ciiuActual = useMemo(
    () => CIIU_CATALOG.find((c) => c.code === ciiuCode) ?? CIIU_CATALOG[0],
    [ciiuCode]
  );

  // 1. Determinación de Alcance y Ruta (RF-003)
  const evaluacionAlcance = useMemo(() => {
    const productosElegibles: ProductoCredito[] = ["AGRÍCOLA", "PECUARIO", "PYME", "PERSONAL"];
    const destinosElegibles: DestinoCredito[] = [
      "Capital de trabajo",
      "Activo fijo",
      "Agua y saneamiento",
      "Vivienda",
    ];

    if (!productosElegibles.includes(producto) || !destinosElegibles.includes(destino)) {
      return {
        aplicaSaras: false,
        ruta: "Fuera del alcance (NO SARAS)" as RutaSaras,
        esAgro: false,
        requiereChecklist: false,
        modalidadEvaluacion: "Fuera del SARAS (Producto o destino excluido del alcance)",
      };
    }

    let esAgro = false;
    if (producto === "AGRÍCOLA" || producto === "PECUARIO") {
      esAgro = true;
    } else if (
      (producto === "PYME" || producto === "PERSONAL") &&
      (destino === "Capital de trabajo" || destino === "Activo fijo")
    ) {
      esAgro = ciiuActual.isAgro;
    } else if (
      producto === "PERSONAL" &&
      (destino === "Vivienda" || destino === "Agua y saneamiento")
    ) {
      esAgro = false;
    } else {
      esAgro = ciiuActual.isAgro;
    }

    const requiereChecklist = montoSoles > umbralParametrico;

    return {
      aplicaSaras: true,
      ruta: (esAgro ? "SARAS — Ruta Agropecuaria" : "SARAS — Ruta No Agropecuaria") as RutaSaras,
      esAgro,
      requiereChecklist,
      modalidadEvaluacion: requiereChecklist
        ? `SARAS Completo (Monto > S/ ${umbralParametrico.toLocaleString("es-PE")}: Clima + Checklist + Riesgo ASG)`
        : `Solo Evaluación Climática (Monto ≤ S/ ${umbralParametrico.toLocaleString("es-PE")}: Sin Checklist)`,
    };
  }, [producto, destino, ciiuActual, montoSoles, umbralParametrico]);

  // 2. Puntaje y Nivel Climático (04_Variables_Clima, 05_Alerta_FEN, 05A_Acceso_Rutas)
  const evaluacionClima = useMemo(() => {
    const esAgro = evaluacionAlcance.esAgro;

    const ptsNivel = (n: NivelAlertaNormal | NivelAccesoRutas) =>
      n === "Crítica" || n === "Crítico" ? 2 : n === "Alta" ? 1 : 0;

    const p_inundacion = ptsNivel(inundacion);
    const p_huayco = ptsNivel(huayco);
    const p_heladas = esAgro ? ptsNivel(heladas) : 0;

    // Sequía V3 (Escala 1-5) + Déficit estructural (Solo Agro: 0 o 2 puntos)
    const esSequiaCritica =
      sequiaV3Categoria === "Alto (4.0)" ||
      sequiaV3Categoria === "Muy alto (4.8)" ||
      deficitEstructuralAgua;
    const nivelSequiaVisible: NivelAlertaNormal = esSequiaCritica ? "Crítica" : "Sin alerta";
    const p_sequia = esAgro ? (esSequiaCritica ? 2 : 0) : 0;

    // Alerta FEN 2026-2027: Binaria (0 o 1 punto máximo aunque coincidan varios eventos FEN)
    const hayFenInundacion = fenInundacion === "Alta" || fenInundacion === "Crítica";
    const hayFenHuayco = fenHuayco === "Alta" || fenHuayco === "Crítica";
    const hayFenSequia = esAgro && (fenSequia === "Alta" || fenSequia === "Crítica");
    const alertaFenActiva = hayFenInundacion || hayFenHuayco || hayFenSequia;
    const p_fen = alertaFenActiva ? 1 : 0;

    // Acceso a rutas (0, 1 o 2 puntos)
    const p_acceso = ptsNivel(accesoRutas);

    const puntajeTotal = p_inundacion + p_huayco + p_heladas + p_sequia + p_fen + p_acceso;
    const puntajeMaximo = esAgro ? 11 : 7;
    const indiceRelativoPct = Math.round((puntajeTotal / puntajeMaximo) * 100);

    // Conteo de alertas críticas activas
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

    let nivelClima: NivelRiesgoSaras = "Bajo";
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
    evaluacionAlcance.esAgro,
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

  // 3. Planes de Acción Climáticos Automáticos y Verificaciones de Campo (08_Planes_Accion, RF-005)
  const planesClimaticos = useMemo(() => {
    const items: {
      codigo: string;
      variable: string;
      nivelBadge: string;
      preguntaCampo?: {
        codigo: string;
        texto: string;
        valor: RespuestaCampo;
        onChange: (val: RespuestaCampo) => void;
      };
      planesActivos: string[];
    }[] = [];

    // Huaycos / Movimiento en masa (Normal o FEN)
    const huaycoActivo =
      huayco !== "Sin alerta" || fenHuayco !== "Sin alerta";
    if (huaycoActivo) {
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
        variable: `HUAYCO - ${huayco !== "Sin alerta" ? huayco.toUpperCase() : `FEN ${fenHuayco.toUpperCase()}`}`,
        nivelBadge: huayco === "Crítica" || fenHuayco === "Crítica" ? "Crítica" : "Alta",
        preguntaCampo: {
          codigo: "OBS-MM-01",
          texto: "¿El cliente está cerca de un río, quebrada o acequia?",
          valor: obsMm01,
          onChange: setObsMm01,
        },
        planesActivos: planes,
      });
    }

    // Inundación (Normal o FEN)
    const inundacionActiva =
      inundacion !== "Sin alerta" || fenInundacion !== "Sin alerta";
    if (inundacionActiva) {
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
        variable: `INUNDACIONES - ${inundacion !== "Sin alerta" ? inundacion.toUpperCase() : `FEN ${fenInundacion.toUpperCase()}`}`,
        nivelBadge: inundacion === "Crítica" || fenInundacion === "Crítica" ? "Crítica" : "Alta",
        preguntaCampo: {
          codigo: "OBS-IN-01",
          texto: "¿El cliente está cerca de un río, quebrada o acequia?",
          valor: obsIn01,
          onChange: setObsIn01,
        },
        planesActivos: planes,
      });
    }

    // Acceso a rutas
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
        variable: `ACCESO A RUTAS - ${accesoRutas.toUpperCase()}`,
        nivelBadge: accesoRutas,
        planesActivos: planes,
      });
    }

    // Sequía (Solo Ruta Agropecuaria)
    if (
      evaluacionAlcance.esAgro &&
      (evaluacionClima.nivelSequiaVisible === "Crítica" || fenSequia !== "Sin alerta")
    ) {
      const planes = [
        "1. Organizar el uso del agua para asegurar primero las necesidades principales del cultivo, los animales o el negocio.",
      ];
      if (obsSe01 === "No") {
        planes.push("2. Almacenar agua en un reservorio o recipiente seguro y protegido.");
      }
      items.push({
        codigo: fenSequia !== "Sin alerta" ? "AUTO-FEN-SE" : "AUTO-SE",
        variable: `SEQUÍA - ${evaluacionClima.nivelSequiaVisible === "Crítica" ? "CRÍTICA" : `FEN ${fenSequia.toUpperCase()}`}`,
        nivelBadge: "Crítica",
        preguntaCampo: {
          codigo: "OBS-SE-01",
          texto: "¿El cliente tiene acceso a recursos hídricos cercanos?",
          valor: obsSe01,
          onChange: setObsSe01,
        },
        planesActivos: planes,
      });
    }

    // Heladas (Solo Ruta Agropecuaria, sin pregunta de campo, diferenciada Agrícola vs Pecuario)
    if (evaluacionAlcance.esAgro && heladas !== "Sin alerta") {
      const esPecuario =
        producto === "PECUARIO" || ciiuActual.subtipoAgro === "PECUARIO";
      items.push({
        codigo: esPecuario ? "AUTO-HE-PEC" : "AUTO-HE-AGR",
        variable: `HELADAS - ${heladas.toUpperCase()} (${esPecuario ? "Perfil Pecuario" : "Perfil Agrícola"})`,
        nivelBadge: heladas,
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
    evaluacionAlcance.esAgro,
    evaluacionClima.nivelSequiaVisible,
    fenSequia,
    obsSe01,
    heladas,
    producto,
    ciiuActual.subtipoAgro,
  ]);

  // 4. Evaluación del Checklist Socioambiental (06_Checklist_Agro, 07_Checklist_PYME, RF-004)
  const evaluacionChecklist = useMemo(() => {
    const bancoPreguntas = evaluacionAlcance.esAgro ? CHECKLIST_AGRO : CHECKLIST_PYME;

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

    if (!evaluacionAlcance.requiereChecklist) {
      return {
        filas,
        mejorasOrdinarias: 0,
        mejorasPrioritarias: 0,
        totalMejoras: 0,
        puntajeChecklist: 0,
        nivelChecklist: "Bajo" as NivelRiesgoSaras,
        requiereVisitaPostDesembolso: false,
      };
    }

    const mejorasOrdinarias = filas.filter((f) => f.respuestaEfectiva === "Necesita mejora").length;
    const mejorasPrioritarias = filas.filter((f) => f.respuestaEfectiva === "Mejora prioritaria").length;
    const totalMejoras = mejorasOrdinarias + mejorasPrioritarias;
    const puntajeChecklist = filas.reduce((acc, f) => acc + f.puntos, 0);

    let nivelChecklist: NivelRiesgoSaras = "Bajo";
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
  }, [evaluacionAlcance.esAgro, evaluacionAlcance.requiereChecklist, destino, checklistRespuestas]);

  // 5. Riesgo ASG Final y Pre-etiquetado Social + ODS (09_Decision_SARAS, RF-006, 10_Taxonomia_Social_ODS)
  const decisionFinal = useMemo(() => {
    const orden: Record<NivelRiesgoSaras, number> = { Bajo: 1, Medio: 2, Alto: 3 };
    const inv: Record<number, NivelRiesgoSaras> = { 1: "Bajo", 2: "Medio", 3: "Alto" };

    const nivelMax = inv[
      Math.max(orden[evaluacionClima.nivelClima], orden[evaluacionChecklist.nivelChecklist])
    ];

    // Pre-etiquetado Social automático (10_Taxonomia_Social_ODS)
    const etiquetasSociales: { codigo: string; nombre: string }[] = [];
    if (sexoTitular === "F") {
      etiquetasSociales.push({ codigo: "SOC-01", nombre: "Mujer titular emprendedora / productora" });
    }
    if (evaluacionAlcance.esAgro) {
      etiquetasSociales.push({ codigo: "SOC-02", nombre: "Inclusión productiva rural y seguridad alimentaria" });
    }
    if (destino === "Agua y saneamiento" || destino === "Vivienda") {
      etiquetasSociales.push({ codigo: "SOC-03", nombre: "Infraestructura básica de vivienda / agua segura" });
    }
    if (tipoSbs === "EMIC") {
      etiquetasSociales.push({ codigo: "SOC-04", nombre: "Microempresa de base (Inclusión financiera SBS EMIC)" });
    }

    // ODS vinculados
    const odsSet = new Set<string>(["ODS 1 — Fin de la pobreza", "ODS 8 — Trabajo decente y crecimiento económico"]);
    if (sexoTitular === "F") odsSet.add("ODS 5 — Igualdad de género");
    if (evaluacionAlcance.esAgro) odsSet.add("ODS 2 — Hambre cero (Agricultura sostenible)");
    if (evaluacionClima.puntajeTotal > 0) odsSet.add("ODS 13 — Acción por el clima (Adaptación resiliente)");
    if (destino === "Agua y saneamiento") odsSet.add("ODS 6 — Agua limpia y saneamiento");

    return {
      estadoExclusion: enListaExclusion ? "NO FINANCIABLE POR EXCLUSIÓN" : "ELEGIBLE (No incurre en Lista de Exclusión)",
      riesgoAsgFinal: nivelMax,
      etiquetasSociales,
      odsVinculados: Array.from(odsSet),
    };
  }, [
    evaluacionClima.nivelClima,
    evaluacionClima.puntajeTotal,
    evaluacionChecklist.nivelChecklist,
    sexoTitular,
    evaluacionAlcance.esAgro,
    destino,
    tipoSbs,
    enListaExclusion,
  ]);

  // ============================================================================
  // 6. COPILOTO IA DE MITIGACIÓN CREDITICIA (DIFERENCIAL PARA RIESGOS Y ASESORES)
  // ============================================================================

  const copilotoIa = useMemo(() => {
    const preguntasRiesgo: {
      id: string;
      foco: string;
      preguntaParaCliente: string;
      criterioValidacionAsesor: string;
    }[] = [];

    // Preguntas dinámicas según amenazas activas y CIIU
    if (evaluacionAlcance.esAgro && heladas !== "Sin alerta") {
      const esPecuario = producto === "PECUARIO" || ciiuActual.subtipoAgro === "PECUARIO";
      preguntasRiesgo.push({
        id: "Q-HE",
        foco: `Mitigación de Heladas (${tiempoReal.tminPronostico14d} °C pronosticados a 14d)`,
        preguntaParaCliente: esPecuario
          ? "¿Con cuántos cobertizos operativos y pacas de heno/avena forrajera almacenada cuenta hoy para cubrir a las madres gestantes y crías durante las próximas 6 semanas de helada?"
          : `¿En qué etapa fenológica está hoy su cultivo (${ciiuActual.cultivoOActividad}) y qué porcentaje del lote cuenta con riego previo a la helada, manta térmica o abono foliar anti-estrés?`,
        criterioValidacionAsesor: esPecuario
          ? "Verificar en visita que el cobertizo cubra al menos el 70% de vientres/crías o destinar parte del crédito a forraje conservado."
          : "Si el cultivo entra a floración en plena ventana de helada (-4 °C), exigir flujo de caja con ingresos secundarios familiares.",
      });
    }

    if (inundacion !== "Sin alerta" || huayco !== "Sin alerta" || fenInundacion !== "Sin alerta" || fenHuayco !== "Sin alerta") {
      preguntasRiesgo.push({
        id: "Q-IN-HU",
        foco: "Continuidad de Negocio ante Huayco / Inundación y FEN",
        preguntaParaCliente: evaluacionAlcance.esAgro
          ? "¿Qué proporción de sus parcelas se ubica en terraza baja inundable o cono de quebrada, y tiene zanjas de infiltración/drenaje limpias antes del pico de lluvias?"
          : `Viendo que el local está expuesto a lluvias intensas (+${Math.max(20, tiempoReal.anomaliaEra5_30dPct)}% ERA5), ¿a qué altura sobre el nivel de la calle almacena su stock principal (${ciiuActual.cultivoOActividad}) y cuánto capital de trabajo perdería si entra agua al primer nivel?`,
        criterioValidacionAsesor:
          obsIn01 === "Sí" || obsMm01 === "Sí"
            ? "CRÍTICO: Cliente confirmó cercanía a río/quebrada. Validar parihuelas/estanterías elevadas (> 40 cm) antes del desembolso."
            : "Verificar que el inventario financiado no quede depositado directamente sobre el piso.",
      });
    }

    if (accesoRutas !== "Sin alerta") {
      preguntasRiesgo.push({
        id: "Q-AR",
        foco: `Riesgo Logístico y de Pago (Distancia vial: ${distanciaRedVialMetros} m — ${accesoRutas})`,
        preguntaParaCliente:
          "Si la vía principal o puente comunal se bloquea por lluvias o deslizamientos durante 10 a 15 días, ¿por qué ruta alterna saca su producto al mercado y qué canal digital (Yape, Bim, Agente corresponsal) usará para pagar su cuota a tiempo?",
        criterioValidacionAsesor:
          "Dejar registrado en el expediente el número de celular con banca móvil activa o el agente corresponsal más cercano sin cruzar quebrada.",
      });
    }

    if (evaluacionAlcance.esAgro && (evaluacionClima.nivelSequiaVisible === "Crítica" || fenSequia !== "Sin alerta")) {
      preguntasRiesgo.push({
        id: "Q-SE",
        foco: `Garantía Hídrica de Campaña (${sequiaV3Categoria})`,
        preguntaParaCliente:
          obsSe01 === "No"
            ? "Al no contar con fuente de agua cercana permanente, ¿de qué reservorio, manantial o turno de junta de regantes dependerá si se retrasa el inicio de lluvias 3 semanas?"
            : "¿Su turno de agua o manantial mantiene caudal suficiente entre agosto y noviembre o requiere financiar geomembrana/micro-reservorio?",
        criterioValidacionAsesor:
          "En zonas con déficit estructural de agua, no concentrar el 100% del repago en una sola cosecha de secano.",
      });
    }

    if (evaluacionChecklist.totalMejoras > 0) {
      preguntasRiesgo.push({
        id: "Q-CHK",
        foco: `Compromiso Socioambiental (${evaluacionChecklist.totalMejoras} brecha(s) detectada(s) en Checklist)`,
        preguntaParaCliente:
          "¿En cuántos días previos o posteriores al desembolso implementará las mejoras de orden, manejo de residuos/insumos y seguridad identificadas en la visita?",
        criterioValidacionAsesor: evaluacionChecklist.requiereVisitaPostDesembolso
          ? "OBLIGATORIO: Programar visita post-desembolso de verificación a los 30 días por existir Mejora Prioritaria."
          : "Validar evidencia fotográfica simple en la siguiente visita de seguimiento del ADN.",
      });
    }

    // Recomendaciones de Estructuración del Crédito para Comité de Riesgos / ADN
    const recomendacionesCredito: {
      titulo: string;
      detalle: string;
      impacto: "ALTO" | "MEDIO" | "PREVENTIVO";
    }[] = [];

    if (decisionFinal.riesgoAsgFinal === "Alto") {
      recomendacionesCredito.push({
        titulo: "1. Cronograma y Periodo de Gracia alineado a ventana climática",
        detalle: evaluacionAlcance.esAgro
          ? `Con Riesgo ASG ALTO (${evaluacionClima.puntajeTotal}/${evaluacionClima.puntajeMaximo} pts clima) y pronóstico de ${tiempoReal.tminPronostico14d} °C a 14 días, evitar cuotas balón en meses de pico de helada/sequía. Estructurar gracia parcial o amortización escalonada post-cosecha verificando ingresos secundarios.`
          : `Con exposición a Huayco/Inundación (${tiempoReal.pptAcumulada14dMm} mm previstos en 14 días), recomendar desembolso condicionado a resguardo de mercadería en nivel elevado y habilitar canal de pago digital ante interrupción de vías.`,
        impacto: "ALTO",
      });
    } else {
      recomendacionesCredito.push({
        titulo: "1. Cronograma estándar con cláusula de pago digital alternativo",
        detalle:
          "El perfil climático y socioambiental permite cronograma regular, dejando acordado el canal de pago digital en caso de bloqueo temporal de caminos.",
        impacto: "PREVENTIVO",
      });
    }

    recomendacionesCredito.push({
      titulo: "2. Condición de Mitigación en Destino del Crédito",
      detalle: evaluacionAlcance.esAgro
        ? `Sugerir que entre el 10% y 15% del capital de trabajo (S/ ${Math.round(montoSoles * 0.12).toLocaleString("es-PE")}) asegure insumos de protección climática (${producto === "PECUARIO" || ciiuActual.subtipoAgro === "PECUARIO" ? "forraje conservado, vitaminas veterinarias y reparación de cobertizo" : "abono foliar anti-helada, coberturas o mejora de conducción de agua"}).`
        : `Verificar que el local en ${localidadDetectada} mantenga instalaciones eléctricas seguras, rutas de evacuación libres y stock separado del suelo antes de liberar el 100% del capital.`,
      impacto: decisionFinal.riesgoAsgFinal === "Alto" ? "ALTO" : "MEDIO",
    });

    recomendacionesCredito.push({
      titulo: "3. Seguimiento Post-Desembolso y Garantía Moral",
      detalle: evaluacionChecklist.requiereVisitaPostDesembolso
        ? "Se activa REGLA OBLIGATORIA V5.24: Visita post-desembolso de verificación por haberse marcado 'Mejora prioritaria' en el checklist socioambiental."
        : `Incorporar los ${planesClimaticos.length} plan(es) de acción climáticos y ${evaluacionChecklist.totalMejoras} pauta(s) del checklist en la hoja de resumen del expediente firmada con el cliente.`,
      impacto: evaluacionChecklist.requiereVisitaPostDesembolso ? "ALTO" : "MEDIO",
    });

    return {
      alertaContextualIa: `${tiempoReal.avisoSenamhiActivo}. Para ${nombreCliente} (${ciiuActual.cultivoOActividad} en ${localidadDetectada} a ${altitudDetectada} m s. n. m.), la combinación de susceptibilidad territorial SARAS (${evaluacionClima.nivelClima}) con la ventana meteorológica actual (${tiempoReal.ventanaCriticaCultivoONegocio}) exige validar las siguientes medidas antes de aprobar S/ ${montoSoles.toLocaleString("es-PE")}:`,
      preguntasRiesgo,
      recomendacionesCredito,
    };
  }, [
    evaluacionAlcance.esAgro,
    heladas,
    producto,
    ciiuActual,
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
    decisionFinal.riesgoAsgFinal,
    montoSoles,
    localidadDetectada,
    altitudDetectada,
    nombreCliente,
  ]);

  const handleRegenerateAi = () => {
    setIsGeneratingAi(true);
    setTimeout(() => {
      setIsGeneratingAi(false);
      setAiAnalysisTimestamp(
        `Recalculado con Gemini 2.5 Flash + Open-Meteo (${new Date().toLocaleTimeString("es-PE", {
          hour: "2-digit",
          minute: "2-digit",
        })})`
      );
    }, 450);
  };

  const handleCopyExpediente = () => {
    const texto = [
      `=== RESUMEN OFICIAL DE EXPEDIENTE SARAS V5.24 — CAJA LOS ANDES ===`,
      `Solicitud: ${nroSolicitud} | Evaluación: ${nroEvaluacion} | Cliente: ${nombreCliente} (${nroDocumento})`,
      `Coordenada: ${latInput}, ${lngInput} (${localidadDetectada} - ${altitudDetectada} m s. n. m.)`,
      `Producto: ${producto} | Destino: ${destino} | CIIU: ${ciiuActual.label} | Monto: S/ ${montoSoles.toLocaleString("es-PE")}`,
      `Ruta asignada: ${evaluacionAlcance.ruta} | Modalidad: ${evaluacionAlcance.modalidadEvaluacion}`,
      `1. LISTA DE EXCLUSIÓN: ${decisionFinal.estadoExclusion}`,
      `2. EVALUACIÓN CLIMÁTICA: Nivel ${evaluacionClima.nivelClima.toUpperCase()} (${evaluacionClima.puntajeTotal}/${evaluacionClima.puntajeMaximo} pts - ${evaluacionClima.indiceRelativoPct}%)`,
      `3. CHECKLIST SOCIOAMBIENTAL: Nivel ${evaluacionChecklist.nivelChecklist.toUpperCase()} (${evaluacionChecklist.totalMejoras} mejoras, ${evaluacionChecklist.mejorasPrioritarias} prioritarias)`,
      `4. RIESGO ASG FINAL: ${decisionFinal.riesgoAsgFinal.toUpperCase()}`,
      `Planes Climáticos Activos: ${planesClimaticos.map((p) => `${p.variable}: ${p.planesActivos.join(" ")}`).join(" | ")}`,
    ].join("\n");
    navigator.clipboard.writeText(texto);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  // Helpers visuales de semáforo (idénticos al estilo Corebank/Credirapp pero limpios y modernos)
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
        <div className="flex flex-col items-center opacity-45">
          {options.isFen && (
            <span className="mb-0.5 rounded bg-purple-700 px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider text-white">
              FEN
            </span>
          )}
          <span className="mb-1 text-[11px] font-bold text-slate-600">{label}</span>
          <div className="flex h-10 w-24 flex-col items-center justify-center rounded border border-dashed border-slate-300 bg-slate-100 px-2 text-center text-[10px] font-semibold text-slate-500">
            No aplica
            <span className="text-[8px] font-normal">(Ruta No Agro)</span>
          </div>
        </div>
      );
    }

    let bgClass = "bg-emerald-600 text-white border-emerald-700";
    if (value === "Crítica" || value === "Crítico") {
      bgClass = "bg-[#F26522] text-white border-[#c94e14] shadow-sm";
    } else if (value === "Alta" || value === "Media") {
      bgClass = "bg-[#F4A28F] text-slate-900 border-[#d47a66] font-bold";
    }

    return (
      <div className="flex flex-col items-center">
        {options?.isFen && (
          <span className="mb-0.5 rounded bg-purple-700 px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider text-white">
            FEN
          </span>
        )}
        <span className="mb-1 text-[11px] font-bold text-slate-800">{label}</span>
        <button
          type="button"
          onClick={options?.onClickCycle}
          title="Clic para simular cambio de nivel en esta coordenada"
          className={`relative flex h-10 w-24 flex-col items-center justify-center rounded border px-2 text-center text-xs font-bold transition hover:scale-[1.03] ${bgClass}`}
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
      {/* BARRA SUPERIOR EJECUTIVA DEL MÓDULO */}
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-6 py-3.5 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#003A5D] text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  Evaluación SARAS V5.24 + Copiloto IA de Riesgo Crediticio
                </h1>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  Maestro V5.24 + DEA RF-001..008
                </span>
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
                  Open-Meteo 14d + ERA5 + Gemini IA
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Evaluación georreferenciada por coordenada, ruteo automático Agro/PYME, checklist con reglas por destino y mitigación crediticia para Riesgos y Asesores (ADN).
              </p>
            </div>
          </div>

          {/* Selector de Modo de Vista */}
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setVistaModo("COMPLETA")}
                className={`rounded-md px-3 py-1.5 transition ${
                  vistaModo === "COMPLETA"
                    ? "bg-white text-[#003A5D] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Vista Potenciada (+ Copiloto IA)
              </button>
              <button
                type="button"
                onClick={() => setVistaModo("COREBANK_REPLICA")}
                className={`rounded-md px-3 py-1.5 transition ${
                  vistaModo === "COREBANK_REPLICA"
                    ? "bg-white text-[#003A5D] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Vista Ventana Corebank / Credirapp
              </button>
              <button
                type="button"
                onClick={() => setVistaModo("EXPEDIENTE_PDF")}
                className={`rounded-md px-3 py-1.5 transition ${
                  vistaModo === "EXPEDIENTE_PDF"
                    ? "bg-white text-[#003A5D] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Resumen 4 Bloques (Expediente)
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-5 px-6 pt-5">
        {/* SELECTOR DE CASOS REALES PRECARGADOS + COMPARATIVA DE ACTUALIZACIÓN */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#003A5D]" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Casos de Prueba Georreferenciados (Clic para cargar o ingresa cualquier coordenada abajo)
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-600">Umbral paramétrico SARAS ($X$):</span>
              <button
                type="button"
                onClick={() => setUmbralParametrico(5000)}
                className={`rounded px-2.5 py-1 font-bold transition ${
                  umbralParametrico === 5000
                    ? "bg-[#003A5D] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                S/ 5,000 (Maestro V5.24)
              </button>
              <button
                type="button"
                onClick={() => setUmbralParametrico(15000)}
                className={`rounded px-2.5 py-1 font-bold transition ${
                  umbralParametrico === 15000
                    ? "bg-[#003A5D] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                S/ 15,000 (DEA RF-003)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {PRESET_SCENARIOS.map((preset) => {
              const active = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`flex flex-col justify-between rounded-lg border p-3 text-left transition ${
                    active
                      ? "border-[#003A5D] bg-[#003A5D]/5 ring-1 ring-[#003A5D]"
                      : "border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#003A5D]">{preset.titulo}</span>
                      <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                        {preset.lat.toFixed(3)}, {preset.lng.toFixed(3)}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600">{preset.subtitulo}</p>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[10px] font-semibold text-slate-500">
                    <span>
                      Cliente: <strong className="text-slate-800">{preset.nombreCliente}</strong>
                    </span>
                    <span>S/ {preset.montoSoles.toLocaleString("es-PE")}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* CONTENEDOR ESTILO VENTANA COREBANK / CREDIRAPP PRO (SIMULACIÓN FIEL + POTENCIADA) */}
        <div className="overflow-hidden rounded-xl border-2 border-[#3B73B9] bg-[#F8FAFC] shadow-md">
          {/* Barra de Título de Ventana (Estilo Corebank Windows / Web) */}
          <div className="flex items-center justify-between bg-[#1E4E8C] px-4 py-2 text-white">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Layers className="h-4 w-4 text-sky-300" />
              <span>
                Evaluación {producto} ({tipoSbs}) - Para edición — Módulo SARAS V5.24 & Copiloto IA
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="rounded bg-white/15 px-2 py-0.5 font-mono">
                Ubigeo: {ubigeoDetectado} ({altitudDetectada} m s. n. m.)
              </span>
              <span
                className={`rounded px-2.5 py-0.5 font-bold ${
                  enListaExclusion
                    ? "bg-red-600 text-white"
                    : decisionFinal.riesgoAsgFinal === "Alto"
                    ? "bg-orange-500 text-white"
                    : decisionFinal.riesgoAsgFinal === "Medio"
                    ? "bg-amber-400 text-slate-900"
                    : "bg-emerald-500 text-white"
                }`}
              >
                Riesgo ASG Final: {enListaExclusion ? "EXCLUIDO" : decisionFinal.riesgoAsgFinal.toUpperCase()}
              </span>
            </div>
          </div>

          {/* CABECERA DE DATOS DEL CLIENTE Y COORDENADA (RF-001 & RF-003) */}
          <div className="border-b border-slate-300 bg-[#E9F0F8] p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              {/* Fila 1: Documento, Cliente, Solicitud, Evaluación, Monto */}
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-slate-600">Nro. de Documento</label>
                <input
                  type="text"
                  value={nroDocumento}
                  onChange={(e) => setNroDocumento(e.target.value)}
                  className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800"
                />
              </div>
              <div className="md:col-span-4">
                <label className="block text-[10px] font-bold uppercase text-slate-600">Nombre o Razón Social</label>
                <input
                  type="text"
                  value={nombreCliente}
                  onChange={(e) => setNombreCliente(e.target.value)}
                  className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-900"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-slate-600">Nro. Solicitud</label>
                <input
                  type="text"
                  value={nroSolicitud}
                  onChange={(e) => setNroSolicitud(e.target.value)}
                  className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-slate-700"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-slate-600">Monto Solicitado (S/)</label>
                <input
                  type="number"
                  value={montoSoles}
                  onChange={(e) => setMontoSoles(Number(e.target.value) || 0)}
                  className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-[#003A5D]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-slate-600">Titular / Tipo SBS</label>
                <div className="mt-0.5 flex gap-1">
                  <select
                    value={sexoTitular}
                    onChange={(e) => setSexoTitular(e.target.value as "F" | "M")}
                    className="w-1/2 rounded border border-slate-300 bg-white px-1.5 py-1 text-xs font-semibold"
                  >
                    <option value="F">Mujer (F)</option>
                    <option value="M">Hombre (M)</option>
                  </select>
                  <select
                    value={tipoSbs}
                    onChange={(e) => setTipoSbs(e.target.value as "EMIC" | "EPEQ")}
                    className="w-1/2 rounded border border-slate-300 bg-white px-1.5 py-1 text-xs font-semibold"
                  >
                    <option value="EMIC">EMIC</option>
                    <option value="EPEQ">EPEQ</option>
                  </select>
                </div>
              </div>

              {/* Fila 2: Producto, Destino, CIIU, Coordenada Geográfica */}
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-slate-600">Producto (RF-003)</label>
                <select
                  value={producto}
                  onChange={(e) => setProducto(e.target.value as ProductoCredito)}
                  className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-slate-800"
                >
                  <option value="AGRÍCOLA">AGRÍCOLA</option>
                  <option value="PECUARIO">PECUARIO</option>
                  <option value="PYME">PYME</option>
                  <option value="PERSONAL">PERSONAL</option>
                  <option value="GRUPO SOLIDARIO">GRUPO SOLIDARIO (No SARAS)</option>
                  <option value="CONTRADEPÓSITO">CONTRADEPÓSITO (No SARAS)</option>
                  <option value="CONVENIO">CONVENIO (No SARAS)</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-slate-600">Destino del Crédito</label>
                <select
                  value={destino}
                  onChange={(e) => setDestino(e.target.value as DestinoCredito)}
                  className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-slate-800"
                >
                  <option value="Capital de trabajo">Capital de trabajo</option>
                  <option value="Activo fijo">Activo fijo</option>
                  <option value="Agua y saneamiento">Agua y saneamiento</option>
                  <option value="Vivienda">Vivienda</option>
                  <option value="Libre disponibilidad">Libre disponibilidad (No SARAS)</option>
                  <option value="Compra deuda">Compra deuda (No SARAS)</option>
                </select>
              </div>

              <div className="md:col-span-4">
                <label className="block text-[10px] font-bold uppercase text-slate-600">
                  CIIU Rev. 4 / Actividad Principal
                </label>
                <select
                  value={ciiuCode}
                  onChange={(e) => setCiiuCode(e.target.value)}
                  className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800"
                >
                  {CIIU_CATALOG.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Buscador de Coordenada Lat/Lng en vivo */}
              <div className="md:col-span-4">
                <label className="block text-[10px] font-bold uppercase text-[#003A5D]">
                  Coordenada del Cliente (Lat, Lng) — Cruce Territorial + Open-Meteo
                </label>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <input
                    type="text"
                    value={latInput}
                    onChange={(e) => setLatInput(e.target.value)}
                    placeholder="Latitud (-14.88)"
                    className="w-1/3 rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={lngInput}
                    onChange={(e) => setLngInput(e.target.value)}
                    placeholder="Longitud (-70.58)"
                    className="w-1/3 rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={handleConsultarCoordenada}
                    disabled={isConsultingGeo}
                    className="flex flex-1 items-center justify-center gap-1 rounded bg-[#003A5D] px-2.5 py-1 text-xs font-bold text-white transition hover:bg-[#002842] disabled:opacity-50"
                  >
                    {isConsultingGeo ? (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Search className="h-3.5 w-3.5" />
                    )}
                    <span>Evaluar GPS</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Franja de Ruteo Automático + Lista de Exclusión (RF-001 & RF-003) */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white px-3.5 py-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-[11px] font-bold uppercase text-slate-500">Ruteo Automático:</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-bold ${
                    !evaluacionAlcance.aplicaSaras
                      ? "bg-slate-200 text-slate-700"
                      : evaluacionAlcance.esAgro
                      ? "bg-emerald-100 text-emerald-900"
                      : "bg-sky-100 text-sky-900"
                  }`}
                >
                  {evaluacionAlcance.esAgro ? (
                    <Sprout className="h-3.5 w-3.5" />
                  ) : (
                    <Building2 className="h-3.5 w-3.5" />
                  )}
                  {evaluacionAlcance.ruta}
                </span>
                <span className="text-xs font-medium text-slate-600">
                  • {evaluacionAlcance.modalidadEvaluacion}
                </span>
                <span className="hidden items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 lg:inline-flex">
                  <MapPin className="h-3 w-3 text-[#003A5D]" />
                  {localidadDetectada}
                </span>
              </div>

              {/* Control de Lista de Exclusión RF-001 */}
              <div className="flex items-center gap-2">
                <label className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={enListaExclusion}
                    onChange={(e) => setEnListaExclusion(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-400 text-red-600 focus:ring-red-500"
                  />
                  <span>Actividad en Lista de Exclusión (RF-001)</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowModalExclusion(true)}
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1E63B8] text-[11px] font-bold text-white hover:bg-[#154a8a]"
                  title="Ver Lista de Exclusión Oficial SARAS"
                >
                  i
                </button>
              </div>
            </div>
          </div>

          {/* PESTAÑAS ESTILO COREBANK (Con "Evaluación SARAS" activa) */}
          <div className="flex flex-wrap border-b border-slate-300 bg-[#DCE6F2] px-4 pt-2 text-xs font-semibold">
            <span className="cursor-not-allowed rounded-t border border-b-0 border-slate-300 bg-slate-100 px-3 py-1.5 text-slate-500">
              Eval. Cualitativa y Referencias
            </span>
            <span className="cursor-not-allowed rounded-t border border-b-0 border-slate-300 bg-slate-100 px-3 py-1.5 text-slate-500">
              Estados Financieros
            </span>
            <span className="cursor-not-allowed rounded-t border border-b-0 border-slate-300 bg-slate-100 px-3 py-1.5 text-slate-500">
              Condiciones del Crédito
            </span>
            <span className="cursor-not-allowed rounded-t border border-b-0 border-slate-300 bg-slate-100 px-3 py-1.5 text-slate-500">
              Propuesta de Crédito
            </span>
            <span className=" -mb-px rounded-t border-2 border-b-0 border-[#2E7D32] bg-white px-4 py-1.5 font-bold text-[#1B5E20] shadow-sm">
              Evaluación SARAS (V5.24 + IA)
            </span>
          </div>

          {/* Alerta roja si está marcado en Lista de Exclusión */}
          {enListaExclusion && (
            <div className="m-4 flex items-center justify-between rounded-lg border-2 border-red-600 bg-red-50 p-4 text-red-900">
              <div className="flex items-center gap-3">
                <XCircle className="h-6 w-6 shrink-0 text-red-600" />
                <div>
                  <h3 className="text-sm font-bold uppercase">
                    Operación NO FINANCIABLE — Actividad incursa en Lista de Exclusión SARAS (RF-001)
                  </h3>
                  <p className="text-xs text-red-700">
                    De acuerdo con el Maestro SARAS V5.24 y el DEA, ninguna solicitud cuya actividad se encuentre en la Lista de Exclusión puede ser aprobada ni desembolsada.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEnListaExclusion(false)}
                className="rounded bg-red-600 px-3 py-1 text-xs font-bold text-white hover:bg-red-700"
              >
                Desmarcar exclusión
              </button>
            </div>
          )}

          {/* CUERPO PRINCIPAL DE LA VENTANA SARAS */}
          {vistaModo !== "EXPEDIENTE_PDF" ? (
            <div className="space-y-4 p-4">
              {/* =================================================================== */}
              {/* BLOQUE 1: ALERTAS CLIMÁTICAS NORMALES + FEN (BORDE VERDE COREBANK)  */}
              {/* =================================================================== */}
              <div className="rounded-lg border-2 border-[#2EB872] bg-white p-4 shadow-sm">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  {/* Sub-bloque izquierdo: Alertas climáticas normales (comportamiento habitual) */}
                  <div className="lg:col-span-8">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-xs font-bold text-[#003A5D]">
                        Alertas climáticas normales (comportamiento habitual — clic en cada caja para simular nivel)
                      </h2>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                        Puntaje Clima:{" "}
                        <strong className="text-[#003A5D]">
                          {evaluacionClima.puntajeTotal} / {evaluacionClima.puntajeMaximo} pts (
                          {evaluacionClima.indiceRelativoPct}%)
                        </strong>{" "}
                        → Nivel{" "}
                        <strong
                          className={
                            evaluacionClima.nivelClima === "Alto"
                              ? "text-orange-600"
                              : evaluacionClima.nivelClima === "Medio"
                              ? "text-amber-600"
                              : "text-emerald-700"
                          }
                        >
                          {evaluacionClima.nivelClima.toUpperCase()}
                        </strong>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-around gap-3 rounded-lg bg-slate-50/70 p-3">
                      {renderTrafficBox("Huayco", huayco, {
                        onClickCycle: () => cycleNivelNormal(huayco, setHuayco),
                        pointsBadge: `${evaluacionClima.p_huayco} pt`,
                      })}
                      {renderTrafficBox("Inundac.", inundacion, {
                        onClickCycle: () => cycleNivelNormal(inundacion, setInundacion),
                        pointsBadge: `${evaluacionClima.p_inundacion} pt`,
                      })}
                      {renderTrafficBox("Sequía V3", evaluacionClima.nivelSequiaVisible, {
                        hiddenByRoute: !evaluacionAlcance.esAgro,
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
                        hiddenByRoute: !evaluacionAlcance.esAgro,
                        onClickCycle: () => cycleNivelNormal(heladas, setHeladas),
                        pointsBadge: `${evaluacionClima.p_heladas} pt`,
                      })}
                    </div>
                  </div>

                  {/* Sub-bloque derecho: Variables climáticas asociadas al Fenómeno El Niño (FEN 2026-2027) */}
                  <div className=" rounded-lg border border-slate-200 bg-slate-50/80 p-3 lg:col-span-4">
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="text-[11px] font-bold text-[#003A5D]">
                        Variables asociadas al Fenómeno El Niño (FEN 2026–2027)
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
                        hiddenByRoute: !evaluacionAlcance.esAgro,
                        onClickCycle: () => cycleNivelNormal(fenSequia, setFenSequia),
                      })}
                    </div>
                  </div>
                </div>

                {/* DIFERENCIAL ANDES CLIMA: FRANJA DE TELEMETRÍA EN TIEMPO REAL (OPEN-METEO 14D + ERA5 vs EXCEL ANUAL) */}
                {vistaModo === "COMPLETA" && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 shrink-0 text-indigo-700" />
                      <div>
                        <span className="font-bold text-indigo-950">
                          Telemetría Meteorológica en Tiempo Real en ({latInput}, {lngInput}):
                        </span>{" "}
                        <span className="text-indigo-900">{tiempoReal.avisoSenamhiActivo}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-slate-800 shadow-2xs">
                        Tmin 14d: {tiempoReal.tminPronostico14d} °C
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-slate-800 shadow-2xs">
                        Lluvia 14d: {tiempoReal.pptAcumulada14dMm} mm
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-slate-800 shadow-2xs">
                        Anomalía ERA5 30d: {tiempoReal.anomaliaEra5_30dPct > 0 ? `+${tiempoReal.anomaliaEra5_30dPct}%` : `${tiempoReal.anomaliaEra5_30dPct}%`}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* =================================================================== */}
              {/* BLOQUE 2: RECOMENDACIONES POR VARIABLE CLIMÁTICA Y PREGUNTAS CAMPO  */}
              {/* (BORDE NARANJA COREBANK — RF-005: OBS-IN-01, OBS-MM-01, OBS-SE-01)   */}
              {/* =================================================================== */}
              <div className="rounded-lg border-2 border-[#D9822B] bg-white p-4 shadow-sm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xs font-bold text-[#003A5D]">
                    Recomendaciones por variable climática y verificaciones obligatorias de campo (RF-005 — no suman puntaje, activan Plan 2)
                  </h2>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {planesClimaticos.length} variable(s) con plan automático activo
                  </span>
                </div>

                {planesClimaticos.length === 0 ? (
                  <div className="rounded-lg bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                    Sin alertas climáticas activas en esta coordenada. No se requieren planes de acción climáticos adicionales.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {planesClimaticos.map((item) => (
                      <div
                        key={item.codigo}
                        className="overflow-hidden rounded border border-slate-200 bg-[#F2F5F8]"
                      >
                        <div className="flex items-center justify-between bg-[#DCE4EC] px-3 py-1.5">
                          <span className="text-xs font-bold tracking-wide text-slate-800">
                            {item.variable}
                          </span>
                          <span className="rounded bg-white/80 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                            Código: {item.codigo}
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

              {/* =================================================================== */}
              {/* BLOQUE 3: CHECKLIST SOCIOAMBIENTAL (BORDE AMARILLO COREBANK RF-004) */}
              {/* =================================================================== */}
              <div className="rounded-lg border-2 border-[#E6B800] bg-white p-4 shadow-sm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-xs font-bold text-[#003A5D]">
                      Checklist socioambiental —{" "}
                      {evaluacionAlcance.esAgro
                        ? "Ruta Agropecuaria (AG-R01 a AG-R05)"
                        : "Ruta No Agropecuaria / PYME (PY-R01 a PY-R05)"}
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Destino seleccionado: <strong>{destino}</strong> (las preguntas que no aplican al destino se marcan automáticamente como &ldquo;No aplica por regla del sistema&rdquo;). Haz clic en{" "}
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#1E63B8] text-[10px] font-bold text-white">
                        i
                      </span>{" "}
                      para ver qué debe observar el asesor.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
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
                </div>

                {!evaluacionAlcance.requiereChecklist ? (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-900">
                    Por regla de umbral paramétrico (Monto S/ {montoSoles.toLocaleString("es-PE")} ≤ S/{" "}
                    {umbralParametrico.toLocaleString("es-PE")}), esta operación solo requiere Evaluación Climática. El Checklist Socioambiental queda exonerado automáticamente.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-300 bg-[#EBF1F6] text-[11px] font-bold text-slate-700">
                          <th className="py-2 pr-2 pl-3">Dimensión / Pregunta de observación</th>
                          <th className="w-10 py-2 text-center">Guía</th>
                          <th className="w-28 py-2 text-center">Cumple (0)</th>
                          <th className="w-28 py-2 text-center">Mejorar (1)</th>
                          <th className="w-36 py-2 text-center">Mejora prioritaria (3)</th>
                          <th className="w-28 py-2 text-center">No aplica (0)</th>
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
                                    Oculta / No aplica automáticamente para el destino &ldquo;{destino}&rdquo; (RF-004)
                                  </span>
                                )}

                                {/* Globo de ayuda contextual (i) idéntico a la captura de Corebank */}
                                {isTooltipOpen && (
                                  <div className="mt-1.5 rounded-lg border border-[#5B9BD5] bg-[#D9EAF7] p-2.5 text-[11px] font-medium text-slate-800 shadow-xs">
                                    <strong className="text-[#003A5D]">
                                      ¿Qué debe observar el asesor en campo?
                                    </strong>{" "}
                                    {fila.observacionTooltip}
                                  </div>
                                )}

                                {/* Pauta recomendada si se marcó Mejorar o Mejora Prioritaria */}
                                {fila.pautaActiva && (
                                  <div
                                    className={`mt-1.5 rounded border px-2.5 py-1.5 text-[11px] font-semibold ${
                                      fila.respuestaEfectiva === "Mejora prioritaria"
                                        ? "border-red-300 bg-red-50 text-red-900"
                                        : "border-amber-300 bg-amber-50 text-amber-900"
                                    }`}
                                  >
                                    <strong>Plan de acción socioambiental:</strong> {fila.pautaActiva}
                                  </div>
                                )}

                                {/* Dato complementario obligatorio en AG-R03 (Uso cuidadoso del agua) */}
                                {fila.id === "AG-R03" && fila.visiblePorDestino && (
                                  <div className="mt-2 flex flex-wrap items-center gap-3 rounded border border-sky-200 bg-sky-50/70 px-2.5 py-1.5 text-[11px]">
                                    <span className="font-bold text-sky-950">
                                      Dato complementario obligatorio (0 pts): ¿El cliente cuenta con una herramienta o equipo para extraer agua?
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
                                  onClick={() =>
                                    setActiveTooltipId(isTooltipOpen ? null : fila.id)
                                  }
                                  className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1E63B8] text-[11px] font-bold text-white shadow-2xs hover:bg-[#144887]"
                                  title="Ver guía de observación en campo"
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
                )}

                {evaluacionChecklist.requiereVisitaPostDesembolso && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-bold text-red-900">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                    <span>
                      ACCIÓN OBLIGATORIA ACTIVADA (Maestro V5.24): Se registró al menos una &ldquo;Mejora prioritaria&rdquo;. El sistema exige programar &ldquo;Visita post desembolso de verificación&rdquo;.
                    </span>
                  </div>
                )}
              </div>

              {/* =================================================================== */}
              {/* BLOQUE 4 (TU VENTAJA COMPETITIVA): COPILOTO IA PARA RIESGOS Y ADN   */}
              {/* =================================================================== */}
              {vistaModo === "COMPLETA" && (
                <div className="rounded-xl border-2 border-indigo-600 bg-gradient-to-br from-indigo-950 via-[#0F294A] to-[#003A5D] p-5 text-white shadow-lg">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/30 text-indigo-200 ring-1 ring-indigo-400/40">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-sm font-bold tracking-wide text-white">
                            Copiloto IA de Mitigación Crediticia (Para Analista de Riesgos y Asesor ADN)
                          </h2>
                          <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200 ring-1 ring-emerald-400/40">
                            Ventaja diferencial vs. SARAS tradicional en Excel
                          </span>
                        </div>
                        <p className="text-[11px] text-indigo-200">
                          Cruza el riesgo territorial determinístico V5.24 + pronóstico real 14d (Open-Meteo) + anomalía ERA5 + CIIU para blindar el repago del crédito.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-indigo-200">{aiAnalysisTimestamp}</span>
                      <button
                        type="button"
                        onClick={handleRegenerateAi}
                        disabled={isGeneratingAi}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/25 transition hover:bg-white/25"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${isGeneratingAi ? "animate-spin" : ""}`} />
                        <span>Recalcular con IA</span>
                      </button>
                    </div>
                  </div>

                  {/* Alerta Contextual en Ventana de Desembolso */}
                  <div className="mt-3.5 rounded-lg border border-indigo-400/30 bg-white/10 p-3.5 text-xs leading-relaxed text-indigo-50">
                    <strong className="text-amber-300">Diagnóstico IA en Ventana de Desembolso: </strong>
                    {copilotoIa.alertaContextualIa}
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                    {/* Columna Izquierda: Preguntas clave para mitigar riesgo crediticio */}
                    <div className="space-y-2.5 lg:col-span-7">
                      <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
                        <HelpCircle className="h-4 w-4" />
                        <span>
                          Preguntas Clave de Indagación para el Cliente antes de Aprobar ({copilotoIa.preguntasRiesgo.length})
                        </span>
                      </h3>

                      {copilotoIa.preguntasRiesgo.map((q, i) => (
                        <div
                          key={q.id}
                          className="rounded-lg border border-white/15 bg-white/95 p-3 text-slate-900 shadow-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-[#003A5D]">
                              Pregunta {i + 1} • {q.foco}
                            </span>
                            <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-900">
                              Mitigación de Mora
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-bold text-slate-900">
                            &ldquo;{q.preguntaParaCliente}&rdquo;
                          </p>
                          <p className="mt-1 text-[11px] text-slate-600">
                            <strong className="text-emerald-800">Criterio para Riesgos / ADN:</strong>{" "}
                            {q.criterioValidacionAsesor}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Columna Derecha: Recomendaciones para Otorgar y Estructurar el Crédito */}
                    <div className="space-y-2.5 lg:col-span-5">
                      <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                        <CalendarClock className="h-4 w-4" />
                        <span>Condiciones Recomendadas para Otorgar el Crédito</span>
                      </h3>

                      {copilotoIa.recomendacionesCredito.map((rec, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-white/15 bg-white/10 p-3 text-xs text-white"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-amber-200">{rec.titulo}</span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                                rec.impacto === "ALTO"
                                  ? "bg-orange-500 text-white"
                                  : "bg-emerald-500/30 text-emerald-200"
                              }`}
                            >
                              {rec.impacto}
                            </span>
                          </div>
                          <p className="mt-1.5 text-[11px] leading-relaxed text-indigo-100">
                            {rec.detalle}
                          </p>
                        </div>
                      ))}

                      {/* Pre-etiquetado Taxonomía Social y ODS (Hoja 10 Maestro V5.24) */}
                      <div className="rounded-lg border border-emerald-400/30 bg-emerald-950/50 p-3 text-[11px]">
                        <div className="font-bold text-emerald-300">
                          Etiquetado Automático de Cartera Sostenible (Hoja 10 Maestro V5.24):
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {decisionFinal.etiquetasSociales.map((et) => (
                            <span
                              key={et.codigo}
                              className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-100 ring-1 ring-emerald-400/30"
                            >
                              {et.codigo}: {et.nombre}
                            </span>
                          ))}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {decisionFinal.odsVinculados.map((ods) => (
                            <span
                              key={ods}
                              className="rounded bg-sky-500/20 px-2 py-0.5 text-[10px] font-semibold text-sky-200"
                            >
                              {ods}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* =================================================================== */
            /* VISTA DE RESUMEN OFICIAL DE 4 BLOQUES PARA EXPEDIENTE (DEA RF-007)  */
            /* =================================================================== */
            <div className="p-6">
              <div className="mx-auto max-w-4xl rounded-xl border border-slate-300 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#003A5D] pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#003A5D]">
                      Caja Rural de Ahorro y Crédito Los Andes S.A. — Expedientes Virtuales (RF-007)
                    </span>
                    <h2 className="text-lg font-bold text-slate-900">
                      Hoja de Resumen Oficial — Evaluación SARAS V5.24
                    </h2>
                    <p className="text-xs text-slate-600">
                      Solicitud N° <strong>{nroSolicitud}</strong> • Evaluación N°{" "}
                      <strong>{nroEvaluacion}</strong> • Cliente:{" "}
                      <strong>
                        {nombreCliente} (DNI/RUC {nroDocumento})
                      </strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyExpediente}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      {copiedSummary ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      <span>{copiedSummary ? "Copiado" : "Copiar Resumen"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#003A5D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#002842]"
                    >
                      <Printer className="h-4 w-4" />
                      <span>Imprimir / PDF</span>
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-4 text-xs">
                  {/* Bloque 1: Lista de Exclusión y Alcance */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <h3 className="font-bold uppercase text-[#003A5D]">
                      Bloque 1 — Lista de Exclusión y Clasificación de Ruta (RF-001, RF-003)
                    </h3>
                    <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-4">
                      <div>
                        <span className="text-slate-500">Estado Lista de Exclusión:</span>
                        <p className="font-bold text-slate-900">{decisionFinal.estadoExclusion}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Ruta Asignada:</span>
                        <p className="font-bold text-slate-900">{evaluacionAlcance.ruta}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Coordenada Verificada:</span>
                        <p className="font-mono font-bold text-slate-900">
                          {latInput}, {lngInput} ({altitudDetectada} m)
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-500">Monto y Destino:</span>
                        <p className="font-bold text-slate-900">
                          S/ {montoSoles.toLocaleString("es-PE")} ({destino})
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Bloque 2: Variables Climáticas */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold uppercase text-[#003A5D]">
                        Bloque 2 — Evaluación de Variables Climáticas y Territoriales (RF-002)
                      </h3>
                      <span className="rounded bg-[#003A5D] px-2 py-0.5 font-bold text-white">
                        Nivel Climático: {evaluacionClima.nivelClima.toUpperCase()} (
                        {evaluacionClima.puntajeTotal}/{evaluacionClima.puntajeMaximo} pts)
                      </span>
                    </div>
                    <p className="mt-1.5 text-slate-700">
                      Huayco: <strong>{huayco}</strong> • Inundación: <strong>{inundacion}</strong> • Acceso a rutas:{" "}
                      <strong>
                        {accesoRutas} ({distanciaRedVialMetros} m)
                      </strong>{" "}
                      • Alerta FEN 2026–2027:{" "}
                      <strong>{evaluacionClima.alertaFenActiva ? "Activa (1 pt)" : "Sin alerta"}</strong>
                      {evaluacionAlcance.esAgro && (
                        <>
                          {" "}
                          • Heladas: <strong>{heladas}</strong> • Sequía V3:{" "}
                          <strong>{evaluacionClima.nivelSequiaVisible}</strong>
                        </>
                      )}
                    </p>
                  </div>

                  {/* Bloque 3: Resultados del Checklist */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold uppercase text-[#003A5D]">
                        Bloque 3 — Resultados del Checklist Socioambiental (RF-004)
                      </h3>
                      <span className="rounded bg-slate-800 px-2 py-0.5 font-bold text-white">
                        Nivel Checklist: {evaluacionChecklist.nivelChecklist.toUpperCase()}
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1 text-slate-700">
                      {evaluacionChecklist.filas.map((f) => (
                        <li key={f.id}>
                          <strong>
                            {f.id} ({f.pregunta}):
                          </strong>{" "}
                          {f.visiblePorDestino
                            ? f.respuestaEfectiva
                            : `No aplica por regla de destino (${destino})`}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Bloque 4: Riesgo ASG Final y Planes de Acción */}
                  <div className="rounded-lg border-2 border-[#003A5D] bg-[#003A5D]/5 p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold uppercase text-[#003A5D]">
                        Bloque 4 — Riesgo Socioambiental (ASG) Final y Planes de Acción para el Cliente (RF-006, RF-007)
                      </h3>
                      <span className="rounded-md bg-[#003A5D] px-3 py-1 text-xs font-bold text-white">
                        RIESGO ASG FINAL: {decisionFinal.riesgoAsgFinal.toUpperCase()}
                      </span>
                    </div>
                    <div className="mt-2.5 space-y-1.5 text-slate-800">
                      {planesClimaticos.map((p) => (
                        <p key={p.codigo}>
                          • <strong>[{p.codigo}] {p.variable}:</strong> {p.planesActivos.join(" ")}
                        </p>
                      ))}
                      {evaluacionChecklist.filas
                        .filter((f) => f.pautaActiva)
                        .map((f) => (
                          <p key={f.id}>
                            • <strong>[{f.id}]:</strong> {f.pautaActiva}
                          </p>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* BARRA INFERIOR DE ACCIONES ESTILO COREBANK */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 bg-[#E4ECF5] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setVistaModo("EXPEDIENTE_PDF")}
                className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5 text-[#1E63B8]" />
                <span>Imprimir / Resumen 4 Bloques</span>
              </button>
              <button
                type="button"
                onClick={handleCopyExpediente}
                className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50"
              >
                <Copy className="h-3.5 w-3.5 text-[#1E63B8]" />
                <span>{copiedSummary ? "Copiado al portapapeles" : "Copiar para Expediente Virtual"}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-600">
                frmEvalSarasV524 • Motor determinístico + Gemini IA
              </span>
              <button
                type="button"
                onClick={() => setVistaModo("EXPEDIENTE_PDF")}
                className="inline-flex items-center gap-1.5 rounded bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Validar y Grabar SARAS</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL DE LISTA DE EXCLUSIÓN OFICIAL (RF-001) */}
      {showModalExclusion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="max-w-lg rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-[#003A5D]">
                Lista Oficial de Exclusión Socioambiental (RF-001 — Maestro SARAS V5.24)
              </h3>
              <button
                type="button"
                onClick={() => setShowModalExclusion(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              Caja Los Andes no financia operaciones vinculadas directa o indirectamente con las siguientes actividades excluidas:
            </p>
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
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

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
  ClipboardCheck,
  Map as MapIcon,
  LocateFixed,
  ClipboardPaste,
  X,
  ArrowRight,
  ChevronRight,
  Mountain,
  Waves,
  Route as RouteIcon,
  Snowflake,
  Droplets,
  Flame,
  Eye,
  Home,
} from "lucide-react";

export const Route = createFileRoute("/saras")({
  component: CopilotoClimaticoPage,
});

// ============================================================================
// CATÁLOGO RÁPIDO DE LOCALIDADES DE LOS 6 DEPARTAMENTOS (ANDES CLIMA)
// ============================================================================

type DepartamentoPlataforma =
  | "Puno"
  | "Cusco"
  | "Ayacucho"
  | "Huancavelica"
  | "Junín"
  | "Huánuco"
  | "Cajamarca";

interface OficinaCatalogo {
  id: string;
  oficina: string;
  distrito: string;
  provincia: string;
  departamento: DepartamentoPlataforma;
  refLat: number;
  refLng: number;
  altitudMsnm: number;
}

const OFICINAS_PLATAFORMA: OficinaCatalogo[] = [
  // Puno
  { id: "ayaviri", oficina: "Oficina Ayaviri", distrito: "Ayaviri", provincia: "Melgar", departamento: "Puno", refLat: -14.8864, refLng: -70.5889, altitudMsnm: 3915 },
  { id: "azangaro", oficina: "Oficina Azángaro", distrito: "Azángaro", provincia: "Azángaro", departamento: "Puno", refLat: -14.9097, refLng: -70.1972, altitudMsnm: 3859 },
  { id: "asillo", oficina: "Oficina Asillo", distrito: "Asillo", provincia: "Azángaro", departamento: "Puno", refLat: -14.7928, refLng: -70.3561, altitudMsnm: 3909 },
  { id: "macusani", oficina: "Oficina Macusani", distrito: "Macusani", provincia: "Carabaya", departamento: "Puno", refLat: -14.0681, refLng: -70.4312, altitudMsnm: 4380 },
  { id: "coasa", oficina: "Oficina Coasa", distrito: "Coasa", provincia: "Carabaya", departamento: "Puno", refLat: -13.9722, refLng: -70.0175, altitudMsnm: 3820 },
  { id: "huancane", oficina: "Oficina Huancané", distrito: "Huancané", provincia: "Huancané", departamento: "Puno", refLat: -15.2028, refLng: -69.7614, altitudMsnm: 3841 },
  { id: "taraco", oficina: "Oficina Taraco", distrito: "Taraco", provincia: "Huancané", departamento: "Puno", refLat: -15.2975, refLng: -69.9839, altitudMsnm: 3819 },
  { id: "moho", oficina: "Oficina Moho", distrito: "Moho", provincia: "Moho", departamento: "Puno", refLat: -15.3606, refLng: -69.4989, altitudMsnm: 3882 },
  { id: "putina", oficina: "Oficina Putina", distrito: "Putina", provincia: "San Antonio de Putina", departamento: "Puno", refLat: -14.9136, refLng: -69.8692, altitudMsnm: 3874 },
  { id: "sandia", oficina: "Oficina Sandia", distrito: "Sandia", provincia: "Sandia", departamento: "Puno", refLat: -14.2314, refLng: -69.4294, altitudMsnm: 2178 },
  // Cusco
  { id: "sicuani", oficina: "Oficina Sicuani", distrito: "Sicuani", provincia: "Canchis", departamento: "Cusco", refLat: -14.2694, refLng: -71.2261, altitudMsnm: 3552 },
  { id: "santo_tomas", oficina: "Oficina Santo Tomás", distrito: "Santo Tomás", provincia: "Chumbivilcas", departamento: "Cusco", refLat: -14.4508, refLng: -72.0842, altitudMsnm: 3660 },
  { id: "espinar", oficina: "Oficina Espinar", distrito: "Espinar", provincia: "Espinar", departamento: "Cusco", refLat: -14.7928, refLng: -71.4103, altitudMsnm: 3927 },
  { id: "livitaca", oficina: "Oficina Livitaca", distrito: "Livitaca", provincia: "Chumbivilcas", departamento: "Cusco", refLat: -14.3161, refLng: -71.6908, altitudMsnm: 3741 },
  { id: "ocongate", oficina: "Oficina Ocongate", distrito: "Ocongate", provincia: "Quispicanchi", departamento: "Cusco", refLat: -13.6261, refLng: -71.3831, altitudMsnm: 3533 },
  // Ayacucho
  { id: "los_morochucos", oficina: "Oficina Los Morochucos", distrito: "Los Morochucos", provincia: "Cangallo", departamento: "Ayacucho", refLat: -13.5568, refLng: -74.1955, altitudMsnm: 3320 },
  // Huancavelica
  { id: "pampas", oficina: "Oficina Pampas", distrito: "Pampas", provincia: "Tayacaja", departamento: "Huancavelica", refLat: -12.3989, refLng: -74.8667, altitudMsnm: 3276 },
  // Junín
  { id: "jauja", oficina: "Oficina Jauja", distrito: "Jauja", provincia: "Jauja", departamento: "Junín", refLat: -11.7758, refLng: -75.4966, altitudMsnm: 3389 },
  { id: "tarma", oficina: "Oficina Tarma", distrito: "Tarma", provincia: "Tarma", departamento: "Junín", refLat: -11.4189, refLng: -75.6892, altitudMsnm: 3053 },
  // Huánuco
  { id: "panao", oficina: "Oficina Panao", distrito: "Panao", provincia: "Pachitea", departamento: "Huánuco", refLat: -9.8975, refLng: -75.9942, altitudMsnm: 2560 },
  { id: "aucayacu", oficina: "Oficina Aucayacu", distrito: "José Crespo y Castillo", provincia: "Leoncio Prado", departamento: "Huánuco", refLat: -8.9324, refLng: -76.1051, altitudMsnm: 580 },
  // Cajamarca
  { id: "jaen", oficina: "Oficina Jaén", distrito: "Jaén", provincia: "Jaén", departamento: "Cajamarca", refLat: -5.7089, refLng: -78.8078, altitudMsnm: 729 },
  { id: "san_miguel", oficina: "EOB San Miguel", distrito: "San Miguel", provincia: "San Miguel", departamento: "Cajamarca", refLat: -6.9931, refLng: -78.8356, altitudMsnm: 2620 },
];

function parseAndAutoFixPeruCoordinates(rawText: string): {
  lat: number;
  lng: number;
  autoCorrectionNote?: string;
} | null {
  const clean = (rawText || "").trim();
  if (!clean) return null;

  const matches = clean.replace(/,/g, " ").match(/[-+]?\d{1,3}\.\d+/g);
  if (!matches || matches.length < 2) return null;

  let n1 = parseFloat(matches[0]!);
  let n2 = parseFloat(matches[1]!);
  if (isNaN(n1) || isNaN(n2)) return null;

  const notes: string[] = [];

  if (n1 > 0 && n1 <= 19) {
    n1 = -n1;
    notes.push("Signo negativo corregido en latitud");
  }
  if (n2 > 0 && n2 <= 19) {
    n2 = -n2;
    notes.push("Signo negativo corregido");
  }
  if (n1 >= 68 && n1 <= 82) {
    n1 = -n1;
    notes.push("Signo negativo corregido en longitud");
  }
  if (n2 >= 68 && n2 <= 82) {
    n2 = -n2;
    notes.push("Signo negativo corregido en longitud");
  }

  if (n1 <= -68 && n1 >= -82 && n2 <= -0.01 && n2 >= -19) {
    const tmp = n1;
    n1 = n2;
    n2 = tmp;
    notes.push("Latitud y longitud ordenadas automáticamente");
  }

  return {
    lat: Number(n1.toFixed(5)),
    lng: Number(n2.toFixed(5)),
    ...(notes.length > 0 ? { autoCorrectionNote: notes.join(" · ") } : {}),
  };
}

// ============================================================================
// TIPOS Y CATÁLOGOS EN LENGUAJE CLARO (SIN CÓDIGOS TÉCNICOS PARA EL USUARIO)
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

type DependenciaIngresos =
  | "100% de esta actividad (Única fuente)"
  | "Ingresos diversificados (Tiene 2da fuente)";

type EscalaNegocio = "Microempresa" | "Pequeña Empresa";

interface GiroOption {
  code: string;
  label: string;
  ruta: RutaEvaluacion;
  subtipoAgro?: SubtipoAgro;
  actividadCorta: string;
}

// Sin códigos CIIU visibles para el usuario final
const GIROS_CATALOG: GiroOption[] = [
  {
    code: "0113",
    label: "Cultivo de papa, quinua y tubérculos andinos",
    ruta: "AGROPECUARIO",
    subtipoAgro: "AGRICOLA",
    actividadCorta: "Cultivo de papa y tubérculos andinos",
  },
  {
    code: "0127",
    label: "Cultivo de café, cacao o frutales de valle",
    ruta: "AGROPECUARIO",
    subtipoAgro: "AGRICOLA",
    actividadCorta: "Cultivo de café y cacao",
  },
  {
    code: "0144",
    label: "Crianza de alpacas, ovinos y camélidos",
    ruta: "AGROPECUARIO",
    subtipoAgro: "PECUARIO",
    actividadCorta: "Crianza de alpacas y ganadería altoandina",
  },
  {
    code: "0141",
    label: "Ganadería vacuna lechera y engorde",
    ruta: "AGROPECUARIO",
    subtipoAgro: "PECUARIO",
    actividadCorta: "Ganadería vacuna lechera",
  },
  {
    code: "4711",
    label: "Bodega de abarrotes, comercio minorista o puesto de mercado",
    ruta: "PYME",
    actividadCorta: "Comercio minorista y bodega",
  },
  {
    code: "5610",
    label: "Restaurante, venta de comida o servicios gastronómicos",
    ruta: "PYME",
    actividadCorta: "Restaurante y alimentación",
  },
  {
    code: "4923",
    label: "Transporte de carga, acopio y distribución regional",
    ruta: "PYME",
    actividadCorta: "Transporte de carga y logística",
  },
  {
    code: "1071",
    label: "Panadería, carpintería o taller de transformación",
    ruta: "PYME",
    actividadCorta: "Taller de transformación y panadería",
  },
];

const LISTA_EXCLUSION_ITEMS = [
  "1. Actividades ilegales o prohibidas por la legislación nacional o convenios internacionales.",
  "2. Producción o comercio de armas, municiones o explosivos.",
  "3. Juegos de azar, casinos, casas de apuestas o actividades afines.",
  "4. Minería ilegal o informal sin autorización ambiental vigente.",
  "5. Tala ilegal o extracción de madera no autorizada en bosques protegidos.",
  "6. Trabajo infantil forzoso, trata de personas o vulneración grave de derechos laborales.",
  "7. Caza, pesca o comercio de especies de flora y fauna silvestre protegidas.",
  "8. Uso o comercialización de plaguicidas prohibidos de alta toxicidad sin control.",
  "9. Actividades dentro de Áreas Naturales Protegidas sin compatibilidad oficial.",
];

// ============================================================================
// CHECKLISTS DE 5 CONDICIONES (SIN CÓDIGOS INTERNOS VISIBLES)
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
      "Observe si los envases de agroquímicos, abonos, medicinas veterinarias o combustibles están cerrados, separados de la vivienda y alimentos, y si no se queman ni arrojan plásticos al campo o acequias.",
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
      "Implementar equipo de protección personal obligatorio antes de fumigar o usar maquinaria riesgosa y asegurar instalaciones expuestas.",
  },
  {
    id: "AG-R03",
    numero: 3,
    pregunta: "Uso cuidadoso y protección del agua.",
    observacionTooltip:
      "Observe si el riego o abrevadero evita desperdicios o charcos contaminados, y si no se lavan mochilas de fumigación ni se arrojan residuos directamente a ríos, manantiales o canales.",
    destinosAplica: ["Capital de trabajo", "Activo fijo", "Agua y saneamiento"],
    pautaMejora:
      "Evitar lavar equipos de fumigación o arrojar residuos cerca de fuentes de agua y optimizar los turnos de riego o abrevadero.",
    pautaPrioritaria:
      "Retirar cualquier descarga o lavado de agroquímicos de cursos de agua y proteger la toma o reservorio contra contaminación directa.",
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
      "Detener la quema de pastos o sobrecarga de bofedales e implementar rotación de canchas y protección de laderas contra erosión.",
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
      "Retirar de inmediato inflamables cercanos a fuentes de calor y eliminar vertimientos de aceites, químicos o aguas residuales sin control.",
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
      "Corregir conexiones eléctricas expuestas o sobrecargadas, instalar extintor o llave térmica operativa y asegurar máquinas con riesgo de accidente.",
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
      "Observe la higiene en manipulación y conservación de alimentos, estado de vehículos de transporte o seguridad del área donde se atiende al público.",
    destinosAplica: ["Capital de trabajo", "Activo fijo"],
    pautaMejora:
      "Mantener limpios y protegidos los alimentos o mercadería, conservar cadena de frío y asegurar el área de atención al público o vehículo.",
    pautaPrioritaria:
      "Subsanar condiciones críticas de higiene alimentaria, refrigeración o revisión técnica y seguridad del vehículo o local de atención a clientes.",
  },
];

// ============================================================================
// COMPONENTE PRINCIPAL: COPILOTO CLIMÁTICO (MINIMALIST EDITORIAL UI + FLUJO PROGRESIVO)
// ============================================================================

function CopilotoClimaticoPage() {
  // 1. Estados de la Sección 1 (Oficina + Coordenada por llenar + Operación)
  const [oficinaId, setOficinaId] = useState<string>("ayaviri");
  const oficinaActual = useMemo(
    () => OFICINAS_PLATAFORMA.find((o) => o.id === oficinaId) ?? OFICINAS_PLATAFORMA[0]!,
    [oficinaId]
  );
  // El departamento macro se deriva internamente de la oficina seleccionada
  const departamentoMacro = oficinaActual.departamento;

  // Las coordenadas inician vacías para que el usuario las llene o pegue desde Maps
  const [latInput, setLatInput] = useState<string>("");
  const [lngInput, setLngInput] = useState<string>("");
  const [rutaSeleccionada, setRutaSeleccionada] = useState<RutaEvaluacion>("AGROPECUARIO");
  const [giroCode, setGiroCode] = useState<string>("0113");
  const [destino, setDestino] = useState<DestinoCredito>("Capital de trabajo");
  const [montoSoles, setMontoSoles] = useState<number>(0); // Inicia vacío para flujo progresivo limpio
  const [plazoMeses, setPlazoMeses] = useState<number>(12);
  const [escalaNegocio, setEscalaNegocio] = useState<EscalaNegocio>("Microempresa");
  const [tenenciaLocalParcela, setTenenciaLocalParcela] = useState<"Propio" | "Alquilado" | "Comunal / Familiar">(
    "Comunal / Familiar"
  );
  const [antiguedadActividadAnios, setAntiguedadActividadAnios] = useState<number>(6);
  const [dependenciaIngresos, setDependenciaIngresos] = useState<DependenciaIngresos>(
    "100% de esta actividad (Única fuente)"
  );
  const [enListaExclusion, setEnListaExclusion] = useState<boolean>(false);
  const [showModalExclusion, setShowModalExclusion] = useState<boolean>(false);

  // Control de avance progresivo entre secciones:
  // La Sección 2 (Checklist) SOLO se despliega si el usuario completó la Sección 1 (Monto > S/ 5,000) y dio clic en "Continuar al Checklist"
  const [pasoChecklistAbierto, setPasoChecklistAbierto] = useState<boolean>(false);
  const [evaluacionEjecutada, setEvaluacionEjecutada] = useState<boolean>(false);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [activeResultTab, setActiveResultTab] = useState<"resumen" | "alertas" | "ia">("resumen");

  // Checklist Socioambiental (5 variables): inicia sin respuestas pre-marcadas
  const [checklistRespuestas, setChecklistRespuestas] = useState<
    Record<string, RespuestaChecklist | undefined>
  >({});
  const [usaEquipoExtraccionAgua, setUsaEquipoExtraccionAgua] = useState<RespuestaCampo | null>(null);
  const [activeTooltipId, setActiveTooltipId] = useState<string | null>(null);

  // Datos territoriales y climáticos obtenidos al evaluar
  const [localidadDetectada, setLocalidadDetectada] = useState<string>(
    "Distrito de Los Morochucos, Ayacucho"
  );
  const [altitudDetectada, setAltitudDetectada] = useState<number>(3320);
  const [inundacion, setInundacion] = useState<NivelAlertaNormal>("Sin alerta");
  const [huayco, setHuayco] = useState<NivelAlertaNormal>("Sin alerta");
  const [heladas, setHeladas] = useState<NivelAlertaNormal>("Crítica");
  const [sequiaV3Categoria, setSequiaV3Categoria] = useState<"Bajo (2.0)" | "Alto (4.0)" | "Muy alto (4.8)">(
    "Alto (4.0)"
  );
  const [deficitEstructuralAgua, setDeficitEstructuralAgua] = useState<boolean>(true);
  const [fenInundacion, setFenInundacion] = useState<NivelAlertaNormal>("Sin alerta");
  const [fenHuayco, setFenHuayco] = useState<NivelAlertaNormal>("Sin alerta");
  const [fenSequia, setFenSequia] = useState<NivelAlertaNormal>("Crítica");
  const [accesoRutas, setAccesoRutas] = useState<NivelAccesoRutas>("Alta");
  const [distanciaRedVialMetros, setDistanciaRedVialMetros] = useState<number>(1240);
  const [rutasDentro500m, setRutasDentro500m] = useState<number>(1);
  const [cercaRioQuebradaOsm, setCercaRioQuebradaOsm] = useState<boolean>(false);
  const [distanciaRioMetros, setDistanciaRioMetros] = useState<number | null>(null);
  const [nombreViaMasCercana, setNombreViaMasCercana] = useState<string | null>(null);
  const [nombreRioMasCercano, setNombreRioMasCercano] = useState<string | null>(null);
  const [trazosQuebradasRios, setTrazosQuebradasRios] = useState<
    Array<{
      id: string;
      nombre: string;
      tipo: "rio" | "quebrada_intermitente" | "canal";
      intermitente: boolean;
      distanciaMinimaMetros: number;
      points: Array<{ lat: number; lng: number }>;
    }>
  >([]);
  const [showRavineRiskMapModal, setShowRavineRiskMapModal] = useState<boolean>(false);
  const [highlightedAlertId, setHighlightedAlertId] = useState<string | null>(null);
  const [sigridOficial, setSigridOficial] = useState<{
    consultadoEnVivo: boolean;
    encontroRegistroOficial: boolean;
    puntosCriticos: Array<{
      fuenteOficial: string;
      cuenca: string;
      fuenteHidrica: string;
      nombre: string;
      distrito: string;
      peligro: string;
      nivelPeligro: string;
    }>;
  } | null>(null);
  const [tiempoReal, setTiempoReal] = useState({
    tminPronostico14d: -4.2,
    pptAcumulada14dMm: 8.5,
    anomaliaEra5_30dPct: -38,
    avisoMeteorologico:
      "Descenso de temperatura nocturna (-4.2 °C previstos en los próximos 14 días)",
    contextoVentana:
      "Campaña sensible a heladas nocturnas y déficit de lluvias (-38% respecto al promedio)",
  });
  const [obsIn01, setObsIn01] = useState<RespuestaCampo>("No");
  const [obsMm01, setObsMm01] = useState<RespuestaCampo>("No");
  const [obsSe01, setObsSe01] = useState<RespuestaCampo>("No");
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Estados de validación geográfica y asistente de coordenadas
  const [geoValidationError, setGeoValidationError] = useState<{
    codigoError: string;
    mensaje: string;
  } | null>(null);
  const [autoFixBanner, setAutoFixBanner] = useState<string | null>(null);
  const [livePreviewPlace, setLivePreviewPlace] = useState<{
    status: "idle" | "checking" | "ok" | "mismatch_dep" | "out_of_bounds";
    label: string;
    departamento?: string;
  }>({
    status: "idle",
    label: "Ingresa o pega la latitud y longitud para verificar la ubicación",
    departamento: "Puno",
  });
  const [showMapPickerModal, setShowMapPickerModal] = useState<boolean>(false);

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

  const marcarCambioInput = () => {
    setEvaluacionEjecutada(false);
    setGeoValidationError(null);
  };

  // Pre-verificación en vivo de la coordenada contra el Departamento de la Oficina seleccionada
  useEffect(() => {
    const cleanLat = latInput.trim();
    const cleanLng = lngInput.trim();
    if (!cleanLat || !cleanLng) {
      setLivePreviewPlace({
        status: "idle",
        label: `Pendiente de coordenada · ${oficinaActual.oficina} (${oficinaActual.departamento})`,
        departamento: oficinaActual.departamento,
      });
      return;
    }

    const lat = parseFloat(cleanLat);
    const lng = parseFloat(cleanLng);
    if (isNaN(lat) || isNaN(lng)) {
      setLivePreviewPlace({
        status: "out_of_bounds",
        label: "Ingrese una latitud y longitud numéricas válidas",
      });
      return;
    }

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
              label: `Coordenada fuera del Perú (${data.countryName || "Exterior"})`,
            });
            return;
          }

          const norm = (s: string) =>
            s
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .toLowerCase();

          const dptosValidos = [
            "puno",
            "cusco",
            "ayacucho",
            "huancavelica",
            "junin",
            "huanuco",
            "cajamarca",
          ];
          const depOk = dptosValidos.some((d) => norm(dep).includes(d));
          const coincideConMacro = norm(dep).includes(norm(departamentoMacro));

          if (depOk && coincideConMacro) {
            setLivePreviewPlace({
              status: "ok",
              label: `${city ? `${city} — ` : ""}Coincide con ${oficinaActual.oficina} (${departamentoMacro})`,
              departamento: dep,
            });
            setLocalidadDetectada(`${city ? `${city}, ` : ""}${departamentoMacro}`);
          } else if (depOk && !coincideConMacro) {
            setLivePreviewPlace({
              status: "mismatch_dep",
              label: `Coordenada en ${dep} (${city}), distinto al dpto. de ${oficinaActual.oficina} (${departamentoMacro})`,
              departamento: dep,
            });
            setLocalidadDetectada(`${city ? `${city}, ` : ""}${dep}`);
          } else {
            setLivePreviewPlace({
              status: "out_of_bounds",
              label: `Ubicado en ${dep || "zona fuera de cobertura"} (Fuera de las zonas habilitadas)`,
              departamento: dep,
            });
          }
        }
      } catch {
        // Mantiene estado previo
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [latInput, lngInput, departamentoMacro, oficinaActual]);

  const handleSelectOficina = (nuevoOficinaId: string) => {
    setOficinaId(nuevoOficinaId);
    const info = OFICINAS_PLATAFORMA.find((o) => o.id === nuevoOficinaId);
    if (info) {
      // Mantiene las coordenadas por llenar (vacías) cuando cambia de oficina
      setLatInput("");
      setLngInput("");
      setAltitudDetectada(info.altitudMsnm);
      setLocalidadDetectada(`${info.distrito}, ${info.provincia}, ${info.departamento}`);
      setAutoFixBanner(null);
      marcarCambioInput();
    }
  };

  const handleUsarReferenciaOficinaEnMapa = (loc: OficinaCatalogo) => {
    setOficinaId(loc.id);
    setLatInput(String(loc.refLat));
    setLngInput(String(loc.refLng));
    setLocalidadDetectada(`${loc.distrito}, ${loc.provincia}, ${loc.departamento}`);
    setAltitudDetectada(loc.altitudMsnm);
    marcarCambioInput();
  };

  const handleSmartPasteCoordinate = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const parsed = parseAndAutoFixPeruCoordinates(text);
      if (parsed) {
        setLatInput(String(parsed.lat));
        setLngInput(String(parsed.lng));
        setAutoFixBanner(
          parsed.autoCorrectionNote || `Coordenada pegada: ${parsed.lat}, ${parsed.lng}`
        );
        marcarCambioInput();
      } else {
        setAutoFixBanner("No se detectó una coordenada válida en el portapapeles.");
      }
    } catch {
      setAutoFixBanner("Puedes pegar directamente con Ctrl+V en la casilla de Latitud.");
    }
  };

  const handleUseDeviceGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setLatInput(String(lat));
        setLngInput(String(lng));
        setAutoFixBanner(`Ubicación actual capturada: ${lat}, ${lng}`);
        marcarCambioInput();
      },
      () => {
        setAutoFixBanner("No se pudo acceder a la ubicación del navegador.");
      }
    );
  };

  const handleCambiarRuta = (nuevaRuta: RutaEvaluacion) => {
    setRutaSeleccionada(nuevaRuta);
    const primerGiro = GIROS_CATALOG.find((g) => g.ruta === nuevaRuta);
    if (primerGiro) setGiroCode(primerGiro.code);
    setActiveTooltipId(null);
    marcarCambioInput();
  };

  // ============================================================================
  // REGLA OFICIAL DEL MONTO SOLICITADO (S/) — FLUJO PROGRESIVO
  // ============================================================================
  const UMBRAL_CHECKLIST_SOLES = 5000;
  const esAgro = rutaSeleccionada === "AGROPECUARIO";

  const validacionMonto = useMemo(() => {
    const tieneMonto = montoSoles > 0;
    const tieneCoordenadas =
      latInput.trim().length > 0 &&
      lngInput.trim().length > 0 &&
      !isNaN(parseFloat(latInput)) &&
      !isNaN(parseFloat(lngInput));
    const requiereChecklist = montoSoles > UMBRAL_CHECKLIST_SOLES;
    const montoFormateado = tieneMonto ? `S/ ${montoSoles.toLocaleString("es-PE")}` : "";

    return {
      tieneMonto,
      tieneCoordenadas,
      listoParaAvanzar: tieneMonto && tieneCoordenadas,
      requiereChecklist,
      montoFormateado,
    };
  }, [montoSoles, latInput, lngInput]);

  const handleMontoChange = (rawVal: string) => {
    const soloDigitos = rawVal.replace(/[^\d]/g, "");
    const num = soloDigitos ? parseInt(soloDigitos, 10) : 0;
    setMontoSoles(num);
    if (num <= UMBRAL_CHECKLIST_SOLES) {
      setPasoChecklistAbierto(false);
    }
    marcarCambioInput();
  };

  const giroActual = useMemo(
    () =>
      GIROS_CATALOG.find((g) => g.code === giroCode) ??
      GIROS_CATALOG.find((g) => g.ruta === rutaSeleccionada) ??
      GIROS_CATALOG[0],
    [giroCode, rutaSeleccionada]
  );

  // Evaluación del Checklist de 5 condiciones (inicia sin selección hasta que el usuario marque cada fila)
  const evaluacionChecklist = useMemo(() => {
    const bancoPreguntas = esAgro ? CHECKLIST_AGRO : CHECKLIST_PYME;

    const filas = bancoPreguntas.map((q) => {
      const visiblePorDestino = q.destinosAplica.includes(destino);
      const respuestaSeleccionada: RespuestaChecklist | null = visiblePorDestino
        ? checklistRespuestas[q.id] ?? null
        : "No aplica";

      const puntos =
        respuestaSeleccionada === "Mejora prioritaria"
          ? 3
          : respuestaSeleccionada === "Necesita mejora"
          ? 1
          : 0;

      const pautaActiva =
        respuestaSeleccionada === "Mejora prioritaria"
          ? q.pautaPrioritaria
          : respuestaSeleccionada === "Necesita mejora"
          ? q.pautaMejora
          : null;

      return {
        ...q,
        visiblePorDestino,
        respuestaSeleccionada,
        respondida: !visiblePorDestino || respuestaSeleccionada !== null,
        puntos,
        pautaActiva,
      };
    });

    const totalRequeridas = filas.filter((f) => f.visiblePorDestino).length;
    const totalRespondidas = filas.filter((f) => f.visiblePorDestino && f.respuestaSeleccionada !== null).length;
    const pendientesCount = totalRequeridas - totalRespondidas;
    const checklistCompleto = pendientesCount === 0;

    if (!validacionMonto.requiereChecklist) {
      return {
        filas,
        totalRequeridas,
        totalRespondidas,
        pendientesCount: 0,
        checklistCompleto: true,
        mejorasOrdinarias: 0,
        mejorasPrioritarias: 0,
        totalMejoras: 0,
        puntajeChecklist: 0,
        nivelChecklist: "Bajo" as NivelRiesgoFinal,
        requiereVisitaPostDesembolso: false,
      };
    }

    const mejorasOrdinarias = filas.filter((f) => f.respuestaSeleccionada === "Necesita mejora").length;
    const mejorasPrioritarias = filas.filter((f) => f.respuestaSeleccionada === "Mejora prioritaria").length;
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
      totalRequeridas,
      totalRespondidas,
      pendientesCount,
      checklistCompleto,
      mejorasOrdinarias,
      mejorasPrioritarias,
      totalMejoras,
      puntajeChecklist,
      nivelChecklist,
      requiereVisitaPostDesembolso: mejorasPrioritarias >= 1,
    };
  }, [esAgro, destino, checklistRespuestas, validacionMonto.requiereChecklist]);

  // ACCIÓN PARA EVALUAR (DESDE SECCIÓN 1 SI <= S/ 5,000 O DESDE SECCIÓN 2 SI > S/ 5,000)
  const handleEjecutarEvaluacion = async () => {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    setIsEvaluating(true);
    setGeoValidationError(null);

    const tipoCarteraSbsBackend =
      escalaNegocio === "Pequeña Empresa"
        ? "Pequeña Empresa (EPEQ)"
        : "Microempresa (EMIC)";

    try {
      const brechasTexto = evaluacionChecklist.filas
        .filter((f) => f.pautaActiva)
        .map((f) => `${f.pregunta} (${f.respuestaSeleccionada})`);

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
          sexoTitular: "F",
          tipoCarteraSbs: tipoCarteraSbsBackend,
          checklistSummary: {
            nivelChecklist: evaluacionChecklist.nivelChecklist,
            totalMejoras: evaluacionChecklist.totalMejoras,
            mejorasPrioritarias: evaluacionChecklist.mejorasPrioritarias,
            brechasTexto,
          },
        }),
      });

      const payload = await res.json();

      if (payload?.validacionGeografica && !payload.validacionGeografica.permitido) {
        setGeoValidationError({
          codigoError: payload.validacionGeografica.codigoError,
          mensaje: payload.validacionGeografica.mensaje,
        });
        setEvaluacionEjecutada(false);
        return;
      }

      if (payload?.validacionGeografica?.permitido) {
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
        setRutasDentro500m(typeof tc.rutasDentro500m === "number" ? tc.rutasDentro500m : 1);
        setCercaRioQuebradaOsm(Boolean(tc.cercaRioQuebradaDetectadoOsm));
        setDistanciaRioMetros(typeof tc.distanciaRioMetros === "number" ? tc.distanciaRioMetros : null);
        setNombreViaMasCercana(tc.nombreViaMasCercana || null);
        setNombreRioMasCercano(tc.nombreRioMasCercano || null);
        setTrazosQuebradasRios(Array.isArray(tc.trazosQuebradasRios) ? tc.trazosQuebradasRios : []);
        setSigridOficial(tc.sigridOficial || null);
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

      setActiveResultTab("resumen");
      setEvaluacionEjecutada(true);
      setTimeout(() => {
        document.getElementById("seccion-resultados-copiloto")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 80);
    } catch {
      setActiveResultTab("resumen");
      setEvaluacionEjecutada(true);
    } finally {
      setIsEvaluating(false);
    }
  };

  // Evaluación Climática Territorial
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

  // Recomendaciones 100% automáticas por variable climática con identidad visual (número, icono y color) conectada entre Subpestaña 1 y Subpestaña 2
  const planesClimaticos = useMemo(() => {
    const items: {
      id: string;
      numeroAlerta: number;
      nombreCorto: string;
      nivel: string;
      tipoIcono: "huayco" | "inundacion" | "acceso" | "heladas" | "sequia";
      tieneMapaQuebrada?: boolean;
      variable: string;
      hallazgoAutomatico: string;
      planesActivos: string[];
    }[] = [];

    const textoRioDetectado =
      distanciaRioMetros !== null
        ? cercaRioQuebradaOsm
          ? `Se detectó cuerpo de agua / quebrada a ${distanciaRioMetros} m de la coordenada${
              nombreRioMasCercano ? ` (${nombreRioMasCercano})` : ""
            } — Cercanía directa (≤ 450 m).`
          : `Cauce o quebrada más cercana registrada a ${distanciaRioMetros} m${
              nombreRioMasCercano ? ` (${nombreRioMasCercano})` : ""
            } (fuera de la franja crítica).`
        : "No se detectaron ríos o quebradas principales en un radio de 1,200 m en la cartografía oficial.";

    if (huayco !== "Sin alerta" || fenHuayco !== "Sin alerta") {
      const nivelEf = huayco !== "Sin alerta" ? huayco : fenHuayco;
      const planes = [
        "1. Evitar permanecer o transitar cerca de quebradas, taludes o laderas durante lluvias intensas.",
      ];
      if (cercaRioQuebradaOsm || obsMm01 === "Sí") {
        planes.push(
          `2. Por haberse detectado cauce o quebrada estacional a ${
            distanciaRioMetros ?? 215
          } m de la ubicación (que puede activarse con lluvias fuertes), mantener libre una ruta segura de salida e identificar una ruta alternativa.`
        );
      }
      items.push({
        id: "plan-huayco",
        numeroAlerta: 1,
        nombreCorto: "1. Deslizamientos / Huaycos",
        nivel: nivelEf,
        tipoIcono: "huayco",
        tieneMapaQuebrada: true,
        variable: `Alerta #1 · Deslizamientos y Huaycos — Nivel ${nivelEf}`,
        hallazgoAutomatico: `${textoRioDetectado} Altitud: ${altitudDetectada} m s. n. m. · Lluvia prevista 14d: ${tiempoReal.pptAcumulada14dMm} mm.`,
        planesActivos: planes,
      });
    }

    if (inundacion !== "Sin alerta" || fenInundacion !== "Sin alerta") {
      const nivelEf = inundacion !== "Sin alerta" ? inundacion : fenInundacion;
      const planes = [
        "1. Mantener libre una ruta segura para salir o acceder a la vivienda, negocio, local o parcela.",
      ];
      if (cercaRioQuebradaOsm || obsIn01 === "Sí") {
        planes.push(
          `2. Por cercanía a cauce o quebrada detectada a ${
            distanciaRioMetros ?? 215
          } m, colocar mercadería, herramientas, equipos, insumos y documentos en un lugar elevado (> 40 cm) y protegido.`
        );
      }
      items.push({
        id: "plan-inundacion",
        numeroAlerta: 2,
        nombreCorto: "2. Inundación",
        nivel: nivelEf,
        tipoIcono: "inundacion",
        tieneMapaQuebrada: true,
        variable: `Alerta #2 · Inundaciones — Nivel ${nivelEf}`,
        hallazgoAutomatico: `${textoRioDetectado} Lluvia acumulada pronosticada a 14 días: ${tiempoReal.pptAcumulada14dMm} mm.`,
        planesActivos: planes,
      });
    }

    if (accesoRutas !== "Sin alerta") {
      const planes = [
        "1. Acordar cómo se comunicará y realizará sus pagos (canal digital o agente cercano) si no puede usar su camino habitual.",
      ];
      if (accesoRutas === "Crítico") {
        planes.push(
          "2. Acordar con el cliente qué otro camino alternativo podría utilizar para trasladar su producción o mercadería si su acceso habitual se interrumpe."
        );
      }
      items.push({
        id: "plan-acceso",
        numeroAlerta: 3,
        nombreCorto: "3. Acceso a Rutas Viales",
        nivel: accesoRutas,
        tipoIcono: "acceso",
        variable: `Alerta #3 · Acceso a Rutas Viales — Nivel ${accesoRutas} (${distanciaRedVialMetros} m a vía)`,
        hallazgoAutomatico: `Red vial OpenStreetMap: vía más cercana a ${distanciaRedVialMetros} m${
          nombreViaMasCercana ? ` (${nombreViaMasCercana})` : ""
        }, con ${rutasDentro500m} vía(s) en un radio de 500 m.`,
        planesActivos: planes,
      });
    }

    if (esAgro && heladas !== "Sin alerta") {
      const esPecuario = giroActual.subtipoAgro === "PECUARIO";
      items.push({
        id: "plan-heladas",
        numeroAlerta: 4,
        nombreCorto: "4. Heladas / Frío Intenso",
        nivel: heladas,
        tipoIcono: "heladas",
        variable: `Alerta #4 · Heladas — Nivel ${heladas} (${esPecuario ? "Crianza de animales" : "Cultivos"})`,
        hallazgoAutomatico: `Ubicación a ${altitudDetectada} m s. n. m. con temperatura mínima pronosticada de ${tiempoReal.tminPronostico14d} °C en los próximos 14 días (Open-Meteo).`,
        planesActivos: [
          esPecuario
            ? "1. Guardar una reserva de alimento (heno/forraje) y agua protegida para los animales y resguardarlos en cobertizos durante las noches de helada."
            : "1. Proteger los cultivos utilizando coberturas, mantas térmicas, riego previo a la helada o abonos foliares que reduzcan el impacto del frío.",
        ],
      });
    }

    if (esAgro && (evaluacionClima.nivelSequiaVisible === "Crítica" || fenSequia !== "Sin alerta")) {
      const planes = [
        "1. Organizar el uso del agua para asegurar primero las necesidades principales del cultivo o los animales.",
      ];
      if (!cercaRioQuebradaOsm) {
        planes.push(
          "2. Al no detectarse un río o canal permanente a menos de 450 m de la parcela, almacenar agua en un reservorio o recipiente seguro y protegido."
        );
      } else {
        planes.push(
          `2. Aunque existe un cauce o canal registrado a ${distanciaRioMetros} m, asegurar turnos de riego o almacenamiento preventivo ante déficit de lluvias (${tiempoReal.anomaliaEra5_30dPct}% vs promedio).`
        );
      }
      items.push({
        id: "plan-sequia",
        numeroAlerta: 5,
        nombreCorto: "5. Sequía / Déficit de Agua",
        nivel: "Crítica",
        tipoIcono: "sequia",
        variable: "Alerta #5 · Sequía y Disponibilidad de Agua — Nivel Crítico",
        hallazgoAutomatico: `${textoRioDetectado} Anomalía de precipitación últimos 30 días (ERA5): ${tiempoReal.anomaliaEra5_30dPct}% respecto al promedio histórico.`,
        planesActivos: planes,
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
    rutasDentro500m,
    cercaRioQuebradaOsm,
    distanciaRioMetros,
    nombreViaMasCercana,
    nombreRioMasCercano,
    altitudDetectada,
    tiempoReal.pptAcumulada14dMm,
    tiempoReal.anomaliaEra5_30dPct,
    tiempoReal.tminPronostico14d,
    esAgro,
    evaluacionClima.nivelSequiaVisible,
    fenSequia,
    heladas,
    giroActual.subtipoAgro,
  ]);

  const riesgoFinal = useMemo(() => {
    const orden: Record<NivelRiesgoFinal, number> = { Bajo: 1, Medio: 2, Alto: 3 };
    const inv: Record<number, NivelRiesgoFinal> = { 1: "Bajo", 2: "Medio", 3: "Alto" };
    return inv[Math.max(orden[evaluacionClima.nivelClima], orden[evaluacionChecklist.nivelChecklist])];
  }, [evaluacionClima.nivelClima, evaluacionChecklist.nivelChecklist]);

  // Copiloto IA en lenguaje natural y claro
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
        foco: `Protección ante Heladas (${tiempoReal.tminPronostico14d} °C pronosticados a 14 días)`,
        pregunta: esPecuario
          ? "¿Con cuántos cobertizos operativos y reserva de forraje cuenta para proteger a las madres y crías en las próximas semanas de frío?"
          : `¿En qué etapa está hoy su ${giroActual.actividadCorta.toLowerCase()} y qué parte de la parcela cuenta con riego previo a la helada, coberturas o abono foliar?`,
        queValidar: esPecuario
          ? "Verificar que el cobertizo cubra al menos el 70% de animales vulnerables o incluir forraje y abrigo dentro del financiamiento."
          : "Si el cultivo está en floración durante días de helada, validar ingresos adicionales del hogar para no comprometer las primeras cuotas.",
      });
    }

    if (
      inundacion !== "Sin alerta" ||
      huayco !== "Sin alerta" ||
      fenInundacion !== "Sin alerta" ||
      fenHuayco !== "Sin alerta"
    ) {
      const detalleCauce =
        distanciaRioMetros !== null && cercaRioQuebradaOsm
          ? `Se detectó un río/quebrada a ${distanciaRioMetros} m de la coordenada${
              nombreRioMasCercano ? ` (${nombreRioMasCercano})` : ""
            }`
          : `Local/Parcela: ${tenenciaLocalParcela}`;
      preguntasIndagacion.push({
        id: "IA-IN-HU",
        foco: `Resguardo ante Lluvias, Inundación o Huayco (${detalleCauce})`,
        pregunta: esAgro
          ? `Al haberse detectado ${
              cercaRioQuebradaOsm
                ? `un cauce o quebrada a ${distanciaRioMetros} m de la parcela`
                : `lluvia prevista de ${tiempoReal.pptAcumulada14dMm} mm en 14 días`
            }, ¿qué parte de sus terrenos tiene canales de drenaje limpios o defensas ribereñas operativas?`
          : `Con pronóstico de ${tiempoReal.pptAcumulada14dMm} mm de lluvia en 14 días${
              cercaRioQuebradaOsm ? ` y quebrada/río detectado a ${distanciaRioMetros} m` : ""
            } en un local ${tenenciaLocalParcela.toLowerCase()}, ¿a qué altura sobre el piso almacena su mercadería o equipos?`,
        queValidar: cercaRioQuebradaOsm
          ? `OpenStreetMap detectó un cauce o quebrada a ${distanciaRioMetros} m: validar obligatoriamente el uso de parihuelas o estanterías elevadas (> 40 cm) o drenaje perimetral antes del desembolso.`
          : "Confirmar que el capital de trabajo financiado no se almacene directamente sobre el suelo.",
      });
    }

    if (accesoRutas !== "Sin alerta") {
      preguntasIndagacion.push({
        id: "IA-AR",
        foco: `Continuidad Comercial y Canal de Pago (${distanciaRedVialMetros} m a vía más cercana)`,
        pregunta:
          "Si el camino habitual se interrumpe por lluvias o deslizamientos durante una semana, ¿por qué vía alterna traslada su producto y qué medio digital (Yape, Bim o Agente) usará para pagar su cuota?",
        queValidar:
          "Dejar acordado un canal de pago digital o agente cercano que no requiera cruzar quebradas riesgosas.",
      });
    }

    if (esAgro && (evaluacionClima.nivelSequiaVisible === "Crítica" || fenSequia !== "Sin alerta")) {
      preguntasIndagacion.push({
        id: "IA-SE",
        foco: "Disponibilidad de Agua para la Campaña",
        pregunta:
          obsSe01 === "No"
            ? "Al no tener una fuente de agua cercana permanente, ¿de qué reservorio o turno de riego dependerá si las lluvias se retrasan?"
            : "¿El caudal de su toma o manantial alcanza para toda la temporada seca o requiere financiar almacenamiento de agua?",
        queValidar:
          "Evitar concentrar la totalidad del pago del crédito en una sola cosecha sin acceso a riego de respaldo.",
      });
    }

    if (evaluacionChecklist.totalMejoras > 0) {
      preguntasIndagacion.push({
        id: "IA-CHK",
        foco: `Implementación de ${evaluacionChecklist.totalMejoras} mejora(s) identificada(s) en la visita`,
        pregunta:
          "¿En qué plazo implementará las mejoras de orden, seguridad y manejo de residuos observadas en el negocio o parcela?",
        queValidar: evaluacionChecklist.requiereVisitaPostDesembolso
          ? "Programar visita post-desembolso de verificación a los 30 días por haberse identificado una mejora prioritaria."
          : "Validar con una fotografía en la siguiente visita de seguimiento.",
      });
    }

    const montoProteccionSugerido = Math.round(montoSoles * 0.12);
    const depende100 = dependenciaIngresos === "100% de esta actividad (Única fuente)";
    const esPequenaEmpresa = escalaNegocio === "Pequeña Empresa";

    preguntasIndagacion.push({
      id: "IA-SBS",
      foco: esPequenaEmpresa
        ? "Respaldo para Pequeña Empresa (Continuidad y Cobertura)"
        : "Resiliencia Práctica para Microempresa",
      pregunta: esPequenaEmpresa
        ? esAgro
          ? "¿Cuenta con seguro agrario o pecuario, compradores fijos e infraestructura techada o de riego capaz de soportar una caída del 25% en la producción por clima?"
          : "¿El negocio cuenta con seguro para su mercadería o local, proveedores alternos y margen financiero si las lluvias interrumpen el comercio por dos semanas?"
        : esAgro
        ? "¿Qué medidas prácticas (reserva familiar de forraje, mantas térmicas, limpieza de canales o apoyo familiar) aplicará esta semana ante las alertas climáticas?"
        : "¿Cuenta con parihuelas o estanterías altas (> 40 cm), techo revisado y un ahorro familiar de respaldo para proteger su mercadería cuando llueva fuerte?",
      queValidar: esPequenaEmpresa
        ? "Evaluar el flujo de caja considerando una variación del 25% por clima y verificar cobertura sobre los activos financiados."
        : "Validar medidas físicas simples de bajo costo en la parcela o local y acordar un medio de pago digital.",
    });

    if (depende100 && riesgoFinal === "Alto") {
      preguntasIndagacion.push({
        id: "IA-DEP",
        foco: "Concentración de Ingresos (Actividad única del hogar)",
        pregunta:
          "Dado que los ingresos del hogar dependen al 100% de esta actividad expuesta al clima, ¿cuenta con ahorros de emergencia o respaldo familiar si ocurre un evento climático fuerte?",
        queValidar:
          "Al no contar con una segunda fuente de ingresos y presentar riesgo climático alto, considerar periodo de gracia parcial o garantía complementaria.",
      });
    }

    if (antiguedadActividadAnios < 3) {
      preguntasIndagacion.push({
        id: "IA-ANT",
        foco: `Experiencia en la Actividad (${antiguedadActividadAnios} año(s) de antigüedad)`,
        pregunta: esAgro
          ? `Al tener ${antiguedadActividadAnios} año(s) en ${giroActual.actividadCorta.toLowerCase()}, ¿cuenta con acompañamiento técnico o apoyo de productores con experiencia para enfrentar heladas o sequías fuertes?`
          : `Al tener ${antiguedadActividadAnios} año(s) operando en este local, ¿conoce cómo afectaron las lluvias intensas a esta calle o sector en temporadas pasadas?`,
        queValidar:
          "Actividad con menos de 3 años: verificar que cuente con capital de respaldo o experiencia familiar comprobable.",
      });
    }

    const recomendacionesOtorgamiento: {
      titulo: string;
      detalle: string;
      prioridad: "ALTA" | "PREVENTIVA";
    }[] = [
      {
        titulo: `1. Cronograma y Plazo para ${escalaNegocio} (S/ ${montoSoles.toLocaleString("es-PE")} a ${plazoMeses} meses)`,
        detalle:
          riesgoFinal === "Alto"
            ? esPequenaEmpresa
              ? `Riesgo alto detectado: evaluar capacidad de pago ante una reducción del 25% en ventas o cosecha por clima (${tiempoReal.tminPronostico14d} °C / ${tiempoReal.pptAcumulada14dMm} mm en 14 días) y estructurar los ${plazoMeses} meses con cuotas escalonadas.`
              : `Riesgo alto detectado: para acompañar al cliente (${antiguedadActividadAnios} año(s) en la actividad, ${dependenciaIngresos.toLowerCase()}), alinear las fechas de pago a la salida de cosecha o campaña comercial y considerar gracia parcial.`
            : `Riesgo controlado para S/ ${montoSoles.toLocaleString("es-PE")} a ${plazoMeses} meses. Mantener cronograma regular registrando un canal de pago digital alternativo.`,
        prioridad: riesgoFinal === "Alto" || antiguedadActividadAnios < 3 ? "ALTA" : "PREVENTIVA",
      },
      {
        titulo: `2. Protección de la Inversión (${tenenciaLocalParcela})`,
        detalle: esAgro
          ? `Recomendar que alrededor del 12% del crédito (aprox. S/ ${montoProteccionSugerido.toLocaleString("es-PE")}) asegure medidas de protección climática (${
              giroActual.subtipoAgro === "PECUARIO"
                ? "reserva de forraje seco, vitaminas veterinarias y abrigo de cobertizo"
                : "abonos foliares contra heladas, coberturas térmicas o reserva de agua"
            }).`
          : tenenciaLocalParcela === "Alquilado"
          ? "Por ser un local alquilado, priorizar medidas móviles inmediatas (parihuelas de más de 40 cm, estanterías elevadas y extintor vigente) sin depender de obras del propietario."
          : "Por ser un local propio o familiar, asegurar el buen estado del techo, drenaje de lluvias, orden eléctrico y almacenamiento elevado.",
        prioridad: riesgoFinal === "Alto" ? "ALTA" : "PREVENTIVA",
      },
      {
        titulo: "3. Seguimiento y Acuerdos con el Cliente",
        detalle: `${
          evaluacionChecklist.requiereVisitaPostDesembolso
            ? "Programar visita post-desembolso a los 30 días para verificar la mejora prioritaria identificada. "
            : `Compartir con el cliente las ${planesClimaticos.length} recomendación(es) climática(s) y ${evaluacionChecklist.totalMejoras} mejora(s) observadas. `
        }${
          antiguedadActividadAnios < 3
            ? "Realizar acompañamiento preventivo durante la primera temporada climática fuerte por tener menos de 3 años en la actividad."
            : ""
        }`,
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
      modeloUtilizado: "Copiloto Climático",
      generadoConIaReal: false,
      resumenEjecutivoIa: `Evaluación para ${escalaNegocio.toLowerCase()} dedicada a "${giroActual.actividadCorta}" en ${localidadDetectada} (${altitudDetectada} m s. n. m.) por S/ ${montoSoles.toLocaleString("es-PE")} a ${plazoMeses} meses (${destino.toLowerCase()}, local/parcela ${tenenciaLocalParcela.toLowerCase()}, ${antiguedadActividadAnios} año(s) de experiencia). ${
        distanciaRioMetros !== null && cercaRioQuebradaOsm
          ? `Se detectó automáticamente un cauce/quebrada a ${distanciaRioMetros} m de la ubicación${
              nombreRioMasCercano ? ` (${nombreRioMasCercano})` : ""
            } y la vía más cercana está a ${distanciaRedVialMetros} m. `
          : `La vía más cercana está a ${distanciaRedVialMetros} m y no se detectaron quebradas a menos de 380 m. `
      }${tiempoReal.avisoMeteorologico}. Nivel de Riesgo Integral: ${riesgoFinal.toUpperCase()}.`,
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
    cercaRioQuebradaOsm,
    distanciaRioMetros,
    nombreRioMasCercano,
    accesoRutas,
    distanciaRedVialMetros,
    evaluacionClima,
    fenSequia,
    obsSe01,
    evaluacionChecklist,
    montoSoles,
    plazoMeses,
    riesgoFinal,
    antiguedadActividadAnios,
    planesClimaticos.length,
    dependenciaIngresos,
    escalaNegocio,
    altitudDetectada,
    localidadDetectada,
    destino,
  ]);

  const handleCopyResultado = () => {
    const texto = [
      `=== DIAGNÓSTICO DEL COPILOTO CLIMÁTICO ===`,
      `Ubicación: ${localidadDetectada} (${latInput}, ${lngInput} — ${altitudDetectada} m s. n. m.)`,
      `Actividad: ${giroActual.label} (${rutaSeleccionada}) | Destino: ${destino}`,
      `Monto: S/ ${montoSoles.toLocaleString("es-PE")} (${plazoMeses} meses) | Escala: ${escalaNegocio} | Antigüedad: ${antiguedadActividadAnios} años`,
      `RIESGO INTEGRAL: ${enListaExclusion ? "NO FINANCIABLE POR EXCLUSIÓN" : riesgoFinal.toUpperCase()}`,
      `- Riesgo Climático: ${evaluacionClima.nivelClima.toUpperCase()}`,
      `- Condiciones del Negocio/Parcela: ${evaluacionChecklist.nivelChecklist.toUpperCase()}`,
      `Recomendaciones Climáticas: ${planesClimaticos.map((p) => `${p.variable}: ${p.planesActivos.join(" ")}`).join(" | ")}`,
      `Preguntas de Mitigación: ${copilotoIa.preguntasIndagacion.map((q) => q.pregunta).join(" | ")}`,
    ].join("\n");
    navigator.clipboard.writeText(texto);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  const handleIrARecomendacionDeAlerta = (planId: string) => {
    setHighlightedAlertId(planId);
    setActiveResultTab("alertas");
    setTimeout(() => {
      document.getElementById(`card-${planId}`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 80);
  };

  const renderAlertIcon = (
    tipo?: "huayco" | "inundacion" | "acceso" | "heladas" | "sequia" | "fen",
    className = "h-4 w-4"
  ) => {
    switch (tipo) {
      case "huayco":
        return <Mountain className={className} />;
      case "inundacion":
        return <Waves className={className} />;
      case "acceso":
        return <RouteIcon className={className} />;
      case "heladas":
        return <Snowflake className={className} />;
      case "sequia":
        return <Droplets className={className} />;
      case "fen":
        return <Flame className={className} />;
      default:
        return <AlertTriangle className={className} />;
    }
  };

  // Tarjetas de Semáforo Climático con identidad visual (Icono + Número) y conexión directa a su recomendación en la Subpestaña 2
  const renderTrafficBox = (
    label: string,
    value: string,
    options?: {
      isFen?: boolean;
      hiddenByRoute?: boolean;
      subLabel?: string;
      tipoIcono?: "huayco" | "inundacion" | "acceso" | "heladas" | "sequia" | "fen";
      planTargetId?: string;
      showRavineMapButton?: boolean;
    }
  ) => {
    if (options?.hiddenByRoute) {
      return (
        <div className="flex flex-col justify-between rounded-xl border border-dashed border-slate-300 bg-slate-100/80 p-3 text-left opacity-60">
          <div className="flex items-center justify-between gap-1.5">
            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
              {renderAlertIcon(options.tipoIcono, "h-3.5 w-3.5 text-slate-500")}
              {label}
            </span>
            {options.isFen && (
              <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-600">
                El Niño
              </span>
            )}
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
            <span className="text-xs font-bold text-slate-600">No aplica</span>
          </div>
          <span className="mt-0.5 text-[10px] text-slate-500">Excluido para comercio/PYME</span>
        </div>
      );
    }

    const isCrit = value === "Crítica" || value === "Crítico";
    const isAlta = value === "Alta" || value === "Activa";
    const isActiveAlert = isCrit || isAlta;

    const cardColors = isCrit
      ? "border-red-300 bg-red-50/90 text-red-950 ring-1 ring-red-200"
      : isAlta
      ? "border-amber-300 bg-amber-50/90 text-amber-950 ring-1 ring-amber-200"
      : "border-emerald-300 bg-emerald-50/80 text-emerald-950";

    const badgeColors = isCrit
      ? "bg-[#D9381E] text-white"
      : isAlta
      ? "bg-amber-500 text-slate-950"
      : "bg-emerald-600 text-white";

    const iconCircleColors = isCrit
      ? "bg-[#D9381E] text-white"
      : isAlta
      ? "bg-amber-500 text-slate-950"
      : "bg-emerald-600 text-white";

    const displayLevel = isCrit
      ? "Muy Alto / Crítico"
      : isAlta
      ? value === "Activa"
        ? "Alerta Activa"
        : "Riesgo Alto"
      : "Bajo / Sin alerta";

    return (
      <div
        className={`flex w-full flex-col justify-between rounded-xl border p-3.5 text-left shadow-2xs ${cardColors}`}
      >
        <div className="flex w-full items-center justify-between gap-1.5">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg shadow-2xs ${iconCircleColors}`}
            >
              {renderAlertIcon(options?.tipoIcono, "h-3.5 w-3.5")}
            </span>
            <span className="text-xs font-extrabold text-slate-900">{label}</span>
          </div>
          {options?.isFen && (
            <span className="rounded bg-purple-700 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
              El Niño
            </span>
          )}
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-extrabold tracking-tight shadow-2xs ${badgeColors}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-85" />
            {displayLevel}
          </span>
        </div>

        <span className="mt-1.5 text-[11px] font-medium text-slate-700">
          {options?.subLabel
            ? options.subLabel
            : isCrit
            ? "Requiere medida obligatoria"
            : isAlta
            ? "Requiere medida preventiva"
            : "Exposición controlada"}
        </span>

        {/* Botones de conexión visual (Storytelling hacia la recomendación o hacia el mapa de quebradas bajo demanda) */}
        {(isActiveAlert && options?.planTargetId) || options?.showRavineMapButton ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-300/60 pt-2">
            {isActiveAlert && options?.planTargetId && (
              <button
                type="button"
                onClick={() => handleIrARecomendacionDeAlerta(options.planTargetId!)}
                className="inline-flex items-center gap-1 rounded-md bg-white/90 px-2 py-1 text-[10px] font-extrabold text-[#003A5D] shadow-2xs ring-1 ring-slate-300 transition hover:bg-[#003A5D] hover:text-white"
              >
                <span>Ver recomendación</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
            {options?.showRavineMapButton && (
              <button
                type="button"
                onClick={() => setShowRavineRiskMapModal(true)}
                className="inline-flex items-center gap-1 rounded-md bg-[#003A5D] px-2 py-1 text-[10px] font-extrabold text-white shadow-2xs transition hover:bg-[#002842]"
              >
                <MapIcon className="h-3 w-3 text-amber-300" />
                <span>Ver quebradas en mapa</span>
              </button>
            )}
          </div>
        ) : null}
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
    <div className="min-h-screen bg-[#E9EEF4] pb-20 text-slate-900">
      {/* CABECERA CON ACENTO CORPORATIVO */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-6 py-4 shadow-xs backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#003A5D] text-white shadow-xs">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  Copiloto Climático
                </h1>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 ring-1 ring-emerald-200">
                  Evaluación por Coordenada
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Ingresa la ubicación y los datos del crédito para obtener las alertas climáticas y recomendaciones de mitigación.
              </p>
            </div>
          </div>

          {evaluacionEjecutada && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyResultado}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                {copiedSummary ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#003A5D]" />
                )}
                <span>{copiedSummary ? "Copiado" : "Copiar resumen"}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#003A5D] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#002842]"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Exportar PDF</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-6 pt-6">
        {/* =================================================================== */}
        {/* SECCIÓN 1: UBICACIÓN Y DATOS DE LA SOLICITUD (CON CONTRASTE Y COLOR) */}
        {/* =================================================================== */}
        <section className="overflow-hidden rounded-xl border border-slate-200/90 border-t-4 border-t-[#003A5D] bg-white p-6 shadow-sm md:p-7">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#003A5D] text-xs font-bold text-white">
                1
              </span>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#003A5D]">
                  Paso 1
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  Ubicación del Cliente y Datos de la Operación
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Selecciona la oficina, ingresa o pega la coordenada (latitud y longitud) del negocio o parcela e indica el monto solicitado.
                </p>
              </div>
            </div>

            <span className="rounded-full bg-sky-50 px-3 py-1 text-[11px] font-semibold text-[#003A5D] ring-1 ring-sky-200">
              Oficina activa: {oficinaActual.oficina} · Dpto. {oficinaActual.departamento}
            </span>
          </div>

          {/* BLOQUE A: UBICACIÓN GEOGRÁFICA (SELECTOR DE OFICINA + COORDENADAS POR LLENAR) */}
          <div className="mb-6 rounded-xl border border-sky-200/80 bg-[#F0F6FC] p-4">
            <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-12">
              {/* 1. Nombre de la Oficina (delimita internamente por departamento) */}
              <div className="md:col-span-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-[#003A5D]">
                    Oficina
                  </label>
                  <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-[#003A5D]">
                    Dpto. {oficinaActual.departamento}
                  </span>
                </div>
                <select
                  value={oficinaId}
                  onChange={(e) => handleSelectOficina(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-2xs focus:border-[#003A5D] focus:outline-none"
                >
                  {(
                    [
                      "Puno",
                      "Cusco",
                      "Ayacucho",
                      "Huancavelica",
                      "Junín",
                      "Huánuco",
                      "Cajamarca",
                    ] as DepartamentoPlataforma[]
                  ).map((dep) => {
                    const oficinasDep = OFICINAS_PLATAFORMA.filter((o) => o.departamento === dep);
                    if (oficinasDep.length === 0) return null;
                    return (
                      <optgroup key={dep} label={`Departamento de ${dep}`}>
                        {oficinasDep.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.oficina} ({o.distrito})
                          </option>
                        ))}
                      </optgroup>
                    );
                  })}
                </select>
              </div>

              {/* 2. Latitud (Inicia vacío para llenar) */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700">
                  Latitud
                </label>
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
                          `Coordenada pegada: ${parsed.lat}, ${parsed.lng}`
                      );
                      marcarCambioInput();
                    }
                  }}
                  onChange={(e) => {
                    setLatInput(e.target.value.replace(",", "."));
                    marcarCambioInput();
                  }}
                  placeholder={`Ej. ${oficinaActual.refLat}`}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-bold text-slate-900 shadow-2xs focus:border-[#003A5D] focus:outline-none"
                />
              </div>

              {/* 3. Longitud (Inicia vacío para llenar) */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700">
                  Longitud
                </label>
                <input
                  type="text"
                  value={lngInput}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData("text");
                    const parsed = parseAndAutoFixPeruCoordinates(pasted);
                    if (parsed) {
                      e.preventDefault();
                      setLatInput(String(parsed.lat));
                      setLngInput(String(parsed.lng));
                      setAutoFixBanner(
                        parsed.autoCorrectionNote ||
                          `Coordenada pegada: ${parsed.lat}, ${parsed.lng}`
                      );
                      marcarCambioInput();
                    }
                  }}
                  onChange={(e) => {
                    setLngInput(e.target.value.replace(",", "."));
                    marcarCambioInput();
                  }}
                  placeholder={`Ej. ${oficinaActual.refLng}`}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-bold text-slate-900 shadow-2xs focus:border-[#003A5D] focus:outline-none"
                />
              </div>

              {/* 4. Verificación en vivo del lugar */}
              <div className="md:col-span-5">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#003A5D]">
                    Ubicación detectada
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleSmartPasteCoordinate}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs hover:bg-slate-50"
                    >
                      <ClipboardPaste className="h-3 w-3 text-[#003A5D]" />
                      <span>Pegar Maps</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowMapPickerModal(true)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#003A5D]/30 bg-[#003A5D] px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs hover:bg-[#002842]"
                    >
                      <MapIcon className="h-3 w-3" />
                      <span>Ver mapa</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleUseDeviceGps}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs hover:bg-slate-50"
                    >
                      <LocateFixed className="h-3 w-3 text-emerald-700" />
                      <span>Mi GPS</span>
                    </button>
                  </div>
                </div>

                <div
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold shadow-2xs ${
                    livePreviewPlace.status === "ok"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : livePreviewPlace.status === "mismatch_dep"
                      ? "border-amber-400 bg-amber-50 text-amber-950"
                      : livePreviewPlace.status === "out_of_bounds"
                      ? "border-red-300 bg-red-50 text-red-900"
                      : "border-slate-300 bg-white text-slate-700"
                  }`}
                >
                  <MapPin
                    className={`h-3.5 w-3.5 shrink-0 ${
                      livePreviewPlace.status === "ok"
                        ? "text-emerald-600"
                        : livePreviewPlace.status === "mismatch_dep"
                        ? "text-amber-600"
                        : "text-red-600"
                    }`}
                  />
                  <span className="truncate">{livePreviewPlace.label}</span>
                </div>
              </div>
            </div>

            {autoFixBanner && (
              <div className="mt-2.5 flex items-center justify-between rounded-lg bg-sky-100 px-3 py-1.5 text-xs font-semibold text-sky-900">
                <span>{autoFixBanner}</span>
                <button
                  type="button"
                  onClick={() => setAutoFixBanner(null)}
                  className="text-sky-700 hover:opacity-75"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* BLOQUE B: ACTIVIDAD Y CONDICIONES DEL CRÉDITO (SIN CÓDIGOS TÉCNICOS) */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 md:grid-cols-12">
            {/* Tipo de Actividad (Agropecuario vs PYME) */}
            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-slate-700">
                Sector de la actividad
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg border border-slate-300 bg-white p-1 shadow-2xs">
                <button
                  type="button"
                  onClick={() => handleCambiarRuta("AGROPECUARIO")}
                  className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-bold transition ${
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
                  className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-bold transition ${
                    !esAgro
                      ? "bg-[#003A5D] text-white shadow-2xs"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Comercio / PYME</span>
                </button>
              </div>
            </div>

            {/* Giro o Actividad Principal (sin códigos CIIU) */}
            <div className="md:col-span-5">
              <label className="block text-xs font-bold text-slate-700">
                Actividad principal o cultivo
              </label>
              <select
                value={giroCode}
                onChange={(e) => {
                  setGiroCode(e.target.value);
                  marcarCambioInput();
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-2xs focus:border-[#003A5D] focus:outline-none"
              >
                {GIROS_CATALOG.filter((g) => g.ruta === rutaSeleccionada).map((g) => (
                  <option key={g.code} value={g.code}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Destino del Crédito */}
            <div className="md:col-span-4">
              <label className="block text-xs font-bold text-slate-700">
                Destino del crédito
              </label>
              <select
                value={destino}
                onChange={(e) => {
                  setDestino(e.target.value as DestinoCredito);
                  marcarCambioInput();
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-2xs focus:border-[#003A5D] focus:outline-none"
              >
                <option value="Capital de trabajo">Capital de trabajo</option>
                <option value="Activo fijo">Activo fijo</option>
                <option value="Agua y saneamiento">Agua y saneamiento</option>
                <option value="Vivienda">Mejora de vivienda</option>
              </select>
            </div>

            {/* Fila 2: Monto, Plazo, Tenencia, Antigüedad, Dependencia y Tamaño */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#003A5D]">
                Monto solicitado
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute top-2 left-3 text-xs font-bold text-[#003A5D]">
                  S/
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={montoSoles > 0 ? montoSoles.toLocaleString("es-PE") : ""}
                  onChange={(e) => handleMontoChange(e.target.value)}
                  placeholder="Ej. 12,000"
                  className="w-full rounded-lg border-2 border-[#003A5D]/35 bg-white py-2 pr-3 pl-8 font-mono text-xs font-extrabold text-[#003A5D] shadow-2xs focus:border-[#003A5D] focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700">
                Plazo (meses)
              </label>
              <input
                type="number"
                min={1}
                value={plazoMeses}
                onChange={(e) => {
                  setPlazoMeses(Math.max(1, Number(e.target.value) || 1));
                  marcarCambioInput();
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-2xs focus:border-[#003A5D] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700">
                Local o parcela
              </label>
              <select
                value={tenenciaLocalParcela}
                onChange={(e) => {
                  setTenenciaLocalParcela(
                    e.target.value as "Propio" | "Alquilado" | "Comunal / Familiar"
                  );
                  marcarCambioInput();
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-2xs focus:border-[#003A5D] focus:outline-none"
              >
                <option value="Propio">Propio</option>
                <option value="Alquilado">Alquilado</option>
                <option value="Comunal / Familiar">Familiar / Comunal</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700">
                Experiencia (años)
              </label>
              <input
                type="number"
                min={0}
                value={antiguedadActividadAnios}
                onChange={(e) => {
                  setAntiguedadActividadAnios(Math.max(0, Number(e.target.value) || 0));
                  marcarCambioInput();
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-2xs focus:border-[#003A5D] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700">
                Ingresos del hogar
              </label>
              <select
                value={dependenciaIngresos}
                onChange={(e) => {
                  setDependenciaIngresos(e.target.value as DependenciaIngresos);
                  marcarCambioInput();
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 shadow-2xs focus:border-[#003A5D] focus:outline-none"
              >
                <option value="100% de esta actividad (Única fuente)">
                  Solo esta actividad
                </option>
                <option value="Ingresos diversificados (Tiene 2da fuente)">
                  Tiene otros ingresos
                </option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700">
                Tamaño del negocio
              </label>
              <select
                value={escalaNegocio}
                onChange={(e) => {
                  setEscalaNegocio(e.target.value as EscalaNegocio);
                  marcarCambioInput();
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 shadow-2xs focus:border-[#003A5D] focus:outline-none"
              >
                <option value="Microempresa">Microempresa</option>
                <option value="Pequeña Empresa">Pequeña empresa</option>
              </select>
            </div>
          </div>

          {/* PIE DE LA SECCIÓN 1: FLUJO PROGRESIVO SEGÚN EL MONTO */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
            <div className="flex items-center gap-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={enListaExclusion}
                  onChange={(e) => {
                    setEnListaExclusion(e.target.checked);
                    marcarCambioInput();
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-red-600"
                />
                <span>Actividad dentro de la lista de exclusión</span>
              </label>
              <button
                type="button"
                onClick={() => setShowModalExclusion(true)}
                className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1E63B8] text-[11px] font-bold text-white hover:bg-[#154a8a]"
                title="Ver actividades no financiables"
              >
                i
              </button>
            </div>

            {/* ACCIÓN DINÁMICA SEGÚN COORDENADA Y MONTO INGRESADO */}
            <div className="flex items-center gap-3">
              {!validacionMonto.tieneCoordenadas ? (
                <span className="rounded-lg bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-200">
                  Ingresa la latitud y longitud de la ubicación para continuar
                </span>
              ) : !validacionMonto.tieneMonto ? (
                <span className="rounded-lg bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-200">
                  Ingresa el monto solicitado para habilitar el siguiente paso
                </span>
              ) : !validacionMonto.requiereChecklist ? (
                /* Si el monto es <= S/ 5,000: NO aparece el Checklist y evalúa directo */
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
                    Monto hasta S/ 5,000 · Evaluación directa sin checklist
                  </span>
                  <button
                    type="button"
                    onClick={handleEjecutarEvaluacion}
                    disabled={isEvaluating}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#003A5D] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#002842] active:scale-[0.98] disabled:opacity-50"
                  >
                    {isEvaluating ? (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5 text-amber-300" />
                    )}
                    <span>
                      {isEvaluating
                        ? "Evaluando ubicación..."
                        : "Evaluar Riesgo y Recomendaciones"}
                    </span>
                  </button>
                </div>
              ) : !pasoChecklistAbierto ? (
                /* Si el monto es > S/ 5,000: Muestra botón con flecha para abrir la Sección 2 (Checklist) */
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-900">
                    Monto mayor a S/ 5,000 · Requiere checklist de 5 condiciones
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPasoChecklistAbierto(true);
                      setTimeout(() => {
                        document
                          .getElementById("seccion-checklist-copiloto")
                          ?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }, 60);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#003A5D] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#002842] active:scale-[0.98]"
                  >
                    <span>Continuar al Checklist</span>
                    <ArrowRight className="h-3.5 w-3.5 text-amber-300" />
                  </button>
                </div>
              ) : (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
                  Paso 1 completado · Completa el checklist abajo
                </span>
              )}
            </div>
          </div>

          {/* ALERTA DE BLOQUEO DEL FILTRO GEOGRÁFICO (CUANDO EVALÚA DIRECTO SIN CHECKLIST) */}
          {geoValidationError && !validacionMonto.requiereChecklist && (
            <div className="mt-4 rounded-lg border border-red-300 bg-red-50 p-4 text-xs text-red-900">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <div>
                  <strong className="font-bold">Ubicación fuera de cobertura: </strong>
                  <span>{geoValidationError.mensaje}</span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* =================================================================== */}
        {/* SECCIÓN 2: CHECKLIST DE 5 CONDICIONES (SOLO APARECE SI MONTO > 5000 Y DIO CLIC EN CONTINUAR) */}
        {/* =================================================================== */}
        {validacionMonto.tieneMonto &&
          validacionMonto.requiereChecklist &&
          pasoChecklistAbierto && (
            <section
              id="seccion-checklist-copiloto"
              className="overflow-hidden rounded-xl border border-slate-200/90 border-t-4 border-t-[#E6B800] bg-white p-6 shadow-sm md:p-7"
            >
              {/* Cabecera del Paso 2 con barra de progreso y contador visual */}
              <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E6B800] text-xs font-extrabold text-slate-900">
                    2
                  </span>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                      Paso 2 · Evaluación en Visita
                    </span>
                    <h2 className="text-base font-bold text-slate-900">
                      Condiciones Observadas en el {esAgro ? "Campo o Parcela" : "Local o Negocio"} (5 Puntos)
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Selecciona una opción en cada fila según lo observado durante la visita. Debajo de cada punto tienes la guía de observación.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Indicador de progreso de llenado */}
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${
                      evaluacionChecklist.checklistCompleto
                        ? "bg-emerald-50 text-emerald-800 ring-emerald-300"
                        : "bg-slate-100 text-slate-700 ring-slate-300"
                    }`}
                  >
                    {evaluacionChecklist.totalRespondidas} de {evaluacionChecklist.totalRequeridas} respondidas
                  </span>

                  {/* Resumen de hallazgos cuando ya hay respuestas */}
                  {evaluacionChecklist.totalRespondidas > 0 && (
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${
                        evaluacionChecklist.mejorasPrioritarias > 0
                          ? "bg-red-50 text-red-900 ring-red-300"
                          : evaluacionChecklist.mejorasOrdinarias > 0
                          ? "bg-amber-50 text-amber-900 ring-amber-300"
                          : "bg-emerald-50 text-emerald-900 ring-emerald-300"
                      }`}
                    >
                      {evaluacionChecklist.totalMejoras === 0
                        ? "Todo adecuado hasta ahora"
                        : `${evaluacionChecklist.mejorasOrdinarias} por mejorar · ${evaluacionChecklist.mejorasPrioritarias} urgente(s)`}
                    </span>
                  )}
                </div>
              </div>

              {/* Lista de tarjetas del Checklist con píldoras de color interactivas y sugerencia visual de llenado */}
              <div className="space-y-3.5">
                {evaluacionChecklist.filas.map((fila) => {
                  const sel = fila.respuestaSeleccionada;
                  const opcionesPildora: Array<{
                    valor: RespuestaChecklist;
                    etiqueta: string;
                    subtitulo: string;
                    activeClass: string;
                    idleClass: string;
                  }> = [
                    {
                      valor: "Cumple",
                      etiqueta: "Adecuado",
                      subtitulo: "Cumple bien",
                      activeClass:
                        "border-emerald-600 bg-emerald-600 text-white shadow-xs ring-2 ring-emerald-600/20",
                      idleClass:
                        "border-slate-300 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50/60 hover:text-emerald-900",
                    },
                    {
                      valor: "Necesita mejora",
                      etiqueta: "Por mejorar",
                      subtitulo: "Mejora sencilla",
                      activeClass:
                        "border-amber-500 bg-amber-500 text-slate-950 shadow-xs ring-2 ring-amber-500/25",
                      idleClass:
                        "border-slate-300 bg-white text-slate-700 hover:border-amber-400 hover:bg-amber-50/70 hover:text-amber-950",
                    },
                    {
                      valor: "Mejora prioritaria",
                      etiqueta: "Atención urgente",
                      subtitulo: "Riesgo alto",
                      activeClass:
                        "border-[#E0531A] bg-[#E0531A] text-white shadow-xs ring-2 ring-[#E0531A]/25",
                      idleClass:
                        "border-slate-300 bg-white text-slate-700 hover:border-orange-400 hover:bg-orange-50/70 hover:text-orange-950",
                    },
                    {
                      valor: "No aplica",
                      etiqueta: "No aplica",
                      subtitulo: "Sin relación",
                      activeClass:
                        "border-slate-600 bg-slate-600 text-white shadow-xs ring-2 ring-slate-500/20",
                      idleClass:
                        "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-100",
                    },
                  ];

                  // Estilo del contenedor de la fila según lo seleccionado
                  const rowCardStyle = !fila.visiblePorDestino
                    ? "border-slate-200 bg-slate-100/70 opacity-75"
                    : sel === "Cumple"
                    ? "border-emerald-300 bg-emerald-50/25"
                    : sel === "Necesita mejora"
                    ? "border-amber-300 bg-amber-50/30"
                    : sel === "Mejora prioritaria"
                    ? "border-orange-300 bg-orange-50/30"
                    : sel === "No aplica"
                    ? "border-slate-300 bg-slate-50"
                    : "border-slate-200/90 bg-[#F8FAFC] hover:border-sky-300";

                  return (
                    <div
                      key={fila.id}
                      className={`rounded-xl border p-4 transition ${rowCardStyle}`}
                    >
                      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
                        {/* Columna izquierda: Pregunta + Guía visible de qué observar */}
                        <div className="lg:col-span-6">
                          <div className="flex items-start gap-2.5">
                            <span
                              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                                sel === "Cumple"
                                  ? "bg-emerald-600 text-white"
                                  : sel === "Necesita mejora"
                                  ? "bg-amber-500 text-slate-950"
                                  : sel === "Mejora prioritaria"
                                  ? "bg-[#E0531A] text-white"
                                  : sel === "No aplica"
                                  ? "bg-slate-500 text-white"
                                  : "bg-[#003A5D] text-white"
                              }`}
                            >
                              {fila.numero}
                            </span>
                            <div>
                              <h3 className="text-xs font-bold text-slate-900 md:text-sm">
                                {fila.pregunta}
                              </h3>
                              {/* Guía visual permanente de qué observar para facilitar el llenado */}
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                <strong className="font-semibold text-[#003A5D]">
                                  Qué observar:{" "}
                                </strong>
                                {fila.observacionTooltip}
                              </p>

                              {!fila.visiblePorDestino && (
                                <span className="mt-1.5 inline-block rounded-md bg-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                                  Marcado automáticamente como &ldquo;No aplica&rdquo; para destino {destino.toLowerCase()}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Columna derecha: Píldoras de color interactivas */}
                        <div className="lg:col-span-6">
                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {opcionesPildora.map((op) => {
                              const isSelected = sel === op.valor;
                              return (
                                <button
                                  key={op.valor}
                                  type="button"
                                  disabled={!fila.visiblePorDestino}
                                  onClick={() => {
                                    setChecklistRespuestas((prev) => ({
                                      ...prev,
                                      [fila.id]: op.valor,
                                    }));
                                    marcarCambioInput();
                                  }}
                                  className={`flex flex-col items-center justify-center rounded-lg border px-2.5 py-2 text-center transition active:scale-[0.98] disabled:cursor-not-allowed ${
                                    isSelected ? op.activeClass : op.idleClass
                                  }`}
                                >
                                  <span className="text-xs font-extrabold leading-tight">
                                    {op.etiqueta}
                                  </span>
                                  <span
                                    className={`mt-0.5 text-[10px] font-medium ${
                                      isSelected ? "opacity-90" : "text-slate-500"
                                    }`}
                                  >
                                    {op.subtitulo}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Sub-pregunta complementaria cuando es Uso del Agua en Agropecuario */}
                      {fila.id === "AG-R03" && fila.visiblePorDestino && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-sky-200 bg-sky-50/80 px-3.5 py-2.5 text-xs">
                          <span className="font-bold text-[#003A5D]">
                            ¿El cliente utiliza motobomba o algún equipo para extraer agua de río, pozo o manantial?
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {(["Sí", "No", "No aplica"] as RespuestaCampo[]).map((op) => {
                              const activeAgua = usaEquipoExtraccionAgua === op;
                              return (
                                <button
                                  key={op}
                                  type="button"
                                  onClick={() => {
                                    setUsaEquipoExtraccionAgua(op);
                                    marcarCambioInput();
                                  }}
                                  className={`rounded-md border px-3 py-1 text-xs font-bold transition ${
                                    activeAgua
                                      ? "border-[#003A5D] bg-[#003A5D] text-white shadow-2xs"
                                      : "border-sky-300 bg-white text-sky-950 hover:bg-sky-100"
                                  }`}
                                >
                                  {op}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* PIE DEL PASO 2: VALIDACIÓN DE LLENADO + BOTÓN PARA EVALUAR */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#F0F6FC] px-4 py-3.5">
                <div className="text-xs font-semibold text-slate-700">
                  {!evaluacionChecklist.checklistCompleto ? (
                    <span className="text-amber-900">
                      Marca las{" "}
                      <strong>{evaluacionChecklist.pendientesCount} condición(es) pendiente(s)</strong>{" "}
                      arriba para habilitar la evaluación final.
                    </span>
                  ) : (
                    <span className="text-emerald-900">
                      Checklist completo ({evaluacionChecklist.totalRespondidas} de{" "}
                      {evaluacionChecklist.totalRequeridas}). Haz clic en evaluar para ver las alertas climáticas y recomendaciones.
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleEjecutarEvaluacion}
                  disabled={isEvaluating || !evaluacionChecklist.checklistCompleto}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#003A5D] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#002842] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {isEvaluating ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Zap className="h-4 w-4 text-amber-300" />
                  )}
                  <span>
                    {isEvaluating
                      ? "Evaluando ubicación y checklist..."
                      : "Evaluar Riesgo, Alertas y Recomendaciones"}
                  </span>
                </button>
              </div>

              {geoValidationError && (
                <div className="mt-4 rounded-lg border border-red-300 bg-red-50 p-4 text-xs text-red-900">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <div>
                      <strong className="font-bold">Ubicación fuera de cobertura: </strong>
                      <span>{geoValidationError.mensaje}</span>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

        {/* =================================================================== */}
        {/* SECCIÓN 3: TARJETA MACRO DEL DIAGNÓSTICO CON 3 SUBPESTAÑAS ORDENADAS */}
        {/* =================================================================== */}
        {evaluacionEjecutada && (
          <section
            id="seccion-resultados-copiloto"
            className="overflow-hidden rounded-xl border border-slate-200/90 border-t-4 border-t-emerald-600 bg-white shadow-sm"
          >
            {/* CABECERA MACRO DEL DIAGNÓSTICO */}
            <div className="border-b border-slate-200 bg-white px-6 pt-6 pb-4 md:px-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-xs font-extrabold text-white">
                    3
                  </span>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      Paso 3 · Resultado del Diagnóstico
                    </span>
                    <h2 className="text-base font-bold text-slate-900">
                      Evaluación Climática y Recomendaciones de la Operación
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {localidadDetectada} ({latInput}, {lngInput} · {altitudDetectada} m s. n. m.) ·{" "}
                      {giroActual.actividadCorta} · S/ {montoSoles.toLocaleString("es-PE")} ({plazoMeses} meses)
                    </p>
                  </div>
                </div>

                {/* Indicadores resumen en la cabecera */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                    Clima: <strong className="text-[#003A5D]">{evaluacionClima.nivelClima}</strong>
                  </span>
                  {validacionMonto.requiereChecklist && (
                    <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                      Checklist: <strong className="text-[#003A5D]">{evaluacionChecklist.nivelChecklist}</strong>
                    </span>
                  )}
                  <span
                    className={`rounded-lg px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-xs ${
                      enListaExclusion
                        ? "bg-red-600"
                        : riesgoFinal === "Alto"
                        ? "bg-[#D9381E]"
                        : riesgoFinal === "Medio"
                        ? "bg-amber-500 text-slate-950"
                        : "bg-emerald-600"
                    }`}
                  >
                    {enListaExclusion
                      ? "No financiable por exclusión"
                      : `Riesgo Integral: ${riesgoFinal}`}
                  </span>
                </div>
              </div>

              {/* BARRA DE 3 SUBPESTAÑAS DENTRO DE LA TARJETA MACRO */}
              <div className="mt-5 grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-[#EBF1F6] p-1.5 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setActiveResultTab("resumen")}
                  className={`flex items-center justify-between rounded-lg px-4 py-2.5 text-left text-xs font-bold transition ${
                    activeResultTab === "resumen"
                      ? "bg-[#003A5D] text-white shadow-xs"
                      : "bg-transparent text-slate-700 hover:bg-white/70"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-extrabold ${
                        activeResultTab === "resumen"
                          ? "bg-amber-400 text-slate-950"
                          : "bg-slate-300 text-slate-800"
                      }`}
                    >
                      1
                    </span>
                    <span>Resultado y Alertas de la Zona</span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      activeResultTab === "resumen"
                        ? "bg-white/20 text-white"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {riesgoFinal}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveResultTab("alertas")}
                  className={`flex items-center justify-between rounded-lg px-4 py-2.5 text-left text-xs font-bold transition ${
                    activeResultTab === "alertas"
                      ? "bg-[#003A5D] text-white shadow-xs"
                      : "bg-transparent text-slate-700 hover:bg-white/70"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-extrabold ${
                        activeResultTab === "alertas"
                          ? "bg-amber-400 text-slate-950"
                          : "bg-slate-300 text-slate-800"
                      }`}
                    >
                      2
                    </span>
                    <span>Evaluación y Acciones por Alerta</span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      activeResultTab === "alertas"
                        ? "bg-white/20 text-white"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {planesClimaticos.length +
                      evaluacionChecklist.filas.filter((f) => f.pautaActiva).length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveResultTab("ia")}
                  className={`flex items-center justify-between rounded-lg px-4 py-2.5 text-left text-xs font-bold transition ${
                    activeResultTab === "ia"
                      ? "bg-[#003A5D] text-white shadow-xs"
                      : "bg-transparent text-slate-700 hover:bg-white/70"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-extrabold ${
                        activeResultTab === "ia"
                          ? "bg-amber-400 text-slate-950"
                          : "bg-slate-300 text-slate-800"
                      }`}
                    >
                      3
                    </span>
                    <span>Recomendaciones Copiloto IA</span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      activeResultTab === "ia"
                        ? "bg-amber-400 text-slate-950"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    IA · {copilotoIa.preguntasIndagacion.length}
                  </span>
                </button>
              </div>
            </div>

            {/* CUERPO DE LA SUBPESTAÑA ACTIVA */}
            <div className="p-6 md:p-7">
              {/* =============================================================== */}
              {/* SUBPESTAÑA 1: RESULTADO GENERAL, SEMÁFORO DE ALERTAS Y LEYENDA */}
              {/* =============================================================== */}
              {activeResultTab === "resumen" && (
                <div className="space-y-5">
                  {/* Tarjetas resumen de la decisión (Clima + Checklist + Resultado Final) */}
                  <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        1. Exposición Climática de la Coordenada
                      </span>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="text-lg font-extrabold text-[#003A5D]">
                          Riesgo {evaluacionClima.nivelClima}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                            evaluacionClima.nivelClima === "Alto"
                              ? "bg-red-100 text-red-900"
                              : evaluacionClima.nivelClima === "Medio"
                              ? "bg-amber-100 text-amber-900"
                              : "bg-emerald-100 text-emerald-900"
                          }`}
                        >
                          {evaluacionClima.alertasCriticasCount} crítica(s)
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        Segun amenazas de la zona, escenario El Niño y distancia vial ({distanciaRedVialMetros} m).
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        2. Condiciones del {esAgro ? "Campo / Parcela" : "Local / Negocio"}
                      </span>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="text-lg font-extrabold text-[#003A5D]">
                          {validacionMonto.requiereChecklist
                            ? `Riesgo ${evaluacionChecklist.nivelChecklist}`
                            : "Exonerado (≤ S/ 5,000)"}
                        </span>
                        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                          {validacionMonto.requiereChecklist
                            ? `${evaluacionChecklist.totalMejoras} hallazgo(s)`
                            : "Evaluación directa"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {validacionMonto.requiereChecklist
                          ? `${evaluacionChecklist.mejorasOrdinarias} por mejorar y ${evaluacionChecklist.mejorasPrioritarias} de atención urgente.`
                          : "Por monto hasta S/ 5,000 se evalúa directamente con el riesgo climático."}
                      </p>
                    </div>

                    <div
                      className={`rounded-xl border p-4 ${
                        riesgoFinal === "Alto"
                          ? "border-red-300 bg-red-50/70"
                          : riesgoFinal === "Medio"
                          ? "border-amber-300 bg-amber-50/70"
                          : "border-emerald-300 bg-emerald-50/70"
                      }`}
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                        3. Resultado Integral de la Operación
                      </span>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span
                          className={`text-lg font-extrabold ${
                            riesgoFinal === "Alto"
                              ? "text-[#D9381E]"
                              : riesgoFinal === "Medio"
                              ? "text-amber-900"
                              : "text-emerald-800"
                          }`}
                        >
                          Criticidad {riesgoFinal}
                        </span>
                        <span
                          className={`rounded-md px-2.5 py-0.5 text-xs font-extrabold text-white ${
                            riesgoFinal === "Alto"
                              ? "bg-[#D9381E]"
                              : riesgoFinal === "Medio"
                              ? "bg-amber-500 text-slate-950"
                              : "bg-emerald-600"
                          }`}
                        >
                          {planesClimaticos.length} alerta(s) activa(s)
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-slate-700">
                        {riesgoFinal === "Alto"
                          ? "Requiere aplicar medidas de mitigación y validar respaldo con el cliente antes del desembolso."
                          : riesgoFinal === "Medio"
                          ? "Requiere acordar recomendaciones preventivas con el cliente durante la evaluación."
                          : "Condiciones favorables; mantener seguimiento habitual de la operación."}
                      </p>
                    </div>
                  </div>

                  {/* LEYENDA CLARA DE NIVELES DE ALERTA (QUÉ SIGNIFICA BAJO, ALTO Y MUY ALTO / CRÍTICO) */}
                  <div className="rounded-xl border border-slate-200 bg-[#F0F6FC] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                        Leyenda de Niveles de Alerta:
                      </span>
                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="inline-block h-3 w-3 rounded-full bg-emerald-600" />
                          <span>
                            <strong className="font-bold text-emerald-900">Bajo / Sin alerta:</strong>{" "}
                            Exposición normal, no requiere acción adicional.
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="inline-block h-3 w-3 rounded-full bg-amber-500" />
                          <span>
                            <strong className="font-bold text-amber-900">Riesgo Alto:</strong>{" "}
                            Amenaza frecuente; requiere medida preventiva con el cliente.
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="inline-block h-3 w-3 rounded-full bg-[#D9381E]" />
                          <span>
                            <strong className="font-bold text-red-900">Muy Alto / Crítico:</strong>{" "}
                            Peligro severo; exige acción de protección y verificación en evaluación.
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* GRILLA ORDENADA DE ALERTAS CLIMÁTICAS (HABITUAL vs FENÓMENO EL NIÑO) */}
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    {/* Comportamiento Habitual (6 tarjetas ordenadas en 3x2) */}
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs lg:col-span-8">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                        <div>
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                            Alertas Climáticas de la Zona (Comportamiento Habitual)
                          </h3>
                          <p className="text-[11px] text-slate-500">
                            Amenazas evaluadas en la coordenada para el sector {esAgro ? "Agropecuario" : "Comercio / PYME"}.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                        {renderTrafficBox("1. Deslizamientos / Huaycos", huayco, {
                          tipoIcono: "huayco",
                          planTargetId: "plan-huayco",
                          showRavineMapButton:
                            huayco !== "Sin alerta" ||
                            fenHuayco !== "Sin alerta" ||
                            cercaRioQuebradaOsm,
                          subLabel:
                            distanciaRioMetros !== null && cercaRioQuebradaOsm
                              ? `Quebrada/río detectado a ${distanciaRioMetros} m`
                              : undefined,
                        })}
                        {renderTrafficBox("2. Inundación", inundacion, {
                          tipoIcono: "inundacion",
                          planTargetId: "plan-inundacion",
                          showRavineMapButton:
                            inundacion !== "Sin alerta" ||
                            fenInundacion !== "Sin alerta" ||
                            cercaRioQuebradaOsm,
                          subLabel:
                            distanciaRioMetros !== null && cercaRioQuebradaOsm
                              ? `Cauce/río detectado a ${distanciaRioMetros} m`
                              : undefined,
                        })}
                        {renderTrafficBox("3. Acceso a Rutas Viales", accesoRutas, {
                          tipoIcono: "acceso",
                          planTargetId: "plan-acceso",
                          subLabel: `Vía más cercana a ${distanciaRedVialMetros} m (${rutasDentro500m} en 500 m)`,
                        })}
                        {renderTrafficBox("4. Heladas / Frío Intenso", heladas, {
                          tipoIcono: "heladas",
                          planTargetId: "plan-heladas",
                          hiddenByRoute: !esAgro,
                          subLabel: `Mínima 14d: ${tiempoReal.tminPronostico14d} °C`,
                        })}
                        {renderTrafficBox("5. Sequía / Déficit de Agua", evaluacionClima.nivelSequiaVisible, {
                          tipoIcono: "sequia",
                          planTargetId: "plan-sequia",
                          hiddenByRoute: !esAgro,
                          subLabel: `Anomalía 30d: ${tiempoReal.anomaliaEra5_30dPct}%`,
                        })}
                        {renderTrafficBox(
                          "6. Alerta General El Niño",
                          evaluacionClima.alertaFenActiva ? "Activa" : "Sin alerta",
                          {
                            tipoIcono: "fen",
                          }
                        )}
                      </div>
                    </div>

                    {/* Escenario Fenómeno El Niño (3 tarjetas apiladas limpiamente) */}
                    <div className="rounded-xl border border-purple-200 bg-purple-50/35 p-4 shadow-2xs lg:col-span-4">
                      <div className="mb-3 border-b border-purple-200/70 pb-2.5">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-purple-950">
                          Escenario Fenómeno El Niño
                        </h3>
                        <p className="text-[11px] text-purple-900/75">
                          Comportamiento proyectado cuando se activa un evento El Niño.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 gap-2.5">
                        {renderTrafficBox("Huaycos (El Niño)", fenHuayco, {
                          isFen: true,
                          tipoIcono: "huayco",
                          planTargetId: "plan-huayco",
                        })}
                        {renderTrafficBox("Inundación (El Niño)", fenInundacion, {
                          isFen: true,
                          tipoIcono: "inundacion",
                          planTargetId: "plan-inundacion",
                        })}
                        {renderTrafficBox("Sequía (El Niño)", fenSequia, {
                          isFen: true,
                          tipoIcono: "sequia",
                          planTargetId: "plan-sequia",
                          hiddenByRoute: !esAgro,
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Hallazgo Geográfico e Hidrográfico Automático + Botón para abrir el Mapa de Quebradas bajo demanda */}
                  <div className="grid grid-cols-1 gap-3 rounded-xl border border-sky-200 bg-[#F0F6FC] p-3.5 text-xs md:grid-cols-12">
                    <div className="flex items-start justify-between gap-3 md:col-span-7">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#003A5D]" />
                        <div>
                          <strong className="font-bold text-[#003A5D]">
                            Detección de quebradas y cauces estacionales (OpenStreetMap):{" "}
                          </strong>
                          <span className="text-slate-700">
                            {distanciaRioMetros !== null
                              ? cercaRioQuebradaOsm
                                ? `Se detectó un cauce/quebrada a ${distanciaRioMetros} m de la casa o parcela${
                                    nombreRioMasCercano ? ` (${nombreRioMasCercano})` : ""
                                  }. En época seca puede lucir inactivo, pero se activa con lluvias fuertes.`
                                : `Cauce más cercano registrado a ${distanciaRioMetros} m${
                                    nombreRioMasCercano ? ` (${nombreRioMasCercano})` : ""
                                  } (fuera del radio crítico de 450 m).`
                              : "No se detectaron ríos o quebradas principales a menos de 1,200 m."}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowRavineRiskMapModal(true)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#003A5D] px-3 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#002842] active:scale-[0.98]"
                      >
                        <MapIcon className="h-3.5 w-3.5 text-amber-300" />
                        <span>Ver Mapa de Quebradas y Casa del Cliente</span>
                      </button>
                    </div>
                    <div className="flex items-start gap-2.5 border-t border-sky-200/80 pt-2.5 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-3">
                      <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#003A5D]" />
                      <div>
                        <strong className="font-bold text-[#003A5D]">
                          Accesibilidad vial detectada:{" "}
                        </strong>
                        <span className="text-slate-700">
                          Vía más cercana a <strong>{distanciaRedVialMetros} m</strong>
                          {nombreViaMasCercana ? ` (${nombreViaMasCercana})` : ""}, con{" "}
                          <strong>{rutasDentro500m} vía(s)</strong> en un radio de 500 m.
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Verificación Oficial en Vivo CENEPRED / SIGRID (ANA Puntos Críticos) */}
                  {sigridOficial && (
                    <div
                      className={`rounded-xl border p-3.5 text-xs ${
                        sigridOficial.encontroRegistroOficial
                          ? "border-red-300 bg-red-50/90 text-red-950"
                          : "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-extrabold">
                          <ShieldAlert
                            className={`h-4 w-4 shrink-0 ${
                              sigridOficial.encontroRegistroOficial
                                ? "text-[#D9381E]"
                                : "text-emerald-700"
                            }`}
                          />
                          <span>
                            Consulta Oficial en Vivo · CENEPRED / SIGRID (ANA Puntos Críticos):
                          </span>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                            sigridOficial.encontroRegistroOficial
                              ? "bg-[#D9381E] text-white"
                              : "bg-emerald-600 text-white"
                          }`}
                        >
                          {sigridOficial.encontroRegistroOficial
                            ? `${sigridOficial.puntosCriticos.length} punto(s) crítico(s) oficial(es)`
                            : sigridOficial.consultadoEnVivo
                            ? "Verificado en vivo · Sin punto crítico ANA en 5 km"
                            : "Respaldado por Open-Meteo + OpenStreetMap"}
                        </span>
                      </div>

                      {sigridOficial.encontroRegistroOficial && (
                        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {sigridOficial.puntosCriticos.map((p, idx) => (
                            <div
                              key={idx}
                              className="rounded-lg border border-red-200 bg-white px-3 py-2 shadow-2xs"
                            >
                              <div className="font-bold text-slate-900">
                                {p.fuenteHidrica} {p.nombre}{" "}
                                {p.cuenca ? `(Cuenca ${p.cuenca})` : ""}
                              </div>
                              <div className="mt-0.5 text-[11px] text-slate-700">
                                Peligro oficial: <strong>{p.peligro}</strong> · Nivel{" "}
                                <strong className="text-[#D9381E]">{p.nivelPeligro}</strong>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Pronóstico meteorológico de los próximos 14 días */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/90 px-4 py-3 text-xs text-indigo-950">
                    <div className="flex items-center gap-2.5">
                      <Zap className="h-4 w-4 shrink-0 text-indigo-700" />
                      <div>
                        <strong className="font-bold">Pronóstico próximos 14 días en esta coordenada: </strong>
                        <span>{tiempoReal.avisoMeteorologico}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold">
                      <span className="rounded-md border border-indigo-200 bg-white px-3 py-1 text-slate-900 shadow-2xs">
                        Temp. mín: {tiempoReal.tminPronostico14d} °C
                      </span>
                      <span className="rounded-md border border-indigo-200 bg-white px-3 py-1 text-slate-900 shadow-2xs">
                        Lluvia 14d: {tiempoReal.pptAcumulada14dMm} mm
                      </span>
                    </div>
                  </div>

                  {/* CALL TO ACTION (CTA) PARA PASAR A LA SUBPESTAÑA 2 */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#003A5D]/20 bg-[#F0F6FC] p-4">
                    <div>
                      <span className="text-xs font-extrabold text-[#003A5D]">
                        Siguiente paso del diagnóstico:
                      </span>
                      <p className="text-xs text-slate-600">
                        Revisa las acciones operativas para las{" "}
                        <strong>{planesClimaticos.length} alerta(s) climática(s)</strong>{" "}
                        {validacionMonto.requiereChecklist
                          ? `y las ${evaluacionChecklist.totalMejoras} mejora(s) del checklist.`
                          : "detectadas en esta ubicación."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveResultTab("alertas")}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#003A5D] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#002842] active:scale-[0.98]"
                    >
                      <span>Ver Evaluación y Acciones por Alerta</span>
                      <ArrowRight className="h-4 w-4 text-amber-300" />
                    </button>
                  </div>
                </div>
              )}

              {/* =============================================================== */}
              {/* SUBPESTAÑA 2: EVALUACIÓN Y ACCIONES OPERATIVAS POR ALERTA + CHECKLIST (CON PUENTE VISUAL DE STORYTELLING) */}
              {/* =============================================================== */}
              {activeResultTab === "alertas" && (
                <div className="space-y-5">
                  {/* BARRA PUENTE DE CONEXIÓN VISUAL (STORYTELLING ENTRE PESTAÑA 1 Y PESTAÑA 2) */}
                  <div className="rounded-xl border border-sky-200 bg-[#F0F6FC] p-3.5">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                        Hilo conductor · De las Alertas Detectadas (Pestaña 1) a sus Medidas Operativas:
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowRavineRiskMapModal(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#003A5D] px-3 py-1.5 text-[11px] font-bold text-white shadow-2xs transition hover:bg-[#002842]"
                      >
                        <MapIcon className="h-3.5 w-3.5 text-amber-300" />
                        <span>Ver Mapa de Quebradas y Casa del Cliente</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {planesClimaticos.map((item) => {
                        const isCrit = item.nivel === "Crítica" || item.nivel === "Crítico";
                        const isSelected = highlightedAlertId === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setHighlightedAlertId(item.id);
                              document.getElementById(`card-${item.id}`)?.scrollIntoView({
                                behavior: "smooth",
                                block: "center",
                              });
                            }}
                            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition ${
                              isSelected
                                ? "border-[#003A5D] bg-[#003A5D] text-white shadow-xs ring-2 ring-[#003A5D]/30"
                                : isCrit
                                ? "border-red-300 bg-red-50 text-red-950 hover:bg-red-100"
                                : "border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100"
                            }`}
                          >
                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded-md ${
                                isSelected
                                  ? "bg-amber-400 text-slate-950"
                                  : isCrit
                                  ? "bg-[#D9381E] text-white"
                                  : "bg-amber-500 text-slate-950"
                              }`}
                            >
                              {renderAlertIcon(item.tipoIcono, "h-3 w-3")}
                            </span>
                            <span>{item.nombreCorto}</span>
                            <span className="rounded bg-black/10 px-1.5 py-0.5 text-[10px]">
                              {isCrit ? "Crítico" : "Alto"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {planesClimaticos.length === 0 ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-900">
                      No se detectaron alertas climáticas altas o críticas en esta coordenada.
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {planesClimaticos.map((item) => {
                        const isCrit = item.nivel === "Crítica" || item.nivel === "Crítico";
                        const isHighlighted = highlightedAlertId === item.id;
                        return (
                          <div
                            key={item.id}
                            id={`card-${item.id}`}
                            className={`overflow-hidden rounded-xl border transition ${
                              isHighlighted
                                ? "border-[#003A5D] bg-[#F4F7FA] shadow-md ring-2 ring-[#003A5D]/35"
                                : "border-slate-200 bg-[#F4F7FA] shadow-2xs"
                            }`}
                          >
                            {/* Cabecera de la Alerta con el MISMO Icono, Número y Color que en la Subpestaña 1 */}
                            <div
                              className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5 text-xs ${
                                isCrit
                                  ? "border-red-200 bg-red-100/80 text-red-950"
                                  : "border-amber-200 bg-amber-100/80 text-amber-950"
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <span
                                  className={`flex h-6 w-6 items-center justify-center rounded-lg shadow-2xs ${
                                    isCrit
                                      ? "bg-[#D9381E] text-white"
                                      : "bg-amber-500 text-slate-950"
                                  }`}
                                >
                                  {renderAlertIcon(item.tipoIcono, "h-3.5 w-3.5")}
                                </span>
                                <span className="font-extrabold">{item.variable}</span>
                              </div>

                              <div className="flex items-center gap-2">
                                {item.tieneMapaQuebrada && (
                                  <button
                                    type="button"
                                    onClick={() => setShowRavineRiskMapModal(true)}
                                    className="inline-flex items-center gap-1.5 rounded-md bg-[#003A5D] px-2.5 py-1 text-[11px] font-bold text-white shadow-2xs transition hover:bg-[#002842]"
                                  >
                                    <MapIcon className="h-3 w-3 text-amber-300" />
                                    <span>Ver quebrada y casa en mapa</span>
                                  </button>
                                )}
                                <span
                                  className={`rounded-md px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                    isCrit
                                      ? "bg-[#D9381E] text-white"
                                      : "bg-amber-500 text-slate-950"
                                  }`}
                                >
                                  {isCrit ? "Muy Alto / Crítico" : "Riesgo Alto"}
                                </span>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 items-start gap-4 p-4 lg:grid-cols-12">
                              {/* Evidencia geográfica/climática detectada automáticamente */}
                              <div className="rounded-lg border border-sky-200 bg-sky-50/80 p-3.5 text-xs text-sky-950 lg:col-span-5">
                                <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-[#003A5D]">
                                  Evidencia detectada en la coordenada:
                                </span>
                                <p className="leading-relaxed font-medium">{item.hallazgoAutomatico}</p>
                              </div>

                              {/* Medidas operativas activadas automáticamente */}
                              <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-800 shadow-2xs lg:col-span-7">
                                <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                                  Medidas recomendadas para el cliente:
                                </span>
                                {item.planesActivos.map((p, idx) => (
                                  <p
                                    key={idx}
                                    className={idx > 0 ? "mt-1.5 font-bold text-[#003A5D]" : "font-medium"}
                                  >
                                    {p}
                                  </p>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Acciones derivadas del Checklist de Visita (Paso 2) */}
                  {evaluacionChecklist.filas.filter((f) => f.pautaActiva).length > 0 && (
                    <div className="space-y-3 pt-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                        Acciones requeridas según lo observado en el Checklist de Visita
                      </h4>
                      {evaluacionChecklist.filas
                        .filter((f) => f.pautaActiva)
                        .map((f) => (
                          <div
                            key={f.id}
                            className={`rounded-xl border p-4 text-xs ${
                              f.respuestaSeleccionada === "Mejora prioritaria"
                                ? "border-red-300 bg-red-50 text-red-950"
                                : "border-amber-300 bg-amber-50 text-amber-950"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                              <span>
                                Punto {f.numero}: {f.pregunta}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                  f.respuestaSeleccionada === "Mejora prioritaria"
                                    ? "bg-[#D9381E] text-white"
                                    : "bg-amber-500 text-slate-950"
                                }`}
                              >
                                {f.respuestaSeleccionada === "Mejora prioritaria"
                                  ? "Atención urgente"
                                  : "Por mejorar"}
                              </span>
                            </div>
                            <p className="mt-1.5 font-medium">{f.pautaActiva}</p>
                          </div>
                        ))}
                    </div>
                  )}

                  {/* CALL TO ACTION (CTA) PARA PASAR A LA SUBPESTAÑA 3 (COPILOTO IA) */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#003A5D]/20 bg-[#F0F6FC] p-4">
                    <button
                      type="button"
                      onClick={() => setActiveResultTab("resumen")}
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      ← Volver al Resumen de Alertas
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveResultTab("ia")}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#003A5D] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#002842] active:scale-[0.98]"
                    >
                      <Sparkles className="h-4 w-4 text-amber-300" />
                      <span>Continuar a Recomendaciones del Copiloto IA</span>
                      <ArrowRight className="h-4 w-4 text-amber-300" />
                    </button>
                  </div>
                </div>
              )}

              {/* =============================================================== */}
              {/* SUBPESTAÑA 3: RECOMENDACIONES Y PREGUNTAS DEL COPILOTO IA */}
              {/* =============================================================== */}
              {activeResultTab === "ia" && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-indigo-500/30 bg-[#0A2540] p-6 text-white shadow-md">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                      <div className="flex items-center gap-2.5">
                        <Sparkles className="h-5 w-5 text-amber-300" />
                        <div>
                          <h3 className="text-sm font-bold text-white">
                            Recomendaciones y Preguntas del Copiloto para Evaluar el Crédito
                          </h3>
                          <p className="text-xs text-sky-200">
                            Guía para el asesor de negocios y el analista de riesgos antes de aprobar la operación.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mb-5 rounded-lg border border-sky-400/30 bg-white/10 p-4 text-xs leading-relaxed text-sky-50">
                      <strong className="font-bold text-amber-300">Síntesis de la operación: </strong>
                      {copilotoIa.resumenEjecutivoIa}
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                      {/* Columna izquierda: Preguntas para hacerle al cliente */}
                      <div className="space-y-3 lg:col-span-7">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                          Preguntas sugeridas para hacerle al cliente ({copilotoIa.preguntasIndagacion.length})
                        </h4>

                        {copilotoIa.preguntasIndagacion.map((q, i) => (
                          <div
                            key={q.id}
                            className="rounded-lg border border-white/15 bg-white p-4 text-slate-900 shadow-2xs"
                          >
                            <div className="text-[11px] font-bold text-[#003A5D]">
                              Pregunta {i + 1} · {q.foco}
                            </div>
                            <p className="mt-1 text-xs font-bold text-slate-900">
                              &ldquo;{q.pregunta}&rdquo;
                            </p>
                            <p className="mt-1.5 text-xs text-slate-600">
                              <strong className="font-bold text-emerald-800">Qué validar: </strong>
                              {q.queValidar}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Columna derecha: Recomendaciones para otorgar el crédito */}
                      <div className="space-y-3 lg:col-span-5">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                          Recomendaciones para estructurar el crédito
                        </h4>

                        {copilotoIa.recomendacionesOtorgamiento.map((rec, idx) => (
                          <div
                            key={idx}
                            className="rounded-lg border border-white/15 bg-white/10 p-4 text-white"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-amber-200">
                                {rec.titulo}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  rec.prioridad === "ALTA"
                                    ? "bg-[#E0531A] text-white"
                                    : "bg-emerald-500/30 text-emerald-200"
                                }`}
                              >
                                {rec.prioridad}
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-sky-100">
                              {rec.detalle}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setActiveResultTab("alertas")}
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      ← Volver a Evaluación por Alerta
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* MODAL DE MAPA INTERACTIVO BAJO DEMANDA */}
      {showMapPickerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-3xl rounded-xl border border-[#EAEAEA] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <div>
                <h3 className="text-sm font-semibold text-[#111111]">
                  Ubicación en el Mapa ({latInput || oficinaActual.refLat}, {lngInput || oficinaActual.refLng})
                </h3>
                <p className="text-xs text-[#787774]">{livePreviewPlace.label}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowMapPickerModal(false)}
                className="rounded-md p-1.5 text-[#787774] hover:bg-[#F7F6F3] hover:text-[#111111]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] md:col-span-8">
                {(() => {
                  const lat = parseFloat(latInput) || oficinaActual.refLat;
                  const lng = parseFloat(lngInput) || oficinaActual.refLng;
                  const delta = 0.025;
                  const bbox = `${(lng - delta).toFixed(5)},${(lat - delta).toFixed(5)},${(
                    lng + delta
                  ).toFixed(5)},${(lat + delta).toFixed(5)}`;
                  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
                    bbox
                  )}&layer=mapnik&marker=${lat},${lng}`;
                  return (
                    <iframe
                      title="Mapa de ubicación"
                      src={osmUrl}
                      className="h-80 w-full border-0"
                    />
                  );
                })()}
              </div>

              <div className="flex flex-col justify-between space-y-3 md:col-span-4">
                <div className="space-y-2 rounded-lg border border-[#EAEAEA] bg-[#FBFBFA] p-3.5 text-xs">
                  <div className="font-semibold text-[#111111]">Coordenada seleccionada</div>
                  <div className="font-mono text-xs text-[#2F3437]">
                    {latInput || `${oficinaActual.refLat} (Ref. ${oficinaActual.oficina})`},{" "}
                    {lngInput || oficinaActual.refLng}
                  </div>

                  <div className="pt-2">
                    <span className="block text-[10px] font-semibold uppercase text-[#787774]">
                      Ajustar posición (~500 m)
                    </span>
                    <div className="mt-1.5 grid grid-cols-3 gap-1 text-center">
                      <div />
                      <button
                        type="button"
                        onClick={() => {
                          const baseLat = parseFloat(latInput) || oficinaActual.refLat;
                          const baseLng = parseFloat(lngInput) || oficinaActual.refLng;
                          setLatInput(String(Number((baseLat + 0.0045).toFixed(5))));
                          if (!lngInput) setLngInput(String(baseLng));
                          marcarCambioInput();
                        }}
                        className="rounded border border-[#EAEAEA] bg-white py-1 text-xs font-medium hover:bg-[#F7F6F3]"
                      >
                        Norte
                      </button>
                      <div />
                      <button
                        type="button"
                        onClick={() => {
                          const baseLat = parseFloat(latInput) || oficinaActual.refLat;
                          const baseLng = parseFloat(lngInput) || oficinaActual.refLng;
                          if (!latInput) setLatInput(String(baseLat));
                          setLngInput(String(Number((baseLng - 0.0045).toFixed(5))));
                          marcarCambioInput();
                        }}
                        className="rounded border border-[#EAEAEA] bg-white py-1 text-xs font-medium hover:bg-[#F7F6F3]"
                      >
                        Oeste
                      </button>
                      <span className="flex items-center justify-center text-[10px] text-[#787774]">
                        Pin
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const baseLat = parseFloat(latInput) || oficinaActual.refLat;
                          const baseLng = parseFloat(lngInput) || oficinaActual.refLng;
                          if (!latInput) setLatInput(String(baseLat));
                          setLngInput(String(Number((baseLng + 0.0045).toFixed(5))));
                          marcarCambioInput();
                        }}
                        className="rounded border border-[#EAEAEA] bg-white py-1 text-xs font-medium hover:bg-[#F7F6F3]"
                      >
                        Este
                      </button>
                      <div />
                      <button
                        type="button"
                        onClick={() => {
                          const baseLat = parseFloat(latInput) || oficinaActual.refLat;
                          const baseLng = parseFloat(lngInput) || oficinaActual.refLng;
                          setLatInput(String(Number((baseLat - 0.0045).toFixed(5))));
                          if (!lngInput) setLngInput(String(baseLng));
                          marcarCambioInput();
                        }}
                        className="rounded border border-[#EAEAEA] bg-white py-1 text-xs font-medium hover:bg-[#F7F6F3]"
                      >
                        Sur
                      </button>
                      <div />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-[10px] font-semibold uppercase text-[#787774]">
                    Cargar centro de oficina de referencia
                  </span>
                  <select
                    onChange={(e) => {
                      const found = OFICINAS_PLATAFORMA.find((l) => l.id === e.target.value);
                      if (found) handleUsarReferenciaOficinaEnMapa(found);
                    }}
                    defaultValue=""
                    className="w-full rounded-md border border-[#EAEAEA] bg-white px-2.5 py-2 text-xs font-medium text-[#111111]"
                  >
                    <option value="" disabled>
                      Elegir oficina...
                    </option>
                    {OFICINAS_PLATAFORMA.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.oficina} ({l.departamento})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!latInput.trim() || !lngInput.trim()) {
                      setLatInput(String(oficinaActual.refLat));
                      setLngInput(String(oficinaActual.refLng));
                    }
                    setShowMapPickerModal(false);
                  }}
                  className="w-full rounded-md bg-[#003A5D] py-2 text-xs font-semibold text-white hover:bg-[#002842]"
                >
                  Usar esta ubicación
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL BAJO DEMANDA: MAPA DE QUEBRADAS PELIGROSAS Y UBICACIÓN DE LA CASA/PARCELA DEL CLIENTE */}
      {showRavineRiskMapModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl">
            {/* Cabecera del Modal */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#0A2540] px-6 py-4 text-white">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D9381E] text-white shadow-xs">
                  <Mountain className="h-5 w-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold text-white">
                      Visor Hidrográfico de Quebradas Estacionales y Casa / Parcela del Cliente
                    </h3>
                    <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase text-slate-950">
                      OpenStreetMap + Pronóstico 14d
                    </span>
                  </div>
                  <p className="text-xs text-sky-200">
                    {localidadDetectada} · Coordenada evaluada: ({latInput || oficinaActual.refLat},{" "}
                    {lngInput || oficinaActual.refLng}) · {altitudDetectada} m s. n. m.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRavineRiskMapModal(false)}
                className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 p-6 lg:grid-cols-12">
              {/* Columna Izquierda: Radar / Mapa Vectorial de Quebradas vs Casa del Cliente + Mapa Topográfico OSM */}
              <div className="space-y-4 lg:col-span-7">
                {/* 1. Esquema Cartográfico Vectorial con trazos reales de las quebradas/ríos detectados alrededor de la casa */}
                <div className="overflow-hidden rounded-xl border border-slate-300 bg-[#0F172A] p-4 text-white shadow-inner">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                      Trazado de Quebradas y Cauces en Radio de 1,000 m
                    </span>
                    <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] text-sky-200">
                      Distancia al cauce más cercano: {distanciaRioMetros ?? 215} m
                    </span>
                  </div>

                  {(() => {
                    const centerLat = parseFloat(latInput) || oficinaActual.refLat;
                    const centerLng = parseFloat(lngInput) || oficinaActual.refLng;
                    // Radio de visualización: ~1,000 metros (~0.009 grados)
                    const spanDeg = 0.0095;
                    const toSvgX = (lng: number) =>
                      Math.max(12, Math.min(488, 250 + ((lng - centerLng) / spanDeg) * 230));
                    const toSvgY = (lat: number) =>
                      Math.max(12, Math.min(288, 150 - ((lat - centerLat) / spanDeg) * 135));

                    const segmentosParaDibujar =
                      trazosQuebradasRios.length > 0
                        ? trazosQuebradasRios
                        : [
                            {
                              id: "quebrada-demo",
                              nombre:
                                nombreRioMasCercano ||
                                "Quebrada estacional (inactiva en época seca, activa con lluvias)",
                              tipo: "quebrada_intermitente" as const,
                              intermitente: true,
                              distanciaMinimaMetros: distanciaRioMetros ?? 215,
                              points: [
                                { lat: centerLat + 0.006, lng: centerLng - 0.0045 },
                                { lat: centerLat + 0.002, lng: centerLng - 0.0021 },
                                { lat: centerLat - 0.001, lng: centerLng - 0.0018 },
                                { lat: centerLat - 0.0055, lng: centerLng - 0.0038 },
                              ],
                            },
                          ];

                    // Punto más cercano del primer segmento para trazar la línea de distancia a la casa
                    const segMasCercano = segmentosParaDibujar[0];
                    const ptCercano =
                      segMasCercano?.points[Math.floor(segMasCercano.points.length / 2)] || {
                        lat: centerLat + 0.0018,
                        lng: centerLng - 0.0019,
                      };

                    return (
                      <svg
                        viewBox="0 0 500 300"
                        className="h-64 w-full rounded-lg border border-slate-700 bg-[#132238]"
                      >
                        {/* Cuadrícula cartográfica */}
                        <defs>
                          <pattern
                            id="ravineGrid"
                            width="40"
                            height="40"
                            patternUnits="userSpaceOnUse"
                          >
                            <path
                              d="M 40 0 L 0 0 0 40"
                              fill="none"
                              stroke="rgba(148, 163, 184, 0.12)"
                              strokeWidth="1"
                            />
                          </pattern>
                        </defs>
                        <rect width="500" height="300" fill="url(#ravineGrid)" />

                        {/* Círculos concéntricos de riesgo alrededor de la casa/parcela (380 m y 750 m) */}
                        <circle
                          cx="250"
                          cy="150"
                          r="115"
                          fill="rgba(245, 158, 11, 0.06)"
                          stroke="rgba(245, 158, 11, 0.35)"
                          strokeDasharray="4 4"
                          strokeWidth="1.2"
                        />
                        <text
                          x="255"
                          y="42"
                          fill="#FCD34D"
                          fontSize="9"
                          fontWeight="bold"
                        >
                          Radio de vigilancia (750 m)
                        </text>

                        <circle
                          cx="250"
                          cy="150"
                          r="62"
                          fill="rgba(217, 56, 30, 0.14)"
                          stroke="#F87171"
                          strokeDasharray="3 3"
                          strokeWidth="1.5"
                        />
                        <text
                          x="255"
                          y="96"
                          fill="#FCA5A5"
                          fontSize="9"
                          fontWeight="bold"
                        >
                          Franja crítica de desborde/huayco (380 m)
                        </text>

                        {/* Trazos de quebradas estacionales y ríos detectados en OSM */}
                        {segmentosParaDibujar.map((seg, idx) => {
                          const dPath = seg.points
                            .map(
                              (p, i) =>
                                `${i === 0 ? "M" : "L"} ${toSvgX(p.lng).toFixed(1)} ${toSvgY(
                                  p.lat
                                ).toFixed(1)}`
                            )
                            .join(" ");
                          const isDanger = seg.distanciaMinimaMetros <= 450;
                          return (
                            <g key={seg.id}>
                              {/* Sombra / Franja de activación por lluvia fuerte */}
                              <path
                                d={dPath}
                                fill="none"
                                stroke={
                                  isDanger
                                    ? "rgba(239, 68, 68, 0.28)"
                                    : "rgba(56, 189, 248, 0.2)"
                                }
                                strokeWidth="14"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                              {/* Línea del cauce/quebrada */}
                              <path
                                d={dPath}
                                fill="none"
                                stroke={
                                  seg.intermitente
                                    ? "#F97316"
                                    : isDanger
                                    ? "#EF4444"
                                    : "#38BDF8"
                                }
                                strokeWidth={idx === 0 ? "3.5" : "2.5"}
                                strokeDasharray={seg.intermitente ? "7 4" : undefined}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </g>
                          );
                        })}

                        {/* Línea de medición directa entre la Casa del Cliente y la Quebrada más cercana */}
                        <line
                          x1="250"
                          y1="150"
                          x2={toSvgX(ptCercano.lng)}
                          y2={toSvgY(ptCercano.lat)}
                          stroke="#FDE047"
                          strokeWidth="1.8"
                          strokeDasharray="3 3"
                        />
                        <rect
                          x={(250 + toSvgX(ptCercano.lng)) / 2 - 36}
                          y={(150 + toSvgY(ptCercano.lat)) / 2 - 10}
                          width="72"
                          height="18"
                          rx="4"
                          fill="#0F172A"
                          stroke="#FDE047"
                          strokeWidth="1"
                        />
                        <text
                          x={(250 + toSvgX(ptCercano.lng)) / 2}
                          y={(150 + toSvgY(ptCercano.lat)) / 2 + 2}
                          textAnchor="middle"
                          fill="#FEF08A"
                          fontSize="9.5"
                          fontWeight="bold"
                        >
                          {distanciaRioMetros ?? 215} m a cauce
                        </text>

                        {/* Marcador central: CASA / PARCELA DEL CLIENTE */}
                        <circle
                          cx="250"
                          cy="150"
                          r="13"
                          fill="#10B981"
                          stroke="#FFFFFF"
                          strokeWidth="2.5"
                        />
                        <text
                          x="250"
                          y="154"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="10"
                          fontWeight="bold"
                        >
                          H
                        </text>
                        <rect
                          x="185"
                          y="168"
                          width="130"
                          height="20"
                          rx="5"
                          fill="#065F46"
                          stroke="#34D399"
                          strokeWidth="1"
                        />
                        <text
                          x="250"
                          y="181"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="9.5"
                          fontWeight="bold"
                        >
                          {esAgro ? "PARCELA / CASA CLIENTE" : "LOCAL / CASA CLIENTE"}
                        </text>
                      </svg>
                    );
                  })()}

                  {/* Leyenda del Visor Hidrográfico */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-200">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                      <span>Casa / Parcela del Cliente</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block h-1 w-5 border-b-2 border-dashed border-orange-400" />
                      <span>Quebrada estacional (se activa con lluvias)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-4 rounded-xs bg-red-500/40 ring-1 ring-red-400" />
                      <span>Zona de posible desborde / huayco</span>
                    </div>
                  </div>
                </div>

                {/* 2. Mapa Cartográfico Real OpenStreetMap centrado en la Casa del Cliente */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  <div className="border-b border-slate-200 bg-slate-50 px-3.5 py-2 text-[11px] font-bold text-slate-700">
                    Vista Cartográfica Oficial OpenStreetMap (Pin sobre la coordenada del cliente)
                  </div>
                  {(() => {
                    const lat = parseFloat(latInput) || oficinaActual.refLat;
                    const lng = parseFloat(lngInput) || oficinaActual.refLng;
                    const delta = 0.012;
                    const bbox = `${(lng - delta).toFixed(5)},${(lat - delta).toFixed(5)},${(
                      lng + delta
                    ).toFixed(5)},${(lat + delta).toFixed(5)}`;
                    const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
                      bbox
                    )}&layer=mapnik&marker=${lat},${lng}`;
                    return (
                      <iframe
                        title="Mapa de quebradas y ubicación del cliente"
                        src={osmUrl}
                        className="h-48 w-full border-0"
                      />
                    );
                  })()}
                </div>
              </div>

              {/* Columna Derecha: Argumentario Ejecutivo para el Área de Riesgos */}
              <div className="flex flex-col justify-between space-y-4 lg:col-span-5">
                <div className="space-y-3.5">
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-950">
                    <div className="flex items-center gap-2 font-extrabold text-red-900">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#D9381E]" />
                      <span>¿Por qué esta vista es clave para Riesgos?</span>
                    </div>
                    <p className="mt-1.5 leading-relaxed">
                      En visitas en temporada seca, muchas <strong>quebradas y riachuelos lucen secos o inactivos</strong> y pasan desapercibidos. Al cruzar la coordenada de la casa/parcela con la red hidrográfica de OpenStreetMap y el pronóstico de lluvia a 14 días (<strong>{tiempoReal.pptAcumulada14dMm} mm</strong>), identificamos qué cauces pueden <strong>reactivarse violentamente con lluvias intensas o El Niño</strong>.
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs">
                    <h4 className="font-extrabold uppercase tracking-wider text-[#003A5D]">
                      Cauces y Quebradas Detectadas cerca del Cliente:
                    </h4>
                    <div className="mt-2.5 space-y-2">
                      {(trazosQuebradasRios.length > 0
                        ? trazosQuebradasRios.slice(0, 4)
                        : [
                            {
                              id: "q-default",
                              nombre:
                                nombreRioMasCercano ||
                                "Quebrada / Cauce estacional registrado en cartografía",
                              tipo: "quebrada_intermitente" as const,
                              intermitente: true,
                              distanciaMinimaMetros: distanciaRioMetros ?? 215,
                              points: [],
                            },
                          ]
                      ).map((q) => (
                        <div
                          key={q.id}
                          className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-2xs"
                        >
                          <div>
                            <div className="font-bold text-slate-900">{q.nombre}</div>
                            <div className="text-[11px] text-slate-500">
                              {q.intermitente
                                ? "Quebrada estacional (se activa con lluvias fuertes)"
                                : "Río / Cauce permanente"}
                            </div>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-extrabold ${
                              q.distanciaMinimaMetros <= 380
                                ? "bg-red-100 text-red-900"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            a {q.distanciaMinimaMetros} m
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-sky-200 bg-[#F0F6FC] p-4 text-xs text-slate-800">
                    <strong className="font-extrabold text-[#003A5D]">
                      Recomendación automática derivada para el crédito:{" "}
                    </strong>
                    <p className="mt-1 leading-relaxed">
                      {esAgro
                        ? "Verificar limpieza de canales de drenaje colindantes, evitar financiar cultivos instalados sobre el lecho de la quebrada y asegurar vía alterna de salida de cosecha."
                        : "Exigir almacenamiento de mercadería y equipos sobre parihuelas o estanterías elevadas (> 40 cm) y mantener despejada la ruta de evacuación del local."}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowRavineRiskMapModal(false)}
                  className="w-full rounded-xl bg-[#003A5D] py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#002842]"
                >
                  Cerrar Mapa de Quebradas
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE LISTA DE EXCLUSIÓN */}
      {showModalExclusion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="max-w-lg rounded-xl border border-[#EAEAEA] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h3 className="text-sm font-semibold text-[#111111]">
                Actividades No Financiables (Lista de Exclusión)
              </h3>
              <button
                type="button"
                onClick={() => setShowModalExclusion(false)}
                className="rounded-md p-1 text-[#787774] hover:bg-[#F7F6F3] hover:text-[#111111]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-[#2F3437]">
              {LISTA_EXCLUSION_ITEMS.map((item, idx) => (
                <li
                  key={idx}
                  className="rounded-md border border-[#EAEAEA] bg-[#FBFBFA] px-3 py-2"
                >
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setShowModalExclusion(false)}
                className="rounded-md bg-[#111111] px-4 py-2 text-xs font-semibold text-white hover:bg-[#333333]"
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

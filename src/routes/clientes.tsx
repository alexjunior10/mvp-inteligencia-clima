import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  MapPin,
  Sprout,
  HeartHandshake,
  Store,
  Droplets,
  Snowflake,
  Waves,
  Route as RouteIcon,
  ChevronRight,
  X,
  Sun,
  CloudRain,
  CloudDrizzle,
  ShieldCheck,
  Smartphone,
  LocateFixed,
  Sparkles,
  Check,
  HeartPulse,
  Bug,
  ArrowLeft,
  Search,
} from "lucide-react";
import {
  DEPARTAMENTOS_CLIENTES_ORDEN,
  UBIGEO_CLIENTES_CATALOG,
  type DepartamentoClientes,
  type DistritoCopilotoItem,
} from "../lib/ubigeo-copiloto";
import {
  PRODUCTOS_AGRICOLAS_COPILOTO,
  getProductoAgricolaById,
  type ZonaPilotoSlug,
} from "../lib/productos-agricolas-copiloto";
import {
  getCrianzasOrdenadasPorDepartamento,
  getCrianzaPecuariaById,
  type CrianzaPecuariaId,
} from "../lib/pecuario-clientes";
import { getDatoCuriosoLocalidad } from "../lib/datos-curiosos-localidad";
import {
  esDistritoAimara,
  formatDiaCortoAimara,
  getAfectacionCultivoAimara,
  getConsejoTemperaturaAimara,
  getCrianzaTextosAimara,
  getDatoCuriosoAimara,
  getLluviaDiaAimara,
  getNombreCrianzaAimara,
  getNombreCultivoAimara,
  getPlagasAimara,
  getSaludFamiliarAimara,
  type IdiomaClientes,
} from "../lib/aimara-clientes";
import {
  esDistritoQuechua,
  formatDiaCortoQuechua,
  getAfectacionCultivoQuechua,
  getConsejoTemperaturaQuechua,
  getCrianzaTextosQuechua,
  getDatoCuriosoQuechua,
  getLluviaDiaQuechua,
  getNombreCrianzaQuechua,
  getNombreCultivoQuechua,
  getPlagasQuechua,
  getSaludFamiliarQuechua,
} from "../lib/quechua-clientes";

export const Route = createFileRoute("/clientes")({
  component: PortalClientesPage,
});

type ActividadCliente = "AGRICOLA" | "PECUARIO" | "PYME";
type DetalleModalTipo =
  | null
  | "lluvias"
  | "frio"
  | "rio"
  | "caminos"
  | "plagas"
  | "salud"
  | "zona"
  | "pastos_forraje"
  | "salud_ganado"
  | "cobertizo_terreno"
  | "pyme_local"
  | "seguros_guia"
  | "finanzas_guia";

interface DiaPronosticoCliente {
  fecha: string;
  etiquetaDia: string;
  pptMm: number;
  tmin: number;
  tmax: number;
}

const MENSAJES_CARGA = [
  {
    frase: "En Los Andes caminamos contigo en cada campaña, desde la siembra hasta tu cosecha.",
    consejo: "Consejo: Limpiar tus zanjas antes de la lluvia protege todo tu cultivo.",
    foto: "/images/clientes/asesora-agricultor.jpg",
  },
  {
    frase: "Tu esfuerzo vale mucho: preparamos un aviso claro para cuidar tu chacra, ganado o negocio.",
    consejo: "Consejo: Cuando llueve fuerte, puedes pagar sin viajar usando Yape o Agente.",
    foto: "/images/clientes/asesor-papa.jpg",
  },
  {
    frase: "Cuidar hoy tu parcela o establo evita gastos grandes mañana. En Los Andes estamos contigo.",
    consejo: "Consejo: Sube tus sacos y alimento sobre maderas o tarimas para evitar humedad.",
    foto: "/images/clientes/asesor-celular.jpg",
  },
];

/** Destello floral oficial de 4 pétalos (Manual de Identidad Los Andes p. 24) */
function DestelloLosAndes({ color = "#FFD000", className = "h-5 w-5" }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <polygon points="6,4 14,10 10,14 4,6" fill={color} />
      <polygon points="26,4 28,6 22,14 18,10" fill={color} />
      <polygon points="4,26 10,18 14,22 6,28" fill={color} />
      <polygon points="28,26 26,28 18,22 22,18" fill={color} />
    </svg>
  );
}

function formatDiaCorto(isoDate: string, idx: number): string {
  if (idx === 0) return "Hoy";
  if (idx === 1) return "Mañana";
  try {
    const [y, m, d] = isoDate.split("-").map(Number);
    const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1, 12, 0, 0));
    return new Intl.DateTimeFormat("es-PE", {
      weekday: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(dt);
  } catch {
    return isoDate;
  }
}

function getLluviaDiaSimple(pptMm: number): { label: string; color: string; tipo: "fuerte" | "mod" | "lig" | "seco" } {
  if (pptMm >= 15) return { label: "Lluvia fuerte", color: "text-red-700 bg-red-50 border-red-200", tipo: "fuerte" };
  if (pptMm >= 5) return { label: "Lluvia moderada", color: "text-amber-800 bg-amber-50 border-amber-200", tipo: "mod" };
  if (pptMm >= 1) return { label: "Llovizna", color: "text-sky-800 bg-sky-50 border-sky-200", tipo: "lig" };
  return { label: "Seco / Sol", color: "text-emerald-800 bg-emerald-50 border-emerald-200", tipo: "seco" };
}

function getIconoCrianza(id: CrianzaPecuariaId): string {
  switch (id) {
    case "vacas":
      return "🐄";
    case "queseria":
      return "🧀";
    case "becerros":
      return "🐮";
    case "toros":
      return "🐂";
    case "ovejas":
      return "🐑";
    case "alpacas":
      return "🦙";
    case "chanchos":
      return "🐖";
    case "cuyes":
      return "🐹";
    case "aves":
      return "🐔";
    case "caprinos":
      return "🐐";
    default:
      return "🐄";
  }
}

function getIconoCultivo(id: string): string {
  switch (id) {
    case "papa":
      return "🥔";
    case "arroz":
      return "🌾";
    case "quinua":
      return "🌾";
    case "maiz":
      return "🌽";
    case "platano":
      return "🍌";
    case "cacao":
      return "🍫";
    case "pina":
      return "🍍";
    case "zapallo":
      return "🎃";
    default:
      return "🌱";
  }
}

interface LugarSugerido {
  id: string;
  label: string;
  sublabel: string;
  lat: number;
  lng: number;
}

/** Convierte textos pensados para asesor ("Ver en la visita...", "Preguntar si...", "(confirmar con el cliente...)") en trato directo natural al cliente ("tú"). */
function adaptarTextoParaCliente(texto: string): string {
  return texto
    .replace(/\s*\(confirmar[^)]*\)/gi, "")
    .replace(/^Ver en la visita si\s+/i, "Revisa si ")
    .replace(/^Entrar al cacaotal y ver si el cliente\s+/i, "Revisa tu cacaotal y ")
    .replace(/^Preguntar si ya aporcó alto/i, "Revisa si ya aporcaste alto")
    .replace(/^Preguntar si ya fumigó esta semana contra la rancha y si tiene plata para repetir si sigue lloviendo\.?/i, "Revisa si ya fumigaste esta semana contra la rancha y prevé repetir si sigue lloviendo.")
    .replace(/^Preguntar si ya tiene\s+/i, "Asegura ")
    .replace(/^Preguntar si ya\s+/i, "Revisa si ya ")
    .replace(/^Preguntar si ponen\s+/i, "Pon ")
    .replace(/^Preguntar si vende en\s+/i, "Define si venderás en ")
    .replace(/^Preguntar si corta\s+/i, "Corta ")
    .replace(/^Preguntar cómo saca el arroz en cáscara: si el camino o puente se corta con lluvia, se queda sin vender a tiempo\.?/i, "Planifica cómo sacar tu arroz en cáscara: si el camino o puente se corta con lluvia, podrías retrasar la venta.")
    .replace(/^Preguntar dónde va a trillar y secar\s+/i, "Asegura dónde trillar y secar ")
    .replace(/^Preguntar dónde seca el cacao: si tiene secador o techo para que no se malogre con la lluvia\.?/i, "Asegura dónde secar tu cacao (secador o techo) para que no se malogre con la lluvia.")
    .replace(/^Preguntar dónde\s+/i, "Asegura dónde ")
    .replace(/^Preguntar si\s+/i, "Revisa si ")
    .replace(/^Preguntar cómo\s+/i, "Planifica cómo ")
    .replace(/^Confirmar si tiene\s+/i, "Asegura ")
    .replace(/^Confirmar si el\s+/i, "Revisa si el ")
    .replace(/^Confirmar si la\s+/i, "Revisa si tu ")
    .replace(/^Confirmar si\s+/i, "Revisa si ")
    .replace(/^Confirmar que las fechas de cuota vayan\s+/i, "Procura que tus fechas de cuota vayan ")
    .replace(/^Confirmar que\s+/i, "Revisa que ")
    .replace(/^Confirmar fecha estimada de cosecha y si hay comprador seguro en la zona\.?/i, "Ten clara tu fecha estimada de cosecha y asegura comprador en la zona.")
    .replace(/^Confirmar fecha de venta/i, "Ten presente tu fecha de venta")
    .replace(/^Confirmar edad del cultivo y fecha de venta\.?/i, "Ten clara la edad de tu cultivo y tu fecha de venta.")
    .replace(/^Confirmar transporte seguro y rápido a mercado\.?/i, "Asegura transporte rápido y seguro hacia el mercado.")
    .replace(/^Confirmar aporque y estado sano de las hojas\.?/i, "Revisa el aporque y el estado sano de las hojas.")
    .replace(/^Confirmar\s+/i, "Revisa ")
    .replace(/^Asegurar que las fechas de pago coincidan con el mes en que realmente va a vender los sacos\.?/i, "Recuerda alinear tus fechas de pago con el mes en que realmente venderás tus sacos.")
    .replace(/^Alinear el pago del crédito con la cosecha\.?/i, "Procura alinear el pago de tu crédito con tu cosecha.")
    .replace(/^Verificar zanjas de salida de agua en la chacra\.?/i, "Revisa las zanjas de salida de agua en tu chacra.")
    .replace(/^Verificar que la planta esté\s+/i, "Revisa que tu planta esté ")
    .replace(/^Verificar que el yucal\s+/i, "Revisa que tu yucal ")
    .replace(/^Verificar que\s+/i, "Revisa que ")
    .replace(/^Ver si tiene invernadero, plástico o malla en buen estado \(no roto\)\.?/i, "Revisa que tu invernadero, plástico o malla esté en buen estado (sin roturas).")
    .replace(/^Ver si\s+/i, "Revisa si ")
    .replace(/^Revisar acceso para sacar los sacos\.?/i, "Revisa el acceso para sacar tus sacos.")
    .replace(/^Revisar si\s+/i, "Revisa si ")
    .replace(/^Revisar que\s+/i, "Revisa que ")
    .replace(/\bse queda sin vender\b/gi, "podrías retrasar tu venta")
    .replace(/\by el cliente gasta más\b/gi, "y terminas gastando más")
    .replace(/\bda retorno rápido al productor\b/gi, "da retorno rápido para tu campaña")
    .replace(/\bcuando coseche\b/gi, "cuando coseches")
    .replace(/\bcon el cliente\b/gi, "en tu chacra")
    .replace(/\bel cliente\b/gi, "tú")
    .replace(/\s+\./g, ".")
    .trim();
}

/** Recomendación específica de plagas y hojas según el cultivo elegido (evita mezclar papa con maíz u otros cultivos). */
function getPlagasPorCultivoCliente(
  productoId: string | undefined,
  ctx: { lluviaFuerte: boolean; lluviaModerada: boolean; heladaFuerte: boolean }
): string {
  const hayLluvia = ctx.lluviaFuerte || ctx.lluviaModerada;
  switch (productoId) {
    case "maiz":
      return hayLluvia
        ? "Cómo detectarlo a tiempo: busca hojas amarillentas, con huequitos o bordes comidos por polillitas o gusanitos (en algunas zonas le llaman 'rancha'). Si ves este daño en el cogollo o en las hojas bajas, actúa antes de que avance y refuerza el abonamiento."
        : "Al cambiar de lluvia a sol fuerte, abre suavemente el cogollo del maíz y revisa el envés de las hojas por si hay huequitos o larvas.";
    case "papa":
      return hayLluvia
        ? "Con lluvias seguidas aparecen manchas oscuras y pudrición en las hojas de la papa ('rancha'), y el agua empozada puede malograr las papas bajo tierra."
        : ctx.heladaFuerte
        ? "Después de madrugadas con helada, la hoja de la papa se quema rápido y queda débil frente a hongos y plagas."
        : "Vigila el envés de las hojas de tu papa por si ves manchas oscuras o picaduras cuando cambia de humedad a sol.";
    case "pina":
      return hayLluvia
        ? "Señal clave en lluvia: aunque la piña se vea sana por fuera, los gusanillos pueden entrar y poner negra la pulpa por dentro. Revisa frutos con puntos blandos o plantas amarillas."
        : "Mantén los surcos limpios de maleza y revisa que no queden frutos golpeados o con entradas de insectos.";
    case "arroz":
      return hayLluvia
        ? "En arroz, el exceso de lluvia sin desfogue pudre la raíz y facilita hongos en las hojas; regula la salida de agua de tu poza."
        : "Vigila manchas en las hojas y asegura el agua justa de riego sin dejar la poza completamente seca en floración.";
    case "habas":
    case "arveja":
    case "frijol":
      return hayLluvia
        ? "Con tanta humedad aparecen manchas oscuras en hojas y vainas que hacen caer la flor y reducen el llenado del grano."
        : ctx.heladaFuerte
        ? "La helada fuerte o granizo quema las flores tiernas; revisa las matas al amanecer y fortalece la planta."
        : "Revisa las hojas bajas por si aparecen manchas o insectos comiendo los brotes nuevos.";
    case "quinua":
      return hayLluvia
        ? "Si llueve demasiado seguido, la panoja de la quinua puede mancharse con hongos; asegura buen desagüe en tu parcela."
        : "Revisa las hojas y panojas en la mañana para detectar gusanos o pulgones a tiempo.";
    default:
      return hayLluvia
        ? "Con varios días seguidos de lluvia y humedad salen manchas oscuras, hongos o huequitos en las hojas de tus plantas."
        : "Con cambios de frío a sol revisa debajo de las hojas por si aparecen insectos, manchas o brotes amarillentos.";
  }
}

function PortalClientesPage() {
  const defaultDist =
    UBIGEO_CLIENTES_CATALOG.find((d) => d.id === "ayaviri-puno") || UBIGEO_CLIENTES_CATALOG[0]!;

  const [paso, setPaso] = useState<"onboarding" | "cargando" | "resultado">("onboarding");
  const [pasoOnboarding, setPasoOnboarding] = useState<1 | 2 | 3>(1);
  const [departamentoSel, setDepartamentoSel] = useState<DepartamentoClientes>("Puno");
  const [distritoId, setDistritoId] = useState<string>(defaultDist.id);
  const [caserioQuery, setCaserioQuery] = useState("");
  const [caserioSugerencias, setCaserioSugerencias] = useState<LugarSugerido[]>([]);
  const [caserioSel, setCaserioSel] = useState<LugarSugerido | null>(null);
  const [buscandoCaserio, setBuscandoCaserio] = useState(false);

  const [actividad, setActividad] = useState<ActividadCliente>("PECUARIO");
  const [idioma, setIdioma] = useState<IdiomaClientes>("es");
  const [productoId, setProductoId] = useState<string>("papa");
  const [crianzaId, setCrianzaId] = useState<CrianzaPecuariaId>("vacas");
  const [crianzasSeleccionadas, setCrianzasSeleccionadas] = useState<CrianzaPecuariaId[]>(["vacas"]);
  const [usarGps, setUsarGps] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsMsg, setGpsMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [msgIdx, setMsgIdx] = useState(0);
  const [progreso, setProgreso] = useState(25);
  const [resultado, setResultado] = useState<any>(null);
  const [pronostico7d, setPronostico7d] = useState<DiaPronosticoCliente[]>([]);
  const [detalleModal, setDetalleModal] = useState<DetalleModalTipo>(null);
  const [modalAsesoria, setModalAsesoria] = useState(false);
  const [leadNombre, setLeadNombre] = useState("");
  const [leadTelefono, setLeadTelefono] = useState("");
  const [leadMotivo, setLeadMotivo] = useState<"pago" | "cosecha" | "ambos">("ambos");
  const [leadMensaje, setLeadMensaje] = useState("");
  const [leadError, setLeadError] = useState<string | null>(null);
  const [leadEnviado, setLeadEnviado] = useState(false);
  const [leadConsentimiento, setLeadConsentimiento] = useState(true);
  const [leadEnviando, setLeadEnviando] = useState(false);

  const getClienteDeviceId = () => {
    try {
      const key = "los_andes_cliente_device_id";
      let id = localStorage.getItem(key);
      if (!id) {
        id = `cli_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
        localStorage.setItem(key, id);
      }
      return id;
    } catch {
      return "cli_anon";
    }
  };

  const trackEventoCliente = (
    accion: "consulta" | "modal" | "cta_credito" | "cta_seguro" | "solicitud_asesoria",
    extra?: Record<string, unknown>
  ) => {
    const latActual =
      usarGps && gpsCoords ? gpsCoords.lat : caserioSel ? caserioSel.lat : distritoActual.lat;
    const lngActual =
      usarGps && gpsCoords ? gpsCoords.lng : caserioSel ? caserioSel.lng : distritoActual.lng;
    const prodActual =
      actividad === "AGRICOLA"
        ? getProductoAgricolaById(productoId)?.nombre || null
        : actividad === "PECUARIO"
        ? getCrianzaPecuariaById(crianzaId)?.nombre || null
        : null;
    const payload = {
      accion,
      deviceId: getClienteDeviceId(),
      departamento: distritoActual.departamento,
      provincia: distritoActual.provincia,
      distrito: distritoActual.distrito,
      caserio: caserioSel?.label || null,
      actividad,
      producto: prodActual,
      idioma: esAimara ? "ay" : esQuechua ? "qu" : "es",
      lat: latActual,
      lng: lngActual,
      modoUbicacion: usarGps ? "gps" : caserioSel ? "coordenada" : "distrito",
      ...extra,
    };
    return fetch("/api/v1/clientes/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => null);
  };

  useEffect(() => {
    if (detalleModal && paso === "resultado") {
      void trackEventoCliente("modal", { modalTipo: detalleModal });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detalleModal]);

  const distritosDepartamento = useMemo(
    () => UBIGEO_CLIENTES_CATALOG.filter((d) => d.departamento === departamentoSel),
    [departamentoSel]
  );

  const distritoActual: DistritoCopilotoItem = useMemo(
    () => distritosDepartamento.find((d) => d.id === distritoId) || distritosDepartamento[0] || defaultDist,
    [distritosDepartamento, distritoId, defaultDist]
  );

  useEffect(() => {
    if (distritosDepartamento.length > 0 && !distritosDepartamento.some((d) => d.id === distritoId)) {
      setDistritoId(distritosDepartamento[0]!.id);
      setCaserioSel(null);
      setCaserioQuery("");
    }
  }, [distritosDepartamento, distritoId]);

  const tieneAimara = esDistritoAimara(distritoActual.id) || distritoActual.id === "puno-puno";
  const tieneQuechua = esDistritoQuechua(distritoActual.id);
  const tieneIdiomaOriginario = tieneAimara || tieneQuechua;
  const esAimara = tieneAimara && idioma === "ay";
  const esQuechua = tieneQuechua && idioma === "qu";
  const tx = (esText: string, ayText: string, quText: string) =>
    esAimara ? ayText : esQuechua ? quText : esText;

  useEffect(() => {
    if (idioma === "ay" && !tieneAimara) {
      setIdioma("es");
    } else if (idioma === "qu" && !tieneQuechua) {
      setIdioma("es");
    }
  }, [idioma, tieneAimara, tieneQuechua]);

  const esSelvaAlta =
    distritoActual.id === "jaen-cajamarca" ||
    distritoActual.id === "chanchamayo-junin" ||
    distritoActual.id === "oxapampa-pasco" ||
    distritoActual.id === "villa-rica-pasco";

  const esCuscoAlto =
    distritoActual.id === "espinar-cusco" ||
    distritoActual.id === "santo-tomas-cusco" ||
    distritoActual.id === "sicuani-cusco";

  const zonaSlug: ZonaPilotoSlug = useMemo(() => {
    if (departamentoSel === "Lambayeque" || esSelvaAlta) return "aucayacu";
    if (departamentoSel === "Puno" || esCuscoAlto) return "morochucos";
    return "panao";
  }, [departamentoSel, esSelvaAlta, esCuscoAlto]);

  const productosZona = useMemo(() => {
    const ids =
      departamentoSel === "Lambayeque"
        ? ["arroz", "maiz", "frijol", "platano", "zapallo"]
        : esSelvaAlta
        ? ["platano", "cacao", "pina", "maiz", "arroz", "frijol"]
        : departamentoSel === "Puno" || esCuscoAlto
        ? ["papa", "quinua", "habas"]
        : departamentoSel === "Cusco"
        ? ["papa", "maiz", "habas", "arveja", "quinua"]
        : ["papa", "maiz", "arveja", "habas", "frijol", "zapallo"];

    return ids
      .map((id) => PRODUCTOS_AGRICOLAS_COPILOTO.find((p) => p.id === id))
      .filter((p): p is (typeof PRODUCTOS_AGRICOLAS_COPILOTO)[number] => Boolean(p));
  }, [departamentoSel, esSelvaAlta, esCuscoAlto]);
  const crianzasZona = useMemo(
    () => getCrianzasOrdenadasPorDepartamento(departamentoSel, distritoActual.id),
    [departamentoSel, distritoActual.id]
  );

  useEffect(() => {
    const q = caserioQuery.trim();
    if (q.length < 2 || (caserioSel && q === caserioSel.label)) {
      setCaserioSugerencias([]);
      return;
    }
    const timer = setTimeout(async () => {
      setBuscandoCaserio(true);
      try {
        const ctx = `${distritoActual.distrito}, ${departamentoSel}`;
        const res = await fetch(
          `/api/v1/copiloto/geocode?q=${encodeURIComponent(q)}&context=${encodeURIComponent(ctx)}`
        );
        const json = await res.json();
        setCaserioSugerencias(Array.isArray(json?.results) ? json.results.slice(0, 5) : []);
      } catch {
        setCaserioSugerencias([]);
      } finally {
        setBuscandoCaserio(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [caserioQuery, caserioSel, distritoActual.distrito, departamentoSel]);

  useEffect(() => {
    if (productosZona.length > 0 && !productosZona.some((p) => p.id === productoId)) {
      setProductoId(productosZona[0]!.id);
    }
  }, [productosZona, productoId]);

  useEffect(() => {
    if (crianzasZona.length > 0) {
      const validIds = new Set(crianzasZona.map((c) => c.id));
      if (!validIds.has(crianzaId)) {
        setCrianzaId(crianzasZona[0]!.id);
      }
      setCrianzasSeleccionadas((prev) => {
        const filtered = prev.filter((id) => validIds.has(id));
        return filtered.length > 0 ? filtered : [crianzasZona[0]!.id];
      });
    }
  }, [crianzasZona, crianzaId]);

  useEffect(() => {
    if (paso !== "cargando") return;
    setProgreso(12);
    const t1 = setInterval(() => {
      setProgreso((p) => (p < 92 ? p + 7 : p));
    }, 450);
    const t2 = setInterval(() => {
      setMsgIdx((i) => (i + 1) % MENSAJES_CARGA.length);
    }, 2100);
    return () => {
      clearInterval(t1);
      clearInterval(t2);
    };
  }, [paso]);

  const handleUsarGps = () => {
    if (!navigator.geolocation) {
      setGpsMsg(
        tx(
          "Tu navegador no permite ubicación automática. Elige tu distrito abajo.",
          "Celularamax janiw GPS katuqkiti. Aynachan markam ajllim.",
          "Celularniykiqa manam GPS hap'inchu. Uraypi llaqtaykita akllay."
        )
      );
      return;
    }
    setGpsMsg(tx("Buscando tu ubicación...", "Chiqam thaqhaskiwa...", "Maypi kasqaykita maskhachkan..."));
    const onSuccess = (pos: GeolocationPosition) => {
      setGpsCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      setUsarGps(true);
      setGpsMsg(tx("¡Listo! Ubicación detectada.", "¡Waliki! Chiqamax uñjatawa.", "¡Allinmi! Llaqtayki tarisqañam."));
    };
    const onFallbackError = (err: GeolocationPositionError) => {
      if (err.code === 1) {
        setGpsMsg(
          tx(
            "Permiso de ubicación bloqueado. Actívalo en el candado del navegador o elige tu distrito.",
            "GPS jist'antatawa. Navegadoran jist'aram jan ukax markam ajllim.",
            "GPS wisq'asqam kachkan. Navegadorpi kichariy utaq uraypi llaqtaykita akllay."
          )
        );
      } else {
        setGpsMsg(
          tx(
            "No se pudo detectar ubicación automática (en PC requiere Ubicación de Windows). Elige tu distrito en la lista.",
            "Janiw GPS katuqkiti. Aynacha listat markam ajllim.",
            "Manam GPS tarinchu. Uray listapi llaqtaykita akllay."
          )
        );
      }
    };
    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (err) => {
        if (err.code === 1) {
          onFallbackError(err);
          return;
        }
        // En PC/laptop sin chip GPS, reintentar con ubicación aproximada (Wi-Fi/IP)
        navigator.geolocation.getCurrentPosition(onSuccess, onFallbackError, {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 60000,
        });
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const consultarClimaCliente = async () => {
    setErrorMsg(null);
    setPaso("cargando");
    const lat =
      usarGps && gpsCoords
        ? gpsCoords.lat
        : caserioSel
        ? caserioSel.lat
        : distritoActual.lat;
    const lng =
      usarGps && gpsCoords
        ? gpsCoords.lng
        : caserioSel
        ? caserioSel.lng
        : distritoActual.lng;
    const startTs = Date.now();

    try {
      const evalPromise = fetch("/api/v1/copiloto/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat,
          lng,
          modoUbicacion: usarGps ? "gps" : caserioSel ? "coordenada" : "distrito",
          departamentoSeleccionado: usarGps || caserioSel ? undefined : distritoActual.departamento,
          provinciaSeleccionada: usarGps || caserioSel ? undefined : distritoActual.provincia,
          distritoSeleccionado: usarGps || caserioSel ? undefined : distritoActual.distrito,
          ruta: actividad === "PYME" ? "PYME" : "AGROPECUARIO",
          subtipoAgro: actividad === "PYME" ? undefined : actividad,
          giroLabel:
            actividad === "AGRICOLA"
              ? "Chacra / Cultivos"
              : actividad === "PECUARIO"
              ? "Ganado / Crianza"
              : "Tienda / Negocio",
        }),
      }).then((r) => r.json());

      const meteoPromise = fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&forecast_days=7&timezone=America/Lima`
      )
        .then((r) => r.json())
        .catch(() => null);

      const [evalJson, meteoJson] = await Promise.all([evalPromise, meteoPromise]);

      // Pausa de 5.5s para que el cliente alcance a leer con calma el "¿Sabías que...?" y el consejo
      const elapsed = Date.now() - startTs;
      if (elapsed < 5500) {
        await new Promise((r) => setTimeout(r, 5500 - elapsed));
      }

      if (!evalJson?.validacionGeografica?.permitido) {
        setErrorMsg(
          evalJson?.validacionGeografica?.mensaje ||
            "Por ahora solo cubrimos zonas seleccionadas de piloto. Elige un distrito de la lista."
        );
        setPaso("onboarding");
        return;
      }

      const days: DiaPronosticoCliente[] = [];
      if (Array.isArray(meteoJson?.daily?.time)) {
        for (let i = 0; i < Math.min(7, meteoJson.daily.time.length); i++) {
          days.push({
            fecha: meteoJson.daily.time[i],
            etiquetaDia: formatDiaCorto(meteoJson.daily.time[i], i),
            pptMm: Number(meteoJson.daily.precipitation_sum?.[i] ?? 0),
            tmin: Number(meteoJson.daily.temperature_2m_min?.[i] ?? 8),
            tmax: Number(meteoJson.daily.temperature_2m_max?.[i] ?? 18),
          });
        }
      }
      setPronostico7d(days);
      setResultado(evalJson);
      setProgreso(100);
      setPaso("resultado");
      void trackEventoCliente("consulta");
    } catch {
      setErrorMsg("Hubo un problema de conexión. Intenta nuevamente en unos segundos.");
      setPaso("onboarding");
    }
  };

  const tc = resultado?.territorioYClima;
  const tel = resultado?.telemetriaTiempoReal;
  const geo = resultado?.validacionGeografica;
  const productoSel = actividad === "AGRICOLA" ? getProductoAgricolaById(productoId) : null;
  const crianzaSel = actividad === "PECUARIO" ? getCrianzaPecuariaById(crianzaId) : null;

  // Niveles simples para las 4 tarjetas macro
  const lluviaFuerte = Boolean(tel?.pptAcumulada14dMm >= 80 || tc?.inundacion === "Crítica");
  const lluviaMod = !lluviaFuerte && Boolean(tel?.pptAcumulada14dMm >= 35 || tc?.inundacion === "Alta");
  const heladaFuerte = Boolean(tc?.heladas === "Crítica" || (tel?.tminPronostico14d ?? 10) <= 0);
  const nocheFria = !heladaFuerte && Boolean(tc?.heladas === "Alta" || (tel?.tminPronostico14d ?? 10) <= 4);
  const rioCerca = tc?.huayco === "Crítica";
  const rioMedio = !rioCerca && tc?.huayco === "Alta";
  const caminoDificil = tc?.accesoRutas === "Crítico";
  const caminoRural = !caminoDificil && (tc?.accesoRutas === "Alta" || tc?.accesoRutas === "Moderado");

  const mesActual = new Date().getMonth() + 1;
  const climaCtx = tc
    ? {
        lluviaFuerte,
        lluviaModerada: lluviaMod,
        helada: heladaFuerte,
        frio: nocheFria,
        cercaRio: (tc.distanciaRioMetros ?? 9999) <= 380,
      }
    : null;
  const afectacionProd =
    productoSel && climaCtx
      ? productoSel.getAfectacionSimple({
          zona: zonaSlug,
          ...climaCtx,
        })
      : null;
  const afectacionProdAimara =
    esAimara && productoSel && climaCtx
      ? getAfectacionCultivoAimara(productoSel.id, climaCtx, mesActual)
      : null;
  const afectacionProdQuechua =
    esQuechua && productoSel && climaCtx
      ? getAfectacionCultivoQuechua(productoSel.id, climaCtx, mesActual)
      : null;
  const afectacionProdTrad = afectacionProdAimara || afectacionProdQuechua;
  const resumenPecuario =
    crianzaSel && climaCtx ? crianzaSel.getResumenClima(climaCtx) : null;
  const textosPecuarioAimara =
    esAimara && crianzaSel && climaCtx
      ? getCrianzaTextosAimara(crianzaSel.id, climaCtx)
      : null;
  const textosPecuarioQuechua =
    esQuechua && crianzaSel && climaCtx
      ? getCrianzaTextosQuechua(crianzaSel.id, climaCtx)
      : null;
  const textosPecuarioTrad = textosPecuarioAimara || textosPecuarioQuechua;

  const tituloZona = caserioSel
    ? `${caserioSel.label} · ${distritoActual.departamento}`
    : geo?.distritoDetectado && geo?.departamentoDetectado
    ? `${geo.distritoDetectado} · ${geo.departamentoDetectado}`
    : `${distritoActual.distrito.split(" (")[0]} · ${distritoActual.departamento}`;

  // =========================================================================
  // PANTALLA 1: ONBOARDING CON STORYTELLING PASO A PASO (AVATAR AYNI)
  // =========================================================================
  if (paso === "onboarding") {
    const lugarCorto = caserioSel
      ? caserioSel.label
      : distritoActual.distrito.split(" (")[0];

    const mensajeAyni =
      pasoOnboarding === 1
        ? tx(
            "¡Hola! Soy Ayni, tu guía del clima en Los Andes. ¿Dónde trabajas hoy?",
            "¡Kamisaraki, jilata, kullaka! Nayax Aynïtwa, Los Andes pacha yanapirima. ¿Kawkinkir markansa irnaqta?",
            "¡Allillanchu, masillay! Ñuqaqa Ayni kani, Los Andes pacha yanapaqniki. ¿May llaqtapitaq llamk'anki?"
          )
        : pasoOnboarding === 2
        ? tx(
            `¡Qué buena tierra es ${lugarCorto}! Cuéntame, ¿qué trabajas allá?`,
            `¡Suma uraqiw ${lugarCorto} markaxa! Sapxita, ¿kunsa ukan irnaqta?`,
            `¡Sumaq hallp'am ${lugarCorto} llaqtaqa! Willaway, ¿imatataq chaypi llamk'anki?`
          )
        : actividad === "PECUARIO"
        ? tx(
            `¡Excelente! ¿Qué animal crías, produces o vendes en ${lugarCorto}?`,
            `¡Wali askiwa! ¿Kuna uywsa ${lugarCorto} markan uywta jan ukax aljta?`,
            `¡Ancha allinmi! ¿Ima uywatataq ${lugarCorto} llaqtapi uywanki utaq rantikunki?`
          )
        : tx(
            `¡Excelente! ¿Qué cultivo principal trabajas en ${lugarCorto}?`,
            `¡Wali askiwa! ¿Kuna nayrïr yapusa ${lugarCorto} markan yapuchta?`,
            `¡Ancha allinmi! ¿Ima hatun chakratataq ${lugarCorto} llaqtapi yapunki?`
          );

    const toggleCrianza = (id: CrianzaPecuariaId) => {
      setCrianzasSeleccionadas((prev) => {
        const exists = prev.includes(id);
        let next: CrianzaPecuariaId[];
        if (exists) {
          next = prev.length > 1 ? prev.filter((x) => x !== id) : prev;
        } else {
          next = [...prev, id];
        }
        setCrianzaId(next[0]!);
        return next;
      });
    };

    return (
      <div className="flex min-h-screen flex-col bg-[#E6F4FB] pb-5 text-[#131927]">
        <header className="border-b-4 border-b-[#00C8FF] bg-[#003462] text-white shadow-sm">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <img
                src="/images/clientes/ayni-avatar.jpg"
                alt="Ayni Climático"
                className="h-11 w-11 shrink-0 rounded-full border-2 border-[#00C8FF] bg-[#E0F7FF] object-cover"
              />
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#00C8FF]">
                  <DestelloLosAndes color="#FFD000" className="h-4 w-4 shrink-0" />
                  <span>Los Andes · Ayni Climático</span>
                </div>
                <h1 className="mt-0.5 text-base font-extrabold leading-tight sm:text-xl">
                  {tx(
                    "Tu aviso semanal de clima",
                    "Paqallqu urutaki pacha yatiyäwima",
                    "Qanchis p'unchaypaq pacha willakuyniyki"
                  )}
                </h1>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-extrabold text-[#FFD000]">
              {tx(
                `Paso ${pasoOnboarding} de 3`,
                `${pasoOnboarding} / 3 t'aqa`,
                `${pasoOnboarding} / 3 t'aqa`
              )}
            </span>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-start gap-4 px-4 pt-4">
          <div className="space-y-4">
          {/* BARRA DE PROGRESO */}
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={`h-2 rounded-full transition-all ${
                  step <= pasoOnboarding ? "bg-[#003462]" : "bg-sky-200/80"
                }`}
              />
            ))}
          </div>

          {/* SALUDO Y BOTÓN DE IDIOMA (SEGÚN LENGUA PREDOMINANTE DE LA ZONA: QUECHUA COLLAO O AIMARA) */}
          {tieneIdiomaOriginario && (
            <div className="rounded-2xl border-2 border-[#FFD000] bg-white p-3.5 shadow-sm">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-black text-[#003462] sm:text-sm">
                    <DestelloLosAndes color="#00C8FF" className="h-4 w-4 shrink-0" />
                    <span>
                      {tieneQuechua && tieneAimara
                        ? "¡Allillanchu! · ¡Kamisaraki! · ¡Hola!"
                        : tieneAimara
                        ? "¡Kamisaraki, jilata / kullaka! · ¡Hola!"
                        : "¡Allillanchu, masillay! · ¡Hola!"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-semibold text-slate-600">
                    {tx(
                      tieneQuechua && tieneAimara
                        ? `En ${lugarCorto} te saludamos en quechua y aimara. Elige tu idioma:`
                        : tieneAimara
                        ? `En ${lugarCorto} también te saludamos en aimara. Elige tu idioma:`
                        : `En ${lugarCorto} también te saludamos en quechua. Elige tu idioma:`,
                      `${lugarCorto} markataki arum ajllim (elige tu idioma):`,
                      `${lugarCorto} llaqtapaq simiykita akllay (elige tu idioma):`
                    )}
                  </p>
                </div>
                <div
                  className={`grid gap-1.5 rounded-xl bg-slate-100 p-1 ${
                    tieneQuechua && tieneAimara
                      ? "grid-cols-3 sm:w-80"
                      : "grid-cols-2 sm:w-64"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setIdioma("es")}
                    className={`rounded-lg px-2.5 py-2 text-xs font-extrabold transition ${
                      idioma === "es"
                        ? "bg-[#003462] text-[#FFD000] shadow-2xs"
                        : "text-slate-700 hover:bg-white/70"
                    }`}
                  >
                    {tieneQuechua && tieneAimara ? "Castellano" : "Hola · Castellano"}
                  </button>
                  {tieneQuechua && (
                    <button
                      type="button"
                      onClick={() => setIdioma("qu")}
                      className={`rounded-lg px-2.5 py-2 text-xs font-extrabold transition ${
                        esQuechua
                          ? "bg-[#003462] text-[#FFD000] shadow-2xs"
                          : "text-slate-700 hover:bg-white/70"
                      }`}
                    >
                      {tieneQuechua && tieneAimara ? "Quechua" : "Allillanchu · Quechua"}
                    </button>
                  )}
                  {tieneAimara && (
                    <button
                      type="button"
                      onClick={() => setIdioma("ay")}
                      className={`rounded-lg px-2.5 py-2 text-xs font-extrabold transition ${
                        esAimara
                          ? "bg-[#003462] text-[#FFD000] shadow-2xs"
                          : "text-slate-700 hover:bg-white/70"
                      }`}
                    >
                      {tieneQuechua && tieneAimara ? "Aimara" : "Kamisaraki · Aimara"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TARJETA HERO DE AYNI (CON FOTO DE CAMPO Y BURBUJA CÁLIDA) */}
          <div className="overflow-hidden rounded-2xl border border-[#00C8FF]/70 bg-gradient-to-r from-[#003462] via-[#00457C] to-[#005B9E] p-4 text-white shadow-sm">
            <div className="flex items-center gap-3.5">
              <img
                src="/images/clientes/ayni-avatar.jpg"
                alt="Ayni Climático"
                className="h-16 w-16 shrink-0 rounded-full border-2 border-[#FFD000] bg-[#E0F7FF] object-cover shadow-md sm:h-18 sm:w-18"
              />
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD000] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#003462]">
                  <DestelloLosAndes color="#003462" className="h-3 w-3" />
                  <span>
                    {tx(
                      "Ayni · Tu guía del clima",
                      "Ayni · Pacha yanapirima",
                      "Ayni · Pacha yanapaqniki"
                    )}
                  </span>
                </span>
                <p className="text-sm font-extrabold leading-snug text-white sm:text-base">
                  {mensajeAyni}
                </p>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-950">
              {errorMsg}
            </div>
          )}

          {/* PASO 1: UBICACIÓN */}
          {pasoOnboarding === 1 && (
            <>
              <section className="overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-sm">
                <div className="h-1.5 w-full bg-[#00C8FF]" />
                <div className="p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#003462] text-xs font-black text-[#FFD000]">
                      1
                    </span>
                    <span className="text-sm font-extrabold text-[#003462]">
                      {tx("Elige tu zona", "Markam ajllim", "Llaqtaykita akllay")}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleUsarGps}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition ${
                      usarGps
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : "border-sky-300 bg-sky-50 text-[#003462] hover:bg-sky-100"
                    }`}
                  >
                    <LocateFixed className="h-3.5 w-3.5" />
                    <span>
                      {usarGps
                        ? tx("GPS listo", "GPS walikiwa", "GPS allinñam")
                        : tx("Usar mi GPS", "GPS uñjaña", "GPS hap'ichiy")}
                    </span>
                  </button>
                </div>
                {gpsMsg && <p className="mt-1.5 text-right text-[11px] font-semibold text-sky-800">{gpsMsg}</p>}

                {/* 6 DEPARTAMENTOS EN 2 FILAS COMPACTAS */}
                <div className="mt-3 grid grid-cols-3 gap-1.5">
                  {DEPARTAMENTOS_CLIENTES_ORDEN.map((dep) => {
                    const active = departamentoSel === dep;
                    return (
                      <button
                        key={dep}
                        type="button"
                        onClick={() => {
                          setDepartamentoSel(dep);
                          setUsarGps(false);
                          setGpsMsg(null);
                        }}
                        className={`rounded-xl border px-1.5 py-2.5 text-[11px] font-extrabold transition sm:px-2 sm:text-xs ${
                          active
                            ? "border-[#003462] bg-[#003462] text-[#FFD000] shadow-2xs"
                            : "border-[#DBDCDF] bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {dep}
                      </button>
                    );
                  })}
                </div>

                {/* DISTRITO CON PROVINCIA */}
                <div className="mt-3">
                  <select
                    value={distritoActual.id}
                    onChange={(e) => {
                      setDistritoId(e.target.value);
                      setCaserioSel(null);
                      setCaserioQuery("");
                      setUsarGps(false);
                      setGpsMsg(null);
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm font-bold text-[#131927] focus:border-[#003462] focus:outline-none"
                  >
                    {distritosDepartamento.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.distrito} (Prov. {d.provincia})
                        {d.id === "puno-puno"
                          ? " · Castellano / Quechua / Aimara"
                          : esDistritoAimara(d.id)
                          ? " · Castellano / Aimara"
                          : esDistritoQuechua(d.id)
                          ? " · Castellano / Quechua"
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {/* BUSCADOR OPCIONAL DE CASERÍO / ANEXO / BARRIO */}
                <div className="relative mt-2.5">
                  <div className="flex items-center gap-2 rounded-xl border border-[#DBDCDF] bg-slate-50 px-3 py-2.5 focus-within:border-[#003462] focus-within:bg-white">
                    <Search className="h-4 w-4 shrink-0 text-slate-400" />
                    <input
                      type="text"
                      value={caserioQuery}
                      onChange={(e) => {
                        setCaserioQuery(e.target.value);
                        setCaserioSel(null);
                        setUsarGps(false);
                      }}
                      placeholder={tx(
                        "Escribe tu caserío, anexo o barrio (opcional)",
                        "Ayllum, kumunidadam jan ukax barriom qillqt'am (munasax)",
                        "Aylluykita, comunidadniykita utaq barrioykita qillqay (munaspaqa)"
                      )}
                      className="w-full bg-transparent text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none"
                    />
                    {caserioQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setCaserioQuery("");
                          setCaserioSel(null);
                          setCaserioSugerencias([]);
                        }}
                        className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  {buscandoCaserio && (
                    <p className="mt-1 text-[11px] text-slate-500">
                      {tx(
                        `Buscando en ${departamentoSel}...`,
                        `${departamentoSel} markan thaqhaskiwa...`,
                        `${departamentoSel} suyupi maskhachkan...`
                      )}
                    </p>
                  )}
                  {caserioSugerencias.length > 0 && (
                    <ul className="mt-1 max-h-40 overflow-y-auto rounded-xl border border-[#DBDCDF] bg-white shadow-md">
                      {caserioSugerencias.map((sug) => (
                        <li key={sug.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setCaserioSel(sug);
                              setCaserioQuery(sug.label);
                              setCaserioSugerencias([]);
                              setUsarGps(false);
                            }}
                            className="flex w-full items-start gap-2 border-b border-slate-100 px-3 py-2 text-left text-xs hover:bg-sky-50 last:border-b-0"
                          >
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#003462]" />
                            <div>
                              <div className="font-bold text-[#131927]">{sug.label}</div>
                              {sug.sublabel && <div className="text-[10px] text-slate-500">{sug.sublabel}</div>}
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                </div>
              </section>

              <button
                type="button"
                onClick={() => setPasoOnboarding(2)}
                className="hidden"
              />
            </>
          )}

          {/* PASO 2: ACTIVIDAD CON FOTOS REALES */}
          {pasoOnboarding === 2 && (
            <>
              <section className="overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-sm">
                <div className="h-1.5 w-full bg-[#00C8FF]" />
                <div className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#003462] text-xs font-black text-[#FFD000]">
                      2
                    </span>
                    <span className="text-sm font-extrabold text-[#003462]">
                      {tx("¿Qué trabajas?", "¿Kunsa irnaqta?", "¿Imatataq llamk'anki?")}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPasoOnboarding(1)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#003462] hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{tx("Atrás", "Kutt'aña", "Kutiy")}</span>
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2.5">
                  {(
                    [
                      {
                        id: "AGRICOLA",
                        label: tx("Chacra / Cultivos", "Yapu / Yapuchäwi", "Chakra / Yapuy"),
                        foto: "/images/clientes/chacra-cultivos.jpg",
                        pos: "object-center",
                      },
                      {
                        id: "PECUARIO",
                        label: tx("Ganado / Crianza", "Uywa / Uywachäwi", "Uywa / Uyway"),
                        foto: "/images/clientes/pecuario-vacas.jpg",
                        pos: "object-center",
                      },
                      {
                        id: "PYME",
                        label: tx("Tienda / Negocio", "Qhatu / Aljañ uta", "Qhatu / Rantikuna"),
                        foto: "/images/clientes/asesor-pyme.jpg",
                        pos: "object-[center_15%]",
                      },
                    ] as const
                  ).map((item) => {
                    const active = actividad === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActividad(item.id);
                          if (item.id !== "PYME") {
                            setPasoOnboarding(3);
                          }
                        }}
                        className={`flex flex-col items-center gap-2 rounded-xl border-2 p-2 text-center transition ${
                          active
                            ? "border-[#FFD000] bg-[#003462] text-white shadow-sm"
                            : "border-[#DBDCDF] bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <img
                          src={item.foto}
                          alt={item.label}
                          className={`h-24 w-full rounded-lg object-cover sm:h-28 ${item.pos}`}
                        />
                        <span className="text-[11px] font-extrabold leading-tight sm:text-xs">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
                </div>
              </section>

              <button
                type="button"
                onClick={() => {
                  if (actividad === "PYME") {
                    consultarClimaCliente();
                  } else {
                    setPasoOnboarding(3);
                  }
                }}
                className="hidden"
              />
            </>
          )}

          {/* PASO 3: CULTIVO O CRIANZA (CON SELECCIÓN MÚLTIPLE EN PECUARIO) */}
          {pasoOnboarding === 3 && (
            <>
              {actividad === "AGRICOLA" && (
                <section className="overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-sm">
                <div className="h-1.5 w-full bg-[#00C8FF]" />
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#003462] text-xs font-black text-[#FFD000]">
                        3
                      </span>
                      <span className="text-sm font-extrabold text-[#003462]">
                        {tx(
                          "Elige tu cultivo principal",
                          "Nayrïr yapum ajllim",
                          "Hatun chakraykita akllay"
                        )}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPasoOnboarding(2)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#003462] hover:underline"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>{tx("Atrás", "Kutt'aña", "Kutiy")}</span>
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {productosZona.map((prod) => {
                      const active = productoId === prod.id;
                      const prodLabel = esAimara
                        ? getNombreCultivoAimara(prod.id, prod.nombre)
                        : esQuechua
                        ? getNombreCultivoQuechua(prod.id, prod.nombre)
                        : prod.nombre;
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => setProductoId(prod.id)}
                          className={`flex items-center justify-between gap-2 rounded-xl border-2 px-2.5 py-2 text-left text-xs font-extrabold transition ${
                            active
                              ? "border-[#FFD000] bg-[#003462] text-white shadow-xs"
                              : "border-[#DBDCDF] bg-slate-50 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-base ${
                                active ? "bg-white/15" : "bg-white"
                              }`}
                            >
                              {getIconoCultivo(prod.id)}
                            </span>
                            <span className="truncate">{prodLabel}</span>
                          </div>
                          {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#FFD000]" />}
                        </button>
                      );
                    })}
                  </div>
                  </div>
                </section>
              )}

              {actividad === "PECUARIO" && (
                <section className="overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-sm">
                <div className="h-1.5 w-full bg-[#00C8FF]" />
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#003462] text-xs font-black text-[#FFD000]">
                        3
                      </span>
                      <div>
                        <div className="text-sm font-extrabold text-[#003462]">
                          {tx(
                            "¿Qué animal crías, produces o vendes?",
                            "¿Kuna uywsa uywta jan ukax aljta?",
                            "¿Ima uywatataq uywanki utaq rantikunki?"
                          )}
                        </div>
                        <div className="text-[11px] font-medium text-slate-500">
                          {tx(
                            "Puedes marcar uno o varios (ej. Vacas + Leche y Queso)",
                            "Mayampi jan ukax waljampi ajllismawa (ukham Waka + Millk'i · Kisu)",
                            "Hukta utaq achkata akllawaqmi (ahina Waka + Lichi · Kisu)"
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPasoOnboarding(2)}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#003462] hover:underline"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>{tx("Atrás", "Kutt'aña", "Kutiy")}</span>
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {crianzasZona.map((crianza) => {
                      const active = crianzasSeleccionadas.includes(crianza.id);
                      const crianzaLabel = esAimara
                        ? getNombreCrianzaAimara(crianza.id, crianza.nombre)
                        : esQuechua
                        ? getNombreCrianzaQuechua(crianza.id, crianza.nombre)
                        : crianza.nombre;
                      return (
                        <button
                          key={crianza.id}
                          type="button"
                          onClick={() => toggleCrianza(crianza.id)}
                          className={`flex items-center justify-between gap-2 rounded-xl border-2 px-2.5 py-2 text-left transition ${
                            active
                              ? "border-[#FFD000] bg-[#003462] text-white shadow-xs"
                              : "border-[#DBDCDF] bg-slate-50 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-base ${
                                active ? "bg-white/15" : "bg-white"
                              }`}
                            >
                              {getIconoCrianza(crianza.id)}
                            </span>
                            <span className="truncate text-xs font-extrabold">{crianzaLabel}</span>
                          </div>
                          {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#FFD000]" />}
                        </button>
                      );
                    })}
                  </div>
                  </div>
                </section>
              )}
            </>
          )}

          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                if (pasoOnboarding === 1) {
                  setPasoOnboarding(2);
                } else if (pasoOnboarding === 2 && actividad !== "PYME") {
                  setPasoOnboarding(3);
                } else {
                  consultarClimaCliente();
                }
              }}
              className="flex h-[50px] w-full items-center justify-center gap-2 rounded-[8px] bg-[#FFD000] px-6 text-base font-black text-[#003462] shadow-md transition active:scale-[0.99] hover:bg-[#ffde4b]"
            >
              <span>
                {pasoOnboarding === 1 || (pasoOnboarding === 2 && actividad !== "PYME")
                  ? tx("Continuar", "Sarantaskakiña", "Ñawpaqman")
                  : tx(
                      "Ver mi aviso de clima",
                      "Pacha yatiyäwij uñjaña",
                      "Pacha willakuyniyta qhaway"
                    )}
              </span>
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-3 gap-2 rounded-2xl border border-sky-200/80 bg-white/80 p-2.5 text-center">
              <div className="rounded-xl bg-[#F2FBFF] px-1.5 py-2">
                <div className="text-base">🌧️</div>
                <div className="mt-0.5 text-[10px] font-extrabold leading-tight text-[#003462]">
                  {tx("Lluvias 7 días", "7 uru jallunaka", "7 p'unchay para")}
                </div>
              </div>
              <div className="rounded-xl bg-[#F2FBFF] px-1.5 py-2">
                <div className="text-base">❄️</div>
                <div className="mt-0.5 text-[10px] font-extrabold leading-tight text-[#003462]">
                  {tx("Aviso de heladas", "Juyphi yatiyäwi", "Qasa willakuy")}
                </div>
              </div>
              <div className="rounded-xl bg-[#F2FBFF] px-1.5 py-2">
                <div className="text-base">🐄</div>
                <div className="mt-0.5 text-[10px] font-extrabold leading-tight text-[#003462]">
                  {tx("Guía para tu zona", "Markamataki iwxt'a", "Llaqtaykipaq yuyaychay")}
                </div>
              </div>
            </div>

            <p className="text-center text-[11px] text-slate-500">
              {tx(
                "Servicio informativo gratuito de Los Andes · No solicitamos DNI ni datos personales.",
                "Los Andes yanapt'a jan qullqini · Janiw DNI nisa sutim mayipksmati.",
                "Los Andes mana qullqillapaq willakuy · Manam DNI nitaq sutiykita mañaykuchu."
              )}
            </p>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // PANTALLA 2: CARGA POSITIVA CON FOTO ACORDE Y "¿SABÍAS QUE...?" LOCAL
  // =========================================================================
  if (paso === "cargando") {
    const datoLocalBase = getDatoCuriosoLocalidad(
      distritoActual.id,
      distritoActual.distrito,
      departamentoSel
    );
    const datoLocal = esAimara
      ? getDatoCuriosoAimara(distritoActual.id, datoLocalBase)
      : esQuechua
      ? getDatoCuriosoQuechua(distritoActual.id, datoLocalBase)
      : datoLocalBase;
    const fotoCarga =
      actividad === "AGRICOLA"
        ? getProductoAgricolaById(productoId)?.imagen || "/images/clientes/chacra-cultivos.jpg"
        : actividad === "PECUARIO"
        ? getCrianzaPecuariaById(crianzaId).imagen
        : "/images/clientes/asesor-pyme.jpg";
    const posFotoCarga = actividad === "PYME" ? "object-[center_15%]" : "object-center";

    return (
      <div className="flex min-h-screen flex-col bg-[#F2FBFF] text-[#131927]">
        <header className="border-b-4 border-b-[#00C8FF] bg-[#003462] px-4 py-3 text-white">
          <div className="mx-auto flex max-w-md items-center justify-center gap-2.5">
            <img
              src="/images/clientes/ayni-avatar.jpg"
              alt="Ayni Climático"
              className="h-9 w-9 shrink-0 rounded-full border-2 border-[#00C8FF] bg-[#E0F7FF] object-cover"
            />
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#00C8FF]">
              <DestelloLosAndes color="#FFD000" className="h-4 w-4" />
              <span>Los Andes · Ayni Climático</span>
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 py-8">
          <div className="w-full overflow-hidden rounded-3xl border border-[#00C8FF]/40 bg-white shadow-lg">
            <img
              src={fotoCarga}
              alt="Tu actividad en Los Andes"
              className={`h-56 w-full object-cover ${posFotoCarga}`}
            />
            <div className="space-y-4 p-5 text-center">
              <div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-[#00C8FF] transition-all duration-300"
                    style={{ width: `${progreso}%` }}
                  />
                </div>
                <p className="mt-2 text-xs font-bold text-slate-500">
                  {tx(
                    `Preparando tu aviso de clima para ${caserioSel ? caserioSel.label : distritoActual.distrito.split(" (")[0]}...`,
                    `${caserioSel ? caserioSel.label : distritoActual.distrito.split(" (")[0]} markataki pacha yatiyäwim wakichasktanwa...`,
                    `${caserioSel ? caserioSel.label : distritoActual.distrito.split(" (")[0]} llaqtapaq pacha willakuyniykita wakichichkayku...`
                  )}
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#003462]">
                <Sparkles className="h-3.5 w-3.5 text-[#FFD000]" />
                <span>{tx("Dato de tu zona", "Markaman yatiyäwipa", "Llaqtaykimanta willakuy")}</span>
              </div>

              <p className="text-base font-extrabold leading-snug text-[#003462]">
                {datoLocal.sabiasQue}
              </p>

              <div className="rounded-xl border border-[#FFD000] bg-[#FFF9DE]/70 px-3 py-2 text-xs font-semibold text-[#003462]">
                {datoLocal.consejo}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // PANTALLA 3: RESULTADOS MACRO + BOTONES TÁCTILES DE DETALLE (MOBILE + WEB)
  // =========================================================================
  const rioNombre =
    tc?.nombreRioConNombreMasCercano ||
    tc?.nombreRioMasCercano ||
    tx(
      "Río o quebrada de la zona",
      "Marka jak'ankir jawira jan ukax q'awa",
      "Llaqta qaylla mayu utaq wayq'u"
    );
  const viaNombre =
    tc?.nombreViaConNombreMasCana ||
    tc?.nombreViaMasCercana ||
    tx(
      "Carretera o vía cercana",
      "Jak'ankir jach'a thakhi",
      "Qaylla hatun ñan"
    );
  const nombreProdDisplay = productoSel
    ? esAimara
      ? getNombreCultivoAimara(productoSel.id, productoSel.nombre)
      : esQuechua
      ? getNombreCultivoQuechua(productoSel.id, productoSel.nombre)
      : productoSel.nombre
    : "";
  const nombreCrianzaDisplay = crianzaSel
    ? esAimara
      ? getNombreCrianzaAimara(crianzaSel.id, crianzaSel.nombre)
      : esQuechua
      ? getNombreCrianzaQuechua(crianzaSel.id, crianzaSel.nombre)
      : crianzaSel.nombre
    : "";

  const fotoActividad =
    productoSel?.imagen ||
    crianzaSel?.imagen ||
    (actividad === "PYME"
      ? "/images/clientes/asesor-pyme.jpg"
      : actividad === "PECUARIO"
      ? "/images/clientes/asesor-rural.jpg"
      : "/images/clientes/agricola-persona.jpg");

  return (
    <div className="min-h-screen bg-[#F2FBFF] pb-12 text-[#131927]">
      {/* CABECERA OFICIAL LOS ANDES (#003462 + #00C8FF + Destello #FFD000) */}
      <header className="border-b-4 border-b-[#00C8FF] bg-[#003462] text-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/clientes/ayni-avatar.jpg"
              alt="Ayni Climático"
              className="h-12 w-12 shrink-0 rounded-full border-2 border-[#00C8FF] bg-[#E0F7FF] object-cover"
            />
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#00C8FF]">
                <DestelloLosAndes color="#FFD000" className="h-3.5 w-3.5 shrink-0" />
                <span>Los Andes · Ayni Climático</span>
              </div>
              <h1 className="text-lg font-black leading-tight sm:text-xl">{tituloZona}</h1>
              <p className="text-xs text-sky-100">
                {actividad === "AGRICOLA" && productoSel
                  ? tx(
                      `Tu cultivo: ${productoSel.nombre}`,
                      `Yapuma: ${nombreProdDisplay}`,
                      `Chakrayki: ${nombreProdDisplay}`
                    )
                  : actividad === "PECUARIO" && crianzaSel
                  ? tx(
                      `Tu crianza: ${crianzaSel.nombre}`,
                      `Uywama: ${nombreCrianzaDisplay}`,
                      `Uywayki: ${nombreCrianzaDisplay}`
                    )
                  : actividad === "PECUARIO"
                  ? tx(
                      "Actividad: Ganado / Crianza",
                      "Irnaqäwima: Uywa / Uywachäwi",
                      "Llamk'ayniyki: Uywa / Uyway"
                    )
                  : tx(
                      "Actividad: Tienda / Negocio",
                      "Irnaqäwima: Qhatu / Aljañ uta",
                      "Llamk'ayniyki: Qhatu / Rantikuna"
                    )}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {tieneIdiomaOriginario && (
              <div className="inline-flex rounded-xl border border-[#FFD000]/70 bg-white/10 p-0.5 text-[11px] font-extrabold">
                <button
                  type="button"
                  onClick={() => setIdioma("es")}
                  className={`rounded-lg px-2 py-1 transition ${
                    idioma === "es" ? "bg-[#FFD000] text-[#003462]" : "text-white hover:bg-white/10"
                  }`}
                >
                  ES
                </button>
                {tieneQuechua && (
                  <button
                    type="button"
                    onClick={() => setIdioma("qu")}
                    className={`rounded-lg px-2 py-1 transition ${
                      esQuechua ? "bg-[#FFD000] text-[#003462]" : "text-white hover:bg-white/10"
                    }`}
                  >
                    Quechua
                  </button>
                )}
                {tieneAimara && (
                  <button
                    type="button"
                    onClick={() => setIdioma("ay")}
                    className={`rounded-lg px-2 py-1 transition ${
                      esAimara ? "bg-[#FFD000] text-[#003462]" : "text-white hover:bg-white/10"
                    }`}
                  >
                    Aimara
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setPasoOnboarding(1);
                setPaso("onboarding");
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#00C8FF]/50 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{tx("Cambiar", "Turkaña", "T'ikray")}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-5 px-4 pt-5">
        {/* BLOQUE 1: CLIMA MACRO EN 4 BOTONES TÁCTILES */}
        <section className="rounded-2xl border border-[#DBDCDF] bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#003462]">
              {tx(
                "¿Cómo viene el clima esta semana?",
                "¿Kunjamas aka simanax pacha jutaski?",
                "¿Imaynataq kay simana pacha hamuchkan?"
              )}
            </h2>
            <span className="text-[11px] font-semibold text-slate-500">
              {tx(
                "Toca una tarjeta para ver más detalle",
                "Juk'amp yatiñatakix mä tarjetaru limt'am",
                "Aswan yachanapaq huk tarjetata ñit'iy"
              )}
            </span>
          </div>

          <p className="mt-1.5 text-sm leading-snug text-slate-700">
            {lluviaFuerte
              ? tx(
                  "Se esperan lluvias fuertes en los próximos días. Limpia tus zanjas y cuida tu salida al camino.",
                  "Jutir urunakanxa walja jalluw purini. Uma irpanaka (zanjas) q'umacham ukhamarak thakhim uñch'ukim.",
                  "Hamuq p'unchaykunapiqa sinchi param chayamunqa. Yarqhaykikunata (zanjas) pichay, lluqsina ñanniykitataq qhawariy."
                )
              : lluviaMod
              ? tx(
                  "Habrá lluvias moderadas esta semana. Buena humedad, cuidando que no se empoce el agua.",
                  "Aka simanax tumpa jalluw utjani. Uraqitakix askiwa, ukampis janiw umax qutañapakiti.",
                  "Kay simanaqa tumpa param kanqa. Hallp'apaq allinmi, ichaqa ama unuta quchachachiychu."
                )
              : heladaFuerte
              ? tx(
                  "Se esperan madrugadas muy frías con heladas. Abriga bien tus cultivos y animales.",
                  "Willjtanakax sinti juyphiw purini. Yapumsa uywanakamsa sum jark'aqam.",
                  "Paqaristinqa sinchi qasam chayamunqa. Chakraykitapas uywaykikunatapas allinta amachay."
                )
              : tx(
                  "Semana con pocas lluvias y clima tranquilo para avanzar en tu chacra o negocio.",
                  "Aka simanax juk'a jallukiw utjani, lliju pachawa yapumansa qhatumansa irnaqañataki.",
                  "Kay simanaqa pisi parallam kanqa, llamp'u pacham chakraykipipas qhatuykipipas llamk'anaykipaq."
                )}
          </p>

          <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {/* LLUVIAS */}
            <button
              type="button"
              onClick={() => setDetalleModal("lluvias")}
              className={`flex flex-col items-start justify-between rounded-xl border-2 p-3 text-left transition active:scale-[0.98] ${
                lluviaFuerte
                  ? "border-red-300 bg-red-50/70"
                  : lluviaMod
                  ? "border-amber-300 bg-amber-50/70"
                  : "border-emerald-200 bg-emerald-50/60"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <Droplets
                  className={`h-6 w-6 ${
                    lluviaFuerte ? "text-red-600" : lluviaMod ? "text-amber-600" : "text-emerald-600"
                  }`}
                />
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </div>
              <div className="mt-2">
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  {tx("Lluvias", "Jallunaka", "Parakuna")}
                </div>
                <div className="text-sm font-black text-[#131927]">
                  {lluviaFuerte
                    ? tx("Lluvias fuertes", "Walja jallu", "Sinchi para")
                    : lluviaMod
                    ? tx("Moderadas", "Tumpa jallu", "Tumpa para")
                    : tx("Pocas lluvias", "Juk'a jallu", "Pisi para")}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#003462]">
                  {tx("Ver los 7 días ›", "7 uru uñjaña ›", "7 p'unchay qhaway ›")}
                </div>
              </div>
            </button>

            {/* NOCHES / FRÍO */}
            <button
              type="button"
              onClick={() => setDetalleModal("frio")}
              className={`flex flex-col items-start justify-between rounded-xl border-2 p-3 text-left transition active:scale-[0.98] ${
                heladaFuerte
                  ? "border-red-300 bg-red-50/70"
                  : nocheFria
                  ? "border-amber-300 bg-amber-50/70"
                  : "border-emerald-200 bg-emerald-50/60"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <Snowflake
                  className={`h-6 w-6 ${
                    heladaFuerte ? "text-red-600" : nocheFria ? "text-amber-600" : "text-emerald-600"
                  }`}
                />
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </div>
              <div className="mt-2">
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  {tx("Noches", "Arumanaka", "Tutakuna")}
                </div>
                <div className="text-sm font-black text-[#131927]">
                  {heladaFuerte
                    ? tx("Heladas fuertes", "Jach'a juyphi", "Sinchi qasa")
                    : nocheFria
                    ? tx("Noches frías", "Thaya aruma", "Chiri tuta")
                    : tx("Templadas", "Lliju aruma", "Llamp'u tuta")}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#003462]">
                  {tx("Ver consejo ›", "Iwxt'a uñjaña ›", "Yuyaychay qhaway ›")}
                </div>
              </div>
            </button>

            {/* RÍOS / QUEBRADA */}
            <button
              type="button"
              onClick={() => setDetalleModal("rio")}
              className={`flex flex-col items-start justify-between rounded-xl border-2 p-3 text-left transition active:scale-[0.98] ${
                rioCerca
                  ? "border-red-300 bg-red-50/70"
                  : rioMedio
                  ? "border-amber-300 bg-amber-50/70"
                  : "border-emerald-200 bg-emerald-50/60"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <Waves
                  className={`h-6 w-6 ${
                    rioCerca ? "text-red-600" : rioMedio ? "text-amber-600" : "text-emerald-600"
                  }`}
                />
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </div>
              <div className="mt-2">
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  {tx("Ríos / Quebrada", "Jawira · Q'awa", "Mayu · Wayq'u")}
                </div>
                <div className="text-sm font-black text-[#131927]">
                  {rioCerca
                    ? tx("Cauce cercano", "Jawirax jak'awa", "Qaylla mayu")
                    : rioMedio
                    ? tx("Vigilar lluvia", "Jallun uñch'ukim", "Parapi qhawariy")
                    : tx("Zona segura", "Suma chiqa", "Allin chiqa")}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#003462]">
                  {tx("Ver río cercano ›", "Jawira uñjaña ›", "Mayuta qhaway ›")}
                </div>
              </div>
            </button>

            {/* CAMINOS */}
            <button
              type="button"
              onClick={() => setDetalleModal("caminos")}
              className={`flex flex-col items-start justify-between rounded-xl border-2 p-3 text-left transition active:scale-[0.98] ${
                caminoDificil
                  ? "border-red-300 bg-red-50/70"
                  : caminoRural
                  ? "border-amber-300 bg-amber-50/70"
                  : "border-emerald-200 bg-emerald-50/60"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <RouteIcon
                  className={`h-6 w-6 ${
                    caminoDificil ? "text-red-600" : caminoRural ? "text-amber-600" : "text-emerald-600"
                  }`}
                />
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </div>
              <div className="mt-2">
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  {tx("Caminos", "Thakhinaka", "Ñankuna")}
                </div>
                <div className="text-sm font-black text-[#131927]">
                  {caminoDificil
                    ? tx("Trocha delicada", "Ñiq'i thakhi", "T'uru ñan")
                    : caminoRural
                    ? tx("Camino rural", "Ayllu thakhi", "Ayllu ñan")
                    : tx("Paso normal", "Suma thakhi", "Allin ñan")}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#003462]">
                  {tx("Ver vía cercana ›", "Thakhi uñjaña ›", "Ñanta qhaway ›")}
                </div>
              </div>
            </button>
          </div>
        </section>

        {/* BLOQUE 2: TU CULTIVO / CRIANZA / NEGOCIO + 3 BOTONES DE DETALLE */}
        <section className="overflow-hidden rounded-2xl border border-[#DBDCDF] bg-white shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="relative h-48 md:col-span-5 md:h-auto">
              <img
                src={fotoActividad}
                alt="Tu actividad"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <span className="rounded-full bg-[#FFD000] px-2.5 py-0.5 text-[10px] font-black text-slate-950">
                  {productoSel
                    ? nombreProdDisplay
                    : crianzaSel
                    ? nombreCrianzaDisplay
                    : actividad === "PECUARIO"
                    ? tx("Ganadería", "Uywachäwi", "Uywa uyway")
                    : tx("Comercio", "Qhatu", "Qhatu")}
                </span>
                <p className="mt-1 text-sm font-extrabold text-white">
                  {afectacionProdTrad
                    ? afectacionProdTrad.titulo
                    : textosPecuarioTrad
                    ? textosPecuarioTrad.resumenClima.titulo
                    : afectacionProd
                    ? afectacionProd.titulo
                    : resumenPecuario
                    ? resumenPecuario.titulo
                    : tx(
                        "Qué cuidar esta semana",
                        "Aka simanan kunanakas uñjaña",
                        "Kay simana imakunatam qhawarina"
                      )}
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-5 md:col-span-7">
              {actividad === "PECUARIO" && (
                <div className="mb-3 flex flex-wrap items-center gap-1.5 border-b border-slate-100 pb-2.5">
                  <span className="mr-1 text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
                    {crianzasSeleccionadas.length > 1
                      ? tx(
                          "Tus elegidos y otros:",
                          "Ajllitanakamampi yaqhanakampi:",
                          "Akllasqaykikuna wakinwan:"
                        )
                      : tx("Ver otro:", "Yaqha uñjaña:", "Hukta qhaway:")}
                  </span>
                  {[
                    ...crianzasZona.filter((c) => crianzasSeleccionadas.includes(c.id)),
                    ...crianzasZona.filter((c) => !crianzasSeleccionadas.includes(c.id)),
                  ].map((c) => {
                    const active = crianzaId === c.id;
                    const elegido = crianzasSeleccionadas.includes(c.id);
                    const cLabel = esAimara
                      ? getNombreCrianzaAimara(c.id, c.nombre)
                      : esQuechua
                      ? getNombreCrianzaQuechua(c.id, c.nombre)
                      : c.nombre;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCrianzaId(c.id)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-extrabold transition ${
                          active
                            ? "border-[#003462] bg-[#003462] text-[#FFD000]"
                            : elegido
                            ? "border-[#FFD000] bg-amber-50 text-[#003462] hover:bg-amber-100"
                            : "border-[#DBDCDF] bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {cLabel}
                      </button>
                    );
                  })}
                </div>
              )}

              <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#003462]">
                {productoSel
                  ? tx(
                      `Cuidados para tu ${productoSel.nombre} esta semana`,
                      `Aka simanan ${nombreProdDisplay} yapum sum uñjañataki`,
                      `Kay simana ${nombreProdDisplay} chakraykita amachanapaq`
                    )
                  : crianzaSel
                  ? tx(
                      `Cuidados para ${crianzaSel.nombre} esta semana`,
                      `Aka simanan ${nombreCrianzaDisplay} sum uñjañataki`,
                      `Kay simana ${nombreCrianzaDisplay} uywaykita amachanapaq`
                    )
                  : tx(
                      "Cuidados para tu trabajo esta semana",
                      "Aka simanan irnaqäwim sum uñjañataki",
                      "Kay simana llamk'ayniykita amachanapaq"
                    )}
              </h2>

              {productoSel && (afectacionProdTrad || afectacionProd) ? (
                <>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {afectacionProdTrad
                      ? afectacionProdTrad.resumen
                      : adaptarTextoParaCliente(afectacionProd!.resumen)}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {(afectacionProdTrad
                      ? afectacionProdTrad.queMirar
                      : afectacionProd!.queMirar.map(adaptarTextoParaCliente)
                    ).map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs font-medium text-slate-800">
                        <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                          {i + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : crianzaSel && (textosPecuarioTrad || resumenPecuario) ? (
                <>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {textosPecuarioTrad
                      ? textosPecuarioTrad.resumenClima.resumen
                      : resumenPecuario!.resumen}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {(textosPecuarioTrad
                      ? textosPecuarioTrad.resumenClima.queMirar
                      : resumenPecuario!.queMirar
                    ).map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs font-medium text-slate-800">
                        <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                          {i + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <ul className="mt-3 space-y-2 text-xs text-slate-700">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      {actividad === "PECUARIO"
                        ? tx(
                            "Mantén corrales o cobertizos secos y guarda alimento seco bajo techo.",
                            "Uywa uyunaka wajsa imam ukhamarak wajsa jach'u tichu manqhan imxatam.",
                            "Uywa kanchakunata ch'akita hap'iy, ch'aki q'achutataq qatasqa wasipi waqaychay."
                          )
                        : tx(
                            "Coloca tus sacos y mercadería sobre maderas o tarimas para evitar humedad.",
                            "Kustalanakamsa aljañanakamsa lawa patxaru ucham uraqit ch'aran jan mantañapataki.",
                            "Kustalniykikunatapas rantikunaykitapas k'ullu patapi churay pampa ch'aranmanta hark'anapaq."
                          )}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      {tx(
                        "Revisa techos, canaletas y salidas de agua antes de lluvias fuertes.",
                        "Janïr walja jallu purinkipan tichunaka ukhamarak uma irpanaka askicham.",
                        "Manaraq sinchi para chayamuchkaptin wasi qatakunatapas yarqhakunatapas allichay."
                      )}
                    </span>
                  </li>
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* BLOQUE 3: 3 TARJETAS ILUSTRATIVAS DE CUIDADO (REEMPLAZA AL MAPA) */}
        <section className="rounded-2xl border border-[#DBDCDF] bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#003462]">
              {tx(
                "Consejos clave para esta semana",
                "Aka simanataki wakiskir iwxt'anaka",
                "Kay simanapaq allin yuyaychaykuna"
              )}
            </h2>
            <span className="text-[11px] font-semibold text-slate-500">
              {tx(
                "Toca una tarjeta para ver las recomendaciones",
                "Iwxt'anak uñjañatakix mä tarjetaru limt'am",
                "Yuyaychaykunata qhawanapaq tarjetata ñit'iy"
              )}
            </span>
          </div>

          {actividad === "PECUARIO" ? (
            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setDetalleModal("pastos_forraje")}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#FFD000] bg-[#FFF9DE]/70 p-4 text-left transition active:scale-[0.99] hover:bg-[#FFF9DE]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFD000]/30 text-[#003462]">
                    <Sprout className="h-6 w-6" />
                  </span>
                  <ChevronRight className="h-5 w-5 text-[#003462]" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-black text-[#003462]">
                    {tx(
                      "Pastos, Avena y Alfalfa",
                      "Pasto, Awina ukhamarak Alphalpha",
                      "Pastu, Awina Alphalphawan"
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    {tx(
                      "Cuándo orear la alfalfa húmeda, cuidar fardos y evitar la alicuya.",
                      "Ch'aran alphalpha wañt'ayaña, wajsa awina imaña ukhamarak alikuyat jark'aqaña.",
                      "Ch'aran alphalpha ch'akichiy, ch'aki awina waqaychay qallutakamanta (alikuya) hark'aywan."
                    )}
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    {tx("Ver consejos ›", "Iwxt'anak uñjaña ›", "Yuyaychayta qhaway ›")}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDetalleModal("salud_ganado")}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#FF287A]/40 bg-[#FFC4E1]/40 p-4 text-left transition active:scale-[0.99] hover:bg-[#FFC4E1]/70"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFC4E1] text-[#FF287A]">
                    <HeartPulse className="h-6 w-6" />
                  </span>
                  <ChevronRight className="h-5 w-5 text-[#FF287A]" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-black text-[#003462]">
                    {tx(
                      "Salud de tu Ganado",
                      "Uywaman k'umar jakäwipa",
                      "Uywaykiq qhali kaynin"
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    {tx(
                      "Abrigo para crías y terneros, vacunas SENASA y ganado recién comprado.",
                      "Qallunakataki abrigo, SENASA qullanaka ukhamarak qhatut alata uywa uñjaña.",
                      "Uñakunapaq qatasqa uyu, SENASA vacunakuna qhatumanta rantisqa uywa qhawaywan."
                    )}
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    {tx("Ver consejos ›", "Iwxt'anak uñjaña ›", "Yuyaychayta qhaway ›")}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDetalleModal("cobertizo_terreno")}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#009C00]/40 bg-[#D7E6C6]/60 p-4 text-left transition active:scale-[0.99] hover:bg-[#D7E6C6]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#D7E6C6] text-[#009C00]">
                    <MapPin className="h-6 w-6" />
                  </span>
                  <ChevronRight className="h-5 w-5 text-[#009C00]" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-black text-[#003462]">
                    {tx(
                      "Tu Cobertizo y Terreno",
                      "Utachata uyumpi uraqimampi",
                      "Qatasqa kanchayki hallp'aykiwan"
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    {tx(
                      "Techo contra viento frío, zanjas en el corral y cuidado de punto fijo.",
                      "Thaya wayrat jark'aqir tichu, uyun uma irpa ukhamarak chinuta uywa uñjaña.",
                      "Chiri wayra hark'aq qata, kancha muyuriq yarqha watasqa uywa qhawaywan."
                    )}
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    {tx("Ver consejos ›", "Iwxt'anak uñjaña ›", "Yuyaychayta qhaway ›")}
                  </div>
                </div>
              </button>
            </div>
          ) : actividad === "PYME" ? (
            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setDetalleModal("pyme_local")}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#FFD000] bg-[#FFF9DE]/70 p-4 text-left transition active:scale-[0.99] hover:bg-[#FFF9DE]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFD000]/30 text-[#003462]">
                    <Store className="h-6 w-6" />
                  </span>
                  <ChevronRight className="h-5 w-5 text-[#003462]" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-black text-[#003462]">
                    {tx(
                      "Tu bodega y mercadería",
                      "Qhatu utamampi aljañanakamampi",
                      "Qhatu wasiyki rantikunaykiwan"
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    {tx(
                      "Protege tus productos de la humedad, revisa techos y asegura la entrada de clientes y proveedores.",
                      "Aljañanakam ch'aranat jark'aqam, tichu askicham ukhamarak thakhi uñch'ukim.",
                      "Rantikunaykikunata ch'aranmanta amachay, wasi qatata allichay rantiqkuna haykunanta qhawariy."
                    )}
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    {tx("Ver consejos ›", "Iwxt'anak uñjaña ›", "Yuyaychayta qhaway ›")}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDetalleModal("salud")}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#FF287A]/40 bg-[#FFC4E1]/40 p-4 text-left transition active:scale-[0.99] hover:bg-[#FFC4E1]/70"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFC4E1] text-[#FF287A]">
                    <HeartPulse className="h-6 w-6" />
                  </span>
                  <ChevronRight className="h-5 w-5 text-[#FF287A]" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-black text-[#003462]">
                    {tx(
                      "Salud familiar y local",
                      "Wila masin k'umar jakäwipa",
                      "Aylluykiq qhali kaynin"
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    {tx(
                      "Cuidados contra gripe, tos, agua estancada y prevención de dengue cerca de tu local.",
                      "Uju, jurma usut jark'aqasiña ukhamarak qhatu jak'an qutata uma chhaqtayaña.",
                      "Uhumanta qhuña unquymanta cuidakuy, qhatu qayllapi quchachasqa unutataq chinkachiy."
                    )}
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    {tx("Ver consejos ›", "Iwxt'anak uñjaña ›", "Yuyaychayta qhaway ›")}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDetalleModal("finanzas_guia")}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#009C00]/40 bg-[#D7E6C6]/60 p-4 text-left transition active:scale-[0.99] hover:bg-[#D7E6C6]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#D7E6C6] text-[#009C00]">
                    <HeartHandshake className="h-6 w-6" />
                  </span>
                  <ChevronRight className="h-5 w-5 text-[#009C00]" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-black text-[#003462]">
                    {tx(
                      "Tu presupuesto y caja",
                      "Qullqimampi aljañamampi",
                      "Qullqiyki qhatu presupuestoykiwan"
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    {tx(
                      "Separa la plata de tu bodega de los gastos de casa y reserva para días bajos de lluvia.",
                      "Qhatu qullqimpi uta qullqimpi jaljam, jallu urunakataki imxatam.",
                      "Qhatu qullqita wasi qullqimanta t'aqay, para p'unchaykunapaq waqaychay."
                    )}
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    {tx("Ver consejos ›", "Iwxt'anak uñjaña ›", "Yuyaychayta qhaway ›")}
                  </div>
                </div>
              </button>
            </div>
          ) : (
            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setDetalleModal("plagas")}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#FFD000] bg-[#FFF9DE]/70 p-4 text-left transition active:scale-[0.99] hover:bg-[#FFF9DE]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFD000]/30 text-[#003462]">
                    <Bug className="h-6 w-6" />
                  </span>
                  <ChevronRight className="h-5 w-5 text-[#003462]" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-black text-[#003462]">
                    {tx(
                      "Plagas y hojas",
                      "Laq'unakampi laphinakampi",
                      "Khurukuna raphikunawan"
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    {tx(
                      "Revisa manchas en hojas, hongos o pudrición por exceso de humedad.",
                      "Ch'aran pachan laphin ch'iyara ch'ixinaka ('rancha') jan ukax ñusata uñakipam.",
                      "Ch'aran pachapi yana t'ikrayuq raphikunata ('rancha') utaq ismusqata qhawariy."
                    )}
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    {tx("Ver consejos ›", "Iwxt'anak uñjaña ›", "Yuyaychayta qhaway ›")}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDetalleModal("salud")}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#FF287A]/40 bg-[#FFC4E1]/40 p-4 text-left transition active:scale-[0.99] hover:bg-[#FFC4E1]/70"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFC4E1] text-[#FF287A]">
                    <HeartPulse className="h-6 w-6" />
                  </span>
                  <ChevronRight className="h-5 w-5 text-[#FF287A]" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-black text-[#003462]">
                    {tx(
                      "Salud familiar",
                      "Wila masin k'umar jakäwipa",
                      "Aylluykiq qhali kaynin"
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    {tx(
                      "Cuidados contra gripe, tos y agua estancada cerca de tu hogar.",
                      "Uju, jurma usut jark'aqasiña ukhamarak uta jak'an qutata uma chhaqtayaña.",
                      "Uhumanta qhuña unquymanta cuidakuy, wasi qayllapi quchachasqa unutataq chinkachiy."
                    )}
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    {tx("Ver consejos ›", "Iwxt'anak uñjaña ›", "Yuyaychayta qhaway ›")}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDetalleModal("zona")}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#009C00]/40 bg-[#D7E6C6]/60 p-4 text-left transition active:scale-[0.99] hover:bg-[#D7E6C6]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#D7E6C6] text-[#009C00]">
                    <MapPin className="h-6 w-6" />
                  </span>
                  <ChevronRight className="h-5 w-5 text-[#009C00]" />
                </div>
                <div className="mt-3">
                  <div className="text-sm font-black text-[#003462]">
                    {tx(
                      "Tu terreno y época",
                      "Yapuchañ uraqimpi pachampi",
                      "Hallp'ayki tarpuy mit'awan"
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    {tx(
                      "En qué etapa está tu campaña y si el agua corre o se junta en tu zona.",
                      "Kuna pachankis yapumax ukhamarak uraqiman umax saraskiti qutaskicha.",
                      "Ima mit'apitaq chakrayki kachkan, hallp'aykipitaqchus unu purin icha quchachakunchu."
                    )}
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    {tx("Ver consejos ›", "Iwxt'anak uñjaña ›", "Yuyaychayta qhaway ›")}
                  </div>
                </div>
              </button>
            </div>
          )}

          {/* EDUCACIÓN FINANCIERA Y SEGUROS (PARA TODOS LOS PERFILES) */}
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setDetalleModal("seguros_guia")}
              className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#00C8FF]/70 bg-[#F2FBFF] p-4 text-left transition active:scale-[0.99] hover:bg-sky-50"
            >
              <div className="flex items-start gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#003462] text-[#FFD000]">
                  <ShieldCheck className="h-6 w-6" />
                </span>
                <div>
                  <div className="text-sm font-black text-[#003462]">
                    {tx(
                      "¿Qué cubren realmente los seguros?",
                      "¿Kunsa seguronakax chiqap jark'aqi?",
                      "¿Imatam chiqaqpi segurukuna amachan?"
                    )}
                  </div>
                  <p className="mt-0.5 text-xs leading-snug text-slate-700">
                    {tx(
                      "El desgravamen NO cubre tu cosecha ni tu bodega. Conoce el Seguro Agrícola y el Multiriesgo.",
                      "Desgravamen ukaqa janiw yapumsa qhatumsa jark'aqkiti. Yapu ukhamarak Multiriesgo uñt'am.",
                      "Desgravamen nisqaqa manam chakraykita nitaq qhatuykita amachanchu. Agrícola, Multiriesgo qhaway."
                    )}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#003462]" />
            </button>

            {actividad !== "PYME" && (
              <button
                type="button"
                onClick={() => setDetalleModal("finanzas_guia")}
                className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#009C00]/35 bg-[#D7E6C6]/40 p-4 text-left transition active:scale-[0.99] hover:bg-[#D7E6C6]/70"
              >
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#009C00]/15 text-[#009C00]">
                    <HeartHandshake className="h-6 w-6" />
                  </span>
                  <div>
                    <div className="text-sm font-black text-[#003462]">
                      {tx(
                        "Cuida tu plata y presupuesto",
                        "Qullqimampi presupuesto uñjaña",
                        "Qullqiykita presupuestoykita waqaychay"
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-snug text-slate-700">
                      {tx(
                        "Consejos simples para separar gastos, ahorrar para imprevistos y llegar tranquilo a tu cuota.",
                        "Qullqi jaljaña, imxataña ukhamarak cuotam pachan phuqhañataki iwxt'anaka.",
                        "Qullqita t'aqay, waqaychay cuotaykitapas allinta pagaypaq yuyaychaykuna."
                      )}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-[#009C00]" />
              </button>
            )}
          </div>
        </section>

        {/* BLOQUE 4: CRÉDITOS Y SEGUROS EN LOS ANDES (PALETA OFICIAL + BANCO DE FOTOS) */}
        <section className="rounded-2xl border-2 border-[#00C8FF] bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <DestelloLosAndes color="#00C8FF" className="h-5 w-5 shrink-0" />
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#003462]">
                  {tx(
                    "Créditos y seguros en Los Andes",
                    "Los Andes crédito ukhamarak seguronaka",
                    "Los Andes créditokuna segurukunawan"
                  )}
                </h2>
                <p className="text-xs text-slate-600">
                  {tx(
                    "Opciones de financiamiento y protección voluntaria para hacer crecer y cuidar tu negocio, chacra o ganado.",
                    "Irnaqäwim, yapum jan ukax uywam jilayañataki qullqi yanapt'a (crédito) ukhamarak seguronaka.",
                    "Qhatuykita, chakraykita utaq uywaykita wiñachinapaq qullqi crédito yanapay segurukunawan."
                  )}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#FFD000] px-3 py-1 text-[10px] font-black text-[#003462]">
              {tx(
                "Solicítalo en línea o en agencia",
                "Internetan jan ukax agencian mayim",
                "Internetpi utaq agenciapi mañakuy"
              )}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* TARJETA 1: CRÉDITO AWA / AGROPECUARIO */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-[#DBDCDF] bg-slate-50 shadow-2xs">
              <div className="h-52 w-full overflow-hidden bg-slate-200 sm:h-44">
                <img
                  src="/images/clientes/asesor-rural.jpg"
                  alt="Crédito Awa y Agropecuario"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-2 text-base font-black leading-tight text-[#003462]">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#FFD000]" />
                  <span>
                    {actividad === "PECUARIO"
                      ? tx(
                          "Cobertizo, Comederos y Forraje",
                          "Utachata uyu, umatanaka ukhamarak awina",
                          "Qatasqa kancha, upyanakuna awinawan"
                        )
                      : tx(
                          "Crédito Awa / Agropecuario",
                          "Awa / Yapu yanapt'a qullqi",
                          "Awa / Chakra yanapay qullqi"
                        )}
                  </span>
                </div>
                <p className="mt-2 flex-1 text-sm leading-snug text-slate-700">
                  {actividad === "PECUARIO"
                    ? tx(
                        "¿Falta techar tu cobertizo, hacer bebederos o guardar avena? Pide tu crédito con cuotas adaptadas a tu leche o engorde.",
                        "¿Uyu utachaña, umatanaka luraña jan ukax awina imaña muntati? Millk'i jan ukax uywa aljäwimarujam phuqhañataki jiskt'asim.",
                        "¿Kanchaykita qatayta, upyanakunata rurayta utaq awina waqaychayta munankichu? Lichi utaq uywa rantikuykiman hina kutichinapaq tapukuy."
                      )
                    : tx(
                        "¿Necesitas mejorar zanjas, reservorios, tanques elevados, cisternas o tuberías de riego con pagos según tu cosecha?",
                        "¿Uma irpanaka, tanque / cisterna, tubería jan ukax yapuchañataki yanapt'a muntati, llamayuñ (cosecha) pacharu phuqhañataki?",
                        "¿Yarqhakunata, tanquekunata, cisternata, tuberíakunata utaq tarpuyniykipaq yanapayta munankichu, cosecha killapi kutichinapaq?"
                      )}
                </p>
                <a
                  href="https://pidetucredito.losandes.pe/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void trackEventoCliente("cta_credito")}
                  className="mt-4 flex h-[46px] w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#FFD000] px-4 text-sm font-black text-[#003462] shadow-xs transition hover:bg-[#ffde4b] active:scale-[0.98]"
                >
                  <span>
                    {tx(
                      "Solicitar mi crédito ahora",
                      "Yanapt'a qullqi jichha mayim",
                      "Qullqi yanapayta kunan mañakuy"
                    )}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </a>
              </div>
            </div>

            {/* TARJETA 2: SEGURO AGRÍCOLA / PROTECCIÓN */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-[#DBDCDF] bg-slate-50 shadow-2xs">
              <div className="h-52 w-full overflow-hidden bg-slate-200 sm:h-44">
                <img
                  src="/images/clientes/asesora-agricultor.jpg"
                  alt="Seguro Agrícola y Negocio Seguro"
                  className="h-full w-full object-cover object-[center_12%]"
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-2 text-base font-black leading-tight text-[#003462]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span>
                    {actividad === "PECUARIO"
                      ? tx(
                          "Compra en Feria y Protección",
                          "Qhatun uywa alaña ukhamarak jark'aqäwi",
                          "Qhatupi uywa rantiy amachaywan"
                        )
                      : tx(
                          "Seguro Agrícola / Negocio",
                          "Yapu / Qhatu jark'aqiri Seguro",
                          "Chakra / Qhatu amachaq Seguro"
                        )}
                  </span>
                </div>
                <p className="mt-2 flex-1 text-sm leading-snug text-slate-700">
                  {actividad === "PECUARIO"
                    ? tx(
                        "Para que no tengas que malvender tus animales por el clima: protege tu inversión y tu familia con desembolso rápido.",
                        "Pacha jan walipan uywam jan jisk'a chaniru aljañamataki: jank'ak yanapt'ampi wila masi segurompi jarkt'asim.",
                        "Pacha mana allin kaptin uywaykita mana pisi chaninpi rantikunaykipaq: utqaylla yanapaywan ayllu segurowan amachay."
                      )
                    : tx(
                        "Protege tu cosecha, negocio o familia frente a lluvias fuertes, heladas o imprevistos.",
                        "Yapumsa, qhatumsa wila masimsa walja jallutsa juyphitsa seguro ukampi jark'aqam.",
                        "Cosechaykita, qhatuykita aylluykitapas sinchi paramanta qasamantawan segurowan amachay."
                      )}
                </p>
                <a
                  href="https://pidetucredito.losandes.pe/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void trackEventoCliente("cta_seguro")}
                  className="mt-4 flex h-[46px] w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#003462] px-4 text-sm font-black text-white shadow-xs transition hover:bg-[#0A497F] active:scale-[0.98]"
                >
                  <span>
                    {tx(
                      "Dejar mis datos ahora",
                      "Sutimampi telefonumampi jaytam",
                      "Sutiykita telefonoykita saqiy"
                    )}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </a>
              </div>
            </div>

            {/* TARJETA 3: APOYO PARA PAGOS O ASESORÍA DE COSECHA (FORMULARIO DIRECTO) */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-[#DBDCDF] bg-slate-50 shadow-2xs">
              <div className="h-52 w-full overflow-hidden bg-slate-200 sm:h-44">
                <img
                  src="/images/clientes/asesor-celular.jpg"
                  alt="Apoyo para pagos y asesoría de cosecha"
                  className="h-full w-full object-cover object-[center_10%]"
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-2 text-base font-black leading-tight text-[#003462]">
                  <Smartphone className="h-4 w-4 shrink-0 text-sky-700" />
                  <span>
                    {actividad === "AGRICOLA"
                      ? tx(
                          "Apoyo en pagos y tu cosecha",
                          "Phuqhañataki ukhamarak yapumataki yanapt'a",
                          "Pagaypaq cosechaykipaqwan yanapay"
                        )
                      : tx(
                          "Apoyo en tus cuotas y negocio",
                          "Phuqhañataki ukhamarak irnaqäwimataki yanapt'a",
                          "Cuotaykipaq llamk'ayniykipaqwan yanapay"
                        )}
                  </span>
                </div>
                <p className="mt-2 flex-1 text-sm leading-snug text-slate-700">
                  {actividad === "AGRICOLA"
                    ? tx(
                        "¿Tienes dudas sobre cómo pagar tu cuota, reprogramar si se atrasó la cosecha o recibir asesoría? Déjanos tus datos.",
                        "¿Cuotam phuqhañataki, yapu qhiparipan yanapt'a jan ukax asesoría muntati? Datosanakam jaytam.",
                        "¿Cuotaykita imayna pagayta, cosecha qhipariptin yanapayta utaq yuyaychayta munankichu? Datosniykita saqiy."
                      )
                    : tx(
                        "Para cuotas mensuales puedes usar Yape o Agente. Si necesitas apoyo para pagar o asesoría en tu actividad, déjanos tus datos.",
                        "Phaxsi phuqhañataki Yape / Agente walikiwa. Yanapt'a munastaxa datosanakam jaytam.",
                        "Killa cuota paganapaq Yape / Agente allinmi. Yanapayta munaspaqa datosniykita saqiy."
                      )}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setLeadEnviado(false);
                    setLeadError(null);
                    setModalAsesoria(true);
                  }}
                  className="mt-4 flex h-[46px] w-full items-center justify-center gap-1.5 rounded-[8px] border-2 border-[#003462] bg-white px-4 text-sm font-black text-[#003462] shadow-xs transition hover:bg-sky-50 active:scale-[0.98]"
                >
                  <span>
                    {tx(
                      "Quiero asesoría gratuita",
                      "Jan qullqini yanapt'a munta",
                      "Mana qullqillapaq yanapayta munani"
                    )}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </section>

        <footer className="pb-4 text-center text-[11px] text-slate-500">
          {tx(
            "Los Andes · Aviso informativo gratuito para nuestros clientes · Datos en vivo de clima y mapas públicos.",
            "Los Andes · Markachirinakasataki jan qullqini pacha yatiyäwi · Chiqap pacha yatiyäwinaka.",
            "Los Andes · Llaqtamasinchikkunapaq mana qullqillapaq pacha willakuy · Chiqaq pacha willakuykuna."
          )}
        </footer>
      </main>

      {/* PANEL DESPLEGABLE (BOTTOM-SHEET EN MÓVIL / MODAL EN WEB) CON IMAGEN, LETRA GRANDE Y TONO CERCANO */}
      {detalleModal && (() => {
        const modalFoto =
          detalleModal === "plagas" ||
          detalleModal === "zona" ||
          detalleModal === "pastos_forraje" ||
          detalleModal === "salud_ganado" ||
          detalleModal === "cobertizo_terreno"
            ? fotoActividad
            : detalleModal === "salud" ||
              detalleModal === "pyme_local" ||
              detalleModal === "finanzas_guia"
            ? "/images/clientes/asesor-pyme.jpg"
            : detalleModal === "seguros_guia"
            ? "/images/clientes/asesora-agricultor.jpg"
            : actividad === "PECUARIO"
            ? "/images/clientes/pecuario-vacas.jpg"
            : "/images/clientes/chacra-cultivos.jpg";

        const modalFotoPos =
          detalleModal === "salud" ||
          detalleModal === "pyme_local" ||
          detalleModal === "finanzas_guia" ||
          detalleModal === "seguros_guia"
            ? "object-[center_12%]"
            : "object-center";

        const modalTitulo =
          detalleModal === "lluvias"
            ? tx(
                "Lluvias de los próximos 7 días",
                "Jutir 7 urun jallunakapa",
                "Hamuq 7 p'unchay parakuna"
              )
            : detalleModal === "frio"
            ? tx(
                "Frío y heladas en la madrugada",
                "Willjta thayampi juyphimpi",
                "Paqariy chiripas qasapas"
              )
            : detalleModal === "rio"
            ? tx(
                "Cuidado con ríos y quebradas",
                "Jawiranakatsa q'awanakatsa amuyaña",
                "Mayukunamanta wayq'ukunamantawan cuidakuy"
              )
            : detalleModal === "caminos"
            ? tx(
                "Caminos y salida a la feria",
                "Thakhinakampi qhatu mistuñampi",
                "Ñankuna qhatuman lluqsiywan"
              )
            : detalleModal === "plagas"
            ? tx(
                "Cuida las hojas y evita plagas",
                "Laphinaka uñjam ukhamarak laq'unakat jark'aqam",
                "Raphikunata qhawariy, khurukunamanta amachay"
              )
            : detalleModal === "salud"
            ? tx(
                "Cuida la salud de tu familia",
                "Wila masiman k'umar jakäwip uñjam",
                "Aylluykiq qhali kayninta waqaychay"
              )
            : detalleModal === "zona"
            ? tx(
                "Tu terreno y época del cultivo",
                "Yapuchañ uraqimpi yapu pachampi",
                "Hallp'ayki tarpuy mit'awan"
              )
            : detalleModal === "pastos_forraje"
            ? tx(
                "Pastos, avena y alfalfa",
                "Pasto, awina ukhamarak alphalpha",
                "Pastu, awina alphalphawan"
              )
            : detalleModal === "salud_ganado"
            ? tx(
                "Salud de tu ganado y crías",
                "Uywaman ukhamarak qallunakan k'umar jakäwipa",
                "Uywaykiq uñakunaqpas qhali kaynin"
              )
            : detalleModal === "pyme_local"
            ? tx(
                "Cuida tu bodega y mercadería",
                "Qhatu utamampi aljañanakamampi uñjaña",
                "Qhatu wasiykita rantikunaykitawan waqaychay"
              )
            : detalleModal === "seguros_guia"
            ? tx(
                "Guía simple de seguros Los Andes",
                "Los Andes seguronakat qhana yatiyäwi",
                "Los Andes segurukunamanta sut'i willakuy"
              )
            : detalleModal === "finanzas_guia"
            ? tx(
                "Presupuesto y finanzas claras",
                "Qullqimampi presupuesto uñjaña",
                "Qullqiykita presupuestoykita allinta kamachiy"
              )
            : tx(
                "Tu cobertizo y terreno",
                "Utachata uyumpi uraqimampi",
                "Qatasqa kanchayki hallp'aykiwan"
              );

        return (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 sm:items-center sm:p-4"
            onClick={() => setDetalleModal(null)}
          >
            <div
              className="max-h-[88vh] w-full max-w-lg overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* CABECERA VISUAL CON FOTO REAL + AYNI */}
              <div className="relative h-36 w-full sm:h-40">
                <img
                  src={modalFoto}
                  alt={modalTitulo}
                  className={`h-full w-full object-cover ${modalFotoPos}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#003462]/90 via-[#003462]/30 to-transparent" />
                <button
                  type="button"
                  onClick={() => setDetalleModal(null)}
                  className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-[#003462] shadow-md hover:bg-white"
                  aria-label="Cerrar"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-3 left-4 right-4 flex items-center gap-2.5">
                  <img
                    src="/images/clientes/ayni-avatar.jpg"
                    alt="Ayni"
                    className="h-10 w-10 shrink-0 rounded-full border-2 border-[#FFD000] bg-[#E0F7FF] object-cover"
                  />
                  <div>
                    <span className="inline-block rounded-full bg-[#FFD000] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#003462]">
                      {tx("Consejo de Ayni", "Aynin iwxt'apa", "Ayniq yuyaychaynin")}
                    </span>
                    <h3 className="text-lg font-black leading-tight text-white sm:text-xl">
                      {modalTitulo}
                    </h3>
                  </div>
                </div>
              </div>

              {/* CONTENIDO LEGIBLE Y DIRECTO */}
              <div className="max-h-[calc(88vh-10rem)] overflow-y-auto p-5">
                <div className="space-y-3.5 text-sm leading-relaxed text-[#131927] sm:text-[15px]">
                  {detalleModal === "lluvias" && (
                    <>
                      <p className="font-bold text-[#003462]">
                        {tx(
                          `Así viene la lluvia esta semana en ${distritoActual.distrito.split(" (")[0]}:`,
                          `${distritoActual.distrito.split(" (")[0]} markan aka simanax jallux akham jutani:`,
                          `${distritoActual.distrito.split(" (")[0]} llaqtapi kay simana paraqa khaynam hamunqa:`
                        )}
                      </p>
                      {pronostico7d.length > 0 ? (
                        <div className="space-y-2">
                          {pronostico7d.map((d, idx) => {
                            const info = esAimara
                              ? getLluviaDiaAimara(d.pptMm)
                              : esQuechua
                              ? getLluviaDiaQuechua(d.pptMm)
                              : getLluviaDiaSimple(d.pptMm);
                            const diaLabel = esAimara
                              ? formatDiaCortoAimara(d.fecha, idx)
                              : esQuechua
                              ? formatDiaCortoQuechua(d.fecha, idx)
                              : d.etiquetaDia;
                            return (
                              <div
                                key={d.fecha}
                                className={`flex items-center justify-between rounded-xl border px-3.5 py-3 ${info.color}`}
                              >
                                <div className="flex items-center gap-2.5">
                                  {info.tipo === "fuerte" ? (
                                    <CloudRain className="h-5 w-5" />
                                  ) : info.tipo === "mod" || info.tipo === "lig" ? (
                                    <CloudDrizzle className="h-5 w-5" />
                                  ) : (
                                    <Sun className="h-5 w-5" />
                                  )}
                                  <span className="font-extrabold capitalize">{diaLabel}</span>
                                </div>
                                <span className="font-bold">{info.label}</span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="rounded-xl bg-[#F2FBFF] p-3.5">
                          {tx(
                            "Se esperan lluvias de temporada; limpia tus zanjas para que no se junte el agua.",
                            "Jallu pachawa; uma irpanaka q'umacham umax jan qutañapataki.",
                            "Para mit'am; yarqhakunata pichay unu mana quchachakunanpaq."
                          )}
                        </div>
                      )}
                    </>
                  )}

                  {detalleModal === "frio" && (() => {
                    const min7d =
                      pronostico7d.length > 0
                        ? Math.min(...pronostico7d.map((d) => d.tmin))
                        : typeof tel?.tminPronostico14d === "number"
                        ? tel.tminPronostico14d
                        : null;
                    const max7d =
                      pronostico7d.length > 0
                        ? Math.max(...pronostico7d.map((d) => d.tmax))
                        : null;

                    const nombreProd = productoSel?.nombre?.toLowerCase() ?? "cultivo";
                    const nombreAnimal = crianzaSel?.nombre?.toLowerCase() ?? "ganado";
                    const hayCalorDia = max7d !== null && max7d >= 26;

                    const consejoPorTemp = esAimara
                      ? getConsejoTemperaturaAimara({
                          actividad,
                          heladaFuerte,
                          nocheFria,
                          hayCalorDia,
                          max7d,
                          nombreProdAimara: nombreProdDisplay || "yapu",
                          nombreAnimalAimara: nombreCrianzaDisplay || "uywa",
                        })
                      : esQuechua
                      ? getConsejoTemperaturaQuechua({
                          actividad,
                          heladaFuerte,
                          nocheFria,
                          hayCalorDia,
                          max7d,
                          nombreProdQuechua: nombreProdDisplay || "chakra",
                          nombreAnimalQuechua: nombreCrianzaDisplay || "uywa",
                        })
                      : actividad === "PECUARIO"
                      ? heladaFuerte
                        ? `Con helada fuerte para tu ${nombreAnimal}, resguarda crías bajo techo seco en la madrugada y evita sacarlos a pastar con escarcha.`
                        : nocheFria
                        ? `Noches frías para tu ${nombreAnimal}: asegura cama seca en el cobertizo y agua sin escarcha al amanecer.`
                        : hayCalorDia
                        ? `Días calurosos (${Math.round(max7d)} °C) para tu ${nombreAnimal}: mantén sombra y agua fresca disponible al mediodía.`
                        : `Temperatura favorable para tu ${nombreAnimal}: noches frescas sin helada y días templados para pastoreo y manejo normal.`
                      : actividad === "AGRICOLA"
                      ? heladaFuerte
                        ? `Con riesgo de helada en tu ${nombreProd}, protege brotes tiernos en la madrugada y revisa el aporque para cuidar la raíz.`
                        : nocheFria
                        ? `Noches frías para tu ${nombreProd}: revisa las hojas al amanecer y fortalece la planta con abono foliar o aporque.`
                        : hayCalorDia
                        ? `Días con calor (${Math.round(max7d)} °C) en tu ${nombreProd}: riega temprano o al atardecer para que la planta no pierda humedad.`
                        : `Temperatura favorable para tu ${nombreProd}: sin heladas nocturnas y con calor moderado de día para que desarrolle bien.`
                      : heladaFuerte
                      ? "Abriga tuberías, protege mercadería sensible al frío y evita madrugar sin abrigo."
                      : nocheFria
                      ? "Madrugadas frías: ten ropa de abrigo lista y cuida depósitos ventilados."
                      : hayCalorDia
                      ? `Días calurosos (${Math.round(max7d)} °C): mantén mercadería fresca en sombra y buena ventilación en tu local.`
                      : "Temperatura tranquila de día y noche para atender tu negocio con normalidad.";

                    return (
                      <div className="space-y-3">
                        <p className="text-base font-extrabold text-[#003462]">
                          {heladaFuerte
                            ? tx(
                                "¡Cuidado! Vienen heladas fuertes en la madrugada.",
                                "¡Amuyasim! Willjtanakax jach'a juyphiw purini.",
                                "¡Allinta qhawariy! Paqaristinqa sinchi qasam chayamunqa."
                              )
                            : nocheFria
                            ? tx(
                                "¡Abrígate! Habrá noches frías cercanas a helada.",
                                "¡Junt'uchasim! Arumanakax juyphi jak'a thayäniwa.",
                                "¡Allinta p'achakuy! Tutakunaqa qasa qaylla chirim kanqa."
                              )
                            : tx(
                                "Noches frescas y tranquilas, sin heladas fuertes.",
                                "Lliju arumanakawa, janiw jach'a juyphix utjkani.",
                                "Llamp'u tutakunam kanqa, manam sinchi qasa kanqachu."
                              )}
                        </p>

                        {(min7d !== null || max7d !== null) && (
                          <div className="grid grid-cols-2 gap-2.5">
                            {min7d !== null && (
                              <div className="rounded-xl border border-sky-200 bg-[#F2FBFF] p-3 text-center">
                                <div className="text-[11px] font-bold uppercase text-slate-500">
                                  {tx(
                                    "Mínima (madrugada)",
                                    "Willjta thaya (Mínima)",
                                    "Paqariy chiri (Mínima)"
                                  )}
                                </div>
                                <div className="mt-0.5 text-2xl font-black text-[#003462]">
                                  {Math.round(min7d)} °C
                                </div>
                              </div>
                            )}
                            {max7d !== null && (
                              <div className="rounded-xl border border-amber-200 bg-[#FFF9DE]/70 p-3 text-center">
                                <div className="text-[11px] font-bold uppercase text-slate-500">
                                  {tx(
                                    "Máxima (de día)",
                                    "Uru lupi (Máxima)",
                                    "P'unchay ruphay (Máxima)"
                                  )}
                                </div>
                                <div className="mt-0.5 text-2xl font-black text-[#003462]">
                                  {Math.round(max7d)} °C
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="flex items-start gap-2.5 rounded-xl bg-[#FFF9DE]/80 p-3.5">
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#003462]" />
                          <span>
                            <strong className="text-[#003462]">
                              {tx(
                                "Según esta temperatura:",
                                "Aka thayampi lupimpi:",
                                "Kay chiriwan ruphaywan:"
                              )}
                            </strong>{" "}
                            {consejoPorTemp}
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {detalleModal === "rio" && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        {tx(
                          `Cerca de ti pasa: ${rioNombre}`,
                          `Jak'aman jawira / q'awa: ${rioNombre}`,
                          `Qayllaykipi mayu / wayq'u: ${rioNombre}`
                        )}
                      </p>
                      <div className="rounded-xl bg-[#F2FBFF] p-3.5">
                        {rioCerca
                          ? tx(
                              "Cuando llueve fuerte arriba, el agua puede subir de golpe. No dejes sacos ni animales amarrados en la orilla.",
                              "Qullu patan walja jallukipanxa jawira umax akatjamat jilxataspa. Janiw jawira lakaru kustalanaksa ni chinuta uywsa jaytätati.",
                              "Urqu patapi sinchita paraptinqa mayu unu qunqayllam yapakunman. Ama mayu patapi kustalkunata nitaq watasqa uywata saqiychu."
                            )
                          : tx(
                              "No estás pegado a un río grande, pero antes de cruzar cualquier acequia o quebrada revisa que no venga cargada.",
                              "Janiw jach'a jawira lakankktati, ukampis jallu pachan q'awa jan ukax uma irpa khurkhusax nayraqat sum uñakipam.",
                              "Manam hatun mayu patapichu kachkanki, ichaqa para pachapi yarqhata utaq wayq'uta chimpachkaspaqa allinta qhawariy."
                            )}
                      </div>
                    </div>
                  )}

                  {detalleModal === "caminos" && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        {tx(
                          `Tu salida cercana: ${viaNombre}`,
                          `Jak'ankir mistuñ thakhima: ${viaNombre}`,
                          `Qaylla lluqsina ñanniyki: ${viaNombre}`
                        )}
                      </p>
                      <div className="rounded-xl bg-[#FFF9DE]/70 p-3.5">
                        {caminoDificil
                          ? tx(
                              "Tu salida es por trocha rural; si llueve seguido puede ponerse barrosa. Coordina con tiempo cómo sacar tu producto o leche.",
                              "Mistuñamax ayllu thakhiwa; sapa uru jallukipanxa ñiq'iptaspawa. Achumsa millk'imsa apsuñatakix pachan wakichasim.",
                              "Lluqsinaykiqa ayllu ñanmi; sapa p'unchay paraptinqa t'uruyapunmanmi. Ruruykita utaq lichiykita hurqunapaq ñawpaqmantapacha wakichikuy."
                            )
                          : tx(
                              "Tienes buen acceso hacia la vía principal y feria. Si llueve fuerte, sal temprano y maneja con cuidado.",
                              "Jach'a thakhiru qhaturu mistuñamax walikiwa. Walja jallu puripanxa alwatpach amuyumpi mistum.",
                              "Hatun ñanmanpas qhatumanpas allin lluqsinayuqmi kanki. Sinchita paraptinqa tutamanta allin yuyaywan lluqsiy."
                            )}
                      </div>
                    </div>
                  )}

                  {detalleModal === "plagas" && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        {productoSel
                          ? tx(
                              `Qué vigilar en tu ${productoSel.nombre} esta semana`,
                              `Aka simanan ${nombreProdDisplay} yapuman kunas uñakipaña`,
                              `Kay simana ${nombreProdDisplay} chakraykipi imatam qhawarina`
                            )
                          : tx(
                              "Qué vigilar en tus plantas esta semana",
                              "Aka simanan aliman kunas uñakipaña",
                              "Kay simana yuraykikunapi imatam qhawarina"
                            )}
                      </p>
                      <div className="rounded-xl bg-[#FFF9DE]/70 p-3.5">
                        {esAimara
                          ? getPlagasAimara({
                              lluviaFuerte,
                              lluviaModerada: lluviaMod,
                              heladaFuerte,
                            })
                          : esQuechua
                          ? getPlagasQuechua({
                              lluviaFuerte,
                              lluviaModerada: lluviaMod,
                              heladaFuerte,
                            })
                          : getPlagasPorCultivoCliente(productoSel?.id, {
                              lluviaFuerte,
                              lluviaModerada: lluviaMod,
                              heladaFuerte,
                            })}
                      </div>
                      <div className="flex items-start gap-2.5 rounded-xl bg-[#D7E6C6]/45 p-3.5">
                        <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#009C00]" />
                        <span>
                          {tx(
                            "Camina tu chacra en la mañana, revisa debajo de las hojas y limpia zanjas si se junta agua.",
                            "Alwax yapum muytam, laphi manqhax uñakipam ukhamarak umax qutaskipan uma irpanaka q'umacham.",
                            "Tutamanta chakraykita muyuriy, raphi uraykunata qhawariy, unu quchachakuptintaq yarqhakunata pichay."
                          )}
                        </span>
                      </div>
                    </div>
                  )}

                  {detalleModal === "salud" && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        {tx(
                          "Primero está la salud de tu familia",
                          "Wila masiman k'umar jakäwipaw nayranki",
                          "Aylluykiq qhali kayninmi ñawpaqpi kachkan"
                        )}
                      </p>
                      <div className="rounded-xl bg-[#FFC4E1]/30 p-3.5">
                        {esAimara
                          ? getSaludFamiliarAimara({
                              lluviaFuerte,
                              lluviaModerada: lluviaMod,
                              heladaFuerte,
                              nocheFria,
                            })
                          : esQuechua
                          ? getSaludFamiliarQuechua({
                              lluviaFuerte,
                              lluviaModerada: lluviaMod,
                              heladaFuerte,
                              nocheFria,
                            })
                          : resultado?.impactoAmpliado?.tarjeta3?.detalle ||
                            "Con lluvias y madrugadas frías aumentan la tos, gripe y molestias. Abríguense bien al salir temprano."}
                      </div>
                      <div className="flex items-start gap-2.5 rounded-xl bg-[#F2FBFF] p-3.5">
                        <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#003462]" />
                        <span>
                          {tx(
                            "Evita charcos cerca de casa, tapa bien pozos o tanques de agua (para evitar zancudos y dengue) y toma siempre agua hervida.",
                            "Uta jak'an janiw qutata uma jaytätati, tanquenaka / pozonaka tapam (chhichhillankha jan utjañapataki) ukhamarak wallaqt'ata q'uma umaki umt'apxam.",
                            "Wasi qayllapi ama quchachasqa unuta saqiychu, pozokunata tanquekunatapas tapay (ch'uspi / dengue hark'anapaq) t'impusqa unullata upyaychik."
                          )}
                        </span>
                      </div>
                    </div>
                  )}

                  {detalleModal === "zona" && (
                    <div className="space-y-3">
                      {productoSel && (
                        <div className="rounded-xl bg-[#D7E6C6]/55 p-3.5">
                          <strong className="text-[#003462]">
                            {tx(
                              "Época de tu cultivo:",
                              "Yapuman pachapa:",
                              "Chakraykiq mit'an:"
                            )}
                          </strong>{" "}
                          {afectacionProdTrad
                            ? afectacionProdTrad.epoca
                            : adaptarTextoParaCliente(productoSel.getEpocaSimple(mesActual, zonaSlug))}
                        </div>
                      )}
                      <div className="rounded-xl bg-[#F2FBFF] p-3.5">
                        <strong className="text-[#003462]">
                          {tx("En tu terreno:", "Uraqimana:", "Hallp'aykipi:")}
                        </strong>{" "}
                        {tc?.topografiaLocal?.posicionRelativa === "fondo_quebrada"
                          ? tx(
                              "Zona baja: con lluvias fuertes el agua se junta rápido. Mantén tus zanjas limpias y refuerza bordes.",
                              "Aynacha pampa chiqa: walja jallumpix umax jank'akiw qutasi. Uma irpanakam q'uma imam.",
                              "Uray pampa chiqa: sinchi parawanqa unu utqayllam quchachakun. Yarqhaykikunata pichasqata hap'iy."
                            )
                          : tc?.topografiaLocal?.posicionRelativa === "zona_alta"
                          ? tx(
                              "Parte alta o ladera: el agua corre hacia abajo, pero si llueve varios días vigila bordes, muros o posibles deslizamientos.",
                              "Pata qullu irama: jallu umax aynacharuw jalanti, ukampis walja jallukipanxa laq'a jallthapiñat (deslizamiento) amuyasim.",
                              "Pata qhata chiqa: para unuqa uraymanmi purin, ichaqa sapa p'unchay paraptinqa hallp'a tuñiymanta (deslizamiento) cuidakuy."
                            )
                          : tx(
                              "Terreno parejo: asegúrate de que el agua tenga salida fuera de tu parcela.",
                              "Pampa uraqi: jallu umax yapumat anqäxaru mistuñapataki uma irpa luram.",
                              "Pampa hallp'a: para unu chakraykimanta hawaman lluqsinanpaq yarqhata kichay."
                            )}
                      </div>
                      <div className="rounded-xl bg-[#FFF9DE]/70 p-3.5">
                        <strong className="text-[#003462]">
                          {tx(
                            "Si usas riego (tubería o pozo):",
                            "Tubería jan ukax pozo qarpampi:",
                            "Tubería utaq pozo qarpayniyuq kaptiyki:"
                          )}
                        </strong>{" "}
                        {lluviaFuerte || lluviaMod
                          ? tx(
                              "Como hay lluvias activas, reduce o cierra el riego para no ahogar ni pudrir las raíces.",
                              "Jallu utjipanxa qarpam jist'antam saphix jan ñusañapataki.",
                              "Para kachkaptinqa qarpayta pisiyachiy utaq wisq'ay saphi mana ismunanpaq."
                            )
                          : tx(
                              "Sin lluvias esta semana, cuida tu riego interdiario temprano o al atardecer para que la planta no se seque.",
                              "Jan jallu utjipanxa alwat jan ukax jayp'u qarpam alimax jan wañsuñapataki.",
                              "Mana para kaptinqa tutamanta utaq ch'isiyaykuyta qarpay yurayki mana ch'akinanpaq."
                            )}
                      </div>
                    </div>
                  )}

                  {detalleModal === "pastos_forraje" && crianzaSel && climaCtx && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        {textosPecuarioTrad
                          ? textosPecuarioTrad.pastos.titulo
                          : crianzaSel.getDetallePastos(climaCtx).titulo}
                      </p>
                      <ul className="space-y-2.5">
                        {(textosPecuarioTrad
                          ? textosPecuarioTrad.pastos.puntos
                          : crianzaSel.getDetallePastos(climaCtx).puntos
                        ).map((p, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 rounded-xl bg-[#FFF9DE]/60 p-3.5"
                          >
                            <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#009C00]" />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {detalleModal === "salud_ganado" && crianzaSel && climaCtx && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        {textosPecuarioTrad
                          ? textosPecuarioTrad.salud.titulo
                          : crianzaSel.getDetalleSalud(climaCtx).titulo}
                      </p>
                      <ul className="space-y-2.5">
                        {(textosPecuarioTrad
                          ? textosPecuarioTrad.salud.puntos
                          : crianzaSel.getDetalleSalud(climaCtx).puntos
                        ).map((p, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 rounded-xl bg-[#FFC4E1]/30 p-3.5"
                          >
                            <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#FF287A]" />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {detalleModal === "cobertizo_terreno" && crianzaSel && climaCtx && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        {textosPecuarioTrad
                          ? textosPecuarioTrad.cobertizo.titulo
                          : crianzaSel.getDetalleCobertizo(climaCtx).titulo}
                      </p>
                      <ul className="space-y-2.5">
                        {(textosPecuarioTrad
                          ? textosPecuarioTrad.cobertizo.puntos
                          : crianzaSel.getDetalleCobertizo(climaCtx).puntos
                        ).map((p, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 rounded-xl bg-[#D7E6C6]/50 p-3.5"
                          >
                            <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#009C00]" />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {detalleModal === "pyme_local" && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        {lluviaFuerte || lluviaMod
                          ? tx(
                              "Protege tu mercadería y tu local de las lluvias",
                              "Jallut aljañanakamsa qhatu utamsa jark'aqam",
                              "Paramanta rantikunaykitapas qhatu wasiykitapas amachay"
                            )
                          : tx(
                              "Mantén tu bodega o tienda lista y segura",
                              "Qhatu utam q'oma ukhamarak aski imam",
                              "Qhatu wasiykita ch'uyata allinta hap'iy"
                            )}
                      </p>
                      <ul className="space-y-2.5">
                        <li className="flex items-start gap-2.5 rounded-xl bg-[#FFF9DE]/65 p-3.5">
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#003462]" />
                          <span>
                            {tx(
                              "Sube sacos de azúcar, arroz, fideos y cajas sobre maderas o tarimas (nunca directo al suelo húmedo).",
                              "Aljañ kustalanaksa cajanaksa lawa patxaru ucham, janiw ch'aran uraqiru.",
                              "Rantikuna kustalkunata cajakunatapas k'ullu patapi churay, ama ch'aran pampapichu."
                            )}
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5 rounded-xl bg-[#F2FBFF] p-3.5">
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#003462]" />
                          <span>
                            {tx(
                              "Revisa techos, calaminas y canaletas; una sola gotera puede malograr mercadería de varios días.",
                              "Tichunaka, kalamina ch'aqirinaka askicham; mä ch'aqax walja aljaña q'añuchaspa.",
                              "Wasi qatata kalamina sut'uqkunatapas allichay; huk sut'ulla achka rantikunata waqllichinman."
                            )}
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5 rounded-xl bg-[#D7E6C6]/50 p-3.5">
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#009C00]" />
                          <span>
                            {tx(
                              "Si llueve fuerte, adelanta tus pedidos a proveedores para no quedarte sin productos básicos.",
                              "Walja jallu purinkipanxa nayraqat aljañanakam apayanisim jan pist'añataki.",
                              "Sinchi para chayamuptinqa ñawpaqta rantikunaykikunata apachimuy ama pisichinaykipaq."
                            )}
                          </span>
                        </li>
                      </ul>
                    </div>
                  )}

                  {detalleModal === "seguros_guia" && (
                    <div className="space-y-3">
                      <div className="rounded-xl border-2 border-amber-300 bg-[#FFF9DE] p-3.5">
                        <div className="text-xs font-black uppercase tracking-wide text-[#003462]">
                          {tx("Ojo: aclaración muy importante", "Wali wakiskir yatiyäwi", "Allin yuyaychay")}
                        </div>
                        <p className="mt-1 text-sm font-bold text-[#003462]">
                          {tx(
                            "El Seguro de Desgravamen NO cubre tu cosecha, ganado ni mercadería.",
                            "Seguro de Desgravamen ukaqa JANIW yapumsa uywamsa qhatumsa jark'aqkiti.",
                            "Desgravamen Seguroqa MANAM chakraykita, uywaykita nitaq qhatuykita amachanchu."
                          )}
                        </p>
                        <p className="mt-1 text-xs leading-snug text-slate-700">
                          {tx(
                            "El desgravamen solo paga el saldo de tu deuda si el titular fallece o sufre invalidez total y permanente, protegiendo a tu familia.",
                            "Desgravamen ukaqa deuda jilt'apakiw phuqhi titularax jiwxi jan ukax invalidez tuqin uñjasi ukhaxa.",
                            "Desgravamenqa manuyki puchullantam pagan titular wañuptin utaq invalidez kaptin, aylluykita amachaspa."
                          )}
                        </p>
                      </div>

                      <div className="rounded-xl border border-emerald-200 bg-[#D7E6C6]/45 p-3.5">
                        <div className="text-sm font-black text-[#003462]">
                          {tx(
                            "Seguro Agrícola (de Rendimiento)",
                            "Yapu jark'aqiri Seguro Agrícola",
                            "Chakra amachaq Seguro Agrícola"
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-snug text-slate-700">
                          {tx(
                            "Protege la inversión de tus cultivos frente a riesgos climáticos como heladas, sequías y lluvias excesivas (disponible al solicitar tu crédito agrícola, hasta 10 hectáreas).",
                            "Yapuman qullqi uchatam jark'aqi juyphit, waña pachat ukhamarak walja jallut (crédito agrícola ukanxa 10 hectáreakama).",
                            "Chakrayki qullqi churasqaykita amachan qasamanta, ch'aki pachamanta sinchi paramantawan (10 hectáreakama)."
                          )}
                        </p>
                      </div>

                      <div className="rounded-xl border border-sky-200 bg-[#F2FBFF] p-3.5">
                        <div className="text-sm font-black text-[#003462]">
                          {tx(
                            "Seguro Multiriesgo (Negocio Seguro)",
                            "Qhatu jark'aqiri Seguro Multiriesgo",
                            "Qhatu amachaq Seguro Multiriesgo"
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-snug text-slate-700">
                          {tx(
                            "Pensado para bodegas y negocios PYME: cubre los bienes adquiridos con crédito o declarados en tu local ante incendios, desastres naturales y otros riesgos imprevistos.",
                            "Bodeganakataki ukhamarak qhatunakataki: ninat, jach'a pachamama jan walinakat qhatu utaman imatanaka jark'aqi.",
                            "Bodegakunapaq qhatukunapaqwan: ninamanta, hatun desastre natural nisqamanta qhatu wasiykipi kaqkunata amachan."
                          )}
                        </p>
                      </div>

                      <a
                        href="https://losandes.pe/seguros/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-[46px] w-full items-center justify-center gap-1.5 rounded-[8px] border-2 border-[#003462] bg-white px-4 text-sm font-black text-[#003462] hover:bg-sky-50"
                      >
                        <span>
                          {tx(
                            "Ver todos los seguros en losandes.pe",
                            "losandes.pe/seguros ukan uñjaña",
                            "losandes.pe/seguros nisqapi qhaway"
                          )}
                        </span>
                        <ChevronRight className="h-4 w-4" />
                      </a>
                    </div>
                  )}

                  {detalleModal === "finanzas_guia" && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        {actividad === "PYME"
                          ? tx(
                              "Ordena la plata de tu bodega o tienda",
                              "Qhatu qullqim sum apnaqam",
                              "Qhatuyki qullqita allinta kamachiy"
                            )
                          : actividad === "PECUARIO"
                          ? tx(
                              "Ordena la plata de tu leche, queso o engorde",
                              "Millk'i, kisu jan ukax uywa qullqim sum apnaqam",
                              "Lichi, kisu utaq uywa qullqiykita allinta kamachiy"
                            )
                          : tx(
                              "Ordena la plata de tu campaña agrícola",
                              "Yapu qullqim sum apnaqam",
                              "Chakra qullqiykita allinta kamachiy"
                            )}
                      </p>
                      <ul className="space-y-2.5">
                        <li className="flex items-start gap-2.5 rounded-xl bg-[#FFF9DE]/65 p-3.5">
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#003462]" />
                          <span>
                            {actividad === "PYME"
                              ? tx(
                                  "Separa la caja del negocio de los gastos de casa: así sabrás cuánto ganas realmente y podrás reponer mercadería sin quedarte sin capital.",
                                  "Qhatu qullqimpi uta qullqimpi jaljam: ukhamat qawqhas gananciamax yatiñataki.",
                                  "Qhatu qullqita wasi qullqimanta t'aqay: chaynapim yachanki hayk'atam gananki."
                                )
                              : tx(
                                  "Anota lo que gastas en semillas, abono, forraje o remedios: te ayuda a saber tu costo real antes de vender.",
                                  "Jatha, wanu, awina, qulla tukjatam qillqt'asim: janïr aljasina chanip yatiñataki.",
                                  "Mujuta, wanuta, awinata, hampita gastasqaykita qillqay: manaraq rantikuchkaspa chaninta yachanapaq."
                                )}
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5 rounded-xl bg-[#F2FBFF] p-3.5">
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#003462]" />
                          <span>
                            {actividad === "PYME"
                              ? tx(
                                  "Guarda una parte pequeña cada semana (ej. S/ 20 a S/ 50) como reserva para días de lluvia fuerte o para tu cuota.",
                                  "Sapa simana jisk'a qullqi imxatam (S/ 20 - S/ 50) jallu urunakataki jan ukax cuotamataki.",
                                  "Sapa simana pisillata waqaychay (S/ 20 - S/ 50) para p'unchaykunapaq utaq cuotaykipaq."
                                )
                              : tx(
                                  "Reserva una parte de tus ingresos buenos para imprevistos del clima (remedios, forraje seco o flete).",
                                  "Suma aljäwit mä jisk'a qullqi imxatam juyphi jan ukax jallu urunakataki.",
                                  "Allin rantikuykimanta huk parteta waqaychay qasapaq utaq parapaq (hampi, awina, flete)."
                                )}
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5 rounded-xl bg-[#D7E6C6]/50 p-3.5">
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#009C00]" />
                          <span>
                            {tx(
                              "Si ves que el clima atrasa tus ventas o cosecha, avisa a tu asesor 20–30 días antes del vencimiento para buscar una solución a tiempo.",
                              "Pacha jan walipan aljäwim qhiparipanxa, 20–30 uru nayraqat asesoramamp aruskipam.",
                              "Parawan qasawan rantikuyki qhipariptinqa, 20–30 p'unchay ñawpaqta asesorniykiwan rimay."
                            )}
                          </span>
                        </li>
                      </ul>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setDetalleModal(null)}
                  className="mt-5 h-[50px] w-full rounded-[8px] bg-[#003462] text-base font-bold text-white hover:bg-[#0A497F]"
                >
                  {tx("Listo / Volver", "Waliki · Kutt'aña", "Allinmi · Kutiy")}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {/* MODAL FORMULARIO DE APOYO EN PAGOS O ASESORÍA DE COSECHA */}
      {modalAsesoria && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 sm:items-center sm:p-4"
          onClick={() => setModalAsesoria(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-[#FFD000] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#003462]">
                  {tx("Atención personalizada", "Asesor yanapt'a", "Asesor yanapay")}
                </span>
                <h3 className="mt-1 text-lg font-black leading-tight text-[#003462]">
                  {tx(
                    "Déjanos tus datos y te ayudamos",
                    "Datosanakam jaytam, yanapt'apxämäma",
                    "Datosniykita saqiy, yanapasqaykiku"
                  )}
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  {tx(
                    `Zona registrada: ${tituloZona}`,
                    `Markama: ${tituloZona}`,
                    `Llaqtayki: ${tituloZona}`
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalAsesoria(false)}
                className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {leadEnviado ? (
              <div className="mt-5 space-y-4 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check className="h-8 w-8" />
                </div>
                <div>
                  <h4 className="text-base font-black text-[#003462]">
                    {tx(
                      "¡Gracias! Recibimos tu solicitud",
                      "¡Yuspagara! Mayiwim katuqtawa",
                      "¡Añaychayki! Mañakuyniykita chaskirqayku"
                    )}
                  </h4>
                  <p className="mt-1.5 text-sm leading-snug text-slate-600">
                    {tx(
                      `Un asesor de Los Andes de ${tituloZona} te contactará al ${leadTelefono} para apoyarte.`,
                      `Los Andes asesorax ${leadTelefono} telefonur jawstäma yanapt'añataki.`,
                      `Los Andes asesormi ${leadTelefono} telefonoykiman waqyasunki yanapanasuykipaq.`
                    )}
                  </p>
                </div>
                <a
                  href="https://pidetucredito.losandes.pe/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-[46px] w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#FFD000] px-4 text-sm font-black text-[#003462] hover:bg-[#ffde4b]"
                >
                  <span>
                    {tx(
                      "Ir también a Pide tu Crédito",
                      "Pide tu Crédito ukar saram",
                      "Pide tu Crédito nisqaman riy"
                    )}
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setModalAsesoria(false)}
                  className="h-[46px] w-full rounded-[8px] bg-[#003462] text-sm font-bold text-white hover:bg-[#0A497F]"
                >
                  {tx("Listo / Volver", "Waliki · Kutt'aña", "Allinmi · Kutiy")}
                </button>
              </div>
            ) : (
              <form
                className="mt-4 space-y-3.5"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const nom = leadNombre.trim();
                  const telLimpio = leadTelefono.replace(/\D/g, "");
                  if (nom.length < 3) {
                    setLeadError("Por favor escribe tu nombre.");
                    return;
                  }
                  if (telLimpio.length < 9) {
                    setLeadError("Por favor ingresa un número de celular válido (9 dígitos).");
                    return;
                  }
                  if (!leadConsentimiento) {
                    setLeadError("Marca la casilla de autorización para que podamos contactarte.");
                    return;
                  }
                  setLeadError(null);
                  setLeadEnviando(true);
                  try {
                    await trackEventoCliente("solicitud_asesoria", {
                      nombre: nom,
                      telefono: telLimpio,
                      motivo: leadMotivo,
                      mensaje: leadMensaje.trim(),
                      consentimientoDatos: true,
                    });
                    const key = "los_andes_solicitudes_ayni";
                    const prev = JSON.parse(localStorage.getItem(key) || "[]");
                    prev.push({
                      fecha: new Date().toISOString(),
                      zona: tituloZona,
                      actividad,
                      producto: productoSel?.nombre || crianzaSel?.nombre || null,
                      nombre: nom,
                      telefono: telLimpio,
                      motivo: leadMotivo,
                      mensaje: leadMensaje.trim(),
                    });
                    localStorage.setItem(key, JSON.stringify(prev));
                  } catch {
                    // Respaldo silencioso
                  } finally {
                    setLeadEnviando(false);
                    setLeadEnviado(true);
                  }
                }}
              >
                <div>
                  <label className="block text-xs font-extrabold text-[#003462]">
                    {tx("Tu nombre completo *", "Sutim *", "Sutiyki *")}
                  </label>
                  <input
                    type="text"
                    value={leadNombre}
                    onChange={(e) => setLeadNombre(e.target.value)}
                    placeholder={tx("Ej. Juan Quispe", "Ej. Juan Quispe", "Ej. Juan Quispe")}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#003462] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#003462]">
                    {tx("Tu celular o WhatsApp *", "Celularama / WhatsApp *", "Celularniyki / WhatsApp *")}
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={leadTelefono}
                    onChange={(e) => setLeadTelefono(e.target.value)}
                    placeholder="9XXXXXXXX"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#003462] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#003462]">
                    {tx("¿En qué te apoyamos?", "¿Kunan yanapt'irisma?", "¿Imapitaq yanapasqaykiku?")}
                  </label>
                  <div className="mt-1.5 grid grid-cols-1 gap-2">
                    {(
                      [
                        {
                          id: "pago",
                          label: tx(
                            "Cómo pagar o reprogramar mi cuota",
                            "Cuotaj phuqhañataki yanapt'a",
                            "Cuotayta imayna pagaypaq yanapay"
                          ),
                        },
                        {
                          id: "cosecha",
                          label: tx(
                            "Asesoría para cuidar mi cosecha o ganado",
                            "Yapuj / uywaj uñjañataki asesoría",
                            "Cosechayta / uywayta qhawanapaq yuyaychay"
                          ),
                        },
                        {
                          id: "ambos",
                          label: tx("Ambos temas", "Panpacha", "Iskaynin"),
                        },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setLeadMotivo(opt.id)}
                        className={`rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition ${
                          leadMotivo === opt.id
                            ? "border-[#003462] bg-sky-50 text-[#003462]"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#003462]">
                    {tx("Cuéntanos brevemente (opcional)", "Jisk'a arum qillqta (munasax)", "Pisillata willawayku (munaspaqa)")}
                  </label>
                  <textarea
                    rows={2}
                    value={leadMensaje}
                    onChange={(e) => setLeadMensaje(e.target.value)}
                    placeholder={tx(
                      "Ej. Mi cosecha se retrasó por lluvia y quiero coordinar...",
                      "Ej. Jallumpix yapuj qhipariwa...",
                      "Ej. Parawan cosechay qhiparin..."
                    )}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-[#003462] focus:outline-none"
                  />
                </div>

                <label className="flex items-start gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px] leading-snug text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={leadConsentimiento}
                    onChange={(e) => setLeadConsentimiento(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-[#003462] focus:ring-[#003462]"
                  />
                  <span>
                    {tx(
                      "Autorizo a Los Andes a usar mis datos solo para contactarme sobre esta consulta (Ley N.º 29733).",
                      "Los Andes asesorax jawst'añapatakiki datosanakaj uñjañap munta (Ley N.º 29733).",
                      "Los Andes asesor kay tapukuymanta waqyananpaqlla datosniyta churani (Ley N.º 29733)."
                    )}
                  </span>
                </label>

                {leadError && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                    {leadError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={leadEnviando}
                  className="flex h-[50px] w-full items-center justify-center rounded-[8px] bg-[#FFD000] text-base font-black text-[#003462] shadow-sm transition hover:bg-[#ffde4b] active:scale-[0.98] disabled:opacity-60"
                >
                  {leadEnviando
                    ? tx("Enviando...", "Apayaskiwa...", "Apachichkan...")
                    : tx("Enviar y pedir llamada", "Apayaña · Jawst'aña mayiña", "Apachiy · Waqyanayta mañakuy")}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

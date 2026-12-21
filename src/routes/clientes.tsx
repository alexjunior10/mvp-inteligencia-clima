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
  | "cobertizo_terreno";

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

/** Convierte textos pensados para asesor ("Ver en la visita...", "Preguntar si...") en trato directo al cliente ("tú"). */
function adaptarTextoParaCliente(texto: string): string {
  return texto
    .replace(/^Ver en la visita si\s+/i, "Revisa si ")
    .replace(/^Entrar al cacaotal y ver si el cliente\s+/i, "Entra a tu cacaotal y revisa si ")
    .replace(/^Preguntar si ya\s+/i, "Asegúrate de si ya ")
    .replace(/^Preguntar si\s+/i, "Ten en cuenta si ")
    .replace(/^Preguntar cómo\s+/i, "Ten previsto cómo ")
    .replace(/^Preguntar dónde\s+/i, "Asegura dónde ")
    .replace(/^Confirmar si\s+/i, "Asegúrate de si ")
    .replace(/^Confirmar fecha\s+/i, "Ten clara la fecha ")
    .replace(/^Confirmar\s+/i, "Verifica ")
    .replace(/^Ver si\s+/i, "Revisa si ")
    .replace(/^Revisar si\s+/i, "Revisa si ")
    .replace(/^Revisar que\s+/i, "Revisa que ")
    .replace(/\by el cliente gasta más\b/gi, "y terminas gastando más")
    .replace(/\bcuando coseche\b/gi, "cuando coseches")
    .replace(/\bcon el cliente\b/gi, "en tu chacra")
    .replace(/\bel cliente\b/gi, "tú");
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
      setGpsMsg("Tu navegador no permite ubicación automática. Elige tu distrito abajo.");
      return;
    }
    setGpsMsg("Buscando tu ubicación...");
    const onSuccess = (pos: GeolocationPosition) => {
      setGpsCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      setUsarGps(true);
      setGpsMsg("¡Listo! Ubicación detectada.");
    };
    const onFallbackError = (err: GeolocationPositionError) => {
      if (err.code === 1) {
        setGpsMsg("Permiso de ubicación bloqueado. Actívalo en el candado del navegador o elige tu distrito.");
      } else {
        setGpsMsg("No se pudo detectar ubicación automática (en PC requiere Ubicación de Windows). Elige tu distrito en la lista.");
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
  const resumenPecuario =
    crianzaSel && climaCtx ? crianzaSel.getResumenClima(climaCtx) : null;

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
        ? "¡Hola! Soy Ayni, tu guía del clima en Los Andes. ¿Dónde trabajas hoy?"
        : pasoOnboarding === 2
        ? `¡Qué buena tierra es ${lugarCorto}! Cuéntame, ¿qué trabajas allá?`
        : actividad === "PECUARIO"
        ? `¡Excelente! ¿Qué animal crías, produces o vendes en ${lugarCorto}?`
        : `¡Excelente! ¿Qué cultivo principal trabajas en ${lugarCorto}?`;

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
                  Tu aviso semanal de clima
                </h1>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-extrabold text-[#FFD000]">
              Paso {pasoOnboarding} de 3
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
                  <span>Ayni · Tu guía del clima</span>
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
                    <span className="text-sm font-extrabold text-[#003462]">Elige tu zona</span>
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
                    <span>{usarGps ? "GPS listo" : "Usar mi GPS"}</span>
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
                      placeholder="Escribe tu caserío, anexo o barrio (opcional)"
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
                    <p className="mt-1 text-[11px] text-slate-500">Buscando en {departamentoSel}...</p>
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
                    <span className="text-sm font-extrabold text-[#003462]">¿Qué trabajas?</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPasoOnboarding(1)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#003462] hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Atrás</span>
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2.5">
                  {(
                    [
                      {
                        id: "AGRICOLA",
                        label: "Chacra / Cultivos",
                        foto: "/images/clientes/chacra-cultivos.jpg",
                        pos: "object-center",
                      },
                      {
                        id: "PECUARIO",
                        label: "Ganado / Crianza",
                        foto: "/images/clientes/pecuario-vacas.jpg",
                        pos: "object-center",
                      },
                      {
                        id: "PYME",
                        label: "Tienda / Negocio",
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
                      <span className="text-sm font-extrabold text-[#003462]">Elige tu cultivo principal</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPasoOnboarding(2)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#003462] hover:underline"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Atrás</span>
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {productosZona.map((prod) => {
                      const active = productoId === prod.id;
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
                            <span className="truncate">{prod.nombre}</span>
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
                          ¿Qué animal crías, produces o vendes?
                        </div>
                        <div className="text-[11px] font-medium text-slate-500">
                          Puedes marcar uno o varios (ej. Vacas + Leche y Queso)
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPasoOnboarding(2)}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#003462] hover:underline"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Atrás</span>
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {crianzasZona.map((crianza) => {
                      const active = crianzasSeleccionadas.includes(crianza.id);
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
                            <span className="truncate text-xs font-extrabold">{crianza.nombre}</span>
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
                {pasoOnboarding === 1
                  ? "Continuar"
                  : pasoOnboarding === 2 && actividad !== "PYME"
                  ? "Continuar"
                  : "Ver mi aviso de clima"}
              </span>
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-3 gap-2 rounded-2xl border border-sky-200/80 bg-white/80 p-2.5 text-center">
              <div className="rounded-xl bg-[#F2FBFF] px-1.5 py-2">
                <div className="text-base">🌧️</div>
                <div className="mt-0.5 text-[10px] font-extrabold leading-tight text-[#003462]">
                  Lluvias 7 días
                </div>
              </div>
              <div className="rounded-xl bg-[#F2FBFF] px-1.5 py-2">
                <div className="text-base">❄️</div>
                <div className="mt-0.5 text-[10px] font-extrabold leading-tight text-[#003462]">
                  Aviso de heladas
                </div>
              </div>
              <div className="rounded-xl bg-[#F2FBFF] px-1.5 py-2">
                <div className="text-base">🐄</div>
                <div className="mt-0.5 text-[10px] font-extrabold leading-tight text-[#003462]">
                  Guía para tu zona
                </div>
              </div>
            </div>

            <p className="text-center text-[11px] text-slate-500">
              Servicio informativo gratuito de Los Andes · No solicitamos DNI ni datos personales.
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
    const datoLocal = getDatoCuriosoLocalidad(
      distritoActual.id,
      distritoActual.distrito,
      departamentoSel
    );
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
                  Preparando tu aviso de clima para {caserioSel ? caserioSel.label : distritoActual.distrito.split(" (")[0]}...
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#003462]">
                <Sparkles className="h-3.5 w-3.5 text-[#FFD000]" />
                <span>Dato de tu zona</span>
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
    tc?.nombreRioConNombreMasCercano || tc?.nombreRioMasCercano || "Río o quebrada de la zona";
  const viaNombre =
    tc?.nombreViaConNombreMasCana || tc?.nombreViaMasCercana || "Carretera o vía cercana";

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
                  ? `Tu cultivo: ${productoSel.nombre}`
                  : actividad === "PECUARIO" && crianzaSel
                  ? `Tu crianza: ${crianzaSel.nombre}`
                  : actividad === "PECUARIO"
                  ? "Actividad: Ganado / Crianza"
                  : "Actividad: Tienda / Negocio"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setPasoOnboarding(1);
              setPaso("onboarding");
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#00C8FF]/50 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Cambiar</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-5 px-4 pt-5">
        {/* BLOQUE 1: CLIMA MACRO EN 4 BOTONES TÁCTILES */}
        <section className="rounded-2xl border border-[#DBDCDF] bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#003462]">
              ¿Cómo viene el clima esta semana?
            </h2>
            <span className="text-[11px] font-semibold text-slate-500">
              Toca una tarjeta para ver más detalle
            </span>
          </div>

          <p className="mt-1.5 text-sm leading-snug text-slate-700">
            {lluviaFuerte
              ? "Se esperan lluvias fuertes en los próximos días. Limpia tus zanjas y cuida tu salida al camino."
              : lluviaMod
              ? "Habrá lluvias moderadas esta semana. Buena humedad, cuidando que no se empoce el agua."
              : heladaFuerte
              ? "Se esperan madrugadas muy frías con heladas. Abriga bien tus cultivos y animales."
              : "Semana con pocas lluvias y clima tranquilo para avanzar en tu chacra o negocio."}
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
                <div className="text-[10px] font-bold uppercase text-slate-500">Lluvias</div>
                <div className="text-sm font-black text-[#131927]">
                  {lluviaFuerte ? "Lluvias fuertes" : lluviaMod ? "Moderadas" : "Pocas lluvias"}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#003462]">
                  Ver los 7 días ›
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
                <div className="text-[10px] font-bold uppercase text-slate-500">Noches</div>
                <div className="text-sm font-black text-[#131927]">
                  {heladaFuerte ? "Heladas fuertes" : nocheFria ? "Noches frías" : "Templadas"}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#003462]">Ver consejo ›</div>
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
                <div className="text-[10px] font-bold uppercase text-slate-500">Ríos / Quebrada</div>
                <div className="text-sm font-black text-[#131927]">
                  {rioCerca ? "Cauce cercano" : rioMedio ? "Vigilar lluvia" : "Zona segura"}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#003462]">Ver río cercano ›</div>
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
                <div className="text-[10px] font-bold uppercase text-slate-500">Caminos</div>
                <div className="text-sm font-black text-[#131927]">
                  {caminoDificil ? "Trocha delicada" : caminoRural ? "Camino rural" : "Paso normal"}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#003462]">Ver vía cercana ›</div>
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
                    ? productoSel.nombre
                    : crianzaSel
                    ? crianzaSel.nombre
                    : actividad === "PECUARIO"
                    ? "Ganadería"
                    : "Comercio"}
                </span>
                <p className="mt-1 text-sm font-extrabold text-white">
                  {afectacionProd
                    ? afectacionProd.titulo
                    : resumenPecuario
                    ? resumenPecuario.titulo
                    : "Qué cuidar esta semana"}
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-5 md:col-span-7">
              {actividad === "PECUARIO" && (
                <div className="mb-3 flex flex-wrap items-center gap-1.5 border-b border-slate-100 pb-2.5">
                  <span className="mr-1 text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
                    {crianzasSeleccionadas.length > 1 ? "Tus elegidos y otros:" : "Ver otro:"}
                  </span>
                  {[
                    ...crianzasZona.filter((c) => crianzasSeleccionadas.includes(c.id)),
                    ...crianzasZona.filter((c) => !crianzasSeleccionadas.includes(c.id)),
                  ].map((c) => {
                    const active = crianzaId === c.id;
                    const elegido = crianzasSeleccionadas.includes(c.id);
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
                        {c.nombre}
                      </button>
                    );
                  })}
                </div>
              )}

              <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#003462]">
                {productoSel
                  ? `Cuidados para tu ${productoSel.nombre} esta semana`
                  : crianzaSel
                  ? `Cuidados para ${crianzaSel.nombre} esta semana`
                  : "Cuidados para tu trabajo esta semana"}
              </h2>

              {productoSel && afectacionProd ? (
                <>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {adaptarTextoParaCliente(afectacionProd.resumen)}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {afectacionProd.queMirar.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs font-medium text-slate-800">
                        <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                          {i + 1}
                        </span>
                        <span>{adaptarTextoParaCliente(item)}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : crianzaSel && resumenPecuario ? (
                <>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {resumenPecuario.resumen}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {resumenPecuario.queMirar.map((item, i) => (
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
                        ? "Mantén corrales o cobertizos secos y guarda alimento seco bajo techo."
                        : "Coloca tus sacos y mercadería sobre maderas o tarimas para evitar humedad."}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>Revisa techos, canaletas y salidas de agua antes de lluvias fuertes.</span>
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
              Consejos clave para esta semana
            </h2>
            <span className="text-[11px] font-semibold text-slate-500">
              Toca una tarjeta para ver las recomendaciones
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
                  <div className="text-sm font-black text-[#003462]">Pastos, Avena y Alfalfa</div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    Cuándo orear la alfalfa húmeda, cuidar fardos y evitar la alicuya.
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    Ver consejos ›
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
                  <div className="text-sm font-black text-[#003462]">Salud de tu Ganado</div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    Abrigo para crías y terneros, vacunas SENASA y ganado recién comprado.
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    Ver consejos ›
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
                  <div className="text-sm font-black text-[#003462]">Tu Cobertizo y Terreno</div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    Techo contra viento frío, zanjas en el corral y cuidado de punto fijo.
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    Ver consejos ›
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
                  <div className="text-sm font-black text-[#003462]">Plagas y hojas</div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    Revisa manchas en hojas, hongos o pudrición por exceso de humedad.
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    Ver consejos ›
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
                  <div className="text-sm font-black text-[#003462]">Salud familiar</div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    Cuidados contra gripe, tos y agua estancada cerca de tu hogar.
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    Ver consejos ›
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
                  <div className="text-sm font-black text-[#003462]">Tu terreno y época</div>
                  <p className="mt-1 text-xs leading-snug text-slate-700">
                    En qué etapa está tu campaña y si el agua corre o se junta en tu zona.
                  </p>
                  <div className="mt-2.5 text-[11px] font-extrabold text-[#003462]">
                    Ver consejos ›
                  </div>
                </div>
              </button>
            </div>
          )}
        </section>

        {/* BLOQUE 4: CÓMO TE APOYA LOS ANDES (PALETA OFICIAL + BANCO DE FOTOS) */}
        <section className="rounded-2xl border-2 border-[#00C8FF] bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <DestelloLosAndes color="#00C8FF" className="h-5 w-5 shrink-0" />
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#003462]">
                  ¿Cómo te apoya Los Andes?
                </h2>
                <p className="text-xs text-slate-600">
                  Opciones voluntarias para cuidar tu campaña, tu familia y tu tiempo
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#FFD000] px-3 py-1 text-[10px] font-black text-[#003462]">
              Consulta en tu agencia más cercana
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="overflow-hidden rounded-xl border border-[#DBDCDF] bg-slate-50">
              <img
                src="/images/clientes/asesor-rural.jpg"
                alt="Crédito Awa y Agropecuario"
                className="h-32 w-full object-cover"
              />
              <div className="p-3">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#003462]">
                  <Sparkles className="h-3.5 w-3.5 text-[#FFD000]" />
                  <span>
                    {actividad === "PECUARIO"
                      ? "Cobertizo, Comederos y Forraje"
                      : "Crédito Awa / Agropecuario"}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-700">
                  {actividad === "PECUARIO"
                    ? "¿Falta techar tu cobertizo, hacer bebederos o guardar avena? Consulta por financiamiento con cuotas adaptadas a tu leche o engorde."
                    : "¿Necesitas mejorar zanjas, reservorio o capital para tu campaña con pagos según tu cosecha?"}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#DBDCDF] bg-slate-50">
              <img
                src="/images/clientes/asesora-agricultor.jpg"
                alt="Seguro Agrícola y Negocio Seguro"
                className="h-32 w-full object-cover"
              />
              <div className="p-3">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#003462]">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                  <span>
                    {actividad === "PECUARIO"
                      ? "Compra en Feria y Protección"
                      : "Seguro Agrícola / Negocio"}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-700">
                  {actividad === "PECUARIO"
                    ? "Para que no tengas que malvender tus animales por el clima: consulta por desembolso rápido y seguro familiar."
                    : "Protege tu cosecha, negocio o familia frente a lluvias fuertes, heladas o imprevistos."}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#DBDCDF] bg-slate-50">
              <img
                src="/images/clientes/asesor-celular.jpg"
                alt="Paga fácil por Yape o Agente"
                className="h-32 w-full object-cover"
              />
              <div className="p-3">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#003462]">
                  <Smartphone className="h-3.5 w-3.5 text-sky-700" />
                  <span>Paga por Yape o Agente</span>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-700">
                  {actividad === "PECUARIO"
                    ? "En días de lluvia o feria, evita caminar con efectivo: paga tus letras desde tu celular sin viajar hasta la oficina."
                    : "Si llueve fuerte y el camino se complica, paga desde tu celular sin viajar hasta la oficina."}
                </p>
              </div>
            </div>
          </div>
        </section>

        <footer className="pb-4 text-center text-[11px] text-slate-500">
          Los Andes · Aviso informativo gratuito para nuestros clientes · Datos en vivo de clima y mapas públicos.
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
            : detalleModal === "salud"
            ? "/images/clientes/asesor-pyme.jpg"
            : actividad === "PECUARIO"
            ? "/images/clientes/pecuario-vacas.jpg"
            : "/images/clientes/chacra-cultivos.jpg";

        const modalFotoPos = detalleModal === "salud" ? "object-[center_15%]" : "object-center";

        const modalTitulo =
          detalleModal === "lluvias"
            ? "Lluvias de los próximos 7 días"
            : detalleModal === "frio"
            ? "Frío y heladas en la madrugada"
            : detalleModal === "rio"
            ? "Cuidado con ríos y quebradas"
            : detalleModal === "caminos"
            ? "Caminos y salida a la feria"
            : detalleModal === "plagas"
            ? "Cuida las hojas y evita plagas"
            : detalleModal === "salud"
            ? "Cuida la salud de tu familia"
            : detalleModal === "zona"
            ? "Tu terreno y época del cultivo"
            : detalleModal === "pastos_forraje"
            ? "Pastos, avena y alfalfa"
            : detalleModal === "salud_ganado"
            ? "Salud de tu ganado y crías"
            : "Tu cobertizo y terreno";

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
                      Consejo de Ayni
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
                        Así viene la lluvia esta semana en {distritoActual.distrito.split(" (")[0]}:
                      </p>
                      {pronostico7d.length > 0 ? (
                        <div className="space-y-2">
                          {pronostico7d.map((d) => {
                            const info = getLluviaDiaSimple(d.pptMm);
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
                                  <span className="font-extrabold capitalize">{d.etiquetaDia}</span>
                                </div>
                                <span className="font-bold">{info.label}</span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="rounded-xl bg-[#F2FBFF] p-3.5">
                          Se esperan lluvias de temporada; limpia tus zanjas para que no se junte el agua.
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

                    const consejoPorTemp =
                      actividad === "PECUARIO"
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
                            ? "¡Cuidado! Vienen heladas fuertes en la madrugada."
                            : nocheFria
                            ? "¡Abrígate! Habrá noches frías cercanas a helada."
                            : "Noches frescas y tranquilas, sin heladas fuertes."}
                        </p>

                        {(min7d !== null || max7d !== null) && (
                          <div className="grid grid-cols-2 gap-2.5">
                            {min7d !== null && (
                              <div className="rounded-xl border border-sky-200 bg-[#F2FBFF] p-3 text-center">
                                <div className="text-[11px] font-bold uppercase text-slate-500">
                                  Mínima (madrugada)
                                </div>
                                <div className="mt-0.5 text-2xl font-black text-[#003462]">
                                  {Math.round(min7d)} °C
                                </div>
                              </div>
                            )}
                            {max7d !== null && (
                              <div className="rounded-xl border border-amber-200 bg-[#FFF9DE]/70 p-3 text-center">
                                <div className="text-[11px] font-bold uppercase text-slate-500">
                                  Máxima (de día)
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
                            <strong className="text-[#003462]">Según esta temperatura:</strong>{" "}
                            {consejoPorTemp}
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {detalleModal === "rio" && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        Cerca de ti pasa: {rioNombre}
                      </p>
                      <div className="rounded-xl bg-[#F2FBFF] p-3.5">
                        {rioCerca
                          ? "Cuando llueve fuerte arriba, el agua puede subir de golpe. No dejes sacos ni animales amarrados en la orilla."
                          : "No estás pegado a un río grande, pero antes de cruzar cualquier acequia o quebrada revisa que no venga cargada."}
                      </div>
                    </div>
                  )}

                  {detalleModal === "caminos" && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        Tu salida cercana: {viaNombre}
                      </p>
                      <div className="rounded-xl bg-[#FFF9DE]/70 p-3.5">
                        {caminoDificil
                          ? "Tu salida es por trocha rural; si llueve seguido puede ponerse barrosa. Coordina con tiempo cómo sacar tu producto o leche."
                          : "Tienes buen acceso hacia la vía principal y feria. Si llueve fuerte, sal temprano y maneja con cuidado."}
                      </div>
                    </div>
                  )}

                  {detalleModal === "plagas" && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        {productoSel
                          ? `Qué vigilar en tu ${productoSel.nombre} esta semana`
                          : "Qué vigilar en tus plantas esta semana"}
                      </p>
                      <div className="rounded-xl bg-[#FFF9DE]/70 p-3.5">
                        {resultado?.impactoAmpliado?.tarjeta2?.detalle ||
                          "Con la humedad y cambios de frío a sol salen manchas oscuras u hongos en las hojas."}
                      </div>
                      <div className="flex items-start gap-2.5 rounded-xl bg-[#D7E6C6]/45 p-3.5">
                        <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#009C00]" />
                        <span>
                          Camina tu chacra en la mañana, revisa debajo de las hojas y limpia zanjas si se junta agua.
                        </span>
                      </div>
                    </div>
                  )}

                  {detalleModal === "salud" && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        Primero está la salud de tu familia
                      </p>
                      <div className="rounded-xl bg-[#FFC4E1]/30 p-3.5">
                        {resultado?.impactoAmpliado?.tarjeta3?.detalle ||
                          "Con lluvias y madrugadas frías aumentan la tos, gripe y molestias. Abríguense bien al salir temprano."}
                      </div>
                      <div className="flex items-start gap-2.5 rounded-xl bg-[#F2FBFF] p-3.5">
                        <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#003462]" />
                        <span>
                          Evita charcos cerca de casa y toma siempre agua hervida o limpia.
                        </span>
                      </div>
                    </div>
                  )}

                  {detalleModal === "zona" && (
                    <div className="space-y-3">
                      {productoSel && (
                        <div className="rounded-xl bg-[#D7E6C6]/55 p-3.5">
                          <strong className="text-[#003462]">Época de tu cultivo:</strong>{" "}
                          {productoSel.getEpocaSimple(mesActual, zonaSlug)}
                        </div>
                      )}
                      <div className="rounded-xl bg-[#F2FBFF] p-3.5">
                        <strong className="text-[#003462]">En tu terreno:</strong>{" "}
                        {tc?.topografiaLocal?.posicionRelativa === "fondo_quebrada"
                          ? "Zona baja: con lluvias fuertes el agua se junta rápido. Mantén tus zanjas limpias."
                          : tc?.topografiaLocal?.posicionRelativa === "zona_alta"
                          ? "Parte alta: el agua corre hacia abajo y no se empoza."
                          : "Terreno parejo: asegúrate de que el agua tenga salida fuera de tu parcela."}
                      </div>
                    </div>
                  )}

                  {detalleModal === "pastos_forraje" && crianzaSel && climaCtx && (
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-[#003462]">
                        {crianzaSel.getDetallePastos(climaCtx).titulo}
                      </p>
                      <ul className="space-y-2.5">
                        {crianzaSel.getDetallePastos(climaCtx).puntos.map((p, idx) => (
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
                        {crianzaSel.getDetalleSalud(climaCtx).titulo}
                      </p>
                      <ul className="space-y-2.5">
                        {crianzaSel.getDetalleSalud(climaCtx).puntos.map((p, idx) => (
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
                        {crianzaSel.getDetalleCobertizo(climaCtx).titulo}
                      </p>
                      <ul className="space-y-2.5">
                        {crianzaSel.getDetalleCobertizo(climaCtx).puntos.map((p, idx) => (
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
                </div>

                <button
                  type="button"
                  onClick={() => setDetalleModal(null)}
                  className="mt-5 h-[50px] w-full rounded-[8px] bg-[#003462] text-base font-bold text-white hover:bg-[#0A497F]"
                >
                  Listo / Volver
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

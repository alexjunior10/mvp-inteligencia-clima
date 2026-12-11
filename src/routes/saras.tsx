import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import {
  Sparkles,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Compass,
  RefreshCw,
  Printer,
  Copy,
  Check,
  Building2,
  Sprout,
  ShieldAlert,
  LocateFixed,
  Mountain,
  Waves,
  Route as RouteIcon,
  Snowflake,
  Droplets,
  ShieldCheck,
  Store,
  HeartHandshake,
  ChevronDown,
  ChevronUp,
  BadgeCheck,
  SlidersHorizontal,
  BarChart3,
  X,
  Download,
} from "lucide-react";
import {
  UBIGEO_COPILOTO_CATALOG,
  DEPARTAMENTOS_UBIGEO,
  type DistritoCopilotoItem,
} from "../lib/ubigeo-copiloto";
import {
  getProductosOrdenadosPorZona,
  getEtiquetaProductoEnZona,
  getProductoAgricolaById,
  type ZonaPilotoSlug,
} from "../lib/productos-agricolas-copiloto";

export const Route = createFileRoute("/saras")({
  component: CopilotoClimaticoLightPage,
});

type ActividadTipo = "AGRICOLA" | "PECUARIO" | "PYME";

const GIROS_POR_ACTIVIDAD: Record<ActividadTipo, string[]> = {
  AGRICOLA: [
    "Cultivos de papa, maíz o granos andinos",
    "Café, cacao o frutales de selva alta",
    "Hortalizas o cultivos transitorios de valle",
  ],
  PECUARIO: [
    "Crianza de vacunos lecheros o de engorde",
    "Crianza de alpacas, llamas u ovinos",
    "Crianza de animales menores / cuyes",
  ],
  PYME: [
    "Bodega, abarrotes o comercio local",
    "Acopio y comercialización agropecuaria",
    "Taller, restaurante o servicios locales",
  ],
};

interface CopilotoResponsePayload {
  validacionGeografica: {
    permitido: boolean;
    codigoError?: string;
    mensaje?: string;
    latEvaluada?: number;
    lngEvaluada?: number;
    modoUbicacion?: string;
    departamentoDetectado?: string;
    provinciaDetectada?: string;
    distritoDetectado?: string;
    ubicacionFormateada?: string;
    localidadMasCercana?: {
      nombre: string;
      departamento: string;
      oficina: string;
      distanciaKm: number;
    };
  };
  territorioYClima?: {
    altitudMsnm: number;
    inundacion: string;
    huayco: string;
    heladas: string;
    sequiaV3Categoria?: string;
    deficitEstructuralAgua?: boolean;
    fenInundacion?: string;
    fenHuayco?: string;
    fenSequia?: string;
    accesoRutas: string;
    distanciaRedVialMetros: number;
    rutasDentro500m: number;
    cercaRioQuebradaDetectadoOsm: boolean;
    distanciaRioMetros: number | null;
    nombreViaMasCercana: string | null;
    nombreRioMasCercano: string | null;
    nombreViaConNombreMasCercana?: string | null;
    distanciaViaConNombreMetros?: number | null;
    nombreRioConNombreMasCercano?: string | null;
    distanciaRioConNombreMetros?: number | null;
    trazosQuebradasRios: Array<{
      id: string;
      nombre: string;
      tipo: "rio" | "quebrada_intermitente" | "canal";
      intermitente: boolean;
      distanciaMinimaMetros: number;
      points: Array<{ lat: number; lng: number }>;
    }>;
    puentesCercanos?: Array<{
      id: string;
      nombre: string;
      distanciaMetros: number;
      lat: number;
      lng: number;
    }>;
    trazosVias?: Array<{
      id: string;
      nombre: string;
      distanciaMinimaMetros: number;
      points: Array<{ lat: number; lng: number }>;
    }>;
    topografiaLocal?: {
      posicionRelativa: "fondo_quebrada" | "zona_alta" | "terreno_medio";
      diferenciaMetros: number;
      etiqueta: string;
      detalle: string;
    };
    sigridOficial?: {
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
        lat?: number;
        lng?: number;
      }>;
    };
  };
  telemetriaTiempoReal?: {
    tminPronostico14d: number;
    tmaxPronostico14d: number;
    pptAcumulada14dMm: number;
    diasHelada14d: number;
    pptUltimos7dMm?: number;
    pptUltimos14dMm?: number;
    pptUltimos30dMm: number;
    anomaliaEra5_30dPct: number;
    alertaCoherenciaVisita?: {
      activa: boolean;
      nivel: "ALTA" | "MODERADA" | "NORMAL";
      mensaje: string;
    };
    avisoMeteorologico: string;
  };
  oportunidadProductoYSeguro?: {
    titulo: string;
    productoCreditoSugerido?: string;
    productoMitigacion: string;
    seguroSugerido: string;
    notaSeguro: string;
  };
  impactoAmpliado?: {
    tituloBloque: string;
    tarjeta1: { titulo: string; detalle: string };
    tarjeta2: { titulo: string; detalle: string };
    tarjeta3?: { titulo: string; detalle: string };
  };
  copilotoIa?: {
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
  } | null;
}

function badgeRiesgoStyle(nivel: string) {
  if (nivel === "Alto" || nivel === "Crítica" || nivel === "Crítico") {
    return "bg-[#D9381E] text-white";
  }
  if (nivel === "Medio" || nivel === "Alta" || nivel === "Moderado") {
    return "bg-amber-400 text-slate-950";
  }
  return "bg-emerald-600 text-white";
}

function CopilotoClimaticoLightPage() {
  // 1. Ubicación por defecto: Panao (Piloto Riesgos)
  const pilotoDefault =
    UBIGEO_COPILOTO_CATALOG.find((d) => d.id === "panao-huanuco") || UBIGEO_COPILOTO_CATALOG[0]!;

  const [departamento, setDepartamento] = useState<string>(pilotoDefault.departamento);
  const [provincia, setProvincia] = useState<string>(pilotoDefault.provincia);
  const [distritoId, setDistritoId] = useState<string>(pilotoDefault.id);

  // Modo opcional GPS / búsqueda por dirección
  const [usarCoordenadaExacta, setUsarCoordenadaExacta] = useState(false);
  const [mostrarBuscadorDireccion, setMostrarBuscadorDireccion] = useState(false);
  const [addressQuery, setAddressQuery] = useState("");
  const [addressSearching, setAddressSearching] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [direccionElegida, setDireccionElegida] = useState<string | null>(null);
  const [addressResults, setAddressResults] = useState<
    Array<{ id: string; label: string; sublabel: string; lat: number; lng: number; fuente: string }>
  >([]);
  const [customLat, setCustomLat] = useState<string>(String(pilotoDefault.lat));
  const [customLng, setCustomLng] = useState<string>(String(pilotoDefault.lng));
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const handleBuscarDireccion = async () => {
    const q = addressQuery.trim();
    if (q.length < 2) return;
    setAddressSearching(true);
    setAddressError(null);
    try {
      const ctx = `${distritoActual.distrito.split(" (")[0]}, ${provincia}, ${departamento}`;
      const res = await fetch(
        `/api/v1/copiloto/geocode?q=${encodeURIComponent(q)}&context=${encodeURIComponent(ctx)}`
      );
      const data = await res.json();
      const list = Array.isArray(data?.results) ? data.results : [];
      setAddressResults(list);
      if (list.length === 0) {
        setAddressError("No se encontraron coincidencias. Prueba agregando el distrito o usa GPS.");
      }
    } catch {
      setAddressError("No se pudo consultar el buscador de direcciones.");
    } finally {
      setAddressSearching(false);
    }
  };

  // Actividad del cliente (2 clics)
  const [actividad, setActividad] = useState<ActividadTipo>("AGRICOLA");
  const [productoAgricolaId, setProductoAgricolaId] = useState<string>("");
  const zonaSelectorSlug: ZonaPilotoSlug = useMemo(() => {
    const d = distritoId.toLowerCase();
    if (d.includes("crespo") || d.includes("aucayacu")) return "aucayacu";
    if (d.includes("morochucos")) return "morochucos";
    return "panao";
  }, [distritoId]);
  const productosZonaOrdenados = useMemo(
    () => getProductosOrdenadosPorZona(zonaSelectorSlug),
    [zonaSelectorSlug]
  );
  useEffect(() => {
    setProductoAgricolaId("");
  }, [distritoId]);
  const actividadLabel =
    actividad === "AGRICOLA"
      ? "Actividad Agrícola"
      : actividad === "PECUARIO"
      ? "Actividad Pecuaria"
      : "Comercio / PYME";

  // Checklist rápido opcional (3 checks simples de campo)
  const [mostrarChecklistOpcional, setMostrarChecklistOpcional] = useState(false);
  const [chkCauceCercano, setChkCauceCercano] = useState<"No" | "Sí">("No");
  const [chkAccesoDificil, setChkAccesoDificil] = useState<"No" | "Sí">("No");
  const [chkSinResguardo, setChkSinResguardo] = useState<"No" | "Sí">("No");

  // Estado de consulta
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resultado, setResultado] = useState<CopilotoResponsePayload | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [mostrarSemaforo, setMostrarSemaforo] = useState(false);

  // Métricas de uso del Copiloto (Supabase)
  const [showMetricsModal, setShowMetricsModal] = useState(false);
  const [metricsDays, setMetricsDays] = useState<"7" | "30" | "all">("30");
  const [metricsLoading, setMetricsLoading] = useState(false);
  const [metricsError, setMetricsError] = useState<string | null>(null);
  const [metricsData, setMetricsData] = useState<{
    totalEvaluaciones: number;
    totalDescargasPdf: number;
    totalLinksCopiados: number;
    tasaDescargaPct: number;
    porZona: Array<{
      zona: string;
      distrito: string;
      departamento: string;
      evaluaciones: number;
      descargasPdf: number;
      linksCopiados: number;
      ultimoUso: string;
    }>;
    porActividad: Array<{ actividad: string; evaluaciones: number; descargasPdf: number }>;
    porProducto: Array<{ producto: string; evaluaciones: number; descargasPdf: number }>;
    ultimosEventos: Array<{
      fechaHora: string;
      accion: string;
      distrito: string;
      departamento: string;
      actividad: string;
      producto: string | null;
      riesgoIntegral: string | null;
    }>;
  } | null>(null);

  const trackCopilotoUso = (
    accion: "evaluacion" | "descarga_pdf" | "copiar_link",
    extra?: { riesgoIntegral?: string | null }
  ) => {
    try {
      const prodObj = actividad === "AGRICOLA" ? getProductoAgricolaById(productoAgricolaId) : null;
      fetch("/api/v1/copiloto/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          accion,
          departamento: resultado?.validacionGeografica?.departamentoDetectado || departamento,
          provincia: resultado?.validacionGeografica?.provinciaDetectada || provincia,
          distrito: resultado?.validacionGeografica?.distritoDetectado || distritoActual.distrito,
          actividad,
          producto: prodObj?.nombre || null,
          riesgoIntegral: extra?.riesgoIntegral ?? null,
          modoUbicacion: direccionElegida ? "direccion" : usarCoordenadaExacta ? "gps" : "distrito",
        }),
      }).catch(() => {});
    } catch {
      // No bloquear nunca al usuario por telemetría
    }
  };

  const loadMetrics = async (days: "7" | "30" | "all" = metricsDays) => {
    setMetricsLoading(true);
    setMetricsError(null);
    try {
      const res = await fetch(`/api/v1/copiloto/metrics?days=${days}`);
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        setMetricsError(json?.error || "No se pudieron cargar las métricas.");
      } else {
        setMetricsData(json);
      }
    } catch {
      setMetricsError("No se pudo conectar con el servidor de métricas.");
    } finally {
      setMetricsLoading(false);
    }
  };

  const exportMetricsCsv = () => {
    if (!metricsData) return;
    const lines = [
      "Zona,Distrito,Departamento,Evaluaciones,Descargas PDF,Links Copiados,Ultimo Uso",
      ...metricsData.porZona.map(
        (z) =>
          `"${z.zona}","${z.distrito}","${z.departamento}",${z.evaluaciones},${z.descargasPdf},${z.linksCopiados},"${z.ultimoUso}"`
      ),
    ];
    const blob = new Blob([`\uFEFF${lines.join("\n")}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `uso-copiloto-${metricsDays}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Estado interactivo del mapa (zoom, pan, capa Ríos/Topo/Satélite y respaldo Overpass desde navegador)
  const [mapZoom, setMapZoom] = useState<number>(14);
  const [mapPanOffset, setMapPanOffset] = useState<{ dLat: number; dLng: number }>({
    dLat: 0,
    dLng: 0,
  });
  const [mapLayer, setMapLayer] = useState<"rios" | "sat" | "topo">("rios");
  const [dragState, setDragState] = useState<{ x: number; y: number } | null>(null);
  const [clientWaterways, setClientWaterways] = useState<
    Array<{
      id: string;
      nombre: string;
      tipo: "rio" | "quebrada_intermitente" | "canal";
      intermitente: boolean;
      distanciaMinimaMetros: number;
      points: Array<{ lat: number; lng: number }>;
    }>
  >([]);
  const [clientRiverInfo, setClientRiverInfo] = useState<{
    distM: number | null;
    nombre: string | null;
    namedRio: string | null;
    namedRioDistM: number | null;
    loading: boolean;
  }>({ distM: null, nombre: null, namedRio: null, namedRioDistM: null, loading: false });
  const [clientRoads, setClientRoads] = useState<
    Array<{
      id: string;
      nombre: string;
      distanciaMetros: number;
      points: Array<{ lat: number; lng: number }>;
    }>
  >([]);

  const distritosPiloto = useMemo(
    () => UBIGEO_COPILOTO_CATALOG.filter((d) => d.piloto),
    []
  );

  const provinciasDeDpto = useMemo(() => {
    return Array.from(
      new Set(
        UBIGEO_COPILOTO_CATALOG.filter((d) => d.departamento === departamento).map(
          (d) => d.provincia
        )
      )
    ).sort((a, b) => a.localeCompare(b, "es"));
  }, [departamento]);

  const distritosDeProv = useMemo(() => {
    return UBIGEO_COPILOTO_CATALOG.filter(
      (d) => d.departamento === departamento && d.provincia === provincia
    );
  }, [departamento, provincia]);

  const distritoActual: DistritoCopilotoItem = useMemo(() => {
    return (
      UBIGEO_COPILOTO_CATALOG.find((d) => d.id === distritoId) ||
      distritosDeProv[0] ||
      pilotoDefault
    );
  }, [distritoId, distritosDeProv, pilotoDefault]);

  const handleSelectDepartamento = (dep: string) => {
    setDepartamento(dep);
    const first = UBIGEO_COPILOTO_CATALOG.find((d) => d.departamento === dep);
    if (first) {
      setProvincia(first.provincia);
      setDistritoId(first.id);
      setCustomLat(String(first.lat));
      setCustomLng(String(first.lng));
    }
  };

  const handleSelectProvincia = (prov: string) => {
    setProvincia(prov);
    const first = UBIGEO_COPILOTO_CATALOG.find(
      (d) => d.departamento === departamento && d.provincia === prov
    );
    if (first) {
      setDistritoId(first.id);
      setCustomLat(String(first.lat));
      setCustomLng(String(first.lng));
    }
  };

  const handleSelectDistrito = (id: string) => {
    setDistritoId(id);
    const found = UBIGEO_COPILOTO_CATALOG.find((d) => d.id === id);
    if (found) {
      setCustomLat(String(found.lat));
      setCustomLng(String(found.lng));
    }
  };

  const handleQuickPiloto = (item: DistritoCopilotoItem) => {
    setUsarCoordenadaExacta(false);
    setDepartamento(item.departamento);
    setProvincia(item.provincia);
    setDistritoId(item.id);
    setCustomLat(String(item.lat));
    setCustomLng(String(item.lng));
    if (item.vocaciones.includes("Pecuario") && !item.vocaciones.includes("Agrícola")) {
      setActividad("PECUARIO");
    } else if (item.vocaciones.includes("PYME") && !item.vocaciones.includes("Agrícola")) {
      setActividad("PYME");
    } else {
      setActividad("AGRICOLA");
    }
  };

  const handleCapturarGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus("Tu navegador no soporta GPS.");
      return;
    }
    setGpsStatus("Obteniendo ubicación GPS...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUsarCoordenadaExacta(true);
        setCustomLat(pos.coords.latitude.toFixed(5));
        setCustomLng(pos.coords.longitude.toFixed(5));
        setGpsStatus(`GPS capturado (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`);
      },
      () => {
        setGpsStatus("No se pudo obtener el GPS. Puedes usar el selector por distrito.");
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const evaluarRiesgo = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    const latToSend = usarCoordenadaExacta ? Number(customLat) : distritoActual.lat;
    const lngToSend = usarCoordenadaExacta ? Number(customLng) : distritoActual.lng;

    const totalMejoras =
      (chkCauceCercano === "Sí" ? 1 : 0) +
      (chkAccesoDificil === "Sí" ? 1 : 0) +
      (chkSinResguardo === "Sí" ? 1 : 0);
    const nivelChecklist = totalMejoras >= 2 ? "Alto" : totalMejoras === 1 ? "Medio" : "Bajo";
    const brechasTexto: string[] = [];
    if (chkCauceCercano === "Sí") brechasTexto.push("Parcela o local muy cercano a cauce/quebrada");
    if (chkAccesoDificil === "Sí") brechasTexto.push("Vía de acceso vulnerable en lluvias");
    if (chkSinResguardo === "Sí") brechasTexto.push("Sin resguardo físico básico (cobertizo/drenaje/parihuelas)");

    try {
      const res = await fetch("/api/v1/copiloto/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat: latToSend,
          lng: lngToSend,
          modoUbicacion: usarCoordenadaExacta ? "gps" : "distrito",
          departamentoSeleccionado: usarCoordenadaExacta ? undefined : distritoActual.departamento,
          provinciaSeleccionada: usarCoordenadaExacta ? undefined : distritoActual.provincia,
          distritoSeleccionado: usarCoordenadaExacta ? undefined : distritoActual.distrito,
          ruta: actividad === "PYME" ? "PYME" : "AGROPECUARIO",
          subtipoAgro: actividad === "PYME" ? undefined : actividad,
          giroLabel: actividadLabel,
          checklistSummary: {
            nivelChecklist,
            totalMejoras,
            mejorasPrioritarias: chkCauceCercano === "Sí" ? 1 : 0,
            brechasTexto,
          },
        }),
      });
      const json: CopilotoResponsePayload = await res.json();
      if (!json.validacionGeografica?.permitido) {
        setErrorMsg(
          json.validacionGeografica?.mensaje ||
            "La ubicación seleccionada está fuera de la cobertura de la plataforma."
        );
        setResultado(null);
      } else {
        setResultado(json);
        const tcJson = json.territorioYClima;
        const riesgoCalc =
          tcJson &&
          (tcJson.inundacion === "Crítica" ||
            tcJson.huayco === "Crítica" ||
            tcJson.heladas === "Crítica" ||
            tcJson.accesoRutas === "Crítico")
            ? "Alto"
            : tcJson &&
              (tcJson.inundacion === "Alta" ||
                tcJson.huayco === "Alta" ||
                tcJson.heladas === "Alta" ||
                tcJson.accesoRutas === "Moderado")
            ? "Medio"
            : "Bajo";
        trackCopilotoUso("evaluacion", { riesgoIntegral: riesgoCalc });
      }
    } catch (e: any) {
      setErrorMsg(e?.message || "No se pudo consultar el Copiloto Climático.");
    } finally {
      setIsLoading(false);
    }
  };

  // Centrar mapa al cambiar de distrito
  useEffect(() => {
    setMapPanOffset({ dLat: 0, dLng: 0 });
    setMapZoom(14);
  }, [distritoId]);

  // Solo re-evaluar automáticamente si el usuario ya presionó "Evaluar Riesgo Climático" antes
  useEffect(() => {
    if (!resultado) return;
    if (!usarCoordenadaExacta) {
      evaluarRiesgo();
    } else if (direccionElegida || gpsStatus) {
      evaluarRiesgo();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [distritoId, actividad]);

  // Re-evaluar automáticamente al elegir una dirección en el buscador
  useEffect(() => {
    if (direccionElegida && usarCoordenadaExacta) {
      setMapPanOffset({ dLat: 0, dLng: 0 });
      setMapZoom(15);
      evaluarRiesgo();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [direccionElegida]);

  // Respaldo y ampliación desde el navegador hacia Overpass (hasta 8 km para ríos con nombre y carreteras)
  useEffect(() => {
    const tcData = resultado?.territorioYClima;
    const latEval = resultado?.validacionGeografica?.latEvaluada;
    const lngEval = resultado?.validacionGeografica?.lngEvaluada;
    if (!tcData || typeof latEval !== "number" || typeof lngEval !== "number") return;

    const needRivers =
      !tcData.trazosQuebradasRios ||
      tcData.trazosQuebradasRios.length === 0 ||
      !tcData.nombreRioConNombreMasCercano;
    const needRoads =
      !tcData.nombreViaConNombreMasCercana &&
      (!tcData.trazosVias ||
        tcData.trazosVias.every((v) => /sin nombre|trocha/i.test(v.nombre)));

    if (!needRivers && !needRoads) {
      setClientWaterways([]);
      setClientRoads([]);
      setClientRiverInfo({
        distM: null,
        nombre: null,
        namedRio: null,
        namedRioDistM: null,
        loading: false,
      });
      return;
    }

    let cancelled = false;
    if (needRivers) {
      setClientRiverInfo((prev) => ({ ...prev, loading: true }));
    }

    const haversine = (aLat: number, aLng: number, bLat: number, bLng: number) => {
      const R = 6371000;
      const toR = (d: number) => (d * Math.PI) / 180;
      const dLat = toR(bLat - aLat);
      const dLon = toR(bLng - aLng);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toR(aLat)) * Math.cos(toR(bLat)) * Math.sin(dLon / 2) ** 2;
      return 2 * R * Math.asin(Math.sqrt(a));
    };

    const parts: string[] = [];
    if (needRivers) {
      parts.push(
        `way["waterway"~"river|stream|canal|ditch|drain"](around:3500,${latEval},${lngEval});`,
        `way["waterway"~"river|stream"]["name"](around:8000,${latEval},${lngEval});`
      );
    }
    if (needRoads) {
      parts.push(
        `way["highway"~"trunk|primary|secondary|tertiary|unclassified|residential"]["name"](around:8000,${latEval},${lngEval});`,
        `way["highway"~"trunk|primary|secondary|tertiary"]["ref"](around:8000,${latEval},${lngEval});`
      );
    }

    const q = `[out:json][timeout:9];(${parts.join("")});out geom 80;`;
    const fetchOverpassWithFallback = async () => {
      const mirrors = [
        "https://overpass.private.coffee/api/interpreter",
        "https://overpass-api.de/api/interpreter",
      ];
      for (const m of mirrors) {
        try {
          const r = await fetch(`${m}?data=${encodeURIComponent(q)}`);
          if (r.ok) return await r.json();
        } catch {
          // siguiente espejo
        }
      }
      return null;
    };
    fetchOverpassWithFallback()
      .then((data: any) => {
        if (cancelled || !data?.elements) {
          if (!cancelled && needRivers) {
            setClientRiverInfo({
              distM: null,
              nombre: null,
              namedRio: null,
              namedRioDistM: null,
              loading: false,
            });
          }
          return;
        }
        const segs: typeof clientWaterways = [];
        const roads: typeof clientRoads = [];
        let bestNamedRio: string | null = null;
        let bestNamedRioDist: number | null = null;

        for (const el of data.elements) {
          if (!Array.isArray(el.geometry) || el.geometry.length < 2) continue;
          let minD = Infinity;
          for (const pt of el.geometry) {
            if (typeof pt.lat === "number" && typeof pt.lon === "number") {
              const d = Math.round(haversine(latEval, lngEval, pt.lat, pt.lon));
              if (d < minD) minD = d;
            }
          }
          if (!Number.isFinite(minD)) continue;

          if (el.tags?.waterway || el.tags?.natural === "water") {
            const wType = String(el.tags?.waterway || "stream");
            const rawWName = el.tags?.name ? String(el.tags.name).trim() : "";
            if (rawWName && (bestNamedRioDist === null || minD < bestNamedRioDist)) {
              bestNamedRioDist = minD;
              bestNamedRio = rawWName;
            }
            const isInterm =
              el.tags?.intermittent === "yes" ||
              el.tags?.seasonal === "yes" ||
              wType === "stream" ||
              wType === "drain";
            segs.push({
              id: String(el.id || segs.length),
              nombre:
                rawWName ||
                (wType === "river" ? "Río principal" : "Quebrada / Cauce estacional"),
              tipo:
                wType === "river"
                  ? "rio"
                  : wType === "canal" || wType === "ditch"
                  ? "canal"
                  : "quebrada_intermitente",
              intermitente: isInterm,
              distanciaMinimaMetros: minD,
              points: el.geometry
                .filter((p: any) => typeof p.lat === "number" && typeof p.lon === "number")
                .map((p: any) => ({ lat: p.lat, lng: p.lon })),
            });
          } else if (el.tags?.highway && (el.tags?.name || el.tags?.ref)) {
            const rName = el.tags?.name ? String(el.tags.name).trim() : "";
            const rRef = el.tags?.ref ? String(el.tags.ref).trim() : "";
            const roadLabel =
              rName && rRef && !rName.includes(rRef)
                ? `${rName} (Ruta ${rRef})`
                : rName || `Carretera Ruta ${rRef}`;
            roads.push({
              id: String(el.id || roads.length),
              nombre: roadLabel,
              distanciaMetros: minD,
              points: el.geometry
                .filter((p: any) => typeof p.lat === "number" && typeof p.lon === "number")
                .map((p: any) => ({ lat: p.lat, lng: p.lon })),
            });
          }
        }

        if (needRivers) {
          segs.sort((a, b) => a.distanciaMinimaMetros - b.distanciaMinimaMetros);
          setClientWaterways(segs.slice(0, 14));
          setClientRiverInfo({
            distM: segs[0]?.distanciaMinimaMetros ?? null,
            nombre: segs[0]?.nombre ?? null,
            namedRio: bestNamedRio,
            namedRioDistM: bestNamedRioDist,
            loading: false,
          });
        }
        if (needRoads) {
          roads.sort((a, b) => a.distanciaMetros - b.distanciaMetros);
          const uniqueRoads: typeof clientRoads = [];
          const seenNames = new Set<string>();
          for (const rd of roads) {
            const key = rd.nombre.toLowerCase();
            if (!seenNames.has(key)) {
              seenNames.add(key);
              uniqueRoads.push(rd);
            }
          }
          setClientRoads(uniqueRoads.slice(0, 6));
        }
      })
      .catch(() => {
        if (!cancelled && needRivers) {
          setClientRiverInfo({
            distM: null,
            nombre: null,
            namedRio: null,
            namedRioDistM: null,
            loading: false,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [resultado]);

  // Cálculos derivados para la vista unificada
  const tc = resultado?.territorioYClima;
  const tel = resultado?.telemetriaTiempoReal;
  const geo = resultado?.validacionGeografica;

  const alertasHomologadas = useMemo(() => {
    if (!tc || !tel) return null;
    const distRio = tc.distanciaRioMetros ?? clientRiverInfo.distM;
    const cercaCritica = distRio !== null && distRio <= 420;
    const cercaModerada = distRio !== null && distRio > 420 && distRio <= 900;
    const enLadera = Math.abs(tc.topografiaLocal?.diferenciaMetros ?? 0) >= 18;
    const haySigrid = Boolean(tc.sigridOficial?.encontroRegistroOficial);

    const nivelHeladas = tc.heladas; // "Crítica" | "Alta" | "Sin alerta"

    const nivelLluvias =
      tc.inundacion === "Crítica" || (cercaCritica && tel.pptAcumulada14dMm >= 60)
        ? "Crítica"
        : tc.inundacion === "Alta" || (cercaCritica && tel.pptAcumulada14dMm >= 35)
        ? "Alta"
        : "Sin alerta";

    const nivelHuayco =
      tel.pptAcumulada14dMm < 55 && !haySigrid
        ? "Sin alerta"
        : tc.huayco === "Crítica" || (cercaCritica && tel.pptAcumulada14dMm >= 65)
        ? "Crítica"
        : tc.huayco === "Alta" ||
          (cercaModerada && tel.pptAcumulada14dMm >= 60) ||
          (enLadera && tel.pptAcumulada14dMm >= 85)
        ? "Alta"
        : "Sin alerta";

    const nivelAcceso =
      tc.accesoRutas === "Crítico"
        ? "Crítico"
        : tc.accesoRutas === "Alta" || tc.accesoRutas === "Moderado"
        ? "Alta"
        : "Sin alerta";

    return {
      distRio,
      cercaCritica,
      cercaModerada,
      enLadera,
      nivelHeladas,
      nivelLluvias,
      nivelHuayco,
      nivelAcceso,
    };
  }, [tc, tel, clientRiverInfo.distM]);

  const nivelIntegral = useMemo(() => {
    if (!alertasHomologadas) return "Bajo";
    const items = [
      alertasHomologadas.nivelLluvias,
      alertasHomologadas.nivelHuayco,
      alertasHomologadas.nivelHeladas,
      alertasHomologadas.nivelAcceso,
    ];
    const alertasCriticas = items.filter((x) => x === "Crítica" || x === "Crítico").length;
    const alertasAltas = items.filter((x) => x === "Alta").length;
    if (alertasCriticas >= 1 || alertasAltas >= 3) return "Alto";
    if (alertasAltas >= 1) return "Medio";
    return "Bajo";
  }, [alertasHomologadas]);

  const preguntasComite = useMemo(() => {
    if (resultado?.copilotoIa?.preguntasIndagacion?.length) {
      return resultado.copilotoIa.preguntasIndagacion
        .filter((p) => !/residuos|contaminaci/i.test(p.pregunta + p.foco))
        .slice(0, 3);
    }
    if (!tc || !tel) return [];
    return [
      {
        id: "COM-1",
        foco:
          actividad === "PYME"
            ? "Protección de stock y margen de precios"
            : actividad === "PECUARIO"
            ? "Reserva de forraje y sanidad del ganado"
            : "Control de plagas y manejo del cultivo",
        pregunta:
          actividad === "PYME"
            ? "¿La mercadería o granos están sobre parihuelas en seco y cómo maneja el negocio un eventual alza de fletes?"
            : actividad === "PECUARIO"
            ? "¿El productor cuenta con reserva de heno/forraje y vacunas SENASA al día para evitar desnutrición o enfermedades?"
            : "¿El agricultor aplica control preventivo contra plagas por humedad (rancha/moniliasis) y tiene zanjas de drenaje?",
        queValidar:
          actividad === "PYME"
            ? "Fotos del almacén elevado y respaldo de proveedores."
            : actividad === "PECUARIO"
            ? "Reserva de alimento seco, cobertizo y carné de vacunación."
            : "Estado sanitario del cultivo y zanjas limpias en visita.",
      },
      {
        id: "COM-2",
        foco: "Infraestructura en campo y visita reciente",
        pregunta:
          "¿Las fotos de la visita coinciden con las lluvias recientes y muestran resguardo físico operativo?",
        queValidar: "Fotografías fechadas del terreno, corral o local.",
      },
      {
        id: "COM-3",
        foco: "Salida al mercado y continuidad de pago",
        pregunta:
          "Si las lluvias afectan el camino o la salud familiar, ¿qué apoyo operativo o canal digital de pago usará?",
        queValidar: "Acuerdo de ruta alterna y canal digital (Yape/Agente).",
      },
    ];
  }, [resultado, tc, tel, actividad]);

  const recomendacionesAlineadas = useMemo(() => {
    if (resultado?.copilotoIa?.recomendacionesOtorgamiento?.length) {
      return resultado.copilotoIa.recomendacionesOtorgamiento.slice(0, 3);
    }
    if (!tc || !tel) return [];
    return [
      {
        titulo: "1. Resguardo Físico y Continuidad de Pago",
        prioridad: nivelIntegral === "Alto" ? ("ALTA" as const) : ("PREVENTIVA" as const),
        detalle:
          actividad === "PYME"
            ? "Validar almacenamiento elevado sobre parihuelas (> 40 cm), revisión de techos/canaletas y disponibilidad de canal digital (Yape/Agente) ante lluvias."
            : actividad === "PECUARIO"
            ? "Verificar techado de cobertizos, reserva de forraje seco y protección de crías/madres ante frío o lluvias intensas."
            : "Verificar limpieza de acequias y surcos de desagüe; en zonas altas, prever medidas contra heladas antes de la madrugada.",
      },
      {
        titulo: "2. Prudencia Crediticia y Marco Normativo",
        prioridad: "ALTA" as const,
        detalle:
          actividad === "PYME"
            ? "Estructurar la operación conforme al Reglamento de Créditos vigente. Si un evento climático severo afecta el comercio, evaluar oportunamente medidas de reprogramación preventiva según lineamientos SBS."
            : "Alinear el cronograma al ciclo real del cultivo/campaña según el Reglamento de Créditos vigente. De aplicar en el producto rural, evaluar periodo de gracia condicional o reprogramación preventiva conforme a lineamientos SBS si ocurre evento severo.",
      },
    ];
  }, [resultado, tc, tel, actividad, nivelIntegral]);

  const centerLat = geo?.latEvaluada ?? (usarCoordenadaExacta ? Number(customLat) : distritoActual.lat);
  const centerLng = geo?.lngEvaluada ?? (usarCoordenadaExacta ? Number(customLng) : distritoActual.lng);

  return (
    <div className="min-h-screen bg-[#EEF3F8] pb-14 text-slate-900 print:bg-white print:pb-0">
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 9mm 10mm;
          }
          html, body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            background: #ffffff !important;
          }
        }
      `}</style>

      {/* CABECERA LIGHT PARA ASESORES Y COMITÉ (SE OCULTA AL EXPORTAR PDF) */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#003A5D] text-white">
              <ShieldCheck className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-[#003A5D]">
                  Copiloto Climático
                </h1>
              </div>
              <p className="text-xs text-slate-500">
                Consulta rápida por Distrito o GPS para Comité de Créditos y descarga de PDF al expediente.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowMetricsModal(true);
                loadMetrics(metricsDays);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#003A5D] hover:bg-sky-50"
            >
              <BarChart3 className="h-3.5 w-3.5 text-[#003A5D]" />
              <span>Métricas de uso</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const url = `${window.location.origin}/saras`;
                navigator.clipboard.writeText(url);
                setCopiedLink(true);
                trackCopilotoUso("copiar_link");
                setTimeout(() => setCopiedLink(false), 2500);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-[#003A5D]" />}
              <span>{copiedLink ? "¡Link copiado!" : "Copiar link ligero"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                trackCopilotoUso("descarga_pdf");
                window.print();
              }}
              disabled={!resultado}
              className="inline-flex items-center gap-2 rounded-xl bg-[#003A5D] px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#002842] disabled:opacity-50"
            >
              <Printer className="h-4 w-4 text-amber-300" />
              <span>Descargar PDF para Expediente</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-5 pt-5 print:max-w-none print:space-y-3 print:px-0 print:pt-0">
        {/* PANEL DE ENTRADA SÚPER LIGERO (SE OCULTA AL IMPRIMIR PDF) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs print:hidden">
          {/* Accesos rápidos a las 3 agencias piloto acordadas con Riesgos */}
          <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Agencias Piloto:
            </span>
            {distritosPiloto.map((p) => {
              const active = !usarCoordenadaExacta && distritoId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleQuickPiloto(p)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                    active
                      ? "bg-[#003A5D] text-white shadow-2xs"
                      : "border border-slate-300 bg-slate-50 text-slate-700 hover:bg-sky-50"
                  }`}
                >
                  <MapPin className={`h-3 w-3 ${active ? "text-amber-300" : "text-[#003A5D]"}`} />
                  <span>{p.distrito.split(" (")[0]}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleCapturarGps}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-sky-300 bg-sky-50 px-3 py-1 text-xs font-bold text-[#003A5D] hover:bg-sky-100"
            >
              <LocateFixed className="h-3.5 w-3.5" />
              <span>Usar mi GPS actual</span>
            </button>
          </div>

          {gpsStatus && (
            <div className="mb-3 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-medium text-[#003A5D]">
              {gpsStatus}
            </div>
          )}

          {/* Filtros principales: Dpto -> Prov -> Distrito + Actividad */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-3">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#003A5D]">
                1. Departamento
              </label>
              <select
                value={departamento}
                onChange={(e) => {
                  setUsarCoordenadaExacta(false);
                  handleSelectDepartamento(e.target.value);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
              >
                {DEPARTAMENTOS_UBIGEO.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#003A5D]">
                2. Provincia
              </label>
              <select
                value={provincia}
                onChange={(e) => {
                  setUsarCoordenadaExacta(false);
                  handleSelectProvincia(e.target.value);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
              >
                {provinciasDeDpto.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#003A5D]">
                3. Distrito
              </label>
              <select
                value={distritoId}
                onChange={(e) => {
                  setUsarCoordenadaExacta(false);
                  handleSelectDistrito(e.target.value);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
              >
                {distritosDeProv.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.distrito}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#003A5D]">
                4. Actividad del Cliente
              </label>
              <div className="mt-1 grid grid-cols-3 gap-1">
                {(
                  [
                    { id: "AGRICOLA", label: "Agrícola", icon: Sprout },
                    { id: "PECUARIO", label: "Pecuario", icon: HeartHandshake },
                    { id: "PYME", label: "PYME", icon: Store },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = actividad === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActividad(item.id);
                      }}
                      className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-[11px] font-extrabold transition ${
                        active
                          ? "border-[#003A5D] bg-[#003A5D] text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Fila secundaria: producto agrícola opcional + dirección + Botón Evaluar */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            {actividad === "AGRICOLA" ? (
              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="producto-agricola-select"
                  className="text-[11px] font-extrabold uppercase tracking-wider text-[#003A5D]"
                >
                  Cultivo (opcional):
                </label>
                <select
                  id="producto-agricola-select"
                  value={productoAgricolaId}
                  onChange={(e) => setProductoAgricolaId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:border-[#003A5D] focus:outline-none"
                >
                  <option value="">Todos / General de la zona</option>
                  {productosZonaOrdenados.map((prod) => (
                    <option key={prod.id} value={prod.id}>
                      {getEtiquetaProductoEnZona(prod, zonaSelectorSlug)}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div />
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (usarCoordenadaExacta && !mostrarBuscadorDireccion) {
                    setUsarCoordenadaExacta(false);
                    setDireccionElegida(null);
                    setGpsStatus(null);
                  } else {
                    setMostrarBuscadorDireccion((v) => !v);
                  }
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-bold transition ${
                  mostrarBuscadorDireccion || direccionElegida
                    ? "border-sky-300 bg-sky-50 text-[#003A5D]"
                    : "border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <MapPin className="h-3.5 w-3.5 text-[#003A5D]" />
                <span>
                  {direccionElegida
                    ? "Cambiar dirección"
                    : mostrarBuscadorDireccion
                    ? "Cerrar dirección"
                    : "Buscar dirección (opcional)"}
                </span>
              </button>

              <button
                type="button"
                onClick={evaluarRiesgo}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E6B800] px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-400 disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                <span>{isLoading ? "Analizando zona..." : "Evaluar Riesgo Climático"}</span>
              </button>
            </div>
          </div>

          {direccionElegida && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs text-[#003A5D]">
              <span>
                <strong>Dirección seleccionada:</strong> {direccionElegida}
              </span>
              <button
                type="button"
                onClick={() => {
                  setUsarCoordenadaExacta(false);
                  setDireccionElegida(null);
                  setAddressResults([]);
                }}
                className="font-bold text-sky-800 underline hover:text-sky-950"
              >
                Volver a referencia distrital
              </button>
            </div>
          )}

          {mostrarBuscadorDireccion && (
            <div className="mt-3 rounded-xl border border-sky-200 bg-[#F0F6FC] p-3">
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#003A5D]">
                Escribe una calle, jirón o centro poblado (ej. Jr. Lima, Panao o Caserío Chaglla)
              </label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                <input
                  type="text"
                  value={addressQuery}
                  onChange={(e) => setAddressQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleBuscarDireccion();
                    }
                  }}
                  placeholder="Ej. Jr. Huánuco 240, Panao o Centro Poblado..."
                  className="min-w-[220px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
                <button
                  type="button"
                  onClick={handleBuscarDireccion}
                  disabled={addressSearching || addressQuery.trim().length < 2}
                  className="rounded-lg bg-[#003A5D] px-4 py-2 text-xs font-bold text-white hover:bg-sky-900 disabled:opacity-50"
                >
                  {addressSearching ? "Buscando..." : "Buscar"}
                </button>
              </div>
              {addressError && (
                <p className="mt-2 text-[11px] font-medium text-amber-800">{addressError}</p>
              )}
              {addressResults.length > 0 && (
                <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {addressResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setUsarCoordenadaExacta(true);
                        setCustomLat(item.lat.toFixed(5));
                        setCustomLng(item.lng.toFixed(5));
                        setDireccionElegida(`${item.label} (${item.sublabel})`);
                        setMostrarBuscadorDireccion(false);
                        setGpsStatus(null);
                      }}
                      className="flex flex-col items-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-left transition hover:border-[#003A5D] hover:bg-sky-50"
                    >
                      <span className="text-xs font-extrabold text-[#003A5D]">{item.label}</span>
                      <span className="text-[10px] text-slate-600">{item.sublabel}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* RESULTADO ÚNICO EN 1 SOLA VISTA (LISTO PARA EXPEDIENTE PDF) */}
        {isLoading && !resultado ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-[#003A5D]" />
            <p className="mt-3 text-sm font-bold text-slate-800">
              Consultando Open-Meteo, CENEPRED/SIGRID, OpenStreetMap y Topografía...
            </p>
          </div>
        ) : errorMsg ? (
          <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-xs text-red-900">
            <strong>Atención:</strong> {errorMsg}
          </div>
        ) : resultado && tc && tel ? (
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md print:rounded-none print:border-0 print:shadow-none">
            {/* 1. CABECERA ÚNICA CON SEMÁFORO INTEGRAL */}
            <div className="border-b-4 border-b-[#E6B800] bg-[#003A5D] px-6 py-4 text-white print:px-5 print:py-3.5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    <span>Caja Los Andes · Ficha Climática para Comité de Créditos</span>
                    <span>·</span>
                    <span>
                      {usarCoordenadaExacta ? "Coordenada Exacta / GPS" : "Referencia Distrital"}
                    </span>
                  </div>
                  <h2 className="mt-1 text-xl font-extrabold text-white">
                    {geo?.ubicacionFormateada || `${distritoActual.distrito}, ${distritoActual.departamento}`}
                  </h2>
                  <p className="mt-0.5 text-xs text-sky-100">
                    Actividad: <strong>{actividadLabel}</strong> ·{" "}
                    Emitido: {new Date().toLocaleDateString("es-PE")}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <span
                      className={`rounded-lg px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider shadow-xs ${badgeRiesgoStyle(
                        nivelIntegral
                      )}`}
                    >
                      Riesgo Climático Integral: {nivelIntegral}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMostrarSemaforo((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-lg border border-sky-300/60 bg-white/15 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/25 print:hidden"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      <span>{mostrarSemaforo ? "Ocultar semáforo" : "Ver semáforo"}</span>
                    </button>
                  </div>
                  <span className="font-mono text-[10px] text-sky-200">
                    Ref. {centerLat.toFixed(4)}, {centerLng.toFixed(4)}
                  </span>
                </div>
              </div>
            </div>

            {mostrarSemaforo && (
              <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 print:hidden">
                {(() => {
                  const fmtKm = (m: number | null | undefined) => {
                    if (typeof m !== "number" || !Number.isFinite(m)) return "";
                    return m >= 1000 ? `aprox. a ${(m / 1000).toFixed(1)} km` : "en el entorno inmediato";
                  };

                  const provTxt = (geo?.provinciaDetectada || provincia || "").toLowerCase();
                  const cuencaRef = provTxt.includes("leoncio")
                    ? "cuenca del Río Huallaga / Río Aucayacu"
                    : provTxt.includes("cangallo")
                    ? "cuenca del Río Pampas / Río Macro"
                    : "cuenca del Río Pachitea / Río Panao";
                  const ejeVialRef = provTxt.includes("leoncio")
                    ? "Carretera Fernando Belaúnde Terry (Ruta PE-5N)"
                    : provTxt.includes("cangallo")
                    ? "Eje vial Cangallo – Los Libertadores (Ruta AY-105)"
                    : "Carretera Huánuco – Panao – Chaglla (Ruta PE-18A / HU-112)";

                  const sigridPt = tc.sigridOficial?.puntosCriticos?.[0];
                  const rioNombreReal =
                    (sigridPt ? `${sigridPt.fuenteHidrica} ${sigridPt.nombre}`.trim() : null) ||
                    tc.nombreRioConNombreMasCercano ||
                    clientRiverInfo.namedRio ||
                    (tc.nombreRioMasCercano && !/cauce estacional|río principal/i.test(tc.nombreRioMasCercano)
                      ? tc.nombreRioMasCercano
                      : null) ||
                    (clientRiverInfo.nombre && !/cauce estacional|río principal/i.test(clientRiverInfo.nombre)
                      ? clientRiverInfo.nombre
                      : null);

                  const rioDistRef =
                    tc.distanciaRioConNombreMetros ??
                    clientRiverInfo.namedRioDistM ??
                    tc.distanciaRioMetros ??
                    clientRiverInfo.distM;

                  const tieneQuebradaCercana =
                    (tc.distanciaRioMetros ?? clientRiverInfo.distM) !== null &&
                    (tc.distanciaRioMetros ?? clientRiverInfo.distM ?? 9999) <= 900;

                  const viaNombreReal =
                    tc.nombreViaConNombreMasCercana ||
                    clientRoads[0]?.nombre ||
                    (tc.nombreViaMasCercana && !/sin nombre|trocha/i.test(tc.nombreViaMasCercana)
                      ? tc.nombreViaMasCercana
                      : null);

                  const viaDistRef =
                    tc.distanciaViaConNombreMetros ??
                    clientRoads[0]?.distanciaMetros ??
                    tc.distanciaRedVialMetros;

                  const irAlMapaConZoom = (distM: number | null | undefined) => {
                    const targetZoom =
                      typeof distM === "number" && distM > 3200
                        ? 12
                        : typeof distM === "number" && distM > 1300
                        ? 13
                        : 14;
                    setMapZoom(targetZoom);
                    setMapPanOffset({ dLat: 0, dLng: 0 });
                    document
                      .getElementById("mapa-interactivo-copiloto")
                      ?.scrollIntoView({ behavior: "smooth", block: "center" });
                  };

                  const nLluvias = alertasHomologadas?.nivelLluvias || tc.inundacion;
                  const nHuayco = alertasHomologadas?.nivelHuayco || tc.huayco;
                  const nHeladas = alertasHomologadas?.nivelHeladas || tc.heladas;
                  const nAcceso = alertasHomologadas?.nivelAcceso || tc.accesoRutas;
                  const cercaCrit = Boolean(alertasHomologadas?.cercaCritica);
                  const cercaMod = Boolean(alertasHomologadas?.cercaModerada);

                  const nFen =
                    tc.fenInundacion && tc.fenInundacion !== "Sin alerta"
                      ? tc.fenInundacion
                      : tc.fenHuayco && tc.fenHuayco !== "Sin alerta"
                      ? tc.fenHuayco
                      : actividad !== "PYME" && tc.fenSequia && tc.fenSequia !== "Sin alerta"
                      ? tc.fenSequia
                      : "Sin alerta";

                  const semaforoItems = [
                    {
                      nombre: "Lluvias (Próx. 14d)",
                      nivel: nLluvias,
                      verMapaDist: rioDistRef,
                      motivo:
                        nLluvias === "Crítica"
                          ? rioNombreReal
                            ? `Lluvias muy fuertes previstas cerca de ${rioNombreReal}${
                                fmtKm(rioDistRef) ? ` (${fmtKm(rioDistRef)})` : ""
                              }; vigilar crecida o aniegos.`
                            : `Lluvias muy fuertes previstas en la ${cuencaRef}; cuidar drenajes y posibles empozamientos.`
                          : nLluvias === "Alta"
                          ? tc.topografiaLocal?.posicionRelativa === "zona_alta" && !cercaCrit
                            ? "Lluvias frecuentes a fuertes previstas (sin desborde de río en el punto por estar en parte alta, pero cuidar humedad)."
                            : `Lluvias frecuentes a fuertes previstas${
                                rioNombreReal ? ` en entorno de ${rioNombreReal}` : ""
                              }; revisar salida de agua.`
                          : "Pocas lluvias o lluvias ligeras previstas para las próximas dos semanas.",
                    },
                    {
                      nombre: "Quebrada / Huaycos",
                      nivel: nHuayco,
                      verMapaDist: rioDistRef,
                      motivo:
                        nHuayco === "Crítica"
                          ? `Cauce o quebrada muy cercana${
                              rioNombreReal ? ` (${rioNombreReal})` : ""
                            } combinada con lluvias fuertes previstas: riesgo directo de huayco o desborde.`
                          : nHuayco === "Alta"
                          ? cercaCrit || cercaMod
                            ? `Quebrada a distancia media${
                                rioNombreReal ? ` (${rioNombreReal})` : ""
                              } con lluvias previstas: vigilar bajada de agua y lodo.`
                            : "El punto está lejos de ríos (sin huayco de cauce), pero al estar en ladera con lluvias muy fuertes puede haber barro o derrumbes menores en pendiente."
                          : tel.pptAcumulada14dMm < 55
                          ? "Sin riesgo de huayco: se prevén pocas lluvias en los próximos 14 días."
                          : "Sin riesgo directo en el punto: alejado de ríos/quebradas y sin pendiente crítica.",
                    },
                    {
                      nombre: "Heladas (Próx. 14d)",
                      nivel: nHeladas,
                      verMapaDist: undefined,
                      motivo:
                        nHeladas === "Crítica"
                          ? "Se prevén noches con heladas (temperaturas bajo cero) en los próximos 14 días."
                          : nHeladas === "Alta"
                          ? "Se prevén noches frías cercanas a helada; proteger cultivos sensibles o crías."
                          : "Noches templadas o frescas sin riesgo de heladas en los próximos 14 días.",
                    },
                    {
                      nombre: "Accesos / Caminos",
                      nivel: nAcceso,
                      verMapaDist: viaDistRef,
                      motivo:
                        nAcceso === "Crítico"
                          ? viaNombreReal
                            ? `Acceso difícil por trocha rural. La vía principal más cercana es ${viaNombreReal} (${
                                fmtKm(viaDistRef) || "lejana"
                              }); riesgo de corte con lluvias.`
                            : `Acceso difícil y alejado hacia el eje ${ejeVialRef}; riesgo de corte con lluvias.`
                          : nAcceso === "Alta"
                          ? viaNombreReal
                            ? `Acceso regular: camino a distancia media o vía única (${viaNombreReal}) sensible a lluvias fuertes.`
                            : `Acceso regular por camino rural hacia ${ejeVialRef}; precaución si llueve fuerte.`
                          : viaNombreReal
                          ? `Fácil acceso por vía cercana (${viaNombreReal}).`
                          : "Fácil acceso: vía o carretera cercana al punto evaluado.",
                    },
                    {
                      nombre: "Fenómeno El Niño",
                      nivel: nFen,
                      verMapaDist: undefined,
                      motivo:
                        nFen !== "Sin alerta"
                          ? "Condición activa de lluvias fuertes o déficit hídrico asociada a sensibilidad climática regional."
                          : "Sin anomalía extrema activa por Fenómeno El Niño en este momento.",
                    },
                  ];

                  const criticas = semaforoItems
                    .filter((i) => i.nivel === "Crítica" || i.nivel === "Crítico" || i.nivel === "Alta")
                    .map((i) => i.nombre);

                  const dotColor = (lvl: string) => {
                    if (lvl === "Crítica" || lvl === "Crítico") return "bg-red-600";
                    if (lvl === "Alta" || lvl === "Moderado" || lvl === "Moderada") return "bg-amber-500";
                    return "bg-emerald-500";
                  };

                  const pillColor = (lvl: string) => {
                    if (lvl === "Crítica" || lvl === "Crítico") return "bg-red-100 text-red-800 border-red-200";
                    if (lvl === "Alta" || lvl === "Moderado" || lvl === "Moderada")
                      return "bg-amber-100 text-amber-900 border-amber-200";
                    return "bg-emerald-100 text-emerald-800 border-emerald-200";
                  };

                  return (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                            Semáforo de Alertas Climáticas — ¿Por qué sale {nivelIntegral}?
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-700">
                            {criticas.length > 0
                              ? `El resultado es ${nivelIntegral} principalmente por alerta en: ${criticas.join(", ")}.`
                              : "Todas las variables principales están en nivel bajo o sin alerta."}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Crítico
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Alto / Moderado
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Sin alerta
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                        {semaforoItems.map((item) => (
                          <div
                            key={item.nombre}
                            className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-2.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotColor(item.nivel)}`} />
                                  {item.nombre}
                                </span>
                              </div>
                              <div className="mt-1.5">
                                <span
                                  className={`inline-block rounded border px-2 py-0.5 text-[10px] font-extrabold uppercase ${pillColor(
                                    item.nivel
                                  )}`}
                                >
                                  {item.nivel === "Sin alerta"
                                    ? "Bajo / Sin riesgo"
                                    : item.nivel === "Alta"
                                    ? "Moderado / Alto"
                                    : item.nivel}
                                </span>
                              </div>
                              <p className="mt-1.5 text-[11px] leading-snug text-slate-600">
                                {item.motivo}
                              </p>
                            </div>
                            {item.verMapaDist !== undefined && (
                              <button
                                type="button"
                                onClick={() => irAlMapaConZoom(item.verMapaDist)}
                                className="mt-2 self-start text-[10px] font-extrabold text-[#003A5D] underline hover:text-sky-700"
                              >
                                Ver en mapa ↓
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            <div className="space-y-4 p-5 print:space-y-3 print:p-4">
              {/* 2. SÍNTESIS + DETECTOR DE CONTRADICCIÓN EN VISITA (LLUVIA RECIENTE) */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 print:grid-cols-12 print:gap-3 print:break-inside-avoid">
                <div className="rounded-xl border border-sky-200 bg-[#F0F6FC] p-4 md:col-span-8 print:col-span-8 print:p-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <span>Diagnóstico Climático de la Zona</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-800">
                    {resultado.copilotoIa?.resumenEjecutivoIa || tel.avisoMeteorologico}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2 border-t border-sky-200 pt-2.5 sm:grid-cols-4">
                    {/* 1. HELADAS (Homologado 1:1 con Semáforo) */}
                    {(() => {
                      const lvl = alertasHomologadas?.nivelHeladas || tc.heladas;
                      return (
                        <div className="rounded-lg bg-white p-2.5 text-center">
                          <span className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                            <Snowflake className="h-3 w-3 text-sky-700" /> Heladas
                          </span>
                          <div
                            className={`mt-1 text-xs font-extrabold ${
                              lvl === "Crítica"
                                ? "text-red-700"
                                : lvl === "Alta"
                                ? "text-amber-700"
                                : "text-emerald-700"
                            }`}
                          >
                            {lvl === "Crítica" ? "Crítico" : lvl === "Alta" ? "Moderado / Alto" : "Sin riesgo"}
                          </div>
                          <div className="mt-0.5 text-[10px] text-slate-500">
                            {lvl === "Crítica"
                              ? "Heladas nocturnas previstas"
                              : lvl === "Alta"
                              ? "Noches frías cercanas a helada"
                              : "Noches templadas"}
                          </div>
                        </div>
                      );
                    })()}

                    {/* 2. LLUVIAS PRÓX. 14D (Homologado 1:1 con Semáforo) */}
                    {(() => {
                      const lvl = alertasHomologadas?.nivelLluvias || tc.inundacion;
                      return (
                        <div className="rounded-lg bg-white p-2.5 text-center">
                          <span className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                            <Droplets className="h-3 w-3 text-indigo-700" /> Lluvias (14d)
                          </span>
                          <div
                            className={`mt-1 text-xs font-extrabold ${
                              lvl === "Crítica"
                                ? "text-red-700"
                                : lvl === "Alta"
                                ? "text-amber-700"
                                : "text-emerald-700"
                            }`}
                          >
                            {lvl === "Crítica"
                              ? "Crítico"
                              : lvl === "Alta"
                              ? "Moderado / Alto"
                              : "Bajo / Ligero"}
                          </div>
                          <div className="mt-0.5 text-[10px] text-slate-500">
                            {lvl === "Crítica"
                              ? "Lluvias muy intensas previstas"
                              : lvl === "Alta"
                              ? "Lluvias frecuentes a fuertes"
                              : "Pocas lluvias previstas"}
                          </div>
                        </div>
                      );
                    })()}

                    {/* 3. QUEBRADA / HUAYCOS (Homologado 1:1 con Semáforo, sin contradicción) */}
                    {(() => {
                      const lvl = alertasHomologadas?.nivelHuayco || tc.huayco;
                      const cerca =
                        Boolean(alertasHomologadas?.cercaCritica) ||
                        Boolean(alertasHomologadas?.cercaModerada);
                      const nombreRio =
                        tc.nombreRioConNombreMasCercano ||
                        clientRiverInfo.namedRio ||
                        tc.nombreRioMasCercano ||
                        clientRiverInfo.nombre;
                      return (
                        <div className="rounded-lg bg-white p-2.5 text-center">
                          <span className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                            <Waves className="h-3 w-3 text-amber-700" /> Quebrada / Huayco
                          </span>
                          <div
                            className={`mt-1 text-xs font-extrabold ${
                              lvl === "Crítica"
                                ? "text-red-700"
                                : lvl === "Alta"
                                ? "text-amber-700"
                                : "text-emerald-700"
                            }`}
                          >
                            {clientRiverInfo.loading && !tc.distanciaRioMetros
                              ? "Verificando..."
                              : lvl === "Crítica"
                              ? "Crítico"
                              : lvl === "Alta"
                              ? cerca
                                ? "Moderado / Alto"
                                : "Ladera expuesta"
                              : "Sin riesgo"}
                          </div>
                          <div className="mt-0.5 text-[10px] text-slate-500">
                            {lvl === "Crítica"
                              ? nombreRio || "Cauce cercano + lluvias fuertes"
                              : lvl === "Alta"
                              ? cerca
                                ? nombreRio || "Cauce a distancia media + lluvias"
                                : "Lejos de río; cuidar pendiente"
                              : cerca
                              ? "Cauce cercano, pero pocas lluvias"
                              : "Alejado de ríos y sin huayco"}
                          </div>
                        </div>
                      );
                    })()}

                    {/* 4. ACCESOS (Homologado 1:1 con Semáforo) */}
                    {(() => {
                      const lvl = alertasHomologadas?.nivelAcceso || tc.accesoRutas;
                      return (
                        <div className="rounded-lg bg-white p-2.5 text-center">
                          <span className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                            <RouteIcon className="h-3 w-3 text-slate-700" /> Accesos
                          </span>
                          <div
                            className={`mt-1 text-xs font-extrabold ${
                              lvl === "Crítico"
                                ? "text-red-700"
                                : lvl === "Alta"
                                ? "text-amber-700"
                                : "text-emerald-700"
                            }`}
                          >
                            {lvl === "Crítico"
                              ? "Crítico (Difícil)"
                              : lvl === "Alta"
                              ? "Acceso regular"
                              : "Fácil acceso"}
                          </div>
                          <div className="mt-0.5 text-[10px] text-slate-500">
                            {lvl === "Crítico"
                              ? "Alejado de carretera principal"
                              : lvl === "Alta"
                              ? "Camino rural o expuesto a lluvias"
                              : "Vía o carretera cercana"}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* CLIMA PASADO (ÚLTIMOS 7 DÍAS) PARA VALIDAR FOTOS DE VISITA */}
                <div
                  className={`flex flex-col justify-between rounded-xl border p-4 md:col-span-4 print:col-span-4 print:p-3 ${
                    tel.alertaCoherenciaVisita?.activa
                      ? "border-amber-300 bg-amber-50 text-amber-950"
                      : "border-emerald-200 bg-emerald-50 text-emerald-950"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider">
                        <AlertTriangle
                          className={`h-4 w-4 ${
                            tel.alertaCoherenciaVisita?.activa ? "text-amber-700" : "text-emerald-700"
                          }`}
                        />
                        <span>Últimos 7 Días (Fotos de Visita)</span>
                      </div>
                      <span className="rounded bg-white/80 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-600">
                        Clima pasado
                      </span>
                    </div>
                    <div className="mt-2 text-base font-extrabold">
                      {tel.alertaCoherenciaVisita?.nivel === "ALTA"
                        ? "Semana pasada muy lluviosa"
                        : tel.alertaCoherenciaVisita?.nivel === "MODERADA"
                        ? "Semana pasada con lluvias"
                        : "Semana pasada seca"}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug">
                      {tel.alertaCoherenciaVisita?.mensaje}
                    </p>
                  </div>
                </div>
              </div>

              {/* 3. MAPA VISUAL INTEGRADO: QUEBRADAS OSM + PUNTOS OFICIALES CENEPRED/SIGRID + PUENTES + TOPOGRAFÍA */}
              <section
                id="mapa-interactivo-copiloto"
                className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 md:grid-cols-12 print:grid-cols-12 print:gap-3 print:p-3 print:break-inside-avoid"
              >
                <div className="md:col-span-7 print:col-span-7">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                      <Waves className="h-4 w-4 text-[#D9381E]" />
                      <span>Mapa Interactivo de Quebradas, SIGRID y Puentes</span>
                    </h3>
                    <div className="flex flex-wrap items-center gap-1 print:hidden">
                      <button
                        type="button"
                        onClick={() => setMapLayer("rios")}
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                          mapLayer === "rios"
                            ? "border-[#003A5D] bg-[#003A5D] text-white"
                            : "border-slate-300 bg-white text-[#003A5D] hover:bg-sky-50"
                        }`}
                      >
                        Ríos y Relieve
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapLayer("sat")}
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                          mapLayer === "sat"
                            ? "border-[#003A5D] bg-[#003A5D] text-white"
                            : "border-slate-300 bg-white text-[#003A5D] hover:bg-sky-50"
                        }`}
                      >
                        Satélite + Ríos
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapLayer("topo")}
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                          mapLayer === "topo"
                            ? "border-[#003A5D] bg-[#003A5D] text-white"
                            : "border-slate-300 bg-white text-[#003A5D] hover:bg-sky-50"
                        }`}
                      >
                        Calles
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapZoom((z) => Math.min(17, z + 1))}
                        title="Acercar"
                        className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-extrabold text-slate-700 hover:bg-slate-100"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapZoom((z) => Math.max(11, z - 1))}
                        title="Alejar"
                        className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-extrabold text-slate-700 hover:bg-slate-100"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMapZoom(14);
                          setMapPanOffset({ dLat: 0, dLng: 0 });
                        }}
                        title="Centrar mapa"
                        className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700 hover:bg-slate-100"
                      >
                        Centrar
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const zoom = mapZoom;
                    const viewLat = centerLat + mapPanOffset.dLat;
                    const viewLng = centerLng + mapPanOffset.dLng;
                    const scalePx = Math.pow(2, zoom) * 256;
                    const toWorldX = (lng: number) => ((lng + 180) / 360) * scalePx;
                    const toWorldY = (lat: number) => {
                      const rad = (lat * Math.PI) / 180;
                      return (
                        ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
                        scalePx
                      );
                    };

                    const vWX = toWorldX(viewLng);
                    const vWY = toWorldY(viewLat);
                    const toSvgX = (lng: number) => 300 + (toWorldX(lng) - vWX);
                    const toSvgY = (lat: number) => 180 + (toWorldY(lat) - vWY);

                    const baseTileX = Math.floor(vWX / 256);
                    const baseTileY = Math.floor(vWY / 256);
                    const tiles: Array<{ tx: number; ty: number; x: number; y: number }> = [];
                    for (let dx = -2; dx <= 2; dx++) {
                      for (let dy = -1; dy <= 1; dy++) {
                        const tx = baseTileX + dx;
                        const ty = baseTileY + dy;
                        tiles.push({
                          tx,
                          ty,
                          x: tx * 256 - vWX + 300,
                          y: ty * 256 - vWY + 180,
                        });
                      }
                    }

                    // Resolución aproximada en metros/px según zoom Web Mercator
                    const metersPerPx =
                      (156543.03392 * Math.cos((centerLat * Math.PI) / 180)) / Math.pow(2, zoom);
                    const pxPerMeter = 1 / metersPerPx;
                    const r380 = Math.round(380 * pxPerMeter);
                    const r750 = Math.round(750 * pxPerMeter);

                    const segmentos =
                      tc.trazosQuebradasRios && tc.trazosQuebradasRios.length > 0
                        ? tc.trazosQuebradasRios
                        : clientWaterways;
                    const vias =
                      tc.trazosVias && tc.trazosVias.length > 0 ? tc.trazosVias : clientRoads;
                    const puentes = tc.puentesCercanos || [];
                    const sigridPts = (tc.sigridOficial?.puntosCriticos || []).filter(
                      (p) => typeof p.lat === "number" && typeof p.lng === "number"
                    );

                    const ptEvalX = toSvgX(centerLng);
                    const ptEvalY = toSvgY(centerLat);
                    const getTileHref = (z: number, tx: number, ty: number) => {
                      if (mapLayer === "rios") {
                        return `https://a.tile.opentopomap.org/${z}/${tx}/${ty}.png`;
                      }
                      if (mapLayer === "sat") {
                        return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${tx}`;
                      }
                      return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/${z}/${ty}/${tx}`;
                    };

                    const closestSeg =
                      segmentos.find((s) => !/cauce estacional|río principal/i.test(s.nombre)) ||
                      segmentos[0];
                    const closestSegPt =
                      closestSeg?.points[Math.floor(closestSeg.points.length / 2)] || null;

                    const closestNamedVia = vias.find(
                      (v) => !/^vía local|^trocha/i.test(v.nombre)
                    );
                    const closestViaPt =
                      closestNamedVia?.points[Math.floor(closestNamedVia.points.length / 2)] ||
                      null;
                    const closestViaDistM = closestNamedVia
                      ? "distanciaMinimaMetros" in closestNamedVia
                        ? closestNamedVia.distanciaMinimaMetros
                        : closestNamedVia.distanciaMetros
                      : null;

                    return (
                      <svg
                        viewBox="0 0 600 360"
                        onPointerDown={(e) => setDragState({ x: e.clientX, y: e.clientY })}
                        onPointerMove={(e) => {
                          if (!dragState) return;
                          const dxPx = e.clientX - dragState.x;
                          const dyPx = e.clientY - dragState.y;
                          setDragState({ x: e.clientX, y: e.clientY });
                          const degPerPxLng = 360 / scalePx;
                          const degPerPxLat =
                            (360 / scalePx) * Math.cos((viewLat * Math.PI) / 180);
                          setMapPanOffset((prev) => ({
                            dLng: prev.dLng - dxPx * degPerPxLng,
                            dLat: prev.dLat + dyPx * degPerPxLat,
                          }));
                        }}
                        onPointerUp={() => setDragState(null)}
                        onPointerLeave={() => setDragState(null)}
                        onWheel={(e) => {
                          e.preventDefault();
                          setMapZoom((z) =>
                            e.deltaY < 0 ? Math.min(17, z + 1) : Math.max(11, z - 1)
                          );
                        }}
                        className="h-80 w-full cursor-grab select-none rounded-xl border border-slate-300 bg-[#E6EDF5] active:cursor-grabbing sm:h-[380px] print:h-64"
                      >
                        {/* Mapa hidrográfico/topográfico o satelital real por distrito */}
                        {tiles.map((t) => (
                          <image
                            key={`${mapLayer}-${zoom}-${t.tx}-${t.ty}`}
                            href={getTileHref(zoom, t.tx, t.ty)}
                            x={t.x}
                            y={t.y}
                            width={256}
                            height={256}
                            preserveAspectRatio="none"
                          />
                        ))}

                        {/* En modo Satélite, superponer nombres de ríos, quebradas y vías oficiales */}
                        {mapLayer === "sat" &&
                          tiles.map((t) => (
                            <image
                              key={`ref-${zoom}-${t.tx}-${t.ty}`}
                              href={`https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Reference_Overlay/MapServer/tile/${zoom}/${t.ty}/${t.tx}`}
                              x={t.x}
                              y={t.y}
                              width={256}
                              height={256}
                              preserveAspectRatio="none"
                            />
                          ))}

                        {/* Velo sutil para que resalten las capas de riesgo */}
                        <rect
                          width="600"
                          height="360"
                          fill={mapLayer === "sat" ? "rgba(15, 23, 42, 0.22)" : "rgba(15, 23, 42, 0.12)"}
                        />

                        {/* Círculos reales de distancia centrados en el punto evaluado */}
                        <circle
                          cx={ptEvalX}
                          cy={ptEvalY}
                          r={r750}
                          fill="rgba(245, 158, 11, 0.06)"
                          stroke="#D97706"
                          strokeDasharray="4 4"
                          strokeWidth="1.2"
                        />
                        <circle
                          cx={ptEvalX}
                          cy={ptEvalY}
                          r={r380}
                          fill="rgba(217, 56, 30, 0.14)"
                          stroke="#DC2626"
                          strokeDasharray="3 3"
                          strokeWidth="1.5"
                        />
                        <text
                          x={ptEvalX + 5}
                          y={Math.max(16, ptEvalY - r380 + 12)}
                          fill="#991B1B"
                          fontSize="9"
                          fontWeight="bold"
                          stroke="#FFFFFF"
                          strokeWidth="2.5"
                          paintOrder="stroke"
                        >
                          Franja crítica (~380 m)
                        </text>

                        {/* Vías cercanas (halo blanco + línea oscura discontinua para visibilidad) */}
                        {vias.map((v) => {
                          const d = v.points
                            .map((p, i) => `${i === 0 ? "M" : "L"} ${toSvgX(p.lng).toFixed(1)} ${toSvgY(p.lat).toFixed(1)}`)
                            .join(" ");
                          return (
                            <g key={v.id}>
                              <path
                                d={d}
                                fill="none"
                                stroke="rgba(255,255,255,0.85)"
                                strokeWidth="4.5"
                                strokeLinecap="round"
                              />
                              <path
                                d={d}
                                fill="none"
                                stroke="#1E293B"
                                strokeWidth="2.5"
                                strokeDasharray="6 4"
                              />
                            </g>
                          );
                        })}

                        {/* Quebradas / Ríos reales (Río en azul brillante; Quebrada / Paso de huayco en naranja-rojo con franja de riesgo) */}
                        {segmentos.map((seg) => {
                          const d = seg.points
                            .map((p, i) => `${i === 0 ? "M" : "L"} ${toSvgX(p.lng).toFixed(1)} ${toSvgY(p.lat).toFixed(1)}`)
                            .join(" ");
                          const isHuaycoPath = seg.intermitente || seg.distanciaMinimaMetros <= 450;
                          return (
                            <g key={seg.id}>
                              <path
                                d={d}
                                fill="none"
                                stroke={
                                  isHuaycoPath
                                    ? "rgba(234, 88, 12, 0.35)"
                                    : "rgba(255, 255, 255, 0.8)"
                                }
                                strokeWidth={isHuaycoPath ? "14" : "9"}
                                strokeLinecap="round"
                              />
                              <path
                                d={d}
                                fill="none"
                                stroke={seg.intermitente ? "#EA580C" : "#0284C7"}
                                strokeWidth={seg.intermitente ? "4.5" : "4"}
                                strokeLinecap="round"
                              />
                            </g>
                          );
                        })}

                        {/* Señalizador con el nombre de la quebrada/río más cercano */}
                        {closestSeg && closestSegPt && (
                          <g>
                            <line
                              x1={ptEvalX}
                              y1={ptEvalY}
                              x2={toSvgX(closestSegPt.lng)}
                              y2={toSvgY(closestSegPt.lat)}
                              stroke="#F97316"
                              strokeWidth="1.5"
                              strokeDasharray="3 3"
                            />
                            <text
                              x={toSvgX(closestSegPt.lng) + 6}
                              y={toSvgY(closestSegPt.lat) - 4}
                              fill="#9A3412"
                              fontSize="9"
                              fontWeight="bold"
                              stroke="#FFFFFF"
                              strokeWidth="2.8"
                              paintOrder="stroke"
                            >
                              {closestSeg.nombre} (
                              {closestSeg.distanciaMinimaMetros >= 1000
                                ? `~${(closestSeg.distanciaMinimaMetros / 1000).toFixed(1)} km`
                                : "cerca"}
                              )
                            </text>
                          </g>
                        )}

                        {/* Señalizador con el nombre de la vía/carretera más cercana */}
                        {closestNamedVia && closestViaPt && (
                          <g>
                            <line
                              x1={ptEvalX}
                              y1={ptEvalY}
                              x2={toSvgX(closestViaPt.lng)}
                              y2={toSvgY(closestViaPt.lat)}
                              stroke="#0369A1"
                              strokeWidth="1.4"
                              strokeDasharray="4 2"
                            />
                            <text
                              x={toSvgX(closestViaPt.lng) + 6}
                              y={toSvgY(closestViaPt.lat) + 10}
                              fill="#0F172A"
                              fontSize="8.5"
                              fontWeight="bold"
                              stroke="#FFFFFF"
                              strokeWidth="2.8"
                              paintOrder="stroke"
                            >
                              {closestNamedVia.nombre}
                              {closestViaDistM && closestViaDistM >= 1000
                                ? ` (~${(closestViaDistM / 1000).toFixed(1)} km)`
                                : ""}
                            </text>
                          </g>
                        )}

                        {segmentos.length === 0 && (
                          <g transform="translate(12, 10)">
                            <rect width="340" height="22" rx="6" fill="rgba(15,23,42,0.82)" />
                            <text x="10" y="14.5" fill="#E2E8F0" fontSize="9.5" fontWeight="bold">
                              {clientRiverInfo.loading
                                ? "Buscando ríos y quebradas cercanas en el mapa..."
                                : "Sin cauce vectorizado cerca; revisa ríos/relieve en el mapa base"}
                            </text>
                          </g>
                        )}

                        {/* Puentes cercanos */}
                        {puentes.map((b) => {
                          const bx = toSvgX(b.lng);
                          const by = toSvgY(b.lat);
                          return (
                            <g key={b.id}>
                              <rect x={bx - 5} y={by - 5} width="10" height="10" rx="2" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
                            </g>
                          );
                        })}

                        {/* Puntos críticos oficiales CENEPRED / SIGRID */}
                        {sigridPts.map((pt, i) => {
                          const sx = toSvgX(pt.lng!);
                          const sy = toSvgY(pt.lat!);
                          return (
                            <g key={i}>
                              <polygon
                                points={`${sx},${sy - 8} ${sx - 7},${sy + 6} ${sx + 7},${sy + 6}`}
                                fill="#EF4444"
                                stroke="#FFFFFF"
                                strokeWidth="1.5"
                              />
                            </g>
                          );
                        })}

                        {/* Punto evaluado */}
                        <circle cx={ptEvalX} cy={ptEvalY} r="8" fill="#FFFFFF" stroke="#003A5D" strokeWidth="3.5" />
                        <text
                          x={ptEvalX + 12}
                          y={ptEvalY + 4}
                          fill="#003A5D"
                          fontSize="10.5"
                          fontWeight="bold"
                          stroke="#FFFFFF"
                          strokeWidth="3"
                          paintOrder="stroke"
                        >
                          {usarCoordenadaExacta
                            ? geo?.distritoDetectado || "Punto evaluado"
                            : distritoActual.distrito.split(" (")[0]}
                        </text>

                        {/* Leyenda homologada 1:1 con los colores del mapa */}
                        <g transform="translate(12, 322)">
                          <rect width="576" height="28" rx="6" fill="rgba(15,23,42,0.88)" />
                          <circle cx="18" cy="14" r="4.5" fill="#FFF" stroke="#003A5D" strokeWidth="2" />
                          <text x="27" y="17.5" fill="#E2E8F0" fontSize="9.5">Ubicación</text>

                          <line x1="82" y1="14" x2="100" y2="14" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
                          <text x="106" y="17.5" fill="#E2E8F0" fontSize="9.5">Río</text>

                          <line x1="134" y1="14" x2="154" y2="14" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
                          <text x="160" y="17.5" fill="#FED7AA" fontSize="9.5" fontWeight="bold">Quebrada / Paso de huayco</text>

                          <polygon points="306,8 300,19 312,19" fill="#EF4444" stroke="#FFF" strokeWidth="1" />
                          <text x="317" y="17.5" fill="#E2E8F0" fontSize="9.5">Alerta oficial</text>

                          <rect x="386" y="9" width="9" height="9" rx="2" fill="#FACC15" />
                          <text x="400" y="17.5" fill="#E2E8F0" fontSize="9.5">Puente</text>

                          <line x1="444" y1="14" x2="464" y2="14" stroke="#FFF" strokeWidth="3.5" />
                          <line x1="444" y1="14" x2="464" y2="14" stroke="#1E293B" strokeWidth="2" strokeDasharray="4 2" />
                          <text x="470" y="17.5" fill="#E2E8F0" fontSize="9.5">Vía / Carretera</text>
                        </g>
                      </svg>
                    );
                  })()}
                </div>

                {/* Detalle lateral del mapa: Ubicación del terreno, Alertas oficiales y Caminos */}
                <div className="flex flex-col gap-3 md:col-span-5 print:col-span-5">
                  {/* Card 1: Ubicación del Terreno / Riesgo de Empozamiento */}
                  <div className="flex flex-1 flex-col justify-center rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase text-[#003A5D]">
                      <Mountain className="h-4 w-4 text-amber-600" />
                      <span>Ubicación del Terreno</span>
                    </div>
                    {(() => {
                      const pos = tc.topografiaLocal?.posicionRelativa || "terreno_medio";
                      const lluviaFuerte =
                        tel.pptAcumulada14dMm >= 80 ||
                        tc.huayco === "Crítica" ||
                        tc.inundacion === "Crítica";

                      if (pos === "zona_alta") {
                        return (
                          <>
                            <div className="mt-1 text-xs font-bold text-emerald-800">
                              Sin riesgo de empozamiento (terreno en parte alta)
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                              {lluviaFuerte
                                ? "El agua no se estanca aquí, pero como se esperan lluvias fuertes, revisar que no haya derrumbes o arrastre de tierra en la ladera."
                                : "El agua corre hacia abajo y no se empoza; solo cuidar el viento o frío en las noches."}
                            </p>
                          </>
                        );
                      }
                      if (pos === "fondo_quebrada") {
                        return (
                          <>
                            <div className="mt-1 text-xs font-bold text-red-800">
                              Zona baja: riesgo de empozamiento
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                              {lluviaFuerte
                                ? "Al estar en zona baja y con lluvias fuertes previstas, el agua puede acumularse rápidamente. Verificar drenajes o canales."
                                : "Terreno en parte baja; si llueve fuerte puede acumular agua o lodo."}
                            </p>
                          </>
                        );
                      }
                      return (
                        <>
                          <div className="mt-1 text-xs font-bold text-slate-900">
                            Terreno plano sin desnivel marcado
                          </div>
                          <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                            {lluviaFuerte
                              ? "Con las lluvias fuertes previstas, verificar que la parcela o local tenga salida de agua para evitar charcos."
                              : "Condición normal de drenaje para lluvias moderadas."}
                          </p>
                        </>
                      );
                    })()}
                  </div>

                  {/* Card 2: Alertas Oficiales de Riesgo */}
                  <div className="flex flex-1 flex-col justify-center rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase text-[#003A5D]">
                      <ShieldAlert className="h-4 w-4 text-[#D9381E]" />
                      <span>Alertas Oficiales de Riesgo</span>
                    </div>
                    {tc.sigridOficial?.encontroRegistroOficial ? (
                      <ul className="mt-1.5 space-y-1 text-[11px] text-red-900">
                        {tc.sigridOficial.puntosCriticos.slice(0, 2).map((p, idx) => (
                          <li key={idx} className="rounded bg-red-50 px-2 py-1 font-medium">
                            <strong>{p.fuenteHidrica} {p.nombre}:</strong> {p.peligro} ({p.nivelPeligro})
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-[11px] text-emerald-800">
                        Sin zonas de desastre oficial registradas cerca; se mantiene vigilancia por lluvias y ríos en el mapa.
                      </p>
                    )}
                  </div>

                  {/* Card 3: Caminos y Puentes Cercanos */}
                  <div className="flex flex-1 flex-col justify-center rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase text-[#003A5D]">
                      <RouteIcon className="h-4 w-4 text-sky-700" />
                      <span>Caminos y Puentes Cercanos</span>
                    </div>
                    {(() => {
                      const nombresVias = Array.from(
                        new Set(
                          [
                            tc.nombreViaConNombreMasCercana,
                            tc.nombreViaMasCercana,
                            ...(tc.trazosVias || []).map((v) => v.nombre),
                            ...clientRoads.map((r) => r.nombre),
                          ].filter(
                            (n): n is string =>
                              typeof n === "string" &&
                              n.length > 0 &&
                              !/^vía local|^trocha/i.test(n)
                          )
                        )
                      ).slice(0, 3);

                      const distViaKm =
                        tc.distanciaViaConNombreMetros ?? clientRoads[0]?.distanciaMetros ?? null;

                      return (
                        <div className="mt-1 space-y-1 text-[11px] text-slate-700">
                          <p>
                            {tc.accesoRutas === "Crítico" ? (
                              nombresVias.length > 0 ? (
                                <>
                                  Punto alejado por trocha rural. Vía principal más cercana:{" "}
                                  <strong className="text-slate-900">{nombresVias[0]}</strong>
                                  {distViaKm && distViaKm >= 1000
                                    ? ` (aprox. a ${(distViaKm / 1000).toFixed(1)} km)`
                                    : ""}
                                  .
                                </>
                              ) : (
                                "Punto alejado de carretera principal; conexión por trocha o camino rural."
                              )
                            ) : nombresVias.length > 0 ? (
                              <>
                                Vías cercanas identificadas:{" "}
                                <strong className="text-slate-900">{nombresVias.join(", ")}</strong>.
                              </>
                            ) : (
                              "Acceso por camino o calle local cercano al punto evaluado."
                            )}
                          </p>
                          <p className="text-slate-600">
                            {tc.puentesCercanos && tc.puentesCercanos.length > 0
                              ? `Se detectaron ${tc.puentesCercanos.length} puente(s) o cruce(s) en la ruta${
                                  tc.puentesCercanos[0]?.nombre
                                    ? ` (${tc.puentesCercanos[0].nombre})`
                                    : ""
                                }.`
                              : "Sin puentes principales reportados en el tramo inmediato."}
                          </p>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </section>

              {/* 3B. IMPACTO SECTORIAL (SENASA/MIDAGRI), ECONÓMICO (BCRP/INEI) Y SALUD (MINSA) */}
              {resultado.impactoAmpliado && (
                <section className="rounded-xl border border-slate-200 bg-white p-4 print:p-3 print:break-inside-avoid">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                      {actividad === "PYME" ? (
                        <Store className="h-4 w-4 text-amber-600" />
                      ) : actividad === "PECUARIO" ? (
                        <HeartHandshake className="h-4 w-4 text-amber-700" />
                      ) : (
                        <Sprout className="h-4 w-4 text-emerald-700" />
                      )}
                      <span>{resultado.impactoAmpliado.tituloBloque}</span>
                    </h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                      {actividad === "PYME"
                        ? "Enfoque Comercial · BCRP/INEI · MINSA"
                        : actividad === "PECUARIO"
                        ? "Enfoque Ganadero · SENASA · MINSA"
                        : "Enfoque Agrícola · SENASA · MINSA"}
                    </span>
                  </div>
                  <div
                    className={`mt-2.5 grid grid-cols-1 gap-3 ${
                      resultado.impactoAmpliado.tarjeta3 ? "md:grid-cols-3" : "md:grid-cols-2"
                    }`}
                  >
                    <div className="rounded-lg border border-slate-200 border-t-4 border-t-[#003A5D] bg-slate-50/70 p-3">
                      <div className="text-xs font-extrabold text-[#003A5D]">
                        {resultado.impactoAmpliado.tarjeta1.titulo}
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-slate-700">
                        {resultado.impactoAmpliado.tarjeta1.detalle}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 border-t-4 border-t-amber-500 bg-slate-50/70 p-3">
                      <div className="text-xs font-extrabold text-[#003A5D]">
                        {resultado.impactoAmpliado.tarjeta2.titulo}
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-slate-700">
                        {resultado.impactoAmpliado.tarjeta2.detalle}
                      </p>
                    </div>
                    {resultado.impactoAmpliado.tarjeta3 && (
                      <div className="rounded-lg border border-slate-200 border-t-4 border-t-rose-500 bg-slate-50/70 p-3">
                        <div className="text-xs font-extrabold text-[#003A5D]">
                          {resultado.impactoAmpliado.tarjeta3.titulo}
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-slate-700">
                          {resultado.impactoAmpliado.tarjeta3.detalle}
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* 4. PREGUNTAS + RECOMENDACIONES (2 COLUMNAS BALANCEADAS) + OPORTUNIDAD COMERCIAL LOS ANDES */}
              <div className="space-y-4 print:space-y-3">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12 print:grid-cols-12 print:gap-3 print:break-inside-avoid">
                  {/* Preguntas Clave para Comité */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4 md:col-span-6 print:col-span-6 print:p-3">
                    <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                      <HelpCircle className="h-4 w-4 text-amber-600" />
                      <span>Preguntas Clave para Comité ({preguntasComite.length})</span>
                    </h3>
                    <div className="mt-3 space-y-2.5">
                      {preguntasComite.map((q, idx) => (
                        <div
                          key={q.id}
                          className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#003A5D] text-[10px] font-extrabold text-white">
                              {idx + 1}
                            </span>
                            <span className="font-extrabold text-[#003A5D]">{q.foco}</span>
                          </div>
                          <p className="mt-1.5 font-semibold leading-snug text-slate-900">
                            {q.pregunta}
                          </p>
                          <div className="mt-2 inline-flex items-start gap-1.5 rounded-md bg-white px-2.5 py-1 text-[11px] text-slate-600 ring-1 ring-slate-200">
                            <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
                            <span>
                              <strong className="text-slate-800">Evidencia:</strong> {q.queValidar}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recomendaciones para la Evaluación + Imagen Referencial por Zona y Sector */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4 md:col-span-6 print:col-span-6 print:p-3">
                    <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003A5D]">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>Recomendaciones para la Evaluación ({recomendacionesAlineadas.length})</span>
                    </h3>

                    {(() => {
                      const ubTxt = `${geo?.ubicacionFormateada || ""} ${provincia} ${distritoActual.distrito}`.toLowerCase();
                      const esAuc =
                        ubTxt.includes("leoncio") ||
                        ubTxt.includes("aucayacu") ||
                        ubTxt.includes("crespo") ||
                        (tc.altitudMsnm > 0 && tc.altitudMsnm < 1400);
                      const esMoro =
                        ubTxt.includes("cangallo") ||
                        ubTxt.includes("morochucos") ||
                        ubTxt.includes("ayacucho") ||
                        tc.altitudMsnm >= 3050;

                      const zonaSlug = esAuc ? "aucayacu" : esMoro ? "morochucos" : "panao";
                      const actSlug =
                        actividad === "PYME"
                          ? "pyme"
                          : actividad === "PECUARIO"
                          ? "pecuario"
                          : "agricola";

                      const metaVisual =
                        zonaSlug === "aucayacu"
                          ? actividad === "PYME"
                            ? {
                                badge: "Selva Alta · Comercio y Acopio",
                                chips: ["Cacao y granos", "Fruta tropical", "Uso de parihuelas"],
                                caption:
                                  "Almacenamiento elevado sobre parihuelas para evitar moho y humedad en mercadería.",
                              }
                            : actividad === "PECUARIO"
                            ? {
                                badge: "Selva Alta · Aves y Crianza Menor",
                                chips: ["Gallinas de corral", "Porcinos", "Galpón elevado"],
                                caption:
                                  "En selva alta predominan aves de corral y porcinos: priorizar galpones ventilados y secos.",
                              }
                            : {
                                badge: "Selva Alta · Cultivos de la Zona",
                                chips: ["Arroz", "Cacao", "Plátano y Piña"],
                                caption:
                                  "Cuidar pozas de arroz, drenajes en platanal y secado del cacao frente a lluvias fuertes.",
                              }
                          : zonaSlug === "morochucos"
                          ? actividad === "PYME"
                            ? {
                                badge: "Altoandino · Lácteos y Comercio",
                                chips: ["Plantas queseras", "Insumos ganaderos", "Acopio local"],
                                caption:
                                  "Resguardo de insumos y continuidad de acopio lácteo ante heladas o lluvias en ruta.",
                              }
                            : actividad === "PECUARIO"
                            ? {
                                badge: "Altoandino · Cuenca Lechera",
                                chips: ["Ganado vacuno lechero", "Reserva de heno", "Cobertizo térmico"],
                                caption:
                                  "Cobertizo térmico y reserva de alfalfa/heno para evitar desnutrición y caída de leche.",
                              }
                            : {
                                badge: "Altoandino · Granos y Tubérculos",
                                chips: ["Quinua", "Papa", "Pastos cultivados"],
                                caption:
                                  "Protección de brotes de quinua, papa y pastos forrajeros frente a heladas nocturnas.",
                              }
                          : actividad === "PYME"
                          ? {
                              badge: "Sierra Interandina · Acopio e Insumos",
                              chips: ["Acopio de papa", "Agroquímicos", "Abarrotes"],
                              caption:
                                "Tarimas secas en almacén y previsión de stock ante retrasos viales por lluvias.",
                            }
                          : actividad === "PECUARIO"
                          ? {
                              badge: "Sierra Interandina · Ganadería Familiar",
                              chips: ["Vacuno y ovino", "Cobertizo seco", "Sanidad SENASA"],
                              caption:
                                "Corrales drenados, forraje limpio y vacunación preventiva frente al barro y frío.",
                            }
                          : {
                              badge: "Sierra Interandina · Zona Papera",
                              chips: ["Papa nativa y blanca", "Maíz amiláceo", "Control de rancha"],
                              caption:
                                "Zanjas de desviación en ladera y manejo preventivo contra la rancha en papa.",
                            };

                      const productoSeleccionado =
                        actividad === "AGRICOLA"
                          ? getProductoAgricolaById(productoAgricolaId)
                          : null;
                      const mesActual = new Date().getMonth() + 1;
                      const lluviaFuerte =
                        tel.pptAcumulada14dMm >= 80 ||
                        tc.huayco === "Crítica" ||
                        tc.inundacion === "Crítica";
                      const lluviaModerada = !lluviaFuerte && tel.pptAcumulada14dMm >= 35;
                      const heladaFlag = tc.heladas === "Crítica" || tel.tminPronostico14d <= 0;
                      const frioFlag = !heladaFlag && (tc.heladas === "Alta" || tel.tminPronostico14d <= 4);
                      const cercaRioFlag = (tc.distanciaRioMetros ?? 9999) <= 380;

                      const afectacionProducto = productoSeleccionado
                        ? productoSeleccionado.getAfectacionSimple({
                            zona: zonaSlug,
                            lluviaFuerte,
                            lluviaModerada,
                            helada: heladaFlag,
                            frio: frioFlag,
                            cercaRio: cercaRioFlag,
                          })
                        : null;

                      const imgSrc = productoSeleccionado
                        ? productoSeleccionado.imagen
                        : `/images/copiloto/${zonaSlug}-${actSlug}.jpg`;
                      const visualBadge = productoSeleccionado
                        ? productoSeleccionado.badge
                        : metaVisual.badge;
                      const visualChips = productoSeleccionado
                        ? productoSeleccionado.chips
                        : metaVisual.chips;
                      const visualCaption = afectacionProducto
                        ? afectacionProducto.titulo
                        : metaVisual.caption;

                      return (
                        <>
                          <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                            <div className="relative h-36 w-full sm:h-40 print:h-28">
                              <img
                                src={imgSrc}
                                alt={visualBadge}
                                className="h-full w-full object-cover"
                                loading="lazy"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
                              <div className="absolute top-2.5 left-2.5">
                                <span className="rounded-full bg-[#003A5D]/90 px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                                  {visualBadge}
                                </span>
                              </div>
                              <div className="absolute right-2.5 bottom-2 left-2.5">
                                <div className="flex flex-wrap gap-1">
                                  {visualChips.map((c) => (
                                    <span
                                      key={c}
                                      className="rounded bg-amber-400/95 px-1.5 py-0.5 text-[9.5px] font-extrabold text-slate-950"
                                    >
                                      {c}
                                    </span>
                                  ))}
                                </div>
                                <p className="mt-1 text-[10.5px] leading-tight font-medium text-slate-100">
                                  {visualCaption}
                                </p>
                              </div>
                            </div>
                          </div>

                          {productoSeleccionado && afectacionProducto && (
                            <div className="mt-2.5 rounded-xl border border-amber-300 bg-amber-50/70 p-3 text-xs text-slate-800">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-extrabold text-[#003A5D]">
                                  Qué pasa hoy con este cultivo: {productoSeleccionado.nombre}
                                </span>
                                <span className="rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                                  Guía simple de campo
                                </span>
                              </div>
                              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-700">
                                <strong>En esta época:</strong>{" "}
                                {productoSeleccionado.getEpocaSimple(mesActual, zonaSlug)}
                              </p>
                              <p className="mt-1 text-[11px] leading-relaxed text-slate-700">
                                <strong>Con el clima de estos días:</strong> {afectacionProducto.resumen}
                              </p>
                              <div className="mt-2 rounded-lg border border-amber-200 bg-white/80 p-2">
                                <div className="text-[10.5px] font-extrabold uppercase tracking-wide text-[#003A5D]">
                                  Qué mirar en la visita
                                </div>
                                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-slate-700">
                                  {afectacionProducto.queMirar.map((item, i) => (
                                    <li key={i}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}

                    <div className="mt-2.5 space-y-2.5">
                      {recomendacionesAlineadas.map((rec, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-extrabold text-[#003A5D]">{rec.titulo}</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                                rec.prioridad === "ALTA"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-sky-100 text-sky-800"
                              }`}
                            >
                              {rec.prioridad === "ALTA" ? "Prioridad Alta" : "Preventiva"}
                            </span>
                          </div>
                          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-700">
                            {rec.detalle}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Oportunidad Comercial · Catálogo Público Caja Los Andes */}
                {resultado.oportunidadProductoYSeguro && (
                  <div className="rounded-xl border border-emerald-300 bg-emerald-50/80 p-4 text-xs text-emerald-950 print:p-3 print:break-inside-avoid">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-extrabold uppercase tracking-wider text-emerald-900">
                        <BadgeCheck className="h-4 w-4 text-emerald-700" />
                        <span>{resultado.oportunidadProductoYSeguro.titulo}</span>
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                        Portafolio público Caja Los Andes
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="rounded-lg bg-white/90 p-3 ring-1 ring-emerald-200">
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                          Producto de Crédito y Mitigación
                        </div>
                        {resultado.oportunidadProductoYSeguro.productoCreditoSugerido && (
                          <div className="mt-1 text-xs font-extrabold text-[#003A5D]">
                            {resultado.oportunidadProductoYSeguro.productoCreditoSugerido}
                          </div>
                        )}
                        <p className="mt-1 text-[11px] leading-snug text-slate-700">
                          {resultado.oportunidadProductoYSeguro.productoMitigacion}
                        </p>
                      </div>

                      <div className="rounded-lg bg-white/90 p-3 ring-1 ring-emerald-200">
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                          Seguro Recomendado
                        </div>
                        <div className="mt-1 text-xs font-extrabold text-[#003A5D]">
                          {resultado.oportunidadProductoYSeguro.seguroSugerido}
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-slate-700">
                          {resultado.oportunidadProductoYSeguro.notaSeguro}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Pie de expediente */}
              <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-[10px] text-slate-500">
                <span>
                  Fuentes públicas consultadas en vivo: Open-Meteo (Pronóstico + ERA5 + Elevación) · CENEPRED/SIGRID ANA · OpenStreetMap Overpass · Marco prudencial SBS.
                </span>
                <span className="font-bold text-[#003A5D]">
                  Caja Los Andes · Piloto Copiloto Climático Light
                </span>
              </footer>
            </div>
          </article>
        ) : null}
      </main>

      {showMetricsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:hidden">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#003A5D] px-5 py-3.5 text-white">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-amber-300" />
                <div>
                  <h2 className="text-sm font-extrabold">Métricas de Uso · Copiloto Climático</h2>
                  <p className="text-[11px] text-sky-100">
                    Conteo real de evaluaciones, descargas de PDF y zonas consultadas
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={metricsDays}
                  onChange={(e) => {
                    const next = e.target.value as "7" | "30" | "all";
                    setMetricsDays(next);
                    loadMetrics(next);
                  }}
                  className="rounded-lg border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-bold text-white focus:outline-none"
                >
                  <option value="7" className="text-slate-900">Últimos 7 días</option>
                  <option value="30" className="text-slate-900">Últimos 30 días</option>
                  <option value="all" className="text-slate-900">Todo el historial</option>
                </select>
                <button
                  type="button"
                  onClick={exportMetricsCsv}
                  disabled={!metricsData || metricsData.porZona.length === 0}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Excel (CSV)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowMetricsModal(false)}
                  className="rounded-lg bg-white/15 p-1.5 text-white hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4 p-5 text-xs">
              {metricsLoading ? (
                <div className="py-10 text-center text-slate-500">Cargando métricas desde Supabase...</div>
              ) : metricsError ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
                  {metricsError}
                </div>
              ) : metricsData ? (
                <>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Evaluaciones</div>
                      <div className="mt-1 text-2xl font-black text-[#003A5D]">
                        {metricsData.totalEvaluaciones}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Descargas PDF</div>
                      <div className="mt-1 text-2xl font-black text-emerald-700">
                        {metricsData.totalDescargasPdf}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="text-[10px] font-bold uppercase text-slate-500">% descarga PDF</div>
                      <div className="mt-1 text-2xl font-black text-amber-600">
                        {metricsData.tasaDescargaPct}%
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Links copiados</div>
                      <div className="mt-1 text-2xl font-black text-slate-700">
                        {metricsData.totalLinksCopiados}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 p-3">
                      <h3 className="text-[11px] font-extrabold uppercase text-[#003A5D]">
                        Uso por Zona / Distrito
                      </h3>
                      {metricsData.porZona.length === 0 ? (
                        <p className="mt-3 text-slate-500">Aún no hay evaluaciones registradas en este periodo.</p>
                      ) : (
                        <div className="mt-2 overflow-x-auto">
                          <table className="w-full text-left text-[11px]">
                            <thead>
                              <tr className="border-b border-slate-200 text-slate-500">
                                <th className="py-1.5 pr-2">Zona</th>
                                <th className="py-1.5 px-2 text-right">Eval.</th>
                                <th className="py-1.5 px-2 text-right">PDFs</th>
                                <th className="py-1.5 pl-2 text-right">Último uso</th>
                              </tr>
                            </thead>
                            <tbody>
                              {metricsData.porZona.map((z) => (
                                <tr key={z.zona} className="border-b border-slate-100">
                                  <td className="py-1.5 pr-2 font-semibold text-slate-800">{z.zona}</td>
                                  <td className="py-1.5 px-2 text-right font-bold text-[#003A5D]">{z.evaluaciones}</td>
                                  <td className="py-1.5 px-2 text-right font-bold text-emerald-700">{z.descargasPdf}</td>
                                  <td className="py-1.5 pl-2 text-right text-slate-500">{z.ultimoUso}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div className="rounded-xl border border-slate-200 p-3">
                        <h3 className="text-[11px] font-extrabold uppercase text-[#003A5D]">
                          Por Rubro
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {metricsData.porActividad.length === 0 ? (
                            <span className="text-slate-500">Sin registros aún.</span>
                          ) : (
                            metricsData.porActividad.map((a) => (
                              <span
                                key={a.actividad}
                                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-slate-800"
                              >
                                {a.actividad}: <strong>{a.evaluaciones}</strong> eval ·{" "}
                                <strong className="text-emerald-700">{a.descargasPdf}</strong> PDF
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-3">
                        <h3 className="text-[11px] font-extrabold uppercase text-[#003A5D]">
                          Cultivos más consultados
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {metricsData.porProducto.length === 0 ? (
                            <span className="text-slate-500">Sin cultivos específicos seleccionados aún.</span>
                          ) : (
                            metricsData.porProducto.map((p) => (
                              <span
                                key={p.producto}
                                className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-semibold text-amber-950"
                              >
                                {p.producto}: <strong>{p.evaluaciones}</strong> eval ·{" "}
                                <strong>{p.descargasPdf}</strong> PDF
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {metricsData.ultimosEventos.length > 0 && (
                    <div className="rounded-xl border border-slate-200 p-3">
                      <h3 className="text-[11px] font-extrabold uppercase text-[#003A5D]">
                        Últimos movimientos
                      </h3>
                      <div className="mt-2 max-h-48 overflow-y-auto">
                        <table className="w-full text-left text-[11px]">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-500">
                              <th className="py-1 pr-2">Fecha</th>
                              <th className="py-1 px-2">Acción</th>
                              <th className="py-1 px-2">Zona</th>
                              <th className="py-1 px-2">Rubro / Cultivo</th>
                              <th className="py-1 pl-2">Riesgo</th>
                            </tr>
                          </thead>
                          <tbody>
                            {metricsData.ultimosEventos.map((ev, i) => (
                              <tr key={i} className="border-b border-slate-100">
                                <td className="py-1 pr-2 text-slate-500">{ev.fechaHora}</td>
                                <td className="py-1 px-2 font-bold text-[#003A5D]">{ev.accion}</td>
                                <td className="py-1 px-2 text-slate-800">
                                  {ev.distrito} ({ev.departamento})
                                </td>
                                <td className="py-1 px-2 text-slate-700">
                                  {ev.actividad}
                                  {ev.producto ? ` · ${ev.producto}` : ""}
                                </td>
                                <td className="py-1 pl-2 font-semibold text-slate-700">
                                  {ev.riesgoIntegral || "-"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

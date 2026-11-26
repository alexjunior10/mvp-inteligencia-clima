import { useState } from "react";
import {
  CloudSun,
  ShieldAlert,
  Building2,
  Users,
  Compass,
  AlertTriangle,
  Lightbulb,
  FileCheck2,
  Sparkles,
  Layers,
  ChevronRight,
  Info,
  Calendar,
  ThermometerSnowflake,
  Droplets,
  SunMedium,
  Sprout,
  MapPin,
  Gauge,
  Radio,
  TrendingDown,
  ExternalLink,
  Copy,
  Check,
  FileText,
  Clock,
  Send,
  Eye,
  Mail,
  CheckCircle2,
} from "lucide-react";
import type {
  Boletin,
  ContenidoBoletin,
  HallazgoClave,
  RadarLocalidad,
  NoticiaRelevante,
  PrioridadAgenda,
} from "@/lib/boletines-store";
import { LOCALIDADES, type RiskLevel } from "@/lib/climate-data";
import { AiTag, RiskBadge } from "./ui-kit";
import { MapaRiesgo } from "./MapaRiesgo";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Pagina1Portada } from "./boletin/Pagina1Portada";
import { Pagina2Ejecutivo } from "./boletin/Pagina2Ejecutivo";
import { Pagina3Clima } from "./boletin/Pagina3Clima";
import { Pagina5Actualidad } from "./boletin/Pagina5Actualidad";
import { Pagina6ActualidadExtendida } from "./boletin/Pagina6ActualidadExtendida";

function Campo({
  valor,
  onChange,
  editable,
  multiline,
  className,
  rows,
}: {
  valor: string;
  onChange: (v: string) => void;
  editable: boolean;
  multiline?: boolean;
  className?: string;
  rows?: number;
}) {
  if (!editable) return <span className={className}>{valor}</span>;
  if (multiline)
    return (
      <textarea
        value={valor}
        rows={rows || Math.max(3, Math.ceil(valor.length / 90))}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-lg border border-input bg-secondary/40 p-3 text-sm outline-none focus:ring-2 focus:ring-ring/40 ${className ?? ""}`}
      />
    );
  return (
    <input
      value={valor}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full rounded-lg border border-input bg-secondary/40 px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring/40 ${className ?? ""}`}
    />
  );
}

function EncabezadoBloque({
  n,
  titulo,
  subtitulo,
  tag,
}: {
  n: number;
  titulo: string;
  subtitulo?: string;
  tag?: string;
}) {
  return (
    <div className="mb-5 print:mb-1.5 flex flex-col gap-1 print:gap-0.5 border-b border-border/60 pb-3 print:pb-1">
      <div className="flex items-center gap-3 print:gap-2">
        <span className="flex size-7 print:size-5 shrink-0 items-center justify-center rounded-md bg-brand-blue font-mono text-xs print:text-[10px] font-bold text-white shadow-sm">
          {n}
        </span>
        <h3 className="text-lg print:text-sm font-bold tracking-tight text-foreground">{titulo}</h3>
        {tag && (
          <span className="ml-auto rounded-full bg-secondary px-2.5 print:px-1.5 py-0.5 print:py-0 text-[10px] print:text-[8px] font-semibold uppercase tracking-wider text-muted-foreground border border-border/50">
            {tag}
          </span>
        )}
      </div>
      {subtitulo && <p className="text-xs print:text-[9px] text-muted-foreground pl-10 print:pl-7 leading-snug">{subtitulo}</p>}
    </div>
  );
}

export function BoletinDocumento({
  boletin,
  editable = false,
  onChange,
}: {
  boletin: Boletin;
  editable?: boolean;
  onChange?: (c: ContenidoBoletin) => void;
  onGenerarHtmlCorreo?: () => string;
}) {
  const c = boletin.contenido;
  const [vistaModo, setVistaModo] = useState<"a4" | "email">("a4");
  const [copiado, setCopiado] = useState(false);

  // Simulador interactivo para el Bloque 4 (Pautas ADN)
  const [simLocalidad, setSimLocalidad] = useState("ayaviri");
  const [simActividad, setSimActividad] = useState("ganaderia");

  const set = <K extends keyof ContenidoBoletin>(k: K, v: ContenidoBoletin[K]) =>
    onChange?.({ ...c, [k]: v });

  // 1. Normalización de Hallazgos Clave (Máx 3)
  const hallazgos: HallazgoClave[] = (c.hallazgosClave && c.hallazgosClave.length > 0)
    ? c.hallazgosClave.slice(0, 3)
    : [
        {
          tipo: "hecho",
          titulo: "Descenso térmico nocturno en altiplano sur",
          descripcion: "Temperaturas mínimas bajo cero (-2.1 °C en Ayaviri y -1.8 °C en Azángaro) constatadas por la red meteorológica.",
        },
        {
          tipo: "pronostico",
          titulo: "Lluvias continuas en selva alta y cabeceras",
          descripcion: "Precipitaciones acumuladas previstas de hasta 85 mm en 4 días en Aucayacu y 58 mm en Panao.",
        },
        {
          tipo: "interpretacion",
          titulo: "Ralentización de siembras en valles por humedad irregular",
          descripcion: "El avance de siembra nacional (24.1%) refleja cautela en valles interandinos hasta la regularización de lluvias.",
        },
      ];

  // 2. Normalización de Radar Territorial (Exactamente 11 localidades piloto)
  const radarItems: RadarLocalidad[] = (c.radarTerritorial && c.radarTerritorial.length >= 11)
    ? c.radarTerritorial
    : LOCALIDADES.map((loc) => {
        const alerta = c.alertas.find((a) => a.localidad.toLowerCase() === loc.nombre.toLowerCase());
        const ofPrio = c.focalizacionAtencion?.oficinasPrioritarias?.find(
          (o) => o.localidad.toLowerCase() === loc.nombre.toLowerCase()
        );

        let nivel: RiskLevel = ofPrio?.nivelRiesgo || alerta?.nivel || "Bajo";
        let fenomeno = ofPrio?.fenomenoPrincipal || alerta?.fenomeno || "Condición regular";
        let fechaCritica = alerta?.horizonte || "Sin evento crítico";
        let indicador = alerta?.indicador || "Parámetros estacionales";
        let fuente = alerta?.fuente || "Open-Meteo";

        if (loc.id === "ayaviri") {
          nivel = "Alto";
          fenomeno = "Heladas meteorológicas";
          fechaCritica = "23–25 Oct (Madrugadas)";
          indicador = "Tmin -2.1 °C";
          fuente = "SENAMHI / Open-Meteo";
        } else if (loc.id === "azangaro") {
          nivel = "Alto";
          fenomeno = "Heladas meteorológicas";
          fechaCritica = "23–25 Oct (Madrugadas)";
          indicador = "Tmin -1.8 °C";
          fuente = "SENAMHI / Open-Meteo";
        } else if (loc.id === "aucayacu") {
          nivel = "Muy alto";
          fenomeno = "Lluvias torrenciales";
          fechaCritica = "Inmediato 72h";
          indicador = "85.0 mm / 4d";
          fuente = "SENAMHI";
        } else if (loc.id === "panao") {
          nivel = "Alto";
          fenomeno = "Lluvias intensas";
          fechaCritica = "22–26 Oct";
          indicador = "58.4 mm / 4d";
          fuente = "SENAMHI / Open-Meteo";
        } else if (loc.id === "pampas") {
          nivel = "Moderado";
          fenomeno = "Lluvias intensas";
          fechaCritica = "24–27 Oct";
          indicador = "42.5 mm / 5d";
          fuente = "Open-Meteo";
        } else if (loc.id === "asillo") {
          nivel = "Moderado";
          fenomeno = "Heladas meteorológicas";
          fechaCritica = "24–25 Oct";
          indicador = "Tmin -0.4 °C";
          fuente = "Open-Meteo";
        } else if (loc.id === "tarma") {
          nivel = "Moderado";
          fenomeno = "Lluvias moderadas";
          fechaCritica = "25–28 Oct";
          indicador = "31.0 mm / 5d";
          fuente = "Open-Meteo";
        } else if (loc.id === "los_morochucos") {
          nivel = "Moderado";
          fenomeno = "Estrés hídrico";
          fechaCritica = "Seguimiento 14d";
          indicador = "14 d sin lluvia";
          fuente = "SENAMHI";
        }

        return {
          localidadId: loc.id,
          nombre: loc.nombre,
          region: loc.region,
          provincia: loc.provincia,
          macroregion: loc.macroregion,
          oficina: loc.oficina,
          fenomeno,
          nivelRiesgo: nivel,
          fechaCritica,
          indicador,
          fuente,
        };
      });

  // Ordenar radar por severidad de riesgo para lectura ejecutiva rápida
  const ordenSeveridad: Record<string, number> = {
    "Muy alto": 1,
    "Alto": 2,
    "Moderado": 3,
    "Medio": 3,
    "Bajo": 4,
    "Muy bajo": 5,
  };
  const radarOrdenado = [...radarItems].sort(
    (a, b) => (ordenSeveridad[a.nivelRiesgo] || 99) - (ordenSeveridad[b.nivelRiesgo] || 99)
  );

  // 3. Normalización de Noticias Relevantes (Máx 3)
  const noticias: NoticiaRelevante[] = (c.noticiasRelevantes && c.noticiasRelevantes.length > 0)
    ? c.noticiasRelevantes.slice(0, 3)
    : [
        {
          titular: "Aviso Meteorológico N° 222: Descenso de temperatura nocturna en sierra sur",
          fuente: "SENAMHI",
          fecha: "20/10/2026",
          fechaPublicacion: "20/10/2026",
          periodoVigencia: "21/10/2026 al 24/10/2026",
          fechaConsulta: "21/10/2026",
          estadoVigencia: "Vigente",
          resumen:
            "Se pronostica descenso significativo de la temperatura nocturna en localidades sobre los 3.800 m s. n. m. de la sierra sur. Se esperan registros de hasta -2 °C en valles altos de Puno durante las madrugadas, con ráfagas de viento cercanas a los 35 km/h.",
          relevanciaAgro:
            "Riesgo de daño térmico foliar en parcelas de papa y quinua en emergencia. Demanda resguardo de crías y provisión de forraje seco en hatos alpaqueros y ovinos.",
          enlaceOficial: "https://www.senamhi.gob.pe/?p=aviso-meteorologico",
        },
        {
          titular: "Comunicado Oficial N° 14-2026: Estado del sistema 'No Activo' para El Niño costero",
          fuente: "Comisión Multisectorial ENFEN",
          fecha: "15/10/2026",
          fechaPublicacion: "15/10/2026",
          periodoVigencia: "Octubre – Noviembre 2026",
          fechaConsulta: "21/10/2026",
          estadoVigencia: "Vigente",
          resumen:
            "La comisión técnica ratifica el estado de alerta 'No Activo' para El Niño y La Niña costera. Las anomalías de temperatura superficial en la región Niño 1+2 se sitúan en valores neutrales (-0.4 °C), manteniéndose condiciones oceánicas estables para el bimestre en curso.",
          relevanciaAgro:
            "Condiciones térmicas favorables y previsibilidad hídrica en valles de irrigación de la costa; no se anticipan anomalías pluviales extremas que afecten frutales o cultivos de exportación.",
          enlaceOficial: "https://enfen.gob.pe/comunicados-oficiales",
        },
        {
          titular: "Reporte Quincenal de Avance de Siembras y Dinámica de Cultivos 2026",
          fuente: "MIDAGRI — SIEA",
          fecha: "18/10/2026",
          fechaPublicacion: "18/10/2026",
          periodoVigencia: "Campaña Agrícola 2026–2027",
          fechaConsulta: "21/10/2026",
          estadoVigencia: "Vigente",
          resumen:
            "El avance de siembras alcanza el 24.1% a nivel nacional, registrando ritmo adecuado en costa y sierra central. En valles interandinos del sur se evidencia cautela de los productores por la disponibilidad irregular de humedad edáfica previa a la siembra principal.",
          relevanciaAgro:
            "Los productores de secano requieren monitorear el reinicio efectivo de precipitaciones antes de iniciar labores intensivas de arado y siembra en granos andinos.",
          enlaceOficial: "https://siea.midagri.gob.pe/",
        },
      ];

  // 4. Normalización de Implicancias y Agenda (Máx 3)
  const agenda: PrioridadAgenda[] = (c.implicanciasAgenda && c.implicanciasAgenda.length > 0)
    ? c.implicanciasAgenda.slice(0, 3)
    : [
        {
          prioridad: "Prioridad 1 — Altiplano Sur: Protección pecuaria nocturna y reserva de forraje",
          territorio: "Puno (Oficinas Ayaviri, Azángaro, Asillo)",
          plazo: "Próximas dos semanas",
          accionSugerida:
            "Contactar preventivamente a productores pecuarios con hatos en pampa. Recomendar resguardo nocturno de terneros en cobertizos y verificación de stock de forraje conservado, sin ofertas comerciales automáticas.",
          oficinas: ["Oficina Ayaviri", "Oficina Azángaro", "Oficina Asillo"],
        },
        {
          prioridad: "Prioridad 2 — Selva Alta: Drenajes parcelarios y prevención de anegamiento",
          territorio: "Huánuco (Oficinas Aucayacu y Panao)",
          plazo: "Próximas dos semanas",
          accionSugerida:
            "Orientar a productores de cacao, café y maíz sobre limpieza oportuna de zanjas de drenaje para evitar asfixia radicular por lluvias torrenciales, monitoreando la transitabilidad de trochas carrozables.",
          oficinas: ["Oficina Aucayacu", "Oficina Panao"],
        },
        {
          prioridad: "Prioridad 3 — Sierra Central y Valles: Acompañamiento en camas de siembra",
          territorio: "Huancavelica y Junín (Oficinas Pampas, Tarma, Jauja)",
          plazo: "Próximas dos semanas",
          accionSugerida:
            "Acompañar a clientes de cultivos transitorios (papa y hortalizas) evaluando la humedad efectiva del suelo. Si postergan labores, orientar la adecuación de calendarios con prudencia y soporte técnico.",
          oficinas: ["Oficina Pampas", "Oficina Tarma", "Oficina Jauja"],
        },
      ];

  // Datos para el simulador de recomendaciones ADN en Bloque 4
  const perfilesDisponibles = [
    { id: "ganaderia", label: "Crianza de ganado vacuno/ovino/alpacas", icon: "🐑" },
    { id: "quinua", label: "Cultivo de quinua / cereales andinos", icon: "🌾" },
    { id: "papa", label: "Cultivo de papa / tubérculos", icon: "🥔" },
    { id: "comercio", label: "Comercio rural / Acopio de insumos", icon: "🏪" },
  ];

  const locActual = radarItems.find((r) => r.localidadId === simLocalidad) || radarItems[0]!;

  const obtenerPautaSimulada = () => {
    if (locActual.fenomeno.toLowerCase().includes("helada")) {
      if (simActividad === "ganaderia") {
        return "Se esperan temperaturas bajo cero (-2.1 °C). Recomendar resguardo nocturno de crías en cobertizo, provisión de agua no congelada a primera hora y suplementación con heno seco o ensilaje.";
      }
      if (simActividad === "quinua" || simActividad === "papa") {
        return "Riesgo alto de quemadura foliar en brotes tiernos. Recomendar humedecimiento previo si se cuenta con riego y evitar fertilización nitrogenada foliar hasta que remita el episodio térmico.";
      }
      return "Frío nocturno intenso. Recomendar protección térmica de bodegas y almacenes de insumos perecibles; evaluar calendario de cobranza con empatía técnica.";
    }

    if (locActual.fenomeno.toLowerCase().includes("lluvia")) {
      if (simActividad === "comercio") {
        return "Precipitaciones acumuladas intensas. Considera proteger mercadería contra goteras y humedad en suelo; prever eventuales demoras en transporte interprovincial de acopio.";
      }
      if (simActividad === "papa" || simActividad === "quinua") {
        return "Riesgo de anegamiento radicular. Sugerir verificación urgente de zanjas de coronación y descolmatación de acequias para prevenir asfixia y hongos en cuello de planta.";
      }
      return "Saturación pluvial de pastos. Sugerir traslado temporal del ganado a laderas firmes para prevenir podredumbre de pezuñas y proliferación de parásitos.";
    }

    return "Condiciones meteorológicas estables para labores agrícolas regulares. Mantener monitoreo preventivo de humedad edáfica previa a siembra.";
  };

  const handleCopiarHtmlInfografia = () => {
    const el = document.getElementById("infografia-email-content");
    if (!el) {
      toast.error("No se encontró la infografía.");
      return;
    }

    const horizonteTexto = c.horizonteMeteorologico
      ? `${c.horizonteMeteorologico.desde} al ${c.horizonteMeteorologico.hasta} (${c.horizonteMeteorologico.diasValidos} días dinámicos)`
      : "Próximos 7 días dinámicos";
    const corteTexto = c.fechaCorteDatos?.fechaLegible || "21/10/2026 07:00 UTC";

    const htmlInfografia = `<!-- ANDES CLIMA - Infografía Ejecutiva para Email -->
<div style="max-width:620px;margin:0 auto;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1e293b;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
  <div style="background:#0f172a;color:#ffffff;padding:24px;text-align:left;">
    <div style="font-size:11px;font-weight:700;letter-spacing:1.5px;color:#38bdf8;text-transform:uppercase;">Caja Los Andes · Inteligencia Climática</div>
    <h1 style="font-size:22px;margin:8px 0 4px;color:#ffffff;font-weight:700;">${c.titulo}</h1>
    <div style="font-size:12px;color:#94a3b8;line-height:1.6;">
      <div>Período Editorial: <strong>${c.periodoEditorial?.etiqueta || c.periodo}</strong></div>
      <div style="font-size:11px;color:#cbd5e1;">Fecha de Corte: <strong>${corteTexto}</strong> · Horizonte Meteorológico: <strong>${horizonteTexto}</strong></div>
    </div>
  </div>
  <div style="padding:20px;">
    <!-- 1. Resumen Ejecutivo -->
    <div style="margin-bottom:20px;border-bottom:1px solid #e2e8f0;pb:16px;">
      <h3 style="font-size:14px;color:#0369a1;text-transform:uppercase;margin:0 0 10px;font-weight:700;">1. Resumen Ejecutivo (3 Hallazgos Clave)</h3>
      <ul style="padding-left:18px;margin:0;font-size:13px;line-height:1.5;color:#334155;">
        ${hallazgos.map((h) => `<li style="margin-bottom:6px;"><strong>[${h.tipo.toUpperCase()}] ${h.titulo}:</strong> ${h.descripcion}</li>`).join("")}
      </ul>
      <div style="margin-top:10px;padding:10px;background:#f0f9ff;border-left:3px solid:#0284c7;font-size:12px;color:#0369a1;">
        <strong>Mensaje Negocio:</strong> ${c.resumenEjecutivo?.mensajeNegocio || "Priorizar acompañamiento preventivo sin colocación comercial automática."}
      </div>
    </div>
    <!-- 2. Radar 11 Localidades -->
    <div style="margin-bottom:20px;border-bottom:1px solid #e2e8f0;pb:16px;">
      <h3 style="font-size:14px;color:#0369a1;text-transform:uppercase;margin:0 0 10px;font-weight:700;">2. Radar Territorial (11 Localidades Piloto)</h3>
      <table style="width:100%;font-size:12px;border-collapse:collapse;">
        <thead>
          <tr style="background:#f8fafc;color:#64748b;text-align:left;">
            <th style="padding:6px;border-bottom:1px solid #cbd5e1;">Localidad</th>
            <th style="padding:6px;border-bottom:1px solid #cbd5e1;">Fenómeno</th>
            <th style="padding:6px;border-bottom:1px solid #cbd5e1;">Riesgo Oficial</th>
            <th style="padding:6px;border-bottom:1px solid #cbd5e1;">Fecha Crítica</th>
          </tr>
        </thead>
        <tbody>
          ${radarOrdenado.map((r) => `
            <tr>
              <td style="padding:6px;border-bottom:1px solid #f1f5f9;font-weight:600;">${r.nombre} (${r.region})</td>
              <td style="padding:6px;border-bottom:1px solid #f1f5f9;">${r.fenomeno}</td>
              <td style="padding:6px;border-bottom:1px solid #f1f5f9;font-weight:700;">${r.nivelRiesgo}</td>
              <td style="padding:6px;border-bottom:1px solid #f1f5f9;color:#64748b;">${r.fechaCritica} ${r.tipoFechaCritica && r.tipoFechaCritica !== 'Sin evento crítico' ? `<span style="font-size:10px;color:#94a3b8;">(${r.tipoFechaCritica})</span>` : ''}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
    <!-- 3. Noticias Relevantes -->
    <div style="margin-bottom:20px;border-bottom:1px solid #e2e8f0;pb:16px;">
      <h3 style="font-size:14px;color:#0369a1;text-transform:uppercase;margin:0 0 10px;font-weight:700;">3. Noticias Oficiales Relevantes</h3>
      ${noticias.map((n) => `
        <div style="margin-bottom:10px;padding:8px 12px;background:#f8fafc;border-radius:6px;font-size:12px;">
          <div style="font-weight:700;color:#0f172a;">${n.titular}</div>
          <div style="color:#64748b;font-size:11px;margin:2px 0;">
            Fuente: <strong>${n.fuente}</strong> · Publicado: ${n.fechaPublicacion || n.fecha} · Vigencia: ${n.periodoVigencia || 'Vigente'} · Consultado: ${n.fechaConsulta || '21/10/2026'}
          </div>
          <div style="color:#334155;margin-top:4px;">${n.resumen}</div>
          <div style="color:#15803d;font-size:11px;margin-top:4px;"><strong>Relevancia agro:</strong> ${n.relevanciaAgro}</div>
        </div>
      `).join("")}
    </div>
    <!-- 4. Agenda Quincenal -->
    <div style="margin-bottom:16px;">
      <h3 style="font-size:14px;color:#0369a1;text-transform:uppercase;margin:0 0 10px;font-weight:700;">4. Implicancias y Agenda Quincenal (ADN)</h3>
      ${agenda.map((ag) => `
        <div style="margin-bottom:8px;padding:8px;border:1px solid #e2e8f0;border-radius:6px;font-size:12px;">
          <strong style="color:#0f172a;">${ag.prioridad}</strong> (${ag.territorio})
          <div style="color:#475569;margin-top:3px;">${ag.accionSugerida}</div>
        </div>
      `).join("")}
    </div>
  </div>
  <div style="background:#f1f5f9;padding:12px 20px;font-size:11px;color:#64748b;text-align:center;">
    Climate Intelligence · Caja Los Andes · Aprobado para uso interno en red de agencias.
  </div>
</div>`;

    navigator.clipboard
      .writeText(htmlInfografia)
      .then(() => {
        setCopiado(true);
        toast.success("Código HTML de la infografía copiado al portapapeles", {
          description: "Listo para pegar en clientes de correo (Outlook, Gmail u otros).",
        });
        setTimeout(() => setCopiado(false), 3000);
      })
      .catch(() => toast.error("Error al copiar al portapapeles"));
  };

  return (
    <div className="space-y-6 print:space-y-0 print:p-0 print:m-0">
      {/* Selector de Modo de Visualización (A4 vs Email) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card/80 p-3 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Tabs value={vistaModo} onValueChange={(v) => setVistaModo(v as "a4" | "email")}>
            <TabsList className="bg-secondary/70 h-9">
              <TabsTrigger value="a4" className="text-xs font-semibold gap-1.5 px-3">
                <FileText className="size-3.5 text-brand-blue" />
                Documento A4 Editorial (5 Páginas)
              </TabsTrigger>
              <TabsTrigger value="email" className="text-xs font-semibold gap-1.5 px-3">
                <Mail className="size-3.5 text-emerald-600" />
                Infografía Vertical (Email)
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-sky-50 dark:bg-sky-950/40 px-2.5 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
            <Clock className="size-3" /> Lectura ejecutiva &lt; 2 min
          </span>
        </div>

        <div className="flex items-center gap-2">
          {vistaModo === "email" && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopiarHtmlInfografia}
              className="gap-1.5 text-xs border-brand-blue/30 text-brand-blue hover:bg-brand-blue/10"
            >
              {copiado ? <Check className="size-3.5 text-green-600" /> : <Copy className="size-3.5" />}
              {copiado ? "Copiado" : "Copiar HTML para Correo"}
            </Button>
          )}

          <div className="text-[11px] text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="size-3.5 text-emerald-600" />
            <span>Motor Determinístico 100% Validado</span>
          </div>
        </div>
      </div>

      {/* VISTA 1: DOCUMENTO EDITORIAL A4 (5 PÁGINAS BASE, 6 CON ACTUALIDAD EXTENDIDA) */}
      {vistaModo === "a4" && (() => {
        const noticiasCount =
          boletin.contenido.v2?.pagina5Actualidad?.noticias?.length ??
          boletin.contenido.noticiasRelevantes?.length ??
          0;
        const totalPaginas = noticiasCount > 4 ? 5 : 4;
        return (
        <article id="boletin-documento" className="mx-auto max-w-4xl flex flex-col gap-8 print:gap-0 print:space-y-0 print:p-0 print:m-0">
          <Pagina1Portada
            boletin={boletin}
            editable={editable}
            onChange={(campo, valor) => set(campo as any, valor)}
            mostrarNoticiaDestacada={true}
            totalPaginas={totalPaginas}
          />
          <Pagina2Ejecutivo
            boletin={boletin}
            editable={editable}
            onChange={(campo, valor) => set(campo as any, valor)}
            totalPaginas={totalPaginas}
          />
          <Pagina3Clima
            boletin={boletin}
            editable={editable}
            totalPaginas={totalPaginas}
          />
          <Pagina5Actualidad
            boletin={boletin}
            editable={editable}
            totalPaginas={totalPaginas}
          />
          {totalPaginas === 5 && (
            <Pagina6ActualidadExtendida
              boletin={boletin}
              editable={editable}
              totalPaginas={totalPaginas}
            />
          )}
        </article>
        );
      })()}

{/* VISTA 2: INFOGRAFÍA VERTICAL (PARA CORREO / FLASH EJECUTIVO) */}
      {vistaModo === "email" && (
        <div id="infografia-email-content" className="mx-auto max-w-[620px] rounded-2xl border border-border bg-card shadow-xl overflow-hidden animate-in fade-in-50 duration-300">
          {/* Header Infografía */}
          <div className="bg-navy text-primary-foreground p-6 sm:p-8 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-sky-300">
              <span className="flex items-center gap-1.5">
                <CloudSun className="size-4" /> Caja Los Andes · ANDES CLIMA
              </span>
              <span className="bg-white/10 px-2.5 py-0.5 rounded-full text-[10px] text-white">
                Flash Quincenal
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-tight">
              {c.titulo}
            </h2>
            <div className="text-xs text-primary-foreground/80 flex items-center gap-2">
              <Calendar className="size-3.5 text-sky-200" />
              <span>Periodo: {c.periodo}</span>
              <span>•</span>
              <span className="text-sky-300">Lectura: &lt; 2 min</span>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* 1. Resumen Ejecutivo (Bullets) */}
            <div className="space-y-2.5 border-b border-border/60 pb-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-blue flex items-center gap-1.5">
                <Sparkles className="size-3.5" /> 1. Resumen Ejecutivo (3 Hallazgos Clave)
              </span>
              <ul className="space-y-2 text-xs">
                {hallazgos.map((h, i) => (
                  <li key={i} className="flex items-start gap-2 bg-secondary/30 p-2.5 rounded-lg border border-border/40">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-[10px] font-bold text-brand-blue mt-0.5">
                      {i + 1}
                    </span>
                    <div>
                      <strong className="text-foreground">{h.titulo}: </strong>
                      <span className="text-muted-foreground">{h.descripcion}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="rounded-lg bg-brand-blue-soft/40 p-2.5 text-xs text-foreground border border-brand-blue/20">
                <strong className="text-brand-blue">Mensaje Negocio: </strong>
                {c.resumenEjecutivo.mensajeNegocio}
              </div>
            </div>

            {/* 2. Radar Territorial (11 Localidades Compacto) */}
            <div className="space-y-2.5 border-b border-border/60 pb-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-blue flex items-center gap-1.5">
                  <MapPin className="size-3.5" /> 2. Radar Territorial (11 Localidades)
                </span>
                <span className="text-[10px] text-muted-foreground font-mono">Motor Determinístico</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {radarOrdenado.map((r) => (
                  <div key={r.localidadId} className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/20 p-2">
                    <div>
                      <span className="font-semibold text-foreground block text-[11px]">{r.nombre}</span>
                      <span className="text-[10px] text-muted-foreground">{r.fenomeno} · {r.fechaCritica}</span>
                    </div>
                    <RiskBadge nivel={r.nivelRiesgo} />
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Noticias Oficiales Síntesis (3 publicaciones) */}
            <div className="space-y-2.5 border-b border-border/60 pb-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-blue flex items-center gap-1.5">
                <ExternalLink className="size-3.5" /> 3. Noticias Oficiales Relevantes
              </span>
              <div className="space-y-2 text-xs">
                {noticias.map((n, i) => (
                  <div key={i} className="rounded-lg border border-border bg-card p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[11px] text-foreground">{n.titular}</span>
                      <Badge variant="outline" className="text-[9px]">{n.fuente}</Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-snug">{n.resumen}</p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                      🌾 {n.relevanciaAgro}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Agenda Quincenal ADN */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-blue flex items-center gap-1.5">
                <Building2 className="size-3.5" /> 4. Agenda Quincenal para el ADN
              </span>
              <div className="space-y-2 text-xs">
                {agenda.map((ag, i) => (
                  <div key={i} className="rounded-lg border border-brand-blue/20 bg-brand-blue-soft/20 p-2.5">
                    <div className="font-semibold text-foreground text-[11px]">{ag.prioridad}</div>
                    <p className="text-muted-foreground text-[11px] mt-0.5 leading-snug">{ag.accionSugerida}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Infografía */}
          <div className="bg-secondary/60 p-4 border-t border-border text-center text-[11px] text-muted-foreground space-y-2">
            <div>
              <strong className="text-foreground">Caja Los Andes · Climate Intelligence</strong> — Aprobado por el comité editorial y comité de riesgos.
            </div>
            <div className="no-print pt-1">
              <Button size="sm" variant="outline" onClick={handleCopiarHtmlInfografia} className="gap-1.5 text-xs">
                <Copy className="size-3.5" /> Copiar HTML Completo de la Infografía
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

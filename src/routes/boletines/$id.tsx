import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  useBoletines,
  type ContenidoBoletin,
  type HistorialAuditoriaBoletin,
  type HistorialVersionBoletin,
} from "@/lib/boletines-store";
import { USUARIO } from "@/lib/climate-data";
import {
  evaluarEstadoPaginasBoletin,
  getAccionesEditoriales,
  getEtiquetaEstadoEditorial,
  normalizarEstadoBoletin,
  type EstadoPaginaEditorial,
  type ResumenPaginaEditorial,
  type RolEditorial,
} from "@/lib/boletin-editor-status";
import { BoletinDocumento } from "@/components/BoletinDocumento";
import { Pagina1Portada } from "@/components/boletin/Pagina1Portada";
import { Pagina2Ejecutivo } from "@/components/boletin/Pagina2Ejecutivo";
import { Pagina3Clima } from "@/components/boletin/Pagina3Clima";
import { Pagina5Actualidad } from "@/components/boletin/Pagina5Actualidad";
import { Pagina6ActualidadExtendida } from "@/components/boletin/Pagina6ActualidadExtendida";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Edit3,
  FileDown,
  FileText,
  History,
  Layers,
  MessageSquareWarning,
  RotateCcw,
  Save,
  Send,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/boletines/$id")({
  component: BoletinDetalleEditorial,
});

function getEstadoPaginaPill(estado: EstadoPaginaEditorial): string {
  if (estado === "Completa") {
    return "border-[#B6E0C5] bg-[#EAF7EF] text-[#1D6B3C]";
  }
  if (estado === "Requiere revisión") {
    return "border-[#F0D78C] bg-[#FDF6DF] text-[#7D5A00]";
  }
  return "border-[#E5E5E3] bg-[#F7F6F3] text-[#5C5C58]";
}

function getEstadoPaginaIcono(estado: EstadoPaginaEditorial) {
  if (estado === "Completa") return <CheckCircle2 className="h-3.5 w-3.5 text-[#1D6B3C]" />;
  if (estado === "Requiere revisión") return <Clock className="h-3.5 w-3.5 text-[#7D5A00]" />;
  return <AlertCircle className="h-3.5 w-3.5 text-[#787774]" />;
}

function BoletinDetalleEditorial() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const {
    getBoletin,
    actualizarContenido,
    enviarARevision,
    observarBoletin,
    aprobar,
    enviar,
    regenerar,
    obtenerHistorial,
  } = useBoletines();

  const boletin = getBoletin(id);

  // Leer parámetros opcionales de vista (?vista=completa&print=1)
  const searchParams = useMemo(() => {
    if (typeof window === "undefined") return new URLSearchParams();
    return new URLSearchParams(window.location.search);
  }, []);

  const [paginaActiva, setPaginaActiva] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [modoVista, setModoVista] = useState<"pagina" | "completo">(
    searchParams.get("vista") === "completa" ? "completo" : "pagina",
  );
  const [zoom, setZoom] = useState<number>(85);
  const [panelDerecho, setPanelDerecho] = useState<"flujo" | "editar">("editar");
  const [rolUsuario, setRolUsuario] = useState<RolEditorial>("Administrador");
  const [historialOpen, setHistorialOpen] = useState(false);
  const [historialData, setHistorialData] = useState<{
    versiones: HistorialVersionBoletin[];
    auditoria: HistorialAuditoriaBoletin[];
  }>({ versiones: [], auditoria: [] });
  const [cargandoHistorial, setCargandoHistorial] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [comentarioEdicion, setComentarioEdicion] = useState("");
  const [observacionesOpen, setObservacionesOpen] = useState(false);
  const [textoObservaciones, setTextoObservaciones] = useState("");
  const [confirmarPublicarOpen, setConfirmarPublicarOpen] = useState(false);
  const [contenidoDraft, setContenidoDraft] = useState<ContenidoBoletin | null>(null);
  const [hayCambiosSinGuardar, setHayCambiosSinGuardar] = useState(false);

  useEffect(() => {
    if (boletin?.contenido) {
      setContenidoDraft(boletin.contenido);
      setHayCambiosSinGuardar(false);
    }
    if (boletin && normalizarEstadoBoletin(boletin.estado) !== "BORRADOR" && normalizarEstadoBoletin(boletin.estado) !== "EN_REVISION" && normalizarEstadoBoletin(boletin.estado) !== "OBSERVADO") {
      setPanelDerecho("flujo");
    }
  }, [boletin?.id, boletin?.version, boletin?.estado]);

  useEffect(() => {
    if (historialOpen && id) {
      setCargandoHistorial(true);
      obtenerHistorial(id)
        .then((res) => setHistorialData(res))
        .finally(() => setCargandoHistorial(false));
    }
  }, [historialOpen, id, obtenerHistorial]);

  useEffect(() => {
    if (searchParams.get("print") === "1" && boletin) {
      const timer = setTimeout(() => window.print(), 350);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [searchParams, boletin]);

  if (!boletin) {
    return (
      <div className="flex flex-col items-center justify-center h-[55vh] space-y-4">
        <h2 className="text-lg font-semibold text-[#111111]">Boletín no encontrado</h2>
        <Button
          variant="outline"
          onClick={() => navigate({ to: "/boletines" })}
          className="border-[#EAEAEA]"
        >
          Volver al Centro Editorial
        </Button>
      </div>
    );
  }

  const estadoCanon = normalizarEstadoBoletin(boletin.estado);
  const acciones = getAccionesEditoriales(boletin, rolUsuario);
  const boletinEnVista = useMemo(
    () => (contenidoDraft ? { ...boletin, contenido: contenidoDraft } : boletin),
    [boletin, contenidoDraft],
  );
  const paginas = evaluarEstadoPaginasBoletin(boletinEnVista);
  const totalPaginas = paginas.length;
  const paginaActualInfo: ResumenPaginaEditorial =
    paginas.find((p) => p.numero === paginaActiva) ?? paginas[0]!;

  const updateDraft = (updater: (prev: ContenidoBoletin) => ContenidoBoletin) => {
    setContenidoDraft((prev) => {
      const base = prev ?? boletin.contenido;
      const next = updater(base);
      return next;
    });
    setHayCambiosSinGuardar(true);
  };

  const handleCampoChange = (campo: string, valor: unknown) => {
    updateDraft((prev) => {
      const next = { ...prev } as Record<string, unknown>;
      if (campo.includes(".")) {
        const [parent, child] = campo.split(".");
        if (parent && child) {
          next[parent] = {
            ...((next[parent] as Record<string, unknown>) ?? {}),
            [child]: valor,
          };
        }
      } else {
        next[campo] = valor;
      }
      return next as ContenidoBoletin;
    });
  };

  const paginasConPendientes = paginas.filter((p) => p.estado !== "Completa");

  const handleGuardar = async () => {
    const contenidoAGuardar = contenidoDraft ?? boletin.contenido;
    setIsSaving(true);
    try {
      const actualizado = await actualizarContenido(
        id,
        contenidoAGuardar,
        comentarioEdicion.trim() || undefined,
      );
      setHayCambiosSinGuardar(false);
      setComentarioEdicion("");
      if (estadoCanon === "APROBADO") {
        toast.warning(
          `Cambios guardados (${actualizado?.version ?? ""}). La aprobación previa fue invalidada y requiere nueva revisión.`,
        );
      } else {
        toast.success(`Borrador guardado (${actualizado?.version ?? boletin.version})`);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "No se pudieron guardar los cambios.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEnviarRevision = async () => {
    setIsTransitioning(true);
    try {
      if (hayCambiosSinGuardar && contenidoDraft) {
        await actualizarContenido(id, contenidoDraft, "Guardado previo a iniciar revisión");
        setHayCambiosSinGuardar(false);
      }
      await enviarARevision(id);
      toast.info("Boletín enviado a revisión humana (EN_REVISION)");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "No se pudo iniciar la revisión.");
    } finally {
      setIsTransitioning(false);
    }
  };

  const handleConfirmarObservaciones = async () => {
    if (!textoObservaciones.trim()) {
      toast.error("Ingrese las observaciones de revisión antes de devolver el boletín.");
      return;
    }
    setIsTransitioning(true);
    try {
      await observarBoletin(id, textoObservaciones.trim());
      setObservacionesOpen(false);
      setTextoObservaciones("");
      toast.warning("Boletín devuelto con observaciones (OBSERVADO)");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "No se pudo devolver el boletín.");
    } finally {
      setIsTransitioning(false);
    }
  };

  const handleAprobar = async () => {
    setIsTransitioning(true);
    try {
      if (hayCambiosSinGuardar && contenidoDraft) {
        await actualizarContenido(id, contenidoDraft, "Guardado automático previo a aprobación");
        setHayCambiosSinGuardar(false);
      }
      await aprobar(id);
      setPanelDerecho("flujo");
      toast.success("Boletín aprobado y movido a Aprobados (pendiente de publicación explícita)");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "No se pudo aprobar el boletín.");
    } finally {
      setIsTransitioning(false);
    }
  };

  const handlePublicar = async () => {
    setIsTransitioning(true);
    try {
      await enviar(id, 63);
      setConfirmarPublicarOpen(false);
      toast.success("Boletín publicado oficialmente en el archivo institucional");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "No se pudo publicar el boletín.");
    } finally {
      setIsTransitioning(false);
    }
  };

  const handleRegenerar = async () => {
    setIsRegenerating(true);
    try {
      const actualizado = await regenerar(id);
      toast.success(`Contenido regenerado (${actualizado.version}) preservando datos determinísticos`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "No se pudo regenerar el boletín.";
      toast.error(msg);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleDescargarPDF = () => {
    setModoVista("completo");
    toast.info("Preparando vista completa para imprimir o guardar PDF...");
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const copiarTextoPortapapeles = async (texto: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(texto);
        toast.success("HTML del boletín completo copiado al portapapeles");
        return;
      }
    } catch {
      // Continuar con fallback de textarea
    }
    const ta = document.createElement("textarea");
    ta.value = texto;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    if (ok) {
      toast.success("HTML del boletín completo copiado al portapapeles");
    } else {
      toast.error("No se pudo copiar al portapapeles");
    }
  };

  const handleCopiarHTML = () => {
    const copiarDesdeDom = () => {
      const el = document.getElementById("boletin-documento");
      if (!el) {
        toast.error("No se encontró el documento completo para copiar.");
        return;
      }
      const htmlToCopy = `<!-- Boletín Climático - Caja Los Andes -->\n${el.outerHTML}`;
      void copiarTextoPortapapeles(htmlToCopy);
    };

    if (document.getElementById("boletin-documento")) {
      copiarDesdeDom();
      return;
    }

    setModoVista("completo");
    setTimeout(copiarDesdeDom, 150);
  };

  // Paso HITL compacto (1: Borrador, 2: Revisión/Observado, 3: Aprobado, 4: Publicado)
  const pasoHitl =
    estadoCanon === "BORRADOR"
      ? 1
      : estadoCanon === "EN_REVISION" || estadoCanon === "OBSERVADO"
      ? 2
      : estadoCanon === "APROBADO"
      ? 3
      : 4;

  return (
    <div className="space-y-4 pb-12 max-w-[1440px] mx-auto print:space-y-0 print:pb-0 print:p-0 print:m-0">
      {/* Barra superior editorial */}
      <header className="sticky top-16 z-20 rounded-xl border border-[#EAEAEA] bg-white/95 backdrop-blur px-4 py-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between no-print">
        <div className="flex items-start sm:items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate({ to: "/boletines" })}
            aria-label="Volver al Centro Editorial"
            className="h-9 w-9 text-[#5C5C58] hover:text-[#111111]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[#111111]">
                {boletin.numero}
              </h1>
              <Badge variant="outline" className="border-[#EAEAEA] bg-[#F7F6F3] text-[#37352F] text-xs">
                {boletin.version}
              </Badge>
              <Badge
                variant="outline"
                className={
                  estadoCanon === "APROBADO"
                    ? "border-[#B6E0C5] bg-[#EAF7EF] text-[#1D6B3C] text-xs"
                    : estadoCanon === "PUBLICADO"
                    ? "border-[#B9E2F5] bg-[#EAF6FC] text-[#003462] text-xs"
                    : estadoCanon === "OBSERVADO"
                    ? "border-red-200 bg-red-50 text-red-700 text-xs"
                    : estadoCanon === "EN_REVISION"
                    ? "border-[#F0D78C] bg-[#FDF6DF] text-[#7D5A00] text-xs"
                    : "border-[#E5E5E3] bg-[#F7F6F3] text-[#5C5C58] text-xs"
                }
              >
                {getEtiquetaEstadoEditorial(boletin.estado)}
              </Badge>
              {hayCambiosSinGuardar && (
                <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-800 text-xs">
                  Cambios sin guardar
                </Badge>
              )}
            </div>
            <p className="text-xs text-[#787774] mt-0.5">
              {boletin.periodo} · Responsable: {boletin.generadoPor}
            </p>
          </div>
        </div>

        {/* Indicador HITL compacto + Switcher de vista */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
          <div
            aria-label="Progreso editorial HITL"
            className="hidden sm:flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] px-2.5 py-1.5 text-[11px]"
          >
            {[
              { n: 1, label: "Borrador" },
              { n: 2, label: "Revisión" },
              { n: 3, label: "Aprobado" },
              { n: 4, label: "Publicado" },
            ].map((item, idx) => (
              <div key={item.n} className="flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium ${
                    pasoHitl === item.n
                      ? "bg-[#003462] text-white"
                      : pasoHitl > item.n
                      ? "text-[#1D6B3C]"
                      : "text-[#787774]"
                  }`}
                >
                  {item.label}
                </span>
                {idx < 3 && <span className="text-[#C7C6C0]">/</span>}
              </div>
            ))}
          </div>

          <div className="inline-flex rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-0.5">
            <button
              type="button"
              onClick={() => setModoVista("pagina")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                modoVista === "pagina"
                  ? "bg-white text-[#111111] border border-[#EAEAEA]"
                  : "text-[#787774] hover:text-[#111111]"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Por página
            </button>
            <button
              type="button"
              onClick={() => setModoVista("completo")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                modoVista === "completo"
                  ? "bg-white text-[#111111] border border-[#EAEAEA]"
                  : "text-[#787774] hover:text-[#111111]"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Boletín completo
            </button>
          </div>
        </div>
      </header>

      {/* Avisos de estado editorial: Observaciones o Invalidación de aprobación */}
      {estadoCanon === "OBSERVADO" && boletin.observaciones && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-start gap-2.5 no-print">
          <MessageSquareWarning className="h-4 w-4 shrink-0 mt-0.5 text-red-700" />
          <div>
            <span className="font-semibold">Boletín devuelto con observaciones:</span>{" "}
            {boletin.observaciones}
            {boletin.revisor ? ` (Revisor: ${boletin.revisor})` : ""}
          </div>
        </div>
      )}

      {estadoCanon === "APROBADO" && (
        <div className="rounded-xl border border-[#B6E0C5] bg-[#EAF7EF] px-4 py-2.5 text-xs text-[#1D6B3C] flex items-center gap-2 no-print">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Versión aprobada ({boletin.versionAprobada || boletin.version}). Si guarda modificaciones al contenido, la aprobación se invalidará automáticamente y requerirá nueva revisión.
          </span>
        </div>
      )}

      {/* Workspace Editorial de 3 Paneles */}
      <div className="grid grid-cols-1 lg:grid-cols-[250px_minmax(0,1fr)_320px] gap-4 items-start print:block">
        {/* PANEL IZQUIERDO: Navegación de las 5 páginas */}
        <aside
          aria-label="Navegación de páginas del boletín"
          className="rounded-xl border border-[#EAEAEA] bg-white p-3 space-y-2 no-print lg:sticky lg:top-36"
        >
          <div className="flex items-center justify-between px-1 pb-2 border-b border-[#F1F1EF]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#787774]">
              Estructura ({paginas.length} páginas)
            </span>
            <span className="text-[11px] text-[#787774] tabular-nums">
              {paginas.filter((p) => p.estado === "Completa").length}/{paginas.length} listas
            </span>
          </div>

          <nav className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
            {paginas.map((pagina) => {
              const seleccionada = modoVista === "pagina" && paginaActiva === pagina.numero;
              return (
                <button
                  key={pagina.numero}
                  type="button"
                  onClick={() => {
                    setPaginaActiva(pagina.numero);
                    setModoVista("pagina");
                  }}
                  className={`w-full text-left rounded-lg border p-2.5 transition-colors ${
                    seleccionada
                      ? "border-[#003462] bg-[#F4F8FB]"
                      : "border-transparent hover:border-[#EAEAEA] hover:bg-[#FAFAFA]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#111111]">
                      {pagina.numero}. {pagina.titulo}
                    </span>
                    {getEstadoPaginaIcono(pagina.estado)}
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-1.5">
                    <span className="text-[11px] text-[#787774] truncate">{pagina.detalle}</span>
                  </div>
                  <div className="mt-1.5">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${getEstadoPaginaPill(
                        pagina.estado,
                      )}`}
                    >
                      {pagina.estado}
                    </span>
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* PANEL CENTRAL: Vista previa viva */}
        <main className="rounded-xl border border-[#EAEAEA] bg-[#F7F6F3] overflow-hidden print:border-0 print:bg-white">
          {/* Controles del visor */}
          <div className="bg-white border-b border-[#EAEAEA] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 no-print">
            <div className="flex items-center gap-2">
              {modoVista === "pagina" ? (
                <>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 border-[#EAEAEA]"
                    disabled={paginaActiva === 1}
                    onClick={() =>
                      setPaginaActiva((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4 | 5) : prev))
                    }
                    aria-label="Página anterior"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-xs font-medium text-[#111111]">
                    Página {paginaActiva} de {totalPaginas} · {paginaActualInfo.titulo}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 border-[#EAEAEA]"
                    disabled={paginaActiva >= totalPaginas}
                    onClick={() =>
                      setPaginaActiva((prev) =>
                        prev < totalPaginas ? ((prev + 1) as 1 | 2 | 3 | 4 | 5 | 6) : prev,
                      )
                    }
                    aria-label="Página siguiente"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <span className="text-xs font-medium text-[#111111]">
                  Documento completo ({totalPaginas} páginas A4)
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border-[#EAEAEA]"
                onClick={() => setZoom((z) => Math.max(60, z - 10))}
                aria-label="Alejar vista previa"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <span className="text-xs font-medium text-[#5C5C58] w-11 text-center tabular-nums">
                {zoom}%
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border-[#EAEAEA]"
                onClick={() => setZoom((z) => Math.min(115, z + 10))}
                aria-label="Acercar vista previa"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Aviso explícito si hay secciones con información pendiente o revisión */}
          {paginasConPendientes.length > 0 && (
            <div className="mx-4 mt-4 rounded-lg border border-[#F0D78C] bg-[#FDF6DF] px-3 py-2 text-xs text-[#7D5A00] flex items-center justify-between gap-2 no-print">
              <span>
                {paginasConPendientes.length} sección(es) presentan información pendiente o revisión requerida. Los campos sin datos reales se muestran explícitamente como &quot;Sin datos&quot; o &quot;Pendiente de validación&quot;.
              </span>
            </div>
          )}

          {/* Lienzo del documento */}
          <div className="p-4 sm:p-6 overflow-x-auto print:p-0 print:overflow-visible">
            <div
              className="boletin-print-canvas mx-auto origin-top transition-transform duration-150 print:!transform-none print:!m-0"
              style={{
                width: "210mm",
                transform: `scale(${zoom / 100})`,
                marginBottom: zoom < 100 ? `-${(1 - zoom / 100) * 280}px` : undefined,
              }}
            >
              {modoVista === "completo" ? (
                <BoletinDocumento
                  boletin={boletinEnVista}
                  editable={acciones.puedeEditar}
                  onChange={(nuevo) => {
                    setContenidoDraft(nuevo);
                    setHayCambiosSinGuardar(true);
                  }}
                />
              ) : (
                <div className="bg-white border border-[#EAEAEA] rounded-sm overflow-hidden">
                  <>
                    {paginaActiva === 1 && (
                      <Pagina1Portada
                        boletin={boletinEnVista}
                        editable={acciones.puedeEditar}
                        onChange={handleCampoChange}
                        totalPaginas={totalPaginas}
                      />
                    )}
                    {paginaActiva === 2 && (
                      <Pagina2Ejecutivo
                        boletin={boletinEnVista}
                        editable={acciones.puedeEditar}
                        onChange={handleCampoChange}
                        totalPaginas={totalPaginas}
                      />
                    )}
                    {paginaActiva === 3 && (
                      <Pagina3Clima boletin={boletinEnVista} totalPaginas={totalPaginas} />
                    )}
                    {paginaActiva === 4 && (
                      <Pagina5Actualidad
                        boletin={boletinEnVista}
                        editable={acciones.puedeEditar}
                        totalPaginas={totalPaginas}
                      />
                    )}
                    {paginaActiva === 5 && totalPaginas >= 5 && (
                      <Pagina6ActualidadExtendida
                        boletin={boletinEnVista}
                        editable={acciones.puedeEditar}
                        totalPaginas={totalPaginas}
                      />
                    )}
                  </>
                </div>
              )}
            </div>
          </div>
        </main>

        {/* PANEL DERECHO: Flujo editorial y Editor Humano por bloques */}
        <aside
          aria-label="Acciones editoriales"
          className="rounded-xl border border-[#EAEAEA] bg-white p-4 space-y-4 no-print lg:sticky lg:top-36 max-h-[calc(100vh-10rem)] overflow-y-auto"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#F1F1EF] pb-2.5">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#787774]">
                Supervisión editorial
              </h2>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#787774]">
                <span>Rol:</span>
                <select
                  aria-label="Rol editorial activo"
                  value={rolUsuario}
                  onChange={(e) => setRolUsuario(e.target.value as RolEditorial)}
                  className="rounded border border-[#EAEAEA] bg-[#FAFAFA] px-1.5 py-0.5 text-[11px] font-medium text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#003462]"
                >
                  <option value="Administrador">Administrador</option>
                  <option value="Productos/Riesgos">Productos/Riesgos</option>
                  <option value="Analista">Analista</option>
                  <option value="ADN">ADN (solo lectura)</option>
                </select>
              </div>
            </div>
            <div className="inline-flex rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-0.5">
              <button
                type="button"
                onClick={() => setPanelDerecho("flujo")}
                className={`rounded px-2 py-1 text-[11px] font-medium ${
                  panelDerecho === "flujo" ? "bg-white text-[#111111] shadow-2xs" : "text-[#787774]"
                }`}
              >
                Flujo
              </button>
              <button
                type="button"
                disabled={!acciones.puedeEditar}
                onClick={() => setPanelDerecho("editar")}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium ${
                  panelDerecho === "editar" ? "bg-white text-[#111111] shadow-2xs" : "text-[#787774]"
                } disabled:opacity-40`}
              >
                <Edit3 className="h-3 w-3" />
                Editar
              </button>
            </div>
          </div>

          {panelDerecho === "editar" && acciones.puedeEditar ? (
            <div className="space-y-3 text-xs">
              <div className="rounded-lg bg-[#F4F8FB] border border-[#DCE8F2] px-2.5 py-2 text-[11px] text-[#003462]">
                Editando <strong>Página {paginaActiva}: {paginaActualInfo.titulo}</strong>. Los cambios se previsualizan en vivo sin alterar el diseño A4 ni los datos climáticos originales.
              </div>

              {/* Editor Página 1: Portada */}
              {paginaActiva === 1 && (
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-[#5C5C58] mb-1">Titular de portada</label>
                    <Input
                      value={contenidoDraft?.v2?.pagina1Portada?.titular ?? contenidoDraft?.titulo ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          titulo: val,
                          ...(prev.v2 ? { v2: { ...prev.v2, pagina1Portada: { ...prev.v2.pagina1Portada, titular: val } } } : {}),
                        }));
                      }}
                      className="text-xs border-[#EAEAEA]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#5C5C58] mb-1">Bajada / Subtítulo</label>
                    <Textarea
                      rows={2}
                      value={contenidoDraft?.v2?.pagina1Portada?.bajada ?? contenidoDraft?.bajada ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          bajada: val,
                          ...(prev.v2 ? { v2: { ...prev.v2, pagina1Portada: { ...prev.v2.pagina1Portada, bajada: val } } } : {}),
                        }));
                      }}
                      className="text-xs border-[#EAEAEA]"
                    />
                  </div>
                  {(contenidoDraft?.v2?.pagina1Portada?.hallazgosQuincena ?? []).slice(0, 3).map((h, idx) => (
                    <div key={idx} className="rounded-lg border border-[#EAEAEA] p-2 space-y-1.5 bg-[#FAFAFA]">
                      <div className="text-[10px] font-semibold text-[#003462]">Hallazgo {idx + 1}</div>
                      <Input
                        value={h.titulo}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            if (!prev.v2) return prev;
                            const nextH = [...prev.v2.pagina1Portada.hallazgosQuincena];
                            nextH[idx] = { ...nextH[idx]!, titulo: val };
                            return { ...prev, v2: { ...prev.v2, pagina1Portada: { ...prev.v2.pagina1Portada, hallazgosQuincena: nextH } } };
                          });
                        }}
                        className="text-xs h-8 border-[#EAEAEA] bg-white"
                      />
                      <Textarea
                        rows={2}
                        value={h.resumenCorto}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            if (!prev.v2?.pagina1Portada.hallazgosQuincena) return prev;
                            const nextH = [...prev.v2.pagina1Portada.hallazgosQuincena];
                            nextH[idx] = { ...nextH[idx]!, resumenCorto: val };
                            return { ...prev, v2: { ...prev.v2, pagina1Portada: { ...prev.v2.pagina1Portada, hallazgosQuincena: nextH } } };
                          });
                        }}
                        className="text-xs border-[#EAEAEA] bg-white"
                      />
                    </div>
                  ))}
                  {contenidoDraft?.v2?.pagina1Portada?.noticiaDestacada && (
                    <div className="rounded-lg border border-[#EAEAEA] p-2 space-y-1.5 bg-[#FAFAFA]">
                      <div className="text-[10px] font-semibold text-[#003462]">Noticia destacada en portada</div>
                      <Input
                        value={contenidoDraft.v2.pagina1Portada.noticiaDestacada.titular}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            if (!prev.v2?.pagina1Portada.noticiaDestacada) return prev;
                            return {
                              ...prev,
                              v2: {
                                ...prev.v2,
                                pagina1Portada: {
                                  ...prev.v2.pagina1Portada,
                                  noticiaDestacada: { ...prev.v2.pagina1Portada.noticiaDestacada, titular: val },
                                },
                              },
                            };
                          });
                        }}
                        className="text-xs h-8 border-[#EAEAEA] bg-white"
                      />
                      <Textarea
                        rows={2}
                        value={contenidoDraft.v2.pagina1Portada.noticiaDestacada.resumen}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            if (!prev.v2?.pagina1Portada.noticiaDestacada) return prev;
                            return {
                              ...prev,
                              v2: {
                                ...prev.v2,
                                pagina1Portada: {
                                  ...prev.v2.pagina1Portada,
                                  noticiaDestacada: { ...prev.v2.pagina1Portada.noticiaDestacada, resumen: val },
                                },
                              },
                            };
                          });
                        }}
                        className="text-xs border-[#EAEAEA] bg-white"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Editor Página 2: Resumen Ejecutivo */}
              {paginaActiva === 2 && (
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-[#5C5C58] mb-1">
                      Titular del mensaje clave
                    </label>
                    <Input
                      value={contenidoDraft?.v2?.pagina2Ejecutivo?.tituloMensajeClave ?? ""}
                      placeholder="Ej. Sur Altoandino: menos lluvias de lo normal..."
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          ...(prev.v2
                            ? {
                                v2: {
                                  ...prev.v2,
                                  pagina2Ejecutivo: {
                                    ...prev.v2.pagina2Ejecutivo,
                                    tituloMensajeClave: val,
                                  },
                                },
                              }
                            : {}),
                        }));
                      }}
                      className="text-xs border-[#EAEAEA]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#5C5C58] mb-1">
                      Síntesis del panorama
                    </label>
                    <Textarea
                      rows={3}
                      value={
                        contenidoDraft?.v2?.pagina2Ejecutivo?.sintesisPanorama ??
                        contenidoDraft?.resumenEjecutivo?.panorama ??
                        ""
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          resumenEjecutivo: { ...prev.resumenEjecutivo, panorama: val },
                          ...(prev.v2
                            ? {
                                v2: {
                                  ...prev.v2,
                                  pagina2Ejecutivo: {
                                    ...prev.v2.pagina2Ejecutivo,
                                    sintesisPanorama: val,
                                  },
                                },
                              }
                            : {}),
                        }));
                      }}
                      className="text-xs border-[#EAEAEA]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#5C5C58] mb-1">
                      Impacto agropecuario
                    </label>
                    <Textarea
                      rows={2}
                      value={contenidoDraft?.v2?.pagina2Ejecutivo?.tresClaves?.impactoAgropecuario ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => {
                          if (!prev.v2) return prev;
                          const prevClaves = prev.v2.pagina2Ejecutivo.tresClaves ?? {
                            clima: "",
                            impactoAgropecuario: "",
                            oportunidadPrevencion: "",
                          };
                          return {
                            ...prev,
                            v2: {
                              ...prev.v2,
                              pagina2Ejecutivo: {
                                ...prev.v2.pagina2Ejecutivo,
                                tresClaves: { ...prevClaves, impactoAgropecuario: val },
                              },
                            },
                          };
                        });
                      }}
                      className="text-xs border-[#EAEAEA]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#5C5C58] mb-1">
                      Oportunidad
                    </label>
                    <Textarea
                      rows={2}
                      value={contenidoDraft?.v2?.pagina2Ejecutivo?.tresClaves?.oportunidadPrevencion ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => {
                          if (!prev.v2) return prev;
                          const prevClaves = prev.v2.pagina2Ejecutivo.tresClaves ?? {
                            clima: "",
                            impactoAgropecuario: "",
                            oportunidadPrevencion: "",
                          };
                          return {
                            ...prev,
                            v2: {
                              ...prev.v2,
                              pagina2Ejecutivo: {
                                ...prev.v2.pagina2Ejecutivo,
                                tresClaves: { ...prevClaves, oportunidadPrevencion: val },
                              },
                            },
                          };
                        });
                      }}
                      className="text-xs border-[#EAEAEA]"
                    />
                  </div>
                  {(contenidoDraft?.v2?.pagina2Ejecutivo?.perspectivasMacrozona ?? []).map((m, idx) => (
                    <div key={m.macrozonaId} className="rounded-lg border border-[#EAEAEA] p-2 space-y-1.5 bg-[#FAFAFA]">
                      <div className="text-[10px] font-semibold text-[#003462]">
                        Perspectiva · {m.nombre}
                      </div>
                      <Textarea
                        rows={2}
                        value={m.perspectivaPeriodo}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            if (!prev.v2?.pagina2Ejecutivo.perspectivasMacrozona) return prev;
                            const nextM = [...prev.v2.pagina2Ejecutivo.perspectivasMacrozona];
                            nextM[idx] = { ...nextM[idx]!, perspectivaPeriodo: val };
                            return {
                              ...prev,
                              v2: {
                                ...prev.v2,
                                pagina2Ejecutivo: {
                                  ...prev.v2.pagina2Ejecutivo,
                                  perspectivasMacrozona: nextM,
                                },
                              },
                            };
                          });
                        }}
                        className="text-xs border-[#EAEAEA] bg-white"
                      />
                    </div>
                  ))}
                  {!(contenidoDraft?.v2?.pagina2Ejecutivo?.perspectivasMacrozona?.length) &&
                    (contenidoDraft?.v2?.pagina2Ejecutivo?.resumenMacroRegiones ?? []).map((m, idx) => (
                      <div key={m.macroRegion} className="rounded-lg border border-[#EAEAEA] p-2 space-y-1.5 bg-[#FAFAFA]">
                        <div className="text-[10px] font-semibold text-[#003462]">{m.macroRegion}</div>
                        <Textarea
                          rows={2}
                          value={m.sintesis}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateDraft((prev) => {
                              if (!prev.v2) return prev;
                              const nextM = [...prev.v2.pagina2Ejecutivo.resumenMacroRegiones];
                              nextM[idx] = { ...nextM[idx]!, sintesis: val };
                              return {
                                ...prev,
                                v2: {
                                  ...prev.v2,
                                  pagina2Ejecutivo: {
                                    ...prev.v2.pagina2Ejecutivo,
                                    resumenMacroRegiones: nextM,
                                  },
                                },
                              };
                            });
                          }}
                          className="text-xs border-[#EAEAEA] bg-white"
                        />
                      </div>
                    ))}
                  {(contenidoDraft?.v2?.pagina2Ejecutivo?.accionesAdn ?? []).slice(0, 3).map((acc, idx) => (
                    <div key={`${acc.categoria}-${idx}`} className="rounded-lg border border-[#EAEAEA] p-2 space-y-1.5 bg-[#FAFAFA]">
                      <div className="text-[10px] font-semibold text-[#003462]">
                        Recomendación ADN #{idx + 1}
                      </div>
                      <Input
                        value={acc.titulo}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            if (!prev.v2?.pagina2Ejecutivo.accionesAdn) return prev;
                            const nextA = [...prev.v2.pagina2Ejecutivo.accionesAdn];
                            nextA[idx] = { ...nextA[idx]!, titulo: val };
                            return {
                              ...prev,
                              v2: {
                                ...prev.v2,
                                pagina2Ejecutivo: { ...prev.v2.pagina2Ejecutivo, accionesAdn: nextA },
                              },
                            };
                          });
                        }}
                        className="text-xs h-8 border-[#EAEAEA] bg-white"
                      />
                      <Textarea
                        rows={2}
                        value={acc.detalle}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            if (!prev.v2?.pagina2Ejecutivo.accionesAdn) return prev;
                            const nextA = [...prev.v2.pagina2Ejecutivo.accionesAdn];
                            nextA[idx] = { ...nextA[idx]!, detalle: val };
                            return {
                              ...prev,
                              v2: {
                                ...prev.v2,
                                pagina2Ejecutivo: { ...prev.v2.pagina2Ejecutivo, accionesAdn: nextA },
                              },
                            };
                          });
                        }}
                        className="text-xs border-[#EAEAEA] bg-white"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="block text-[11px] font-medium text-[#5C5C58] mb-1">
                      En síntesis (cierre ejecutivo)
                    </label>
                    <Textarea
                      rows={3}
                      value={
                        contenidoDraft?.v2?.pagina2Ejecutivo?.enSintesis ??
                        contenidoDraft?.resumenEjecutivo?.mensajeNegocio ??
                        ""
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          resumenEjecutivo: { ...prev.resumenEjecutivo, mensajeNegocio: val },
                          ...(prev.v2
                            ? {
                                v2: {
                                  ...prev.v2,
                                  pagina2Ejecutivo: {
                                    ...prev.v2.pagina2Ejecutivo,
                                    enSintesis: val,
                                  },
                                },
                              }
                            : {}),
                        }));
                      }}
                      className="text-xs border-[#EAEAEA]"
                    />
                  </div>
                </div>
              )}

              {/* Editor Página 3: Evolución Climática (solo textos editoriales; datos/estaciones protegidos) */}
              {paginaActiva === 3 && (
                <div className="space-y-2.5">
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-[11px] text-amber-800">
                    Las estaciones, mapas y métricas del motor climático están protegidos contra alteración silenciosa. Solo se editan textos de interpretación editorial.
                  </div>
                  {contenidoDraft?.v2?.pagina3Clima?.bloqueEnfen && (
                    <div>
                      <label className="block text-[11px] font-medium text-[#5C5C58] mb-1">Lectura editorial ENFEN</label>
                      <Textarea
                        rows={4}
                        value={contenidoDraft.v2.pagina3Clima.bloqueEnfen.resumen}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            if (!prev.v2?.pagina3Clima.bloqueEnfen) return prev;
                            return {
                              ...prev,
                              v2: {
                                ...prev.v2,
                                pagina3Clima: {
                                  ...prev.v2.pagina3Clima,
                                  bloqueEnfen: { ...prev.v2.pagina3Clima.bloqueEnfen, resumen: val },
                                },
                              },
                            };
                          });
                        }}
                        className="text-xs border-[#EAEAEA]"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Editor Páginas 4 y 5: Noticias y Recomendaciones/Agenda */}
              {(paginaActiva === 4 || paginaActiva === 5) && (
                <div className="space-y-2.5">
                  {(contenidoDraft?.v2?.pagina5Actualidad?.noticias ?? [])
                    .slice(paginaActiva === 4 ? 0 : 4, paginaActiva === 4 ? 4 : 8)
                    .map((n, localIdx) => {
                      const realIdx = paginaActiva === 4 ? localIdx : localIdx + 4;
                      return (
                        <div key={n.id} className="rounded-lg border border-[#EAEAEA] p-2 space-y-1.5 bg-[#FAFAFA]">
                          <div className="text-[10px] font-semibold text-[#003462]">Noticia #{realIdx + 1} · {n.fuente}</div>
                          <Input
                            value={n.titular}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateDraft((prev) => {
                                if (!prev.v2) return prev;
                                const nextN = [...prev.v2.pagina5Actualidad.noticias];
                                nextN[realIdx] = { ...nextN[realIdx]!, titular: val };
                                return { ...prev, v2: { ...prev.v2, pagina5Actualidad: { ...prev.v2.pagina5Actualidad, noticias: nextN } } };
                              });
                            }}
                            className="text-xs h-8 border-[#EAEAEA] bg-white"
                          />
                          <Textarea
                            rows={2}
                            value={n.resumen}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateDraft((prev) => {
                                if (!prev.v2) return prev;
                                const nextN = [...prev.v2.pagina5Actualidad.noticias];
                                nextN[realIdx] = { ...nextN[realIdx]!, resumen: val };
                                return { ...prev, v2: { ...prev.v2, pagina5Actualidad: { ...prev.v2.pagina5Actualidad, noticias: nextN } } };
                              });
                            }}
                            className="text-xs border-[#EAEAEA] bg-white"
                          />
                          <Input
                            value={n.relevanciaAgro}
                            placeholder="Relevancia en el campo"
                            onChange={(e) => {
                              const val = e.target.value;
                              updateDraft((prev) => {
                                if (!prev.v2) return prev;
                                const nextN = [...prev.v2.pagina5Actualidad.noticias];
                                nextN[realIdx] = { ...nextN[realIdx]!, relevanciaAgro: val };
                                return { ...prev, v2: { ...prev.v2, pagina5Actualidad: { ...prev.v2.pagina5Actualidad, noticias: nextN } } };
                              });
                            }}
                            className="text-xs h-8 border-[#EAEAEA] bg-white"
                          />
                        </div>
                      );
                    })}
                </div>
              )}

              <div className="pt-2 border-t border-[#EAEAEA] space-y-2 sticky bottom-0 bg-white pb-1">
                <Input
                  value={comentarioEdicion}
                  onChange={(e) => setComentarioEdicion(e.target.value)}
                  placeholder="Nota breve de modificación (opcional)..."
                  className="text-xs h-8 border-[#EAEAEA]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    onClick={handleGuardar}
                    disabled={isSaving || isTransitioning}
                    className="w-full gap-1.5 border-[#EAEAEA] text-[#111111] hover:bg-[#F7F6F3] text-xs"
                  >
                    <Save className="h-3.5 w-3.5 text-[#003462]" />
                    {isSaving ? "Guardando..." : "Guardar"}
                  </Button>
                  {acciones.puedeAprobar && (
                    <Button
                      onClick={handleAprobar}
                      disabled={isSaving || isTransitioning}
                      className="w-full gap-1.5 bg-[#1D6B3C] hover:bg-[#16542F] text-white text-xs"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {isTransitioning ? "Aprobando..." : "Aprobar"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {estadoCanon !== "APROBADO" && estadoCanon !== "PUBLICADO" && (
                  <>
                    {acciones.puedeGuardar && (
                      <Button
                        variant="outline"
                        onClick={handleGuardar}
                        disabled={isSaving}
                        className="w-full justify-start gap-2 border-[#EAEAEA] text-[#111111] hover:bg-[#F7F6F3]"
                      >
                        <Save className="h-4 w-4 text-[#003462]" />
                        {isSaving ? "Guardando..." : "Guardar borrador"}
                      </Button>
                    )}

                    {acciones.puedeEnviarRevision && (
                      <Button
                        variant="outline"
                        onClick={handleEnviarRevision}
                        disabled={isTransitioning}
                        className="w-full justify-start gap-2 border-[#003462]/30 text-[#003462] hover:bg-[#F4F8FB]"
                      >
                        <Check className="h-4 w-4" />
                        Iniciar revisión
                      </Button>
                    )}

                    {acciones.puedeAprobar && (
                      <Button
                        onClick={handleAprobar}
                        disabled={isTransitioning}
                        className="w-full justify-start gap-2 bg-[#1D6B3C] hover:bg-[#16542F] text-white"
                      >
                        <Check className="h-4 w-4" />
                        Aprobar boletín
                      </Button>
                    )}
                  </>
                )}

                {acciones.puedeDescargarPdf && (
                  <>
                    <Button
                      variant="outline"
                      onClick={handleDescargarPDF}
                      className="w-full justify-start gap-2 border-[#EAEAEA] text-[#111111] hover:bg-[#F7F6F3]"
                    >
                      <FileDown className="h-4 w-4 text-[#003462]" />
                      Descargar PDF
                    </Button>

                    <Button
                      variant="outline"
                      onClick={handleCopiarHTML}
                      className="w-full justify-start gap-2 border-[#EAEAEA] text-[#37352F] hover:bg-[#F7F6F3]"
                    >
                      <Copy className="h-4 w-4 text-[#003462]" />
                      Copiar HTML
                    </Button>
                  </>
                )}

                {acciones.puedePublicar && (
                  <Button
                    onClick={() => setConfirmarPublicarOpen(true)}
                    disabled={isTransitioning}
                    className="w-full justify-start gap-2 bg-[#003462] hover:bg-[#002649] text-white"
                  >
                    <Send className="h-4 w-4" />
                    Publicar boletín
                  </Button>
                )}
              </div>

              <div className="border-t border-[#F1F1EF] pt-3 space-y-2">
                <Button
                  variant="ghost"
                  onClick={() => setHistorialOpen(true)}
                  className="w-full justify-start gap-2 text-[#5C5C58] hover:text-[#111111]"
                >
                  <History className="h-4 w-4 text-[#003462]" />
                  Consultar historial
                </Button>
              </div>

              {/* Metadatos de trazabilidad */}
              <div className="border-t border-[#F1F1EF] pt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[#787774]">Fecha de corte</span>
                  <span className="font-medium text-[#111111] text-right">
                    {boletin.contenido?.v2?.metadatos?.fechaCorteDatos ||
                      boletin.contenido?.fechaCorteDatos?.fechaLegible ||
                      boletin.generado}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#787774]">Última modificación</span>
                  <span className="font-medium text-[#111111] text-right">
                    {boletin.ultimaModificacion || boletin.generado}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#787774]">Aprobador</span>
                  <span className="font-medium text-[#111111] text-right">
                    {boletin.aprobadoPor ? `${boletin.aprobadoPor} (${boletin.versionAprobada || boletin.version})` : "Pendiente"}
                  </span>
                </div>
                {(boletin.publicadoEn || boletin.enviadoEn) && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#787774]">Publicado</span>
                    <span className="font-medium text-[#111111] text-right">
                      {boletin.publicadoEn || boletin.enviadoEn}
                    </span>
                  </div>
                )}
              </div>
            </>
          )}
        </aside>
      </div>

      {/* Modal: Devolver con observaciones */}
      <Dialog open={observacionesOpen} onOpenChange={setObservacionesOpen}>
        <DialogContent className="sm:max-w-[460px] border-[#EAEAEA]">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#111111]">
              Devolver boletín con observaciones
            </DialogTitle>
            <DialogDescription className="text-xs text-[#5C5C58]">
              El boletín pasará a estado OBSERVADO para que el responsable corrija los puntos indicados.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={4}
            value={textoObservaciones}
            onChange={(e) => setTextoObservaciones(e.target.value)}
            placeholder="Describe qué textos, hallazgos o recomendaciones deben corregirse..."
            className="text-xs border-[#EAEAEA]"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setObservacionesOpen(false)} className="border-[#EAEAEA]">
              Cancelar
            </Button>
            <Button
              onClick={handleConfirmarObservaciones}
              disabled={isTransitioning}
              className="bg-red-700 hover:bg-red-800 text-white"
            >
              Confirmar devolución
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal: Confirmar publicación explícita */}
      <Dialog open={confirmarPublicarOpen} onOpenChange={setConfirmarPublicarOpen}>
        <DialogContent className="sm:max-w-[440px] border-[#EAEAEA]">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#111111]">
              Publicar boletín oficial
            </DialogTitle>
            <DialogDescription className="text-xs text-[#5C5C58]">
              Esta acción publicará la versión aprobada ({boletin.versionAprobada || boletin.version}) en el archivo oficial de Publicados. Una vez publicado, no podrá editarse.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmarPublicarOpen(false)} className="border-[#EAEAEA]">
              Cancelar
            </Button>
            <Button
              onClick={handlePublicar}
              disabled={isTransitioning}
              className="bg-[#003462] hover:bg-[#002649] text-white"
            >
              Publicar oficialmente
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Historial / Trazabilidad completa */}
      <Dialog open={historialOpen} onOpenChange={setHistorialOpen}>
        <DialogContent className="sm:max-w-[560px] max-h-[85vh] overflow-y-auto border-[#EAEAEA]">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#111111]">
              Historial y trazabilidad · {boletin.numero}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#5C5C58]">
              Registro de generación, versiones conservadas, modificaciones, observaciones, aprobación y publicación.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 text-xs">
            <div className="rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-[#787774]">Versión actual</span>
                <span className="font-semibold text-[#111111]">{boletin.version}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#787774]">Estado editorial</span>
                <span className="font-medium text-[#111111]">
                  {getEtiquetaEstadoEditorial(boletin.estado)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#787774]">Generación</span>
                <span className="text-[#111111]">
                  {boletin.generado} · {boletin.generadoPor}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#787774]">Aprobación</span>
                <span className="text-[#111111]">
                  {boletin.aprobadoPor
                    ? `${boletin.aprobadoPor} (${boletin.aprobadoEn ?? ""}) · ${boletin.versionAprobada || boletin.version}`
                    : "Pendiente de validación"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#787774]">Publicación</span>
                <span className="text-[#111111]">
                  {boletin.publicadoEn || boletin.enviadoEn
                    ? `${boletin.publicadoPor ?? ""} (${boletin.publicadoEn || boletin.enviadoEn}) · ${boletin.versionPublicada || boletin.version}`
                    : "No publicado aún"}
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#787774] mb-2">
                Versiones conservadas ({historialData.versiones.length})
              </h3>
              {cargandoHistorial ? (
                <p className="text-[#787774]">Cargando historial...</p>
              ) : historialData.versiones.length === 0 ? (
                <p className="text-[#787774] italic">Sin instantáneas registradas en base de datos aún.</p>
              ) : (
                <div className="space-y-1.5">
                  {historialData.versiones.map((v) => (
                    <div key={v.id} className="rounded border border-[#EAEAEA] p-2 bg-white flex items-start justify-between gap-2">
                      <div>
                        <span className="font-semibold text-[#003462]">{v.version}</span>{" "}
                        <span className="text-[#787774]">({v.estadoEnVersion})</span>
                        <div className="text-[#37352F] mt-0.5">{v.comentario || "Sin comentario"}</div>
                        <div className="text-[10px] text-[#787774] mt-0.5">
                          Por: {v.creadoPor} · Hash: {v.hashContenido.slice(0, 12)}…
                        </div>
                      </div>
                      <span className="text-[10px] text-[#787774] shrink-0">
                        {new Date(v.createdAt).toLocaleString("es-PE")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#787774] mb-2">
                Bitácora de auditoría ({historialData.auditoria.length})
              </h3>
              {historialData.auditoria.length === 0 ? (
                <p className="text-[#787774] italic">Sin eventos de auditoría registrados aún.</p>
              ) : (
                <div className="space-y-1.5">
                  {historialData.auditoria.map((a) => (
                    <div key={a.id} className="rounded border border-[#EAEAEA] p-2 bg-[#FAFAFA]">
                      <div className="flex justify-between gap-2">
                        <span className="font-semibold text-[#111111]">{a.accion}</span>
                        <span className="text-[10px] text-[#787774]">
                          {new Date(a.createdAt).toLocaleString("es-PE")}
                        </span>
                      </div>
                      <div className="text-[#5C5C58] mt-0.5">
                        {a.estadoAnterior ? `${a.estadoAnterior} → ` : ""}
                        <strong>{a.estadoNuevo}</strong> · Actor: {a.actorId}
                      </div>
                      {a.motivo && <div className="text-[#37352F] mt-0.5">{a.motivo}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setHistorialOpen(false)}
              className="border-[#EAEAEA]"
            >
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

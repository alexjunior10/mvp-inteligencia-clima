import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { getQuincenaActual, useBoletines, type Boletin } from "@/lib/boletines-store";
import {
  filtrarBoletinesConstruccion,
  filtrarBoletinesPublicados,
  getAnioMesBoletin,
  getEtiquetaEstadoEditorial,
  normalizarEstadoBoletin,
} from "@/lib/boletin-editor-status";
import { LOCALIDADES } from "@/lib/climate-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  Calendar,
  FileDown,
  FileText,
  History,
  Loader2,
  PenSquare,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/boletines/")({
  component: BoletinesCentroEditorial,
});

const SECCIONES_DEFAULT = [
  "1. Portada y Noticia Destacada",
  "2. Resumen Ejecutivo y KPIs",
  "3. Evolución Climática y Perspectivas",
  "4. Impacto Territorial y Recomendaciones",
  "5. Actualidad y Seguimiento",
];

const MESES_LABELS: Record<string, string> = {
  "01": "Enero",
  "02": "Febrero",
  "03": "Marzo",
  "04": "Abril",
  "05": "Mayo",
  "06": "Junio",
  "07": "Julio",
  "08": "Agosto",
  "09": "Septiembre",
  "10": "Octubre",
  "11": "Noviembre",
  "12": "Diciembre",
};

function getBadgeEstadoClase(estado: Boletin["estado"]): string {
  switch (normalizarEstadoBoletin(estado)) {
    case "BORRADOR":
      return "border-[#E5E5E3] bg-[#F7F6F3] text-[#5C5C58]";
    case "EN_REVISION":
      return "border-[#F0D78C] bg-[#FDF6DF] text-[#7D5A00]";
    case "OBSERVADO":
      return "border-red-200 bg-red-50 text-red-700";
    case "APROBADO":
      return "border-[#B6E0C5] bg-[#EAF7EF] text-[#1D6B3C]";
    case "PUBLICADO":
      return "border-[#B9E2F5] bg-[#EAF6FC] text-[#003462]";
  }
}

function BoletinesCentroEditorial() {
  const { boletines, agregarBoletin, eliminarBoletin } = useBoletines();
  const navigate = useNavigate();

  // 4 pestañas formales del Centro Editorial
  const [pestanaActiva, setPestanaActiva] = useState<
    "borradores" | "revision" | "aprobados" | "publicados"
  >("borradores");

  // Filtros compartidos por periodo, responsable y estado
  const [busquedaConstruccion, setBusquedaConstruccion] = useState("");
  const [estadoFiltroBorradores, setEstadoFiltroBorradores] = useState<
    "Todos" | "BORRADOR" | "OBSERVADO"
  >("Todos");
  const [responsableFiltro, setResponsableFiltro] = useState("todos");
  const [periodoConstruccion, setPeriodoConstruccion] = useState("todos");

  // Filtros Publicados
  const [busquedaPublicados, setBusquedaPublicados] = useState("");
  const [anioFiltro, setAnioFiltro] = useState("todos");
  const [mesFiltro, setMesFiltro] = useState("todos");
  const [periodoPublicados, setPeriodoPublicados] = useState("todos");

  // Modal de creación rápida
  const [modalCrearOpen, setModalCrearOpen] = useState(false);
  const [tipoNuevo, setTipoNuevo] = useState<"Quincenal" | "Extraordinario">("Quincenal");
  const quincenaActual = useMemo(() => getQuincenaActual(), []);
  const [periodoDesde, setPeriodoDesde] = useState(quincenaActual.desde);
  const [periodoHasta, setPeriodoHasta] = useState(quincenaActual.hasta);
  const [mostrarFechasAvanzadas, setMostrarFechasAvanzadas] = useState(false);
  const [creando, setCreando] = useState(false);
  const [errorCreacion, setErrorCreacion] = useState<string | null>(null);

  // Modal de historial en Publicados
  const [boletinHistorial, setBoletinHistorial] = useState<Boletin | null>(null);
  // Modal de confirmación de eliminación
  const [boletinAEliminar, setBoletinAEliminar] = useState<Boletin | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const hoyISO = useMemo(() => new Date().toISOString().split("T")[0] ?? "", []);
  const advertenciaHorizonteFuturo =
    periodoDesde > hoyISO
      ? `El periodo inicia en una fecha futura (${periodoDesde}). El pronóstico meteorológico utilizará el horizonte operativo vigente.`
      : null;

  const errorFechasInvalidas =
    (tipoNuevo === "Extraordinario" || mostrarFechasAvanzadas) &&
    (!periodoDesde || !periodoHasta || periodoDesde > periodoHasta)
      ? "Verifique que la fecha de inicio sea anterior o igual a la fecha de término."
      : null;

  const responsablesDisponibles = useMemo(() => {
    const set = new Set<string>();
    for (const b of boletines) {
      if (b.generadoPor) set.add(b.generadoPor);
      if (b.aprobadoPor) set.add(b.aprobadoPor);
    }
    return Array.from(set).sort();
  }, [boletines]);

  const boletinesBorradores = useMemo(
    () =>
      filtrarBoletinesConstruccion(boletines, {
        estado: estadoFiltroBorradores,
        periodo: periodoConstruccion,
        responsable: responsableFiltro,
        busqueda: busquedaConstruccion,
      }).filter((b) => {
        const est = normalizarEstadoBoletin(b.estado);
        return est === "BORRADOR" || est === "OBSERVADO";
      }),
    [boletines, estadoFiltroBorradores, periodoConstruccion, responsableFiltro, busquedaConstruccion],
  );

  const boletinesRevision = useMemo(
    () =>
      filtrarBoletinesConstruccion(boletines, {
        estado: "EN_REVISION",
        periodo: periodoConstruccion,
        responsable: responsableFiltro,
        busqueda: busquedaConstruccion,
      }),
    [boletines, periodoConstruccion, responsableFiltro, busquedaConstruccion],
  );

  const boletinesAprobados = useMemo(
    () =>
      filtrarBoletinesConstruccion(boletines, {
        estado: "APROBADO",
        periodo: periodoConstruccion,
        responsable: responsableFiltro,
        busqueda: busquedaConstruccion,
      }),
    [boletines, periodoConstruccion, responsableFiltro, busquedaConstruccion],
  );

  const boletinesPublicados = useMemo(
    () =>
      filtrarBoletinesPublicados(boletines, {
        anio: anioFiltro,
        mes: mesFiltro,
        periodo: periodoPublicados,
        responsable: responsableFiltro,
        busqueda: busquedaPublicados,
      }),
    [boletines, anioFiltro, mesFiltro, periodoPublicados, responsableFiltro, busquedaPublicados],
  );

  const totalBorradores = useMemo(
    () =>
      boletines.filter((b) => {
        const est = normalizarEstadoBoletin(b.estado);
        return est === "BORRADOR" || est === "OBSERVADO";
      }).length,
    [boletines],
  );
  const totalRevision = useMemo(
    () => boletines.filter((b) => normalizarEstadoBoletin(b.estado) === "EN_REVISION").length,
    [boletines],
  );
  const totalAprobados = useMemo(
    () => boletines.filter((b) => normalizarEstadoBoletin(b.estado) === "APROBADO").length,
    [boletines],
  );
  const totalPublicados = useMemo(
    () => filtrarBoletinesPublicados(boletines).length,
    [boletines],
  );

  const aniosDisponibles = useMemo(() => {
    const set = new Set<string>();
    for (const b of filtrarBoletinesPublicados(boletines)) {
      const { anio } = getAnioMesBoletin(b);
      if (anio) set.add(anio);
    }
    return Array.from(set).sort().reverse();
  }, [boletines]);

  const handleCrearBorrador = async () => {
    if (errorFechasInvalidas) {
      toast.error(errorFechasInvalidas);
      return;
    }

    setCreando(true);
    setErrorCreacion(null);
    const desde =
      tipoNuevo === "Quincenal" && !mostrarFechasAvanzadas ? quincenaActual.desde : periodoDesde;
    const hasta =
      tipoNuevo === "Quincenal" && !mostrarFechasAvanzadas ? quincenaActual.hasta : periodoHasta;

    try {
      const res = await fetch("/api/v1/bulletins/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo: tipoNuevo,
          desde,
          hasta,
          localidades: LOCALIDADES.map((l) => l.id),
          secciones: SECCIONES_DEFAULT,
        }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        const msg =
          payload?.error?.message || `Error del servidor (HTTP ${res.status}) al generar el boletín.`;
        throw new Error(msg);
      }
      const nuevoBoletin = payload?.data;
      if (!nuevoBoletin?.id) {
        throw new Error("El servidor no devolvió un boletín válido.");
      }

      agregarBoletin(nuevoBoletin);
      toast.success("Borrador generado y guardado en Construcción");
      setModalCrearOpen(false);
      navigate({ to: "/boletines/$id", params: { id: nuevoBoletin.id } });
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "No se pudo generar el boletín desde el servidor. Intente nuevamente.";
      setErrorCreacion(msg);
      toast.error(msg);
    } finally {
      setCreando(false);
    }
  };

  return (
    <div className="space-y-6 pb-14 max-w-[1320px] mx-auto">
      {/* Encabezado Editorial Limpio */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#EAEAEA] pb-5">
        <div className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#787774]">
            ANDES CLIMA · Caja Los Andes
          </div>
          <h1 className="text-2xl sm:text-[26px] font-semibold tracking-tight text-[#111111]">
            Centro Editorial de Boletines
          </h1>
          <p className="text-sm text-[#5C5C58] max-w-2xl">
            Espacio de elaboración, revisión técnica y archivo oficial de boletines climáticos institucionales.
          </p>
        </div>

        <Button
          onClick={() => {
            setTipoNuevo("Quincenal");
            setMostrarFechasAvanzadas(false);
            setPeriodoDesde(quincenaActual.desde);
            setPeriodoHasta(quincenaActual.hasta);
            setErrorCreacion(null);
            setModalCrearOpen(true);
          }}
          className="bg-[#003462] hover:bg-[#002649] text-white rounded-lg px-4 h-10 gap-2 font-medium shrink-0 shadow-none"
        >
          <Plus className="h-4 w-4" />
          Crear nuevo boletín
        </Button>
      </header>

      {/* Selector de las 4 Pestañas del Centro Editorial */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div
          role="tablist"
          aria-label="Pestañas del Centro Editorial"
          className="inline-flex flex-wrap rounded-xl border border-[#EAEAEA] bg-[#F7F6F3] p-1 w-full lg:w-auto gap-1"
        >
          {[
            { key: "borradores" as const, label: "Borradores", count: totalBorradores, icon: PenSquare },
            { key: "revision" as const, label: "En revisión", count: totalRevision, icon: SlidersHorizontal },
            { key: "aprobados" as const, label: "Aprobados", count: totalAprobados, icon: FileText },
            { key: "publicados" as const, label: "Publicados", count: totalPublicados, icon: Archive },
          ].map(({ key, label, count, icon: Icon }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={pestanaActiva === key}
              onClick={() => setPestanaActiva(key)}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                pestanaActiva === key
                  ? "bg-white text-[#111111] border border-[#EAEAEA]"
                  : "text-[#787774] hover:text-[#111111]"
              }`}
            >
              <Icon className="h-4 w-4 text-[#003462]" />
              <span>{label}</span>
              <span className="rounded-full bg-[#EFEFED] px-2 py-0.5 text-xs font-semibold text-[#37352F] tabular-nums">
                {count}
              </span>
            </button>
          ))}
        </div>

        <p className="text-xs text-[#787774]">
          {pestanaActiva === "borradores"
            ? "Boletines generados automáticamente o devueltos con observaciones, pendientes de revisión."
            : pestanaActiva === "revision"
            ? "Boletines abiertos y sometidos a supervisión humana."
            : pestanaActiva === "aprobados"
            ? "Boletines validados por un responsable humano, listos para publicación explícita."
            : "Archivo oficial de boletines publicados."}
        </p>
      </div>

      {/* PESTAÑAS DE GESTIÓN EDITORIAL (Borradores / En revisión / Aprobados) */}
      {pestanaActiva !== "publicados" && (() => {
        const listaActiva =
          pestanaActiva === "borradores"
            ? boletinesBorradores
            : pestanaActiva === "revision"
            ? boletinesRevision
            : boletinesAprobados;

        return (
          <section aria-label={`Listado de ${pestanaActiva}`} className="space-y-4">
            {/* Filtros por periodo, responsable y estado */}
            <div className="rounded-xl border border-[#EAEAEA] bg-white p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_180px_190px_180px] gap-3">
              <div className="relative">
                <Search className="h-4 w-4 text-[#787774] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={busquedaConstruccion}
                  onChange={(e) => setBusquedaConstruccion(e.target.value)}
                  placeholder="Buscar por código, periodo o responsable..."
                  className="pl-9 border-[#EAEAEA] bg-[#FAFAFA] focus-visible:ring-[#003462]"
                />
              </div>

              {pestanaActiva === "borradores" ? (
                <Select
                  value={estadoFiltroBorradores}
                  onValueChange={(v) =>
                    setEstadoFiltroBorradores(v as "Todos" | "BORRADOR" | "OBSERVADO")
                  }
                >
                  <SelectTrigger className="border-[#EAEAEA] bg-[#FAFAFA]">
                    <SelectValue placeholder="Estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todos">Borrador y Observado</SelectItem>
                    <SelectItem value="BORRADOR">Solo Borrador</SelectItem>
                    <SelectItem value="OBSERVADO">Solo Observado</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <div className="flex items-center rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-3 text-xs text-[#5C5C58]">
                  Estado: <strong className="ml-1 text-[#111111]">{pestanaActiva === "revision" ? "En revisión" : "Aprobado"}</strong>
                </div>
              )}

              <Select value={responsableFiltro} onValueChange={setResponsableFiltro}>
                <SelectTrigger className="border-[#EAEAEA] bg-[#FAFAFA]">
                  <SelectValue placeholder="Responsable" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos los responsables</SelectItem>
                  {responsablesDisponibles.map((resp) => (
                    <SelectItem key={resp} value={resp}>
                      {resp}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={periodoConstruccion} onValueChange={setPeriodoConstruccion}>
                <SelectTrigger className="border-[#EAEAEA] bg-[#FAFAFA]">
                  <SelectValue placeholder="Periodo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos los periodos</SelectItem>
                  <SelectItem value="quincenal">Quincenal</SelectItem>
                  <SelectItem value="extraordinario">Extraordinario</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Tabla Editorial */}
            <div className="rounded-xl border border-[#EAEAEA] bg-white overflow-hidden">
              {listaActiva.length === 0 ? (
                <div className="py-14 px-6 text-center space-y-2">
                  <p className="text-sm font-medium text-[#111111]">
                    No hay boletines en esta bandeja con los filtros seleccionados
                  </p>
                  <p className="text-xs text-[#787774]">
                    Puede ajustar los filtros o generar un nuevo borrador editorial.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader className="bg-[#F7F6F3] border-b border-[#EAEAEA]">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="text-xs font-semibold text-[#5C5C58]">Boletín</TableHead>
                      <TableHead className="text-xs font-semibold text-[#5C5C58]">Periodo</TableHead>
                      <TableHead className="text-xs font-semibold text-[#5C5C58]">Fecha de generación</TableHead>
                      <TableHead className="text-xs font-semibold text-[#5C5C58]">Responsable</TableHead>
                      <TableHead className="text-xs font-semibold text-[#5C5C58]">Estado</TableHead>
                      <TableHead className="text-xs font-semibold text-[#5C5C58]">Última modificación</TableHead>
                      <TableHead className="text-right text-xs font-semibold text-[#5C5C58]">Acción</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {listaActiva.map((boletin) => (
                      <TableRow
                        key={boletin.id}
                        className="border-b border-[#F1F1EF] hover:bg-[#FAFAFA] transition-colors"
                      >
                        <TableCell className="py-3.5">
                          <div className="flex items-center gap-2.5">
                            <FileText className="h-4 w-4 text-[#003462] shrink-0" />
                            <div>
                              <div className="font-medium text-sm text-[#111111]">
                                {boletin.numero}
                              </div>
                              <div className="text-[11px] text-[#787774]">{boletin.version}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-[#37352F]">{boletin.periodo}</TableCell>
                        <TableCell className="text-sm text-[#787774] tabular-nums">
                          {boletin.generado}
                        </TableCell>
                        <TableCell className="text-sm text-[#37352F]">{boletin.generadoPor}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <Badge
                              variant="outline"
                              className={`font-medium text-xs ${getBadgeEstadoClase(boletin.estado)}`}
                            >
                              {getEtiquetaEstadoEditorial(boletin.estado)}
                            </Badge>
                            {normalizarEstadoBoletin(boletin.estado) === "OBSERVADO" && boletin.observaciones && (
                              <p className="text-[11px] text-red-700 line-clamp-1 max-w-[200px]" title={boletin.observaciones}>
                                {boletin.observaciones}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-[#787774] tabular-nums">
                          {boletin.ultimaModificacion || boletin.aprobadoEn || boletin.generado}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Link to="/boletines/$id" params={{ id: boletin.id }}>
                              <Button
                                variant="outline"
                                size="sm"
                                className="border-[#EAEAEA] text-[#003462] hover:bg-[#F7F6F3] gap-1.5 text-xs font-medium"
                              >
                                Abrir editor
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                            {normalizarEstadoBoletin(boletin.estado) !== "APROBADO" &&
                              normalizarEstadoBoletin(boletin.estado) !== "PUBLICADO" && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Eliminar ${boletin.numero}`}
                                  title="Eliminar boletín"
                                  onClick={() => setBoletinAEliminar(boletin)}
                                  className="h-8 w-8 text-[#787774] hover:text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </section>
        );
      })()}

      {/* PESTAÑA 4: PUBLICADOS */}
      {pestanaActiva === "publicados" && (
        <section aria-label="Archivo de Publicados" className="space-y-4">
          {/* Filtros de Publicados */}
          <div className="rounded-xl border border-[#EAEAEA] bg-white p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_140px_160px_170px] gap-3">
            <div className="relative">
              <Search className="h-4 w-4 text-[#787774] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={busquedaPublicados}
                onChange={(e) => setBusquedaPublicados(e.target.value)}
                placeholder="Buscar por número, versión o aprobador..."
                className="pl-9 border-[#EAEAEA] bg-[#FAFAFA] focus-visible:ring-[#003462]"
              />
            </div>

            <Select value={anioFiltro} onValueChange={setAnioFiltro}>
              <SelectTrigger className="border-[#EAEAEA] bg-[#FAFAFA]">
                <SelectValue placeholder="Año" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los años</SelectItem>
                {aniosDisponibles.map((anio) => (
                  <SelectItem key={anio} value={anio}>
                    {anio}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={mesFiltro} onValueChange={setMesFiltro}>
              <SelectTrigger className="border-[#EAEAEA] bg-[#FAFAFA]">
                <SelectValue placeholder="Mes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los meses</SelectItem>
                {Object.entries(MESES_LABELS).map(([num, nombre]) => (
                  <SelectItem key={num} value={num}>
                    {nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={periodoPublicados} onValueChange={setPeriodoPublicados}>
              <SelectTrigger className="border-[#EAEAEA] bg-[#FAFAFA]">
                <SelectValue placeholder="Periodo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los periodos</SelectItem>
                <SelectItem value="quincenal">Quincenal</SelectItem>
                <SelectItem value="extraordinario">Extraordinario</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tabla de Publicados */}
          <div className="rounded-xl border border-[#EAEAEA] bg-white overflow-hidden">
            {boletinesPublicados.length === 0 ? (
              <div className="py-14 px-6 text-center space-y-2">
                <p className="text-sm font-medium text-[#111111]">
                  No se encontraron boletines publicados
                </p>
                <p className="text-xs text-[#787774]">
                  Solo aparecen aquí los boletines cuyo estado oficial es Publicado.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-[#F7F6F3] border-b border-[#EAEAEA]">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-xs font-semibold text-[#5C5C58]">
                      Número y versión
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-[#5C5C58]">
                      Periodo de cobertura
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-[#5C5C58]">
                      Fecha de publicación
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-[#5C5C58]">Aprobador</TableHead>
                    <TableHead className="text-right text-xs font-semibold text-[#5C5C58]">
                      Acciones
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {boletinesPublicados.map((boletin) => (
                    <TableRow
                      key={boletin.id}
                      className="border-b border-[#F1F1EF] hover:bg-[#FAFAFA] transition-colors"
                    >
                      <TableCell className="py-3.5">
                        <div className="flex items-center gap-2.5">
                          <FileText className="h-4 w-4 text-[#003462] shrink-0" />
                          <div>
                            <div className="font-medium text-sm text-[#111111]">
                              {boletin.numero}
                            </div>
                            <div className="text-[11px] text-[#787774]">{boletin.version}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-[#37352F]">{boletin.periodo}</TableCell>
                      <TableCell className="text-sm text-[#787774] tabular-nums">
                        {boletin.enviadoEn || boletin.aprobadoEn || boletin.generado}
                      </TableCell>
                      <TableCell className="text-sm text-[#37352F]">
                        {boletin.aprobadoPor || "Pendiente de registro"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              navigate({
                                to: "/boletines/$id",
                                params: { id: boletin.id },
                                search: { vista: "completa" } as never,
                              })
                            }
                            className="border-[#EAEAEA] text-[#003462] hover:bg-[#F7F6F3] text-xs h-8"
                          >
                            Ver completo
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              navigate({
                                to: "/boletines/$id",
                                params: { id: boletin.id },
                                search: { vista: "completa", print: "1" } as never,
                              })
                            }
                            className="border-[#EAEAEA] text-[#37352F] hover:bg-[#F7F6F3] text-xs h-8 gap-1"
                          >
                            <FileDown className="h-3.5 w-3.5" />
                            PDF
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setBoletinHistorial(boletin)}
                            className="text-[#5C5C58] hover:text-[#111111] text-xs h-8 gap-1"
                          >
                            <History className="h-3.5 w-3.5" />
                            Historial
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </section>
      )}

      {/* Modal simplificado: Crear nuevo boletín */}
      <Dialog open={modalCrearOpen} onOpenChange={(open) => !creando && setModalCrearOpen(open)}>
        <DialogContent className="sm:max-w-[500px] border-[#EAEAEA]">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-[#111111]">
              Crear nuevo boletín
            </DialogTitle>
            <DialogDescription className="text-xs text-[#5C5C58]">
              Defina el periodo editorial para generar el borrador desde el contexto climático vigente y abrir el editor.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-[#5C5C58]">
                Tipo de edición
              </Label>
              <RadioGroup
                value={tipoNuevo}
                onValueChange={(v) => setTipoNuevo(v as "Quincenal" | "Extraordinario")}
                className="grid grid-cols-1 gap-2.5"
              >
                <label
                  htmlFor="tipo-quincenal"
                  className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                    tipoNuevo === "Quincenal"
                      ? "border-[#003462] bg-[#F4F8FB]"
                      : "border-[#EAEAEA] bg-white hover:bg-[#FAFAFA]"
                  }`}
                >
                  <RadioGroupItem value="Quincenal" id="tipo-quincenal" className="mt-0.5" />
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold text-[#111111]">Boletín Quincenal</div>
                    <div className="text-xs text-[#5C5C58]">
                      Ciclo oficial actual: {quincenaActual.etiqueta}
                    </div>
                  </div>
                </label>

                <label
                  htmlFor="tipo-extraordinario"
                  className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                    tipoNuevo === "Extraordinario"
                      ? "border-[#003462] bg-[#F4F8FB]"
                      : "border-[#EAEAEA] bg-white hover:bg-[#FAFAFA]"
                  }`}
                >
                  <RadioGroupItem
                    value="Extraordinario"
                    id="tipo-extraordinario"
                    className="mt-0.5"
                  />
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold text-[#111111]">
                      Boletín Extraordinario
                    </div>
                    <div className="text-xs text-[#5C5C58]">
                      Edición focalizada para eventos climáticos o contingencias específicas.
                    </div>
                  </div>
                </label>
              </RadioGroup>
            </div>

            {tipoNuevo === "Quincenal" && (
              <div className="rounded-xl border border-[#EAEAEA] bg-[#F7F6F3] p-3 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[#5C5C58] inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#003462]" />
                    Periodo asignado
                  </span>
                  <span className="font-semibold text-[#111111]">
                    {quincenaActual.desde} al {quincenaActual.hasta}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMostrarFechasAvanzadas((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-[#003462] font-medium hover:underline"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  {mostrarFechasAvanzadas ? "Usar fechas automáticas" : "Ajustar fechas manualmente"}
                </button>
              </div>
            )}

            {(tipoNuevo === "Extraordinario" || mostrarFechasAvanzadas) && (
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#EAEAEA] p-3 bg-white">
                <div className="space-y-1.5">
                  <Label htmlFor="nuevo-desde" className="text-xs text-[#5C5C58]">
                    Desde
                  </Label>
                  <Input
                    id="nuevo-desde"
                    type="date"
                    value={periodoDesde}
                    onChange={(e) => setPeriodoDesde(e.target.value)}
                    className="border-[#EAEAEA]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="nuevo-hasta" className="text-xs text-[#5C5C58]">
                    Hasta
                  </Label>
                  <Input
                    id="nuevo-hasta"
                    type="date"
                    value={periodoHasta}
                    onChange={(e) => setPeriodoHasta(e.target.value)}
                    className="border-[#EAEAEA]"
                  />
                </div>
              </div>
            )}

            {advertenciaHorizonteFuturo && (
              <div className="rounded-lg border border-[#F0D78C] bg-[#FDF6DF] p-2.5 text-xs text-[#7D5A00] flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{advertenciaHorizonteFuturo}</span>
              </div>
            )}

            {errorFechasInvalidas && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorFechasInvalidas}</span>
              </div>
            )}

            {errorCreacion && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorCreacion}</span>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModalCrearOpen(false)}
              disabled={creando}
              className="border-[#EAEAEA]"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleCrearBorrador}
              disabled={creando || Boolean(errorFechasInvalidas)}
              className="bg-[#003462] hover:bg-[#002649] text-white gap-2"
            >
              {creando && <Loader2 className="h-4 w-4 animate-spin" />}
              {creando ? "Creando borrador..." : "Crear y abrir editor"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de historial rápido para archivo de Publicados */}
      <Dialog
        open={Boolean(boletinHistorial)}
        onOpenChange={(open) => !open && setBoletinHistorial(null)}
      >
        <DialogContent className="sm:max-w-[460px] border-[#EAEAEA]">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#111111]">
              Historial editorial · {boletinHistorial?.numero}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#5C5C58]">
              Trazabilidad de versión, generación y aprobación institucional.
            </DialogDescription>
          </DialogHeader>

          {boletinHistorial && (
            <div className="space-y-2.5 text-xs">
              <div className="rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#787774]">Versión publicada</span>
                  <span className="font-semibold text-[#111111]">{boletinHistorial.version}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#787774]">Periodo de cobertura</span>
                  <span className="font-medium text-[#111111]">{boletinHistorial.periodo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#787774]">Generado</span>
                  <span className="text-[#111111]">
                    {boletinHistorial.generado} · {boletinHistorial.generadoPor}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#787774]">Aprobado por</span>
                  <span className="font-medium text-[#111111]">
                    {boletinHistorial.aprobadoPor || "Sin registro"}
                    {boletinHistorial.aprobadoEn ? ` (${boletinHistorial.aprobadoEn})` : ""}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#787774]">Fecha de publicación</span>
                  <span className="text-[#111111]">
                    {boletinHistorial.enviadoEn || "Sin registro"}
                  </span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setBoletinHistorial(null)}
              className="border-[#EAEAEA]"
            >
              Cerrar
            </Button>
            {boletinHistorial && (
              <Button
                onClick={() => {
                  const boletinId = boletinHistorial.id;
                  setBoletinHistorial(null);
                  navigate({ to: "/boletines/$id", params: { id: boletinId } });
                }}
                className="bg-[#003462] hover:bg-[#002649] text-white"
              >
                Abrir documento
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Modal: Confirmar eliminación de boletín */}
      <Dialog
        open={Boolean(boletinAEliminar)}
        onOpenChange={(open) => {
          if (!open && !eliminando) setBoletinAEliminar(null);
        }}
      >
        <DialogContent className="sm:max-w-[440px] border-[#EAEAEA]">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#111111]">
              Eliminar boletín
            </DialogTitle>
            <DialogDescription className="text-xs text-[#5C5C58]">
              ¿Seguro que deseas eliminar{" "}
              <strong className="text-[#111111]">{boletinAEliminar?.numero}</strong> (
              {boletinAEliminar?.version})? Esta acción quitará el registro del Centro Editorial.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={eliminando}
              onClick={() => setBoletinAEliminar(null)}
              className="border-[#EAEAEA]"
            >
              Cancelar
            </Button>
            <Button
              disabled={eliminando}
              onClick={async () => {
                if (!boletinAEliminar) return;
                setEliminando(true);
                try {
                  await eliminarBoletin(boletinAEliminar.id);
                  toast.success("Boletín eliminado del Centro Editorial");
                  setBoletinAEliminar(null);
                } catch (err: unknown) {
                  toast.error(
                    err instanceof Error ? err.message : "No se pudo eliminar el boletín.",
                  );
                } finally {
                  setEliminando(false);
                }
              }}
              className="bg-red-700 hover:bg-red-800 text-white"
            >
              {eliminando ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

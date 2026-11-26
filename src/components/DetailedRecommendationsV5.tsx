import {
  getDetailedRecommendationsV5,
  resolveTerritoryKey,
  type MatrixRecommendationV5,
  type LocationTerritoryContext,
} from "@/lib/recommendations-v5";
import type { MonitoringPhenomenon } from "@/lib/monitoring-utils";
import {
  ClipboardCheck,
  ShieldAlert,
  Sprout,
  UserCheck,
  Building2,
  BookOpen,
  Info,
} from "lucide-react";

export interface SupplementalRecommendationContext {
  label: string;
  detail: string;
  tone: "agravamiento" | "alivio" | "neutro";
}

interface DetailedRecommendationsV5Props {
  phenomenon: MonitoringPhenomenon;
  nivel?: string | null;
  localityName?: string;
  location?: LocationTerritoryContext | null;
  actividadProductiva?: string | null;
  supplementalContext?: SupplementalRecommendationContext | null;
}

function getRecommendationImage(
  rec: MatrixRecommendationV5,
  location?: LocationTerritoryContext | null
): { src: string; alt: string; caption: string } | null {
  const territory = resolveTerritoryKey(location);

  if (rec.fenomeno === "Lluvias") {
    if (territory === "selva") {
      return {
        src: "/images/recommendations/lluvias-selva.jpg",
        alt: "Cultivos de café y cacao en selva alta/central con secadero techado",
        caption: "Selva alta / central · Café, cacao y resguardo de cosecha",
      };
    }
    return {
      src: "/images/recommendations/lluvias-sierra.jpg",
      alt: "Andenes andinos con drenajes y refugio pecuario en época de lluvias",
      caption: "Sierra y valles · Drenajes, parcelas y resguardo",
    };
  }

  if (rec.fenomeno === "Sequías") {
    return {
      src: "/images/recommendations/sequias-altiplano.jpg",
      alt: "Pastizales altoandinos y bofedales en época seca",
      caption: "Altiplano y sierra · Gestión de agua, pastos y reservas",
    };
  }

  if (rec.fenomeno !== "Heladas") return null;

  if (rec.nivel === "Muy alto" || rec.nivel === "Alto") {
    return {
      src: "/images/recommendations/heladas-resguardo.jpg",
      alt: "Resguardo pecuario y forraje protegido ante heladas",
      caption: "Resguardo preventivo y forraje protegido",
    };
  }

  if (rec.id === "REC-H-004A" || territory === "altiplano") {
    return {
      src: "/images/recommendations/heladas-altiplano.jpg",
      alt: "Ganadería y producción de forraje en el Altiplano peruano",
      caption: "Altiplano · Ganadería, forraje y cultivos altoandinos",
    };
  }

  return {
    src: "/images/recommendations/heladas-valles.jpg",
    alt: "Cultivos y crianzas en valle interandino",
    caption: "Valle interandino · Cultivos y crianza familiar",
  };
}

export function DetailedRecommendationsV5({
  phenomenon,
  nivel,
  localityName,
  location,
  actividadProductiva,
  supplementalContext,
}: DetailedRecommendationsV5Props) {
  const allMatching: MatrixRecommendationV5[] = getDetailedRecommendationsV5(
    phenomenon,
    nivel,
    location,
    actividadProductiva
  );

  const itemsToRender = allMatching.filter((r) => r.aprobadoProduccion);

  return (
    <div className="minimal-card rounded-xl border border-[#EAEAEA] dark:border-border bg-card p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EAEAEA] dark:border-border pb-3">
        <div>
          <h3 className="text-sm sm:text-base font-semibold tracking-tight text-foreground flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-md bg-[#E1F3FE] text-[#1F6C9F] dark:bg-sky-950 dark:text-sky-300">
              <ClipboardCheck className="size-3.5 shrink-0" />
            </span>
            <span>Recomendaciones Agroclimáticas (Matriz V5)</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Combinación activa: <strong className="text-foreground">{phenomenon}</strong>
            {nivel ? ` · Criticidad: ${nivel}` : ""}
            {localityName ? ` · Localidad: ${localityName}` : ""}
            {actividadProductiva && actividadProductiva !== "Todas"
              ? ` · Actividad: ${actividadProductiva}`
              : ""}
          </p>
        </div>
      </div>

      {/* Regla estricta: si no hay recomendaciones aprobadas para producción, mostrar mensaje neutral */}
      {itemsToRender.length === 0 ? (
        <div className="rounded-lg border border-[#EAEAEA] dark:border-border bg-[#F7F6F3] dark:bg-muted/30 p-4 flex items-start gap-3">
          <Info className="size-4 text-[#1F6C9F] shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <p className="font-semibold text-foreground">
              Monitoreo activo — Sin recomendación aprobada para producción en esta combinación
            </p>
            <p className="text-muted-foreground leading-relaxed">
              De acuerdo con las reglas de gobernanza de la Matriz V5, las filas en estado{" "}
              <em>Borrador técnico / Pendiente de aprobación por Caja</em> no se publican como
              instrucciones operativas. Mantener el perfil productivo actualizado, consultar los
              avisos oficiales del SENAMHI y derivar consultas técnicas a SENASA, INIA o Agencia
              Agraria local.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {itemsToRender.map((rec) => {
            const imgMeta = getRecommendationImage(rec, location);
            return (
              <div
                key={rec.id}
                className="rounded-xl border border-[#EAEAEA] dark:border-border/80 bg-[#FBFBFA] dark:bg-muted/20 p-4 space-y-3"
              >
                {/* Cabecera del protocolo */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAEAEA] dark:border-border/60 pb-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#111111] text-white">
                      {rec.id}
                    </span>
                    <strong className="text-sm font-semibold text-foreground">
                      {rec.sistemaProductivo}
                    </strong>
                    <span className="text-xs text-muted-foreground">• {rec.actividad}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-card border border-[#EAEAEA] dark:border-border font-medium text-foreground">
                      Nivel: {rec.nivel}
                    </span>
                  </div>
                </div>

                <div className="rounded-lg border border-[#EAEAEA] dark:border-border bg-card px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-[#1F6C9F] dark:text-sky-300">Objetivo: </span>
                  <span className="text-foreground/90">{rec.objetivo}</span>
                </div>

                {supplementalContext && (
                  <div
                    className={`rounded-lg border border-[#EAEAEA] dark:border-border px-3.5 py-2 text-xs ${
                      supplementalContext.tone === "agravamiento"
                        ? "bg-[#FDEBEC]/70 text-[#9F2F2D]"
                        : supplementalContext.tone === "alivio"
                        ? "bg-[#EDF3EC]/80 text-[#346538]"
                        : "bg-[#F7F6F3] text-foreground"
                    }`}
                  >
                    <strong className="font-semibold">{supplementalContext.label}: </strong>
                    <span>{supplementalContext.detail}</span>
                  </div>
                )}

                <div
                  className={`grid grid-cols-1 gap-3 ${
                    imgMeta ? "lg:grid-cols-[240px_1fr_1fr]" : "lg:grid-cols-2"
                  }`}
                >
                  {imgMeta && (
                    <div className="rounded-lg border border-[#EAEAEA] dark:border-border bg-card overflow-hidden flex flex-col">
                      <div className="relative aspect-video lg:aspect-auto lg:flex-1 min-h-[140px] bg-muted">
                        <img
                          src={imgMeta.src}
                          alt={imgMeta.alt}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div className="px-3 py-1.5 border-t border-[#EAEAEA] dark:border-border/60 text-[10.5px] font-medium text-muted-foreground bg-[#F7F6F3] dark:bg-muted/20">
                        {imgMeta.caption}
                      </div>
                    </div>
                  )}

                  {/* Orientación para el ADN */}
                  <div className="rounded-lg border border-[#EAEAEA] dark:border-border bg-card p-3.5 space-y-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E1F3FE] text-[#1F6C9F] dark:bg-sky-950/60 dark:text-sky-300 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                      <UserCheck className="size-3 shrink-0" /> Orientación para el ADN
                    </span>
                    {rec.accionesADN && rec.accionesADN.length > 0 ? (
                      <ul className="space-y-1.5 text-xs text-foreground leading-relaxed">
                        {rec.accionesADN.map((accion, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#E1F3FE] text-[10px] font-bold text-[#1F6C9F]">
                              {idx + 1}
                            </span>
                            <span>{accion}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-foreground leading-relaxed">{rec.recomendacionADN}</p>
                    )}
                    <div className="pt-2 border-t border-[#EAEAEA] dark:border-border/50 text-[11px] text-muted-foreground">
                      <strong className="text-foreground">Verificación:</strong> {rec.verificacionADN}
                    </div>
                  </div>

                  {/* Orientación para el Productor */}
                  <div className="rounded-lg border border-[#EAEAEA] dark:border-border bg-card p-3.5 space-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF3EC] text-[#346538] dark:bg-emerald-950/60 dark:text-emerald-300 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                      <Sprout className="size-3 shrink-0" /> Orientación para el Productor
                    </span>
                    <ul className="space-y-1.5 text-xs text-foreground leading-relaxed">
                      {rec.orientacionProductor.map((p, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#EDF3EC] text-[10px] font-bold text-[#346538]">
                            {idx + 1}
                          </span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Disclaimer compacto en la fila inferior */}
                <div className="rounded-lg border border-[#EAEAEA] dark:border-border bg-[#FBF3DB]/70 dark:bg-amber-950/15 px-3.5 py-2 flex flex-col md:flex-row md:items-center justify-between gap-2 text-[11px] text-muted-foreground">
                  <div className="flex items-start gap-1.5 text-foreground/85">
                    <ShieldAlert className="size-3.5 shrink-0 text-[#956400] dark:text-amber-400 mt-0.5" />
                    <span>
                      <strong className="text-[#956400] dark:text-amber-300">Disclaimer:</strong>{" "}
                      {rec.advertencias}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 shrink-0 text-[10.5px]">
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="size-3 text-foreground/70" />
                      <strong className="text-foreground/85">Apoyo:</strong> {rec.institucionApoyo}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="size-3 text-foreground/70" />
                      <strong className="text-foreground/85">Fuente:</strong> {rec.fuenteId}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

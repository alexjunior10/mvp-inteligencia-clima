import React from "react";
import { Info } from "lucide-react";
import { BoletinHeaderInterior } from "./BoletinHeaderInterior";
import { BoletinFooter } from "./BoletinFooter";
import { BoletinNoticiaCard, resolverMapaImagenesNoticias, type NoticiaCardItem } from "./Pagina5Actualidad";
import type { Boletin } from "@/lib/boletines-store";

interface Pagina6Props {
  boletin: Boletin;
  editable?: boolean;
  totalPaginas?: number;
}

/**
 * PÁGINA 6: COBERTURA SECTORIAL ADICIONAL, SEGUIMIENTO Y DIRECTORIO OFICIAL
 * - Presenta las noticias aprobadas adicionales (#5 en adelante) con trazabilidad documental completa.
 * - Mantiene la matriz de Localidades Prioritarias, Calendario de Revisión y Directorio Oficial.
 */
export function Pagina6ActualidadExtendida({ boletin, totalPaginas = 6 }: Pagina6Props) {
  const c = boletin.contenido;
  const v2 = c.v2?.pagina5Actualidad;
  const v2Meta = c.v2?.metadatos;

  const periodoLabel =
    v2Meta?.periodoEditorial?.etiqueta ||
    c.periodoEditorial?.etiqueta ||
    c.periodo ||
    "Período sin especificar";
  const edicionLabel =
    c.v2?.pagina1Portada?.numeroEdicion ||
    v2Meta?.codigo ||
    boletin.numero ||
    "Sin edición";

  const todasNoticias: NoticiaCardItem[] =
    v2?.noticias ??
    (c.noticiasRelevantes?.length
      ? c.noticiasRelevantes.map((n, idx) => ({
          id: n.id || `legacy_not_${idx}`,
          categoria: "Actualidad Climática",
          tipoFuente: "OFICIAL" as const,
          fuente: n.fuente || "Fuente no especificada",
          titular: n.titular,
          fechaPublicacion: n.fechaPublicacion || n.fecha || "Fecha no especificada",
          vigenciaFuente: n.periodoVigencia || null,
          proximaRevisionEditorial: "Por definir",
          estadoRevision: "Vigente" as const,
          imagen: "/images/boletin/campo.jpg",
          resumen: n.resumen,
          relevanciaAgro: n.relevanciaAgro || "En evaluación técnica.",
          enlaceOficial: n.enlaceOficial || "",
        }))
      : []);

  const noticiasAdicionales = todasNoticias.slice(4, 8);
  const imagenesPorId = resolverMapaImagenesNoticias(todasNoticias);

  return (
    <section className="hoja-a4 flex flex-col justify-between bg-card relative overflow-hidden select-none">
      {/* 1. Cabecera Interior */}
      <BoletinHeaderInterior
        pagina={5}
        totalPaginas={totalPaginas}
        edicion={edicionLabel}
        periodo={periodoLabel}
      />

      {/* 2. Cuerpo Central */}
      <div className="flex-1 flex flex-col justify-between py-2 space-y-3.5">
        {/* Título de Sección con Badge Circular "4" */}
        <div className="flex items-center gap-3 shrink-0">
          <span
            className="size-8 rounded-full flex items-center justify-center font-black text-white text-sm shrink-0 shadow-xs"
            style={{ backgroundColor: "#00C8FF" }}
          >
            4
          </span>
          <div>
            <h2
              className="text-lg print:text-base font-black tracking-tight"
              style={{
                color: "#003462",
                fontFamily: "var(--font-heading, 'Haptic', 'Outfit', sans-serif)",
              }}
            >
              Noticias del campo, productos y economía rural
            </h2>
            <p className="text-xs print:text-[10px] text-muted-foreground font-medium -mt-0.5">
              Cobertura sobre precios, cultivos, transporte, plagas y factores que impactan a nuestros clientes
            </p>
          </div>
        </div>

        {/* 3. Noticias adicionales (#5 a #8) */}
        {noticiasAdicionales.length > 0 && (
          <div
            className={`grid gap-3.5 flex-1 ${
              noticiasAdicionales.length === 1 ? "grid-cols-1" : "grid-cols-2"
            }`}
          >
            {noticiasAdicionales.map((noticia, idx) => (
              <BoletinNoticiaCard
                key={noticia.id}
                noticia={noticia}
                expanded={true}
                index={idx + 4}
                imagenResuelta={imagenesPorId.get(noticia.id)}
              />
            ))}
          </div>
        )}

        {/* 5. Directorio de Fuentes Oficiales y Sectoriales con logo */}
        <div
          className="rounded-xl border p-3.5 print:p-3 shrink-0 space-y-2.5 shadow-xs"
          style={{
            backgroundColor: "#F4F8FB",
            borderColor: "#CBE8F8",
          }}
        >
          <div className="flex items-center justify-between border-b pb-1.5 border-[#DCECF6]">
            <div className="flex items-center gap-2 text-xs print:text-[11px] font-black text-[#003462]">
              <Info className="size-3.5 text-[#0086B8]" />
              <span>Fuentes oficiales y medios especializados</span>
            </div>
            <span className="text-[9.5px] print:text-[8.5px] text-[#0086B8] font-semibold">
              Portales de consulta ciudadana
            </span>
          </div>

          <div className="grid grid-cols-6 gap-2.5 text-center">
            {[
              { nombre: "SENAMHI", dominio: "senamhi.gob.pe", url: "https://www.senamhi.gob.pe", logo: "/images/logos/senamhi.jpg", color: "#0284C7", sig: "S" },
              { nombre: "ENFEN", dominio: "enfen.gob.pe", url: "https://enfen.gob.pe", logo: "/images/logos/enfen.jpg", color: "#0369A1", sig: "E" },
              { nombre: "CENEPRED", dominio: "cenepred.gob.pe", url: "https://www.cenepred.gob.pe", logo: "/images/logos/cenepred.png", color: "#003462", sig: "C" },
              { nombre: "MIDAGRI", dominio: "gob.pe/midagri", url: "https://www.gob.pe/midagri", logo: "/images/logos/midagri.png", color: "#15803D", sig: "M" },
              { nombre: "INIA", dominio: "gob.pe/inia", url: "https://www.gob.pe/inia", logo: "/images/logos/inia.png", color: "#166534", sig: "I" },
              { nombre: "AGROPERÚ", dominio: "agroperu.pe", url: "https://www.agroperu.pe/informa/ediciones/", logo: "/images/logos/agroperu.png", color: "#B45309", sig: "A" },
            ].map((inst) => (
              <a
                key={inst.nombre}
                href={inst.url}
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-xl border bg-white border-[#DCE8F2] hover:border-[#0086B8] transition-colors shadow-2xs flex flex-col items-center gap-1"
              >
                <div className="h-9 w-full rounded-md flex items-center justify-center overflow-hidden bg-white px-1 shrink-0">
                  <img
                    src={inst.logo}
                    alt={`Logo ${inst.nombre}`}
                    className="max-h-8 max-w-full object-contain"
                    onError={(e) => {
                      const el = e.currentTarget;
                      el.style.display = "none";
                      const parent = el.parentElement;
                      if (parent) {
                        parent.style.backgroundColor = inst.color;
                        parent.innerHTML = `<span style="color:white;font-weight:900;font-size:11px;">${inst.sig}</span>`;
                      }
                    }}
                  />
                </div>
                <div className="text-[10.5px] font-black text-[#003462] leading-none">{inst.nombre}</div>
                <div className="text-[8px] text-slate-500 truncate w-full">{inst.dominio}</div>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* 6. Pie de Página */}
      <BoletinFooter
        pagina={5}
        totalPaginas={totalPaginas}
        periodo={periodoLabel}
      />
    </section>
  );
}

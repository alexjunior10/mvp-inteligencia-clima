import React from "react";
import { Sprout, AlertTriangle, ShieldCheck, CheckCircle2 } from "lucide-react";
import { BoletinHeaderInterior } from "./BoletinHeaderInterior";
import { BoletinFooter } from "./BoletinFooter";
import { FlorAndina } from "./FlorAndina";
import { GraficoDistribucionFenomeno } from "./BoletinGraficosSvg";
import type { Boletin } from "@/lib/boletines-store";
import type { RiskLevel } from "@/lib/climate-data";

interface Pagina4Props {
  boletin: Boletin;
  editable?: boolean;
  totalPaginas?: number;
}

/**
 * PÁGINA 4: IMPACTO AGROPECUARIO POR TERRITORIO
 * Matriz operativa de las 11 localidades piloto:
 * - 100% Determinista: Los niveles de riesgo provienen de ClimateRiskEngine.
 * - Cultivos, fenología y recomendaciones reales y respaldadas (sin textos ficticios).
 * - Legibilidad óptima de informe impreso: tipografía de 9.5-10pt, saltos de línea fluidos.
 * - Doble codificación visual en badges de riesgo (color + etiqueta explícita).
 */
export function Pagina4ImpactoAgro({ boletin, totalPaginas = 5 }: Pagina4Props) {
  const c = boletin.contenido;
  const v2 = c.v2?.pagina4Impacto;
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

  const filas =
    v2?.filasTerritoriales ??
    (c.radarTerritorial?.length
      ? c.radarTerritorial.map((r, idx) => ({
          localidadId: r.localidadId || `legacy_${idx}`,
          nombre: r.nombre,
          depto: r.region,
          oficina: r.oficina,
          fenomeno: (r.fenomeno === "Lluvias" || r.fenomeno === "Sequías" ? r.fenomeno : "Heladas") as
            | "Heladas"
            | "Lluvias"
            | "Sequías",
          nivelRiesgo: r.nivelRiesgo,
          exposicionFen: "No especificado" as const,
          indicadorFisico: r.indicador || "Sin indicador físico",
          fechaCritica: r.fechaCritica || "No especificada",
          cultivoSistema: "Sin dato registrado",
          etapaFenologica: undefined,
          recomendacionId: null,
          estadoAprobacionRecomendacion: "Pendiente de aprobacion" as const,
          recomendacionAprobada: null,
          narrativaRecomendacion: null,
          pautaFenVisita: null,
        }))
      : []);

  const pastillas = {
    cultivosClave: v2?.resumenPastillas?.cultivosClave || "Sin dato registrado",
    etapaPredominante: v2?.resumenPastillas?.etapaFenologica || "Sin dato registrado",
    focoAtencion: v2?.resumenPastillas?.focoAtencion || "Sin dato registrado",
    sectorPecuario: v2?.resumenPastillas?.sectorPecuario || "Sin dato registrado",
  };

  const directricesGenerales = v2?.pautasGenerales ?? [];

  // Badge de riesgo con doble codificación visual clara
  const getBadgeRiesgo = (nivel: RiskLevel) => {
    if (nivel === "Alto" || nivel === "Muy alto") {
      return (
        <span
          className="text-[10px] print:text-[9px] font-black px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 border shadow-2xs"
          style={{
            backgroundColor: "#FEE2E2",
            color: "#991B1B",
            borderColor: "#F87171",
          }}
        >
          <span className="size-1.5 rounded-full bg-rose-600 shrink-0" />
          Riesgo Alto
        </span>
      );
    }
    if (nivel === "Medio" || nivel === "Moderado") {
      return (
        <span
          className="text-[10px] print:text-[9px] font-black px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 border shadow-2xs"
          style={{
            backgroundColor: "#FEF3C7",
            color: "#92400E",
            borderColor: "#FBBF24",
          }}
        >
          <span className="size-1.5 rounded-full bg-amber-600 shrink-0" />
          Riesgo Medio
        </span>
      );
    }
    return (
      <span
        className="text-[10px] print:text-[9px] font-black px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 border shadow-2xs"
        style={{
          backgroundColor: "#DCFCE7",
          color: "#166534",
          borderColor: "#86EFAC",
        }}
      >
        <span className="size-1.5 rounded-full bg-emerald-600 shrink-0" />
        Riesgo Bajo
      </span>
    );
  };

  return (
    <section className="hoja-a4 flex flex-col justify-between bg-card relative overflow-hidden select-none">
      {/* 1. Cabecera Interior */}
      <BoletinHeaderInterior
        pagina={4}
        totalPaginas={totalPaginas}
        edicion={edicionLabel}
        periodo={periodoLabel}
      />

      {/* 2. Cuerpo Central con distribución armónica */}
      <div className="flex-1 flex flex-col justify-between py-1 space-y-2 min-h-0">
        {/* Título de Sección con Badge Circular "3" */}
        <div className="flex items-center gap-3 shrink-0">
          <span
            className="size-8 rounded-full flex items-center justify-center font-black text-white text-sm shrink-0 shadow-xs"
            style={{ backgroundColor: "#00C8FF" }}
          >
            3
          </span>
          <div>
            <h2
              className="text-lg print:text-base font-black tracking-tight"
              style={{
                color: "#003462",
                fontFamily: "var(--font-heading, 'Haptic', 'Outfit', sans-serif)",
              }}
            >
              Impacto en cultivos y ganadería por territorio
            </h2>
            <p className="text-xs print:text-[10px] text-muted-foreground font-medium -mt-0.5">
              Riesgos calculados por el motor determinístico, etapas fenológicas y recomendaciones aprobadas ({filas.length} localidades)
            </p>
          </div>
        </div>

        {/* 3. Resumen Agronómico + Distribución de Criticidad por Fenómeno */}
        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg p-2 bg-[#F4F8FB] border-l-2 border-[#003462]">
              <div className="text-[8.5px] text-[#5C5C58] font-bold uppercase tracking-wider">Cultivos clave</div>
              <div className="text-[11px] print:text-[10px] font-black text-[#003462] mt-0.5 leading-tight">{pastillas.cultivosClave}</div>
            </div>
            <div className="rounded-lg p-2 bg-[#F4F8FB] border-l-2 border-[#00C8FF]">
              <div className="text-[8.5px] text-[#5C5C58] font-bold uppercase tracking-wider">Cobertura priorizada</div>
              <div className="text-[11px] print:text-[10px] font-black text-[#003462] mt-0.5 leading-tight">{pastillas.etapaPredominante}</div>
            </div>
            <div className="rounded-lg p-2 bg-[#FEF2F2] border-l-2 border-[#DC2626]">
              <div className="text-[8.5px] text-[#991B1B] font-bold uppercase tracking-wider">Foco de atención</div>
              <div className="text-[11px] print:text-[10px] font-black text-[#991B1B] mt-0.5 leading-tight">{pastillas.focoAtencion}</div>
            </div>
            <div className="rounded-lg p-2 bg-[#F7F6F3] border-l-2 border-[#FFD000]">
              <div className="text-[8.5px] text-[#5C5C58] font-bold uppercase tracking-wider">Referencia ERA5</div>
              <div className="text-[11px] print:text-[10px] font-black text-[#003462] mt-0.5 leading-tight">{pastillas.sectorPecuario}</div>
            </div>
          </div>

          <div className="rounded-lg bg-[#F7F6F3] p-2.5 flex flex-col justify-between">
            <div className="text-[9px] font-bold uppercase tracking-wider text-[#003462] mb-1">
              Distribución de criticidad por fenómeno
            </div>
            <GraficoDistribucionFenomeno
              filas={filas}
              cobertura={c.v2?.metadatos?.cobertura}
            />
          </div>
        </div>

        {/* 4. Disponibilidad Territorial + Matriz Territorial Visual */}
        {(() => {
          const locEval = c.v2?.metadatos?.cobertura?.localidadesEvaluadas ?? [];
          const conDatos = locEval.filter((l) => l.estadoDato === "Disponible").length;
          const sinDatosList = locEval.filter((l) => l.estadoDato === "Sin datos");
          const noCalList = locEval.filter((l) => l.estadoDato === "No calibrado");
          if (locEval.length === 0) return null;
          return (
            <div className="rounded-lg bg-[#F4F8FB] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[9.5px] print:text-[8.5px] shrink-0">
              <span className="font-bold text-[#003462] tabular-nums">
                Disponibilidad territorial: {conDatos} con datos · {sinDatosList.length} Sin datos
                {noCalList.length > 0 ? ` · ${noCalList.length} No calibrado` : ""}
              </span>
              {sinDatosList.length > 0 && (
                <span className="text-[#5C5C58] truncate max-w-[64%]">
                  Sin datos: {sinDatosList.map((l) => l.nombre).join(", ")}
                </span>
              )}
            </div>
          );
        })()}

        {filas.length > 0 ? (
          <div className="flex-1 rounded-xl border border-[#EAEAEA] overflow-hidden bg-white flex flex-col justify-between">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr
                  className="text-[9px] print:text-[8px] font-black uppercase tracking-wider text-[#003462] border-b border-[#DCE8F2]"
                  style={{ backgroundColor: "#F4F8FB" }}
                >
                  <th className="py-1.5 px-2.5 w-[16%]">Localidad (Depto.)</th>
                  <th className="py-1.5 px-2 w-[23%]">Cultivos / Actividad</th>
                  <th className="py-1.5 px-2 w-[17%]">Etapa / Sistema</th>
                  <th className="py-1.5 px-2 w-[13%] text-center">Nivel de Riesgo</th>
                  <th className="py-1.5 px-2.5 w-[31%]">Estado de Recomendación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F1EF] text-[9.5px] print:text-[8.2px]">
                {filas.map((loc, idx) => {
                  const tieneAprobacion =
                    loc.estadoAprobacionRecomendacion === "Aprobada" &&
                    Boolean(loc.narrativaRecomendacion || loc.recomendacionAprobada);
                  const textoRecomendacion = tieneAprobacion
                    ? loc.narrativaRecomendacion || loc.recomendacionAprobada
                    : "Pendiente de validación técnica";

                  return (
                    <tr
                      key={`${loc.localidadId}-${loc.fenomeno}-${idx}`}
                      className={idx % 2 === 0 ? "bg-white" : "bg-[#FAFAFA]"}
                    >
                      <td className="py-1 px-2.5 font-extrabold text-[#111111] whitespace-nowrap">
                        {loc.nombre}
                        <span className="block text-[7.5px] font-semibold text-[#787774] uppercase tracking-wider">
                          {loc.depto} · {loc.fenomeno}
                        </span>
                      </td>
                      <td className="py-1 px-2 text-[#1F2328] font-medium leading-tight">
                        {loc.cultivoSistema}
                      </td>
                      <td className="py-1 px-2 text-[#5C5C58] font-medium leading-tight">
                        {loc.etapaFenologica || "N/D"}
                      </td>
                      <td className="py-1 px-2 text-center">{getBadgeRiesgo(loc.nivelRiesgo as RiskLevel)}</td>
                      <td className="py-1 px-2.5 leading-tight">
                        <span
                          className={`inline-block rounded-full px-1.5 py-0.2 text-[7.5px] font-bold uppercase tracking-wider mr-1.5 ${
                            tieneAprobacion
                              ? "bg-[#EAF7EF] text-[#1D6B3C]"
                              : "bg-[#FDF6DF] text-[#7D5A00]"
                          }`}
                        >
                          {tieneAprobacion ? "Aprobada" : "Pendiente"}
                        </span>
                        <span className={tieneAprobacion ? "text-[#1F2328]" : "text-[#7D5A00]"}>
                          {textoRecomendacion}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex-1 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 flex items-center justify-center text-center text-xs text-slate-500">
            Sin localidades territoriales registradas para este período.
          </div>
        )}

        {/* 5. Recuadro de Recomendaciones Prácticas */}
        <div
          className="rounded-xl p-3.5 print:p-3 border shrink-0 space-y-1.5 shadow-xs"
          style={{
            backgroundColor: "#F8FAFC",
            borderColor: "#E2E8F0",
          }}
        >
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <FlorAndina size={14} color="#00C8FF" />
            <span className="uppercase tracking-wider">Directrices Generales para Productores y Asesores</span>
          </div>
          {directricesGenerales.length > 0 ? (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs print:text-[10px] text-slate-700 leading-relaxed list-disc pl-4">
              {directricesGenerales.map((dir, idx) => (
                <li key={idx}>{dir}</li>
              ))}
            </ul>
          ) : (
            <div className="text-xs print:text-[10px] text-slate-500 italic">
              Sin directrices generales aprobadas registradas para este período.
            </div>
          )}
        </div>
      </div>

      {/* 6. Pie de Página */}
      <BoletinFooter
        pagina={4}
        totalPaginas={totalPaginas}
        periodo={periodoLabel}
      />
    </section>
  );
}

import React from "react";
import type {
  BoletinEstacionMapaV2,
  BoletinFilaTerritorialV2,
  CoberturaBoletinV2,
} from "@/lib/boletin-contract-v2";

const RISK_ORDER: Record<string, number> = {
  "Muy alto": 5,
  Alto: 4,
  Moderado: 3,
  Medio: 3,
  Bajo: 2,
  "Muy bajo": 1,
};

export function getRiskSemanticColor(nivel: string): {
  bar: string;
  bg: string;
  text: string;
  border: string;
  label: string;
} {
  if (nivel === "Muy alto") {
    return {
      bar: "#991B1B",
      bg: "#FEE2E2",
      text: "#991B1B",
      border: "#FCA5A5",
      label: "Muy alto",
    };
  }
  if (nivel === "Alto") {
    return {
      bar: "#DC2626",
      bg: "#FEF2F2",
      text: "#B91C1C",
      border: "#FECACA",
      label: "Alto",
    };
  }
  if (nivel === "Moderado" || nivel === "Medio") {
    return {
      bar: "#D97706",
      bg: "#FEF3C7",
      text: "#92400E",
      border: "#FCD34D",
      label: "Moderado",
    };
  }
  if (nivel === "Bajo" || nivel === "Muy bajo") {
    return {
      bar: "#16A34A",
      bg: "#DCFCE7",
      text: "#166534",
      border: "#86EFAC",
      label: nivel,
    };
  }
  return {
    bar: "#94A3B8",
    bg: "#F1F5F9",
    text: "#475569",
    border: "#CBD5E1",
    label: nivel || "Sin datos",
  };
}

/**
 * Gráfico SVG horizontal de cobertura territorial:
 * Localidades con datos disponibles vs Sin datos vs No calibrado.
 * Nunca convierte datos faltantes en cero.
 */
export function GraficoCoberturaDatos({
  cobertura,
}: {
  cobertura?: CoberturaBoletinV2 | undefined;
}) {
  const locs = cobertura?.localidadesEvaluadas ?? [];
  const total = cobertura?.totalEvaluadas ?? locs.length;
  if (total === 0) {
    return (
      <div className="text-[10px] text-[#787774] italic">
        Sin registro de cobertura territorial en contrato.
      </div>
    );
  }

  const disponibles = locs.filter((l) => l.estadoDato === "Disponible").length;
  const sinDatos = locs.filter((l) => l.estadoDato === "Sin datos").length;
  const noCalibrado = locs.filter((l) => l.estadoDato === "No calibrado").length;

  const pctDisp = Math.round((disponibles / total) * 100);
  const pctSin = Math.round((sinDatos / total) * 100);
  const pctNoCal = Math.max(0, 100 - pctDisp - pctSin);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[10px] print:text-[9px]">
        <span className="font-bold text-[#003462] uppercase tracking-wider">
          Cobertura de evaluación ({total} localidades)
        </span>
        <span className="text-[#5C5C58] font-semibold tabular-nums">
          {disponibles} con datos ({pctDisp}%) · {sinDatos} Sin datos
          {noCalibrado > 0 ? ` · ${noCalibrado} No calibrado` : ""}
        </span>
      </div>
      <svg
        viewBox="0 0 400 14"
        className="w-full h-3 rounded-full overflow-hidden"
        role="img"
        aria-label={`Cobertura: ${disponibles} disponibles, ${sinDatos} sin datos, ${noCalibrado} no calibradas`}
      >
        <rect x="0" y="0" width="400" height="14" fill="#EFEFED" rx="7" />
        {disponibles > 0 && (
          <rect
            x="0"
            y="0"
            width={(disponibles / total) * 400}
            height="14"
            fill="#003462"
          />
        )}
        {sinDatos > 0 && (
          <rect
            x={(disponibles / total) * 400}
            y="0"
            width={(sinDatos / total) * 400}
            height="14"
            fill="#CBD5E1"
          />
        )}
        {noCalibrado > 0 && (
          <rect
            x={((disponibles + sinDatos) / total) * 400}
            y="0"
            width={(noCalibrado / total) * 400}
            height="14"
            fill="#F59E0B"
          />
        )}
      </svg>
      <div className="flex items-center gap-4 text-[9px] text-[#5C5C58] tabular-nums">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#003462]" />
          Disponible: <strong>{disponibles}</strong> ({pctDisp}%)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#CBD5E1]" />
          Sin datos: <strong>{sinDatos}</strong> ({pctSin}%)
        </span>
        {noCalibrado > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#F59E0B]" />
            No calibrado: <strong>{noCalibrado}</strong> ({pctNoCal}%)
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Ranking visual de localidades con mayor criticidad (solo datos reales de filasTerritoriales).
 */
export function GraficoRankingCriticidad({
  filas,
  maxItems = 5,
}: {
  filas: BoletinFilaTerritorialV2[];
  maxItems?: number;
}) {
  const ordenadas = [...filas]
    .sort((a, b) => (RISK_ORDER[b.nivelRiesgo] ?? 0) - (RISK_ORDER[a.nivelRiesgo] ?? 0))
    .slice(0, maxItems);

  if (ordenadas.length === 0) {
    return (
      <div className="rounded-lg bg-[#F7F6F3] p-3 text-[10px] text-[#787774] italic">
        Sin localidades con evaluación de criticidad disponible.
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {ordenadas.map((item) => {
        const score = RISK_ORDER[item.nivelRiesgo] ?? 1;
        const widthPct = Math.max(20, (score / 5) * 100);
        const tone = getRiskSemanticColor(item.nivelRiesgo);
        return (
          <div key={`${item.localidadId}-${item.fenomeno}`} className="space-y-0.5">
            <div className="flex items-center justify-between text-[10px] print:text-[9px]">
              <span className="font-bold text-[#111111] truncate max-w-[58%]">
                {item.nombre}{" "}
                <span className="font-normal text-[#787774]">· {item.fenomeno}</span>
              </span>
              <span
                className="font-bold text-[9px] px-1.5 py-0.2 rounded-full tabular-nums"
                style={{ backgroundColor: tone.bg, color: tone.text }}
              >
                {tone.label} ({score}/5)
              </span>
            </div>
            <svg viewBox="0 0 240 6" className="w-full h-1.5 rounded-full overflow-hidden">
              <rect x="0" y="0" width="240" height="6" fill="#EFEFED" rx="3" />
              <rect
                x="0"
                y="0"
                width={(widthPct / 100) * 240}
                height="6"
                fill={tone.bar}
                rx="3"
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Distribución de criticidad por fenómeno (Heladas, Lluvias, Sequías) usando únicamente
 * registros comparables reales de filasTerritoriales y trazabilidadPorFenomeno.
 */
export function GraficoDistribucionFenomeno({
  filas,
  cobertura,
}: {
  filas: Array<Pick<BoletinFilaTerritorialV2, "fenomeno" | "nivelRiesgo">>;
  cobertura?: CoberturaBoletinV2 | undefined;
}) {
  const fenomenos: Array<{
    key: "Heladas" | "Lluvias" | "Sequías";
    traceKey: "Heladas" | "Lluvias" | "Sequias";
  }> = [
    { key: "Heladas", traceKey: "Heladas" },
    { key: "Lluvias", traceKey: "Lluvias" },
    { key: "Sequías", traceKey: "Sequias" },
  ];

  return (
    <div className="space-y-2">
      {fenomenos.map(({ key, traceKey }) => {
        const rows = filas.filter((f) => f.fenomeno === key);
        const evaluadas = cobertura?.trazabilidadPorFenomeno?.[traceKey]?.evaluadas ?? rows.length;
        const muyAlto = rows.filter((r) => r.nivelRiesgo === "Muy alto").length;
        const alto = rows.filter((r) => r.nivelRiesgo === "Alto").length;
        const moderado = rows.filter(
          (r) => r.nivelRiesgo === "Moderado" || r.nivelRiesgo === "Medio",
        ).length;
        const bajo = rows.filter(
          (r) => r.nivelRiesgo === "Bajo" || r.nivelRiesgo === "Muy bajo",
        ).length;
        const totalRows = rows.length;

        return (
          <div key={key} className="space-y-0.5">
            <div className="flex items-center justify-between text-[10px] print:text-[9px]">
              <span className="font-bold text-[#003462]">{key}</span>
              <span className="text-[9px] text-[#5C5C58] tabular-nums">
                {totalRows > 0
                  ? `${totalRows} priorizadas de ${evaluadas} evaluadas`
                  : `${evaluadas} evaluadas · Sin datos comparables`}
              </span>
            </div>
            {totalRows > 0 ? (
              <svg viewBox="0 0 240 10" className="w-full h-2.5 rounded-full overflow-hidden">
                <rect x="0" y="0" width="240" height="10" fill="#EFEFED" rx="5" />
                {muyAlto > 0 && (
                  <rect x="0" y="0" width={(muyAlto / totalRows) * 240} height="10" fill="#991B1B" />
                )}
                {alto > 0 && (
                  <rect
                    x={(muyAlto / totalRows) * 240}
                    y="0"
                    width={(alto / totalRows) * 240}
                    height="10"
                    fill="#DC2626"
                  />
                )}
                {moderado > 0 && (
                  <rect
                    x={((muyAlto + alto) / totalRows) * 240}
                    y="0"
                    width={(moderado / totalRows) * 240}
                    height="10"
                    fill="#D97706"
                  />
                )}
                {bajo > 0 && (
                  <rect
                    x={((muyAlto + alto + moderado) / totalRows) * 240}
                    y="0"
                    width={(bajo / totalRows) * 240}
                    height="10"
                    fill="#16A34A"
                  />
                )}
              </svg>
            ) : (
              <div className="h-2.5 w-full rounded-full bg-[#F1F1EF] border border-dashed border-[#D6D6D3]" />
            )}
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[8.5px] text-[#5C5C58]">
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-[#991B1B]" /> Muy alto
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-[#DC2626]" /> Alto
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-[#D97706]" /> Moderado
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-[#16A34A]" /> Bajo
        </span>
      </div>
    </div>
  );
}

/**
 * Gráficos SVG de barras horizontales para Página 3:
 * - Precipitación acumulada (mm, solo estaciones con ppt14dMm !== null)
 * - Temperatura mínima (°C, solo estaciones con tmin14d !== null, soporta negativos)
 * Nunca convierte datos faltantes en 0.
 */
export function GraficoBarrasPrecipitacion({
  estaciones,
  horizonteDias,
  maxItems = 6,
}: {
  estaciones: BoletinEstacionMapaV2[];
  horizonteDias?: number | undefined;
  maxItems?: number;
}) {
  const conDato = estaciones
    .filter((e): e is BoletinEstacionMapaV2 & { ppt14dMm: number } => e.ppt14dMm !== null)
    .sort((a, b) => b.ppt14dMm - a.ppt14dMm);
  const sinDatoCount = estaciones.length - conDato.length;
  const top = conDato.slice(0, maxItems);

  if (top.length === 0) {
    return (
      <div className="rounded-lg bg-[#F7F6F3] p-3 text-[10px] text-[#787774] italic">
        Sin registros de precipitación acumulada disponibles (Open-Meteo).
      </div>
    );
  }

  const maxVal = Math.max(...top.map((e) => e.ppt14dMm), 1);

  return (
    <div className="rounded-xl bg-[#F7F6F3] p-2.5 space-y-1.5">
      <div className="flex items-center justify-between text-[10px] print:text-[9px]">
        <span className="font-bold text-[#003462]">
          Mayores acumulados de lluvia ({horizonteDias ? `${horizonteDias}d` : "14d"}, mm)
        </span>
        <span className="text-[8.5px] text-[#787774] tabular-nums">
          {conDato.length} con dato · {sinDatoCount} N/D
        </span>
      </div>
      <svg
        viewBox={`0 0 330 ${top.length * 18 + 4}`}
        className="w-full"
        role="img"
        aria-label="Gráfico de barras de precipitación acumulada en milímetros"
      >
        {top.map((est, i) => {
          const y = i * 18 + 2;
          const barW = Math.max(4, (est.ppt14dMm / maxVal) * 165);
          const color = est.ppt14dMm >= 100 ? "#003462" : "#0086B8";
          return (
            <g key={est.localidadId} transform={`translate(0, ${y})`}>
              <text x="0" y="10" className="text-[8.5px] font-semibold fill-[#111111]">
                {est.nombre.slice(0, 14)}
              </text>
              <rect x="92" y="2" width="165" height="10" rx="3" fill="#E5E7EB" />
              <rect x="92" y="2" width={barW} height="10" rx="3" fill={color} />
              <text
                x="263"
                y="10"
                className="text-[8.5px] font-bold fill-[#003462]"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {est.ppt14dMm.toFixed(1)} mm
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function GraficoBarrasTemperaturaMinima({
  estaciones,
  horizonteDias,
  maxItems = 6,
}: {
  estaciones: BoletinEstacionMapaV2[];
  horizonteDias?: number | undefined;
  maxItems?: number;
}) {
  const conDato = estaciones
    .filter((e): e is BoletinEstacionMapaV2 & { tmin14d: number } => e.tmin14d !== null)
    .sort((a, b) => a.tmin14d - b.tmin14d);
  const sinDatoCount = estaciones.length - conDato.length;
  const lowest = conDato.slice(0, maxItems);

  if (lowest.length === 0) {
    return (
      <div className="rounded-lg bg-[#F7F6F3] p-3 text-[10px] text-[#787774] italic">
        Sin registros de temperatura mínima disponibles (Open-Meteo).
      </div>
    );
  }

  const minVal = Math.min(...lowest.map((e) => e.tmin14d), -2);
  const maxVal = Math.max(...lowest.map((e) => e.tmin14d), 10);
  const span = Math.max(maxVal - minVal, 1);
  const trackX = 92;
  const trackW = 165;
  const zeroX = trackX + ((0 - minVal) / span) * trackW;

  return (
    <div className="rounded-xl bg-[#F7F6F3] p-2.5 space-y-1.5">
      <div className="flex items-center justify-between text-[10px] print:text-[9px]">
        <span className="font-bold text-[#003462]">
          Menores temperaturas mínimas ({horizonteDias ? `${horizonteDias}d` : "14d"}, °C)
        </span>
        <span className="text-[8.5px] text-[#787774] tabular-nums">
          {conDato.length} con dato · {sinDatoCount} N/D
        </span>
      </div>
      <svg
        viewBox={`0 0 330 ${lowest.length * 18 + 10}`}
        className="w-full"
        role="img"
        aria-label="Gráfico de barras de temperatura mínima en grados Celsius"
      >
        {/* Línea de referencia 0 °C */}
        <line
          x1={zeroX}
          y1="0"
          x2={zeroX}
          y2={lowest.length * 18 + 2}
          stroke="#0284C7"
          strokeWidth="0.9"
          strokeDasharray="2 2"
        />
        {lowest.map((est, i) => {
          const y = i * 18 + 2;
          const valX = trackX + ((est.tmin14d - minVal) / span) * trackW;
          const barX = Math.min(zeroX, valX);
          const barW = Math.max(4, Math.abs(valX - zeroX));
          const color =
            est.tmin14d < 0 ? "#BE123C" : est.tmin14d < 5 ? "#0284C7" : "#D97706";
          return (
            <g key={est.localidadId} transform={`translate(0, ${y})`}>
              <text x="0" y="10" className="text-[8.5px] font-semibold fill-[#111111]">
                {est.nombre.slice(0, 14)}
              </text>
              <rect x={trackX} y="2" width={trackW} height="10" rx="3" fill="#E5E7EB" />
              <rect x={barX} y="2" width={barW} height="10" rx="3" fill={color} />
              <text
                x="263"
                y="10"
                className="text-[8.5px] font-bold"
                fill={est.tmin14d < 0 ? "#BE123C" : "#003462"}
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {est.tmin14d.toFixed(1)} °C
              </text>
            </g>
          );
        })}
        <text
          x={zeroX}
          y={lowest.length * 18 + 9}
          textAnchor="middle"
          className="text-[7px] font-bold fill-[#0284C7]"
        >
          0 °C
        </text>
      </svg>
    </div>
  );
}

import React from "react";
import { LogoCajaLosAndes } from "./LogoCajaLosAndes";

interface HeaderInteriorProps {
  pagina: number; // 2, 3, 4, 5
  totalPaginas?: number; // 5
  periodo: string;
  edicion: string;
  fechaEmision?: string;
}

/**
 * Cabecera Editorial Interior Unificada para Páginas 2, 3, 4 y 5
 * Aplica el sistema editorial de la referencia visual:
 * - Logo oficial a la izquierda.
 * - Nombre ANDES CLIMA y subtítulo al centro.
 * - Foliación y período a la derecha con contraste óptimo.
 */
export function BoletinHeaderInterior({
  pagina,
  totalPaginas = 5,
  periodo,
  edicion,
  fechaEmision,
}: HeaderInteriorProps) {
  return (
    <header className="interior-header border-b border-[#EAEAEA] pb-2.5 mb-3 select-none">
      <div className="h-[3px] w-full flex mb-2.5 rounded-full overflow-hidden">
        <div className="w-[70%] bg-[#003462]" />
        <div className="w-[30%] bg-[#00C8FF]" />
      </div>
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <LogoCajaLosAndes variant="horizontal" color="azul" height={22} />
        </div>

        <div className="text-center">
          <h2
            className="text-sm font-extrabold tracking-tight"
            style={{
              color: "#003462",
              fontFamily: "var(--font-heading, 'Haptic', 'Plus Jakarta Sans', sans-serif)",
            }}
          >
            ANDES CLIMA
          </h2>
          <p className="text-[9px] text-[#787774] font-medium -mt-0.5">
            Boletín Agroclimático Quincenal
          </p>
        </div>

        <div className="text-right">
          <div className="flex items-center justify-end gap-1.5">
            <span className="font-bold text-[11px] tabular-nums" style={{ color: "#003462" }}>
              {edicion}
            </span>
            <span className="text-[#C7C6C0]">·</span>
            <span className="text-[10px] text-[#5C5C58] font-medium">{periodo}</span>
          </div>
          <div className="text-[9px] text-[#787774] tabular-nums">
            Página <strong className="text-[#111111]">{pagina}</strong> de {totalPaginas}
          </div>
        </div>
      </div>
    </header>
  );
}

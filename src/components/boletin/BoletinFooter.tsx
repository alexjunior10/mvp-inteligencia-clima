import React from "react";
import { FlorAndina } from "./FlorAndina";

interface FooterProps {
  pagina: number;
  totalPaginas?: number;
  periodo?: string;
  edicion?: string;
}

/**
 * Pie de Página Institucional Unificado
 * Presente al pie de las 5 páginas A4:
 * "Caja Los Andes | Impulsando el desarrollo de las familias peruanas" + Folio X/5
 */
export function BoletinFooter({
  pagina,
  totalPaginas = 5,
  periodo,
  edicion,
}: FooterProps) {
  return (
    <footer className="hoja-footer mt-auto pt-2 border-t border-[#EAEAEA] flex items-center justify-between text-[9px] text-[#5C5C58] select-none shrink-0">
      <div className="flex items-center gap-1.5">
        <FlorAndina size={10} color="#00C8FF" />
        <strong style={{ color: "#003462" }}>
          Caja Los Andes
        </strong>
        <span className="opacity-40">|</span>
        <span className="font-normal text-[#787774]">
          Impulsando el desarrollo de las familias peruanas
        </span>
      </div>

      <div className="flex items-center gap-3">
        {periodo && (
          <span className="text-[8.5px] text-[#787774]">
            ANDES CLIMA · {periodo}
          </span>
        )}
        <span
          className="font-bold px-2 py-0.5 rounded text-[9.5px] tabular-nums"
          style={{
            backgroundColor: "rgba(0, 200, 255, 0.14)",
            color: "#003462",
          }}
        >
          {pagina}/{totalPaginas}
        </span>
      </div>
    </footer>
  );
}

import React from "react";

interface FlorAndinaProps {
  color?: string;
  size?: number;
  className?: string;
}

/**
 * Recurso Gráfico Oficial de Caja Los Andes: Flor Andina de 4 Pétalos
 * Inspirada en la iconografía textil andina tradicional.
 * Se utiliza como acento visual sobrio en llamadas de atención y pautas agronómicas.
 */
export function FlorAndina({
  color = "#FFD000", // Amarillo Los Andes por defecto
  size = 14,
  className = "",
}: FlorAndinaProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill="currentColor"
      style={{ color }}
      className={`inline-block shrink-0 ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* 4 rombos geométricos formando la Flor Andina oficial de Caja Los Andes */}
      {/* Pétalo Superior */}
      <polygon points="50,4 66,28 50,44 34,28" />
      {/* Pétalo Derecho */}
      <polygon points="96,50 72,66 56,50 72,34" />
      {/* Pétalo Inferior */}
      <polygon points="50,96 34,72 50,56 66,72" />
      {/* Pétalo Izquierdo */}
      <polygon points="4,50 28,34 44,50 28,66" />
    </svg>
  );
}

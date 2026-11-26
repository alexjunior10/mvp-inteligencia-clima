import React from "react";

interface TramaAndinaProps {
  color?: string;
  opacity?: number;
  className?: string;
  height?: number;
  variant?: "banda" | "fondo" | "romboide";
}

/**
 * TRAMA GRÁFICA INSTITUCIONAL CAJA LOS ANDES
 * Basada en la iconografía textil tradicional andina de rombos entrelazados y flor andina.
 * Proporciona el arraigo territorial y acabado editorial profesional requerido por el manual de marca.
 */
export function TramaAndina({
  color = "#00C8FF",
  opacity = 0.12,
  className = "",
  height = 16,
  variant = "banda",
}: TramaAndinaProps) {
  if (variant === "fondo") {
    return (
      <svg
        className={`w-full h-full pointer-events-none select-none ${className}`}
        xmlns="http://www.w3.org/2000/svg"
        style={{ opacity }}
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="trama-andina-pattern"
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            {/* Rombo central */}
            <polygon
              points="16,4 28,16 16,28 4,16"
              fill="none"
              stroke={color}
              strokeWidth="1.2"
            />
            {/* Flor andina interna */}
            <polygon points="16,10 22,16 16,22 10,16" fill={color} />
            {/* Puntos en las esquinas */}
            <circle cx="0" cy="0" r="1.5" fill={color} />
            <circle cx="32" cy="0" r="1.5" fill={color} />
            <circle cx="0" cy="32" r="1.5" fill={color} />
            <circle cx="32" cy="32" r="1.5" fill={color} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#trama-andina-pattern)" />
      </svg>
    );
  }

  // Variante "banda" (guarda textil horizontal para cabeceras y separadores)
  return (
    <svg
      viewBox="0 0 400 16"
      preserveAspectRatio="none"
      className={`w-full pointer-events-none select-none ${className}`}
      style={{ height: `${height}px`, opacity }}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="guarda-andina"
          width="40"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          {/* Rombo mayor */}
          <polygon
            points="20,1 35,8 20,15 5,8"
            fill="none"
            stroke={color}
            strokeWidth="1.2"
          />
          {/* Rombo interior */}
          <polygon points="20,4 27,8 20,12 13,8" fill={color} />
          {/* Triángulos laterales de ensamble */}
          <polygon points="0,0 4,8 0,16" fill={color} />
          <polygon points="40,0 36,8 40,16" fill={color} />
        </pattern>
      </defs>
      <rect width="100%" height="16" fill="url(#guarda-andina)" />
    </svg>
  );
}

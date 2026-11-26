import React from "react";

interface LogoProps {
  variant?: "horizontal" | "vertical" | "isotype";
  color?: "celeste" | "azul" | "blanco";
  className?: string;
  height?: number;
}

/**
 * Logotipo Oficial de Caja Los Andes
 * Basado estrictamente en las directrices del Manual de Marca (páginas 6 a 12):
 * - Isotipo: Letra "A" geométrica con corte de cordillera en el travesaño.
 * - Versión Horizontal: Isotipo + Barra separadora + "LOS ANDES".
 * - Versión Vertical: Isotipo "A" prominente + "LOS ANDES" centrado inferior.
 * - Colores Oficiales: Celeste Los Andes (#00C8FF) y Azul Oscuro (#003462).
 */
export function LogoCajaLosAndes({
  variant = "horizontal",
  color = "azul",
  className = "",
  height = 36,
}: LogoProps) {
  const fillHex =
    color === "celeste"
      ? "#00C8FF"
      : color === "blanco"
      ? "#FFFFFF"
      : "#003462";

  // Isotipo "A" con corte de cordillera
  const IsotipoA = (
    <svg
      viewBox="0 0 100 90"
      className="inline-block shrink-0"
      style={{ height: `${height}px`, width: `${(height * 100) / 90}px` }}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Isotipo Caja Los Andes"
    >
      {/* Silueta exterior de la letra A */}
      <path
        d="M34.5 4.5 C36.2 1.5 39.5 0 43.0 0 L57.0 0 C60.5 0 63.8 1.5 65.5 4.5 L98.5 75.5 C100.5 80.0 97.2 85.0 92.0 85.0 L76.0 85.0 C72.5 85.0 69.5 83.0 68.0 80.0 L57.5 56.0 L42.5 56.0 L32.0 80.0 C30.5 83.0 27.5 85.0 24.0 85.0 L8.0 85.0 C2.8 85.0 -0.5 80.0 1.5 75.5 Z"
        fill={fillHex}
      />
      {/* Corte interno de cordillera andina (pico estilizado) */}
      <path
        d="M50 17 L62 44 L54 44 L49.5 35 L45 44 L38 44 Z"
        fill={color === "blanco" ? "#00C8FF" : "#FFFFFF"}
      />
    </svg>
  );

  if (variant === "isotype") {
    return <div className={`inline-flex items-center ${className}`}>{IsotipoA}</div>;
  }

  if (variant === "vertical") {
    return (
      <div className={`inline-flex flex-col items-center select-none ${className}`}>
        {IsotipoA}
        <span
          className="mt-1 font-bold tracking-tight text-center leading-none"
          style={{
            color: fillHex,
            fontFamily: "var(--font-heading, 'Haptic', 'Outfit', sans-serif)",
            fontSize: `${height * 0.42}px`,
            letterSpacing: "0.04em",
          }}
        >
          LOS ANDES
        </span>
      </div>
    );
  }

  // Horizontal por defecto
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {IsotipoA}
      <div
        className="w-[1.5px] rounded-full opacity-30 self-stretch my-1"
        style={{ backgroundColor: fillHex }}
      />
      <div className="flex flex-col justify-center leading-none">
        <span
          className="text-[10px] font-semibold tracking-wider uppercase opacity-80"
          style={{
            color: fillHex,
            fontFamily: "var(--font-sans, 'Haptic', 'Inter', sans-serif)",
          }}
        >
          Caja
        </span>
        <span
          className="font-bold tracking-tight uppercase"
          style={{
            color: fillHex,
            fontFamily: "var(--font-heading, 'Haptic', 'Outfit', sans-serif)",
            fontSize: `${height * 0.48}px`,
            letterSpacing: "0.03em",
          }}
        >
          LOS ANDES
        </span>
      </div>
    </div>
  );
}

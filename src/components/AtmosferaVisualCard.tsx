import React from "react";

interface AtmosferaVisualCardProps {
  fenomeno?: string | null;
  nivel?: string | null;
  className?: string;
  /** "compact" = microescena SVG original; "photo" = imagen contextual realista (Fase 3B final) */
  variant?: "compact" | "photo";
}

/**
 * Escenas fotográficas contextuales/ilustrativas (NO son evidencia meteorológica).
 * Paisajes rurales andinos sin personas protagonistas.
 */
const ESCENAS_FOTO = {
  lluvia: "/images/escenas/lluvia-intensa.jpg",
  helada: "/images/escenas/helada.jpg",
  estable: "/images/escenas/clima-estable.jpg",
} as const;

function EscenaFotografica({
  fenomeno,
  nivel,
  className = "",
}: {
  fenomeno?: string | null;
  nivel?: string | null;
  className?: string;
}) {
  const fen = (fenomeno || "").toLowerCase();
  const esHelada = fen.includes("helada");
  const esLluvia = fen.includes("lluvia");
  const n = nivel || "Sin datos";
  const relevante = n === "Muy alto" || n === "Alto" || n === "Moderado" || n === "Medio";

  const src = relevante && esLluvia ? ESCENAS_FOTO.lluvia : relevante && esHelada ? ESCENAS_FOTO.helada : ESCENAS_FOTO.estable;

  const etiqueta = esLluvia
    ? n === "Muy alto"
      ? "Lluvia muy intensa"
      : n === "Alto"
      ? "Lluvia intensa"
      : relevante
      ? "Lluvia moderada"
      : "Clima estable"
    : esHelada
    ? n === "Muy alto"
      ? "Helada severa"
      : n === "Alto"
      ? "Helada fuerte"
      : relevante
      ? "Mañana fría"
      : "Clima estable"
    : "Clima estable";

  const lluviaDensa = esLluvia && (n === "Muy alto" || n === "Alto");
  const gotas = lluviaDensa
    ? ["6%", "14%", "22%", "31%", "39%", "47%", "55%", "63%", "71%", "79%", "87%", "94%"]
    : esLluvia && relevante
    ? ["12%", "34%", "56%", "78%"]
    : [];

  return (
    <div
      className={`relative w-full h-full min-h-[150px] rounded-xl overflow-hidden border border-border/60 shadow-xs select-none bg-slate-900 ${className}`}
      aria-label={`Imagen ilustrativa: ${etiqueta} en paisaje rural andino`}
    >
      <img
        src={src}
        alt={`Imagen ilustrativa de ${etiqueta.toLowerCase()} en zona rural andina`}
        className="absolute inset-0 size-full object-cover"
        loading="lazy"
        draggable={false}
      />
      {/* Oscurecimiento sutil para legibilidad de la etiqueta */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

      {/* Microanimación de lluvia sobre la fotografía */}
      {gotas.length > 0 && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {gotas.map((left, i) => (
            <span
              key={i}
              className={`${lluviaDensa ? "anim-rain-fast" : "anim-rain-slow"} absolute top-0 w-px rounded-full bg-gradient-to-b from-white/80 via-sky-100/60 to-transparent`}
              style={{ left, height: lluviaDensa ? "26px" : "16px", animationDelay: `${(i * 0.13) % 0.6}s` }}
            />
          ))}
        </div>
      )}

      {/* Bruma helada sobre la fotografía */}
      {esHelada && relevante && (
        <div className="anim-mist-drift absolute bottom-0 inset-x-0 h-12 bg-gradient-to-t from-cyan-100/25 to-transparent pointer-events-none" />
      )}

      {/* Aclaración: imagen contextual, no evidencia */}
      <span className="absolute top-1.5 right-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[8.5px] font-medium text-white/85 backdrop-blur-xs">
        Imagen ilustrativa
      </span>
      <span className="absolute bottom-1.5 left-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
        {etiqueta}
      </span>
    </div>
  );
}

/**
 * AtmosferaVisualCard — FASE 3A
 * Biblioteca visual reutilizable de microescenas atmosféricas para el ADN.
 * Conecta: Fenómeno + Nivel de Riesgo -> Recurso visual escénico realista con microanimación sutil.
 * 
 * Reglas de diseño institucional:
 * - Ocupa entre el 35% y 42% del área visual de la tarjeta.
 * - Sin personas reconocibles, sin números de predicción, sin logos ni textos engañosos.
 * - Respeta estrictamente prefers-reduced-motion a nivel CSS.
 * - Diferenciación visual no solo por color sino por textura, atmósfera y dinámica.
 */
export function AtmosferaVisualCard({
  fenomeno = "Lluvias",
  nivel = "Muy alto",
  className = "",
  variant = "compact",
}: AtmosferaVisualCardProps) {
  if (variant === "photo") {
    return <EscenaFotografica fenomeno={fenomeno} nivel={nivel} className={className} />;
  }

  const fenNorm = (fenomeno || "Lluvias").toLowerCase();
  const esHelada = fenNorm.includes("helada");
  const esViento = fenNorm.includes("viento");
  const esLluvia = !esHelada && !esViento;

  // Normalización del nivel
  const nivelNorm = nivel || "Moderado";
  const esMuyAlto = nivelNorm === "Muy alto";
  const esAlto = nivelNorm === "Alto";
  const esModerado = nivelNorm === "Moderado" || nivelNorm === "Medio";
  const esBajo = nivelNorm === "Bajo";
  const esMuyBajo = nivelNorm === "Muy bajo" || nivelNorm === "Sin datos";

  // ==========================================
  // 1. ESCENARIO DE LLUVIAS (5 ESTADOS VISUALES)
  // ==========================================
  if (esLluvia) {
    if (esMuyAlto) {
      return (
        <div
          className={`relative w-28 sm:w-36 h-24 sm:h-28 rounded-lg overflow-hidden shrink-0 border border-slate-700/60 shadow-xs select-none ${className}`}
          aria-label="Escena visual: Lluvias muy intensas en cordillera andina"
        >
          {/* Fondo cielo tormentoso andino oscuro */}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950" />

          {/* Siluetas de montañas andinas en la bruma */}
          <svg className="absolute inset-0 size-full" viewBox="0 0 144 112" preserveAspectRatio="none">
            {/* Montañas lejanas */}
            <path d="M0 68 L24 48 L60 72 L96 36 L130 64 L144 54 L144 112 L0 112 Z" fill="#1e293b" opacity="0.65" />
            {/* Nubes bajas de tormenta cargadas */}
            <path d="M-10 24 Q30 8 70 20 Q110 5 155 22 L155 0 L-10 0 Z" fill="#0f172a" opacity="0.85" />
            <path d="M-10 38 Q45 18 90 32 Q130 18 160 36 L160 0 L-10 0 Z" fill="#1e1b4b" opacity="0.55" />
            {/* Cordillera cercana en penumbra */}
            <path d="M0 86 L36 68 L78 90 L114 62 L144 80 L144 112 L0 112 Z" fill="#090d16" opacity="0.95" />
          </svg>

          {/* Microanimación de lluvia muy intensa (gotas densas y veloces) */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[
              { left: "10%", delay: "0.05s", h: "18px" },
              { left: "22%", delay: "0.22s", h: "22px" },
              { left: "35%", delay: "0.10s", h: "20px" },
              { left: "48%", delay: "0.38s", h: "24px" },
              { left: "58%", delay: "0.18s", h: "19px" },
              { left: "70%", delay: "0.45s", h: "23px" },
              { left: "82%", delay: "0.12s", h: "21px" },
              { left: "92%", delay: "0.30s", h: "25px" },
              { left: "16%", delay: "0.50s", h: "17px" },
              { left: "64%", delay: "0.08s", h: "22px" },
              { left: "42%", delay: "0.28s", h: "20px" },
            ].map((drop, i) => (
              <span
                key={i}
                className="anim-rain-fast absolute top-0 w-0.5 rounded-full bg-gradient-to-b from-sky-300 via-sky-200 to-transparent opacity-85"
                style={{
                  left: drop.left,
                  height: drop.h,
                  animationDelay: drop.delay,
                }}
              />
            ))}
          </div>

          {/* Etiqueta escénica discreta */}
          <div className="absolute bottom-1 right-1 z-10 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-xs text-[9px] font-bold text-sky-200 tracking-tight">
            Lluvia muy intensa
          </div>
        </div>
      );
    }

    if (esAlto) {
      return (
        <div
          className={`relative w-28 sm:w-36 h-24 sm:h-28 rounded-lg overflow-hidden shrink-0 border border-slate-700/60 shadow-xs select-none ${className}`}
          aria-label="Escena visual: Lluvia intensa en paisaje andino"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-950" />
          <svg className="absolute inset-0 size-full" viewBox="0 0 144 112" preserveAspectRatio="none">
            <path d="M0 64 L30 46 L70 70 L105 40 L144 60 L144 112 L0 112 Z" fill="#334155" opacity="0.6" />
            <path d="M-10 28 Q40 12 85 24 Q125 10 155 26 L155 0 L-10 0 Z" fill="#1e293b" opacity="0.8" />
            <path d="M0 82 L42 66 L84 86 L120 62 L144 76 L144 112 L0 112 Z" fill="#0f172a" opacity="0.9" />
          </svg>

          {/* Microanimación de lluvia fuerte (velocidad moderada) */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[
              { left: "14%", delay: "0.10s", h: "16px" },
              { left: "28%", delay: "0.35s", h: "18px" },
              { left: "45%", delay: "0.15s", h: "17px" },
              { left: "62%", delay: "0.45s", h: "19px" },
              { left: "78%", delay: "0.20s", h: "16px" },
              { left: "88%", delay: "0.60s", h: "18px" },
              { left: "36%", delay: "0.50s", h: "15px" },
            ].map((drop, i) => (
              <span
                key={i}
                className="anim-rain-medium absolute top-0 w-0.5 rounded-full bg-gradient-to-b from-sky-300 via-sky-200 to-transparent opacity-80"
                style={{
                  left: drop.left,
                  height: drop.h,
                  animationDelay: drop.delay,
                }}
              />
            ))}
          </div>

          <div className="absolute bottom-1 right-1 z-10 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-xs text-[9px] font-bold text-sky-200 tracking-tight">
            Lluvia intensa
          </div>
        </div>
      );
    }

    if (esModerado) {
      return (
        <div
          className={`relative w-28 sm:w-36 h-24 sm:h-28 rounded-lg overflow-hidden shrink-0 border border-slate-700/50 shadow-xs select-none ${className}`}
          aria-label="Escena visual: Lluvia moderada y ambiente húmedo"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-slate-800 via-slate-750 to-slate-900" />
          <svg className="absolute inset-0 size-full" viewBox="0 0 144 112" preserveAspectRatio="none">
            <path d="M0 60 L35 44 L80 66 L115 42 L144 58 L144 112 L0 112 Z" fill="#475569" opacity="0.55" />
            <path d="M-10 24 Q45 14 90 22 Q130 14 155 24 L155 0 L-10 0 Z" fill="#334155" opacity="0.75" />
            <path d="M0 80 L45 64 L90 82 L125 60 L144 74 L144 112 L0 112 Z" fill="#1e293b" opacity="0.85" />
          </svg>

          {/* Lluvia ligera espaciada */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[
              { left: "20%", delay: "0.2s", h: "12px" },
              { left: "45%", delay: "0.6s", h: "14px" },
              { left: "70%", delay: "0.4s", h: "13px" },
              { left: "85%", delay: "0.9s", h: "12px" },
            ].map((drop, i) => (
              <span
                key={i}
                className="anim-rain-slow absolute top-0 w-0.5 rounded-full bg-gradient-to-b from-sky-200 via-sky-100 to-transparent opacity-70"
                style={{
                  left: drop.left,
                  height: drop.h,
                  animationDelay: drop.delay,
                }}
              />
            ))}
          </div>

          <div className="absolute bottom-1 right-1 z-10 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[9px] font-bold text-amber-200 tracking-tight">
            Lluvia moderada
          </div>
        </div>
      );
    }

    if (esBajo) {
      return (
        <div
          className={`relative w-28 sm:w-36 h-24 sm:h-28 rounded-lg overflow-hidden shrink-0 border border-slate-700/40 shadow-xs select-none ${className}`}
          aria-label="Escena visual: Lluvia ligera y cielo parcialmente nublado"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-slate-700 via-sky-900 to-slate-850" />
          <svg className="absolute inset-0 size-full" viewBox="0 0 144 112" preserveAspectRatio="none">
            <path d="M0 58 L38 42 L82 64 L120 40 L144 56 L144 112 L0 112 Z" fill="#64748b" opacity="0.5" />
            <path d="M-10 20 Q50 10 95 18 Q135 10 155 20 L155 0 L-10 0 Z" fill="#475569" opacity="0.6" />
            <path d="M0 78 L48 62 L94 80 L130 58 L144 72 L144 112 L0 112 Z" fill="#334155" opacity="0.8" />
          </svg>

          {/* Drizzle muy sutil */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <span
              className="anim-rain-slow absolute top-0 w-0.5 rounded-full bg-sky-200/60"
              style={{ left: "30%", height: "10px", animationDelay: "0.3s" }}
            />
            <span
              className="anim-rain-slow absolute top-0 w-0.5 rounded-full bg-sky-200/60"
              style={{ left: "75%", height: "11px", animationDelay: "1.0s" }}
            />
          </div>

          <div className="absolute bottom-1 right-1 z-10 px-1.5 py-0.5 rounded bg-black/65 backdrop-blur-xs text-[9px] font-bold text-emerald-200 tracking-tight">
            Lluvia baja
          </div>
        </div>
      );
    }

    // Muy bajo
    return (
      <div
        className={`relative w-28 sm:w-36 h-24 sm:h-28 rounded-lg overflow-hidden shrink-0 border border-slate-700/40 shadow-xs select-none ${className}`}
        aria-label="Escena visual: Cielo andino tranquilo y condiciones secas"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-sky-800 via-sky-700 to-slate-800" />
        <svg className="absolute inset-0 size-full" viewBox="0 0 144 112" preserveAspectRatio="none">
          <circle cx="115" cy="28" r="14" fill="#fef08a" opacity="0.4" />
          <path d="M0 54 L36 38 L82 60 L120 36 L144 52 L144 112 L0 112 Z" fill="#64748b" opacity="0.4" />
          <path d="M0 76 L48 58 L95 78 L130 54 L144 68 L144 112 L0 112 Z" fill="#334155" opacity="0.75" />
        </svg>
        <div className="absolute bottom-1 right-1 z-10 px-1.5 py-0.5 rounded bg-black/65 backdrop-blur-xs text-[9px] font-bold text-emerald-300 tracking-tight">
          Cielo tranquilo
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. ESCENARIO DE HELADAS (5 ESTADOS VISUALES)
  // ==========================================
  if (esHelada) {
    if (esMuyAlto) {
      return (
        <div
          className={`relative w-28 sm:w-36 h-24 sm:h-28 rounded-lg overflow-hidden shrink-0 border border-cyan-800/60 shadow-xs select-none ${className}`}
          aria-label="Escena visual: Helada severa con escarcha intensa en alta montaña"
        >
          {/* Cielo gélido de madrugada altoandina */}
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-950 via-slate-950 to-cyan-950" />

          {/* Cumbres nevadas y escarchadas */}
          <svg className="absolute inset-0 size-full" viewBox="0 0 144 112" preserveAspectRatio="none">
            {/* Picos nevados */}
            <path d="M0 62 L32 38 L68 64 L102 32 L132 58 L144 48 L144 112 L0 112 Z" fill="#1e293b" opacity="0.7" />
            <path d="M26 43 L32 38 L40 44 Z" fill="#e0f2fe" opacity="0.9" />
            <path d="M96 38 L102 32 L110 39 Z" fill="#e0f2fe" opacity="0.9" />
            {/* Cordillera frontal congelada */}
            <path d="M0 84 L40 64 L82 86 L118 60 L144 76 L144 112 L0 112 Z" fill="#082f49" opacity="0.85" />
            {/* Franja de escarcha en la base */}
            <path d="M0 98 Q50 90 90 95 Q125 90 144 94 L144 112 L0 112 Z" fill="#bae6fd" opacity="0.3" />
          </svg>

          {/* Microanimación de cristales de hielo y niebla helada */}
          <div className="anim-mist-drift absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-cyan-400/20 via-sky-300/10 to-transparent pointer-events-none" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[
              { top: "25%", left: "20%", delay: "0.2s", size: "3px" },
              { top: "35%", left: "60%", delay: "0.8s", size: "4px" },
              { top: "50%", left: "40%", delay: "1.4s", size: "3px" },
              { top: "65%", left: "80%", delay: "0.5s", size: "3.5px" },
              { top: "40%", left: "15%", delay: "1.8s", size: "2.5px" },
            ].map((sparkle, i) => (
              <span
                key={i}
                className="anim-frost-shimmer absolute rounded-full bg-cyan-100 shadow-[0_0_6px_#38bdf8]"
                style={{
                  top: sparkle.top,
                  left: sparkle.left,
                  width: sparkle.size,
                  height: sparkle.size,
                  animationDelay: sparkle.delay,
                }}
              />
            ))}
          </div>

          <div className="absolute bottom-1 right-1 z-10 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-xs text-[9px] font-bold text-cyan-200 tracking-tight">
            Escarcha extrema
          </div>
        </div>
      );
    }

    if (esAlto) {
      return (
        <div
          className={`relative w-28 sm:w-36 h-24 sm:h-28 rounded-lg overflow-hidden shrink-0 border border-cyan-800/50 shadow-xs select-none ${className}`}
          aria-label="Escena visual: Helada con temperaturas muy bajas y escarcha"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-indigo-950 to-cyan-900" />
          <svg className="absolute inset-0 size-full" viewBox="0 0 144 112" preserveAspectRatio="none">
            <path d="M0 60 L35 40 L72 66 L106 34 L144 60 L144 112 L0 112 Z" fill="#334155" opacity="0.65" />
            <path d="M100 39 L106 34 L114 41 Z" fill="#e0f2fe" opacity="0.8" />
            <path d="M0 82 L44 64 L86 84 L122 60 L144 74 L144 112 L0 112 Z" fill="#0c4a6e" opacity="0.8" />
            <path d="M0 98 Q50 92 90 96 Q125 92 144 96 L144 112 L0 112 Z" fill="#bae6fd" opacity="0.25" />
          </svg>

          <div className="anim-mist-drift absolute bottom-0 inset-x-0 h-8 bg-gradient-to-t from-cyan-400/15 to-transparent pointer-events-none" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[
              { top: "30%", left: "25%", delay: "0.3s" },
              { top: "55%", left: "70%", delay: "1.1s" },
              { top: "45%", left: "50%", delay: "0.7s" },
            ].map((sparkle, i) => (
              <span
                key={i}
                className="anim-frost-shimmer absolute size-1 rounded-full bg-cyan-100 shadow-[0_0_4px_#38bdf8]"
                style={{
                  top: sparkle.top,
                  left: sparkle.left,
                  animationDelay: sparkle.delay,
                }}
              />
            ))}
          </div>

          <div className="absolute bottom-1 right-1 z-10 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-xs text-[9px] font-bold text-cyan-200 tracking-tight">
            Helada fuerte
          </div>
        </div>
      );
    }

    if (esModerado) {
      return (
        <div
          className={`relative w-28 sm:w-36 h-24 sm:h-28 rounded-lg overflow-hidden shrink-0 border border-slate-700/50 shadow-xs select-none ${className}`}
          aria-label="Escena visual: Mañana fría y escarcha ligera"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-slate-800 via-slate-850 to-blue-950" />
          <svg className="absolute inset-0 size-full" viewBox="0 0 144 112" preserveAspectRatio="none">
            <path d="M0 58 L38 42 L78 64 L112 38 L144 58 L144 112 L0 112 Z" fill="#475569" opacity="0.6" />
            <path d="M0 80 L46 64 L88 82 L124 60 L144 74 L144 112 L0 112 Z" fill="#1e293b" opacity="0.8" />
          </svg>
          <div className="anim-mist-drift absolute bottom-0 inset-x-0 h-6 bg-gradient-to-t from-sky-400/10 to-transparent pointer-events-none" />
          <div className="absolute bottom-1 right-1 z-10 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[9px] font-bold text-amber-200 tracking-tight">
            Mañana fría
          </div>
        </div>
      );
    }

    // Bajo / Muy bajo
    return (
      <div
        className={`relative w-28 sm:w-36 h-24 sm:h-28 rounded-lg overflow-hidden shrink-0 border border-slate-700/40 shadow-xs select-none ${className}`}
        aria-label="Escena visual: Clima frío pero estable"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-sky-850 via-slate-800 to-slate-900" />
        <svg className="absolute inset-0 size-full" viewBox="0 0 144 112" preserveAspectRatio="none">
          <path d="M0 56 L38 40 L82 62 L116 36 L144 54 L144 112 L0 112 Z" fill="#64748b" opacity="0.45" />
          <path d="M0 78 L48 62 L94 80 L128 58 L144 72 L144 112 L0 112 Z" fill="#334155" opacity="0.75" />
        </svg>
        <div className="absolute bottom-1 right-1 z-10 px-1.5 py-0.5 rounded bg-black/65 backdrop-blur-xs text-[9px] font-bold text-emerald-300 tracking-tight">
          Clima estable
        </div>
      </div>
    );
  }

  // ==========================================
  // 3. ESCENARIO DE VIENTO (3-5 ESTADOS VISUALES)
  // ==========================================
  if (esViento) {
    if (esMuyAlto || esAlto) {
      return (
        <div
          className={`relative w-28 sm:w-36 h-24 sm:h-28 rounded-lg overflow-hidden shrink-0 border border-teal-800/60 shadow-xs select-none ${className}`}
          aria-label="Escena visual: Viento fuerte con vegetación y nubes en movimiento"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-teal-950 to-slate-950" />
          <svg className="absolute inset-0 size-full" viewBox="0 0 144 112" preserveAspectRatio="none">
            <path d="M0 64 Q40 50 80 66 Q120 52 144 62 L144 112 L0 112 Z" fill="#1e293b" opacity="0.7" />
            <path d="M0 86 Q45 70 90 88 Q130 72 144 82 L144 112 L0 112 Z" fill="#0f172a" opacity="0.9" />
          </svg>

          {/* Líneas de ráfagas en movimiento */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[
              { top: "25%", delay: "0.1s", w: "45px" },
              { top: "45%", delay: "0.4s", w: "60px" },
              { top: "68%", delay: "0.2s", w: "50px" },
            ].map((wind, i) => (
              <span
                key={i}
                className="anim-wind-fast absolute h-0.5 rounded-full bg-gradient-to-r from-transparent via-teal-200 to-transparent opacity-80"
                style={{
                  top: wind.top,
                  width: wind.w,
                  animationDelay: wind.delay,
                }}
              />
            ))}
          </div>

          <div className="absolute bottom-1 right-1 z-10 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-xs text-[9px] font-bold text-teal-200 tracking-tight">
            {esMuyAlto ? "Viento muy fuerte" : "Viento fuerte"}
          </div>
        </div>
      );
    }

    return (
      <div
        className={`relative w-28 sm:w-36 h-24 sm:h-28 rounded-lg overflow-hidden shrink-0 border border-slate-700/50 shadow-xs select-none ${className}`}
        aria-label="Escena visual: Brisa ligera en valle andino"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-slate-800 via-slate-850 to-slate-900" />
        <svg className="absolute inset-0 size-full" viewBox="0 0 144 112" preserveAspectRatio="none">
          <path d="M0 62 Q45 52 90 64 Q130 54 144 62 L144 112 L0 112 Z" fill="#334155" opacity="0.6" />
          <path d="M0 84 Q48 72 95 86 L144 80 L144 112 L0 112 Z" fill="#1e293b" opacity="0.8" />
        </svg>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <span
            className="anim-wind-slow absolute top-8 h-0.5 w-8 rounded-full bg-gradient-to-r from-transparent via-teal-200/50 to-transparent"
            style={{ animationDelay: "0.5s" }}
          />
        </div>
        <div className="absolute bottom-1 right-1 z-10 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[9px] font-bold text-slate-300 tracking-tight">
          Brisa ligera
        </div>
      </div>
    );
  }

  // Fallback
  return (
    <div
      className={`relative w-28 sm:w-36 h-24 sm:h-28 rounded-lg overflow-hidden shrink-0 border border-border bg-slate-900 shadow-xs ${className}`}
    >
      <div className="absolute inset-0 flex items-center justify-center text-[10px] text-muted-foreground">
        Vigilancia
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { RiskLevel, RiskStatus } from "@/lib/climate-data";
import type { EstadoBoletin } from "@/lib/boletines-store";

export function RiskBadge({ nivel, className }: { nivel: RiskLevel | string; className?: string }) {
  // Normalize string for safety
  const raw = String(nivel || "").trim();
  const normalized =
    raw.toUpperCase() === "MUY ALTO" ? "Muy alto" :
    raw.toUpperCase() === "ALTO" ? "Alto" :
    raw.toUpperCase() === "MODERADO" || raw.toUpperCase() === "MEDIO" ? "Moderado" :
    raw.toUpperCase() === "BAJO" ? "Bajo" :
    raw.toUpperCase() === "MUY BAJO" ? "Muy bajo" :
    raw.toLowerCase().includes("sin datos") || raw.toLowerCase().includes("insuficiente") ? "Sin datos" :
    raw.toLowerCase().includes("calibrad") ? "No calibrado" : raw;

  const styles: Record<string, string> = {
    "Muy alto": "bg-risk-very-high-soft text-risk-very-high border-risk-very-high/40",
    "Alto": "bg-risk-high-soft text-risk-high border-risk-high/40",
    "Moderado": "bg-risk-moderate-soft text-amber-800 dark:text-amber-300 border-risk-moderate/50",
    "Medio": "bg-risk-moderate-soft text-amber-800 dark:text-amber-300 border-risk-moderate/50",
    "Bajo": "bg-risk-low-soft text-emerald-700 dark:text-emerald-400 border-risk-low/40",
    "Muy bajo": "bg-risk-very-low-soft text-emerald-900 dark:text-emerald-300 border-risk-very-low/50 font-bold",
    "Sin datos": "bg-secondary text-muted-foreground border-border",
    "No calibrado": "bg-secondary/80 text-muted-foreground border-border/80 border-dashed",
  };

  const dot: Record<string, string> = {
    "Muy alto": "bg-risk-very-high",
    "Alto": "bg-risk-high",
    "Moderado": "bg-risk-moderate",
    "Medio": "bg-risk-moderate",
    "Bajo": "bg-risk-low",
    "Muy bajo": "bg-risk-very-low",
    "Sin datos": "bg-muted-foreground/40",
    "No calibrado": "bg-muted-foreground/40",
  };

  const activeStyle = styles[normalized] ?? "bg-secondary text-muted-foreground border-border";
  const activeDot = dot[normalized] ?? "bg-muted-foreground/40";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight",
        activeStyle,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full shrink-0", activeDot)} />
      {normalized}
    </span>
  );
}

export function RiskStatusBadge({ estado, className }: { estado: RiskStatus | string; className?: string }) {
  const styles: Record<string, string> = {
    "Alerta activa": "bg-risk-very-high-soft text-risk-very-high border-risk-very-high/40 font-bold",
    "En evaluación": "bg-secondary text-muted-foreground border-border font-medium",
    "Evaluación oficial": "bg-brand-blue-soft text-brand-blue border-brand-blue/30 font-medium",
    "Evaluación en calibración": "bg-amber-500/10 text-amber-800 dark:text-amber-400 border-amber-500/30 font-medium",
    "Información no disponible para evaluar": "bg-muted text-muted-foreground border-border border-dashed font-medium",
    "Información insuficiente": "bg-secondary text-muted-foreground border-border font-medium",
    "Cálculo oficial": "bg-brand-blue-soft text-brand-blue border-brand-blue/30 font-medium",
    "Cálculo preliminar": "bg-secondary text-foreground border-border font-medium",
    "Alerta oficial": "bg-risk-high-soft text-risk-high border-risk-high/40 font-semibold",
    "Regla no calibrada": "bg-muted text-muted-foreground border-dashed border-border",
    "Datos insuficientes": "bg-secondary text-muted-foreground border-border",
    "Información no disponible": "bg-muted text-muted-foreground border-border",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide",
        styles[estado] ?? "bg-muted text-muted-foreground border-border",
        className,
      )}
    >
      {estado}
    </span>
  );
}

export function EstadoBadge({ estado }: { estado: EstadoBoletin | string }) {
  const map: Record<string, string> = {
    Borrador: "bg-muted text-muted-foreground border-border",
    "Pendiente de aprobación": "bg-risk-medium-soft text-risk-medium border-risk-medium/40",
    Aprobado: "bg-risk-low-soft text-risk-low border-risk-low/30",
    Enviado: "bg-brand-blue-soft text-brand-blue border-brand-blue/30",
    Activo: "bg-risk-low-soft text-risk-low border-risk-low/30",
    Degradado: "bg-risk-medium-soft text-risk-medium border-risk-medium/40",
    Inactivo: "bg-risk-high-soft text-risk-high border-risk-high/30",
    Nueva: "bg-brand-blue-soft text-brand-blue border-brand-blue/30",
    Vigente: "bg-muted text-muted-foreground border-border",
    "En seguimiento": "bg-secondary text-secondary-foreground border-border",
    Cerrada: "bg-muted text-muted-foreground border-border",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide",
        map[estado] ?? "bg-muted text-muted-foreground border-border",
      )}
    >
      {estado}
    </span>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("surface-card", className)}>{children}</div>;
}

export function PageHeader({
  titulo,
  descripcion,
  acciones,
}: {
  titulo: string;
  descripcion?: string;
  acciones?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{titulo}</h1>
        {descripcion ? <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{descripcion}</p> : null}
      </div>
      {acciones ? <div className="flex flex-wrap items-center gap-2">{acciones}</div> : null}
    </div>
  );
}

export function StatCard({
  etiqueta,
  valor,
  detalle,
  tono = "neutro",
}: {
  etiqueta: string;
  valor: string | number;
  detalle?: string;
  tono?: "neutro" | "alto" | "medio" | "bajo" | "azul";
}) {
  const tonos = {
    neutro: "text-foreground",
    alto: "text-risk-high",
    medio: "text-risk-medium",
    bajo: "text-risk-low",
    azul: "text-brand-blue",
  } as const;
  return (
    <Card className="p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{etiqueta}</p>
      <p className={cn("mt-2 text-3xl font-semibold tracking-tight", tonos[tono])}>{valor}</p>
      {detalle ? <p className="mt-1 text-xs text-muted-foreground">{detalle}</p> : null}
    </Card>
  );
}

export function Button({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost" | "subtle" | "danger";
}) {
  const variants = {
    primary: "bg-navy text-primary-foreground hover:bg-navy-deep",
    outline: "border border-border bg-card text-foreground hover:bg-secondary",
    ghost: "text-muted-foreground hover:bg-secondary hover:text-foreground",
    subtle: "bg-brand-blue-soft text-brand-blue hover:bg-brand-blue/15",
    danger: "bg-risk-high text-primary-foreground hover:opacity-90",
  } as const;
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-44 rounded-lg border border-input bg-card px-3 py-2 text-sm font-normal text-foreground outline-none focus:ring-2 focus:ring-ring/40"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  );
}

export function Th({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <th
      className={cn(
        "border-b border-border bg-secondary/60 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn("border-b border-border px-4 py-3 align-middle", className)}>{children}</td>;
}

export function AiTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-brand-blue/25 bg-brand-blue-soft px-2.5 py-1 text-[11px] font-medium text-brand-blue",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-brand-blue" />
      Borrador editorial asistido · La matriz determina el riesgo; la IA interpreta y comunica
    </span>
  );
}

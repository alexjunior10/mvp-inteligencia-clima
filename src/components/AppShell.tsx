import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  Compass,
  Map as MapIcon,
  CloudSun,
  AlertTriangle,
  Sprout,
  Search,
  Newspaper,
  ShieldCheck,
  Grid3x3,
  Sliders,
  Database,
  History,
  Users,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  UserCheck,
  Droplets,
  Snowflake,
  CloudRain,
  Layers,
  Building2,
  BarChart3,
  Smartphone,
} from "lucide-react";
import { USUARIO, ULTIMA_ACTUALIZACION, type RolInstitucional } from "@/lib/climate-data";

const TOP_NAV = [
  { to: "/", label: "Centro de Monitoreo", icon: Compass },
  { to: "/mapa", label: "Mapa Multifenómeno", icon: MapIcon },
  // Oculto temporalmente: demasiada densidad de datos
  // { to: "/pronostico", label: "Pronóstico", icon: CloudSun },
] as const;

const FENOMENOS_NAV = [
  { to: "/heladas", label: "Heladas", icon: Snowflake },
  { to: "/lluvias", label: "Lluvias", icon: CloudRain },
  { to: "/sequias", label: "Sequías", icon: Droplets, badge: "Piloto" },
] as const;

const BOTTOM_NAV = [
  { to: "/boletines", label: "Boletín General", icon: Newspaper },
  { to: "/boletin-oficinas?app=1", label: "Boletín por Oficina", icon: Building2, badge: "PILOTO" },
  { to: "/saras?app=1", label: "Copiloto Climático", icon: ShieldCheck, badge: "PILOTO" },
  { to: "/metricas-copiloto", label: "Métricas Copiloto", icon: BarChart3 },
] as const;

const CLIENTES_SUBNAV = [
  { to: "/clientes?app=1", label: "App Ayni Climático", icon: Smartphone, badge: "NUEVO" },
  { to: "/metricas-clientes", label: "Métricas y Registros", icon: BarChart3 },
] as const;

const ADMIN_SUBNAV = [
  { to: "/administracion/matriz", label: "Matriz de reglas", icon: Grid3x3 },
  { to: "/administracion/umbrales", label: "Umbrales territoriales", icon: Sliders },
  { to: "/administracion/fuentes", label: "Fuentes de información", icon: Database },
  { to: "/administracion/auditoria", label: "Auditoría y trazabilidad", icon: History },
  { to: "/administracion/usuarios", label: "Usuarios y roles", icon: Users },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const searchStr = routerState.location.searchStr || "";

  // Portal independiente ligero para las 37 oficinas, Copiloto Light o Clientes cuando se abre el link directo (sin ?app=1)
  if (
    (currentPath.startsWith("/boletin-oficinas") ||
      currentPath.startsWith("/saras") ||
      currentPath.startsWith("/clientes")) &&
    !searchStr.includes("app=1")
  ) {
    return <>{children}</>;
  }

  // Estado para conmutar el rol institucional en la demo (ADN / Jefe de Agencia vs Administrador)
  const [rolActual, setRolActual] = useState<RolInstitucional>(
    currentPath.startsWith("/administracion") ? "Administrador" : "Asesor de Negocios (ADN)"
  );

  const isFenomenosActive =
    currentPath === "/heladas" || currentPath === "/lluvias" || currentPath === "/sequias";
  const [fenomenosOpen, setFenomenosOpen] = useState(true);

  const isClientesActive =
    currentPath.startsWith("/clientes") || currentPath.startsWith("/metricas-clientes");
  const [clientesOpen, setClientesOpen] = useState(true);

  const esAdmin = rolActual === "Administrador" || rolActual === "Productos y Riesgos";
  const isAdminActive = currentPath.startsWith("/administracion");
  const [adminOpen, setAdminOpen] = useState(isAdminActive || true);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar Principal Institucional */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:flex select-none">
        {/* Branding Institucional */}
        <div className="flex items-center gap-3 border-b border-sidebar-border px-5 py-4">
          <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-700 text-white shadow-sm">
            <Compass className="size-5" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-sidebar-accent-foreground">
              ANDES CLIMA
            </p>
            <p className="text-[10px] text-sidebar-foreground/70 font-medium">
              Caja Los Andes · Inteligencia Territorial
            </p>
          </div>
        </div>

        {/* Navegación Principal Organizada */}
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3 text-xs">
          {/* Módulos Principales de Monitoreo */}
          {TOP_NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-semibold" }}
            >
              <Icon className="size-4 shrink-0" />
              <span>{label}</span>
            </Link>
          ))}

          {/* Sección Desplegable: Fenómenos Agroclimáticos */}
          <div className="mt-1">
            <div
              onClick={() => setFenomenosOpen(!fenomenosOpen)}
              className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors cursor-pointer select-none"
            >
              <div className="flex items-center gap-3 flex-1 font-medium">
                <Layers className="size-4 shrink-0 text-amber-500/90" />
                <span>Fenómenos</span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFenomenosOpen(!fenomenosOpen);
                }}
                className="p-1 text-sidebar-foreground/60 hover:text-sidebar-accent-foreground"
                title={fenomenosOpen ? "Contraer fenómenos" : "Expandir fenómenos"}
              >
                {fenomenosOpen || isFenomenosActive ? (
                  <ChevronDown className="size-3.5" />
                ) : (
                  <ChevronRight className="size-3.5" />
                )}
              </button>
            </div>

            {/* Submódulos de Fenómenos Especializados */}
            {(fenomenosOpen || isFenomenosActive) && (
              <div className="ml-5 mt-0.5 flex flex-col gap-0.5 border-l border-sidebar-border/60 pl-2">
                {FENOMENOS_NAV.map(({ to, label, icon: SubIcon, badge }: any) => (
                  <Link
                    key={to}
                    to={to}
                    className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-semibold" }}
                  >
                    <span className="flex items-center gap-2.5">
                      <SubIcon className="size-3.5 shrink-0" />
                      <span>{label}</span>
                    </span>
                    {badge && (
                      <span className="rounded-full bg-brand-blue/20 px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider text-sky-400">
                        {badge}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Módulos Inferiores: Boletines */}
          {BOTTOM_NAV.map(({ to, label, icon: Icon, badge }: any) => (
            <Link
              key={to}
              to={to}
              className="mt-1 flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-semibold" }}
            >
              <span className="flex items-center gap-3">
                <Icon className="size-4 shrink-0" />
                <span>{label}</span>
              </span>
              {badge && (
                <span className="rounded-full bg-brand-blue/20 px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider text-sky-400">
                  {badge}
                </span>
              )}
            </Link>
          ))}

          {/* Sección Desplegable: Portal Clientes (Ayni Climático + Métricas y Registros) */}
          <div className="mt-1">
            <div
              onClick={() => setClientesOpen(!clientesOpen)}
              className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors cursor-pointer select-none"
            >
              <div className="flex items-center gap-3 flex-1 font-medium">
                <Smartphone className="size-4 shrink-0 text-sky-400" />
                <span>Portal Clientes</span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setClientesOpen(!clientesOpen);
                }}
                className="p-1 text-sidebar-foreground/60 hover:text-sidebar-accent-foreground"
                title={clientesOpen ? "Contraer Portal Clientes" : "Expandir Portal Clientes"}
              >
                {clientesOpen || isClientesActive ? (
                  <ChevronDown className="size-3.5" />
                ) : (
                  <ChevronRight className="size-3.5" />
                )}
              </button>
            </div>

            {(clientesOpen || isClientesActive) && (
              <div className="ml-5 mt-0.5 flex flex-col gap-0.5 border-l border-sidebar-border/60 pl-2">
                {CLIENTES_SUBNAV.map(({ to, label, icon: SubIcon, badge }: any) => (
                  <Link
                    key={to}
                    to={to}
                    className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-semibold" }}
                  >
                    <span className="flex items-center gap-2.5">
                      <SubIcon className="size-3.5 shrink-0" />
                      <span>{label}</span>
                    </span>
                    {badge && (
                      <span className="rounded-full bg-brand-blue/20 px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider text-sky-400">
                        {badge}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Módulo 8: Administración y Gobernanza (Visible para Administrador o Productos/Riesgos) */}
          {esAdmin && (
            <div className="mt-2 border-t border-sidebar-border/40 pt-2">
              <div className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors">
                <Link
                  to="/administracion"
                  activeOptions={{ exact: true }}
                  className="flex items-center gap-3 flex-1"
                  activeProps={{ className: "text-sidebar-accent-foreground font-semibold" }}
                >
                  <ShieldCheck className="size-4 shrink-0 text-brand-blue" />
                  <span>Administración</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setAdminOpen(!adminOpen)}
                  className="p-1 text-sidebar-foreground/60 hover:text-sidebar-accent-foreground"
                  title={adminOpen ? "Contraer submenú" : "Expandir submenú"}
                >
                  {adminOpen ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                </button>
              </div>

              {/* Submódulos de Administración */}
              {adminOpen && (
                <div className="ml-5 mt-1 flex flex-col gap-0.5 border-l border-sidebar-border/60 pl-2">
                  {ADMIN_SUBNAV.map(({ to, label, icon: SubIcon }) => (
                    <Link
                      key={to}
                      to={to}
                      className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      activeProps={{ className: "bg-sidebar-accent/80 text-sidebar-accent-foreground font-medium" }}
                    >
                      <SubIcon className="size-3.5 shrink-0 text-sidebar-foreground/60" />
                      <span>{label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Footer del Sidebar con Indicador de Rol */}
        <div className="border-t border-sidebar-border px-5 py-3 text-[11px] text-sidebar-foreground/60 space-y-1">
          <div className="flex items-center justify-between text-sidebar-foreground/80">
            <span className="font-semibold">ANDES CLIMA v1.2</span>
            <span className="text-[10px] text-emerald-400 font-medium">
              {currentPath.startsWith("/sequias") ? "15 Localidades" : "11 Localidades"}
            </span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px]">Rol activo:</span>
            <span className="text-[10px] font-medium text-foreground bg-sidebar-accent px-1.5 py-0.5 rounded">
              {rolActual.split(" ")[0]}
            </span>
          </div>
        </div>
      </aside>

      {/* Área Principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header Superior (Solo visible en móviles/tablets sin sidebar) */}
        <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur-sm lg:hidden">
          <div className="flex items-center justify-between px-4 py-2.5">
            <div className="flex items-center gap-2.5">
              <Compass className="size-5 text-brand-blue" />
              <span className="text-sm font-bold text-foreground">ANDES CLIMA</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-primary-foreground">
                {USUARIO.iniciales}
              </span>
            </div>
          </div>

          {/* Navegación Responsive en Móviles / Tablets */}
          <nav className="flex gap-1 overflow-x-auto border-t border-border px-3 py-1.5">
            {[...TOP_NAV, ...FENOMENOS_NAV, ...BOTTOM_NAV].map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="whitespace-nowrap rounded-md px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground"
                activeProps={{ className: "bg-secondary text-foreground font-semibold" }}
              >
                {label}
              </Link>
            ))}
            {esAdmin && (
              <Link
                to="/administracion"
                className="whitespace-nowrap rounded-md px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground"
                activeProps={{ className: "bg-secondary text-foreground font-semibold" }}
              >
                Administración
              </Link>
            )}
          </nav>
        </header>

        {/* Main Workstation Canvas */}
        <main className="mx-auto w-full max-w-[1720px] flex-1 px-4 sm:px-6 lg:px-8 py-5">{children}</main>
      </div>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Grid3x3, Sliders, Database, History, Users, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { FUENTES } from "@/lib/climate-data";

export const Route = createFileRoute("/administracion/")({
  component: AdministracionHubComponent,
});

function AdministracionHubComponent() {
  const activas = FUENTES.filter((f) => f.estado === "Activo").length;

  const modulos = [
    {
      to: "/administracion/matriz",
      titulo: "Matriz de Reglas Climáticas",
      subtitulo: "Reglas y lógica climática",
      descripcion:
        "Definición institucional de reglas multivariable para heladas, lluvias, estrés hídrico y eventos convectivos. Motor determinístico sin switches arbitrarios.",
      icono: Grid3x3,
      badge: "4 fenómenos activos",
      stat: "Reglas oficiales y preliminares",
    },
    {
      to: "/administracion/umbrales",
      titulo: "Umbrales Territoriales",
      subtitulo: "Parámetros y cotas calibradas",
      descripcion:
        "Registro de los 225 parámetros territoriales (105 de heladas y 120 de lluvias) por coordenada, localidad y estación. Lógica matemática de intervalos.",
      icono: Sliders,
      badge: "225 registros en Supabase",
      stat: "11 localidades piloto",
    },
    {
      to: "/administracion/fuentes",
      titulo: "Fuentes de Información",
      subtitulo: "Catálogo y trazabilidad",
      descripcion:
        "Monitoreo continuo de ingesta: Open-Meteo, SENAMHI, ENFEN, CENEPRED, INDECI y MIDAGRI. Políticas de caché y frecuencias de actualización.",
      icono: Database,
      badge: `${activas}/${FUENTES.length} activas`,
      stat: "Actualización continua",
    },
    {
      to: "/administracion/auditoria",
      titulo: "Auditoría y Trazabilidad",
      subtitulo: "Cambios y ejecuciones",
      descripcion:
        "Historial inmutable de calibraciones de umbrales, ejecuciones del ClimateRiskEngine y trazabilidad de celdas origen desde los libros maestros.",
      icono: History,
      badge: "Inmutable",
      stat: "Trazabilidad celda a celda",
    },
    {
      to: "/administracion/usuarios",
      titulo: "Usuarios y Roles",
      subtitulo: "RBAC institucional",
      descripcion:
        "Control de acceso basado en roles para Caja Los Andes: Analista de Riesgo, Oficial Agropecuario, Asesor de Negocios y Administrador de Sistema.",
      icono: Users,
      badge: "RBAC Activo",
      stat: "Políticas institucionales",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-blue uppercase tracking-wider mb-1">
            <ShieldCheck className="h-4 w-4 text-brand-blue" />
            Gobernanza y Control Institucional
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            ADMINISTRACIÓN Y GOBERNANZA
          </h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
            Gestión centralizada de la lógica climática, calibración de umbrales territoriales, fuentes de datos, auditoría inmutable y control de accesos para Caja Los Andes.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-sm">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>Motor determinístico v1.2 operativo</span>
        </div>
      </div>

      {/* Grid de submódulos */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {modulos.map((m) => {
          const Icon = m.icono;
          return (
            <Card
              key={m.to}
              className="surface-card flex flex-col justify-between transition-all hover:border-brand-blue/40 hover:shadow-md"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-secondary text-brand-blue">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-secondary/80 border border-border px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {m.badge}
                  </span>
                </div>
                <CardTitle className="text-base font-semibold">{m.titulo}</CardTitle>
                <CardDescription className="text-xs font-medium text-brand-blue">
                  {m.subtitulo}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4 text-xs text-muted-foreground flex-1 flex flex-col justify-between">
                <p className="leading-relaxed">{m.descripcion}</p>

                <div className="border-t border-border/60 pt-3 flex items-center justify-between">
                  <span className="font-medium text-foreground">{m.stat}</span>
                  <Link
                    to={m.to}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue hover:text-brand-blue/80 transition-colors"
                  >
                    Ingresar <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

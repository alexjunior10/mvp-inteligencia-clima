import { createFileRoute, Link } from "@tanstack/react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Users, Shield, Check, Minus } from "lucide-react";
import { USUARIO } from "@/lib/climate-data";

export const Route = createFileRoute("/administracion/usuarios")({
  component: AdministracionUsuariosComponent,
});

const USUARIOS_DEMO = [
  {
    id: "usr-1",
    nombre: USUARIO.nombre,
    email: "aojeda@cajalosandes.pe",
    cargo: USUARIO.cargo,
    rol: "Analista de Inteligencia Agropecuaria",
    oficina: "Sede Central",
    estado: "Activo",
  },
  {
    id: "usr-2",
    nombre: "María Elena Quispe",
    email: "mquispe@cajalosandes.pe",
    cargo: "Jefa de Agencia Ayaviri",
    rol: "Oficial Agropecuario Territorial",
    oficina: "Oficina Ayaviri (Puno)",
    estado: "Activo",
  },
  {
    id: "usr-3",
    nombre: "Carlos Ramos Mendoza",
    email: "cramos@cajalosandes.pe",
    cargo: "Gerente de Créditos y Riesgos",
    rol: "Aprobador Editorial Institucional",
    oficina: "Sede Central",
    estado: "Activo",
  },
  {
    id: "usr-4",
    nombre: "Lucía Fernández Soto",
    email: "lfernandez@cajalosandes.pe",
    cargo: "Asesora de Negocios Agro",
    rol: "Asesor Territorial de Campo",
    oficina: "Oficina Pampas (Huancavelica)",
    estado: "Activo",
  },
];

const MATRIZ_RBAC = [
  { permiso: "Consultar Centro de Monitoreo y Mapa", analista: true, oficial: true, asesor: true, aprobador: true },
  { permiso: "Visualizar Pronóstico Territorial 7 días", analista: true, oficial: true, asesor: true, aprobador: true },
  { permiso: "Consultar Fenología e Impacto de Cultivos", analista: true, oficial: true, asesor: true, aprobador: true },
  { permiso: "Ejecutar Consultas Agroclimáticas estructuradas", analista: true, oficial: true, asesor: true, aprobador: true },
  { permiso: "Generar y editar borradores de boletines", analista: true, oficial: false, asesor: false, aprobador: true },
  { permiso: "Aprobar y publicar boletines oficiales (HITL)", analista: false, oficial: false, asesor: false, aprobador: true },
  { permiso: "Ajustar umbrales y reglas climáticas en Matriz", analista: true, oficial: false, asesor: false, aprobador: false },
  { permiso: "Gestionar fuentes externas y conexiones API", analista: true, oficial: false, asesor: false, aprobador: false },
];

function AdministracionUsuariosComponent() {
  return (
    <div className="space-y-8 animate-in fade-in-50 duration-500 pb-12">
      {/* Header */}
      <div>
        <Link
          to="/administracion"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-3 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Volver a Administración
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">USUARIOS Y ROLES (RBAC)</h1>
            <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
              Control de acceso institucional basado en roles para la operación, calibración, consulta y publicación en ANDES CLIMA.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
            <Shield className="h-3.5 w-3.5 text-brand-blue" />
            <span>RBAC Institucional Activo</span>
          </div>
        </div>
      </div>

      {/* Lista de usuarios */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold tracking-tight uppercase text-muted-foreground">
          Usuarios Institucionales Asignados
        </h2>
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Email Institucional</TableHead>
                <TableHead>Cargo Organizacional</TableHead>
                <TableHead>Rol en Plataforma</TableHead>
                <TableHead>Oficina Asignada</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {USUARIOS_DEMO.map((u) => (
                <TableRow key={u.id} className="hover:bg-muted/30 text-xs">
                  <TableCell className="font-semibold text-foreground">{u.nombre}</TableCell>
                  <TableCell className="font-mono text-muted-foreground">{u.email}</TableCell>
                  <TableCell className="text-muted-foreground">{u.cargo}</TableCell>
                  <TableCell className="font-medium text-brand-blue">{u.rol}</TableCell>
                  <TableCell className="text-muted-foreground">{u.oficina}</TableCell>
                  <TableCell>
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                      {u.estado}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Matriz RBAC */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold tracking-tight uppercase text-muted-foreground">
          Matriz Institucional de Permisos y Privilegios
        </h2>
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead>Capacidad / Módulo</TableHead>
                <TableHead className="text-center">Analista de Riesgo</TableHead>
                <TableHead className="text-center">Oficial Agropecuario</TableHead>
                <TableHead className="text-center">Asesor de Campo</TableHead>
                <TableHead className="text-center">Aprobador HITL</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MATRIZ_RBAC.map((row, idx) => (
                <TableRow key={idx} className="hover:bg-muted/30 text-xs">
                  <TableCell className="font-medium text-foreground">{row.permiso}</TableCell>
                  <TableCell className="text-center">
                    {row.analista ? (
                      <Check className="h-4 w-4 text-emerald-600 inline" />
                    ) : (
                      <Minus className="h-4 w-4 text-muted-foreground/30 inline" />
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {row.oficial ? (
                      <Check className="h-4 w-4 text-emerald-600 inline" />
                    ) : (
                      <Minus className="h-4 w-4 text-muted-foreground/30 inline" />
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {row.asesor ? (
                      <Check className="h-4 w-4 text-emerald-600 inline" />
                    ) : (
                      <Minus className="h-4 w-4 text-muted-foreground/30 inline" />
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {row.aprobador ? (
                      <Check className="h-4 w-4 text-emerald-600 inline" />
                    ) : (
                      <Minus className="h-4 w-4 text-muted-foreground/30 inline" />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

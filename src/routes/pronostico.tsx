import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useLocations, useWeatherForecast } from "@/hooks/use-api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  CloudSun,
  MapPin,
  Thermometer,
  CloudRain,
  Wind,
  ArrowRight,
  Info,
  Loader2,
  AlertCircle,
  Eye,
} from "lucide-react";

export const Route = createFileRoute("/pronostico")({
  component: PronosticoTerritorialComponent,
});

function getWeatherCondition(code: number | null): { condicion: string; icono: string } {
  if (code === null || code === undefined) {
    return { condicion: "Información no disponible", icono: "⛅" };
  }
  if (code === 0) return { condicion: "Cielo despejado", icono: "☀️" };
  if (code === 1 || code === 2) return { condicion: "Parcialmente nublado", icono: "⛅" };
  if (code === 3) return { condicion: "Nublado", icono: "☁️" };
  if (code === 45 || code === 48) return { condicion: "Neblina densa", icono: "🌫️" };
  if (code >= 51 && code <= 57) return { condicion: "Llovizna persistente", icono: "🌦️" };
  if (code >= 61 && code <= 67) return { condicion: "Lluvia continua", icono: "🌧️" };
  if (code >= 71 && code <= 77) return { condicion: "Helada / Nieve", icono: "❄️" };
  if (code >= 80 && code <= 82) return { condicion: "Chubascos intensos", icono: "🌧️" };
  if (code >= 95) return { condicion: "Tormenta eléctrica", icono: "⚡" };
  return { condicion: "Nubosidad variable", icono: "🌤️" };
}

function formatFechaDia(fechaStr: string, idx: number): { diaLabel: string; fechaLabel: string } {
  const etiquetas = ["Hoy", "+1 Día", "+2 Días", "+3 Días", "+4 Días", "+5 Días", "+6 Días"];
  const diaLabel = etiquetas[idx] || `+${idx} Días`;
  try {
    const parts = fechaStr.split("-");
    if (parts.length === 3) {
      return { diaLabel, fechaLabel: `${parts[2]}/${parts[1]}` };
    }
  } catch {
    // fallback
  }
  return { diaLabel, fechaLabel: fechaStr };
}

function PronosticoTerritorialComponent() {
  const { data: locations = [], isLoading: loadingLocations, isError: errorLocations } = useLocations();
  const [localidadId, setLocalidadId] = useState<string>("ayaviri");

  // Localidad activa
  const localidad = locations.find((l) => l.id === localidadId) || locations[0];

  // Consulta de pronóstico en vivo a Open-Meteo vía backend /api/v1/weather/forecast
  const effectiveId = localidad?.id || localidadId;
  const {
    data: forecast,
    isLoading: loadingForecast,
    isError: errorForecast,
    refetch,
  } = useWeatherForecast(effectiveId, 7);

  const dias = forecast?.data || [];
  const hoy = dias[0];
  const hoyMeta = hoy ? getWeatherCondition(hoy.weather_code) : null;

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-500 pb-12">
      {/* Encabezado y Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-blue uppercase tracking-wider mb-1">
            <CloudSun className="size-4" /> Meteorología Operativa
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            PRONÓSTICO TERRITORIAL 7 DÍAS
          </h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
            Pronóstico meteorológico operativo para los próximos 7 días provisto por Open-Meteo. Muestra variables físicas del tiempo atmosférico para la planificación técnica y seguimiento territorial.
          </p>
        </div>

        {/* Selector de Localidad Oficial */}
        <div className="flex items-center gap-2 bg-card rounded-xl border border-border p-2 shadow-xs">
          <MapPin className="size-4 text-brand-blue ml-1" />
          <label className="text-xs font-medium text-muted-foreground flex items-center">
            Localidad:
            {loadingLocations ? (
              <Loader2 className="size-3.5 animate-spin ml-2 text-brand-blue" />
            ) : (
              <select
                value={localidad?.id ?? localidadId}
                onChange={(e) => setLocalidadId(e.target.value)}
                className="ml-2 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground outline-none focus:ring-1 focus:ring-brand-blue"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.nombre} — {loc.departamento} ({loc.provincia})
                  </option>
                ))}
              </select>
            )}
          </label>
        </div>
      </div>

      {loadingForecast && (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
          <Loader2 className="size-8 animate-spin text-brand-blue" />
          <span className="text-sm font-medium">Consultando pronóstico de Open-Meteo en vivo...</span>
        </div>
      )}

      {errorForecast && (
        <div className="rounded-xl border border-red-200 bg-red-50/50 dark:bg-red-950/20 p-6 text-center space-y-3">
          <AlertCircle className="size-8 text-red-600 mx-auto" />
          <h2 className="text-sm font-bold text-foreground">No fue posible obtener la información del pronóstico</h2>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Ocurrió un error al contactar el servicio meteorológico institucional para la localidad seleccionada.
          </p>
          <button
            onClick={() => refetch()}
            className="rounded-lg bg-navy px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-navy-deep transition-colors"
          >
            Reintentar consulta
          </button>
        </div>
      )}

      {!loadingForecast && !errorForecast && localidad && (
        <>
          {/* Ficha Resumen de la Localidad y Clima Hoy */}
          <div className="grid gap-6 md:grid-cols-3">
            {/* Tarjeta Identidad Territorial */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Ámbito Territorial
                </span>
                <span className="rounded bg-secondary px-2 py-0.5 text-[10px] font-semibold text-foreground">
                  {localidad.zona ?? "Ámbito Oficial"}
                </span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">{localidad.nombre}</h2>
                <p className="text-sm font-medium text-muted-foreground">
                  Departamento: <span className="text-foreground">{localidad.departamento}</span> · Provincia:{" "}
                  <span className="text-foreground">{localidad.provincia}</span>
                </p>
              </div>
              <div className="text-xs text-muted-foreground space-y-1 border-t border-border/60 pt-3">
                <p>
                  Oficina asignada:{" "}
                  <span className="font-semibold text-foreground">{localidad.oficina ?? "Agencia Oficial"}</span>
                </p>
                <p>
                  Altitud oficial:{" "}
                  <span className="font-semibold text-foreground">
                    {localidad.altitud !== null && localidad.altitud !== undefined
                      ? `${localidad.altitud} msnm`
                      : "Altitud no validada"}
                  </span>
                </p>
                <p>
                  Coordenadas:{" "}
                  <span className="font-mono text-[11px] text-foreground">
                    {localidad.latitud.toFixed(4)}, {localidad.longitud.toFixed(4)}
                  </span>
                </p>
              </div>
            </div>

            {/* Tarjeta Condiciones Hoy */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Condición Actual (Hoy)
                </span>
                <span className="text-2xl">{hoyMeta?.icono ?? "⛅"}</span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-foreground">
                  {hoy?.temperatura_max !== null && hoy?.temperatura_max !== undefined
                    ? `${hoy.temperatura_max.toFixed(1)}°C`
                    : "N/D"}
                </span>
                <span className="text-lg font-medium text-muted-foreground">
                  /{" "}
                  {hoy?.temperatura_min !== null && hoy?.temperatura_min !== undefined
                    ? `${hoy.temperatura_min.toFixed(1)}°C mín`
                    : "N/D"}
                </span>
              </div>
              <p className="text-xs font-medium text-foreground">{hoyMeta?.condicion ?? "Sin reporte"}</p>
              <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground border-t border-border/60 pt-3">
                <div>
                  Precipitación:{" "}
                  <span className="font-semibold text-foreground">
                    {hoy?.precipitacion !== null && hoy?.precipitacion !== undefined
                      ? `${hoy.precipitacion.toFixed(1)} mm`
                      : "0.0 mm"}
                  </span>
                </div>
                <div>
                  Probabilidad:{" "}
                  <span className="font-semibold text-foreground">
                    {hoy?.probabilidad_precipitacion_max !== null && hoy?.probabilidad_precipitacion_max !== undefined
                      ? `${hoy.probabilidad_precipitacion_max}%`
                      : "N/D"}
                  </span>
                </div>
                <div>
                  Viento máx:{" "}
                  <span className="font-semibold text-foreground">
                    {hoy?.viento !== null && hoy?.viento !== undefined ? `${hoy.viento.toFixed(1)} km/h` : "N/D"}
                  </span>
                </div>
                <div>
                  Nubosidad:{" "}
                  <span className="font-semibold text-foreground">
                    {hoy?.nubosidad !== null && hoy?.nubosidad !== undefined ? `${hoy.nubosidad}%` : "N/D"}
                  </span>
                </div>
              </div>
            </div>

            {/* Tarjeta Resumen Meteorológico */}
            <div className="rounded-xl border border-border bg-secondary/30 p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-brand-blue flex items-center gap-1.5 mb-2">
                  <Info className="size-3.5" /> Separación de Responsabilidades
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Esta pantalla visualiza estrictamente variables meteorológicas físicas continuas (temperatura, precipitación, horas de lluvia, viento y nubosidad). La evaluación determinística de riesgo climático se efectúa exclusivamente en el motor central.
                </p>
              </div>
              {/* Temporalmente oculto:
              <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">¿Evaluar riesgo agronómico?</span>
                <Link
                  to="/riesgos"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:underline"
                >
                  Ir a Riesgos y Alertas <ArrowRight className="size-3" />
                </Link>
              </div>
              */}
            </div>
          </div>

          {/* Tabla Sinóptica de 7 Días */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-tight uppercase text-muted-foreground">
                Evolución Diaria a 7 Días (Horizonte Semanal)
              </h2>
              <span className="text-xs text-muted-foreground">
                Zona horaria: {forecast?.timezone ?? "America/Lima"} · Fuente: Open-Meteo
              </span>
            </div>

            <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
              <Table>
                <TableHeader className="bg-secondary/50">
                  <TableRow>
                    <TableHead className="w-44 font-bold text-foreground">Variable Meteorológica</TableHead>
                    {dias.map((d, i) => {
                      const { diaLabel, fechaLabel } = formatFechaDia(d.fecha, i);
                      return (
                        <TableHead key={i} className="text-center font-bold">
                          <div>{diaLabel}</div>
                          <div className="text-[10px] text-muted-foreground font-normal">{fechaLabel}</div>
                        </TableHead>
                      );
                    })}
                  </TableRow>
                </TableHeader>
                <TableBody className="text-xs">
                  {/* Fila Condición e Icono */}
                  <TableRow className="bg-muted/15 font-medium">
                    <TableCell className="font-semibold text-foreground">Condición Prevista</TableCell>
                    {dias.map((d, i) => {
                      const meta = getWeatherCondition(d.weather_code);
                      return (
                        <TableCell key={i} className="text-center">
                          <span className="text-lg block">{meta.icono}</span>
                          <span className="text-[10px] text-muted-foreground line-clamp-1">{meta.condicion}</span>
                        </TableCell>
                      );
                    })}
                  </TableRow>

                  {/* Tmin */}
                  <TableRow>
                    <TableCell className="font-semibold flex items-center gap-1.5 text-blue-600">
                      <Thermometer className="size-3.5" /> Temp. Mínima (Tmin)
                    </TableCell>
                    {dias.map((d, i) => {
                      const isSubzero = d.temperatura_min !== null && d.temperatura_min !== undefined && d.temperatura_min <= 0;
                      return (
                        <TableCell
                          key={i}
                          className={`text-center font-mono font-bold ${
                            isSubzero ? "text-blue-600 bg-blue-50/50 dark:bg-blue-950/20" : "text-foreground"
                          }`}
                        >
                          {d.temperatura_min !== null && d.temperatura_min !== undefined
                            ? `${d.temperatura_min.toFixed(1)} °C`
                            : "N/D"}
                        </TableCell>
                      );
                    })}
                  </TableRow>

                  {/* Tmax */}
                  <TableRow>
                    <TableCell className="font-semibold flex items-center gap-1.5 text-amber-600">
                      <Thermometer className="size-3.5" /> Temp. Máxima (Tmax)
                    </TableCell>
                    {dias.map((d, i) => (
                      <TableCell key={i} className="text-center font-mono font-bold text-foreground">
                        {d.temperatura_max !== null && d.temperatura_max !== undefined
                          ? `${d.temperatura_max.toFixed(1)} °C`
                          : "N/D"}
                      </TableCell>
                    ))}
                  </TableRow>

                  {/* Precipitación Acumulada */}
                  <TableRow>
                    <TableCell className="font-semibold flex items-center gap-1.5 text-brand-blue">
                      <CloudRain className="size-3.5" /> Precipitación Acumulada
                    </TableCell>
                    {dias.map((d, i) => {
                      const hasRain = d.precipitacion !== null && d.precipitacion !== undefined && d.precipitacion > 5;
                      return (
                        <TableCell
                          key={i}
                          className={`text-center font-mono font-bold ${
                            hasRain ? "text-brand-blue bg-sky-50/50 dark:bg-sky-950/20" : "text-foreground"
                          }`}
                        >
                          {d.precipitacion !== null && d.precipitacion !== undefined
                            ? `${d.precipitacion.toFixed(1)} mm`
                            : "0.0 mm"}
                        </TableCell>
                      );
                    })}
                  </TableRow>

                  {/* Horas de Precipitación */}
                  <TableRow>
                    <TableCell className="font-semibold text-muted-foreground pl-6">
                      Horas de precipitación
                    </TableCell>
                    {dias.map((d, i) => (
                      <TableCell key={i} className="text-center font-mono text-muted-foreground">
                        {d.horas_precipitacion !== null && d.horas_precipitacion !== undefined
                          ? `${d.horas_precipitacion} h`
                          : "0 h"}
                      </TableCell>
                    ))}
                  </TableRow>

                  {/* Probabilidad de Lluvia */}
                  <TableRow>
                    <TableCell className="font-semibold text-muted-foreground pl-6">
                      Probabilidad máxima
                    </TableCell>
                    {dias.map((d, i) => (
                      <TableCell key={i} className="text-center font-mono text-muted-foreground">
                        {d.probabilidad_precipitacion_max !== null && d.probabilidad_precipitacion_max !== undefined
                          ? `${d.probabilidad_precipitacion_max} %`
                          : "N/D"}
                      </TableCell>
                    ))}
                  </TableRow>

                  {/* Nubosidad */}
                  <TableRow>
                    <TableCell className="font-semibold flex items-center gap-1.5 text-muted-foreground">
                      <CloudSun className="size-3.5" /> Nubosidad Promedio
                    </TableCell>
                    {dias.map((d, i) => (
                      <TableCell key={i} className="text-center font-mono text-muted-foreground">
                        {d.nubosidad !== null && d.nubosidad !== undefined ? `${d.nubosidad} %` : "N/D"}
                      </TableCell>
                    ))}
                  </TableRow>

                  {/* Viento */}
                  <TableRow>
                    <TableCell className="font-semibold flex items-center gap-1.5 text-muted-foreground">
                      <Wind className="size-3.5" /> Racha de Viento Máx.
                    </TableCell>
                    {dias.map((d, i) => (
                      <TableCell key={i} className="text-center font-mono text-muted-foreground">
                        {d.viento !== null && d.viento !== undefined ? `${d.viento.toFixed(1)} km/h` : "N/D"}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

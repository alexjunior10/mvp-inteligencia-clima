import type { LocationDTO } from "@/lib/api/types";
import { getPrioridadOrden } from "@/lib/risk-utils";

export interface MapMarkerItem {
  loc: LocationDTO;
  nivel: string;
  hasActiveRisk: boolean;
}

export interface MapCluster {
  id: string;
  coordinates: [number, number];
  items: MapMarkerItem[];
  maxNivel: string;
  hasActiveRisk: boolean;
  isCluster: boolean;
}

export function normalizeDeptName(name?: string | null): string {
  return (name || "")
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export interface DepartmentAggregation {
  depName: string;
  maxNivel: string;
  monitoredCount: number;
  totalOffices: number;
  officeNames: string[];
}

export function aggregateDepartmentRisk(
  depName: string,
  items: MapMarkerItem[]
): DepartmentAggregation | null {
  const normDep = normalizeDeptName(depName);
  const inDept = items.filter((i) => normalizeDeptName(i.loc.departamento) === normDep);
  if (inDept.length === 0) return null;

  const monitored = inDept.filter((i) => i.hasActiveRisk);
  if (monitored.length === 0) return null;

  const sorted = monitored.slice().sort(
    (a, b) => getPrioridadOrden(a.nivel) - getPrioridadOrden(b.nivel)
  );

  return {
    depName: normDep,
    maxNivel: sorted[0]?.nivel || "Sin datos",
    monitoredCount: monitored.length,
    totalOffices: inDept.length,
    officeNames: monitored.map((m) => m.loc.nombre),
  };
}

/**
 * Clustering geográfico puramente visual según nivel de zoom.
 * - zoom < 1.6: agrupa oficinas cercanas (umbral ~1.25°)
 * - 1.6 <= zoom < 2.6: separa progresivamente (umbral ~0.50°)
 * - zoom >= 2.6: muestra cada oficina individualmente (umbral 0)
 */
export function clusterMapLocations(
  items: MapMarkerItem[],
  zoom: number
): MapCluster[] {
  const threshold = zoom >= 2.6 ? 0 : zoom >= 1.6 ? 0.5 : 1.25;

  if (threshold === 0) {
    return items.map((item) => ({
      id: item.loc.id,
      coordinates: [item.loc.longitud, item.loc.latitud],
      items: [item],
      maxNivel: item.nivel,
      hasActiveRisk: item.hasActiveRisk,
      isCluster: false,
    }));
  }

  // Ordenar de mayor a menor prioridad para que los centros de cluster anclen bien
  const ordered = items.slice().sort(
    (a, b) => getPrioridadOrden(a.nivel) - getPrioridadOrden(b.nivel)
  );

  const clusters: MapCluster[] = [];

  for (const item of ordered) {
    const lon = item.loc.longitud;
    const lat = item.loc.latitud;

    let assigned: MapCluster | null = null;
    let bestDist = Infinity;

    for (const c of clusters) {
      const d = Math.hypot(c.coordinates[0] - lon, c.coordinates[1] - lat);
      if (d <= threshold && d < bestDist) {
        bestDist = d;
        assigned = c;
      }
    }

    if (assigned) {
      assigned.items.push(item);
      const n = assigned.items.length;
      assigned.coordinates = [
        (assigned.coordinates[0] * (n - 1) + lon) / n,
        (assigned.coordinates[1] * (n - 1) + lat) / n,
      ];
      if (
        item.hasActiveRisk &&
        (!assigned.hasActiveRisk ||
          getPrioridadOrden(item.nivel) < getPrioridadOrden(assigned.maxNivel))
      ) {
        assigned.maxNivel = item.nivel;
        assigned.hasActiveRisk = true;
      }
      assigned.isCluster = true;
      assigned.id = assigned.items.map((x) => x.loc.id).sort().join("+");
    } else {
      clusters.push({
        id: item.loc.id,
        coordinates: [lon, lat],
        items: [item],
        maxNivel: item.nivel,
        hasActiveRisk: item.hasActiveRisk,
        isCluster: false,
      });
    }
  }

  return clusters;
}

/**
 * Control de visibilidad y anti-colisión de etiquetas según nivel de zoom.
 */
export function computeVisibleLabels(
  clusters: MapCluster[],
  zoom: number,
  selectedId?: string | null,
  hoveredId?: string | null
): Set<string> {
  const visible = new Set<string>();
  const placed: Array<{ lon: number; lat: number }> = [];

  // Distancia mínima en grados para evitar superposición de etiquetas
  const minLabelDist = 0.42 / Math.max(zoom, 1);

  for (const c of clusters) {
    if (c.isCluster) continue;
    const item = c.items[0];
    if (!item) continue;

    const isFocused = item.loc.id === selectedId || item.loc.id === hoveredId;
    if (isFocused) {
      visible.add(item.loc.id);
      placed.push({ lon: item.loc.longitud, lat: item.loc.latitud });
      continue;
    }

    // Zoom alejado: solo departamentos (no etiquetas individuales)
    if (zoom < 1.6) continue;

    // Zoom intermedio: solo oficinas prioritarias (Muy alto / Alto)
    if (zoom < 2.6 && item.nivel !== "Muy alto" && item.nivel !== "Alto") {
      continue;
    }

    // Evitar colisión entre dos etiquetas cercanas
    const collides = placed.some(
      (p) => Math.hypot(p.lon - item.loc.longitud, p.lat - item.loc.latitud) < minLabelDist
    );
    if (!collides) {
      visible.add(item.loc.id);
      placed.push({ lon: item.loc.longitud, lat: item.loc.latitud });
    }
  }

  return visible;
}


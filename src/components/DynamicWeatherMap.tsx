import { useEffect, useMemo, useRef, useState } from "react";
import {
  Map as MapLibreMap,
  Marker as MapLibreMarker,
  NavigationControl,
  setWorkerUrl,
  type GeoJSONSource,
  type ImageSource,
  type MapLayerMouseEvent,
  type MapMouseEvent,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { scaleLinear } from "d3-scale";
import { contours } from "d3-contour";
import peruGeo from "@/data/peru-departments.json";
import peruOutline from "@/data/peru-outline.json";
import southAmericaNeighbors from "@/data/south-america-neighbors.json";
import type { WeatherGrid14dDTO } from "@/hooks/use-api";
import type { ClimateRiskDTO, LocationDTO } from "@/lib/api/types";
import type { LocalityData as DroughtLocalityData } from "@/data/drought-era5-data";

export type WeatherMapVariable = "tmin" | "tmax" | "precipitacion" | "viento" | "et0";

interface VariableConfig {
  label: string;
  unit: string;
  domain: number[];
  colors: string[];
  contourThresholds: number[];
}

export const WEATHER_VARIABLE_CONFIG: Record<WeatherMapVariable, VariableConfig> = {
  tmin: {
    label: "Temp. Mín. aire (2 m)",
    unit: "°C",
    domain: [-8, -2, 4, 10, 16, 22, 27],
    colors: ["#581C87", "#1D4ED8", "#06B6D4", "#22C55E", "#EAB308", "#EA580C", "#B91C1C"],
    contourThresholds: [-4, 0, 4, 8, 12, 16, 20, 24],
  },
  tmax: {
    label: "Temp. Máx. aire (2 m)",
    unit: "°C",
    domain: [4, 10, 16, 22, 28, 33, 38],
    colors: ["#1D4ED8", "#06B6D4", "#22C55E", "#EAB308", "#F97316", "#DC2626", "#7F1D1D"],
    contourThresholds: [8, 12, 16, 20, 24, 28, 32, 36],
  },
  precipitacion: {
    label: "Precipitación Diaria",
    unit: "mm",
    domain: [0, 2, 8, 18, 35, 60],
    colors: ["#F8FAFC", "#BAE6FD", "#38BDF8", "#0284C7", "#1E40AF", "#6D28D9"],
    contourThresholds: [2, 5, 10, 20, 35, 50],
  },
  viento: {
    label: "Ráfaga / Viento Máx.",
    unit: "km/h",
    domain: [5, 15, 25, 35, 50, 65],
    colors: ["#F0FDF4", "#86EFAC", "#2DD4BF", "#FACC15", "#F97316", "#DC2626"],
    contourThresholds: [15, 25, 35, 45, 55],
  },
  et0: {
    label: "Demanda Evaporativa (ET₀)",
    unit: "mm/día",
    domain: [1.5, 3, 4.5, 6, 7.5],
    colors: ["#E0F2FE", "#BAE6FD", "#FDE68A", "#F59E0B", "#B91C1C"],
    contourThresholds: [2.5, 3.5, 4.5, 5.5, 6.5],
  },
};

const RISK_COLORS: Record<string, string> = {
  "Muy alto": "#DC2626",
  Alto: "#EA580C",
  Moderado: "#CA8A04",
  Bajo: "#16A34A",
  "Muy bajo": "#059669",
  "Sin datos": "#64748B",
  "No calibrado": "#64748B",
};

export function bilinearSample(
  values: Array<number | null>,
  rows: number,
  cols: number,
  bounds: WeatherGrid14dDTO["metadata"]["bounds"],
  lon: number,
  lat: number
): number | null {
  const { latNorth, latSouth, lonWest, lonEast } = bounds;
  if (lat > latNorth || lat < latSouth || lon < lonWest || lon > lonEast) return null;

  const fy = ((latNorth - lat) / (latNorth - latSouth)) * (rows - 1);
  const fx = ((lon - lonWest) / (lonEast - lonWest)) * (cols - 1);

  const r0 = Math.max(0, Math.min(rows - 1, Math.floor(fy)));
  const r1 = Math.max(0, Math.min(rows - 1, r0 + 1));
  const c0 = Math.max(0, Math.min(cols - 1, Math.floor(fx)));
  const c1 = Math.max(0, Math.min(cols - 1, c0 + 1));

  const ty = fy - r0;
  const tx = fx - c0;

  const v00 = values[r0 * cols + c0];
  const v01 = values[r0 * cols + c1];
  const v10 = values[r1 * cols + c0];
  const v11 = values[r1 * cols + c1];

  const corners = [
    { v: v00, w: (1 - tx) * (1 - ty) },
    { v: v01, w: tx * (1 - ty) },
    { v: v10, w: (1 - tx) * ty },
    { v: v11, w: tx * ty },
  ].filter((item): item is { v: number; w: number } => item.v !== null && Number.isFinite(item.v));

  if (corners.length === 0) return null;
  const wSum = corners.reduce((acc, c) => acc + c.w, 0);
  if (wSum <= 0) return corners[0]?.v ?? null;
  return corners.reduce((acc, c) => acc + c.v * c.w, 0) / wSum;
}

function parseRgbCss(rgbStr: string): [number, number, number] {
  const m = rgbStr.match(/(\d+)\D+(\d+)\D+(\d+)/);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return [200, 200, 200];
}

function latToMercatorY(latDeg: number): number {
  const rad = (latDeg * Math.PI) / 180;
  return Math.log(Math.tan(Math.PI / 4 + rad / 2));
}

function mercatorYToLat(y: number): number {
  return ((2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180) / Math.PI;
}

const REGION_LABELS_GEOJSON = {
  type: "FeatureCollection" as const,
  features: [
    { type: "Feature" as const, properties: { name: "PERÚ", kind: "country" }, geometry: { type: "Point" as const, coordinates: [-75.2, -9.8] } },
    { type: "Feature" as const, properties: { name: "ECUADOR", kind: "country" }, geometry: { type: "Point" as const, coordinates: [-78.4, -1.5] } },
    { type: "Feature" as const, properties: { name: "COLOMBIA", kind: "country" }, geometry: { type: "Point" as const, coordinates: [-73.5, 1.2] } },
    { type: "Feature" as const, properties: { name: "BRASIL", kind: "country" }, geometry: { type: "Point" as const, coordinates: [-65.5, -7.2] } },
    { type: "Feature" as const, properties: { name: "BOLIVIA", kind: "country" }, geometry: { type: "Point" as const, coordinates: [-65.2, -16.8] } },
    { type: "Feature" as const, properties: { name: "CHILE", kind: "country" }, geometry: { type: "Point" as const, coordinates: [-69.4, -20.5] } },
    { type: "Feature" as const, properties: { name: "OCÉANO PACÍFICO", kind: "ocean" }, geometry: { type: "Point" as const, coordinates: [-83.2, -12.8] } },
  ],
};

function buildContourGeoJson(
  values: Array<number | null>,
  rows: number,
  cols: number,
  bounds: WeatherGrid14dDTO["metadata"]["bounds"],
  thresholds: number[]
) {
  const clean = values.map((v) => (v === null || !Number.isFinite(v) ? 0 : v));
  const contourGen = contours().size([cols, rows]).thresholds(thresholds);
  const generated = contourGen(clean);

  const { latNorth, latSouth, lonWest, lonEast } = bounds;
  const toLon = (gx: number) => lonWest + (gx / (cols - 1)) * (lonEast - lonWest);
  const toLat = (gy: number) => latNorth - (gy / (rows - 1)) * (latNorth - latSouth);

  const mapRing = (ring: number[][]) => ring.map((pt) => [toLon(pt[0] ?? 0), toLat(pt[1] ?? 0)]);

  return {
    type: "FeatureCollection" as const,
    features: generated.map((g) => ({
      type: "Feature" as const,
      properties: { value: g.value },
      geometry: {
        type: g.type,
        coordinates: g.coordinates.map((poly) => poly.map(mapRing)),
      },
    })),
  };
}

interface DynamicWeatherMapProps {
  grid: WeatherGrid14dDTO | undefined;
  dayIndex: number;
  variable: WeatherMapVariable;
  showSurface: boolean;
  showContours: boolean;
  showOffices: boolean;
  locations: LocationDTO[];
  allRisks: Record<string, ClimateRiskDTO[]>;
  droughtData?: Record<string, DroughtLocalityData>;
  selectedLocId: string;
  onSelectLocation: (locId: string) => void;
}

const DROUGHT_CODE_TO_NIVEL: Record<string, string> = {
  CRITICAMENTE_ESCASA: "Muy alto",
  ESCASA: "Alto",
  LIGERAMENTE_BAJA: "Moderado",
  NORMAL: "Bajo",
  ABUNDANTE: "Muy bajo",
  EXCESIVA: "Muy bajo",
};

export function DynamicWeatherMap({
  grid,
  dayIndex,
  variable,
  showSurface,
  showContours,
  showOffices,
  locations,
  allRisks,
  droughtData,
  selectedLocId,
  onSelectLocation,
}: DynamicWeatherMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const selectedLabelMarkerRef = useRef<MapLibreMarker | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [hoverProbe, setHoverProbe] = useState<{
    lon: number;
    lat: number;
    value: number | null;
  } | null>(null);

  const varCfg = WEATHER_VARIABLE_CONFIG[variable];

  const colorScale = useMemo(() => {
    return scaleLinear<string>().domain(varCfg.domain).range(varCfg.colors).clamp(true);
  }, [varCfg]);

  const activeDaySlice = grid?.days?.[dayIndex] ?? grid?.days?.[0];

  const officesGeoJson = useMemo(() => {
    const features = locations.map((loc) => {
      const list = allRisks[loc.id] || [];
      const primaryRisk = list.slice().sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0];
      const droughtCode = droughtData?.[loc.id]?.windows?.["30"]?.clasificacion?.codigo;
      const nivel =
        primaryRisk?.nivel_riesgo_etiqueta ||
        primaryRisk?.nivel_riesgo ||
        (droughtCode ? DROUGHT_CODE_TO_NIVEL[droughtCode] : undefined) ||
        "Sin datos";
      return {
        type: "Feature" as const,
        properties: {
          id: loc.id,
          nombre: loc.nombre,
          nivel,
          color: RISK_COLORS[nivel] ?? "#64748B",
          selected: loc.id === selectedLocId ? 1 : 0,
        },
        geometry: {
          type: "Point" as const,
          coordinates: [loc.longitud, loc.latitud],
        },
      };
    });

    return {
      type: "FeatureCollection" as const,
      features,
    };
  }, [locations, allRisks, droughtData, selectedLocId]);

  // Inicializar MapLibre GL JS únicamente en cliente
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

    const map = new MapLibreMap({
      container: containerRef.current,
      style: {
        version: 8,
        glyphs: "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
        sources: {
          "south-america-neighbors": {
            type: "geojson",
            data: southAmericaNeighbors as any,
          },
          "peru-departments": {
            type: "geojson",
            data: peruGeo as any,
          },
          "peru-outline": {
            type: "geojson",
            data: peruOutline as any,
          },
          "region-labels": {
            type: "geojson",
            data: REGION_LABELS_GEOJSON as any,
          },
        },
        layers: [
          {
            id: "background",
            type: "background",
            paint: { "background-color": "#DCE6F0" },
          },
          {
            id: "neighbors-base-fill",
            type: "fill",
            source: "south-america-neighbors",
            paint: {
              "fill-color": "#F3F2EE",
              "fill-opacity": 1,
            },
          },
          {
            id: "peru-base-fill",
            type: "fill",
            source: "peru-departments",
            paint: {
              "fill-color": "#F7F6F3",
              "fill-opacity": 1,
            },
          },
          {
            id: "south-america-borders",
            type: "line",
            source: "south-america-neighbors",
            paint: {
              "line-color": "rgba(15, 23, 42, 0.52)",
              "line-width": 1.1,
            },
          },
          {
            id: "peru-dept-lines",
            type: "line",
            source: "peru-departments",
            paint: {
              "line-color": "rgba(30, 41, 59, 0.34)",
              "line-width": 0.75,
            },
          },
          {
            id: "peru-outline-border",
            type: "line",
            source: "peru-outline",
            paint: {
              "line-color": "rgba(15, 23, 42, 0.85)",
              "line-width": 1.6,
            },
          },
          {
            id: "region-labels-text",
            type: "symbol",
            source: "region-labels",
            layout: {
              "text-field": ["get", "name"],
              "text-size": ["case", ["==", ["get", "kind"], "ocean"], 11, 12],
              "text-letter-spacing": 0.14,
            },
            paint: {
              "text-color": ["case", ["==", ["get", "kind"], "ocean"], "rgba(30, 64, 100, 0.75)", "rgba(15, 23, 42, 0.78)"],
              "text-halo-color": "rgba(255, 255, 255, 0.88)",
              "text-halo-width": 1.5,
            },
          },
        ],
      },
      center: [-73.5, -10.5],
      zoom: 4.1,
      minZoom: 3.6,
      maxZoom: 9.5,
      maxBounds: [
        [-91.5, -25.0],
        [-52.0, 5.5],
      ],
      attributionControl: false,
    });

    map.addControl(new NavigationControl({ showCompass: false }), "top-right");

    map.on("error", (err) => {
      console.error("[DynamicWeatherMap] MapLibre error:", err);
      const msg = (err as any)?.error?.message;
      if (typeof msg === "string" && !msg.includes("font")) setMapError(msg);
    });

    const ro = new ResizeObserver(() => {
      map.resize();
    });
    ro.observe(containerRef.current);

    map.on("load", () => {
      map.resize();
      map.fitBounds(
        [
          [-85.5, -21.0],
          [-59.0, 2.5],
        ],
        { padding: 20, duration: 0 }
      );
      map.addSource("weather-contours", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer(
        {
          id: "weather-contours-line",
          type: "line",
          source: "weather-contours",
          paint: {
            "line-color": "rgba(15, 23, 42, 0.42)",
            "line-width": 0.85,
            "line-dasharray": [2, 2],
          },
        },
        "south-america-borders"
      );

      map.addSource("offices-points", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      map.addLayer({
        id: "offices-selected-halo",
        type: "circle",
        source: "offices-points",
        filter: ["==", ["get", "selected"], 1],
        paint: {
          "circle-radius": 13,
          "circle-color": ["get", "color"],
          "circle-opacity": 0.28,
          "circle-stroke-width": 1.5,
          "circle-stroke-color": "#111111",
        },
      });

      map.addLayer({
        id: "offices-circle",
        type: "circle",
        source: "offices-points",
        paint: {
          "circle-radius": ["case", ["==", ["get", "selected"], 1], 7.5, 5.2],
          "circle-color": ["get", "color"],
          "circle-stroke-width": 1.8,
          "circle-stroke-color": "#FFFFFF",
        },
      });

      map.on("click", "offices-circle", (e: MapLayerMouseEvent) => {
        const feat = e.features?.[0];
        const id = feat?.properties?.["id"];
        if (typeof id === "string") {
          onSelectLocation(id);
        }
      });

      map.on("mouseenter", "offices-circle", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "offices-circle", () => {
        map.getCanvas().style.cursor = "";
      });

      setMapReady(true);
    });

    mapRef.current = map;

    return () => {
      ro.disconnect();
      selectedLabelMarkerRef.current?.remove();
      selectedLabelMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

  // Actualizar marcadores de oficinas y etiqueta visible de la localidad seleccionada
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const src = map.getSource("offices-points") as GeoJSONSource | undefined;
    if (src) {
      src.setData(officesGeoJson as any);
    }
    const vis = showOffices ? "visible" : "none";
    if (map.getLayer("offices-circle")) map.setLayoutProperty("offices-circle", "visibility", vis);
    if (map.getLayer("offices-selected-halo")) map.setLayoutProperty("offices-selected-halo", "visibility", vis);

    selectedLabelMarkerRef.current?.remove();
    selectedLabelMarkerRef.current = null;

    const selLoc = locations.find((l) => l.id === selectedLocId);
    if (showOffices && selLoc) {
      const el = document.createElement("div");
      el.className =
        "pointer-events-none rounded-md border border-[#111111]/20 bg-white/95 px-2 py-0.5 text-[11px] font-bold text-[#111111] shadow-xs whitespace-nowrap";
      el.textContent = selLoc.nombre;
      selectedLabelMarkerRef.current = new MapLibreMarker({
        element: el,
        anchor: "bottom",
        offset: [0, -12],
      })
        .setLngLat([selLoc.longitud, selLoc.latitud])
        .addTo(map);
    }
  }, [mapReady, officesGeoJson, showOffices, locations, selectedLocId]);

  // Renderizar superficie continua interpolada + contornos cuando cambia el día o la variable
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !grid || !activeDaySlice) return;

    const values = activeDaySlice[variable] ?? activeDaySlice.tmin;
    const { rows, cols, bounds } = grid.metadata;

    const W = 360;
    const H = 320;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      const imgData = ctx.createImageData(W, H);
      const data = imgData.data;
      const mercNorth = latToMercatorY(bounds.latNorth);
      const mercSouth = latToMercatorY(bounds.latSouth);

      for (let py = 0; py < H; py++) {
        const mercY = mercNorth - (py / (H - 1)) * (mercNorth - mercSouth);
        const lat = mercatorYToLat(mercY);
        for (let px = 0; px < W; px++) {
          const lon = bounds.lonWest + (px / (W - 1)) * (bounds.lonEast - bounds.lonWest);
          const val = bilinearSample(values, rows, cols, bounds, lon, lat);
          const idx = (py * W + px) * 4;
          if (val === null) {
            data[idx + 3] = 0;
          } else {
            const [r, g, b] = parseRgbCss(colorScale(val));
            data[idx] = r;
            data[idx + 1] = g;
            data[idx + 2] = b;
            data[idx + 3] = 216;
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);

      const dataUrl = canvas.toDataURL("image/png");
      const imageCoords: [[number, number], [number, number], [number, number], [number, number]] = [
        [bounds.lonWest, bounds.latNorth],
        [bounds.lonEast, bounds.latNorth],
        [bounds.lonEast, bounds.latSouth],
        [bounds.lonWest, bounds.latSouth],
      ];

      const existingSource = map.getSource("weather-surface") as ImageSource | undefined;
      if (existingSource) {
        existingSource.updateImage({ url: dataUrl, coordinates: imageCoords });
      } else {
        map.addSource("weather-surface", {
          type: "image",
          url: dataUrl,
          coordinates: imageCoords,
        });
        map.addLayer(
          {
            id: "weather-surface-layer",
            type: "raster",
            source: "weather-surface",
            paint: {
              "raster-opacity": 0.86,
              "raster-resampling": "linear",
            },
          },
          "weather-contours-line"
        );
      }
    }

    if (map.getLayer("weather-surface-layer")) {
      map.setLayoutProperty("weather-surface-layer", "visibility", showSurface ? "visible" : "none");
    }

    // Actualizar isolíneas D3
    const contourSrc = map.getSource("weather-contours") as GeoJSONSource | undefined;
    if (contourSrc) {
      if (showContours) {
        const contourGeo = buildContourGeoJson(values, rows, cols, bounds, varCfg.contourThresholds);
        contourSrc.setData(contourGeo as any);
      } else {
        contourSrc.setData({ type: "FeatureCollection", features: [] });
      }
    }
  }, [mapReady, grid, activeDaySlice, variable, colorScale, showSurface, showContours, varCfg]);

  // Sonda de valor meteorológico bajo el cursor
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !grid || !activeDaySlice) return;

    const values = activeDaySlice[variable] ?? activeDaySlice.tmin;
    const { rows, cols, bounds } = grid.metadata;

    const onMove = (e: MapMouseEvent) => {
      const { lng, lat } = e.lngLat;
      const val = bilinearSample(values, rows, cols, bounds, lng, lat);
      setHoverProbe({ lon: lng, lat, value: val });
    };
    const onLeave = () => setHoverProbe(null);

    map.on("mousemove", onMove);
    map.on("mouseout", onLeave);
    return () => {
      map.off("mousemove", onMove);
      map.off("mouseout", onLeave);
    };
  }, [mapReady, grid, activeDaySlice, variable]);

  // Construir gradiente CSS para leyenda cuantitativa D3
  const legendGradient = `linear-gradient(to right, ${varCfg.colors.join(", ")})`;

  return (
    <div className="relative w-full h-full min-h-[520px] overflow-hidden">
      <div ref={containerRef} className="w-full h-full min-h-[520px]" />
      {mapError && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 rounded-md border border-red-300 bg-red-50 px-3 py-1.5 text-xs text-red-700">
          Error MapLibre: {mapError}
        </div>
      )}

      {/* Sonda de lectura espacial bajo el cursor */}
      {hoverProbe && hoverProbe.value !== null && (
        <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-lg border border-border/80 bg-card/92 px-3 py-1.5 text-xs shadow-xs backdrop-blur-xs">
          <span className="text-muted-foreground">{varCfg.label}: </span>
          <strong className="font-mono text-foreground">
            {hoverProbe.value.toFixed(1)} {varCfg.unit}
          </strong>
          <span className="ml-2 font-mono text-[10px] text-muted-foreground">
            ({hoverProbe.lat.toFixed(2)}°, {hoverProbe.lon.toFixed(2)}°)
          </span>
        </div>
      )}

      {/* Leyenda cuantitativa D3 en esquina inferior izquierda */}
      <div className="absolute bottom-20 left-3 z-10 rounded-lg border border-border/80 bg-card/92 px-3 py-2 shadow-sm backdrop-blur-xs w-64 space-y-1">
        <div className="flex items-center justify-between text-[10.5px] font-semibold text-foreground">
          <span>{varCfg.label}</span>
          <span className="font-mono text-muted-foreground">{varCfg.unit}</span>
        </div>
        <div className="h-2.5 w-full rounded-full border border-border/60" style={{ background: legendGradient }} />
        <div className="flex justify-between text-[9.5px] font-mono text-muted-foreground">
          <span>{varCfg.domain[0]}</span>
          <span>{varCfg.domain[Math.floor(varCfg.domain.length / 2)]}</span>
          <span>{varCfg.domain[varCfg.domain.length - 1]}</span>
        </div>
      </div>
    </div>
  );
}

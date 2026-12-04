/**
 * Handler para POST /api/v1/copiloto/evaluate — ANDES CLIMA
 *
 * Motor Real del Copiloto Climático:
 * 1. Valida si la coordenada (lat, lng) está dentro del Perú (Geocodificación inversa Nominatim / BigDataCloud + Bounding Box).
 * 2. Valida si pertenece a los 6 departamentos considerados en la plataforma ANDES CLIMA:
 *    Puno, Ayacucho, Huancavelica, Junín, Huánuco y Cajamarca (además de proximidad a las 11 localidades piloto).
 * 3. Consulta en vivo Open-Meteo (Pronóstico 14 días + ERA5 últimos 30 días + Altitud real m s. n. m.).
 * 4. Consulta en vivo OpenStreetMap Overpass API en torno a (lat, lng) para medir:
 *    - Distancia real en metros a la red vial más cercana y número de vías a <= 500 m (Variable Acceso a rutas).
 *    - Cercanía real a ríos, quebradas o canales a <= 350 m (Pre-verificación de campo OBS-IN-01, OBS-MM-01, OBS-SE-01).
 * 5. Calcula las 6 variables climáticas SARAS V5.24 + Invoca a Gemini 2.5 Flash en vivo para generar
 *    el diagnóstico ejecutivo, preguntas de indagación crediticia y recomendaciones de otorgamiento.
 */

import { LOCALIDADES } from '../../../lib/climate-data';

export const DEPARTAMENTOS_PLATAFORMA = [
  'Puno',
  'Cusco',
  'Ayacucho',
  'Huancavelica',
  'Junín',
  'Huánuco',
  'Cajamarca',
] as const;

type NivelAlertaNormal = 'Sin alerta' | 'Alta' | 'Crítica';
type NivelAccesoRutas = 'Sin alerta' | 'Alta' | 'Crítico';
type RespuestaCampo = 'Sí' | 'No' | 'No aplica';

export interface CopilotoEvaluateRequest {
  lat?: number;
  lng?: number;
  modoUbicacion?: 'distrito' | 'gps' | 'coordenada';
  departamentoSeleccionado?: string;
  provinciaSeleccionada?: string;
  distritoSeleccionado?: string;
  ruta: 'AGROPECUARIO' | 'PYME';
  giroLabel: string;
  subtipoAgro?: 'AGRICOLA' | 'PECUARIO';
  destino?: string;
  montoSoles?: number;
  plazoMeses?: number;
  tenenciaLocalParcela?: string;
  antiguedadActividadAnios?: number;
  dependenciaIngresos?: string;
  sexoTitular?: 'F' | 'M';
  tipoCarteraSbs?: string;
  checklistSummary?: {
    nivelChecklist: string;
    totalMejoras: number;
    mejorasPrioritarias: number;
    brechasTexto: string[];
  };
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function normalizarSinTildes(str: string): string {
  return (str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * 1. Geocodificación inversa real (BigDataCloud + Nominatim fallback) para saber País, Departamento, Provincia y Distrito
 */
async function reverseGeocodeCoordinate(lat: number, lng: number): Promise<{
  enPeru: boolean;
  paisDetectado: string;
  departamento: string;
  provincia: string;
  distrito: string;
  localidadCercanaPlataforma?: {
    nombre: string;
    departamento: string;
    oficina: string;
    distanciaKm: number;
  };
}> {
  // Encontrar la localidad piloto más cercana de las 11 de la plataforma
  let minLoc = LOCALIDADES[0]!;
  let minDistM = Infinity;
  for (const loc of LOCALIDADES) {
    const d = haversineMeters(lat, lng, loc.lat, loc.lng);
    if (d < minDistM) {
      minDistM = d;
      minLoc = loc;
    }
  }
  const distanciaKm = Number((minDistM / 1000).toFixed(1));

  // Verificación rápida de bounding box continental del Perú (-18.45 a -0.01 lat, -81.45 a -68.60 lng)
  const dentroBoundingBoxPeru =
    lat >= -18.45 && lat <= -0.01 && lng >= -81.45 && lng <= -68.6;

  if (!dentroBoundingBoxBoxCheck(lat, lng)) {
    return {
      enPeru: false,
      paisDetectado: 'Fuera del rango geográfico del Perú',
      departamento: '',
      provincia: '',
      distrito: '',
    };
  }

  // Consultar API gratuita de geocodificación inversa BigDataCloud (sin rate limit estricto)
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=es`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (res.ok) {
      const data: any = await res.json();
      const countryCode = String(data.countryCode || '').toUpperCase();
      const countryName = String(data.countryName || '');
      const enPeru = countryCode === 'PE' || /peru|perú/i.test(countryName);

      // Extraer departamento, provincia y distrito de principalSubdivision y localityInfo
      let departamento = String(data.principalSubdivision || '')
        .replace(/^Departamento de\s+/i, '')
        .replace(/^Región\s+/i, '')
        .replace(/^Gobierno Regional de\s+/i, '')
        .trim();

      const admin: any[] = data.localityInfo?.administrative || [];
      const provObj = admin.find((a) => a.adminLevel === 6) || admin[2];
      const distObj = admin.find((a) => a.adminLevel === 8) || admin[3];

      const provincia = String(provObj?.name || data.city || minLoc.provincia || '')
        .replace(/^Provincia de\s+/i, '')
        .trim();
      const distrito = String(distObj?.name || data.locality || minLoc.nombre || '')
        .replace(/^Distrito de\s+/i, '')
        .trim();

      if (!departamento && distanciaKm <= 65) {
        departamento = minLoc.region;
      }

      return {
        enPeru,
        paisDetectado: countryName || (enPeru ? 'Perú' : 'Exterior / Océano'),
        departamento,
        provincia,
        distrito,
        localidadCercanaPlataforma: {
          nombre: minLoc.nombre,
          departamento: minLoc.region,
          oficina: minLoc.oficina,
          distanciaKm,
        },
      };
    }
  } catch {
    // Fallback a validación por proximidad a las localidades de la plataforma si falla la red
  }

  return {
    enPeru: dentroBoundingBoxPeru,
    paisDetectado: dentroBoundingBoxPeru ? 'Perú' : 'Fuera del Perú',
    departamento: distanciaKm <= 120 ? minLoc.region : 'Otro departamento',
    provincia: distanciaKm <= 120 ? minLoc.provincia || minLoc.nombre : '',
    distrito: distanciaKm <= 120 ? minLoc.nombre : '',
    localidadCercanaPlataforma: {
      nombre: minLoc.nombre,
      departamento: minLoc.region,
      oficina: minLoc.oficina,
      distanciaKm,
    },
  };
}

function dentroBoundingBoxBoxCheck(lat: number, lng: number): boolean {
  return lat >= -18.45 && lat <= -0.01 && lng >= -81.45 && lng <= -68.6;
}

async function resolveDistrictCoordinate(
  distrito: string,
  provincia: string,
  departamento: string
): Promise<{ lat: number; lng: number } | null> {
  const q = [distrito, provincia, departamento, 'Peru'].filter(Boolean).join(', ');
  try {
    const omUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      distrito
    )}&count=5&language=es&format=json&countryCode=PE`;
    const res = await fetch(omUrl, { signal: AbortSignal.timeout(3500) });
    if (res.ok) {
      const j: any = await res.json();
      const results: any[] = j?.results || [];
      const depNorm = normalizarSinTildes(departamento);
      const match =
        results.find((r) => normalizarSinTildes(r.admin1 || '').includes(depNorm)) || results[0];
      if (match && typeof match.latitude === 'number' && typeof match.longitude === 'number') {
        return { lat: Number(match.latitude.toFixed(5)), lng: Number(match.longitude.toFixed(5)) };
      }
    }
  } catch {
    // fallback Nominatim
  }

  try {
    const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      q
    )}&format=json&limit=1&countrycodes=pe`;
    const res = await fetch(nomUrl, {
      headers: { 'User-Agent': 'AndesClima-CajaLosAndes/1.0' },
      signal: AbortSignal.timeout(3500),
    });
    if (res.ok) {
      const arr: any[] = await res.json();
      if (arr[0]?.lat && arr[0]?.lon) {
        return {
          lat: Number(Number(arr[0].lat).toFixed(5)),
          lng: Number(Number(arr[0].lon).toFixed(5)),
        };
      }
    }
  } catch {
    // sin resultado
  }
  return null;
}

/**
 * 2. Consulta en vivo a Open-Meteo (Pronóstico 14 días + Histórico ERA5 30 días + últimos 7/14 días)
 */
async function fetchOpenMeteoTelemetry(lat: number, lng: number): Promise<{
  altitudMsnm: number;
  tmin14d: number;
  tmax14d: number;
  ppt14dMm: number;
  diasHelada14d: number;
  maxPptDiaria14dMm: number;
  pptUltimos7dMm: number;
  pptUltimos14dMm: number;
  pptUltimos30dMm: number;
  anomaliaEra5_30dPct: number;
}> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&past_days=30&forecast_days=14&timezone=America%2FLima`;
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) {
    throw new Error(`Open-Meteo HTTP ${res.status}`);
  }
  const data: any = await res.json();
  const altitudMsnm = Math.round(Number(data.elevation ?? 3400));
  const tminsAll: number[] = data.daily?.temperature_2m_min ?? [];
  const tmaxsAll: number[] = data.daily?.temperature_2m_max ?? [];
  const pptsAll: number[] = data.daily?.precipitation_sum ?? [];

  // Los primeros 30 días son past_days=30 (histórico reciente), los últimos 14 son el pronóstico 14d
  const pptsPast30 = pptsAll.slice(0, 30);
  const pptsPast14 = pptsPast30.slice(-14);
  const pptsPast7 = pptsPast30.slice(-7);
  const tminsForecast14 = tminsAll.slice(-14);
  const tmaxsForecast14 = tmaxsAll.slice(-14);
  const pptsForecast14 = pptsAll.slice(-14);

  const tmin14d =
    tminsForecast14.length > 0 ? Number(Math.min(...tminsForecast14).toFixed(1)) : 2.0;
  const tmax14d =
    tmaxsForecast14.length > 0 ? Number(Math.max(...tmaxsForecast14).toFixed(1)) : 18.0;
  const ppt14dMm = Number(
    pptsForecast14.reduce((acc, v) => acc + (Number(v) || 0), 0).toFixed(1)
  );
  const maxPptDiaria14dMm =
    pptsForecast14.length > 0 ? Number(Math.max(...pptsForecast14).toFixed(1)) : 0;
  const diasHelada14d = tminsForecast14.filter((t) => Number(t) <= 0).length;

  const pptUltimos7dMm = Number(
    pptsPast7.reduce((acc, v) => acc + (Number(v) || 0), 0).toFixed(1)
  );
  const pptUltimos14dMm = Number(
    pptsPast14.reduce((acc, v) => acc + (Number(v) || 0), 0).toFixed(1)
  );
  const pptUltimos30dMm = Number(
    pptsPast30.reduce((acc, v) => acc + (Number(v) || 0), 0).toFixed(1)
  );

  // Normal climatológica mensual referencial según altitud/época (~55 mm en transición/secano, ~110 mm en lluvia)
  const mesActual = new Date().getMonth() + 1;
  const normalMensualMm = mesActual >= 11 || mesActual <= 3 ? 115 : 42;
  const anomaliaEra5_30dPct = Math.round(
    ((pptUltimos30dMm - normalMensualMm) / Math.max(normalMensualMm, 10)) * 100
  );

  return {
    altitudMsnm,
    tmin14d,
    tmax14d,
    ppt14dMm,
    diasHelada14d,
    maxPptDiaria14dMm,
    pptUltimos7dMm,
    pptUltimos14dMm,
    pptUltimos30dMm,
    anomaliaEra5_30dPct: Math.max(-85, Math.min(250, anomaliaEra5_30dPct)),
  };
}

/**
 * 2B. Perfil topográfico local (~350 m alrededor) para detectar si está en fondo de quebrada/depresión o zona alta
 */
async function fetchTopographyProfile(
  lat: number,
  lng: number,
  altitudCentro: number
): Promise<{
  posicionRelativa: 'fondo_quebrada' | 'zona_alta' | 'terreno_medio';
  diferenciaMetros: number;
  etiqueta: string;
  detalle: string;
}> {
  const delta = 0.0032; // ~350 m
  const lats = [
    (lat + delta).toFixed(5),
    (lat - delta).toFixed(5),
    lat.toFixed(5),
    lat.toFixed(5),
  ].join(',');
  const lngs = [
    lng.toFixed(5),
    lng.toFixed(5),
    (lng + delta).toFixed(5),
    (lng - delta).toFixed(5),
  ].join(',');

  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/elevation?latitude=${lats}&longitude=${lngs}`,
      { signal: AbortSignal.timeout(2500) }
    );
    if (res.ok) {
      const d: any = await res.json();
      const elevs: number[] = Array.isArray(d?.elevation) ? d.elevation.map(Number) : [];
      if (elevs.length === 4 && elevs.every((n) => Number.isFinite(n))) {
        const avg = elevs.reduce((a, b) => a + b, 0) / 4;
        const diff = Math.round(altitudCentro - avg);
        if (diff <= -8) {
          return {
            posicionRelativa: 'fondo_quebrada',
            diferenciaMetros: diff,
            etiqueta: `Zona baja / encajonada (${diff} m respecto al entorno)`,
            detalle: `El punto está ${Math.abs(diff)} m por debajo del terreno circundante (~350 m): mayor riesgo de empozamiento o escorrentía en lluvias fuertes.`,
          };
        }
        if (diff >= 10) {
          return {
            posicionRelativa: 'zona_alta',
            diferenciaMetros: diff,
            etiqueta: `Ladera / zona elevada (+${diff} m respecto al entorno)`,
            detalle: `Ubicado ${diff} m por encima del entorno cercano: menor riesgo de anegamiento directo, pero más expuesto a viento o frío nocturno.`,
          };
        }
        return {
          posicionRelativa: 'terreno_medio',
          diferenciaMetros: diff,
          etiqueta: 'Terreno plano / ladera media',
          detalle: 'Elevación similar al entorno inmediato (~350 m), sin encajonamiento pronunciado.',
        };
      }
    }
  } catch {
    // fallback silencioso
  }

  return {
    posicionRelativa: 'terreno_medio',
    diferenciaMetros: 0,
    etiqueta: 'Referencia altitudinal estándar',
    detalle: `Altitud referencial de ${altitudCentro} m s. n. m.`,
  };
}

/**
 * 3. Consulta en vivo a OpenStreetMap (Overpass API) para medir distancia real a carreteras y ríos/quebradas
 */
export interface OsmWaterwaySegment {
  id: string;
  nombre: string;
  tipo: 'rio' | 'quebrada_intermitente' | 'canal';
  intermitente: boolean;
  distanciaMinimaMetros: number;
  points: Array<{ lat: number; lng: number }>;
}

export interface OsmBridgeItem {
  id: string;
  nombre: string;
  distanciaMetros: number;
  lat: number;
  lng: number;
}

export interface OsmRoadSegment {
  id: string;
  nombre: string;
  distanciaMinimaMetros: number;
  points: Array<{ lat: number; lng: number }>;
}

async function fetchOsmRoadAndRiverProximity(lat: number, lng: number): Promise<{
  overpassOk: boolean;
  distanciaRedVialMetros: number;
  rutasDentro500m: number;
  cercaRioQuebrada: boolean;
  distanciaRioMetros: number | null;
  nombreViaMasCercana?: string;
  nombreRioMasCercano?: string;
  trazosQuebradasRios: OsmWaterwaySegment[];
  puentesCercanos: OsmBridgeItem[];
  trazosVias: OsmRoadSegment[];
}> {
  const query = `[out:json][timeout:6];(way["highway"~"trunk|primary|secondary|tertiary|unclassified|residential|track"](around:1200,${lat},${lng});way["waterway"~"river|stream|canal|ditch|drain"](around:1500,${lat},${lng}););out geom 60;`;
  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(6500),
      });

      if (!res.ok) continue;
      const data: any = await res.json();
      const elements: any[] = data.elements || [];

      let minRoadDist = 1200;
      let roadsWithin500 = 0;
      let closestRoadName: string | undefined;

      let minWaterDist: number | null = null;
      let closestWaterName: string | undefined;
      const trazosQuebradasRios: OsmWaterwaySegment[] = [];
      const puentesCercanos: OsmBridgeItem[] = [];
      const trazosVias: OsmRoadSegment[] = [];

      for (const el of elements) {
        const geom: Array<{ lat: number; lon: number }> = Array.isArray(el.geometry)
          ? el.geometry
          : el.center || (el.lat && el.lon)
          ? [{ lat: el.center?.lat ?? el.lat, lon: el.center?.lon ?? el.lon }]
          : [];

        if (geom.length === 0) continue;

        let minElDist = Infinity;
        let closestPt = geom[0];
        for (const pt of geom) {
          if (typeof pt.lat !== 'number' || typeof pt.lon !== 'number') continue;
          const d = Math.round(haversineMeters(lat, lng, pt.lat, pt.lon));
          if (d < minElDist) {
            minElDist = d;
            closestPt = pt;
          }
        }
        if (!Number.isFinite(minElDist)) continue;

        if (el.tags?.highway) {
          const roadName = el.tags.name || el.tags.ref || el.tags.highway;
          if (minElDist < minRoadDist) {
            minRoadDist = minElDist;
            closestRoadName = roadName;
          }
          if (minElDist <= 500) roadsWithin500++;

          if (el.tags?.bridge === 'yes' || el.tags?.ford) {
            const midPt = geom[Math.floor(geom.length / 2)] || closestPt;
            if (midPt && typeof midPt.lat === 'number' && typeof midPt.lon === 'number') {
              puentesCercanos.push({
                id: String(el.id || puentesCercanos.length),
                nombre: el.tags.name || (el.tags.ford ? 'Baden / cruce de río' : 'Puente vehicular/rural'),
                distanciaMetros: minElDist,
                lat: midPt.lat,
                lng: midPt.lon,
              });
            }
          }

          if (geom.length >= 2 && trazosVias.length < 8) {
            trazosVias.push({
              id: String(el.id || trazosVias.length),
              nombre: String(roadName),
              distanciaMinimaMetros: minElDist,
              points: geom
                .filter((p) => typeof p.lat === 'number' && typeof p.lon === 'number')
                .map((p) => ({ lat: p.lat, lng: p.lon })),
            });
          }
        }

        if (el.tags?.waterway) {
          const wType = String(el.tags.waterway);
          const isIntermittent =
            el.tags.intermittent === 'yes' ||
            el.tags.seasonal === 'yes' ||
            wType === 'stream' ||
            wType === 'drain' ||
            /quebrada|riachuelo|seco/i.test(String(el.tags.name || ''));

          const labelName =
            el.tags.name ||
            (wType === 'river'
              ? 'Río principal'
              : wType === 'canal' || wType === 'ditch'
              ? 'Canal / Acequia'
              : 'Quebrada / Cauce estacional');

          if (minWaterDist === null || minElDist < minWaterDist) {
            minWaterDist = minElDist;
            closestWaterName = labelName;
          }

          if (geom.length >= 2) {
            trazosQuebradasRios.push({
              id: String(el.id || trazosQuebradasRios.length),
              nombre: labelName,
              tipo:
                wType === 'river'
                  ? 'rio'
                  : wType === 'canal' || wType === 'ditch'
                  ? 'canal'
                  : 'quebrada_intermitente',
              intermitente: isIntermittent,
              distanciaMinimaMetros: minElDist,
              points: geom
                .filter((p) => typeof p.lat === 'number' && typeof p.lon === 'number')
                .map((p) => ({ lat: p.lat, lng: p.lon })),
            });
          }
        }
      }

      trazosQuebradasRios.sort((a, b) => a.distanciaMinimaMetros - b.distanciaMinimaMetros);
      puentesCercanos.sort((a, b) => a.distanciaMetros - b.distanciaMetros);
      trazosVias.sort((a, b) => a.distanciaMinimaMetros - b.distanciaMinimaMetros);

      return {
        overpassOk: true,
        distanciaRedVialMetros: minRoadDist,
        rutasDentro500m: roadsWithin500,
        cercaRioQuebrada: minWaterDist !== null && minWaterDist <= 450,
        distanciaRioMetros: minWaterDist,
        ...(closestRoadName ? { nombreViaMasCercana: closestRoadName } : {}),
        ...(closestWaterName ? { nombreRioMasCercano: closestWaterName } : {}),
        trazosQuebradasRios: trazosQuebradasRios.slice(0, 12),
        puentesCercanos: puentesCercanos.slice(0, 4),
        trazosVias: trazosVias.slice(0, 6),
      };
    } catch {
      // probar siguiente espejo Overpass
    }
  }

  // Si ningún espejo Overpass respondió a tiempo, NO dibujar curvas falsas repetidas
  return {
    overpassOk: false,
    distanciaRedVialMetros: 450,
    rutasDentro500m: 1,
    cercaRioQuebrada: false,
    distanciaRioMetros: null,
    puentesCercanos: [],
    trazosVias: [],
    trazosQuebradasRios: [],
  };
}

export interface SigridCriticalPoint {
  fuenteOficial: 'CENEPRED / SIGRID · ANA';
  cuenca: string;
  fuenteHidrica: string;
  nombre: string;
  distrito: string;
  peligro: string;
  nivelPeligro: string;
  lat?: number;
  lng?: number;
}

/**
 * 3B. Consulta en vivo al servicio público ArcGIS REST de CENEPRED / SIGRID (ANA Puntos y Tramos Críticos 2027)
 */
async function fetchCenepredSigridOfficial(
  lat: number,
  lng: number
): Promise<{
  consultadoEnVivo: boolean;
  encontroRegistroOficial: boolean;
  puntosCriticos: SigridCriticalPoint[];
}> {
  const base =
    'https://sigrid.cenepred.gob.pe/arcgis/rest/services/sectores/COEN_FEN_2027/MapServer';
  const queryParams = `geometry=${lng},${lat}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&distance=5000&units=esriSRUnit_Meter&outFields=cuenca,fuente,nombre,distrito,peligro,niv_peligr&returnGeometry=true&outSR=4326&f=json`;

  try {
    const [resPuntos, resTramos] = await Promise.all([
      fetch(`${base}/25/query?${queryParams}`, { signal: AbortSignal.timeout(3500) }).catch(
        () => null
      ),
      fetch(`${base}/24/query?${queryParams}`, { signal: AbortSignal.timeout(3500) }).catch(
        () => null
      ),
    ]);

    const rawFeatures: any[] = [];
    let anyOk = false;

    if (resPuntos && resPuntos.ok) {
      anyOk = true;
      const d1: any = await resPuntos.json();
      if (Array.isArray(d1?.features)) rawFeatures.push(...d1.features);
    }
    if (resTramos && resTramos.ok) {
      anyOk = true;
      const d2: any = await resTramos.json();
      if (Array.isArray(d2?.features)) rawFeatures.push(...d2.features);
    }

    const seen = new Set<string>();
    const puntosCriticos: SigridCriticalPoint[] = [];

    for (const f of rawFeatures) {
      const a = f?.attributes || {};
      const g = f?.geometry || {};
      const nombre = String(a.nombre || a.cuenca || 'Punto crítico ANA').trim();
      const peligro = String(a.peligro || 'Inundación / Flujo de detritos').trim();
      const key = `${nombre}-${peligro}`;
      if (seen.has(key)) continue;
      seen.add(key);

      let ptLat: number | undefined;
      let ptLng: number | undefined;
      if (typeof g.y === 'number' && typeof g.x === 'number') {
        ptLat = g.y;
        ptLng = g.x;
      } else if (Array.isArray(g.paths) && Array.isArray(g.paths[0]?.[0])) {
        ptLng = Number(g.paths[0][0][0]);
        ptLat = Number(g.paths[0][0][1]);
      }

      puntosCriticos.push({
        fuenteOficial: 'CENEPRED / SIGRID · ANA',
        cuenca: String(a.cuenca || '').trim(),
        fuenteHidrica: String(a.fuente || 'Río / Quebrada').trim(),
        nombre,
        distrito: String(a.distrito || '').trim(),
        peligro,
        nivelPeligro: String(a.niv_peligr || 'Alto').trim(),
        ...(typeof ptLat === 'number' && Number.isFinite(ptLat) ? { lat: ptLat } : {}),
        ...(typeof ptLng === 'number' && Number.isFinite(ptLng) ? { lng: ptLng } : {}),
      });
      if (puntosCriticos.length >= 4) break;
    }

    return {
      consultadoEnVivo: anyOk,
      encontroRegistroOficial: puntosCriticos.length > 0,
      puntosCriticos,
    };
  } catch {
    return {
      consultadoEnVivo: false,
      encontroRegistroOficial: false,
      puntosCriticos: [],
    };
  }
}

/**
 * 4. Invocación en vivo a Gemini 2.5 Flash con GEMINI_API_KEY del servidor
 */
async function generateCopilotoAiWithGemini(params: {
  req: CopilotoEvaluateRequest;
  ubicacionTexto: string;
  altitudMsnm: number;
  osm: {
    distanciaRedVialMetros: number;
    rutasDentro500m: number;
    cercaRioQuebrada: boolean;
    distanciaRioMetros: number | null;
    nombreViaMasCercana?: string;
    nombreRioMasCercano?: string;
  };
  sigrid: {
    consultadoEnVivo: boolean;
    encontroRegistroOficial: boolean;
    puntosCriticos: SigridCriticalPoint[];
  };
  topografiaLocal?: {
    posicionRelativa: string;
    diferenciaMetros: number;
    etiqueta: string;
    detalle: string;
  };
  alertaCoherenciaVisita?: {
    activa: boolean;
    nivel: 'ALTA' | 'MODERADA' | 'NORMAL';
    mensaje: string;
  };
  clima: {
    inundacion: NivelAlertaNormal;
    huayco: NivelAlertaNormal;
    heladas: NivelAlertaNormal;
    sequia: NivelAlertaNormal;
    accesoRutas: NivelAccesoRutas;
    distanciaRedVialMetros: number;
    alertaFenActiva: boolean;
    nivelClima: string;
    puntajeClima: number;
    puntajeMaximo: number;
    riesgoIntegral: string;
  };
  telemetria: {
    tmin14d: number;
    ppt14dMm: number;
    anomaliaEra5_30dPct: number;
    avisoMeteorologico: string;
  };
}): Promise<{
  modeloUtilizado: string;
  generadoConIaReal: boolean;
  resumenEjecutivoIa: string;
  preguntasIndagacion: Array<{
    id: string;
    foco: string;
    pregunta: string;
    queValidar: string;
  }>;
  recomendacionesOtorgamiento: Array<{
    titulo: string;
    detalle: string;
    prioridad: 'ALTA' | 'PREVENTIVA';
  }>;
  impactoAmpliadoIa?: {
    tituloBloque: string;
    tarjeta1: { titulo: string; detalle: string };
    tarjeta2: { titulo: string; detalle: string };
  };
} | null> {
  const apiKey = (process.env['GEMINI_API_KEY'] || '').trim();
  if (!apiKey) return null;

  const model = (process.env['GEMINI_MODEL'] || 'gemini-2.5-flash').trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const rioDetalle =
    params.osm.distanciaRioMetros !== null
      ? `SÍ se detectó cauce/quebrada/río cercano a ${params.osm.distanciaRioMetros} metros (${
          params.osm.nombreRioMasCercano || 'cauce registrado'
        }) — Cercanía crítica ≤ 380m: ${params.osm.cercaRioQuebrada ? 'SÍ' : 'NO'}`
      : 'No se detectó río ni quebrada principal cerca del punto evaluado';

  const viaDetalle = `Vía más cercana a ${params.osm.distanciaRedVialMetros} metros (${
    params.osm.nombreViaMasCercana || 'camino o vía local'
  }), con ${params.osm.rutasDentro500m} vía(s) cercana(s)`;

  const sigridDetalle = params.sigrid.encontroRegistroOficial
    ? `SÍ — Se encontraron ${params.sigrid.puntosCriticos.length} zona(s) de peligro oficial registrada(s) cerca: ${params.sigrid.puntosCriticos
        .map((p) => `${p.fuenteHidrica} ${p.nombre} (${p.cuenca || 'zona local'}): ${p.peligro} — Nivel ${p.nivelPeligro}`)
        .join(' | ')}`
    : params.sigrid.consultadoEnVivo
    ? 'Sin zonas de desastre oficial registradas cerca.'
    : 'Sin alertas oficiales adicionales en el registro nacional.';

  const topoDetalle = params.topografiaLocal
    ? `${params.topografiaLocal.etiqueta} (${params.topografiaLocal.detalle})`
    : 'Terreno sin desnivel marcado';

  const lluviaNivelTexto =
    params.telemetria.ppt14dMm >= 100
      ? 'Lluvias muy fuertes previstas para los próximos 14 días'
      : params.telemetria.ppt14dMm >= 45
      ? 'Lluvias moderadas previstas para los próximos 14 días'
      : 'Pocas lluvias o tiempo seco previsto para los próximos 14 días';

  const frioNivelTexto =
    params.telemetria.tmin14d <= 0
      ? 'Riesgo alto de heladas nocturnas'
      : params.telemetria.tmin14d <= 5
      ? 'Noches frías sin helada severa'
      : 'Noches templadas, sin riesgo de heladas';

  const visitaDetalle = params.alertaCoherenciaVisita
    ? `${params.alertaCoherenciaVisita.nivel}: ${params.alertaCoherenciaVisita.mensaje}`
    : 'Sin alertas recientes de lluvia en visita';

  const pisoEcologico =
    params.altitudMsnm < 1200
      ? 'Selva / Ceja de Selva o Valle Cálido (clima húmedo/cálido)'
      : params.altitudMsnm <= 2800
      ? 'Valle Interandino / Quechua (clima templado de ladera)'
      : 'Sierra Alta / Altoandina (frío nocturno y heladas estacionales)';

  const esPyme = params.req.ruta === 'PYME';

  const prompt = `Eres el Copiloto Climático de Caja Los Andes (Perú).
Analiza la siguiente solicitud territorial y devuelve ÚNICAMENTE un objeto JSON válido con la estructura indicada.
REGLAS ESTRICTAS DE LENGUAJE Y NEGOCIO:
1. LENGUAJE CLARO Y BREVE PARA ASESORES: El asesor que lee esto necesita ideas rápidas, NO párrafos largos ni tecnicismos. Está PROHIBIDO usar "mm", "m s. n. m.", "anomalía %", "CENEPRED", "SIGRID", "ANA", "OSM", "escorrentía" o distancias exactas en metros (como "a 450 metros"). Usa frases cortas y cotidianas.
2. INTEGRA RIESGOS Y MATICES: Si hay nombre real de río/quebrada o vía cercana, menciónalo. Si el terreno está en parte alta pero llueve fuerte, señala el riesgo de deslizamientos o daños al camino/cultivo.
3. PROHIBIDO sugerir plazos fijos en meses (ej. "12 meses"), montos exactos, tasas o porcentajes fijos.
4. CATÁLOGO PÚBLICO DE PRODUCTOS CAJA LOS ANDES (losandes.pe) — úsalo según la actividad:
   - Agropecuario / Rural: Crédito Agropecuario (Agrícola o Pecuario, con frecuencias según ciclo productivo y opción de periodo de gracia según producto), Crédito Estacional, Crédito Awa (agua, reservorios o drenajes rurales), Crédito Grupal.
   - PYME / Comercio: Crédito PYME (capital de trabajo o activos fijos/resguardo del local), Crédito Mujer Luchadora, Tu Credi Chamba.
   - Seguros públicos: Seguro Agrícola de Rendimiento (cubre cultivos ante lluvias excesivas, heladas y sequías), Seguro Multiriesgo (Negocio Seguro, cubre mercadería y local ante desastres naturales), Seguro de Desgravamen / Microseguro de Vida.
5. MIRADA INTEGRAL SEGÚN ACTIVIDAD Y PISO ECOLÓGICO (${pisoEcologico}):
   - ${
     esPyme
       ? `ENFOQUE PYME (Economía BCRP/INEI + Salud MINSA): Analiza cómo las lluvias/huaycos o bloqueos de carreteras encarecen alimentos, insumos y fletes (presión de precios/inflación local), reducen márgenes o ventas por menor tránsito, y qué riesgos de salud/operación existen (ej. dengue/leptospirosis tras lluvias en zonas cálidas/húmedas, IRA en sierra alta, cortes de luz/agua).`
       : `ENFOQUE AGROPECUARIO (Cultivos/Ganado de la zona + Salud MINSA): Analiza qué cultivos o crianzas típicas de ${params.ubicacionTexto} (${pisoEcologico}) sufren más con este clima (ej. rancha/pudrición/hongos/roya por exceso de lluvia, quema de cultivos o estrés de ganado por helada, falta de pasto) Y qué riesgos de salud pueden afectar al titular o trabajadores según MINSA (dengue, malaria o leptospirosis en zonas cálidas/húmedas con agua empozada; infecciones respiratorias/IRA en sierra alta con heladas).`
   }
6. Preguntas de Comité: máximo 2 preguntas breves (1 línea) combinando riesgo climático/acceso y el impacto productivo, económico o de salud detectado.
7. Recomendaciones: SOLO 2 puntos cortos y accionables (máximo 2 líneas por punto). No repitas la oferta comercial de crédito/seguro porque va en su propia tarjeta.

DATOS DETECTADOS EN LA ZONA:
- Ubicación evaluada: ${params.ubicacionTexto} (${pisoEcologico})
- Relieve / Ubicación del terreno: ${topoDetalle}
- Zonas de peligro oficial cercanas: ${sigridDetalle}
- Ríos o quebradas cercanas: ${rioDetalle}
- Caminos o vías cercanas: ${viaDetalle}
- Clima próximos 14 días: ${lluviaNivelTexto} | ${frioNivelTexto}
- Lluvias recientes (coherencia de fotos de visita): ${visitaDetalle}
- Alertas detectadas: Huayco=${params.clima.huayco}, Inundación=${params.clima.inundacion}, Heladas=${params.clima.heladas}, Sequía=${params.clima.sequia}, Accesibilidad=${params.clima.accesoRutas}, Fenómeno El Niño=${params.clima.alertaFenActiva ? 'Activo' : 'Sin alerta'}.
- Nivel Climático: ${params.clima.nivelClima} | Riesgo Integral Final: ${params.clima.riesgoIntegral}.

ACTIVIDAD PRODUCTIVA DEL CLIENTE:
- Segmento: ${params.req.ruta} | Actividad: ${params.req.giroLabel}

Devuelve EXACTAMENTE este esquema JSON en español sencillo, breve y directo:
{
  "resumenEjecutivoIa": "Síntesis clara de máximo 2 a 3 líneas explicando la zona, las alertas críticas, la ubicación del terreno y ríos/caminos cercanos.",
  "impactoAmpliadoIa": {
    "tituloBloque": "${
      esPyme
        ? 'Impacto Económico, Precios y Salud'
        : 'Riesgos en Producción de la Zona y Salud'
    }",
    "tarjeta1": {
      "titulo": "${
        esPyme
          ? 'Precios, Insumos y Ventas (Visión Económica)'
          : 'Cultivos o Crianzas Vulnerables en la Zona'
      }",
      "detalle": "Máximo 2 líneas cortas y concretas sobre cómo el clima afecta precios/fletes/margen (si es PYME) o los productos agrícolas/pecuarios típicos de esta zona (si es Agro/Pecuario)."
    },
    "tarjeta2": {
      "titulo": "Salud del Titular y Continuidad (Visión MINSA)",
      "detalle": "Máximo 2 líneas cortas sobre riesgos sanitarios reales de esta zona/clima (ej. dengue, malaria o leptospirosis por lluvias/pozamientos; o infecciones respiratorias por heladas) que puedan frenar el trabajo o pago."
    }
  },
  "preguntasIndagacion": [
    {
      "id": "IA-1",
      "foco": "Título corto (3-5 palabras)",
      "pregunta": "Pregunta directa de 1 línea para el asesor",
      "queValidar": "Evidencia puntual en máximo 12 palabras"
    }
  ],
  "recomendacionesOtorgamiento": [
    {
      "titulo": "1. Resguardo en Campo y Pagos",
      "detalle": "Máximo 2 líneas cortas con medida física clave y canal de pago alterno.",
      "prioridad": "ALTA"
    },
    {
      "titulo": "2. Criterio Crediticio y Respaldo SBS",
      "detalle": "Máximo 2 líneas cortas: evaluar frecuencia/periodo de gracia según producto rural o reprogramación preventiva SBS, más respaldo de salud/seguro.",
      "prioridad": "PREVENTIVA"
    }
  ]
}`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.25,
          responseMimeType: 'application/json',
        },
      }),
      signal: AbortSignal.timeout(11000),
    });

    if (!res.ok) return null;
    const payload: any = await res.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const parsed = JSON.parse(rawText);
    if (
      typeof parsed.resumenEjecutivoIa === 'string' &&
      Array.isArray(parsed.preguntasIndagacion) &&
      Array.isArray(parsed.recomendacionesOtorgamiento)
    ) {
      return {
        modeloUtilizado: model,
        generadoConIaReal: true,
        resumenEjecutivoIa: parsed.resumenEjecutivoIa,
        preguntasIndagacion: parsed.preguntasIndagacion.slice(0, 5),
        recomendacionesOtorgamiento: parsed.recomendacionesOtorgamiento.slice(0, 3),
        ...(parsed.impactoAmpliadoIa?.tarjeta1 && parsed.impactoAmpliadoIa?.tarjeta2
          ? { impactoAmpliadoIa: parsed.impactoAmpliadoIa }
          : {}),
      };
    }
  } catch {
    // Fallback al motor determinístico local si Gemini excede timeout
  }
  return null;
}

export async function handleEvaluateCopiloto(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as CopilotoEvaluateRequest;
    let lat = Number(body.lat);
    let lng = Number(body.lng);

    if (
      (Number.isNaN(lat) || Number.isNaN(lng) || (lat === 0 && lng === 0)) &&
      body.distritoSeleccionado &&
      body.departamentoSeleccionado
    ) {
      const resolved = await resolveDistrictCoordinate(
        body.distritoSeleccionado,
        body.provinciaSeleccionada || '',
        body.departamentoSeleccionado
      );
      if (resolved) {
        lat = resolved.lat;
        lng = resolved.lng;
      }
    }

    if (Number.isNaN(lat) || Number.isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return new Response(
        JSON.stringify({
          validacionGeografica: {
            permitido: false,
            codigoError: 'COORDENADA_INVALIDA',
            mensaje: 'Seleccione un distrito válido o ingrese coordenadas válidas.',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
      );
    }

    // 1. Validar si está en Perú y en uno de los 6 departamentos de la plataforma
    const geo = await reverseGeocodeCoordinate(lat, lng);

    if (!geo.enPeru) {
      return new Response(
        JSON.stringify({
          validacionGeografica: {
            permitido: false,
            codigoError: 'FUERA_DEL_PERU',
            paisDetectado: geo.paisDetectado,
            mensaje: `La coordenada (${lat}, ${lng}) se ubica fuera del territorio del Perú (${geo.paisDetectado}). Verifique que la Latitud y Longitud sean negativas y correspondan al Perú.`,
            departamentosHabilitados: DEPARTAMENTOS_PLATAFORMA,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
      );
    }

    const depNorm = normalizarSinTildes(geo.departamento);
    const depCoincidente = DEPARTAMENTOS_PLATAFORMA.find(
      (d) =>
        depNorm.includes(normalizarSinTildes(d)) ||
        normalizarSinTildes(d).includes(depNorm)
    );

    if (!depCoincidente || !depNorm) {
      return new Response(
        JSON.stringify({
          validacionGeografica: {
            permitido: false,
            codigoError: 'DEPARTAMENTO_FUERA_DE_COBERTURA',
            paisDetectado: 'Perú',
            departamentoDetectado: geo.departamento || 'No identificado',
            provinciaDetectada: geo.provincia,
            distritoDetectado: geo.distrito,
            mensaje: `La coordenada (${lat}, ${lng}) está en Perú (Departamento detectado: ${
              geo.departamento || 'Fuera de cobertura'
            }), pero no pertenece a ninguno de los 6 departamentos habilitados en la plataforma ANDES CLIMA (${DEPARTAMENTOS_PLATAFORMA.join(
              ', '
            )}).`,
            departamentosHabilitados: DEPARTAMENTOS_PLATAFORMA,
            localidadMasCercana: geo.localidadCercanaPlataforma,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
      );
    }

    // 2. Coordenada válida -> Consultar Open-Meteo + OSM + CENEPRED/SIGRID (ANA) en paralelo
    const [telemetria, osm, sigrid] = await Promise.all([
      fetchOpenMeteoTelemetry(lat, lng),
      fetchOsmRoadAndRiverProximity(lat, lng),
      fetchCenepredSigridOfficial(lat, lng),
    ]);

    const topografiaLocal = await fetchTopographyProfile(lat, lng, telemetria.altitudMsnm);

    const esAgro = body.ruta === 'AGROPECUARIO';

    // Evaluar si CENEPRED / SIGRID (ANA) reporta punto crítico oficial de Inundación o Huayco/Flujo de detritos
    const sigridMuyAltoInundacion = sigrid.puntosCriticos.some(
      (p) => /inundaci|erosi/i.test(p.peligro) && /muy\s*alto|crit/i.test(p.nivelPeligro)
    );
    const sigridAltoInundacion = sigrid.puntosCriticos.some((p) => /inundaci|erosi/i.test(p.peligro));
    const sigridMuyAltoHuayco = sigrid.puntosCriticos.some(
      (p) => /detrito|huayco|desliz|flujo/i.test(p.peligro) && /muy\s*alto|crit/i.test(p.nivelPeligro)
    );
    const sigridAltoHuayco = sigrid.puntosCriticos.some((p) =>
      /detrito|huayco|desliz|flujo/i.test(p.peligro)
    );

    // 3. Calcular niveles climáticos reales en base a CENEPRED/SIGRID, altitud, pronóstico 14d, anomalía ERA5 y red vial OSM
    const heladas: NivelAlertaNormal =
      telemetria.altitudMsnm >= 3850 || telemetria.tmin14d <= -2
        ? 'Crítica'
        : telemetria.altitudMsnm >= 3200 || telemetria.tmin14d <= 3.0
        ? 'Alta'
        : 'Sin alerta';

    const inundacion: NivelAlertaNormal =
      sigridMuyAltoInundacion ||
      telemetria.ppt14dMm >= 95 ||
      (osm.cercaRioQuebrada && telemetria.ppt14dMm >= 45)
        ? 'Crítica'
        : sigridAltoInundacion || telemetria.ppt14dMm >= 45 || osm.cercaRioQuebrada
        ? 'Alta'
        : 'Sin alerta';

    const huayco: NivelAlertaNormal =
      sigridMuyAltoHuayco ||
      (telemetria.altitudMsnm >= 1800 &&
        telemetria.altitudMsnm <= 3850 &&
        (telemetria.ppt14dMm >= 80 || (osm.cercaRioQuebrada && telemetria.ppt14dMm >= 35)))
        ? 'Crítica'
        : sigridAltoHuayco ||
          (telemetria.altitudMsnm >= 1500 &&
            telemetria.altitudMsnm <= 4100 &&
            (telemetria.ppt14dMm >= 35 || osm.cercaRioQuebrada))
        ? 'Alta'
        : 'Sin alerta';

    const esSequiaCritica =
      telemetria.anomaliaEra5_30dPct <= -25 ||
      (depCoincidente === 'Puno' && telemetria.ppt14dMm <= 20);
    const sequiaV3Categoria: 'Bajo (2.0)' | 'Alto (4.0)' | 'Muy alto (4.8)' =
      telemetria.anomaliaEra5_30dPct <= -40
        ? 'Muy alto (4.8)'
        : esSequiaCritica
        ? 'Alto (4.0)'
        : 'Bajo (2.0)';

    const accesoRutas: NivelAccesoRutas =
      osm.distanciaRedVialMetros > 2000 || (osm.rutasDentro500m === 1 && inundacion === 'Crítica')
        ? 'Crítico'
        : osm.distanciaRedVialMetros > 500 || osm.rutasDentro500m < 2
        ? 'Alta'
        : 'Sin alerta';

    const fenInundacion: NivelAlertaNormal =
      inundacion === 'Crítica' ? 'Crítica' : inundacion === 'Alta' ? 'Alta' : 'Sin alerta';
    const fenHuayco: NivelAlertaNormal =
      huayco === 'Crítica' ? 'Crítica' : huayco === 'Alta' ? 'Alta' : 'Sin alerta';
    const fenSequia: NivelAlertaNormal =
      depCoincidente === 'Puno' || depCoincidente === 'Ayacucho' || depCoincidente === 'Huancavelica'
        ? esSequiaCritica
          ? 'Crítica'
          : 'Alta'
        : 'Sin alerta';

    // Cálculo de puntaje SARAS V5.24 para pasarle a Gemini
    const pts = (n: NivelAlertaNormal | NivelAccesoRutas) =>
      n === 'Crítica' || n === 'Crítico' ? 2 : n === 'Alta' ? 1 : 0;
    const p_in = pts(inundacion);
    const p_hu = pts(huayco);
    const p_he = esAgro ? pts(heladas) : 0;
    const p_se = esAgro ? (esSequiaCritica ? 2 : 0) : 0;
    const alertaFenActiva =
      fenInundacion !== 'Sin alerta' ||
      fenHuayco !== 'Sin alerta' ||
      (esAgro && fenSequia !== 'Sin alerta');
    const p_fen = alertaFenActiva ? 1 : 0;
    const p_ac = pts(accesoRutas);
    const puntajeClima = p_in + p_hu + p_he + p_se + p_fen + p_ac;
    const puntajeMaximo = esAgro ? 11 : 7;
    const indicePct = Math.round((puntajeClima / puntajeMaximo) * 100);
    const nivelClima =
      puntajeClima === 0 ? 'Bajo' : indicePct >= 40 ? 'Alto' : 'Medio';

    const orden: Record<string, number> = { Bajo: 1, Medio: 2, Alto: 3 };
    const inv: Record<number, string> = { 1: 'Bajo', 2: 'Medio', 3: 'Alto' };
    const riesgoIntegral =
      inv[
        Math.max(
          orden[nivelClima] || 1,
          orden[body.checklistSummary?.nivelChecklist || 'Bajo'] || 1
        )
      ] || 'Medio';

    const ubicacionTexto = `${geo.distrito ? `${geo.distrito}, ` : ''}${
      geo.provincia ? `Prov. ${geo.provincia}, ` : ''
    }Dpto. ${depCoincidente}`;

    const avisoMeteorologico =
      telemetria.tmin14d <= 0
        ? `Pronóstico en ${ubicacionTexto}: noches con riesgo de helada y ${
            telemetria.ppt14dMm >= 45 ? 'lluvias fuertes previstas' : 'lluvias ligeras'
          } para los próximos 14 días.`
        : `Pronóstico en ${ubicacionTexto}: ${
            telemetria.ppt14dMm >= 100
              ? 'lluvias muy fuertes previstas'
              : telemetria.ppt14dMm >= 45
              ? 'lluvias moderadas previstas'
              : 'pocas lluvias previstas'
          } para los próximos 14 días y noches templadas sin heladas.`;

    // Detector de Contradicción en Visita (lluvia real últimos 7 días)
    const alertaCoherenciaVisita =
      telemetria.pptUltimos7dMm >= 35
        ? {
            activa: true,
            nivel: telemetria.pptUltimos7dMm >= 70 ? ('ALTA' as const) : ('MODERADA' as const),
            mensaje:
              telemetria.pptUltimos7dMm >= 70
                ? 'En los últimos días llovió bastante en esta zona. Verificar que las fotos de la visita muestren el terreno húmedo o con barro y no completamente seco.'
                : 'Se registraron lluvias moderadas en la última semana. Revisar que las fotos de campo coincidan con terreno húmedo o reciente lluvia.',
          }
        : {
            activa: false,
            nivel: 'NORMAL' as const,
            mensaje:
              'Últimos días secos o con lluvia muy ligera. Coherente con fotos de terreno seco o en condiciones normales.',
          };

    // 4. Consultar a Gemini 2.5 Flash en vivo
    const aiResult = await generateCopilotoAiWithGemini({
      req: body,
      ubicacionTexto,
      altitudMsnm: telemetria.altitudMsnm,
      osm,
      sigrid,
      topografiaLocal,
      alertaCoherenciaVisita,
      clima: {
        inundacion,
        huayco,
        heladas,
        sequia: esSequiaCritica ? 'Crítica' : 'Sin alerta',
        accesoRutas,
        distanciaRedVialMetros: osm.distanciaRedVialMetros,
        alertaFenActiva,
        nivelClima,
        puntajeClima,
        puntajeMaximo,
        riesgoIntegral,
      },
      telemetria: {
        tmin14d: telemetria.tmin14d,
        ppt14dMm: telemetria.ppt14dMm,
        anomaliaEra5_30dPct: telemetria.anomaliaEra5_30dPct,
        avisoMeteorologico,
      },
    });

    const obsRioDefault: RespuestaCampo = osm.cercaRioQuebrada ? 'Sí' : 'No';
    const obsAguaDefault: RespuestaCampo = osm.cercaRioQuebrada ? 'Sí' : 'No';

    // Oportunidad de Producto Los Andes + Seguro Público (losandes.pe)
    const esPecuario = body.subtipoAgro === 'PECUARIO';
    const productoCreditoSugerido =
      body.ruta === 'AGROPECUARIO'
        ? esSequiaCritica || inundacion !== 'Sin alerta' || huayco !== 'Sin alerta'
          ? 'Crédito Agropecuario + Crédito Awa (obras de agua/drenaje)'
          : 'Crédito Agropecuario / Crédito Estacional'
        : 'Crédito PYME (capital de trabajo y resguardo del local)';

    const seguroSugerido =
      body.ruta === 'AGROPECUARIO'
        ? esPecuario
          ? 'Seguro Multiriesgo / Microseguro de Vida Los Andes'
          : 'Seguro Agrícola de Rendimiento Los Andes'
        : 'Seguro Multiriesgo (Negocio Seguro) Los Andes';

    const productoMitigacion =
      heladas !== 'Sin alerta'
        ? esPecuario
          ? 'Cobertizo, cerco cortaviento y reserva de forraje seco.'
          : 'Mallas/coberturas térmicas y abono foliar de recuperación.'
        : inundacion !== 'Sin alerta' || huayco !== 'Sin alerta'
        ? body.ruta === 'PYME'
          ? 'Parihuelas/estanterías elevadas, canaletas y sellado de techo.'
          : 'Zanjas de drenaje, defensa de borde y resguardo elevado de cosecha.'
        : esSequiaCritica
        ? 'Micro-reservorio, geomembrana o riego tecnificado.'
        : 'Mantenimiento preventivo de drenajes y resguardo del negocio.';

    const oportunidadProductoYSeguro = {
      titulo:
        riesgoIntegral === 'Alto' || heladas !== 'Sin alerta' || inundacion !== 'Sin alerta'
          ? 'Oportunidad Comercial Caja Los Andes'
          : 'Protección Preventiva Caja Los Andes',
      productoCreditoSugerido,
      productoMitigacion,
      seguroSugerido,
      notaSeguro:
        riesgoIntegral === 'Alto'
          ? `Por riesgo ${riesgoIntegral}, ofrecer activamente ${seguroSugerido} para proteger la inversión y el crédito.`
          : `Ofrecer ${seguroSugerido} como respaldo voluntario frente a cambios del clima.`,
    };

    const zonaCalidaOHumeda = telemetria.altitudMsnm < 2600;
    const impactoAmpliado = aiResult?.impactoAmpliadoIa || {
      tituloBloque:
        body.ruta === 'PYME'
          ? 'Impacto Económico, Precios y Salud'
          : 'Riesgos en Producción de la Zona y Salud',
      tarjeta1:
        body.ruta === 'PYME'
          ? {
              titulo: 'Precios, Insumos y Ventas (Visión Económica)',
              detalle:
                inundacion !== 'Sin alerta' || huayco !== 'Sin alerta' || accesoRutas === 'Crítico'
                  ? 'Lluvias y cortes de vía suelen encarecer alimentos, insumos y fletes locales (presión de precios), reduciendo margen y tránsito de clientes.'
                  : 'Vigilar variaciones estacionales en precios de abarrotes o insumos agrícolas por cambios de clima en zonas proveedoras.',
            }
          : {
              titulo: 'Cultivos o Crianzas Vulnerables en la Zona',
              detalle:
                heladas !== 'Sin alerta'
                  ? 'Riesgo de quema por heladas en cultivos andinos y estrés térmico o falta de pasto en ganado.'
                  : inundacion !== 'Sin alerta' || huayco !== 'Sin alerta'
                  ? 'Exceso de humedad favorece hongos, pudrición de raíz/tubérculo y dificultad para sacar la cosecha a mercado.'
                  : 'Condición climática moderada; mantener control preventivo de plagas y drenajes en parcela.',
            },
      tarjeta2: {
        titulo: 'Salud del Titular y Continuidad (Visión MINSA)',
        detalle:
          zonaCalidaOHumeda && (inundacion !== 'Sin alerta' || telemetria.ppt14dMm >= 45)
            ? 'Agua empozada y humedad elevan riesgo de dengue, malaria o leptospirosis; puede afectar al titular o trabajadores en plena campaña.'
            : telemetria.altitudMsnm >= 2800 || heladas !== 'Sin alerta'
            ? 'Frío nocturno y humedad elevan infecciones respiratorias (IRA) en la familia o personal; prever respaldo de mano de obra y Microseguro de Vida.'
            : 'Mantener higiene de agua y resguardo frente a cambios bruscos de temperatura para evitar paralización del negocio.',
      },
    };

    return new Response(
      JSON.stringify({
        validacionGeografica: {
          permitido: true,
          latEvaluada: lat,
          lngEvaluada: lng,
          modoUbicacion: body.modoUbicacion || 'coordenada',
          paisDetectado: 'Perú',
          departamentoDetectado: body.departamentoSeleccionado || depCoincidente,
          provinciaDetectada: body.provinciaSeleccionada || geo.provincia,
          distritoDetectado: body.distritoSeleccionado || geo.distrito,
          ubicacionFormateada: body.distritoSeleccionado
            ? `${body.distritoSeleccionado}, Prov. ${body.provinciaSeleccionada || geo.provincia}, Dpto. ${body.departamentoSeleccionado || depCoincidente}`
            : ubicacionTexto,
          localidadMasCercana: geo.localidadCercanaPlataforma,
          departamentosHabilitados: DEPARTAMENTOS_PLATAFORMA,
        },
        territorioYClima: {
          altitudMsnm: telemetria.altitudMsnm,
          inundacion,
          huayco,
          heladas,
          sequiaV3Categoria,
          deficitEstructuralAgua: esSequiaCritica,
          fenInundacion,
          fenHuayco,
          fenSequia,
          accesoRutas,
          distanciaRedVialMetros: osm.distanciaRedVialMetros,
          rutasDentro500m: osm.rutasDentro500m,
          cercaRioQuebradaDetectadoOsm: osm.cercaRioQuebrada,
          distanciaRioMetros: osm.distanciaRioMetros,
          nombreViaMasCercana: osm.nombreViaMasCercana || null,
          nombreRioMasCercano: osm.nombreRioMasCercano || null,
          trazosQuebradasRios: osm.trazosQuebradasRios || [],
          puentesCercanos: osm.puentesCercanos || [],
          trazosVias: osm.trazosVias || [],
          topografiaLocal,
          sigridOficial: sigrid,
          obsIn01Sugerido: obsRioDefault,
          obsMm01Sugerido: obsRioDefault,
          obsSe01Sugerido: obsAguaDefault,
        },
        telemetriaTiempoReal: {
          tminPronostico14d: telemetria.tmin14d,
          tmaxPronostico14d: telemetria.tmax14d,
          pptAcumulada14dMm: telemetria.ppt14dMm,
          diasHelada14d: telemetria.diasHelada14d,
          pptUltimos7dMm: telemetria.pptUltimos7dMm,
          pptUltimos14dMm: telemetria.pptUltimos14dMm,
          pptUltimos30dMm: telemetria.pptUltimos30dMm,
          anomaliaEra5_30dPct: telemetria.anomaliaEra5_30dPct,
          alertaCoherenciaVisita,
          avisoMeteorologico,
          contextoVentana: `Tmin 14d de ${telemetria.tmin14d} °C, lluvia 14d de ${telemetria.ppt14dMm} mm y distancia vial OSM de ${osm.distanciaRedVialMetros} m`,
        },
        oportunidadProductoYSeguro,
        impactoAmpliado,
        copilotoIa: aiResult,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'COPILOTO_EVALUATION_ERROR',
          message: err?.message || 'Error al evaluar la coordenada en el servidor.',
        },
      }),
      { status: 500, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  }
}

/**
 * GET /api/v1/copiloto/geocode?q=...&context=...
 * Buscador gratuito de direcciones, jirones y centros poblados en Perú
 * (OpenStreetMap Nominatim + Open-Meteo Geocoding, sin necesidad de API Key).
 */
export async function handleGeocodeAddress(url: URL): Promise<Response> {
  const q = (url.searchParams.get('q') || '').trim();
  const context = (url.searchParams.get('context') || '').trim();

  if (q.length < 2) {
    return new Response(JSON.stringify({ results: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  type GeoItem = {
    id: string;
    label: string;
    sublabel: string;
    lat: number;
    lng: number;
    fuente: string;
  };

  const results: GeoItem[] = [];

  const fetchNominatim = async (queryText: string): Promise<GeoItem[]> => {
    try {
      const endpoint = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        queryText
      )}&countrycodes=pe&format=jsonv2&limit=5&addressdetails=1&accept-language=es`;
      const res = await fetch(endpoint, {
        headers: { 'User-Agent': 'CajaLosAndes-CopilotoClima/1.0 (piloto-sar)' },
        signal: AbortSignal.timeout(4500),
      });
      if (!res.ok) return [];
      const arr = (await res.json()) as any[];
      if (!Array.isArray(arr)) return [];
      return arr
        .filter((item) => item?.lat && item?.lon)
        .map((item, idx) => {
          const addr = item.address || {};
          const road = addr.road || addr.pedestrian || addr.residential || addr.hamlet || addr.village || item.name;
          const num = addr.house_number ? ` ${addr.house_number}` : '';
          const city = addr.town || addr.city || addr.village || addr.municipality || addr.county || '';
          const region = addr.state || addr.region || '';
          const shortTitle = road ? `${road}${num}` : String(item.display_name || '').split(',')[0] || q;
          const sub = [city, region].filter(Boolean).join(', ') || String(item.display_name || '');
          return {
            id: `nom-${item.place_id || idx}`,
            label: shortTitle,
            sublabel: sub,
            lat: Number(item.lat),
            lng: Number(item.lon),
            fuente: 'OpenStreetMap',
          };
        });
    } catch {
      return [];
    }
  };

  const fetchOpenMeteoGeo = async (queryText: string): Promise<GeoItem[]> => {
    try {
      const endpoint = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        queryText
      )}&count=5&language=es&format=json&countryCode=PE`;
      const res = await fetch(endpoint, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) return [];
      const data = (await res.json()) as any;
      const arr = Array.isArray(data?.results) ? data.results : [];
      return arr
        .filter((item: any) => typeof item?.latitude === 'number' && typeof item?.longitude === 'number')
        .map((item: any, idx: number) => ({
          id: `om-${item.id || idx}`,
          label: String(item.name || q),
          sublabel: [item.admin3, item.admin2, item.admin1].filter(Boolean).join(', ') || 'Perú',
          lat: Number(item.latitude),
          lng: Number(item.longitude),
          fuente: 'Centro poblado',
        }));
    } catch {
      return [];
    }
  };

  const queryWithContext = context && !q.includes(',') ? `${q}, ${context}` : q;
  const [nomPrimary, omResults] = await Promise.all([
    fetchNominatim(queryWithContext),
    fetchOpenMeteoGeo(q),
  ]);

  let nomList = nomPrimary;
  if (nomList.length === 0 && queryWithContext !== q) {
    nomList = await fetchNominatim(q);
  }

  for (const item of [...nomList, ...omResults]) {
    if (!Number.isFinite(item.lat) || !Number.isFinite(item.lng)) continue;
    const dup = results.some(
      (r) =>
        Math.abs(r.lat - item.lat) < 0.0015 &&
        Math.abs(r.lng - item.lng) < 0.0015 &&
        r.label.toLowerCase() === item.label.toLowerCase()
    );
    if (!dup) results.push(item);
  }

  return new Response(JSON.stringify({ results: results.slice(0, 6) }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

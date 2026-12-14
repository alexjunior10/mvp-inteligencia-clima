/**
 * Handler para GET /api/v1/boletin-oficina?oficinaId=<id> — ANDES CLIMA
 * Genera un Boletín Climático personalizado en vivo para cualquiera de las 37 oficinas
 * y desagregado por cada uno de sus 67 establecimientos (Oficina + EOBs):
 * 1. Open-Meteo por establecimiento (Pronóstico 7d/14d + ERA5 30d + Altitud)
 * 2. CENEPRED / SIGRID · ANA (Puntos y Tramos Críticos oficiales en radio 15 km)
 * 3. OpenStreetMap Overpass (Quebradas/ríos cercanos y accesibilidad vial)
 * 4. Google News RSS (Noticias climáticas locales de la ciudad/oficina y fallback regional)
 * 5. Google Gemini (Redacción coloquial + recomendaciones por vocación: Pecuario / Agrícola / PYME)
 */

import {
  OFICINAS_BOLETIN_CATALOG,
  type EstablecimientoDetalle,
  type OficinaBoletinItem,
  type VocacionEconomica,
} from '../../../lib/oficinas-boletin-catalog';

export interface NoticiaClimaticaItem {
  titulo: string;
  fuente: string;
  fecha: string;
  enlace: string;
  alcance: 'Local' | 'Regional' | 'Nacional';
}

export interface EstablecimientoClimaItem {
  nombre: string;
  tipo: 'Oficina' | 'EOB';
  vocacion: VocacionEconomica[];
  actividadTipica: string;
  altitudMsnm: number;
  tmin7d: number;
  tmax7d: number;
  ppt7dMm: number;
  alertaPrincipal: string;
}

export interface BoletinOficinaPayload {
  codigoBoletin: string;
  fechaEmision: string;
  periodoTexto: string;
  desdeCache: boolean;
  oficina: OficinaBoletinItem;
  clima: {
    altitudMsnm: number;
    tmin7d: number;
    tmax7d: number;
    tmin14d: number;
    ppt7dMm: number;
    ppt14dMm: number;
    diasHelada14d: number;
    anomalia30dPct: number;
    nivelHeladas: 'Crítica' | 'Alta' | 'Sin alerta';
    nivelLluvias: 'Crítica' | 'Alta' | 'Sin alerta';
    nivelSequia: 'Crítica' | 'Alta' | 'Sin alerta';
    pronosticoDias: Array<{
      fecha: string;
      tmin: number;
      tmax: number;
      lluviaMm: number;
    }>;
  };
  establecimientosClima: EstablecimientoClimaItem[];
  territorio: {
    sigridConsultado: boolean;
    sigridPuntosCriticos: Array<{
      fuenteHidrica: string;
      nombre: string;
      cuenca: string;
      peligro: string;
      nivelPeligro: string;
    }>;
    cercaRioQuebrada: boolean;
    distanciaRioMetros: number | null;
    nombreRioMasCercano: string | null;
    distanciaViaMetros: number;
    nombreViaMasCercana: string | null;
    trazosQuebradasRios?: Array<{
      id: string;
      nombre: string;
      tipo: 'rio' | 'quebrada_intermitente' | 'canal';
      intermitente: boolean;
      distanciaMinimaMetros: number;
      points: Array<{ lat: number; lng: number }>;
    }>;
    trazosVias?: Array<{
      id: string;
      nombre: string;
      distanciaMinimaMetros: number;
      points: Array<{ lat: number; lng: number }>;
    }>;
  };
  noticias: NoticiaClimaticaItem[];
  editorial: {
    generadoConIa: boolean;
    titular: string;
    resumenEjecutivo: string;
    recomendacionesAsesores: string[];
    recomendacionesPorVocacion: {
      pecuario?: string[];
      agricola?: string[];
      pyme?: string[];
    };
  };
}

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const boletinCache = new Map<string, { expiresAt: number; payload: BoletinOficinaPayload }>();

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

async function fetchOpenMeteoForOffice(lat: number, lng: number) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&past_days=30&forecast_days=14&timezone=America%2FLima`;
  const res = await fetch(url, { signal: AbortSignal.timeout(6500) });
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
  const data: any = await res.json();

  const altitudMsnm = Math.round(Number(data.elevation ?? 3200));
  const times: string[] = data.daily?.time ?? [];
  const tmins: number[] = data.daily?.temperature_2m_min ?? [];
  const tmaxs: number[] = data.daily?.temperature_2m_max ?? [];
  const ppts: number[] = data.daily?.precipitation_sum ?? [];

  const past30Ppt = ppts.slice(0, 30);
  const f14Times = times.slice(-14);
  const f14Tmin = tmins.slice(-14);
  const f14Tmax = tmaxs.slice(-14);
  const f14Ppt = ppts.slice(-14);

  const f7Tmin = f14Tmin.slice(0, 7);
  const f7Tmax = f14Tmax.slice(0, 7);
  const f7Ppt = f14Ppt.slice(0, 7);

  const tmin7d = f7Tmin.length ? Number(Math.min(...f7Tmin).toFixed(1)) : 2.0;
  const tmax7d = f7Tmax.length ? Number(Math.max(...f7Tmax).toFixed(1)) : 18.0;
  const ppt7dMm = Number(f7Ppt.reduce((a, b) => a + (Number(b) || 0), 0).toFixed(1));

  const tmin14d = f14Tmin.length ? Number(Math.min(...f14Tmin).toFixed(1)) : tmin7d;
  const ppt14dMm = Number(f14Ppt.reduce((a, b) => a + (Number(b) || 0), 0).toFixed(1));
  const diasHelada14d = f14Tmin.filter((t) => Number(t) <= 0).length;

  const ppt30d = past30Ppt.reduce((a, b) => a + (Number(b) || 0), 0);
  const mes = new Date().getMonth() + 1;
  const normalMm = mes >= 11 || mes <= 3 ? 115 : 42;
  const anomalia30dPct = Math.max(
    -85,
    Math.min(250, Math.round(((ppt30d - normalMm) / Math.max(normalMm, 10)) * 100))
  );

  const pronosticoDias = f14Times.slice(0, 7).map((fecha, idx) => ({
    fecha,
    tmin: Number((f14Tmin[idx] ?? 0).toFixed(1)),
    tmax: Number((f14Tmax[idx] ?? 0).toFixed(1)),
    lluviaMm: Number((f14Ppt[idx] ?? 0).toFixed(1)),
  }));

  return {
    altitudMsnm,
    tmin7d,
    tmax7d,
    tmin14d,
    ppt7dMm,
    ppt14dMm,
    diasHelada14d,
    anomalia30dPct,
    pronosticoDias,
  };
}

async function fetchQuickMeteoForEstablecimiento(
  est: EstablecimientoDetalle,
  oficinaClimaBase: { altitudMsnm: number; tmin7d: number; tmax7d: number; ppt7dMm: number }
): Promise<EstablecimientoClimaItem> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${est.lat}&longitude=${est.lng}&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&forecast_days=7&timezone=America%2FLima`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (res.ok) {
      const data: any = await res.json();
      const alt = Math.round(Number(data.elevation ?? oficinaClimaBase.altitudMsnm));
      const tmins: number[] = data.daily?.temperature_2m_min ?? [];
      const tmaxs: number[] = data.daily?.temperature_2m_max ?? [];
      const ppts: number[] = data.daily?.precipitation_sum ?? [];
      const tmin7d = tmins.length ? Number(Math.min(...tmins).toFixed(1)) : oficinaClimaBase.tmin7d;
      const tmax7d = tmaxs.length ? Number(Math.max(...tmaxs).toFixed(1)) : oficinaClimaBase.tmax7d;
      const ppt7dMm = Number(ppts.reduce((a, b) => a + (Number(b) || 0), 0).toFixed(1));

      const alertaPrincipal =
        tmin7d <= 0
          ? 'Heladas nocturnas previstas'
          : ppt7dMm >= 50
          ? 'Lluvias muy fuertes previstas'
          : ppt7dMm >= 25
          ? 'Lluvias moderadas a fuertes'
          : tmin7d <= 4.5
          ? 'Noches frías (cercanas a helada)'
          : ppt7dMm >= 8
          ? 'Lluvias ligeras esta semana'
          : 'Pocas lluvias / Clima tranquilo';

      return {
        nombre: est.nombre,
        tipo: est.tipo,
        vocacion: est.vocacion,
        actividadTipica: est.actividadTipica,
        altitudMsnm: alt,
        tmin7d,
        tmax7d,
        ppt7dMm,
        alertaPrincipal,
      };
    }
  } catch {
    // fallback a los datos de la oficina madre
  }

  return {
    nombre: est.nombre,
    tipo: est.tipo,
    vocacion: est.vocacion,
    actividadTipica: est.actividadTipica,
    altitudMsnm: oficinaClimaBase.altitudMsnm,
    tmin7d: oficinaClimaBase.tmin7d,
    tmax7d: oficinaClimaBase.tmax7d,
    ppt7dMm: oficinaClimaBase.ppt7dMm,
    alertaPrincipal:
      oficinaClimaBase.tmin7d <= 0
        ? 'Heladas nocturnas previstas'
        : oficinaClimaBase.ppt7dMm >= 50
        ? 'Lluvias muy fuertes previstas'
        : oficinaClimaBase.ppt7dMm >= 25
        ? 'Lluvias moderadas a fuertes'
        : oficinaClimaBase.tmin7d <= 4.5
        ? 'Noches frías (cercanas a helada)'
        : 'Pocas lluvias / Clima estable',
  };
}

async function fetchSigridForOffice(lat: number, lng: number) {
  const base =
    'https://sigrid.cenepred.gob.pe/arcgis/rest/services/sectores/COEN_FEN_2027/MapServer';
  const queryParams = `geometry=${lng},${lat}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&distance=15000&units=esriSRUnit_Meter&outFields=cuenca,fuente,nombre,peligro,niv_peligr&returnGeometry=false&f=json`;

  try {
    const [r1, r2] = await Promise.all([
      fetch(`${base}/25/query?${queryParams}`, { signal: AbortSignal.timeout(3500) }).catch(
        () => null
      ),
      fetch(`${base}/24/query?${queryParams}`, { signal: AbortSignal.timeout(3500) }).catch(
        () => null
      ),
    ]);

    const feats: any[] = [];
    let ok = false;
    if (r1 && r1.ok) {
      ok = true;
      const j: any = await r1.json();
      if (Array.isArray(j?.features)) feats.push(...j.features);
    }
    if (r2 && r2.ok) {
      ok = true;
      const j: any = await r2.json();
      if (Array.isArray(j?.features)) feats.push(...j.features);
    }

    const seen = new Set<string>();
    const puntos: BoletinOficinaPayload['territorio']['sigridPuntosCriticos'] = [];
    for (const f of feats) {
      const a = f?.attributes || {};
      const nombre = String(a.nombre || a.cuenca || 'Punto crítico ANA').trim();
      const peligro = String(a.peligro || 'Inundación / Flujo de detritos').trim();
      const key = `${nombre}-${peligro}`;
      if (seen.has(key)) continue;
      seen.add(key);
      puntos.push({
        fuenteHidrica: String(a.fuente || 'Río / Quebrada').trim(),
        nombre,
        cuenca: String(a.cuenca || '').trim(),
        peligro,
        nivelPeligro: String(a.niv_peligr || 'Alto').trim(),
      });
      if (puntos.length >= 4) break;
    }

    return { sigridConsultado: ok, sigridPuntosCriticos: puntos };
  } catch {
    return { sigridConsultado: false, sigridPuntosCriticos: [] };
  }
}

async function fetchOsmForOffice(lat: number, lng: number) {
  const query = `[out:json][timeout:5];(way["highway"~"trunk|primary|secondary|tertiary|unclassified|residential"](around:2000,${lat},${lng});way["waterway"~"river|stream|canal|ditch|drain"](around:2200,${lat},${lng}););out geom 60;`;
  const endpoints = [
    'https://overpass.private.coffee/api/interpreter',
    'https://overpass-api.de/api/interpreter',
  ];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(`${endpoint}?data=${encodeURIComponent(query)}`, {
        headers: {
          'User-Agent': 'CajaLosAndes-BoletinOficina/1.0',
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(4500),
      });

      if (!res.ok) continue;
      const data: any = await res.json();
      const elements: any[] = data.elements || [];
      let minRoad = 1500;
      let roadName: string | null = null;
      let minWater: number | null = null;
      let waterName: string | null = null;
      const trazosQuebradasRios: NonNullable<BoletinOficinaPayload['territorio']['trazosQuebradasRios']> = [];
      const trazosVias: NonNullable<BoletinOficinaPayload['territorio']['trazosVias']> = [];

      for (const el of elements) {
        const geom: Array<{ lat: number; lon: number }> = Array.isArray(el.geometry)
          ? el.geometry
          : el.center || (el.lat && el.lon)
          ? [{ lat: el.center?.lat ?? el.lat, lon: el.center?.lon ?? el.lon }]
          : [];
        if (geom.length === 0) continue;

        let minDist = Infinity;
        for (const pt of geom) {
          if (typeof pt.lat !== 'number' || typeof pt.lon !== 'number') continue;
          const d = Math.round(haversineMeters(lat, lng, pt.lat, pt.lon));
          if (d < minDist) minDist = d;
        }
        if (!Number.isFinite(minDist)) continue;

        if (el.tags?.highway) {
          const rName = el.tags.name || el.tags.ref || null;
          if (minDist < minRoad) {
            minRoad = minDist;
            roadName = rName;
          }
          if (geom.length >= 2 && trazosVias.length < 8) {
            trazosVias.push({
              id: String(el.id || trazosVias.length),
              nombre: String(rName || 'Vía local'),
              distanciaMinimaMetros: minDist,
              points: geom
                .filter((p) => typeof p.lat === 'number' && typeof p.lon === 'number')
                .map((p) => ({ lat: p.lat, lng: p.lon })),
            });
          }
        }
        if (el.tags?.waterway) {
          const wType = String(el.tags.waterway);
          const isInterm =
            el.tags.intermittent === 'yes' ||
            el.tags.seasonal === 'yes' ||
            wType === 'stream' ||
            wType === 'drain';
          const wLabel =
            el.tags.name ||
            (wType === 'river'
              ? 'Río principal'
              : wType === 'canal' || wType === 'ditch'
              ? 'Canal / Acequia'
              : 'Quebrada / Cauce estacional');

          if (minWater === null || minDist < minWater) {
            minWater = minDist;
            waterName = el.tags.name || null;
          }
          if (geom.length >= 2) {
            trazosQuebradasRios.push({
              id: String(el.id || trazosQuebradasRios.length),
              nombre: wLabel,
              tipo:
                wType === 'river'
                  ? 'rio'
                  : wType === 'canal' || wType === 'ditch'
                  ? 'canal'
                  : 'quebrada_intermitente',
              intermitente: isInterm,
              distanciaMinimaMetros: minDist,
              points: geom
                .filter((p) => typeof p.lat === 'number' && typeof p.lon === 'number')
                .map((p) => ({ lat: p.lat, lng: p.lon })),
            });
          }
        }
      }

      trazosQuebradasRios.sort((a, b) => a.distanciaMinimaMetros - b.distanciaMinimaMetros);
      trazosVias.sort((a, b) => a.distanciaMinimaMetros - b.distanciaMinimaMetros);

      return {
        cercaRioQuebrada: minWater !== null && minWater <= 450,
        distanciaRioMetros: minWater,
        nombreRioMasCercano: waterName,
        distanciaViaMetros: minRoad,
        nombreViaMasCercana: roadName,
        trazosQuebradasRios: trazosQuebradasRios.slice(0, 12),
        trazosVias: trazosVias.slice(0, 8),
      };
    } catch {
      // intentar siguiente espejo
    }
  }

  return {
    cercaRioQuebrada: false,
    distanciaRioMetros: null,
    nombreRioMasCercano: null,
    distanciaViaMetros: 250,
    nombreViaMasCercana: null,
    trazosQuebradasRios: [],
    trazosVias: [],
  };
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1')
    .trim();
}

const MAX_NEWS_AGE_MS = 14 * 24 * 60 * 60 * 1000;

const AMBIGUOUS_GEO_TERMS = new Set([
  'melgar',
  'grau',
  'castilla',
  'sucre',
  'bolivar',
  'bolívar',
  'union',
  'unión',
  'la union',
  'la unión',
  'bolognesi',
  'san martin',
  'san martín',
  'santa cruz',
  'victor fajardo',
  'víctor fajardo',
]);

const SPORTS_OR_NOISE_RE =
  /\b(f[uú]tbol|futbolista|jugadores?|selecci[oó]n peruana|liga\s*1|sport boys|universitario|alianza lima|sporting cristal|cienciano|fbc melgar|amistoso|convoc[oó]|contrato finalizado|renovaci[oó]n|gol|goles|torneo|campeonato|estadio|cancha|entrenador|director t[eé]cnico|fpf|copa libertadores|copa sudamericana|mundial|far[aá]ndula|espect[aá]culos|hor[oó]scopo|condolencias.*futbol)\b/i;

const BLOCKED_SOURCES_RE =
  /\b(l[ií]bero|diario l[ií]bero|depor|ovaci[oó]n|el boc[oó]n|espn|tyc sports|marca|facebook|instagram|tiktok|twitter|youtube)\b/i;

const RELEVANT_CLIMATE_FEN_ECON_RE =
  /\b(fen|fen[oó]meno el ni[nñ]o|el ni[nñ]o|la ni[nñ]a|enfen|senamhi|coen|indeci|friaje|helada|heladas|lluvia|lluvias|precipitaci[oó]n|precipitaciones|sequ[ií]a|sequ[ií]as|inundaci[oó]n|inundaciones|huayco|huaico|huaycos|huaicos|desborde|deslizamiento|granizo|granizada|nevada|alerta meteorol[oó]gica|alerta clim[aá]tica|cambio clim[aá]tico|d[eé]ficit h[ií]drico|estr[eé]s h[ií]drico|inflaci[oó]n|precio|precios|canasta b[aá]sica|alimentos|cosecha|siembra|cultivo|cultivos|agro|agr[ií]cola|agrario|ganader[ií]a|ganado|alpaca|alpacas|papa|quinua|leche|riego|reservorio|fertilizante|bcrp|midagri|escasez|encarecimiento)\b/i;

const PERU_GEO_REGIONS: Array<{ dep: string; aliases: string[] }> = [
  { dep: 'amazonas', aliases: ['amazonas', 'chachapoyas', 'bagua'] },
  { dep: 'ancash', aliases: ['ancash', 'huaraz', 'chimbote'] },
  { dep: 'apurimac', aliases: ['apurimac', 'abancay', 'andahuaylas'] },
  { dep: 'arequipa', aliases: ['arequipa', 'camana', 'mollendo', 'caylloma'] },
  { dep: 'ayacucho', aliases: ['ayacucho', 'huamanga', 'huanta'] },
  { dep: 'cajamarca', aliases: ['cajamarca', 'jaen', 'chota'] },
  { dep: 'callao', aliases: ['callao'] },
  { dep: 'cusco', aliases: ['cusco', 'cuzco', 'sicuani', 'quillabamba'] },
  { dep: 'huancavelica', aliases: ['huancavelica'] },
  { dep: 'huanuco', aliases: ['huanuco', 'tingo maria', 'aucayacu'] },
  { dep: 'ica', aliases: ['ica', 'chincha', 'pisco', 'nazca', 'nasca'] },
  { dep: 'junin', aliases: ['junin', 'huancayo', 'satipo', 'tarma', 'chanchamayo'] },
  { dep: 'la libertad', aliases: ['la libertad', 'trujillo', 'pacasmayo'] },
  { dep: 'lambayeque', aliases: ['lambayeque', 'chiclayo'] },
  { dep: 'lima', aliases: ['lima', 'chosica', 'chaclacayo', 'huarochiri', 'canete', 'barranca', 'huacho'] },
  { dep: 'loreto', aliases: ['loreto', 'iquitos', 'yurimaguas'] },
  { dep: 'madre de dios', aliases: ['madre de dios', 'puerto maldonado'] },
  { dep: 'moquegua', aliases: ['moquegua', 'ilo'] },
  { dep: 'pasco', aliases: ['pasco', 'cerro de pasco', 'oxapampa'] },
  { dep: 'piura', aliases: ['piura', 'sullana', 'talara', 'paita', 'chulucanas'] },
  { dep: 'puno', aliases: ['puno', 'juliaca', 'ayaviri', 'azangaro', 'ilave'] },
  { dep: 'san martin', aliases: ['san martin', 'tarapoto', 'moyobamba', 'tocache'] },
  { dep: 'tacna', aliases: ['tacna'] },
  { dep: 'tumbes', aliases: ['tumbes', 'zarumilla'] },
  { dep: 'ucayali', aliases: ['ucayali', 'pucallpa'] },
];

function normGeo(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsWholeWord(normText: string, term: string): boolean {
  const clean = normGeo(term).trim();
  if (!clean) return false;
  return new RegExp(`\\b${escapeRegExp(clean)}\\b`, 'i').test(normText);
}

function stripStreetAndBridgeMentions(normText: string): string {
  return normText.replace(
    /\b(puentes?|avenidas?|av\.?|jiron(?:es)?|jr\.?|calles?|plazas?|parques?|mercados?|estadios?|hospital(?:es)?)\s+[a-z0-9\s]{1,28}/gi,
    ' '
  );
}

function isRelevantNewsItem(
  titulo: string,
  fuente: string,
  oficina: OficinaBoletinItem,
  alcance: 'Local' | 'Regional' | 'Nacional'
): boolean {
  if (titulo.length > 185 || /https?:\/\/|#[a-z0-9_]+/i.test(titulo)) {
    return false;
  }
  if (SPORTS_OR_NOISE_RE.test(titulo) || BLOCKED_SOURCES_RE.test(fuente)) {
    return false;
  }
  if (!RELEVANT_CLIMATE_FEN_ECON_RE.test(titulo)) {
    return false;
  }

  const normFull = normGeo(titulo);
  const normWithoutStreets = stripStreetAndBridgeMentions(normFull);
  const targetDep = normGeo(oficina.departamento);
  const targetShort = normGeo(oficina.nombreCorto);
  const targetProv = normGeo(oficina.provincia);

  // Detectar si menciona el departamento/oficina de forma real (no como nombre de puente o calle)
  const mentionsTargetDep = containsWholeWord(normWithoutStreets, targetDep);
  const mentionsTargetLocal =
    containsWholeWord(normWithoutStreets, targetShort) ||
    (!AMBIGUOUS_GEO_TERMS.has(targetProv) && containsWholeWord(normWithoutStreets, targetProv)) ||
    oficina.keywordsNoticias.some((kw) => {
      const k = normGeo(kw);
      if (k === targetDep || AMBIGUOUS_GEO_TERMS.has(k)) return false;
      return containsWholeWord(normWithoutStreets, k);
    });

  // Detectar menciones a otros departamentos o ciudades de fuera de la región
  const foreignDeps: string[] = [];
  for (const reg of PERU_GEO_REGIONS) {
    if (reg.dep === targetDep) continue;
    if (reg.aliases.some((alias) => containsWholeWord(normWithoutStreets, alias))) {
      foreignDeps.push(reg.dep);
    }
  }

  // Rechazar si el titular abre explícitamente con otro departamento (ej. "Ica: Senamhi...", "¡Lima arde!")
  const startsWithForeign = foreignDeps.some((dep) =>
    new RegExp(`^[¡!"'\\s]*${escapeRegExp(dep)}\\b\\s*[:\\-!¡]`, 'i').test(normFull)
  );
  if (startsWithForeign && !mentionsTargetLocal) {
    return false;
  }

  if (alcance === 'Local') {
    if (!mentionsTargetLocal) return false;
    if (foreignDeps.length > 0 && !mentionsTargetDep && !mentionsTargetLocal) return false;
    return true;
  }

  if (alcance === 'Regional') {
    // Exigir mención real al departamento o localidad (excluyendo nombres de puente/calle como "puentes Grau y Puno")
    if (!mentionsTargetDep && !mentionsTargetLocal) return false;
    // Si menciona una sola región ajena antes y no se trata de un listado multirregional que incluya al departamento
    if (startsWithForeign) return false;
    return true;
  }

  // Para alcance 'Nacional': solo noticias realmente nacionales / FEN / SENAMHI país (sin ser exclusivas de Ica, Lima, Piura, etc.)
  if (foreignDeps.length > 0 && !mentionsTargetDep && !mentionsTargetLocal) {
    return false;
  }

  return true;
}

async function fetchGoogleNewsRss(
  query: string,
  alcance: 'Local' | 'Regional' | 'Nacional',
  oficina: OficinaBoletinItem,
  limit = 4
): Promise<Array<NoticiaClimaticaItem & { pubTimestamp: number }>> {
  try {
    const queryWithWindow = `${query} -futbol -fútbol -liga1 -seleccion -selección -gol -fichaje -partido when:14d`;
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(
      queryWithWindow
    )}&hl=es-419&gl=PE&ceid=PE:es-419`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) return [];
    const xml = await res.text();
    const items: Array<NoticiaClimaticaItem & { pubTimestamp: number }> = [];
    const itemMatches = xml.match(/<item>([\s\S]*?)<\/item>/g) || [];
    const cutoffMs = Date.now() - MAX_NEWS_AGE_MS;

    for (const block of itemMatches.slice(0, 35)) {
      const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/);
      const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
      const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/);

      const rawTitulo = decodeHtmlEntities(titleMatch?.[1] || '');
      if (!rawTitulo) continue;

      const rawDate = (pubDateMatch?.[1] || '').trim();
      const pubTimestamp = rawDate ? Date.parse(rawDate) : NaN;
      if (!Number.isFinite(pubTimestamp) || pubTimestamp < cutoffMs) {
        continue;
      }

      const fuente = decodeHtmlEntities(sourceMatch?.[1] || 'Prensa Peruana');
      const titulo = rawTitulo.replace(new RegExp(`\\s*-\\s*${fuente}$`, 'i'), '').trim();
      if (!isRelevantNewsItem(titulo, fuente, oficina, alcance)) {
        continue;
      }

      const fecha = new Date(pubTimestamp).toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

      items.push({
        titulo,
        fuente,
        fecha,
        enlace: (linkMatch?.[1] || '').trim(),
        alcance,
        pubTimestamp,
      });
    }

    items.sort((a, b) => b.pubTimestamp - a.pubTimestamp);
    return items.slice(0, limit);
  } catch {
    return [];
  }
}

async function fetchLocalAndRegionalNews(oficina: OficinaBoletinItem): Promise<NoticiaClimaticaItem[]> {
  const localTerms = oficina.keywordsNoticias
    .slice(0, 4)
    .map((k) => {
      const clean = k.trim();
      if (AMBIGUOUS_GEO_TERMS.has(clean.toLowerCase())) {
        return `"${clean} ${oficina.departamento}"`;
      }
      return `"${clean}"`;
    })
    .join(' OR ');
  const qLocal = `(${localTerms}) (helada OR lluvia OR sequia OR granizada OR huayco OR inundacion OR SENAMHI OR friaje OR "El Niño" OR ENFEN OR precio OR inflacion OR agro OR cosecha) Peru`;
  const qRegional = `"${oficina.departamento}" (SENAMHI OR helada OR lluvia OR sequia OR friaje OR inundacion OR huayco OR "El Niño" OR ENFEN OR precio OR inflacion OR agro) Peru`;
  const qNacionalFen = `("Fenómeno El Niño" OR ENFEN OR SENAMHI OR "precios de alimentos" OR inflacion OR sequia OR inundaciones) Peru`;

  const [locales, regionales, nacionales] = await Promise.all([
    fetchGoogleNewsRss(qLocal, 'Local', oficina, 4),
    fetchGoogleNewsRss(qRegional, 'Regional', oficina, 4),
    fetchGoogleNewsRss(qNacionalFen, 'Nacional', oficina, 4),
  ]);

  const seen = new Set<string>();
  const combined: NoticiaClimaticaItem[] = [];
  for (const n of [...locales, ...regionales, ...nacionales]) {
    const k = n.titulo.toLowerCase().slice(0, 55);
    if (seen.has(k)) continue;
    seen.add(k);
    combined.push({
      titulo: n.titulo,
      fuente: n.fuente,
      fecha: n.fecha,
      enlace: n.enlace,
      alcance: n.alcance,
    });
    if (combined.length >= 5) break;
  }

  return combined;
}

async function generateEditorialWithGemini(params: {
  oficina: OficinaBoletinItem;
  clima: BoletinOficinaPayload['clima'];
  establecimientosClima: EstablecimientoClimaItem[];
  territorio: BoletinOficinaPayload['territorio'];
  noticias: NoticiaClimaticaItem[];
}): Promise<BoletinOficinaPayload['editorial']> {
  const { oficina, clima, establecimientosClima, territorio, noticias } = params;
  const tienePecuario = oficina.vocaciones.includes('Pecuario');
  const tieneAgricola = oficina.vocaciones.includes('Agrícola');
  const tienePyme = oficina.vocaciones.includes('PYME');

  const fallback: BoletinOficinaPayload['editorial'] = {
    generadoConIa: false,
    titular: `¿Cómo viene el clima esta semana para ${oficina.nombreCorto} y sus anexos?`,
    resumenEjecutivo: `En la zona de ${oficina.oficina} (${oficina.departamento}), estos próximos 7 días tendremos noches de hasta ${clima.tmin7d} °C y lluvias acumuladas de ${clima.ppt7dMm} mm (${clima.ppt14dMm} mm en dos semanas). ${
      clima.nivelHeladas !== 'Sin alerta'
        ? 'Habrá frío fuerte en las madrugadas, así que toca cuidar a las crías y los cultivos.'
        : clima.nivelLluvias !== 'Sin alerta'
        ? 'Se esperan lluvias seguidas; hay que cuidar que el agua no malogre la mercadería ni cierre los caminos.'
        : 'El clima estará relativamente parejo, ideal para avanzar con las visitas y prevenir cualquier cambio brusco.'
    }`,
    recomendacionesAsesores: [
      `Al visitar clientes en ${establecimientosClima.map((e) => e.nombre.replace('OFICINA - ', '').replace('EOB ', '')).join(', ')}, recuerda revisar cómo están protegiendo sus animales, chacras o tiendas según el pronóstico de esta semana.`,
      territorio.cercaRioQuebrada || territorio.sigridPuntosCriticos.length > 0
        ? `Atención con las quebradas y ríos cercanos: conversa con el cliente sobre una ruta alterna para llegar a pagar su cuota o usar Yape/Agente si llueve fuerte.`
        : `Aprovecha las visitas de esta semana para recordar a los clientes que guarden algo de reserva y tengan sus techos y acequias limpios.`,
      `Comparte este resumen con tu equipo y envíalo en PDF por WhatsApp a tus clientes de confianza.`,
    ],
    recomendacionesPorVocacion: {
      ...(tienePecuario
        ? {
            pecuario: [
              `Abrigo para el ganado: revisar que los cobertizos o corrales estén techados y sin goteras, protegiendo primero a las crías, madres preñadas y alpacas/vacunos.`,
              `Reserva de comida y agua: juntar heno, avena o paja seca en lugar cubierto y evitar que los animales tomen agua helada muy temprano.`,
            ],
          }
        : {}),
      ...(tieneAgricola
        ? {
            agricola: [
              `Cuidado de chacras: limpiar las acequias y surcos de desagüe para que no se empoce el agua de lluvia; si hay riesgo de helada, aplicar riego ligero antes de la madrugada o usar coberturas.`,
              `Cosecha e insumos: guardar semillas, abonos y la cosecha recogida bajo techo y sobre madera para que no se humedezcan.`,
            ],
          }
        : {}),
      ...(tienePyme
        ? {
            pyme: [
              `Protege tu tienda o taller: pon los sacos, abarrotes, cajas y equipos sobre tarimas o parihuelas levantadas del suelo (más de 40 cm) por si entra agua.`,
              `Seguridad en el local: revisa calaminas, canaletas y cables eléctricos para evitar filtraciones o cortocircuitos cuando llueva fuerte.`,
            ],
          }
        : {}),
    },
  };

  const apiKey = (process.env['GEMINI_API_KEY'] || '').trim();
  if (!apiKey) return fallback;

  const model = (process.env['GEMINI_MODEL'] || 'gemini-2.5-flash').trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const prompt = `Eres un asesor cercano y práctico de Caja Los Andes (Perú) redactando un boletín semanal para los asesores y clientes de la ${oficina.oficina} (${oficina.region}, Dpto. ${oficina.departamento}).
REGLA DE TONO: Escribe en lenguaje 100% COLOQUIAL, CERCANO, CLARO Y FÁCIL DE ENTENDER (como habla la gente en campo y en tienda). PROHIBIDO usar palabras técnicas o medidas en "mm" o "m s. n. m." ("anomalía pluviométrica", "flujo de detritos", "evapotranspiración", "precipitación acumulada", "estrés hídrico", "16.4 mm"). Usa expresiones claras como "lluvias muy fuertes", "lluvias moderadas", "bajada de agua y barro por quebradas", "noches de helada", "cuidar las crías", "subir los sacos sobre parihuelas".

DATOS REALES DE ESTA OFICINA Y SUS ESTABLECIMIENTOS:
- Vocaciones económicas de la zona: ${oficina.vocaciones.join(', ')}
- Establecimientos (Oficina + EOBs): ${establecimientosClima
    .map((e) => `${e.nombre} (${e.altitudMsnm} m, mín ${e.tmin7d}°C, lluvia 7d ${e.ppt7dMm}mm, actividad: ${e.actividadTipica})`)
    .join(' | ')}
- Pronóstico general 7/14 días: Tmin ${clima.tmin7d} °C, Tmax ${clima.tmax7d} °C, Lluvia 7d ${clima.ppt7dMm} mm, Lluvia 14d ${clima.ppt14dMm} mm, Noches ≤ 0°C: ${clima.diasHelada14d}.
- Quebradas/puntos críticos: ${
    territorio.sigridPuntosCriticos.length > 0
      ? territorio.sigridPuntosCriticos.map((p) => `${p.fuenteHidrica} ${p.nombre} (${p.peligro})`).join('; ')
      : territorio.distanciaRioMetros !== null
      ? `Río o quebrada a ${territorio.distanciaRioMetros} m`
      : 'Sin quebrada cercana inmediata'
  }
- Noticias recientes: ${noticias.map((n) => n.titulo).join(' | ') || 'Sin noticias locales hoy'}

Devuelve ÚNICAMENTE un JSON válido con esta estructura exacta (incluye solo las claves de vocación que aplican a esta oficina: ${oficina.vocaciones.map((v) => v.toLowerCase()).join(', ')}):
{
  "titular": "Titular corto, cercano y directo de 1 línea sobre el clima de esta semana en ${oficina.nombreCorto}",
  "resumenEjecutivo": "Párrafo claro y coloquial de 3 líneas explicando cómo viene el clima esta semana para la gente de ${oficina.nombreCorto} y sus EOBs.",
  "recomendacionesAsesores": ["Consejo práctico 1 para los asesores en sus visitas", "Consejo práctico 2", "Consejo práctico 3"],
  "recomendacionesPorVocacion": {
    ${tienePecuario ? `"pecuario": ["Consejo coloquial 1 para ganaderos/alpaqueros de esta zona", "Consejo coloquial 2"],` : ''}
    ${tieneAgricola ? `"agricola": ["Consejo coloquial 1 para agricultores de esta zona", "Consejo coloquial 2"],` : ''}
    ${tienePyme ? `"pyme": ["Consejo coloquial 1 para bodegas/comercios/talleres de esta zona", "Consejo coloquial 2"]` : ''}
  }
}`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, responseMimeType: 'application/json' },
      }),
      signal: AbortSignal.timeout(9500),
    });
    if (!res.ok) return fallback;
    const data: any = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (
      typeof parsed.titular === 'string' &&
      typeof parsed.resumenEjecutivo === 'string' &&
      Array.isArray(parsed.recomendacionesAsesores)
    ) {
      return {
        generadoConIa: true,
        titular: parsed.titular,
        resumenEjecutivo: parsed.resumenEjecutivo,
        recomendacionesAsesores: parsed.recomendacionesAsesores.slice(0, 3),
        recomendacionesPorVocacion: {
          ...(tienePecuario
            ? {
                pecuario: Array.isArray(parsed.recomendacionesPorVocacion?.pecuario)
                  ? parsed.recomendacionesPorVocacion.pecuario.slice(0, 3)
                  : fallback.recomendacionesPorVocacion.pecuario,
              }
            : {}),
          ...(tieneAgricola
            ? {
                agricola: Array.isArray(parsed.recomendacionesPorVocacion?.agricola)
                  ? parsed.recomendacionesPorVocacion.agricola.slice(0, 3)
                  : fallback.recomendacionesPorVocacion.agricola,
              }
            : {}),
          ...(tienePyme
            ? {
                pyme: Array.isArray(parsed.recomendacionesPorVocacion?.pyme)
                  ? parsed.recomendacionesPorVocacion.pyme.slice(0, 3)
                  : fallback.recomendacionesPorVocacion.pyme,
              }
            : {}),
        },
      };
    }
  } catch {
    // fallback determinístico
  }
  return fallback;
}

export async function handleGetBoletinOficina(url: URL): Promise<Response> {
  const oficinaId = (url.searchParams.get('oficinaId') || 'ayaviri').trim().toLowerCase();
  const forceRefresh = url.searchParams.get('refresh') === '1';

  const oficina =
    OFICINAS_BOLETIN_CATALOG.find((o) => o.id === oficinaId) || OFICINAS_BOLETIN_CATALOG[0]!;

  const now = Date.now();
  const cached = boletinCache.get(oficina.id);
  if (!forceRefresh && cached && cached.expiresAt > now) {
    return new Response(JSON.stringify({ ...cached.payload, desdeCache: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  try {
    const [meteo, sigrid, osm, noticias] = await Promise.all([
      fetchOpenMeteoForOffice(oficina.lat, oficina.lng),
      fetchSigridForOffice(oficina.lat, oficina.lng),
      fetchOsmForOffice(oficina.lat, oficina.lng),
      fetchLocalAndRegionalNews(oficina),
    ]);

    // Consultar el pronóstico individual de los EOBs en paralelo (la oficina madre reutiliza `meteo`)
    const establecimientosClima: EstablecimientoClimaItem[] = await Promise.all(
      oficina.establecimientosDetalle.map(async (est) => {
        if (est.tipo === 'Oficina') {
          const alertaPrincipal =
            meteo.tmin7d <= -1
              ? 'Heladas nocturnas previstas'
              : meteo.ppt7dMm >= 60
              ? 'Lluvias muy fuertes previstas'
              : meteo.ppt7dMm >= 25
              ? 'Lluvias moderadas a fuertes'
              : meteo.tmin7d <= 3
              ? 'Noches frías (cercanas a helada)'
              : meteo.ppt7dMm >= 8
              ? 'Lluvias ligeras esta semana'
              : 'Pocas lluvias / Clima tranquilo';
          return {
            nombre: est.nombre,
            tipo: est.tipo,
            vocacion: est.vocacion,
            actividadTipica: est.actividadTipica,
            altitudMsnm: meteo.altitudMsnm,
            tmin7d: meteo.tmin7d,
            tmax7d: meteo.tmax7d,
            ppt7dMm: meteo.ppt7dMm,
            alertaPrincipal,
          };
        }
        return fetchQuickMeteoForEstablecimiento(est, meteo);
      })
    );

    const nivelHeladas: BoletinOficinaPayload['clima']['nivelHeladas'] =
      meteo.tmin14d <= -2 || meteo.diasHelada14d >= 4
        ? 'Crítica'
        : meteo.tmin14d <= 3 || meteo.altitudMsnm >= 3300
        ? 'Alta'
        : 'Sin alerta';

    const nivelLluvias: BoletinOficinaPayload['clima']['nivelLluvias'] =
      meteo.ppt14dMm >= 85 || sigrid.sigridPuntosCriticos.length > 0
        ? 'Crítica'
        : meteo.ppt14dMm >= 40 || osm.cercaRioQuebrada
        ? 'Alta'
        : 'Sin alerta';

    const nivelSequia: BoletinOficinaPayload['clima']['nivelSequia'] =
      meteo.anomalia30dPct <= -35
        ? 'Crítica'
        : meteo.anomalia30dPct <= -20
        ? 'Alta'
        : 'Sin alerta';

    const clima: BoletinOficinaPayload['clima'] = {
      ...meteo,
      nivelHeladas,
      nivelLluvias,
      nivelSequia,
    };

    const territorio: BoletinOficinaPayload['territorio'] = {
      ...sigrid,
      ...osm,
    };

    const editorial = await generateEditorialWithGemini({
      oficina,
      clima,
      establecimientosClima,
      territorio,
      noticias,
    });

    const hoy = new Date();
    const en7Dias = new Date(hoy.getTime() + 7 * 86400000);
    const fmt = (d: Date) =>
      d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });

    const payload: BoletinOficinaPayload = {
      codigoBoletin: `BOL-${oficina.id.toUpperCase()}-${hoy.toISOString().slice(0, 10)}`,
      fechaEmision: fmt(hoy),
      periodoTexto: `${fmt(hoy)} al ${fmt(en7Dias)}`,
      desdeCache: false,
      oficina,
      clima,
      establecimientosClima,
      territorio,
      noticias,
      editorial,
    };

    boletinCache.set(oficina.id, {
      expiresAt: now + CACHE_TTL_MS,
      payload,
    });

    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'BOLETIN_OFICINA_ERROR',
          message: err?.message || 'Error al generar el boletín de la oficina.',
        },
      }),
      { status: 500, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  }
}

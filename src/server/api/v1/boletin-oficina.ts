/**
 * Handler para GET /api/v1/boletin-oficina?oficinaId=<id> — ANDES CLIMA
 * Genera un Boletín Climático personalizado en vivo para cualquiera de las 37 oficinas:
 * 1. Open-Meteo (Pronóstico 7d/14d + ERA5 30d + Altitud)
 * 2. CENEPRED / SIGRID · ANA (Puntos y Tramos Críticos oficiales en radio 15 km)
 * 3. OpenStreetMap Overpass (Quebradas/ríos cercanos y accesibilidad vial)
 * 4. Google News RSS (Noticias climáticas locales de la ciudad/oficina y fallback regional)
 * 5. Google Gemini (Síntesis ejecutiva y recomendaciones para asesores de esa oficina)
 * Incluye caché en memoria de 6 horas por oficina.
 */

import {
  OFICINAS_BOLETIN_CATALOG,
  type OficinaBoletinItem,
} from '../../../lib/oficinas-boletin-catalog';

export interface NoticiaClimaticaItem {
  titulo: string;
  fuente: string;
  fecha: string;
  enlace: string;
  alcance: 'Local' | 'Regional';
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
  };
  noticias: NoticiaClimaticaItem[];
  editorial: {
    generadoConIa: boolean;
    titular: string;
    resumenEjecutivo: string;
    recomendacionesAsesores: string[];
    recomendacionesClientes: string[];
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
  try {
    const query = `[out:json][timeout:4];(way["highway"~"trunk|primary|secondary|tertiary|unclassified|residential"](around:2000,${lat},${lng});way["waterway"~"river|stream|canal"](around:1200,${lat},${lng}););out center 35;`;
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`,
      signal: AbortSignal.timeout(4000),
    });

    if (res.ok) {
      const data: any = await res.json();
      const elements: any[] = data.elements || [];
      let minRoad = 1500;
      let roadName: string | null = null;
      let minWater: number | null = null;
      let waterName: string | null = null;

      for (const el of elements) {
        const cLat = el.center?.lat ?? el.lat;
        const cLon = el.center?.lon ?? el.lon;
        if (typeof cLat !== 'number' || typeof cLon !== 'number') continue;
        const dist = Math.round(haversineMeters(lat, lng, cLat, cLon));
        if (el.tags?.highway && dist < minRoad) {
          minRoad = dist;
          roadName = el.tags.name || el.tags.ref || null;
        }
        if (el.tags?.waterway && (minWater === null || dist < minWater)) {
          minWater = dist;
          waterName = el.tags.name || el.tags.waterway || null;
        }
      }

      return {
        cercaRioQuebrada: minWater !== null && minWater <= 450,
        distanciaRioMetros: minWater,
        nombreRioMasCercano: waterName,
        distanciaViaMetros: minRoad,
        nombreViaMasCercana: roadName,
      };
    }
  } catch {
    // fallback silencioso
  }

  return {
    cercaRioQuebrada: false,
    distanciaRioMetros: null,
    nombreRioMasCercano: null,
    distanciaViaMetros: 250,
    nombreViaMasCercana: null,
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

async function fetchGoogleNewsRss(
  query: string,
  alcance: 'Local' | 'Regional',
  limit = 4
): Promise<NoticiaClimaticaItem[]> {
  try {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(
      query
    )}&hl=es-419&gl=PE&ceid=PE:es-419`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) return [];
    const xml = await res.text();
    const items: NoticiaClimaticaItem[] = [];
    const itemMatches = xml.match(/<item>([\s\S]*?)<\/item>/g) || [];

    for (const block of itemMatches.slice(0, limit)) {
      const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/);
      const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
      const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/);

      const titulo = decodeHtmlEntities(titleMatch?.[1] || '');
      if (!titulo) continue;
      const fuente = decodeHtmlEntities(sourceMatch?.[1] || 'Prensa Peruana');
      const rawDate = pubDateMatch?.[1] || '';
      const fecha = rawDate
        ? new Date(rawDate).toLocaleDateString('es-PE', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : 'Reciente';

      items.push({
        titulo: titulo.replace(new RegExp(`\\s*-\\s*${fuente}$`, 'i'), '').trim(),
        fuente,
        fecha,
        enlace: (linkMatch?.[1] || '').trim(),
        alcance,
      });
    }
    return items;
  } catch {
    return [];
  }
}

async function fetchLocalAndRegionalNews(oficina: OficinaBoletinItem): Promise<NoticiaClimaticaItem[]> {
  const localTerms = oficina.keywordsNoticias
    .slice(0, 2)
    .map((k) => `"${k}"`)
    .join(' OR ');
  const qLocal = `(${localTerms}) (helada OR lluvia OR sequia OR granizada OR huayco OR rio OR SENAMHI OR friaje OR agricultura) Peru`;
  const qRegional = `"${oficina.departamento}" (helada OR lluvia OR sequia OR huayco OR SENAMHI OR emergencia OR agro) Peru`;

  const [locales, regionales] = await Promise.all([
    fetchGoogleNewsRss(qLocal, 'Local', 3),
    fetchGoogleNewsRss(qRegional, 'Regional', 4),
  ]);

  const seen = new Set<string>();
  const combined: NoticiaClimaticaItem[] = [];
  for (const n of [...locales, ...regionales]) {
    const k = n.titulo.toLowerCase().slice(0, 55);
    if (seen.has(k)) continue;
    seen.add(k);
    combined.push(n);
    if (combined.length >= 5) break;
  }

  return combined;
}

async function generateEditorialWithGemini(params: {
  oficina: OficinaBoletinItem;
  clima: BoletinOficinaPayload['clima'];
  territorio: BoletinOficinaPayload['territorio'];
  noticias: NoticiaClimaticaItem[];
}): Promise<BoletinOficinaPayload['editorial']> {
  const { oficina, clima, territorio, noticias } = params;
  const fallback: BoletinOficinaPayload['editorial'] = {
    generadoConIa: false,
    titular: `Boletín Climático Semanal — ${oficina.oficina} (${oficina.region})`,
    resumenEjecutivo: `Para la jurisdicción de ${oficina.oficina} (${oficina.departamento}, ${clima.altitudMsnm} m s. n. m., Nivel de Riesgo ${oficina.nivelRiesgo}), el pronóstico de los próximos 7 días estima una temperatura mínima de ${clima.tmin7d} °C y lluvia acumulada de ${clima.ppt7dMm} mm (${clima.ppt14dMm} mm a 14 días). Se recomienda priorizar acciones preventivas en los establecimientos ${oficina.establecimientos.join(', ')}.`,
    recomendacionesAsesores: [
      clima.nivelHeladas !== 'Sin alerta'
        ? `Heladas (${clima.tmin7d} °C): verificar cobertizos, reserva de forraje y coberturas térmicas en visitas de campo.`
        : `Temperatura estable (${clima.tmin7d} °C a ${clima.tmax7d} °C): mantener monitoreo regular de cultivos.`,
      clima.nivelLluvias !== 'Sin alerta' || territorio.cercaRioQuebrada
        ? `Lluvias y quebradas (${clima.ppt14dMm} mm en 14d): confirmar que mercadería, insumos y granos estén sobre parihuelas (> 40 cm) y lejos de cauces.`
        : `Condiciones pluviales moderadas (${clima.ppt7dMm} mm en 7d): revisar limpieza de drenajes y accesos rurales.`,
      `Seguimiento en cartera: compartir este boletín con clientes agropecuarios y PYME de ${oficina.nombreCorto} y sus EOBs asociados.`,
    ],
    recomendacionesClientes: [
      'Proteger mercadería, semillas e insumos agrícolas en lugares secos, techados y elevados del piso.',
      'Mantener limpios los canales de drenaje y acordar canales de pago digitales (Yape/Agente) ante posibles interrupciones viales.',
    ],
  };

  const apiKey = (process.env['GEMINI_API_KEY'] || '').trim();
  if (!apiKey) return fallback;

  const model = (process.env['GEMINI_MODEL'] || 'gemini-2.5-flash').trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const prompt = `Eres el editor climático de Caja Los Andes (Perú). Redacta el boletín personalizado para los asesores de negocio de la ${oficina.oficina} (${oficina.region}, Dpto. ${oficina.departamento}).
DATOS REALES DE ESTA OFICINA:
- Establecimientos que cubre: ${oficina.establecimientos.join(', ')}
- Nivel de Riesgo institucional: ${oficina.nivelRiesgo}
- Altitud: ${clima.altitudMsnm} m s. n. m.
- Pronóstico 7 días (Open-Meteo): Tmin ${clima.tmin7d} °C, Tmax ${clima.tmax7d} °C, Lluvia 7d ${clima.ppt7dMm} mm | Lluvia 14d: ${clima.ppt14dMm} mm | Noches ≤ 0°C: ${clima.diasHelada14d} | Anomalía 30d: ${clima.anomalia30dPct}%
- Puntos críticos CENEPRED/SIGRID ANA (15 km): ${
    territorio.sigridPuntosCriticos.length > 0
      ? territorio.sigridPuntosCriticos.map((p) => `${p.fuenteHidrica} ${p.nombre} (${p.peligro} - ${p.nivelPeligro})`).join('; ')
      : 'Ninguno registrado en 15 km'
  }
- Hidrografía OSM: ${
    territorio.distanciaRioMetros !== null
      ? `Cauce a ${territorio.distanciaRioMetros} m (${territorio.nombreRioMasCercano || 'río/quebrada'})`
      : 'Sin cauce principal inmediato'
  }
- Noticias recientes encontradas: ${noticias.map((n) => n.titulo).join(' | ') || 'Sin alertas de prensa locales hoy'}

Devuelve ÚNICAMENTE un JSON válido:
{
  "titular": "Titular corto y accionable de 1 línea para la oficina",
  "resumenEjecutivo": "Párrafo ejecutivo de 3 líneas con los datos exactos del clima y territorio de esta oficina.",
  "recomendacionesAsesores": ["Recomendación 1 para el asesor en campo", "Recomendación 2", "Recomendación 3"],
  "recomendacionesClientes": ["Consejo práctico 1 para entregar al cliente", "Consejo práctico 2"]
}`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.25, responseMimeType: 'application/json' },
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
      Array.isArray(parsed.recomendacionesAsesores) &&
      Array.isArray(parsed.recomendacionesClientes)
    ) {
      return {
        generadoConIa: true,
        titular: parsed.titular,
        resumenEjecutivo: parsed.resumenEjecutivo,
        recomendacionesAsesores: parsed.recomendacionesAsesores.slice(0, 3),
        recomendacionesClientes: parsed.recomendacionesClientes.slice(0, 3),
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

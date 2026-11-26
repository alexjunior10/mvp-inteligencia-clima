/**
 * Handler para GET /api/v1/drought — ANDES CLIMA
 * Actualización automática en vivo de Sequías (ECMWF ERA5 / Open-Meteo Archive)
 * con fecha de corte dinámica D-10 (10 días atrás desde hoy en America/Lima).
 */

import { DROUGHT_ERA5_DATA, type LocalityData, type WindowEvaluation, type ChartPoint } from '../../../data/drought-era5-data';

interface CachedDroughtPayload {
  cutoffDate: string;
  todayDate: string;
  fetchedAtMs: number;
  data: Record<string, LocalityData>;
}

let droughtCache: CachedDroughtPayload | null = null;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 horas

function getLimaTodayAndDates(latencyDays = 10): {
  todayDate: string;
  cutoffDate: string;
  startDate90: string;
} {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const todayDate = formatter.format(new Date()); // YYYY-MM-DD
  const baseUtc = new Date(`${todayDate}T12:00:00Z`);

  const cutoff = new Date(baseUtc.getTime() - latencyDays * 86400 * 1000);
  const start90 = new Date(cutoff.getTime() - 89 * 86400 * 1000);

  return {
    todayDate,
    cutoffDate: cutoff.toISOString().slice(0, 10),
    startDate90: start90.toISOString().slice(0, 10),
  };
}

function classifyDrought(
  obsMm: number,
  umbrales: WindowEvaluation['umbralesReferenciaMm'],
  windowDays: number,
  anomPct: number
) {
  const norm = umbrales.normalMedianaP50;
  if (obsMm <= umbrales.limiteCriticoP10) {
    return {
      codigo: 'CRITICAMENTE_ESCASA',
      etiquetaAmigable: 'Lluvia Críticamente Escasa',
      colorHex: '#dc2626',
      bgHex: '#fee2e2',
      borderHex: '#fca5a5',
      nivelAlerta: 1,
      diagnostico: `En los últimos ${windowDays} días llovió críticamente menos de lo habitual (acumulado de ${obsMm} mm frente a una normal de ${norm} mm).`,
      recomendacionAccion: 'Priorizar visita de campo para verificar condición hídrica en parcela.',
    };
  }
  if (obsMm <= umbrales.limiteEscasoP20) {
    return {
      codigo: 'ESCASA',
      etiquetaAmigable: 'Lluvia Escasa',
      colorHex: '#ea580c',
      bgHex: '#ffedd5',
      borderHex: '#fdba74',
      nivelAlerta: 2,
      diagnostico: `En los últimos ${windowDays} días se registró una lluvia escasa (${anomPct}% por debajo de la normal).`,
      recomendacionAccion: 'Monitorear la zona y consultar con clientes o líderes locales.',
    };
  }
  if (obsMm <= umbrales.limiteLigBajoP40) {
    return {
      codigo: 'LIGERAMENTE_BAJA',
      etiquetaAmigable: 'Ligeramente Baja',
      colorHex: '#d97706',
      bgHex: '#fef3c7',
      borderHex: '#fcd34d',
      nivelAlerta: 3,
      diagnostico: `En los últimos ${windowDays} días la lluvia estuvo ligeramente por debajo de la normal (${obsMm} mm vs ${norm} mm).`,
      recomendacionAccion: 'Seguimiento preventivo regular; la lluvia está algo por debajo de lo habitual.',
    };
  }
  if (obsMm <= umbrales.limiteAbundanteP60) {
    return {
      codigo: 'NORMAL',
      etiquetaAmigable: 'Lluvia Normal',
      colorHex: '#64748b',
      bgHex: '#f1f5f9',
      borderHex: '#cbd5e1',
      nivelAlerta: 4,
      diagnostico: `En los últimos ${windowDays} días la precipitación se mantuvo dentro del rango normal (${obsMm} mm frente a ${norm} mm).`,
      recomendacionAccion: 'Operación regular: las lluvias se encuentran en el equilibrio histórico.',
    };
  }
  if (obsMm <= umbrales.limiteExcesivoP80) {
    return {
      codigo: 'ABUNDANTE',
      etiquetaAmigable: 'Lluvia Abundante',
      colorHex: '#10b981',
      bgHex: '#d1fae5',
      borderHex: '#6ee7b7',
      nivelAlerta: 5,
      diagnostico: `En los últimos ${windowDays} días se registró lluvia abundante (+${anomPct}% sobre la normal histórica).`,
      recomendacionAccion: 'Condiciones favorables de humedad; vigilar drenajes en zonas bajas.',
    };
  }
  return {
    codigo: 'EXCESIVA',
    etiquetaAmigable: 'Lluvia Excesiva',
    colorHex: '#2563eb',
    bgHex: '#dbeafe',
    borderHex: '#93c5fd',
    nivelAlerta: 5,
    diagnostico: `En los últimos ${windowDays} días se registró lluvia excesiva (+${anomPct}% sobre la normal histórica).`,
    recomendacionAccion: 'Verificar posibles anegamientos, crecidas o afectación por exceso de humedad.',
  };
}

function buildWindowEval(
  loc: LocalityData,
  windowDays: 30 | 60 | 90,
  times: string[],
  precip: Array<number | null>,
  cutoffDate: string,
  latencyDays: number
): WindowEvaluation {
  const staticWin = loc.windows[String(windowDays) as '30' | '60' | '90'];
  const umbrales = staticWin.umbralesReferenciaMm;

  const sliceStart = Math.max(0, times.length - windowDays);
  const wTimes = times.slice(sliceStart);
  const wPrecip = precip.slice(sliceStart);

  const validValues = wPrecip.filter((v): v is number => v !== null && v !== undefined && !Number.isNaN(v));
  const isComplete = wTimes.length === windowDays && validValues.length === windowDays;

  if (!isComplete) {
    return {
      ...staticWin,
      estadoCalculo: 'DATOS_INSUFICIENTES',
      fechaCorte: cutoffDate,
      latenciaDias: latencyDays,
      clasificacion: {
        ...staticWin.clasificacion,
        codigo: 'DATOS_INSUFICIENTES',
        etiquetaAmigable: 'Datos Insuficientes',
        colorHex: '#64748b',
        bgHex: '#f1f5f9',
        nivelAlerta: 0,
        diagnostico: `Serie incompleta en la ventana de ${windowDays} días al corte ${cutoffDate}.`,
        recomendacionAccion: 'Esperar consolidación satelital para evitar falsas alarmas.',
      },
      chartSeries: [],
    };
  }

  const obsMm = Number(validValues.reduce((a, b) => a + b, 0).toFixed(1));
  const normMm = umbrales.normalMedianaP50;
  const anomPct = normMm > 0 ? Number((((obsMm - normMm) / normMm) * 100).toFixed(1)) : 0;
  const clasificacion = classifyDrought(obsMm, umbrales, windowDays, anomPct);

  let runningObs = 0;
  const chartSeries: ChartPoint[] = wTimes.map((fullDate, idx) => {
    const dailyRain = Number((wPrecip[idx] ?? 0).toFixed(1));
    runningObs = Number((runningObs + dailyRain).toFixed(1));
    const ratio = (idx + 1) / windowDays;
    return {
      day: idx + 1,
      date: fullDate.slice(5),
      fullDate,
      dailyRain,
      accumObs: runningObs,
      accumNorm: Number((normMm * ratio).toFixed(1)),
      thresholdP20: Number((umbrales.limiteEscasoP20 * ratio).toFixed(1)),
      thresholdP10: Number((umbrales.limiteCriticoP10 * ratio).toFixed(1)),
    };
  });

  return {
    estadoCalculo: 'EXITOSO',
    fechaCorte: cutoffDate,
    latenciaDias: latencyDays,
    acumuladoObservadoMm: obsMm,
    normalClimatologicaMm: normMm,
    anomaliaPorcentual: anomPct,
    clasificacion,
    umbralesReferenciaMm: umbrales,
    chartSeries,
  };
}

export interface DroughtEvaluationsPayload {
  todayDate: string;
  cutoffDate: string;
  latencyDays: number;
  source: string;
  warning?: string;
  data: Record<string, LocalityData>;
}

export async function getDroughtEvaluations(): Promise<DroughtEvaluationsPayload> {
  const latencyDays = 10;
  const { todayDate, cutoffDate, startDate90 } = getLimaTodayAndDates(latencyDays);

  if (
    droughtCache &&
    droughtCache.cutoffDate === cutoffDate &&
    Date.now() - droughtCache.fetchedAtMs < CACHE_TTL_MS
  ) {
    return {
      todayDate: droughtCache.todayDate,
      cutoffDate: droughtCache.cutoffDate,
      latencyDays,
      source: 'ECMWF ERA5 (Open-Meteo Archive · Live D-10)',
      data: droughtCache.data,
    };
  }

  try {
    const locs = Object.values(DROUGHT_ERA5_DATA);
    const lats = locs.map((l) => l.info.lat).join(',');
    const lons = locs.map((l) => l.info.lon).join(',');

    const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lats}&longitude=${lons}&start_date=${startDate90}&end_date=${cutoffDate}&daily=precipitation_sum&timezone=America/Lima`;

    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) {
      throw new Error(`Open-Meteo Archive HTTP ${res.status}`);
    }

    const payload = await res.json();
    const list: Array<{ daily?: { time?: string[]; precipitation_sum?: Array<number | null> } }> = Array.isArray(payload)
      ? payload
      : [payload];

    const updatedData: Record<string, LocalityData> = {};

    locs.forEach((loc, idx) => {
      const entry = list[idx];
      const times = entry?.daily?.time || [];
      const precip = entry?.daily?.precipitation_sum || [];

      updatedData[loc.info.id] = {
        info: loc.info,
        windows: {
          '30': buildWindowEval(loc, 30, times, precip, cutoffDate, latencyDays),
          '60': buildWindowEval(loc, 60, times, precip, cutoffDate, latencyDays),
          '90': buildWindowEval(loc, 90, times, precip, cutoffDate, latencyDays),
        },
      };
    });

    droughtCache = {
      cutoffDate,
      todayDate,
      fetchedAtMs: Date.now(),
      data: updatedData,
    };

    return {
      todayDate,
      cutoffDate,
      latencyDays,
      source: 'ECMWF ERA5 (Open-Meteo Archive · Live D-10)',
      data: updatedData,
    };
  } catch (err: any) {
    return {
      todayDate,
      cutoffDate: '2026-10-21',
      latencyDays,
      source: 'ECMWF ERA5 (Respaldo local · Error temporal en Archive)',
      warning: err?.message || 'Error conectando con Open-Meteo Archive',
      data: DROUGHT_ERA5_DATA,
    };
  }
}

export async function handleGetDrought(): Promise<Response> {
  const payload = await getDroughtEvaluations();
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' },
  });
}


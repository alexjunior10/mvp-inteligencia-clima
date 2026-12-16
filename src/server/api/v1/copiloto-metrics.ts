import { getSupabaseAdminClient } from '../../lib/supabase';

const COPILOTO_ENTIDAD = 'boletin';
const COPILOTO_ENTIDAD_ID = 'copiloto-saras';

export type CopilotoTrackAction = 'evaluacion' | 'descarga_pdf' | 'copiar_link';

interface TrackPayload {
  accion?: CopilotoTrackAction;
  deviceId?: string;
  departamento?: string;
  provincia?: string;
  distrito?: string;
  actividad?: string;
  producto?: string | null;
  riesgoIntegral?: string | null;
  modoUbicacion?: 'distrito' | 'direccion' | 'gps';
}

function cleanText(val: unknown, maxLen = 120): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function formatLimaDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Lima',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

function formatLimaDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-PE', {
      timeZone: 'America/Lima',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export async function handleTrackCopilotoEvent(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as TrackPayload;
    const accion = body.accion;
    if (accion !== 'evaluacion' && accion !== 'descarga_pdf' && accion !== 'copiar_link') {
      return new Response(JSON.stringify({ ok: false, error: 'Acción inválida' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    const departamento = cleanText(body.departamento, 80) || 'No especificado';
    const provincia = cleanText(body.provincia, 80) || 'No especificada';
    const distrito = cleanText(body.distrito, 100) || 'No especificado';
    const actividad = cleanText(body.actividad, 40) || 'AGRICOLA';
    const producto = cleanText(body.producto, 60) || null;
    const riesgoIntegral = cleanText(body.riesgoIntegral, 30) || null;
    const deviceId = cleanText(body.deviceId, 80) || null;
    const modoUbicacion =
      body.modoUbicacion === 'gps' || body.modoUbicacion === 'direccion'
        ? body.modoUbicacion
        : 'distrito';

    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from('boletines_auditoria').insert({
      entidad: COPILOTO_ENTIDAD,
      entidad_id: COPILOTO_ENTIDAD_ID,
      accion: `copiloto_${accion}`,
      actor_id: deviceId || 'asesor_campo',
      actor_rol: 'Asesor Piloto',
      es_servicio: false,
      estado_nuevo: riesgoIntegral,
      motivo: `${distrito} · ${actividad}${producto ? ` (${producto})` : ''}`,
      detalle: {
        deviceId,
        departamento,
        provincia,
        distrito,
        actividad,
        producto,
        riesgoIntegral,
        modoUbicacion,
      },
    });

    if (error) {
      return new Response(JSON.stringify({ ok: false, error: error.message }), {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err instanceof Error ? err.message : 'Error interno' }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}

export async function handleGetCopilotoMetrics(url: URL): Promise<Response> {
  try {
    const daysParam = url.searchParams.get('days') || '30';
    const daysNum = daysParam === 'all' ? null : Math.max(1, Math.min(365, Number(daysParam) || 30));

    const supabase = getSupabaseAdminClient();
    let query = supabase
      .from('boletines_auditoria')
      .select('id, accion, estado_nuevo, detalle, created_at')
      .eq('entidad', COPILOTO_ENTIDAD)
      .eq('entidad_id', COPILOTO_ENTIDAD_ID)
      .order('created_at', { ascending: false })
      .limit(2000);

    if (daysNum !== null) {
      const cutoff = new Date(Date.now() - daysNum * 86_400_000).toISOString();
      query = query.gte('created_at', cutoff);
    }

    const { data, error } = await query;
    if (error) {
      return new Response(JSON.stringify({ ok: false, error: error.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    const rows = Array.isArray(data) ? data : [];

    let totalEvaluaciones = 0;
    let totalDescargasPdf = 0;
    let totalLinksCopiados = 0;
    const dispositivosSet = new Set<string>();

    const zonaMap = new Map<
      string,
      {
        zona: string;
        distrito: string;
        provincia: string;
        departamento: string;
        evaluaciones: number;
        descargasPdf: number;
        linksCopiados: number;
        dispositivosSet: Set<string>;
        ultimoUso: string;
      }
    >();

    const actMap = new Map<
      string,
      { actividad: string; evaluaciones: number; descargasPdf: number }
    >();

    const prodMap = new Map<
      string,
      { producto: string; evaluaciones: number; descargasPdf: number }
    >();

    const dayMap = new Map<
      string,
      { fecha: string; evaluaciones: number; descargasPdf: number }
    >();

    const weekMap = new Map<
      string,
      {
        semanaInicio: string;
        evaluaciones: number;
        descargasPdf: number;
        dispositivosSet: Set<string>;
      }
    >();

    const getWeekStartLima = (limaDateStr: string): string => {
      const [y, m, d] = limaDateStr.split('-').map(Number);
      if (!y || !m || !d) return limaDateStr;
      const dt = new Date(Date.UTC(y, m - 1, d));
      const dayOfWeek = dt.getUTCDay(); // 0=Dom, 1=Lun
      const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
      dt.setUTCDate(dt.getUTCDate() + diff);
      return dt.toISOString().slice(0, 10);
    };

    const ultimosEventos: Array<{
      fechaHora: string;
      accion: string;
      distrito: string;
      departamento: string;
      actividad: string;
      producto: string | null;
      riesgoIntegral: string | null;
    }> = [];

    for (const row of rows) {
      const acc = String(row.accion || '');
      const det = (row.detalle || {}) as Record<string, unknown>;
      const departamento = cleanText(det['departamento'], 80) || 'No especificado';
      const provincia = cleanText(det['provincia'], 80) || 'No especificada';
      const distrito = cleanText(det['distrito'], 100) || 'No especificado';
      const actividad = cleanText(det['actividad'], 40) || 'AGRICOLA';
      const producto = cleanText(det['producto'], 60) || null;
      const riesgoIntegral = cleanText(det['riesgoIntegral'] || row.estado_nuevo, 30) || null;
      const deviceId = cleanText(det['deviceId'], 80);
      const createdAt = String(row.created_at || new Date().toISOString());

      const isEval = acc === 'copiloto_evaluacion';
      const isPdf = acc === 'copiloto_descarga_pdf';
      const isLink = acc === 'copiloto_copiar_link';

      if (isEval) totalEvaluaciones += 1;
      if (isPdf) totalDescargasPdf += 1;
      if (isLink) totalLinksCopiados += 1;
      if (deviceId && (isEval || isPdf)) {
        dispositivosSet.add(deviceId);
      }

      const zonaKey = `${distrito}||${departamento}`;
      const z = zonaMap.get(zonaKey) || {
        zona: `${distrito} (${departamento})`,
        distrito,
        provincia,
        departamento,
        evaluaciones: 0,
        descargasPdf: 0,
        linksCopiados: 0,
        dispositivosSet: new Set<string>(),
        ultimoUso: formatLimaDateTime(createdAt),
      };
      if (isEval) z.evaluaciones += 1;
      if (isPdf) z.descargasPdf += 1;
      if (isLink) z.linksCopiados += 1;
      if (deviceId && (isEval || isPdf)) z.dispositivosSet.add(deviceId);
      zonaMap.set(zonaKey, z);

      const actLabel =
        actividad === 'AGRICOLA'
          ? 'Agrícola'
          : actividad === 'PECUARIO'
          ? 'Pecuario'
          : actividad === 'PYME'
          ? 'PYME'
          : actividad;
      const a = actMap.get(actLabel) || { actividad: actLabel, evaluaciones: 0, descargasPdf: 0 };
      if (isEval) a.evaluaciones += 1;
      if (isPdf) a.descargasPdf += 1;
      actMap.set(actLabel, a);

      if (producto) {
        const p = prodMap.get(producto) || { producto, evaluaciones: 0, descargasPdf: 0 };
        if (isEval) p.evaluaciones += 1;
        if (isPdf) p.descargasPdf += 1;
        prodMap.set(producto, p);
      }

      const dayKey = formatLimaDate(createdAt);
      const d = dayMap.get(dayKey) || { fecha: dayKey, evaluaciones: 0, descargasPdf: 0 };
      if (isEval) d.evaluaciones += 1;
      if (isPdf) d.descargasPdf += 1;
      dayMap.set(dayKey, d);

      const weekKey = getWeekStartLima(dayKey);
      const w = weekMap.get(weekKey) || {
        semanaInicio: weekKey,
        evaluaciones: 0,
        descargasPdf: 0,
        dispositivosSet: new Set<string>(),
      };
      if (isEval) w.evaluaciones += 1;
      if (isPdf) w.descargasPdf += 1;
      if (deviceId && (isEval || isPdf)) w.dispositivosSet.add(deviceId);
      weekMap.set(weekKey, w);

      if (ultimosEventos.length < 20) {
        ultimosEventos.push({
          fechaHora: formatLimaDateTime(createdAt),
          accion: isEval
            ? 'Evaluación'
            : isPdf
            ? 'Descarga PDF'
            : isLink
            ? 'Copió link'
            : acc,
          distrito,
          departamento,
          actividad: actLabel,
          producto,
          riesgoIntegral,
        });
      }
    }

    const tasaDescargaPct =
      totalEvaluaciones > 0 ? Math.round((totalDescargasPdf / totalEvaluaciones) * 100) : 0;

    return new Response(
      JSON.stringify({
        ok: true,
        periodoDias: daysNum ?? 'all',
        totalEventos: rows.length,
        dispositivosUnicos: dispositivosSet.size,
        totalEvaluaciones,
        totalDescargasPdf,
        totalLinksCopiados,
        tasaDescargaPct,
        porZona: Array.from(zonaMap.values())
          .map((z) => ({
            zona: z.zona,
            distrito: z.distrito,
            provincia: z.provincia,
            departamento: z.departamento,
            evaluaciones: z.evaluaciones,
            descargasPdf: z.descargasPdf,
            linksCopiados: z.linksCopiados,
            dispositivosUnicos: z.dispositivosSet.size,
            ultimoUso: z.ultimoUso,
          }))
          .sort((a, b) => b.evaluaciones + b.descargasPdf - (a.evaluaciones + a.descargasPdf)),
        porActividad: Array.from(actMap.values()).sort(
          (a, b) => b.evaluaciones - a.evaluaciones
        ),
        porProducto: Array.from(prodMap.values()).sort(
          (a, b) => b.evaluaciones - a.evaluaciones
        ),
        porSemana: Array.from(weekMap.values())
          .map((w) => ({
            semanaInicio: w.semanaInicio,
            dispositivosUnicos: w.dispositivosSet.size,
            evaluaciones: w.evaluaciones,
            descargasPdf: w.descargasPdf,
          }))
          .sort((a, b) => b.semanaInicio.localeCompare(a.semanaInicio))
          .slice(0, 12),
        porDia: Array.from(dayMap.values())
          .sort((a, b) => a.fecha.localeCompare(b.fecha))
          .slice(-14),
        ultimosEventos,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err instanceof Error ? err.message : 'Error interno' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}

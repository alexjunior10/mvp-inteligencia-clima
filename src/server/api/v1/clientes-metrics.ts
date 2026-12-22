import { getSupabaseAdminClient } from '../../lib/supabase';

const CLIENTES_ENTIDAD = 'boletin';
const CLIENTES_ENTIDAD_ID = 'ayni-clientes';

export type ClientesTrackAction =
  | 'consulta'
  | 'modal'
  | 'cta_credito'
  | 'cta_seguro'
  | 'solicitud_asesoria';

interface ClientesTrackPayload {
  accion?: ClientesTrackAction;
  deviceId?: string;
  departamento?: string;
  provincia?: string;
  distrito?: string;
  caserio?: string | null;
  actividad?: string;
  producto?: string | null;
  idioma?: 'es' | 'ay' | 'qu';
  modalTipo?: string | null;
  lat?: number | null;
  lng?: number | null;
  modoUbicacion?: 'distrito' | 'coordenada' | 'gps';
  // Datos voluntarios del formulario (solo cuando accion === 'solicitud_asesoria')
  nombre?: string | null;
  telefono?: string | null;
  motivo?: string | null;
  mensaje?: string | null;
  consentimientoDatos?: boolean;
}

function cleanText(val: unknown, maxLen = 140): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function cleanCoord(val: unknown): number | null {
  const n = Number(val);
  return Number.isFinite(n) && n !== 0 ? Number(n.toFixed(5)) : null;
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

function formatLimaHour(iso: string): number {
  try {
    const h = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Lima',
      hour: '2-digit',
      hour12: false,
    }).format(new Date(iso));
    const parsed = Number(h);
    return Number.isFinite(parsed) ? parsed % 24 : 12;
  } catch {
    return 12;
  }
}

function formatLimaDow(iso: string): number {
  // 0 = Lun, 1 = Mar, ..., 6 = Dom
  try {
    const wd = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Lima',
      weekday: 'short',
    }).format(new Date(iso));
    const map: Record<string, number> = {
      Mon: 0,
      Tue: 1,
      Wed: 2,
      Thu: 3,
      Fri: 4,
      Sat: 5,
      Sun: 6,
    };
    return map[wd] ?? 0;
  } catch {
    return 0;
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

const VALID_ACTIONS = new Set<ClientesTrackAction>([
  'consulta',
  'modal',
  'cta_credito',
  'cta_seguro',
  'solicitud_asesoria',
]);

export async function handleTrackClientesEvent(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as ClientesTrackPayload;
    const accion = body.accion;
    if (!accion || !VALID_ACTIONS.has(accion)) {
      return new Response(JSON.stringify({ ok: false, error: 'Acción inválida' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    const departamento = cleanText(body.departamento, 80) || 'No especificado';
    const provincia = cleanText(body.provincia, 80) || 'No especificada';
    const distrito = cleanText(body.distrito, 100) || 'No especificado';
    const caserio = cleanText(body.caserio, 120) || null;
    const actividad = cleanText(body.actividad, 40) || 'PECUARIO';
    const producto = cleanText(body.producto, 100) || null;
    const idioma: 'es' | 'ay' | 'qu' =
      body.idioma === 'ay' || body.idioma === 'qu' ? body.idioma : 'es';
    const modalTipo = cleanText(body.modalTipo, 40) || null;
    const deviceId = cleanText(body.deviceId, 80) || null;
    const lat = cleanCoord(body.lat);
    const lng = cleanCoord(body.lng);
    const modoUbicacion =
      body.modoUbicacion === 'gps' || body.modoUbicacion === 'coordenada'
        ? body.modoUbicacion
        : 'distrito';

    const nombre = accion === 'solicitud_asesoria' ? cleanText(body.nombre, 120) : null;
    const telefono =
      accion === 'solicitud_asesoria'
        ? cleanText(body.telefono, 20).replace(/\D/g, '')
        : null;
    const motivo = accion === 'solicitud_asesoria' ? cleanText(body.motivo, 40) : null;
    const mensaje = accion === 'solicitud_asesoria' ? cleanText(body.mensaje, 400) : null;
    const consentimientoDatos =
      accion === 'solicitud_asesoria' ? Boolean(body.consentimientoDatos) : false;

    if (accion === 'solicitud_asesoria') {
      if (!nombre || nombre.length < 3 || !telefono || telefono.length < 9) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Nombre y celular válido (9 dígitos) son obligatorios.' }),
          { status: 400, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
        );
      }
      if (!consentimientoDatos) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Debes autorizar el contacto para guardar tu solicitud.' }),
          { status: 400, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
        );
      }
    }

    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from('boletines_auditoria').insert({
      entidad: CLIENTES_ENTIDAD,
      entidad_id: CLIENTES_ENTIDAD_ID,
      accion: `clientes_${accion}`,
      actor_id: deviceId || 'cliente_ayni',
      actor_rol: accion === 'solicitud_asesoria' ? 'Lead Cliente' : 'Cliente Ayni',
      es_servicio: false,
      estado_nuevo: idioma,
      motivo: `${distrito} · ${actividad}${producto ? ` (${producto})` : ''}`,
      detalle: {
        deviceId,
        departamento,
        provincia,
        distrito,
        caserio,
        actividad,
        producto,
        idioma,
        modalTipo,
        lat,
        lng,
        modoUbicacion,
        ...(accion === 'solicitud_asesoria'
          ? { nombre, telefono, motivo, mensaje, consentimientoDatos }
          : {}),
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

export async function handleGetClientesMetrics(url: URL): Promise<Response> {
  try {
    const daysParam = url.searchParams.get('days') || '30';
    const daysNum = daysParam === 'all' ? null : Math.max(1, Math.min(365, Number(daysParam) || 30));

    const supabase = getSupabaseAdminClient();
    let query = supabase
      .from('boletines_auditoria')
      .select('id, accion, estado_nuevo, detalle, created_at')
      .eq('entidad', CLIENTES_ENTIDAD)
      .eq('entidad_id', CLIENTES_ENTIDAD_ID)
      .order('created_at', { ascending: false })
      .limit(3000);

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

    let totalConsultas = 0;
    let totalModales = 0;
    let totalCtaCredito = 0;
    let totalCtaSeguro = 0;
    let totalSolicitudes = 0;
    const dispositivosSet = new Set<string>();

    const zonaMap = new Map<
      string,
      {
        zona: string;
        distrito: string;
        provincia: string;
        departamento: string;
        consultas: number;
        leads: number;
        ctas: number;
        dispositivosSet: Set<string>;
        lat: number | null;
        lng: number | null;
        ultimoUso: string;
      }
    >();

    const actMap = new Map<string, { actividad: string; consultas: number; leads: number }>();
    const prodMap = new Map<string, { producto: string; consultas: number }>();
    const idiomaMap = new Map<string, { idioma: string; consultas: number; leads: number }>();
    const modalMap = new Map<string, { modal: string; aperturas: number }>();
    const dayMap = new Map<string, { fecha: string; consultas: number; leads: number }>();

    // Mapa de calor: 7 días (Lun..Dom) x 6 bloques horarios de 4 horas
    const heatmapMatrix: number[][] = Array.from({ length: 7 }, () => Array(6).fill(0));

    const solicitudes: Array<{
      id: string;
      fechaIso: string;
      fechaTexto: string;
      nombre: string;
      telefono: string;
      motivo: string;
      mensaje: string;
      departamento: string;
      provincia: string;
      distrito: string;
      caserio: string | null;
      actividad: string;
      producto: string | null;
      idioma: string;
    }> = [];

    for (const row of rows) {
      const d = (row.detalle && typeof row.detalle === 'object' ? row.detalle : {}) as Record<string, any>;
      const acc = String(row.accion || '');
      const iso = String(row.created_at || '');
      const fecha = formatLimaDate(iso);
      const dep = cleanText(d.departamento, 80) || 'No especificado';
      const prov = cleanText(d.provincia, 80) || 'No especificada';
      const dist = cleanText(d.distrito, 100) || 'No especificado';
      const act = cleanText(d.actividad, 40) || 'PECUARIO';
      const prod = cleanText(d.producto, 100) || null;
      const idioma = d.idioma === 'ay' || d.idioma === 'qu' ? d.idioma : 'es';
      const devId = cleanText(d.deviceId, 80);
      const lat = cleanCoord(d.lat);
      const lng = cleanCoord(d.lng);

      if (devId) dispositivosSet.add(devId);

      const zonaKey = `${dist}|${dep}`;
      if (!zonaMap.has(zonaKey)) {
        zonaMap.set(zonaKey, {
          zona: `${dist} · ${dep}`,
          distrito: dist,
          provincia: prov,
          departamento: dep,
          consultas: 0,
          leads: 0,
          ctas: 0,
          dispositivosSet: new Set<string>(),
          lat,
          lng,
          ultimoUso: iso,
        });
      }
      const zEntry = zonaMap.get(zonaKey)!;
      if (devId) zEntry.dispositivosSet.add(devId);
      if (zEntry.lat === null && lat !== null) zEntry.lat = lat;
      if (zEntry.lng === null && lng !== null) zEntry.lng = lng;
      if (iso > zEntry.ultimoUso) zEntry.ultimoUso = iso;

      if (!actMap.has(act)) actMap.set(act, { actividad: act, consultas: 0, leads: 0 });
      const aEntry = actMap.get(act)!;

      if (!idiomaMap.has(idioma)) idiomaMap.set(idioma, { idioma, consultas: 0, leads: 0 });
      const iEntry = idiomaMap.get(idioma)!;

      if (!dayMap.has(fecha)) dayMap.set(fecha, { fecha, consultas: 0, leads: 0 });
      const dayEntry = dayMap.get(fecha)!;

      if (acc === 'clientes_consulta') {
        totalConsultas++;
        zEntry.consultas++;
        aEntry.consultas++;
        iEntry.consultas++;
        dayEntry.consultas++;
        if (prod) {
          if (!prodMap.has(prod)) prodMap.set(prod, { producto: prod, consultas: 0 });
          prodMap.get(prod)!.consultas++;
        }
        const dow = formatLimaDow(iso);
        const hrBucket = Math.min(5, Math.floor(formatLimaHour(iso) / 4));
        heatmapMatrix[dow]![hrBucket] = (heatmapMatrix[dow]![hrBucket] || 0) + 1;
      } else if (acc === 'clientes_modal') {
        totalModales++;
        const mt = cleanText(d.modalTipo, 40) || 'otro';
        if (!modalMap.has(mt)) modalMap.set(mt, { modal: mt, aperturas: 0 });
        modalMap.get(mt)!.aperturas++;
      } else if (acc === 'clientes_cta_credito') {
        totalCtaCredito++;
        zEntry.ctas++;
      } else if (acc === 'clientes_cta_seguro') {
        totalCtaSeguro++;
        zEntry.ctas++;
      } else if (acc === 'clientes_solicitud_asesoria') {
        totalSolicitudes++;
        zEntry.leads++;
        aEntry.leads++;
        iEntry.leads++;
        dayEntry.leads++;
        solicitudes.push({
          id: String(row.id),
          fechaIso: iso,
          fechaTexto: formatLimaDateTime(iso),
          nombre: cleanText(d.nombre, 120) || 'Sin nombre',
          telefono: cleanText(d.telefono, 20),
          motivo: cleanText(d.motivo, 40) || 'ambos',
          mensaje: cleanText(d.mensaje, 400),
          departamento: dep,
          provincia: prov,
          distrito: dist,
          caserio: cleanText(d.caserio, 120) || null,
          actividad: act,
          producto: prod,
          idioma,
        });
      }
    }

    const porZona = Array.from(zonaMap.values())
      .map((z) => ({
        zona: z.zona,
        distrito: z.distrito,
        provincia: z.provincia,
        departamento: z.departamento,
        consultas: z.consultas,
        leads: z.leads,
        ctas: z.ctas,
        dispositivos: z.dispositivosSet.size,
        lat: z.lat,
        lng: z.lng,
        ultimoUsoTexto: formatLimaDateTime(z.ultimoUso),
      }))
      .sort((a, b) => b.consultas + b.leads * 2 - (a.consultas + a.leads * 2));

    const porActividad = Array.from(actMap.values()).sort((a, b) => b.consultas - a.consultas);
    const porProducto = Array.from(prodMap.values())
      .sort((a, b) => b.consultas - a.consultas)
      .slice(0, 12);
    const porIdioma = Array.from(idiomaMap.values()).sort((a, b) => b.consultas - a.consultas);
    const porModal = Array.from(modalMap.values()).sort((a, b) => b.aperturas - a.aperturas);
    const porDia = Array.from(dayMap.values()).sort((a, b) => a.fecha.localeCompare(b.fecha));

    return new Response(
      JSON.stringify({
        ok: true,
        periodo: daysParam,
        resumen: {
          totalConsultas,
          totalDispositivos: dispositivosSet.size,
          totalModales,
          totalCtaCredito,
          totalCtaSeguro,
          totalSolicitudes,
        },
        porZona,
        porActividad,
        porProducto,
        porIdioma,
        porModal,
        porDia,
        heatmapMatrix,
        solicitudes,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err instanceof Error ? err.message : 'Error interno' }),
      { status: 500, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  }
}

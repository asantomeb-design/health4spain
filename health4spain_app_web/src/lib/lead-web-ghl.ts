/**
 * Formulario web (/solicitar en 5 idiomas) → GoHighLevel, location Health4Spain.
 *
 * 09/12/2026 (Adol: "el canal está roto… quiero centralizarlo todo en el CRM, que me lleguen
 * avisos"). Hasta hoy el lead del formulario solo se guardaba en Supabase: la creación de
 * contacto en GHL se saltaba (faltaban GHL_PRIVATE_TOKEN/GHL_LOCATION_ID) y lo único que salía
 * era un webhook sin esperar respuesta, que en Vercel podía no llegar a enviarse.
 *
 * Ahora va por el mismo camino que ya funciona con Mar-IA (token H4S_GHL_TOKEN):
 *   1. Upsert del contacto con los mismos custom fields (necesidad, ciudad, idioma, país),
 *      asignado al usuario que trabaja los leads.
 *   2. Tags de origen: origen-formulario-web + servicio-seguros / seguro-<ramo> si aplica.
 *   3. Una oportunidad en «B2C Derivación» (etapa Nuevo), asignada a ese usuario. Si hay algo
 *      que derivar a un colaborador y una ciudad, pasa a «Cualificado» → dispara W1 (match),
 *      igual que el chat. El seguro de salud nunca va a colaboradores: no es una necesidad.
 *   4. Una tarea «Llamar a …» asignada a ese usuario con vencimiento en 1 hora, y una nota
 *      con todo lo que ha escrito: es lo que hace que le salte el aviso en la app de GHL.
 *
 * Usuario del aviso: GHL_AVISO_USER_ID si está puesto; si no, USUARIO_AVISO_POR_DEFECTO (Adol).
 * Nunca lanza.
 */
import {
  CAMPO,
  ETAPA,
  LOCATION_H4S,
  NECESIDADES,
  PIPELINE_DERIVACION,
  cuerpoUpsert,
  normalizarTelefono,
  type FichaChat,
} from './mar-ia-crm';

const GHL_API = 'https://services.leadconnectorhq.com';

export interface LeadWeb {
  nombre: string;
  email: string;
  codigo_pais?: string;
  telefono?: string;
  pais_origen?: string;
  fecha_nacimiento?: string;
  servicios: string[];
  ciudad: string; // slug o «otra»
  ciudad_nombre?: string;
  urgencia?: string;
  mensaje?: string;
  idioma: string;
  landing_page?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

export interface EnvLeadWeb {
  H4S_GHL_TOKEN?: string;
  H4S_GHL_LOCATION_ID?: string;
  GHL_AVISO_USER_ID?: string;
}

type Fetch = typeof fetch;

/** Slug del formulario → clave de h4s_categoria_necesidad (las mismas 22 que usa Mar-IA). */
const A_NECESIDAD: Record<string, string> = { abogados: 'abogados_extranjeria' };

export function necesidadesDeServicios(servicios: string[]): string[] {
  const ok = NECESIDADES as readonly string[];
  return [...new Set(servicios.map((s) => A_NECESIDAD[s] ?? s).filter((s) => ok.includes(s)))];
}

export function tagsDeLead(l: LeadWeb): string[] {
  const tags = ['origen-formulario-web', `idioma-${l.idioma}`];
  if (l.servicios.includes('seguros')) tags.push('servicio-seguros');
  l.servicios.filter((s) => s.startsWith('seguro_')).forEach((s) => tags.push(s.replace('_', '-')));
  return tags;
}

export function fichaDeLead(l: LeadWeb): FichaChat {
  const tel = l.telefono ? normalizarTelefono(`${l.codigo_pais || ''}${l.telefono}`) : null;
  return {
    nombre: l.nombre || null,
    email: l.email || null,
    telefono: tel,
    pais: l.pais_origen || null,
    ciudad: l.ciudad && l.ciudad !== 'otra' ? l.ciudad_nombre || l.ciudad : null,
    ubicacion: null,
    perfil: null,
    fase: null,
    necesidades: necesidadesDeServicios(l.servicios),
    quiere_seguro: l.servicios.includes('seguros'),
    pidio_guia: false,
    pidio_asesor: true,
    no_guardar: false,
    resumen: l.mensaje?.trim().slice(0, 500) || null,
  };
}

/** 09/12/2026: el token H4S_GHL_TOKEN no tiene permiso para listar usuarios (401). En la location
 * hay 3 usuarios con cosas asignadas; este es el que lleva la mayoría de oportunidades y al que
 * GHL ya asigna las del chat Mar-IA. Adol dijo que es el único que trabaja los leads. Si fuera
 * otro, basta con poner GHL_AVISO_USER_ID en Vercel, sin tocar código. */
export const USUARIO_AVISO_POR_DEFECTO = 'pt8LNErvVheaKidYvtrM';

let usuarioCache: string | null | undefined;

/** Usuario que recibe el aviso. Lo busca una vez por instancia. */
export async function usuarioAviso(env: EnvLeadWeb, cab: Record<string, string>, locationId: string, doFetch: Fetch): Promise<string | null> {
  if (env.GHL_AVISO_USER_ID) return env.GHL_AVISO_USER_ID;
  if (usuarioCache !== undefined) return usuarioCache;
  try {
    const r = await doFetch(`${GHL_API}/users/?locationId=${locationId}`, { headers: cab });
    const users: { id: string; name?: string; deleted?: boolean }[] = (await r.json().catch(() => ({})))?.users || [];
    const activos = users.filter((u) => !u.deleted);
    if (!r.ok) console.error('[Form→GHL] No se pudo leer la lista de usuarios', r.status);
    usuarioCache = activos.length === 1 ? activos[0].id : USUARIO_AVISO_POR_DEFECTO;
  } catch (e) {
    console.error('[Form→GHL] Error leyendo usuarios', e);
    usuarioCache = USUARIO_AVISO_POR_DEFECTO;
  }
  return usuarioCache;
}

function notaDeLead(l: LeadWeb, nombresServicios: string): string {
  const lineas = [
    'Solicitud desde el formulario web de health4spain.com',
    `Servicios: ${nombresServicios}`,
    `Ciudad: ${l.ciudad === 'otra' ? 'otra ciudad' : l.ciudad_nombre || l.ciudad}`,
    `Teléfono/WhatsApp: ${l.codigo_pais || ''} ${l.telefono || ''}`.trim(),
    `Email: ${l.email}`,
    l.pais_origen && `País de origen: ${l.pais_origen}`,
    l.fecha_nacimiento && `Fecha de nacimiento: ${l.fecha_nacimiento}`,
    l.urgencia && `Cuándo: ${l.urgencia}`,
    `Idioma: ${l.idioma.toUpperCase()}`,
    l.mensaje && `Mensaje: ${l.mensaje.trim()}`,
    (l.utm_source || l.utm_campaign) && `Campaña: ${[l.utm_source, l.utm_medium, l.utm_campaign].filter(Boolean).join(' / ')}`,
    l.landing_page && `Página: ${l.landing_page}`,
  ];
  return lineas.filter(Boolean).join('\n');
}

/** Todo el paso a GHL. Devuelve el id del contacto o null. Nunca lanza. */
export async function enviarLeadWebAGhl(
  l: LeadWeb,
  nombresServicios: string,
  env: EnvLeadWeb = process.env as EnvLeadWeb,
  doFetch: Fetch = fetch,
  /** Recuperado: lead antiguo de Supabase que nunca llegó a GHL. Entra en «Nuevo» sin pasar a W1
   * (no se manda meses después a un colaborador sin hablar antes) y sin tarea ni aviso uno a uno. */
  opciones: { recuperado?: boolean; fecha?: string } = {},
): Promise<string | null> {
  try {
    const token = env.H4S_GHL_TOKEN;
    if (!token) {
      console.error('[Form→GHL] Falta H4S_GHL_TOKEN: el lead del formulario no llega a GHL.');
      return null;
    }
    const locationId = env.H4S_GHL_LOCATION_ID || LOCATION_H4S;
    const cab = { Authorization: `Bearer ${token}`, Version: '2021-07-28', 'Content-Type': 'application/json' };
    const post = (ruta: string, cuerpo: unknown, metodo = 'POST') =>
      doFetch(`${GHL_API}${ruta}`, { method: metodo, headers: cab, body: JSON.stringify(cuerpo) });

    const usuario = await usuarioAviso(env, cab, locationId, doFetch);
    const ficha = fichaDeLead(l);

    // 1. contacto
    const cuerpo = cuerpoUpsert(ficha, l.idioma, locationId);
    cuerpo.source = 'formulario web';
    if (usuario) cuerpo.assignedTo = usuario;
    let r = await post('/contacts/upsert', cuerpo);
    if (r.status === 400 && cuerpo.phone && cuerpo.email) {
      const { phone: _sinTel, ...resto } = cuerpo;
      r = await post('/contacts/upsert', resto);
    }
    const datos = await r.json().catch(() => ({}));
    const id: string | undefined = datos?.contact?.id;
    if (!r.ok || !id) {
      console.error('[Form→GHL] Upsert rechazado', r.status, JSON.stringify(datos).slice(0, 300));
      return null;
    }

    // 2-4 en paralelo: tags, oportunidad, tarea y nota
    const nombre = l.nombre.trim() || l.email;
    const vence = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const derivar = !opciones.recuperado && ficha.necesidades.length > 0 && !!ficha.ciudad;

    const oportunidad = (async () => {
      const o = await post('/opportunities/', {
        locationId,
        pipelineId: PIPELINE_DERIVACION,
        pipelineStageId: ETAPA.NUEVO,
        status: 'open',
        contactId: id,
        name: `${nombre} · formulario web${opciones.recuperado ? ` (${opciones.fecha ?? 'recuperado'})` : ''}`,
        source: 'formulario web',
        ...(usuario ? { assignedTo: usuario } : {}),
      });
      const oppId: string | undefined = (await o.json().catch(() => ({})))?.opportunity?.id;
      if (!o.ok || !oppId) {
        console.error('[Form→GHL] No se pudo abrir la oportunidad', o.status, id);
        return;
      }
      if (derivar) {
        const m = await post(`/opportunities/${oppId}`, { pipelineStageId: ETAPA.CUALIFICADO }, 'PUT');
        if (!m.ok) console.error('[Form→GHL] Oportunidad abierta pero no movida a Cualificado', m.status, oppId);
      }
    })();

    const resultados = await Promise.allSettled([
      post(`/contacts/${id}/tags`, { tags: opciones.recuperado ? [...tagsDeLead(l), 'lead-recuperado-web'] : tagsDeLead(l) }),
      oportunidad,
      opciones.recuperado ? Promise.resolve(null) : post(`/contacts/${id}/tasks`, {
        title: `Llamar a ${nombre} (formulario web)`,
        body: `${nombresServicios} · ${l.ciudad === 'otra' ? 'otra ciudad' : l.ciudad_nombre || l.ciudad}`,
        dueDate: vence,
        completed: false,
        ...(usuario ? { assignedTo: usuario } : {}),
      }),
      post(`/contacts/${id}/notes`, { body: (opciones.fecha ? `Recibido el ${opciones.fecha} (no llegó a GHL en su día)\n` : '') + notaDeLead(l, nombresServicios), ...(usuario ? { userId: usuario } : {}) }),
    ]);
    for (const res of resultados) {
      if (res.status === 'rejected') console.error('[Form→GHL] Paso fallido', res.reason);
      else if (res.value && !res.value.ok) console.error('[Form→GHL] Paso rechazado', res.value.status, res.value.url);
    }
    console.log('[Form→GHL] Lead sincronizado', id, usuario ? 'asignado' : 'SIN asignar', derivar ? 'derivado a W1' : '');
    return id;
  } catch (err) {
    console.error('[Form→GHL] Error', err);
    return null;
  }
}

// CAMPO se reexporta para que las pruebas del formulario lean los mismos ids que Mar-IA.
export { CAMPO };

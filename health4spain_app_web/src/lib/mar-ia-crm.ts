/**
 * Mar-IA → GoHighLevel (location Health4Spain).
 *
 * El prompt de Mar-IA (v12, secciones 10 y 12) le pide "crear/actualizar el contacto" y poner
 * la etiqueta pidio-guia, pero el modelo no tiene ninguna herramienta para hacerlo: hasta ahora
 * ninguna conversación llegaba a GHL. Esto lo hace el servidor después de cada turno:
 *
 *   1. Solo si el cliente ha escrito un email o un teléfono (sin contacto no hay nada que crear).
 *   2. Un modelo pequeño lee la conversación y saca una ficha en JSON (perfil, país, ciudad,
 *      necesidades con las claves de h4s_categoria_necesidad, si pidió la guía o un asesor…).
 *   3. Upsert del contacto en GHL con los custom fields, y los tags en una llamada aparte
 *      (los tags dentro del upsert reemplazarían los que ya tuviera el contacto).
 *
 * Mismo patrón que coasemed-web/api/_lib/h4s-ghl.js (registro de colaboradores).
 * Nada de esto puede romper el chat: los errores se registran y se tragan.
 */
import type OpenAI from 'openai';

const GHL_API = 'https://services.leadconnectorhq.com';
export const LOCATION_H4S = 'PGVSSbUitHl5FBptB7r6';

/** Ids de los custom fields de contacto en la location Health4Spain. */
export const CAMPO = {
  NECESIDAD: 'xTZSZ7z4wgGlrBwTf6vT', // h4s_categoria_necesidad (varias opciones)
  NECESIDAD_TEXTO: 'dOGNSMip02Y169d83lce', // h4s_necesidad (texto)
  CIUDAD: 'bzVGTUEZcN6kC2Yw6KLr', // h4s_ciudad (1 opción, minúsculas)
  DONDE: 'XMDPzJaywdJSb6T8Kdjl', // donde (1 opción)
  IDIOMA: 'Tn6AYbmxiB1primHeTyf', // h4s_idioma (ES/EN/DE/PT/FR)
  PAIS: 'xpUIv9x1FnDfuTdscg0D', // h4s_pais_origen (texto)
  PERFIL: 'Z6OJ9lhNilVpPLf253Yd', // h4s_perfil_cliente
  SITUACION: 'UE8QDrJIn1dFhB89VxAj', // h4s_situacion
} as const;

export const NECESIDADES = [
  'abogados_extranjeria', 'gestorias', 'inmobiliarias', 'guarda_llaves', 'cuenta_bancaria',
  'agencias_viaje', 'telefonia_sim', 'alquiler_coches', 'traslados_aeropuerto',
  'mantenimiento_hogar', 'guardacoches',
] as const;

const OPCIONES_H4S_CIUDAD = [
  'murcia capital', 'cartagena', 'lorca', 'molina de segura', 'san pedro del pinatar', 'los alcazares',
  'torre pacheco', 'mazarron', 'aguilas', 'alicante capital', 'torrevieja', 'orihuela', 'guardamar',
  'santa pola', 'elche', 'benidorm', 'calpe', 'altea', 'javea', 'denia', 'gandia', 'valencia capital',
  'malaga capital', 'marbella', 'estepona', 'nerja',
];
const OPCIONES_DONDE = [
  'Águilas', 'Alicante', 'Benidorm', 'Cartagena', 'Cieza', 'Dénia', 'Elche', 'Jumilla', 'Lorca',
  'Mazarrón', 'Molina de Segura', 'Murcia', 'Orihuela', 'Rojales', 'San Javier', 'San Pedro del Pinatar',
  'Torre Pacheco', 'Torrevieja', 'Yecla',
];

const PERFIL_GHL: Record<string, string> = {
  estudiante: 'estudiante', jubilacion: 'jubilado', cuenta_ajena: 'trabajador', autonomo: 'empresario',
};

export interface FichaChat {
  nombre: string | null;
  email: string | null;
  telefono: string | null;
  pais: string | null;
  ciudad: string | null;
  ubicacion: 'en_espana' | 'en_su_pais' | null;
  perfil: string | null;
  fase: 'preparando' | 'sin_fecha' | 'informandose' | null;
  necesidades: string[];
  quiere_seguro: boolean;
  pidio_guia: boolean;
  pidio_asesor: boolean;
  no_guardar: boolean;
  resumen: string | null;
}

type Turno = { role: 'user' | 'assistant'; content: string };

const RE_EMAIL = /[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/i;
const RE_TELEFONO = /\+?\d[\d\s().-]{7,}\d/;

/** ¿Ha dejado el cliente algún dato de contacto? Solo mira lo que escribe el cliente. */
export function hayContacto(turnos: Turno[]): boolean {
  return turnos.some((t) => t.role === 'user' && (RE_EMAIL.test(t.content) || RE_TELEFONO.test(t.content)));
}

export function sinAcentos(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[-_]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Ciudad libre → opción del picklist h4s_ciudad («murcia» → «murcia capital»). */
export function ciudadGhl(ciudad: string | null): string | null {
  if (!ciudad) return null;
  const c = sinAcentos(ciudad);
  return OPCIONES_H4S_CIUDAD.find((o) => o === c || o === `${c} capital`) || null;
}

/** Ciudad libre → opción del picklist donde; fuera de lista, «Otra ciudad». */
export function dondeGhl(ciudad: string | null): string | null {
  if (!ciudad) return null;
  const c = sinAcentos(ciudad).replace(/ capital$/, '');
  return OPCIONES_DONDE.find((o) => sinAcentos(o) === c) || 'Otra ciudad';
}

export function normalizarTelefono(t: string | null): string | null {
  if (!t) return null;
  let s = t.trim().replace(/[\s().-]/g, '');
  if (s.startsWith('00')) s = `+${s.slice(2)}`;
  if (/^[67]\d{8}$/.test(s)) s = `+34${s}`;
  if (!s.startsWith('+')) s = `+${s}`;
  return /^\+\d{8,15}$/.test(s) ? s : null;
}

const texto = (v: unknown, max = 120): string | null => {
  const s = typeof v === 'string' ? v.trim() : '';
  return s ? s.slice(0, max) : null;
};
const enumOk = <T extends string>(v: unknown, ok: readonly T[]): T | null => (ok.includes(v as T) ? (v as T) : null);

/** Limpia lo que devuelve el modelo: nada fuera de las claves y opciones válidas. */
export function normalizarFicha(raw: Record<string, unknown>, turnos: Turno[]): FichaChat {
  // El email/teléfono solo valen si el cliente los escribió de verdad (el modelo no inventa contactos).
  const escrito = turnos.filter((t) => t.role === 'user').map((t) => t.content).join('\n');
  const email = texto(raw.email, 200)?.toLowerCase() || null;
  const telefono = normalizarTelefono(texto(raw.telefono, 40));
  const digitosEscritos = escrito.replace(/\D/g, '');
  // El modelo a veces devuelve {"cuenta_bancaria": true, "gestorias": [], ...} en vez del array:
  // de un objeto valen las claves con true o con un array no vacío.
  const n = raw.necesidades;
  const lista: unknown[] = Array.isArray(n)
    ? n
    : n && typeof n === 'object'
      ? Object.entries(n).filter(([, v]) => v === true || (Array.isArray(v) && v.length > 0)).map(([k]) => k)
      : [];
  const necesidades = [...new Set(lista.filter((x): x is string => (NECESIDADES as readonly string[]).includes(x as string)))];
  return {
    nombre: texto(raw.nombre, 80),
    email: email && RE_EMAIL.test(email) && escrito.toLowerCase().includes(email) ? email : null,
    telefono: telefono && digitosEscritos.includes(telefono.replace(/^\+(34)?/, '')) ? telefono : null,
    pais: texto(raw.pais, 60),
    ciudad: texto(raw.ciudad, 60),
    ubicacion: enumOk(raw.ubicacion, ['en_espana', 'en_su_pais'] as const),
    perfil: texto(raw.perfil, 30),
    fase: enumOk(raw.fase, ['preparando', 'sin_fecha', 'informandose'] as const),
    necesidades,
    quiere_seguro: raw.quiere_seguro === true,
    pidio_guia: raw.pidio_guia === true,
    pidio_asesor: raw.pidio_asesor === true,
    no_guardar: raw.no_guardar === true,
    resumen: texto(raw.resumen, 500),
  };
}

const INSTRUCCIONES = `Lees una conversación entre un cliente y Mar-IA (asistente de Health4Spain) y devuelves SOLO un JSON con la ficha del cliente.
Usa solo lo que el CLIENTE dijo o eligió (un número de una lista de opciones equivale a elegir esa opción). Si algo no consta, null (o false / []).
{
 "nombre": nombre si lo dijo él mismo,
 "email": email exactamente como lo escribió,
 "telefono": teléfono/WhatsApp exactamente como lo escribió, con el prefijo si lo puso,
 "pais": país desde el que escribe o de origen, en español,
 "ciudad": ciudad de España donde lo necesita,
 "ubicacion": "en_espana" | "en_su_pais",
 "perfil": "estudiante" | "cuenta_ajena" | "autonomo" | "nomada_digital" | "jubilacion" | "arraigo" | "reagrupacion" | "ley_nietos" | "otro",
 "fase": "preparando" (ya lo prepara / tiene fecha o cita) | "sin_fecha" | "informandose",
 "necesidades": lista con TODAS las que pidió o mencionó, solo estas claves: "abogados_extranjeria" (abogado/extranjería/visado), "gestorias", "inmobiliarias" (vivienda), "cuenta_bancaria", "telefonia_sim", "alquiler_coches", "traslados_aeropuerto", "mantenimiento_hogar", "guarda_llaves", "guardacoches" (plaza de garaje), "agencias_viaje". El seguro de salud NO va aquí. Formato exacto: array de strings, ej. ["cuenta_bancaria","gestorias"]. Nunca un objeto. Si no pidió ninguna, [],
 "quiere_seguro": true si pidió o necesita seguro de salud,
 "pidio_guia": true si aceptó o pidió la guía/itinerario,
 "pidio_asesor": true si pidió hablar con una persona/asesor,
 "no_guardar": true si dijo que no quiere que se guarde la conversación o sus datos,
 "resumen": una o dos frases en español con su caso, sin datos de salud
}`;

/** Extrae la ficha con un modelo pequeño. Devuelve null si el modelo falla. */
export async function extraerFicha(openai: OpenAI, turnos: Turno[]): Promise<FichaChat | null> {
  const conversacion = turnos
    .slice(-30)
    .map((t) => `${t.role === 'user' ? 'CLIENTE' : 'MAR-IA'}: ${t.content.slice(0, 1500)}`)
    .join('\n');
  const r = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0,
    max_tokens: 400,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: INSTRUCCIONES },
      { role: 'user', content: conversacion },
    ],
  });
  try {
    const raw = JSON.parse(r.choices[0]?.message?.content || '{}');
    // Diagnóstico: lo que devuelve el modelo ANTES de filtrar por las claves de NECESIDADES.
    console.log('[Mar-IA→GHL] necesidades crudas del modelo', JSON.stringify(raw?.necesidades ?? null));
    return normalizarFicha(raw, turnos);
  } catch {
    return null;
  }
}

function situacion(f: FichaChat): string | null {
  if (f.ubicacion === 'en_espana') return 'ya en españa';
  if (f.fase === 'informandose') return 'explorando';
  if (f.ubicacion === 'en_su_pais') return 'mudanza proxima';
  return null;
}

export function tagsDeFicha(f: FichaChat): string[] {
  const tags = ['origen-chat', 'mar-ia-web'];
  if (f.pidio_guia && f.email) tags.push('pidio-guia');
  if (f.pidio_asesor) tags.push('bot-handoff-humano');
  if (f.quiere_seguro) tags.push('servicio-seguros');
  return tags;
}

export function cuerpoUpsert(f: FichaChat, idioma: string, locationId: string): Record<string, unknown> {
  const customFields: { id: string; field_value: string | string[] }[] = [];
  const pon = (id: string, v: string | string[] | null | undefined) => {
    if (v != null && (Array.isArray(v) ? v.length : String(v).trim())) customFields.push({ id, field_value: v });
  };
  pon(CAMPO.NECESIDAD, f.necesidades);
  pon(CAMPO.NECESIDAD_TEXTO, f.resumen);
  pon(CAMPO.CIUDAD, ciudadGhl(f.ciudad));
  pon(CAMPO.DONDE, dondeGhl(f.ciudad));
  pon(CAMPO.IDIOMA, ['es', 'en', 'de', 'pt', 'fr'].includes(idioma) ? idioma.toUpperCase() : null);
  pon(CAMPO.PAIS, f.pais);
  pon(CAMPO.PERFIL, f.perfil ? PERFIL_GHL[f.perfil] : null);
  pon(CAMPO.SITUACION, situacion(f));

  const [firstName, ...resto] = (f.nombre || '').split(/\s+/).filter(Boolean);
  const cuerpo: Record<string, unknown> = { locationId, source: 'chat Mar-IA web', customFields };
  if (firstName) cuerpo.firstName = firstName;
  if (resto.length) cuerpo.lastName = resto.join(' ');
  if (f.email) cuerpo.email = f.email;
  if (f.telefono) cuerpo.phone = f.telefono;
  return cuerpo;
}

type Fetch = typeof fetch;
export interface EnvGhl {
  H4S_GHL_TOKEN?: string;
  GHL_PRIVATE_TOKEN?: string;
  H4S_GHL_LOCATION_ID?: string;
}

/** Upsert del contacto + tags. Devuelve el id del contacto, o null si no se ha podido o no tocaba. */
export async function sincronizarConGhl(
  f: FichaChat,
  idioma: string,
  env: EnvGhl,
  doFetch: Fetch = fetch
): Promise<string | null> {
  if (f.no_guardar || (!f.email && !f.telefono)) return null;
  const token = env.H4S_GHL_TOKEN || env.GHL_PRIVATE_TOKEN;
  if (!token) {
    console.error('[Mar-IA→GHL] Falta H4S_GHL_TOKEN: el contacto del chat no llega a GHL.');
    return null;
  }
  const locationId = env.H4S_GHL_LOCATION_ID || LOCATION_H4S;
  const cabeceras = { Authorization: `Bearer ${token}`, Version: '2021-07-28', 'Content-Type': 'application/json' };
  const upsert = (cuerpo: Record<string, unknown>) =>
    doFetch(`${GHL_API}/contacts/upsert`, { method: 'POST', headers: cabeceras, body: JSON.stringify(cuerpo) });

  const cuerpo = cuerpoUpsert(f, idioma, locationId);
  let r = await upsert(cuerpo);
  // Un teléfono que GHL no acepta no puede costarnos el lead si también hay email.
  if (r.status === 400 && cuerpo.phone && cuerpo.email) {
    const { phone: _quitado, ...sinTelefono } = cuerpo;
    r = await upsert(sinTelefono);
  }
  const datos = await r.json().catch(() => ({}));
  const id: string | undefined = datos?.contact?.id;
  if (!r.ok || !id) {
    console.error('[Mar-IA→GHL] Upsert rechazado', r.status, JSON.stringify(datos).slice(0, 300));
    return null;
  }
  const t = await doFetch(`${GHL_API}/contacts/${id}/tags`, {
    method: 'POST',
    headers: cabeceras,
    body: JSON.stringify({ tags: tagsDeFicha(f) }),
  });
  if (!t.ok) console.error('[Mar-IA→GHL] No se pudieron poner los tags', t.status, id);
  await abrirOportunidad(f, id, locationId, cabeceras, doFetch);
  return id;
}

/** Pipeline «B2C Derivación»: el match de colaboradores (W1) salta cuando una oportunidad entra en Cualificado. */
export const PIPELINE_DERIVACION = 'AW7kzjI20HS0cn3omnqc';
export const ETAPA = { NUEVO: '1e786756-9c12-4774-9edd-246f7cfe4585', CUALIFICADO: 'a396aefb-eafd-4908-8e7b-9b0f595d830b' } as const;
/** Marca en el contacto de que el chat ya le abrió su oportunidad de derivación (una sola vez). */
export const TAG_DERIVACION = 'chat-derivacion';

/** El chat abre la oportunidad solo con algo que derivar a un colaborador y una zona. */
export function pideDerivacion(f: FichaChat): boolean {
  return f.necesidades.length > 0 && !!f.ciudad;
}

/**
 * Abre UNA oportunidad en B2C Derivación y la pasa a Cualificado → dispara W1 → /api/colaboradores/match,
 * que lee h4s_categoria_necesidad y h4s_ciudad/donde del contacto y reparte todas las necesidades.
 * Se crea en «Nuevo Lead» y se mueve después: el disparador de W1 es «Pipeline Stage Changed»,
 * que no está garantizado al crear. No toca oportunidades que ya tuviera el contacto (p. ej. las del
 * bot de WhatsApp) ni abre otra si el chat ya abrió una (tag chat-derivacion).
 */
export async function abrirOportunidad(
  f: FichaChat,
  contactId: string,
  locationId: string,
  cabeceras: Record<string, string>,
  doFetch: Fetch
): Promise<string | null> {
  if (!pideDerivacion(f)) {
    const motivo = [!f.necesidades.length && 'necesidades vacío', !f.ciudad && 'sin ciudad'].filter(Boolean).join(' y ');
    console.log('[Mar-IA→GHL] No se abre oportunidad:', motivo, contactId);
    return null;
  }
  const get = async (ruta: string) => (await doFetch(`${GHL_API}${ruta}`, { headers: cabeceras })).json().catch(() => ({}));

  const contacto = (await get(`/contacts/${contactId}`))?.contact;
  if ((contacto?.tags || []).includes(TAG_DERIVACION)) return null;
  const qs = new URLSearchParams({ location_id: locationId, pipeline_id: PIPELINE_DERIVACION, contact_id: contactId, status: 'open' });
  const abiertas = (await get(`/opportunities/search?${qs}`))?.opportunities || [];
  if (abiertas.length) {
    console.log('[Mar-IA→GHL] El contacto ya tiene oportunidad abierta en B2C Derivación; no se abre otra', contactId);
    return null;
  }

  // Primero la marca: si el cliente contesta rápido y llega otro turno, no se abre una segunda.
  await doFetch(`${GHL_API}/contacts/${contactId}/tags`, { method: 'POST', headers: cabeceras, body: JSON.stringify({ tags: [TAG_DERIVACION] }) });
  const r = await doFetch(`${GHL_API}/opportunities/`, {
    method: 'POST',
    headers: cabeceras,
    body: JSON.stringify({
      locationId,
      pipelineId: PIPELINE_DERIVACION,
      pipelineStageId: ETAPA.NUEVO,
      status: 'open',
      contactId,
      name: `${f.nombre || f.email || f.telefono} · chat Mar-IA`,
      source: 'chat Mar-IA web',
    }),
  });
  const oppId: string | undefined = (await r.json().catch(() => ({})))?.opportunity?.id;
  if (!r.ok || !oppId) {
    console.error('[Mar-IA→GHL] No se pudo abrir la oportunidad en B2C Derivación', r.status, contactId);
    return null;
  }
  const m = await doFetch(`${GHL_API}/opportunities/${oppId}`, {
    method: 'PUT',
    headers: cabeceras,
    body: JSON.stringify({ pipelineStageId: ETAPA.CUALIFICADO }),
  });
  if (!m.ok) console.error('[Mar-IA→GHL] Oportunidad abierta pero no movida a Cualificado', m.status, oppId);
  return oppId;
}

/** Todo el paso de después de cada turno. Nunca lanza. */
export async function registrarConversacion(
  openai: OpenAI,
  turnos: Turno[],
  idioma: string,
  env: EnvGhl = process.env as EnvGhl
): Promise<void> {
  try {
    if (!hayContacto(turnos)) return;
    const ficha = await extraerFicha(openai, turnos);
    if (!ficha) return;
    const id = await sincronizarConGhl(ficha, idioma, env);
    if (id) console.log('[Mar-IA→GHL] Contacto sincronizado', id, tagsDeFicha(ficha).join(','));
  } catch (err) {
    console.error('[Mar-IA→GHL] Error', err);
  }
}

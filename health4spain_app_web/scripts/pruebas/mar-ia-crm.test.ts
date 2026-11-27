// Pruebas de src/lib/mar-ia-crm.ts · npx tsx --test scripts/pruebas/mar-ia-crm.test.ts
// OpenAI y GHL se sustituyen por dobles sin red.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  hayContacto, normalizarFicha, ciudadGhl, dondeGhl, normalizarTelefono, cuerpoUpsert, tagsDeFicha,
  sincronizarConGhl, registrarConversacion, CAMPO, LOCATION_H4S,
} from '../../src/lib/mar-ia-crm';

type T = { role: 'user' | 'assistant'; content: string };
const CONV: T[] = [
  { role: 'user', content: 'hola' },
  { role: 'assistant', content: '¿Dónde estás?\n1. Ya estoy en España\n2. Todavía en mi país' },
  { role: 'user', content: '2' },
  { role: 'assistant', content: '¿Desde qué país escribes?' },
  { role: 'user', content: 'Colombia, me voy a Murcia a estudiar. También necesito abrir una cuenta y un abogado para el visado' },
  { role: 'assistant', content: '... ¿Te la mando?' },
  { role: 'user', content: 'sí, a Laura.Gomez@Correo.co, mi whatsapp +57 300 123 4567' },
];
const BRUTO = {
  nombre: null, email: 'laura.gomez@correo.co', telefono: '+57 300 123 4567', pais: 'Colombia', ciudad: 'Murcia',
  ubicacion: 'en_su_pais', perfil: 'estudiante', fase: 'preparando',
  necesidades: ['cuenta_bancaria', 'abogados_extranjeria', 'seguros_salud', 'cuenta_bancaria'],
  quiere_seguro: true, pidio_guia: true, pidio_asesor: false, no_guardar: false, resumen: 'Estudiante colombiana a Murcia.',
};

function dobleFetch(respuestas: Record<string, { status: number; json: unknown }[]>) {
  const llamadas: { url: string; cuerpo: any; cabeceras: any }[] = [];
  const f = (async (url: string, op: any = {}) => {
    llamadas.push({ url, cuerpo: op.body ? JSON.parse(op.body) : null, cabeceras: op.headers });
    const clave = Object.keys(respuestas).find((k) => url.endsWith(k))!;
    const r = respuestas[clave]?.shift() || { status: 200, json: {} };
    return { ok: r.status < 300, status: r.status, json: async () => r.json };
  }) as unknown as typeof fetch;
  return { f, llamadas };
}

test('sin email ni teléfono escrito por el cliente no se hace nada', () => {
  assert.equal(hayContacto(CONV.slice(0, 6)), false);
  assert.equal(hayContacto([{ role: 'assistant', content: 'escríbenos a hola@health4spain.com' }]), false);
  assert.equal(hayContacto(CONV), true);
  assert.equal(hayContacto([{ role: 'user', content: 'mi número es 600 111 222' }]), true);
});

test('ficha: solo claves válidas, sin seguros_salud, sin duplicados; contacto solo si lo escribió el cliente', () => {
  const f = normalizarFicha(BRUTO, CONV);
  assert.deepEqual(f.necesidades, ['cuenta_bancaria', 'abogados_extranjeria']);
  assert.equal(f.email, 'laura.gomez@correo.co');
  assert.equal(f.telefono, '+573001234567');
  const inventado = normalizarFicha({ ...BRUTO, email: 'otra@x.com', telefono: '+34 699 999 999' }, CONV);
  assert.equal(inventado.email, null);
  assert.equal(inventado.telefono, null);
});

test('ficha: necesidades como objeto {clave: true|[]} (forma real de gpt-4o-mini) también vale', () => {
  const real = {
    abogados_extranjeria: [], gestorias: [], inmobiliarias: [], cuenta_bancaria: true, telefonia_sim: [],
    alquiler_coches: [], traslados_aeropuerto: [], mantenimiento_hogar: [], guarda_llaves: [], guardacoches: [], agencias_viaje: [],
  };
  assert.deepEqual(normalizarFicha({ ...BRUTO, necesidades: real }, CONV).necesidades, ['cuenta_bancaria']);
  assert.deepEqual(normalizarFicha({ ...BRUTO, necesidades: { gestorias: ['sí'], seguros_salud: true, inmobiliarias: false } }, CONV).necesidades, ['gestorias']);
  assert.deepEqual(normalizarFicha({ ...BRUTO, necesidades: 'cuenta_bancaria' }, CONV).necesidades, []);
});

test('zona: ciudad libre a los picklists h4s_ciudad y donde', () => {
  assert.equal(ciudadGhl('Murcia'), 'murcia capital');
  assert.equal(ciudadGhl('Torre-Pacheco'), 'torre pacheco');
  assert.equal(ciudadGhl('Dénia'), 'denia');
  assert.equal(ciudadGhl('Madrid'), null);
  assert.equal(dondeGhl('murcia'), 'Murcia');
  assert.equal(dondeGhl('Mazarron'), 'Mazarrón');
  assert.equal(dondeGhl('Madrid'), 'Otra ciudad');
});

test('teléfono: 6xx/7xx a +34, 00 a +, basura fuera', () => {
  assert.equal(normalizarTelefono('600 111 222'), '+34600111222');
  assert.equal(normalizarTelefono('0044 7700 900123'), '+447700900123');
  assert.equal(normalizarTelefono('123'), null);
});

test('upsert: location Health4Spain, necesidad multi, zona, idioma, perfil; tags aparte', () => {
  const f = normalizarFicha(BRUTO, CONV);
  const c = cuerpoUpsert(f, 'es', LOCATION_H4S) as any;
  assert.equal(c.locationId, 'PGVSSbUitHl5FBptB7r6');
  assert.equal(c.tags, undefined);
  const campo = (id: string) => c.customFields.find((x: any) => x.id === id)?.field_value;
  assert.deepEqual(campo(CAMPO.NECESIDAD), ['cuenta_bancaria', 'abogados_extranjeria']);
  assert.equal(campo(CAMPO.CIUDAD), 'murcia capital');
  assert.equal(campo(CAMPO.DONDE), 'Murcia');
  assert.equal(campo(CAMPO.IDIOMA), 'ES');
  assert.equal(campo(CAMPO.PERFIL), 'estudiante');
  assert.equal(campo(CAMPO.SITUACION), 'mudanza proxima');
  assert.deepEqual(tagsDeFicha(f), ['origen-chat', 'mar-ia-web', 'pidio-guia', 'servicio-seguros']);
});

test('pidio-guia exige email; asesor pone bot-handoff-humano', () => {
  const soloWpp = normalizarFicha({ ...BRUTO, email: null, pidio_asesor: true }, CONV);
  assert.deepEqual(tagsDeFicha(soloWpp), ['origen-chat', 'mar-ia-web', 'bot-handoff-humano', 'servicio-seguros']);
});

test('sincronizar: upsert + tags con el token de H4S; reintenta sin teléfono si GHL lo rechaza', async () => {
  const { f, llamadas } = dobleFetch({
    '/contacts/upsert': [{ status: 400, json: { message: 'Invalid phone' } }, { status: 200, json: { contact: { id: 'c1' } } }],
    '/contacts/c1/tags': [{ status: 201, json: {} }],
  });
  const id = await sincronizarConGhl(normalizarFicha(BRUTO, CONV), 'es', { H4S_GHL_TOKEN: 'pit-x' }, f);
  assert.equal(id, 'c1');
  assert.equal(llamadas[0].cabeceras.Authorization, 'Bearer pit-x');
  assert.equal(llamadas[0].cuerpo.phone, '+573001234567');
  assert.equal(llamadas[1].cuerpo.phone, undefined);
  assert.deepEqual(llamadas[2].cuerpo.tags, ['origen-chat', 'mar-ia-web', 'pidio-guia', 'servicio-seguros']);
});

test('oportunidad: con necesidad y zona abre una en Nuevo Lead y la pasa a Cualificado (dispara W1)', async () => {
  const { f, llamadas } = dobleFetch({
    '/contacts/upsert': [{ status: 200, json: { contact: { id: 'c1' } } }],
    '/contacts/c1/tags': [{ status: 201, json: {} }, { status: 201, json: {} }],
    '/contacts/c1': [{ status: 200, json: { contact: { id: 'c1', tags: ['origen-chat'] } } }],
    'status=open': [{ status: 200, json: { opportunities: [] } }],
    '/opportunities/': [{ status: 201, json: { opportunity: { id: 'opp1' } } }],
    '/opportunities/opp1': [{ status: 200, json: {} }],
  });
  await sincronizarConGhl(normalizarFicha(BRUTO, CONV), 'es', { H4S_GHL_TOKEN: 'x' }, f);
  const rutas = llamadas.map((l) => l.url.replace('https://services.leadconnectorhq.com', '').split('?')[0]);
  assert.deepEqual(rutas, ['/contacts/upsert', '/contacts/c1/tags', '/contacts/c1', '/opportunities/search', '/contacts/c1/tags', '/opportunities/', '/opportunities/opp1']);
  assert.match(llamadas[3].url, /pipeline_id=AW7kzjI20HS0cn3omnqc/);
  assert.deepEqual(llamadas[4].cuerpo.tags, ['chat-derivacion']);
  const crear = llamadas[5].cuerpo;
  assert.equal(crear.pipelineId, 'AW7kzjI20HS0cn3omnqc');
  assert.equal(crear.pipelineStageId, '1e786756-9c12-4774-9edd-246f7cfe4585');
  assert.equal(crear.contactId, 'c1');
  assert.equal(llamadas[6].cuerpo.pipelineStageId, 'a396aefb-eafd-4908-8e7b-9b0f595d830b');
});

test('oportunidad: no se abre sin necesidad, sin zona, si ya la abrió el chat o si ya tiene una abierta', async () => {
  const base = () => ({
    '/contacts/upsert': [{ status: 200, json: { contact: { id: 'c1' } } }],
    '/contacts/c1/tags': [{ status: 201, json: {} }],
  });
  const abre = (llamadas: { url: string }[]) => llamadas.some((l) => l.url.endsWith('/opportunities/'));
  for (const ficha of [{ ...BRUTO, necesidades: [] }, { ...BRUTO, ciudad: null }]) {
    const { f, llamadas } = dobleFetch(base());
    await sincronizarConGhl(normalizarFicha(ficha, CONV), 'es', { H4S_GHL_TOKEN: 'x' }, f);
    assert.equal(llamadas.length, 2);
  }
  const yaMarcado = dobleFetch({ ...base(), '/contacts/c1': [{ status: 200, json: { contact: { tags: ['chat-derivacion'] } } }] });
  await sincronizarConGhl(normalizarFicha(BRUTO, CONV), 'es', { H4S_GHL_TOKEN: 'x' }, yaMarcado.f);
  assert.equal(abre(yaMarcado.llamadas), false);
  const yaAbierta = dobleFetch({ ...base(), '/contacts/c1': [{ status: 200, json: { contact: { tags: [] } } }], 'status=open': [{ status: 200, json: { opportunities: [{ id: 'bot1' }] } }] });
  await sincronizarConGhl(normalizarFicha(BRUTO, CONV), 'es', { H4S_GHL_TOKEN: 'x' }, yaAbierta.f);
  assert.equal(abre(yaAbierta.llamadas), false);
});

test('no se guarda nada si el cliente lo pidió o si falta el token', async () => {
  const { f, llamadas } = dobleFetch({});
  assert.equal(await sincronizarConGhl(normalizarFicha({ ...BRUTO, no_guardar: true }, CONV), 'es', { H4S_GHL_TOKEN: 'x' }, f), null);
  assert.equal(await sincronizarConGhl(normalizarFicha(BRUTO, CONV), 'es', {}, f), null);
  assert.equal(llamadas.length, 0);
});

test('registrarConversacion nunca lanza aunque OpenAI falle', async () => {
  const openai = { chat: { completions: { create: async () => { throw new Error('caído'); } } } } as any;
  await registrarConversacion(openai, CONV, 'es', { H4S_GHL_TOKEN: 'x' });
});

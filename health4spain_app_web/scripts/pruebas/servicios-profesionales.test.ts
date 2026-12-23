// Los servicios de /es/profesionales casan con los de /es/servicios · npx tsx --test scripts/pruebas/servicios-profesionales.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { FAMILIAS, TODOS_LOS_ITEMS, slugReal } from '../../src/lib/kit-familias';
import { NECESIDADES } from '../../src/lib/mar-ia-crm';

type Lista = [string, [string, string][]][];
const leer = (f: string) => readFileSync(join(__dirname, '../../public/profesionales', f), 'utf8');
const { SERVICIOS, servicioCrm } = vm.runInNewContext(`${leer('servicios.js')};({SERVICIOS,servicioCrm})`) as {
  SERVICIOS: Lista; servicioCrm: (sel: unknown, escrito: string) => { categoria: string; otro: string };
};
const OPCIONES = [...SERVICIOS].flatMap(([, l]) => [...l]);
const slugWeb = (clave: string) => (clave === 'abogados_extranjeria' ? 'abogados' : clave.replace('otro:', ''));

// Lo que está en la web y no lo ofrece un profesional de la lista
const FAMILIAS_SIN_PROFESIONAL = ['organismos_oficiales', 'comunidad']; // ventanilla pública y asociaciones
const FUERA = [
  'seguro_coche', // seguros: van a su página de COASEMED
  // Consultas que hace el médico de familia
  'revision_medica_anual', 'vacunacion', 'medicina_preventiva',
  // Lo que da el hospital con el seguro de salud
  'urgencias', 'urgencias_pediatricas', 'ambulancia', 'hospitalizacion_cirugia', 'cirugia_general', 'maternidad', 'uci',
  'protesis_implantes', 'habitacion_individual',
];

test('mismas familias y en el mismo orden que la web', () => {
  assert.deepEqual([...SERVICIOS].map(([g]) => g), FAMILIAS.filter((f) => !FAMILIAS_SIN_PROFESIONAL.includes(f.id)).map((f) => f.nombre));
});

test('cada opción existe en la web, en su familia y con el mismo nombre', () => {
  for (const [g, l] of SERVICIOS) {
    const items = FAMILIAS.find((f) => f.nombre === g)!.items;
    for (const [clave, nombre] of l) {
      const item = items.find((i) => i.slug === slugWeb(clave));
      assert.ok(item, `${clave} no está en «${g}»`);
      if (clave !== 'abogados_extranjeria') assert.equal(nombre, item.label); // la web dice «Otro trámite con abogado…»
    }
  }
});

test('cada servicio de la web tiene quien lo ofrezca o está descartado a propósito', () => {
  const hay = new Set(OPCIONES.map(([c]) => slugWeb(c)));
  const sueltos = FAMILIAS.filter((f) => !FAMILIAS_SIN_PROFESIONAL.includes(f.id)).flatMap((f) => f.items)
    .filter((i) => !hay.has(i.slug) && !hay.has(slugReal(i)) && !FUERA.includes(i.slug)).map((i) => i.slug);
  assert.deepEqual(sueltos, []);
  for (const s of FUERA) assert.ok(TODOS_LOS_ITEMS.some((i) => i.slug === s), `${s} ya no está en la web`);
});

test('claves del CRM: están las 22 y ningún seguro', () => {
  assert.deepEqual(OPCIONES.map(([c]) => c).filter((c) => !c.startsWith('otro:')).sort(), [...NECESIDADES].sort());
  assert.ok(!OPCIONES.some(([c]) => /seguro/.test(c)));
});

test('lo que no tiene clave en el CRM llega como «otro» con su nombre', () => {
  const sel = (value: string, textContent: string) => ({ value, selectedOptions: [{ textContent }] });
  assert.deepEqual({ ...servicioCrm(sel('otro:cardiologia', 'Cardiología'), '') }, { categoria: 'otro', otro: 'Cardiología' });
  assert.deepEqual({ ...servicioCrm(sel('gestorias', 'Gestoría'), 'x') }, { categoria: 'gestorias', otro: '' });
  assert.deepEqual({ ...servicioCrm(sel('otro', 'Otro servicio'), ' Jardinería ') }, { categoria: 'otro', otro: 'Jardinería' });
});

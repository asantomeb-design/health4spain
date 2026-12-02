'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

// Contenido real de "tu ruta, parada a parada", portado 1:1 desde el itinerario
// (public/itinerario/app.js, objeto RUTAS) — mismo texto, mismas 4 combinaciones
// ubi×eje. Aquí se muestran todas las paradas a la vez (sin el stepper con
// "anterior/siguiente" del itinerario) para que la página sea indexable y
// coherente con el resto del embudo vía ?ciudad=.
type Parada = [string, string, { tag: string; titulo: string; texto: string; cta: string } | null];

const RUTAS: Record<string, Parada[]> = {
  'fuera-residencia': [
    ['en tu país', 'reúnes pasaporte, prueba de fondos y antecedentes apostillados.', null],
    ['visado', 'tu consulado revisa el expediente del no lucrativo, arraigo o reagrupación.', null],
    ['tu seguro', 'lo necesitas para que el consulado admita tu expediente.', { tag: 'aquí entra H4S', titulo: 'seguro de salud para tu visado', texto: 'sin copago, sin carencias, aceptado por el consulado. lo revisamos contigo antes de que lo pidas.', cta: 'hablar con un asesor' }],
    ['llegada a España', 'entras con el permiso ya resuelto.', { tag: 'una vez aquí', titulo: 'tu kit de supervivencia', texto: 'número español, cuenta, alojamiento — lo que necesitas los primeros días.', cta: 'ver el kit' }],
    ['tu vida aquí', 'NIE, empadronamiento, y lo que te vaya haciendo falta.', { tag: 'para seguir', titulo: 'guías del blog para tu caso', texto: 'NIE, empadronamiento y renovaciones, explicado paso a paso.', cta: 'ver el blog' }],
  ],
  'fuera-estudios': [
    ['en tu país', 'reúnes pasaporte, carta de admisión y prueba de medios.', null],
    ['visado de estudios', 'tu consulado revisa tu matrícula y tu expediente.', null],
    ['tu seguro', 'lo pide tu consulado junto con la matrícula.', { tag: 'aquí entra H4S', titulo: 'seguro de salud para estudiantes', texto: 'cobertura desde el primer día, sin carencias, válido para el visado de estudios.', cta: 'hablar con un asesor' }],
    ['llegada a España', 'entras con el visado ya resuelto.', { tag: 'una vez aquí', titulo: 'tu kit de supervivencia', texto: 'número español, cuenta, alojamiento cerca de tu campus.', cta: 'ver el kit' }],
    ['tu vida aquí', 'NIE, empadronamiento, y el curso por delante.', { tag: 'para seguir', titulo: 'guías del blog para estudiantes', texto: 'matrícula, NIE y prórrogas, explicado paso a paso.', cta: 'ver el blog' }],
  ],
  'dentro-residencia': [
    ['ya estás aquí', 'con tu NIE o TIE actual.', null],
    ['tu trámite', 'arraigo, reagrupación o renovación — según tu caso.', null],
    ['tu seguro', 'lo necesitas vigente para tu renovación.', { tag: 'aquí entra H4S', titulo: 'seguro de salud para tu renovación', texto: 'lo revisamos para que siga siendo válido, sin huecos de cobertura.', cta: 'hablar con un asesor' }],
    ['resolución', 'tu permiso renovado, sin sobresaltos.', { tag: 'para seguir', titulo: 'guías del blog sobre renovaciones', texto: 'plazos y documentación para tu próxima renovación.', cta: 'ver el blog' }],
  ],
  'dentro-estudios': [
    ['ya estás aquí', 'con tu NIE o TIE de estudiante.', null],
    ['tu trámite', 'matrícula o prórroga de tus estudios.', null],
    ['tu seguro', 'lo necesitas antes de que caduque el actual.', { tag: 'aquí entra H4S', titulo: 'seguro de salud para tu prórroga', texto: 'lo validamos antes de que caduque, sin perder cobertura.', cta: 'hablar con un asesor' }],
    ['resolución', 'tu prórroga resuelta, sin perder el curso.', { tag: 'para seguir', titulo: 'guías del blog para estudiantes', texto: 'matrícula, NIE y prórrogas, explicado paso a paso.', cta: 'ver el blog' }],
  ],
};

const PERFILES: { v: string; eje: 'estudios' | 'residencia'; label: string }[] = [
  { v: 'estudiante', eje: 'estudios', label: 'a estudiar' },
  { v: 'trabajador', eje: 'residencia', label: 'a trabajar' },
  { v: 'jubilado', eje: 'residencia', label: 'a jubilarme' },
  { v: 'empresario', eje: 'residencia', label: 'a montar un negocio' },
];

// 02/12/2026 (Adol): "a qué vienes" no para en estudios/residencia — dentro de
// estudios, la carrera concreta decide la ciudad (ej. ingeniería agrónoma está
// en Orihuela y Cartagena, no en Murcia). Solo entran aquí carreras con
// ciudad(es) confirmadas por fuente pública (universidad, BOE/BORM) dentro de
// las ciudades ya en nuestro catálogo (Murcia, Cartagena, Lorca, Alicante,
// Elche, Orihuela). Lo que no está confirmado no se inventa: se deriva a un
// asesor. Fuente de cada fila en el campo `fuente`.
const CARRERAS: { id: string; label: string; ciudades: string[]; fuente: string }[] = [
  { id: 'medicina', label: 'medicina', ciudades: ['Murcia'], fuente: 'Facultad de Medicina, Universidad de Murcia (campus de Espinardo / El Palmar)' },
  { id: 'enfermeria', label: 'enfermería', ciudades: ['Murcia', 'Cartagena', 'Lorca'], fuente: 'Universidad de Murcia — grado impartido en los 3 campus' },
  { id: 'ing_agronoma', label: 'ingeniería agrónoma / agroalimentaria', ciudades: ['Cartagena', 'Orihuela'], fuente: 'UPCT (Escuela Técnica Superior de Ingeniería Agronómica, Cartagena) y UMH (Escuela Politécnica Superior de Orihuela)' },
  { id: 'ing_industrial', label: 'ingeniería industrial, eléctrica o mecánica', ciudades: ['Cartagena', 'Elche'], fuente: 'UPCT (Cartagena) y UMH (campus de Elche)' },
  { id: 'ing_informatica', label: 'ingeniería informática o inteligencia artificial', ciudades: ['Elche', 'Alicante'], fuente: 'UMH (campus de Elche) y UA (Escuela Politécnica Superior, San Vicente del Raspeig — Alicante)' },
  { id: 'ing_naval_telecom', label: 'ingeniería naval o de telecomunicación', ciudades: ['Cartagena'], fuente: 'UPCT — Escuelas de Ingeniería Naval y Oceánica / Telecomunicación' },
  { id: 'derecho', label: 'derecho', ciudades: ['Elche', 'Alicante'], fuente: 'UMH (Elche) y UA (Alicante)' },
  { id: 'nutricion', label: 'nutrición humana y dietética', ciudades: ['Lorca'], fuente: 'Universidad de Murcia — campus de Lorca' },
  { id: 'master_profesorado', label: 'máster de profesorado', ciudades: ['Orihuela'], fuente: 'UMH — máster, campus de Orihuela' },
];

// 02/12/2026 (Adol): para "residir" también se puede sugerir por lo que busca
// el perfil — jubilación por golf/playa/servicios, trabajo por cercanía a un
// campus/polo de empleo. Solo ciudades ya en catálogo, con el campo de golf o
// la playa confirmados por fuente turística/federativa real — no se inventa
// ni se amplía a pueblos fuera del catálogo (eso lo decide Adol aparte).
const ZONAS_JUBILACION: { id: string; label: string; ciudades: string[]; fuente: string }[] = [
  { id: 'golf', label: 'golf', ciudades: ['Torre Pacheco', 'Mazarrón', 'Águilas'], fuente: 'Torre Pacheco: Mar Menor Golf y Club de Golf Torre-Pacheco · Mazarrón: Camposol Club de Golf · Águilas: Águilas Club de Golf Isla del Fraile' },
  { id: 'playa', label: 'playa', ciudades: ['San Javier', 'San Pedro del Pinatar', 'Mazarrón', 'Águilas', 'Torrevieja', 'Benidorm', 'Dénia', 'Rojales'], fuente: 'municipios costeros ya en el catálogo' },
  { id: 'servicios', label: 'servicios (sanidad, comercio, vida urbana)', ciudades: ['Murcia', 'Cartagena', 'Alicante', 'Elche'], fuente: 'las 4 ciudades grandes del catálogo' },
];

function ZonaFinder({ ciudad, perfil }: { ciudad: string; perfil: string }) {
  const [sel, setSel] = useState<string | null>(null);
  const zona = ZONAS_JUBILACION.find((z) => z.id === sel) ?? null;

  if (perfil === 'jubilado') {
    return (
      <div className="fam-card abierto" style={{ marginBottom: '1.5rem' }}>
        <div className="fam-body" style={{ display: 'block' }}>
          <div className="fam-items" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
            <strong style={{ display: 'block', marginBottom: '0.5rem' }}>¿qué buscas para tu jubilación? te decimos dónde lo tienes</strong>
            <div className="fam-items">
              {ZONAS_JUBILACION.map((z) => (
                <button key={z.id} type="button" className="item-chip" onClick={() => setSel(z.id)} style={{ cursor: 'pointer', fontWeight: sel === z.id ? 600 : 400 }}>
                  {z.label}
                </button>
              ))}
            </div>
            {zona && (
              <p style={{ margin: '0.75rem 0 0' }}>
                {zona.ciudades.includes(ciudad) ? (
                  <span>vas bien, {ciudad} es una buena opción para eso. </span>
                ) : (
                  <span>normalmente se busca en {zona.ciudades.join(', ')}. </span>
                )}
                {zona.ciudades.filter((c) => c !== ciudad).map((c, i) => (
                  <span key={c}>
                    {i > 0 ? ' · ' : ''}
                    <Link href={`/es/ruta?ciudad=${encodeURIComponent(c)}&perfil=jubilado`}>ver mi ruta en {c} →</Link>
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (perfil === 'trabajador' && ciudad === 'Murcia') {
    return (
      <div className="fam-card abierto" style={{ marginBottom: '1.5rem' }}>
        <div className="fam-body" style={{ display: 'block' }}>
          <div className="fam-items" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
            <strong style={{ display: 'block', marginBottom: '0.5rem' }}>dentro de Murcia, la zona también importa</strong>
            <p style={{ margin: 0 }}>
              si tu trabajo o tu universidad está en la UCAM (Guadalupe, a unos 5 km del centro) o en el campus de Espinardo de la Universidad de Murcia, vivir en esa zona o en los pueblos de alrededor acorta el trayecto — el precio exacto del alquiler cambia mes a mes, así que para eso no te damos aquí una cifra de memoria: mira{' '}
              <a href="https://www.miratuzona.com/" target="_blank" rel="noopener noreferrer">cómo es cada zona en miratuzona.com →</a>
              {' '}(precios, servicios, colegios, seguridad) con los datos del día en que decidas.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

function CarreraFinder({ ciudad, requestUrl }: { ciudad: string; requestUrl: string }) {
  const [sel, setSel] = useState<string | null>(null);
  const [otra, setOtra] = useState(false);
  const carrera = CARRERAS.find((c) => c.id === sel) ?? null;

  function elegir(id: string) {
    setOtra(false);
    setSel(id);
  }

  return (
    <div className="fam-card abierto" style={{ marginBottom: '1.5rem' }}>
      <div className="fam-body" style={{ display: 'block' }}>
        <div className="fam-items" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
          <strong style={{ display: 'block', marginBottom: '0.5rem' }}>¿qué quieres estudiar? te decimos en qué ciudad se da</strong>
          <div className="fam-items">
            {CARRERAS.map((c) => (
              <button key={c.id} type="button" className="item-chip" onClick={() => elegir(c.id)} style={{ cursor: 'pointer', fontWeight: sel === c.id ? 600 : 400 }}>
                {c.label}
              </button>
            ))}
            <button type="button" className="item-chip" onClick={() => { setOtra(true); setSel(null); }} style={{ cursor: 'pointer' }}>
              otra / no la veo aquí
            </button>
          </div>

          {carrera && (
            <p style={{ margin: '0.75rem 0 0' }}>
              {carrera.ciudades.length === 1
                ? `esa se estudia en ${carrera.ciudades[0]}.`
                : `esa se estudia en ${carrera.ciudades.join(' y ')} — no en otras ciudades de la zona.`}{' '}
              {carrera.ciudades.includes(ciudad) ? (
                <span>vas bien, {ciudad} es una de ellas.</span>
              ) : (
                carrera.ciudades.map((c, i) => (
                  <span key={c}>
                    {i > 0 ? ' · ' : ''}
                    <Link href={`/es/ruta?ciudad=${encodeURIComponent(c)}&perfil=estudiante`}>ver mi ruta en {c} →</Link>
                  </span>
                ))
              )}
            </p>
          )}

          {otra && (
            <p style={{ margin: '0.75rem 0 0' }}>
              esa todavía no la tenemos confirmada por ciudad — cuéntanoslo y te lo decimos con certeza, sin suponer nada.{' '}
              <Link href={`${requestUrl}?desde=ruta&motivo=carrera`}>hablar con un asesor →</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RutaExplorer({ ciudad, requestUrl, servicesUrl }: { ciudad: string; requestUrl: string; servicesUrl: string }) {
  const [perfil, setPerfil] = useState<string>('estudiante');
  const [ubi, setUbi] = useState<'fuera' | 'dentro'>('fuera');

  const eje = PERFILES.find((p) => p.v === perfil)?.eje ?? 'estudios';
  const paradas = useMemo(() => RUTAS[`${ubi}-${eje}`] ?? [], [ubi, eje]);
  const qCiudad = ciudad ? `&ciudad=${encodeURIComponent(ciudad)}` : '';
  const qPerfil = `&perfil=${perfil}`;

  return (
    <div id="itin-root">
      <p className="perfil-label">¿a qué vienes?</p>
      <div className="toggle-group toggle-group-perfil">
        {PERFILES.map((p) => (
          <button key={p.v} type="button" className={perfil === p.v ? 'on' : ''} onClick={() => setPerfil(p.v)}>
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      <div className="toggle-row" style={{ margin: '1.25rem 0' }}>
        <div className="toggle-group">
          <button type="button" className={ubi === 'fuera' ? 'on' : ''} onClick={() => setUbi('fuera')}>vienes desde fuera</button>
          <button type="button" className={ubi === 'dentro' ? 'on' : ''} onClick={() => setUbi('dentro')}>ya estás en España</button>
        </div>
      </div>

      {eje === 'estudios' && <CarreraFinder ciudad={ciudad} requestUrl={requestUrl} />}
      {eje === 'residencia' && <ZonaFinder ciudad={ciudad} perfil={perfil} />}

      <div className="ruta-header">
        <div className="ruta-path">
          tu ruta{ciudad ? ` hacia ${ciudad}` : ''}: {ubi === 'fuera' ? 'fuera de España' : 'ya en España'} → {eje === 'estudios' ? 'estudios' : 'residencia'}
        </div>
      </div>

      <div className="ruta" style={{ marginTop: '1.5rem' }}>
        {paradas.map(([titulo, texto, extra], i) => (
          <div className="parada activa" key={titulo} style={{ display: 'grid' }}>
            <div className="parada-num">{i + 1}</div>
            <div>
              <h3>{titulo}</h3>
              <p>{texto}</p>
              {extra && (
                <div className="fam-card abierto" style={{ marginTop: '0.75rem' }}>
                  <div className="fam-body" style={{ display: 'block' }}>
                    <div className="fam-items" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                      <span className="eyebrow">{extra.tag}</span>
                      <strong style={{ display: 'block', margin: '0.35rem 0' }}>{extra.titulo}</strong>
                      <p style={{ margin: '0 0 0.75rem' }}>{extra.texto}</p>
                      {extra.cta === 'ver el kit' ? (
                        <Link href={`${servicesUrl}?desde=ruta${qCiudad}${qPerfil}`} className="btn">{extra.cta} →</Link>
                      ) : extra.cta === 'ver el blog' ? (
                        <Link href="/es/blog" className="btn-outline">{extra.cta} →</Link>
                      ) : (
                        <Link href={`${requestUrl}?desde=ruta${qCiudad}${qPerfil}`} className="btn">{extra.cta} →</Link>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

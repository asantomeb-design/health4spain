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

'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import ZonaMapPicker from './ZonaMapPicker';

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
  { v: 'reagrupacion', eje: 'residencia', label: 'a reagruparme con mi familia' },
  { v: 'jubilado', eje: 'residencia', label: 'a jubilarme' },
  { v: 'empresario', eje: 'residencia', label: 'a montar un negocio' },
];

// 02/12/2026 (Adol): "trabajo" también se resuelve por sector — pon tu sector
// y te decimos en qué ciudades del catálogo pesa de verdad, no en todas por
// igual. Solo sectores con fuente real verificada (prensa económica, Consejo
// Regulador, ayuntamiento) para una ciudad ya catalogada — nada de inventar
// un polo industrial que no está confirmado.
const SECTORES: { id: string; label: string; ciudades: string[]; fuente: string }[] = [
  { id: 'naval_industria', label: 'naval / industria pesada / energía', ciudades: ['Cartagena'], fuente: 'Navantia (astillero), refinería de Repsol y el polo petroquímico del Valle de Escombreras, en Cartagena' },
  { id: 'calzado', label: 'calzado', ciudades: ['Elche'], fuente: 'Elche, "capital del calzado" — el principal sector exportador de la provincia de Alicante' },
  { id: 'mueble', label: 'mueble', ciudades: ['Yecla'], fuente: 'Yecla — Feria del Mueble, la más antigua de España en este sector' },
  { id: 'vino', label: 'vino / agroalimentario', ciudades: ['Jumilla', 'Yecla'], fuente: 'D.O.P. Jumilla y D.O.P. Yecla' },
];

function SectorFinder({ ciudad }: { ciudad: string }) {
  const [sel, setSel] = useState<string | null>(null);
  const [otro, setOtro] = useState(false);
  const sector = SECTORES.find((s) => s.id === sel) ?? null;

  return (
    <div className="fam-card abierto" style={{ marginBottom: '1.5rem' }}>
      <div className="fam-body" style={{ display: 'block' }}>
        <div className="fam-items" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
          <strong style={{ display: 'block', marginBottom: '0.5rem' }}>¿en qué sector trabajas? no todas las ciudades pesan igual</strong>
          <div className="fam-items">
            {SECTORES.map((s) => (
              <button key={s.id} type="button" className="item-chip" onClick={() => { setSel(s.id); setOtro(false); }} style={{ cursor: 'pointer', fontWeight: sel === s.id ? 600 : 400 }}>
                {s.label}
              </button>
            ))}
            <button type="button" className="item-chip" onClick={() => { setOtro(true); setSel(null); }} style={{ cursor: 'pointer' }}>
              otro sector
            </button>
          </div>
          {sector && (
            <p style={{ margin: '0.75rem 0 0' }}>
              {sector.ciudades.includes(ciudad) ? (
                <span>vas bien, {ciudad} tiene peso real en ese sector. </span>
              ) : (
                <span>ese sector pesa de verdad en {sector.ciudades.join(' y ')}, no igual en el resto. </span>
              )}
              {sector.ciudades.filter((c) => c !== ciudad).map((c, i) => (
                <span key={c}>
                  {i > 0 ? ' · ' : ''}
                  <Link href={`/es/ruta?ciudad=${encodeURIComponent(c)}&perfil=trabajador`}>ver mi ruta en {c} →</Link>
                </span>
              ))}
            </p>
          )}
          {otro && (
            <p style={{ margin: '0.75rem 0 0' }}>
              de ese sector todavía no tenemos el dato por ciudad confirmado — no te lo inventamos. cuéntanoslo y lo revisamos contigo antes de decirte dónde pesa de verdad.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// 02/12/2026 (Adol): si el cliente da su país de origen, indicar asociaciones
// culturales o cuánta población de su misma nacionalidad hay en la zona.
// Lo único que tenemos confirmado hoy es el dato OPI de nacionalidades del
// visado de ESTUDIOS a nivel nacional (06/07/2026) — no por ciudad, y sin
// asociaciones verificadas todavía. Se muestra tal cual, sin inventar ni el
// desglose por ciudad ni nombres de asociaciones.
const NACIONALIDADES_OPI: Record<string, string> = {
  colombia: '14.784 autorizaciones de estancia por estudios en 2025 en toda España — la nacionalidad más numerosa de ese visado',
  peru: '10.270 autorizaciones de estancia por estudios en 2025 en toda España',
  marruecos: '8.885 autorizaciones de estancia por estudios en 2025 en toda España',
  'estados unidos': '7.986 autorizaciones de estancia por estudios en 2025 en toda España',
  china: '7.771 autorizaciones de estancia por estudios en 2025 en toda España',
};

function NacionalidadFinder() {
  const [pais, setPais] = useState('');
  const key = pais.trim().toLowerCase();
  const dato = NACIONALIDADES_OPI[key];

  return (
    <div className="fam-card abierto" style={{ marginBottom: '1.5rem' }}>
      <div className="fam-body" style={{ display: 'block' }}>
        <div className="fam-items" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
          <strong style={{ display: 'block', marginBottom: '0.5rem' }}>¿de qué país vienes?</strong>
          <input
            type="text"
            value={pais}
            onChange={(e) => setPais(e.target.value)}
            placeholder="ej. Colombia"
            style={{ padding: '0.5rem 0.75rem', border: '1px solid #ccc', borderRadius: '8px', minWidth: '220px' }}
          />
          {key && dato && (
            <p style={{ margin: '0.75rem 0 0' }}>
              dato real que tenemos (OPI, a nivel nacional, solo visado de estudios): {dato}. por ciudad y asociaciones culturales de {pais.trim()} en tu zona todavía no tenemos el dato confirmado — se lo pedimos a un asesor en vez de suponerlo.
            </p>
          )}
          {key && !dato && (
            <p style={{ margin: '0.75rem 0 0' }}>
              de {pais.trim()} todavía no tenemos un dato confirmado (ni de población ni de asociaciones) — no te lo inventamos. coméntaselo a tu asesor y lo buscamos contigo.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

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

// 02/12/2026 (Adol): "carpeta" migrada de inicio (public/itinerario/app.js) a
// React — reutiliza 1:1 las clases ya existentes en public/itinerario/styles.css
// (carpeta-box, carpeta-list, carpeta-citas...), cero CSS nuevo. Vive solo en
// este navegador (localStorage), clave propia 'h4s_carpeta_ruta' — distinta de
// la 'h4s_ruta' de inicio, porque esa guarda otra forma de datos (pasoActual,
// crucesSeguro...) y mezclarlas sería inventar una migración que no hemos
// hecho. Lo que SÍ queda fuera por ahora (no inventamos la conexión): los
// bloques "tu seguro" / "servicios sueltos del kit" del kit de servicios —
// ese kit vive hoy en /es/servicios, sin wiring a esta carpeta todavía.
type CarpetaData = {
  nombre: string;
  marcados: Record<string, Record<number, boolean>>;
  citas: { fecha: string; texto: string }[];
};

const CARPETA_KEY = 'h4s_carpeta_ruta';
const CARPETA_VACIA: CarpetaData = { nombre: '', marcados: {}, citas: [] };

function Carpeta({ clave, paradasTitulos }: { clave: string; paradasTitulos: string[] }) {
  const [data, setData] = useState<CarpetaData>(CARPETA_VACIA);
  const [fecha, setFecha] = useState('');
  const [texto, setTexto] = useState('');

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CARPETA_KEY);
      if (raw) setData({ ...CARPETA_VACIA, ...JSON.parse(raw) });
    } catch {
      // localStorage puede fallar (modo privado, cuota) — la carpeta sigue
      // funcionando en memoria para esta visita, solo no se guarda.
    }
  }, []);

  function guardar(next: CarpetaData) {
    setData(next);
    try {
      window.localStorage.setItem(CARPETA_KEY, JSON.stringify(next));
    } catch {
      // igual que arriba: si no se puede guardar, no se rompe la página.
    }
  }

  const marcadosClave = data.marcados[clave] ?? {};
  const hechos = paradasTitulos.filter((_, i) => marcadosClave[i]).length;
  const pct = paradasTitulos.length ? Math.round((hechos / paradasTitulos.length) * 100) : 0;

  function toggleParada(i: number) {
    const marcados = { ...data.marcados, [clave]: { ...marcadosClave, [i]: !marcadosClave[i] } };
    guardar({ ...data, marcados });
  }

  function anadirCita() {
    if (!texto.trim()) return;
    guardar({ ...data, citas: [...data.citas, { fecha, texto: texto.trim() }] });
    setFecha('');
    setTexto('');
  }

  function quitarCita(i: number) {
    guardar({ ...data, citas: data.citas.filter((_, j) => j !== i) });
  }

  function vaciar() {
    guardar({ ...data, marcados: {}, citas: [] });
  }

  return (
    <div className="carpeta-box" id="carpetaBox" style={{ marginBottom: '1.5rem' }}>
      <div className="carpeta-head">
        <svg className="carpeta-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7z" />
        </svg>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="carpeta-tt">{data.nombre ? `la carpeta de ${data.nombre}` : 'tu carpeta'}</div>
          <input
            type="text"
            className="carpeta-nombre-input"
            value={data.nombre}
            onChange={(e) => guardar({ ...data, nombre: e.target.value })}
            placeholder="ponle tu nombre (opcional) — solo para ti, no se envía a ningún sitio"
            maxLength={40}
          />
          <div className="carpeta-sub">se guarda solo en este navegador — no la vemos ni la guardamos nosotros. en otro dispositivo verás una carpeta vacía.</div>
        </div>
        <button type="button" className="carpeta-clear" onClick={vaciar}>vaciar</button>
      </div>

      <div className="carpeta-progress"><div className="carpeta-progress-fill" style={{ width: `${pct}%` }} /></div>
      <div className="carpeta-count">{hechos} de {paradasTitulos.length} marcados como hechos</div>

      <div className="carpeta-list">
        {paradasTitulos.map((titulo, i) => (
          <div className={`carpeta-item${marcadosClave[i] ? ' marcado' : ''}`} key={titulo}>
            <input type="checkbox" id={`carpeta-cb-${clave}-${i}`} checked={!!marcadosClave[i]} onChange={() => toggleParada(i)} />
            <label htmlFor={`carpeta-cb-${clave}-${i}`}>{titulo}</label>
            <a className="carpeta-ver" href={`#p-${clave}-${i}`}>ver</a>
          </div>
        ))}
      </div>

      <div className="carpeta-citas">
        <div className="carpeta-citas-tt">mis citas</div>
        <div className="carpeta-citas-list">
          {data.citas.length === 0 && <p className="carpeta-citas-vacio">sin citas guardadas. añade la de extranjería, la del banco o la del agente para no perderla de vista.</p>}
          {data.citas.map((c, i) => (
            <div className="carpeta-cita" key={`${c.fecha}-${c.texto}-${i}`}>
              <span className="fecha">{c.fecha || 'sin fecha'}</span>
              <span className="texto">{c.texto}</span>
              <button type="button" className="quitar" aria-label="quitar" onClick={() => quitarCita(i)}>×</button>
            </div>
          ))}
        </div>
        <div className="carpeta-citas-add">
          <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          <input type="text" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="ej. cita de extranjería en Murcia" maxLength={60} />
          <button type="button" onClick={anadirCita}>añadir</button>
        </div>
      </div>
    </div>
  );
}

// 02/12/2026 (Adol): mismo patrón de entrada de dos caminos que miratuzona.com
// ("¿aún no sabes dónde vivir?" vs "¿ya tienes un piso en mente?"), pero con
// lo que vendemos de verdad: seguro (ASISA/KUBEO vía un mediador inscrito) o
// match (te conectamos con quien resuelve). Nunca un informe de zona/vivienda
// — eso no es nuestro producto. El camino rápido no pide ciudad del catálogo
// (texto libre, igual que NacionalidadFinder) para no inventar coincidencias.
function EntradaDual({ ciudad, requestUrl, servicesUrl }: { ciudad: string; requestUrl: string; servicesUrl: string }) {
  const [ciudadRapida, setCiudadRapida] = useState(ciudad || '');
  const [perfilRapido, setPerfilRapido] = useState<string | null>(null);
  const [necesidad, setNecesidad] = useState<'seguro' | 'servicio' | null>(null);

  const ejeRapido = PERFILES.find((p) => p.v === perfilRapido)?.eje ?? null;
  const qCiudad = ciudadRapida ? `&ciudad=${encodeURIComponent(ciudadRapida)}` : '';
  const qPerfil = perfilRapido ? `&perfil=${perfilRapido}` : '';

  return (
    <div className="fam-card abierto" style={{ marginBottom: '1.5rem' }}>
      <div className="fam-body" style={{ display: 'block' }}>
        <div style={{ display: 'grid', gap: '1.25rem', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
          <div>
            <strong style={{ display: 'block', marginBottom: '0.35rem' }}>¿aún no lo tienes claro?</strong>
            <p style={{ margin: '0 0 0.75rem' }}>responde abajo a qué vienes y te armamos tu ruta paso a paso.</p>
            <a href="#elegir-perfil" className="btn-outline">empezar por el principio →</a>
          </div>
          <div>
            <strong style={{ display: 'block', marginBottom: '0.35rem' }}>¿ya sabes qué necesitas? vamos directo</strong>
            <div className="fam-items" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.6rem' }}>
              <div className="fam-items">
                {PERFILES.map((p) => (
                  <button key={p.v} type="button" className="item-chip" onClick={() => setPerfilRapido(p.v)} style={{ cursor: 'pointer', fontWeight: perfilRapido === p.v ? 600 : 400 }}>
                    {p.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={ciudadRapida}
                onChange={(e) => setCiudadRapida(e.target.value)}
                placeholder="tu ciudad (o dónde vas a estar)"
                style={{ padding: '0.5rem 0.75rem', border: '1px solid #ccc', borderRadius: '8px', width: '100%', maxWidth: '280px' }}
              />
              {ejeRapido && (
                <div className="fam-items">
                  <button type="button" className="item-chip" onClick={() => setNecesidad('seguro')} style={{ cursor: 'pointer', fontWeight: necesidad === 'seguro' ? 600 : 400 }}>
                    {ejeRapido === 'estudios' ? 'mi seguro para el visado' : 'mi seguro de salud'}
                  </button>
                  <button type="button" className="item-chip" onClick={() => setNecesidad('servicio')} style={{ cursor: 'pointer', fontWeight: necesidad === 'servicio' ? 600 : 400 }}>
                    otro trámite o servicio (gestoría, alojamiento, abogado...)
                  </button>
                </div>
              )}
              {necesidad === 'seguro' && (
                <Link href={`${requestUrl}?desde=ruta-directo${qCiudad}${qPerfil}`} className="btn">
                  hablar con un asesor de tu seguro →
                </Link>
              )}
              {necesidad === 'servicio' && (
                <Link href={`${servicesUrl}?desde=ruta-directo${qCiudad}${qPerfil}`} className="btn-outline">
                  ver con quién te conectamos →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 02/12/2026 (Adol): bloque "esto es lo que tienes que saber antes de decidir",
// mismo mecanismo visual que las 4 tarjetas de miratuzona.com, pero con lo que
// es verdad de nuestro negocio (líneas rojas del Taller, sección 8) — no se
// promete precio ni aceptación, no se media directamente, y no se vende piso.
const ANTES_DE_DECIDIR: { titulo: string; texto: string }[] = [
  { titulo: '¿seguro o visado?', texto: 'el consulado o tu renovación piden un seguro de salud vigente, sin copagos ni carencias. si no lo tienes así, te lo rechazan.' },
  { titulo: 'no vendemos piso ni gestoría', texto: 'eso lo resuelve quien lo hace de verdad — abogado, gestoría, inmobiliaria u otro colaborador de la red. nosotros te conectamos con esa persona, no lo hacemos nosotros.' },
  { titulo: '¿quién te atiende?', texto: 'COASEMED es tecnología y marketing: no media, no asesora ni compara. quien revisa tu seguro es un mediador inscrito en la DGSFP (ASISA o KUBEO), nunca COASEMED directamente.' },
  { titulo: 'sin promesas de precio ni de aceptación', texto: 'tu expediente lo revisa un consultor antes de prometerte nada. aquí no se fija precio ni se garantiza cobertura sin verlo primero.' },
];

function AntesDeDecidir() {
  return (
    <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', margin: '0 0 1.5rem' }}>
      {ANTES_DE_DECIDIR.map((a) => (
        <div className="fam-card abierto" key={a.titulo}>
          <div className="fam-body" style={{ display: 'block' }}>
            <strong style={{ display: 'block', marginBottom: '0.35rem' }}>{a.titulo}</strong>
            <p style={{ margin: 0 }}>{a.texto}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// 02/12/2026 (Adol): "mi caso es otro" migrado de inicio (app.js) — texto
// libre + dictado nativo (Web Speech API, es-ES) cuando el navegador lo
// soporta; si no, el micro se deshabilita y se dice por qué, igual que en el
// original. En vez de abrir un modal propio (eso vivía en el lead-flow de
// inicio, ya sustituido por /es/solicitar), el texto viaja como ?mensaje= al
// formulario real de 4 pasos — ahí se precarga en el campo "mensaje" que ya
// existe (ver ContactFormClient.tsx).
function CasoOtro({ ciudad, requestUrl }: { ciudad: string; requestUrl: string }) {
  const [texto, setTexto] = useState('');
  const [escuchando, setEscuchando] = useState(false);
  const [dictadoDisponible, setDictadoDisponible] = useState(true);

  useEffect(() => {
    const Reconocedor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setDictadoDisponible(!!Reconocedor);
  }, []);

  function dictar() {
    const Reconocedor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Reconocedor) return;
    const rec = new Reconocedor();
    rec.lang = 'es-ES';
    rec.interimResults = false;
    rec.onresult = (ev: any) => {
      const dicho = ev.results[0][0].transcript;
      setTexto((prev) => (prev ? `${prev} ${dicho}` : dicho));
    };
    rec.onend = () => setEscuchando(false);
    setEscuchando(true);
    try {
      rec.start();
    } catch {
      setEscuchando(false);
    }
  }

  const qCiudad = ciudad ? `&ciudad=${encodeURIComponent(ciudad)}` : '';
  const href = `${requestUrl}?desde=ruta-otro${qCiudad}&mensaje=${encodeURIComponent(texto.trim())}`;

  return (
    <div className="fam-card abierto" style={{ marginTop: '1.5rem' }}>
      <div className="fam-body" style={{ display: 'block' }}>
        <strong style={{ display: 'block', marginBottom: '0.35rem' }}>cuéntanos tu caso</strong>
        <p style={{ margin: '0 0 0.75rem' }}>escríbelo o dilo en voz alta — lo leemos antes de llamarte, nadie decide nada sin verlo primero.</p>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="ej. vengo de México con visado de estudiante pero mi pareja se queda fuera, ¿qué hago con su seguro?"
            rows={3}
            style={{ flex: 1, padding: '0.6rem 0.75rem', border: '1px solid #ccc', borderRadius: '8px', fontFamily: 'inherit', fontSize: 'inherit', resize: 'vertical' }}
          />
          <button
            type="button"
            onClick={dictar}
            disabled={!dictadoDisponible}
            aria-label="dictar"
            title={dictadoDisponible ? 'dictar' : 'dictado no disponible en este navegador, escribe tu caso'}
            style={{ minWidth: 44, minHeight: 44, borderRadius: '50%', border: '1px solid #ccc', background: escuchando ? '#fde7e7' : '#fff', cursor: dictadoDisponible ? 'pointer' : 'not-allowed', fontSize: '1.1rem', flex: 'none' }}
          >
            🎤
          </button>
        </div>
        {texto.trim() ? (
          <Link href={href} className="btn" style={{ marginTop: '0.75rem', display: 'inline-block' }}>
            enviar y que te llamemos →
          </Link>
        ) : (
          <button type="button" className="btn" disabled style={{ marginTop: '0.75rem', opacity: 0.5, cursor: 'not-allowed' }}>
            enviar y que te llamemos →
          </button>
        )}
      </div>
    </div>
  );
}

export default function RutaExplorer({ ciudad, requestUrl, servicesUrl }: { ciudad: string; requestUrl: string; servicesUrl: string }) {
  // 02/12/2026 (Adol, fase 3): la zona ya no vive solo en /es/destinos — el
  // mapa+foto+finder de ZonaMapPicker se fusiona aquí. Arranca con la ciudad
  // que venga por ?ciudad= (si se llegó desde /es/destinos o un enlace viejo)
  // pero, a partir de ahí, elegir o cambiar de zona es local a la página, sin
  // navegar. ciudadSel sustituye a la prop `ciudad` en todo lo de abajo.
  const [ciudadSel, setCiudadSel] = useState(ciudad);
  const [perfil, setPerfil] = useState<string>('estudiante');
  const [ubi, setUbi] = useState<'fuera' | 'dentro'>('fuera');

  const eje = PERFILES.find((p) => p.v === perfil)?.eje ?? 'estudios';
  const clave = `${ubi}-${eje}`;
  const paradas = useMemo(() => RUTAS[clave] ?? [], [clave]);
  const qCiudad = ciudadSel ? `&ciudad=${encodeURIComponent(ciudadSel)}` : '';
  const qPerfil = `&perfil=${perfil}`;

  return (
    <div id="itin-root">
      {!ciudadSel ? (
        <div style={{ marginBottom: '1.5rem' }}>
          <p className="perfil-label">¿a qué zona vienes?</p>
          <ZonaMapPicker onElegir={setCiudadSel} />
        </div>
      ) : (
        <p className="zona-panel-hint" style={{ margin: '0 0 1rem' }}>
          zona: <strong>{ciudadSel}</strong>{' '}
          <button
            type="button"
            onClick={() => setCiudadSel('')}
            style={{ background: 'none', border: 'none', color: 'var(--color-blue)', textDecoration: 'underline', cursor: 'pointer', padding: 0, font: 'inherit' }}
          >
            cambiar
          </button>
        </p>
      )}
      <EntradaDual ciudad={ciudadSel} requestUrl={requestUrl} servicesUrl={servicesUrl} />
      <AntesDeDecidir />

      <p className="perfil-label" id="elegir-perfil">¿a qué vienes?</p>
      <div className="toggle-group toggle-group-perfil">
        {PERFILES.map((p) => (
          <button key={p.v} type="button" className={perfil === p.v ? 'on' : ''} onClick={() => setPerfil(p.v)}>
            <span>{p.label}</span>
          </button>
        ))}
        <button type="button" className={perfil === 'otro' ? 'on' : ''} onClick={() => setPerfil('otro')}>
          <span>mi caso es otro</span>
        </button>
      </div>

      {perfil === 'otro' ? (
        <CasoOtro ciudad={ciudadSel} requestUrl={requestUrl} />
      ) : (
        <>
          <div className="toggle-row" style={{ margin: '1.25rem 0' }}>
            <div className="toggle-group">
              <button type="button" className={ubi === 'fuera' ? 'on' : ''} onClick={() => setUbi('fuera')}>vienes desde fuera</button>
              <button type="button" className={ubi === 'dentro' ? 'on' : ''} onClick={() => setUbi('dentro')}>ya estás en España</button>
            </div>
          </div>

          {eje === 'estudios' && <CarreraFinder ciudad={ciudadSel} requestUrl={requestUrl} />}
          {eje === 'residencia' && <ZonaFinder ciudad={ciudadSel} perfil={perfil} />}
          {perfil === 'trabajador' && <SectorFinder ciudad={ciudadSel} />}
          <NacionalidadFinder />

          <div className="ruta-header">
            <div className="ruta-path">
              tu ruta{ciudadSel ? ` hacia ${ciudadSel}` : ''}: {ubi === 'fuera' ? 'fuera de España' : 'ya en España'} → {eje === 'estudios' ? 'estudios' : 'residencia'}
            </div>
          </div>

          <Carpeta clave={clave} paradasTitulos={paradas.map(([titulo]) => titulo)} />

          <div className="ruta" style={{ marginTop: '1.5rem' }}>
            {paradas.map(([titulo, texto, extra], i) => (
              <div className="parada activa" key={titulo} id={`p-${clave}-${i}`} style={{ display: 'grid' }}>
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
        </>
      )}
    </div>
  );
}

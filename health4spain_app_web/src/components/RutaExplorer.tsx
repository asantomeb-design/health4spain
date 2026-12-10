'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import ZonaMapPicker from './ZonaMapPicker';
import type { Dictionary } from '@/lib/dictionaries';
import { PAISES } from '@/lib/constants';

// Contenido real de "tu ruta, parada a parada", portado 1:1 desde el itinerario
// (public/itinerario/app.js, objeto RUTAS) — mismo texto, mismas 4 combinaciones
// ubi×eje. Aquí se muestran todas las paradas a la vez (sin el stepper con
// "anterior/siguiente" del itinerario) para que la página sea indexable y
// coherente con el resto del embudo vía ?ciudad=.
//
// 03/12/2026 (Adol): todo el copy de este componente (incluidas las tablas de
// datos verificados) vive ahora en dictionaries.ts bajo t.ruta, con las 5
// versiones (es/en/fr/de/pt) y la misma forma exacta — comprobado con un
// script que compara el número de claves de cada idioma antes de publicar.
// Nombres propios y siglas oficiales (NIE, TIE, D.O.P., nombres de
// universidades, nombres de ciudades) se dejan en español en las 4
// traducciones por decisión de Adol: son términos oficiales, traducirlos los
// haría irreconocibles o incorrectos.
type Parada = [string, string, { tag: string; titulo: string; texto: string; cta: string } | null];
type RutaDict = Dictionary['ruta'];

function tpl(str: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce((acc, [k, v]) => acc.replace(`{${k}}`, v), str);
}

// quita acentos/diacríticos antes de comparar — así "Perú", "Pérou" o "Kolumbien"
// casan con la clave sin acento del diccionario, sea cual sea el idioma en que
// el usuario escriba el país.
function sinAcentos(str: string): string {
  return str.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function SectorFinder({ ciudad, t, locale }: { ciudad: string; t: RutaDict; locale: string }) {
  const [sel, setSel] = useState<string | null>(null);
  const [otro, setOtro] = useState(false);
  const sector = t.sectores.find((s) => s.id === sel) ?? null;

  return (
    <div className="fam-card abierto" style={{ marginBottom: '1.5rem' }}>
      <div className="fam-body" style={{ display: 'block' }}>
        <div className="fam-items" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
          <strong style={{ display: 'block', marginBottom: '0.5rem' }}>{t.sectorFinder.pregunta}</strong>
          <div className="fam-items">
            {t.sectores.map((s) => (
              <button key={s.id} type="button" className="item-chip" onClick={() => { setSel(s.id); setOtro(false); }} style={{ cursor: 'pointer', fontWeight: sel === s.id ? 600 : 400 }}>
                {s.label}
              </button>
            ))}
            <button type="button" className="item-chip" onClick={() => { setOtro(true); setSel(null); }} style={{ cursor: 'pointer' }}>
              {t.sectorFinder.otroSector}
            </button>
          </div>
          {sector && (
            <p style={{ margin: '0.75rem 0 0' }}>
              {sector.ciudades.includes(ciudad) ? (
                <span>{tpl(t.sectorFinder.vasBien, { ciudad })}</span>
              ) : (
                <span>{tpl(t.sectorFinder.pesaEnVerdad, { ciudades: sector.ciudades.join(' y ') })}</span>
              )}
              {sector.ciudades.filter((c) => c !== ciudad).map((c, i) => (
                <span key={c}>
                  {i > 0 ? ' · ' : ''}
                  <Link href={`/${locale}/ruta?ciudad=${encodeURIComponent(c)}&perfil=trabajador`}>{tpl(t.sectorFinder.verRutaEn, { ciudad: c })}</Link>
                </span>
              ))}
            </p>
          )}
          {otro && (
            <p style={{ margin: '0.75rem 0 0' }}>
              {t.sectorFinder.otroSectorTexto}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function NacionalidadFinder({ t }: { t: RutaDict }) {
  const [pais, setPais] = useState('');
  const opi = t.nacionalidadesOpi as Record<string, string>;
  const normalizado = useMemo(
    () => Object.fromEntries(Object.entries(opi).map(([k, v]) => [sinAcentos(k), v])),
    [opi]
  );
  const key = sinAcentos(pais.trim());
  const dato = normalizado[key];

  return (
    <div className="fam-card abierto" style={{ marginBottom: '1.5rem' }}>
      <div className="fam-body" style={{ display: 'block' }}>
        <div className="fam-items" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
          <strong style={{ display: 'block', marginBottom: '0.5rem' }}>{t.nacionalidadFinder.pregunta}</strong>
          {/* 04/12/2026 (Adol): texto libre exacto obligaba a escribir "Colombia"
              tal cual para que casase con la clave del diccionario — un buscador
              nativo (datalist, sin librería nueva) sugiere mientras se escribe y
              reduce el "sin dato" por una errata. Mismo PAISES que ya usa el
              selector de Step3 de /es/solicitar: una sola lista, no se duplica. */}
          <input
            type="text"
            list="nacionalidad-paises"
            value={pais}
            onChange={(e) => setPais(e.target.value)}
            placeholder={t.nacionalidadFinder.placeholder}
            autoComplete="off"
            style={{ padding: '0.5rem 0.75rem', border: '1px solid #ccc', borderRadius: '8px', minWidth: '220px' }}
          />
          <datalist id="nacionalidad-paises">
            {PAISES.filter((p) => p !== 'Otro').map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
          {key && dato && (
            <p style={{ margin: '0.75rem 0 0' }}>
              {tpl(t.nacionalidadFinder.datoReal, { dato, pais: pais.trim() })}
            </p>
          )}
          {key && !dato && (
            <p style={{ margin: '0.75rem 0 0' }}>
              {tpl(t.nacionalidadFinder.sinDato, { pais: pais.trim() })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function ZonaFinder({ ciudad, perfil, t, locale }: { ciudad: string; perfil: string; t: RutaDict; locale: string }) {
  const [sel, setSel] = useState<string | null>(null);
  const zona = t.zonasJubilacion.find((z) => z.id === sel) ?? null;

  if (perfil === 'jubilado') {
    return (
      <div className="fam-card abierto" style={{ marginBottom: '1.5rem' }}>
        <div className="fam-body" style={{ display: 'block' }}>
          <div className="fam-items" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
            <strong style={{ display: 'block', marginBottom: '0.5rem' }}>{t.zonaFinder.preguntaJubilado}</strong>
            <div className="fam-items">
              {t.zonasJubilacion.map((z) => (
                <button key={z.id} type="button" className="item-chip" onClick={() => setSel(z.id)} style={{ cursor: 'pointer', fontWeight: sel === z.id ? 600 : 400 }}>
                  {z.label}
                </button>
              ))}
            </div>
            {zona && (
              <p style={{ margin: '0.75rem 0 0' }}>
                {zona.ciudades.includes(ciudad) ? (
                  <span>{tpl(t.zonaFinder.vasBien, { ciudad })}</span>
                ) : (
                  <span>{tpl(t.zonaFinder.normalmenteSeBusca, { ciudades: zona.ciudades.join(', ') })}</span>
                )}
                {zona.ciudades.filter((c) => c !== ciudad).map((c, i) => (
                  <span key={c}>
                    {i > 0 ? ' · ' : ''}
                    <Link href={`/${locale}/ruta?ciudad=${encodeURIComponent(c)}&perfil=jubilado`}>{tpl(t.zonaFinder.verRutaEn, { ciudad: c })}</Link>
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
            <strong style={{ display: 'block', marginBottom: '0.5rem' }}>{t.zonaFinder.murciaTitulo}</strong>
            <p style={{ margin: 0 }}>
              {t.zonaFinder.murciaTexto}{' '}
              <a href={`https://miratuzona.com/buscar?q=${encodeURIComponent(ciudad)}`} target="_blank" rel="noopener noreferrer">{t.zonaFinder.murciaLinkTexto}</a>
              {' '}{t.zonaFinder.murciaTextoFinal}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

function CarreraFinder({ ciudad, requestUrl, t, locale }: { ciudad: string; requestUrl: string; t: RutaDict; locale: string }) {
  const [sel, setSel] = useState<string | null>(null);
  const [otra, setOtra] = useState(false);
  const carrera = t.carreras.find((c) => c.id === sel) ?? null;

  function elegir(id: string) {
    setOtra(false);
    setSel(id);
  }

  return (
    <>
      <div className="fam-card abierto" style={{ marginBottom: '1.5rem' }}>
        <div className="fam-body" style={{ display: 'block' }}>
          <div className="fam-items" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
            <strong style={{ display: 'block', marginBottom: '0.5rem' }}>{t.carreraFinder.pregunta}</strong>
            <div className="fam-items">
              {t.carreras.map((c) => (
                <button key={c.id} type="button" className="item-chip" onClick={() => elegir(c.id)} style={{ cursor: 'pointer', fontWeight: sel === c.id ? 600 : 400 }}>
                  {c.label}
                </button>
              ))}
              <button type="button" className="item-chip" onClick={() => { setOtra(true); setSel(null); }} style={{ cursor: 'pointer' }}>
                {t.carreraFinder.otraOpcion}
              </button>
            </div>

            {carrera && (
              <p style={{ margin: '0.75rem 0 0' }}>
                {carrera.ciudades.length === 1
                  ? tpl(t.carreraFinder.unaCiudad, { ciudad: carrera.ciudades[0] })
                  : tpl(t.carreraFinder.variasCiudades, { ciudades: carrera.ciudades.join(' y ') })}{' '}
                {carrera.ciudades.includes(ciudad) ? (
                  <span>{tpl(t.carreraFinder.vasBien, { ciudad })}</span>
                ) : (
                  carrera.ciudades.map((c, i) => (
                    <span key={c}>
                      {i > 0 ? ' · ' : ''}
                      <Link href={`/${locale}/ruta?ciudad=${encodeURIComponent(c)}&perfil=estudiante`}>{tpl(t.zonaFinder.verRutaEn, { ciudad: c })}</Link>
                    </span>
                  ))
                )}
              </p>
            )}

            {otra && (
              <p style={{ margin: '0.75rem 0 0' }}>
                {t.carreraFinder.otraTexto}{' '}
                {/* 03/12/2026 (Adol): esta ciudad ya se conoce aquí (prop `ciudad`,
                    la misma que usan las líneas de arriba) — si no viaja en el
                    enlace, /es/solicitar la vuelve a preguntar desde cero. Mismo
                    patrón qCiudad que EntradaDual/CasoOtro (regla 4 del Taller:
                    "lo que se puede calcular no se pide"). */}
                <Link href={`${requestUrl}?desde=ruta${ciudad ? `&ciudad=${encodeURIComponent(ciudad)}` : ''}&motivo=carrera`}>{t.carreraFinder.hablarAsesor}</Link>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 04/12/2026 (Adol): reubicado desde /es/servicios — ese catálogo es solo
          el kit de servicios, no el sitio para la guía de homologación. Este es
          el momento real "vengo a estudiar" (eje === 'estudios'), así que vive
          aquí, justo debajo del buscador de carrera. Mismo contenido textual que
          ya tenía health4spain.com (sin inventar nada nuevo); solo ES por ahora
          — el resto de /ruta ya está traducido a 5 idiomas pero este bloque no,
          así que se oculta en los otros 4 en vez de enseñar español suelto. */}
      {locale === 'es' && (
        <div className="carrera-homolog">
          <h3 style={{ marginBottom: '0.6rem' }}>cómo se homologa un título extranjero en España</h3>
          <ol className="carrera-steps">
            <li><strong>legaliza o apostilla</strong> tu título en tu país de origen (Convenio de La Haya si lo firmó).</li>
            <li><strong>traducción jurada</strong> al español por traductor/a jurado reconocido por Asuntos Exteriores.</li>
            <li><strong>solicitud y tasa 790</strong> en la sede electrónica del Ministerio de Educación, Formación Profesional y Deportes.</li>
            <li><strong>certificado de plan de estudios</strong> sellado por tu universidad de origen, con horas y contenidos por asignatura.</li>
            <li><strong>resolución</strong>: homologación directa, equivalencia a nivel académico, o pruebas de aptitud, según el título y la rama.</li>
          </ol>
          <p className="carrera-nota">si tu título es de medicina y quieres ejercer en España, la vía es homologación + examen MIR, no la homologación general.</p>
          <div className="hero-ctas" style={{ marginTop: '1.25rem' }}>
            <a href="https://universidades.sede.gob.es/procedimientos/index/categoria/1355" target="_blank" rel="noopener noreferrer" className="btn-outline">ir a la sede electrónica del ministerio</a>
            <Link href={`${requestUrl}?desde=ruta${ciudad ? `&ciudad=${encodeURIComponent(ciudad)}` : ''}&motivo=homologacion`} className="btn">
              que alguien me ayude con el trámite →
            </Link>
          </div>
        </div>
      )}
    </>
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

function Carpeta({ clave, paradasTitulos, t }: { clave: string; paradasTitulos: string[]; t: RutaDict }) {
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
          <div className="carpeta-tt">{data.nombre ? tpl(t.carpeta.tituloCon, { nombre: data.nombre }) : t.carpeta.tituloSin}</div>
          <input
            type="text"
            className="carpeta-nombre-input"
            value={data.nombre}
            onChange={(e) => guardar({ ...data, nombre: e.target.value })}
            placeholder={t.carpeta.placeholderNombre}
            maxLength={40}
          />
          <div className="carpeta-sub">{t.carpeta.aviso}</div>
        </div>
        <button type="button" className="carpeta-clear" onClick={vaciar}>{t.carpeta.vaciar}</button>
      </div>

      <div className="carpeta-progress"><div className="carpeta-progress-fill" style={{ width: `${pct}%` }} /></div>
      <div className="carpeta-count">{tpl(t.carpeta.contador, { hechos: String(hechos), total: String(paradasTitulos.length) })}</div>

      <div className="carpeta-list">
        {paradasTitulos.map((titulo, i) => (
          <div className={`carpeta-item${marcadosClave[i] ? ' marcado' : ''}`} key={titulo}>
            <input type="checkbox" id={`carpeta-cb-${clave}-${i}`} checked={!!marcadosClave[i]} onChange={() => toggleParada(i)} />
            <label htmlFor={`carpeta-cb-${clave}-${i}`}>{titulo}</label>
            <a className="carpeta-ver" href={`#p-${clave}-${i}`}>{t.carpeta.ver}</a>
          </div>
        ))}
      </div>

      <div className="carpeta-citas">
        <div className="carpeta-citas-tt">{t.carpeta.misCitas}</div>
        <div className="carpeta-citas-list">
          {data.citas.length === 0 && <p className="carpeta-citas-vacio">{t.carpeta.sinCitas}</p>}
          {data.citas.map((c, i) => (
            <div className="carpeta-cita" key={`${c.fecha}-${c.texto}-${i}`}>
              <span className="fecha">{c.fecha || t.carpeta.sinFecha}</span>
              <span className="texto">{c.texto}</span>
              <button type="button" className="quitar" aria-label={t.carpeta.quitar} onClick={() => quitarCita(i)}>×</button>
            </div>
          ))}
        </div>
        <div className="carpeta-citas-add">
          <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          <input type="text" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={t.carpeta.placeholderCita} maxLength={60} />
          <button type="button" onClick={anadirCita}>{t.carpeta.anadir}</button>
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
function EntradaDual({ ciudad, requestUrl, servicesUrl, t }: { ciudad: string; requestUrl: string; servicesUrl: string; t: RutaDict }) {
  const [ciudadRapida, setCiudadRapida] = useState(ciudad || '');
  const [perfilRapido, setPerfilRapido] = useState<string | null>(null);
  const [necesidad, setNecesidad] = useState<'seguro' | 'servicio' | null>(null);

  const ejeRapido = t.perfiles.find((p) => p.v === perfilRapido)?.eje ?? null;
  const qCiudad = ciudadRapida ? `&ciudad=${encodeURIComponent(ciudadRapida)}` : '';
  const qPerfil = perfilRapido ? `&perfil=${perfilRapido}` : '';

  return (
    <div className="fam-card abierto" style={{ marginBottom: '1.5rem' }}>
      <div className="fam-body" style={{ display: 'block' }}>
        <div style={{ display: 'grid', gap: '1.25rem', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
          <div>
            <strong style={{ display: 'block', marginBottom: '0.35rem' }}>{t.entradaDualNoClaro}</strong>
            <p style={{ margin: '0 0 0.75rem' }}>{t.entradaDualNoClaroDesc}</p>
            <a href="#elegir-perfil" className="btn-outline">{t.entradaDualEmpezar}</a>
          </div>
          <div>
            <strong style={{ display: 'block', marginBottom: '0.35rem' }}>{t.entradaDualYaSabes}</strong>
            <div className="fam-items" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.6rem' }}>
              <div className="fam-items">
                {t.perfiles.map((p) => (
                  <button key={p.v} type="button" className="item-chip" onClick={() => setPerfilRapido(p.v)} style={{ cursor: 'pointer', fontWeight: perfilRapido === p.v ? 600 : 400 }}>
                    {p.label}
                  </button>
                ))}
              </div>
              {ciudad ? (
                // 03/12/2026 (Adol): si la ciudad ya viene de Destinos/el mapa
                // de arriba, no se vuelve a pedir en texto libre — eso es
                // justo lo que "lo que se puede calcular no se pide" prohíbe
                // (regla 4 del Taller). Se muestra ya confirmada.
                <p style={{ margin: 0, fontSize: 'var(--fs-sm)', color: 'var(--color-blue)', fontWeight: 600 }}>
                  {t.zonaLabel} {ciudad}
                </p>
              ) : (
                <input
                  type="text"
                  value={ciudadRapida}
                  onChange={(e) => setCiudadRapida(e.target.value)}
                  placeholder={t.entradaDualCiudadPlaceholder}
                  style={{ padding: '0.5rem 0.75rem', border: '1px solid #ccc', borderRadius: '8px', width: '100%', maxWidth: '280px' }}
                />
              )}
              {ejeRapido && (
                <div className="fam-items">
                  <button type="button" className="item-chip" onClick={() => setNecesidad('seguro')} style={{ cursor: 'pointer', fontWeight: necesidad === 'seguro' ? 600 : 400 }}>
                    {ejeRapido === 'estudios' ? t.entradaDualSeguroEstudios : t.entradaDualSeguroResidencia}
                  </button>
                  <button type="button" className="item-chip" onClick={() => setNecesidad('servicio')} style={{ cursor: 'pointer', fontWeight: necesidad === 'servicio' ? 600 : 400 }}>
                    {t.entradaDualOtroTramite}
                  </button>
                </div>
              )}
              {necesidad === 'seguro' && (
                <Link href={`${requestUrl}?servicio=seguros&desde=ruta-directo${qCiudad}${qPerfil}`} className="btn">
                  {t.entradaDualHablarAsesor}
                </Link>
              )}
              {necesidad === 'servicio' && (
                <Link href={`${servicesUrl}?desde=ruta-directo${qCiudad}${qPerfil}`} className="btn-outline">
                  {t.entradaDualVerConectamos}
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
function AntesDeDecidir({ t }: { t: RutaDict }) {
  return (
    <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', margin: '0 0 1.5rem' }}>
      {t.antesDeDecidir.map((a) => (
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
// libre + dictado nativo (Web Speech API) cuando el navegador lo soporta; si
// no, el micro se deshabilita y se dice por qué, igual que en el original. El
// idioma del dictado (t.speechLang) sigue al idioma de la página, no siempre
// es-ES. En vez de abrir un modal propio (eso vivía en el lead-flow de inicio,
// ya sustituido por /es/solicitar), el texto viaja como ?mensaje= al formulario
// real de 4 pasos — ahí se precarga en el campo "mensaje" que ya existe (ver
// ContactFormClient.tsx).
function CasoOtro({ ciudad, requestUrl, t }: { ciudad: string; requestUrl: string; t: RutaDict }) {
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
    rec.lang = t.speechLang;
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
        <strong style={{ display: 'block', marginBottom: '0.35rem' }}>{t.casoOtro.titulo}</strong>
        <p style={{ margin: '0 0 0.75rem' }}>{t.casoOtro.desc}</p>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={t.casoOtro.placeholder}
            rows={3}
            style={{ flex: 1, padding: '0.6rem 0.75rem', border: '1px solid #ccc', borderRadius: '8px', fontFamily: 'inherit', fontSize: 'inherit', resize: 'vertical' }}
          />
          <button
            type="button"
            onClick={dictar}
            disabled={!dictadoDisponible}
            aria-label={t.casoOtro.dictarLabel}
            title={dictadoDisponible ? t.casoOtro.dictarLabel : t.casoOtro.dictarNoDisponible}
            style={{ minWidth: 44, minHeight: 44, borderRadius: '50%', border: '1px solid #ccc', background: escuchando ? '#fde7e7' : '#fff', cursor: dictadoDisponible ? 'pointer' : 'not-allowed', fontSize: '1.1rem', flex: 'none' }}
          >
            🎤
          </button>
        </div>
        {texto.trim() ? (
          <Link href={href} className="btn" style={{ marginTop: '0.75rem', display: 'inline-block' }}>
            {t.casoOtro.enviar}
          </Link>
        ) : (
          <button type="button" className="btn" disabled style={{ marginTop: '0.75rem', opacity: 0.5, cursor: 'not-allowed' }}>
            {t.casoOtro.enviar}
          </button>
        )}
      </div>
    </div>
  );
}

export default function RutaExplorer({ ciudad, requestUrl, servicesUrl, t, locale }: { ciudad: string; requestUrl: string; servicesUrl: string; t: RutaDict; locale: string }) {
  // 02/12/2026 (Adol, fase 3): la zona ya no vive solo en /es/destinos — el
  // mapa+foto+finder de ZonaMapPicker se fusiona aquí. Arranca con la ciudad
  // que venga por ?ciudad= (si se llegó desde /es/destinos o un enlace viejo)
  // pero, a partir de ahí, elegir o cambiar de zona es local a la página, sin
  // navegar. ciudadSel sustituye a la prop `ciudad` en todo lo de abajo.
  const [ciudadSel, setCiudadSel] = useState(ciudad);
  const [perfil, setPerfil] = useState<string>('estudiante');
  const [ubi, setUbi] = useState<'fuera' | 'dentro'>('fuera');
  // 10/12/2026 (Taller): ?perfil=… preselecciona el perfil (enlace «ver mi ruta»
  // desde /<idioma>/guia/<perfil>). Se lee en el cliente para no tocar las 5 páginas.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('perfil');
    if (p && (p === 'otro' || t.perfiles.some((x) => x.v === p))) setPerfil(p);
  }, [t]);

  const eje = t.perfiles.find((p) => p.v === perfil)?.eje ?? 'estudios';
  const clave = `${ubi}-${eje}`;
  // TS infiere los literales de t.rutas como arrays sueltos, no como tuplas Parada exactas
  // (no llevan `as const`): el cast directo falla, por eso se pasa antes por `unknown`.
  const paradas = useMemo(() => (t.rutas as unknown as Record<string, Parada[]>)[clave] ?? [], [clave, t]);
  const qCiudad = ciudadSel ? `&ciudad=${encodeURIComponent(ciudadSel)}` : '';
  const qPerfil = `&perfil=${perfil}`;

  return (
    <div id="itin-root">
      {!ciudadSel ? (
        <div style={{ marginBottom: '1.5rem' }}>
          <p className="perfil-label">{t.zonaQuestion}</p>
          <ZonaMapPicker onElegir={setCiudadSel} />
        </div>
      ) : (
        <p className="zona-panel-hint" style={{ margin: '0 0 1rem' }}>
          {t.zonaLabel} <strong>{ciudadSel}</strong>{' '}
          <button
            type="button"
            onClick={() => setCiudadSel('')}
            style={{ background: 'none', border: 'none', color: 'var(--color-blue)', textDecoration: 'underline', cursor: 'pointer', padding: 0, font: 'inherit' }}
          >
            {t.zonaCambiar}
          </button>
          {' · '}
          <a
            href={`https://miratuzona.com/buscar?q=${encodeURIComponent(ciudadSel)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--color-blue)', textDecoration: 'underline' }}
          >
            {t.zonaMiratuzona} ↗
          </a>
        </p>
      )}
      <EntradaDual ciudad={ciudadSel} requestUrl={requestUrl} servicesUrl={servicesUrl} t={t} />
      <AntesDeDecidir t={t} />

      <p className="perfil-label" id="elegir-perfil">{t.elegirPerfilLabel}</p>
      <div className="toggle-group toggle-group-perfil">
        {t.perfiles.map((p) => (
          <button key={p.v} type="button" className={perfil === p.v ? 'on' : ''} onClick={() => setPerfil(p.v)}>
            <span>{p.label}</span>
          </button>
        ))}
        <button type="button" className={perfil === 'otro' ? 'on' : ''} onClick={() => setPerfil('otro')}>
          <span>{t.miCasoOtro}</span>
        </button>
      </div>

      {perfil === 'otro' ? (
        <CasoOtro ciudad={ciudadSel} requestUrl={requestUrl} t={t} />
      ) : (
        <>
          <div className="toggle-row" style={{ margin: '1.25rem 0' }}>
            <div className="toggle-group">
              <button type="button" className={ubi === 'fuera' ? 'on' : ''} onClick={() => setUbi('fuera')}>{t.vienesDesdeFuera}</button>
              <button type="button" className={ubi === 'dentro' ? 'on' : ''} onClick={() => setUbi('dentro')}>{t.yaEstasEnEspana}</button>
            </div>
          </div>

          {eje === 'estudios' && <CarreraFinder ciudad={ciudadSel} requestUrl={requestUrl} t={t} locale={locale} />}
          {eje === 'residencia' && <ZonaFinder ciudad={ciudadSel} perfil={perfil} t={t} locale={locale} />}
          {perfil === 'trabajador' && <SectorFinder ciudad={ciudadSel} t={t} locale={locale} />}
          <NacionalidadFinder t={t} />

          <div className="ruta-header">
            <div className="ruta-path">
              {t.rutaPathPrefix}{ciudadSel ? tpl(t.rutaPathHaciaCiudad, { ciudad: ciudadSel }) : ''}: {ubi === 'fuera' ? t.rutaPathFuera : t.rutaPathDentro} → {eje === 'estudios' ? t.rutaPathEstudios : t.rutaPathResidencia}
            </div>
          </div>

          <Carpeta clave={clave} paradasTitulos={paradas.map(([titulo]) => titulo)} t={t} />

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
                          {extra.cta === t.kitTitulo ? (
                            <Link href={`${servicesUrl}?desde=ruta${qCiudad}${qPerfil}`} className="btn">{extra.cta} →</Link>
                          ) : extra.cta === t.blogTitulo ? (
                            <Link href={`/${locale}/blog`} className="btn-outline">{extra.cta} →</Link>
                          ) : (
                            // único cta restante en las paradas es "hablar con un asesor" (ver tu
                            // seguro): siempre de seguros, nunca pasa por "¿qué servicio necesitas?"
                            <Link href={`${requestUrl}?servicio=seguros&desde=ruta${qCiudad}${qPerfil}`} className="btn">{extra.cta} →</Link>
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

import Link from 'next/link';
import { Metadata } from 'next';
import { getServicios } from '@/lib/services';
import { getCiudades } from '@/lib/ciudades';
import Breadcrumbs from '@/components/Breadcrumbs';
import SegurosCTA from '@/components/SegurosCTA';
import { getDictionary } from '@/lib/dictionaries';
import { ROUTES, type Locale } from '@/lib/routes';
import { buildAlternates } from '@/lib/seo';

const LOCALE: Locale = 'es';
const t = getDictionary(LOCALE);
const r = ROUTES[LOCALE];

export const metadata: Metadata = {
  title: t.servicesPage.metaTitle,
  description: t.servicesPage.metaDesc,
  alternates: buildAlternates(LOCALE, '/servicios'),
};

// 02/12/2026 (Adol): Abogados vuelve, agrupado con el resto de servicios por
// familias — el mismo kit de supervivencia del itinerario ("tu kit"), no una
// lista plana. Se muestra el catálogo completo que ya sirve getServicios().
// 03/12/2026 (Taller): faltaban 18 de las 22 categorías del kit — la tabla
// servicios_catalogo solo tenía las 4 originales. Sembradas ahora en Supabase
// (ES/EN/FR/DE/PT) con las mismas claves que colaboradores.html (coasemed-web)
// y el artefacto h4s-itinerario-maqueta; aquí se añaden sus chips y cobertura.
const BENEFICIOS_POR_SERVICIO: Record<string, string[]> = {
  seguros: [
    'Pólizas obligatorias para visados',
    'Cobertura completa sin copagos',
    'Atención en tu idioma',
    'Aprobación en 24-48 horas',
  ],
  abogados: [
    'Familia: divorcio, custodia, herencias',
    'Civil: contratos, reclamaciones',
    'Laboral: despido, conflictos',
    'Extranjería: visados, NIE, nacionalidad',
  ],
  gestorias: [
    'Empadronamiento',
    'Trámites administrativos',
    'Gestión de documentación',
    'Experiencia con extranjeros',
  ],
  cuenta_bancaria: [
    'Apertura para no residentes y residentes',
    'Banca online en tu idioma',
    'Tarjeta y transferencias internacionales',
    'Sin domicilio fijo previo en España',
  ],
  inmobiliarias: [
    'Agentes especializados en extranjeros',
    'Alquiler y compra',
    'Apoyo en trámites legales',
    'Conocimiento del mercado local',
  ],
  telefonia_sim: [
    'Línea española operativa en 24-48h',
    'Planes sin permanencia',
    'Portabilidad desde tu país',
    'Datos para usar desde el aeropuerto',
  ],
  alquiler_coches: [
    'Recogida en aeropuerto o ciudad',
    'Alquiler por días, semanas o meses',
    'Carnet de conducir extranjero aceptado',
    'Seguro a todo riesgo incluido',
  ],
  traslados_aeropuerto: [
    'Conductor esperando con tu nombre',
    'Precio cerrado, sin taxímetro',
    'Furgoneta para equipaje grande',
    'Mismo día de reserva si hace falta',
  ],
  guarda_llaves: [
    'Persona de confianza con copia de llave',
    'Apertura si te quedas fuera',
    'Revisión puntual en tu ausencia',
    'Entrega a visitas o técnicos autorizados',
  ],
  mantenimiento_hogar: [
    'Fontanería, electricidad y manitas',
    'Presupuesto antes de intervenir',
    'Urgencias con respuesta rápida',
    'Mismo colaborador para el seguimiento',
  ],
  guardacoches: [
    'Plaza fija cerca de tu vivienda',
    'Contratos cortos y largos',
    'Garaje cerrado o plaza exterior',
    'Sin fianza desproporcionada',
  ],
  clinica_dental: [
    'Primera revisión sin compromiso',
    'Atención en tu idioma',
    'Urgencias dentales',
    'Ortodoncia y estética dental',
  ],
  fisioterapia: [
    'Primera visita o seguimiento',
    'Recuperación tras lesión',
    'Sesiones a domicilio o en consulta',
    'Atención en tu idioma',
  ],
  optica: [
    'Revisión visual completa',
    'Gafas y lentillas graduadas',
    'Receta en regla para extranjeros',
    'Atención en tu idioma',
  ],
  peluqueria_estetica: [
    'Profesionales que atienden extranjeros',
    'Cita el mismo día o próxima semana',
    'Peluquería, estética y manicura',
    'Precios claros antes de reservar',
  ],
  veterinario: [
    'Consulta y vacunación',
    'Urgencias veterinarias',
    'Chip y documentación para extranjeros',
    'Atención en tu idioma',
  ],
  gimnasios: [
    'Altas sin permanencia larga',
    'Entrenador personal si lo necesitas',
    'Clases dirigidas en varios idiomas',
    'Instalaciones cerca de tu zona',
  ],
  clubs_deportivos: [
    'Tenis, pádel y otras disciplinas',
    'Clases para adultos y niños',
    'Alta como socio o por bonos',
    'Comunidad de expatriados activa',
  ],
  campos_golf: [
    'Green fees y abonos de temporada',
    'Clases con profesional',
    'Alquiler de material',
    'Campos cerca de tu residencia',
  ],
  senderismo: [
    'Rutas guiadas por la zona',
    'Grupos para todos los niveles',
    'Guía en tu idioma',
    'Rutas de un día o en grupo',
  ],
  yoga: [
    'Clases para todos los niveles',
    'Grupos reducidos o individuales',
    'Profesores en tu idioma',
    'Centros cerca de tu zona',
  ],
  alpinismo: [
    'Guías certificados',
    'Salidas para principiantes y avanzados',
    'Material incluido o de alquiler',
    'Rutas según temporada',
  ],
};

// 02/12/2026 (Adol): no todos los servicios se resuelven igual en cualquier
// ciudad. Transversal = se vende y se gestiona a distancia (un agente en
// Murcia le vende a uno en Almería); local = necesita a alguien físicamente
// en esa ciudad (enseñar un piso, por ejemplo). Solo lo local lleva el aviso
// de "lo buscamos, si no hay te lo decimos" — lo transversal se muestra igual
// en cualquier ciudad, sin matiz ni promesa de más.
// 03/12/2026 (Taller): de las 18 nuevas, solo cuenta_bancaria y telefonia_sim
// se gestionan igual de lejos que seguros/abogados/gestorías (banca online,
// SIM por portabilidad). El resto necesita a alguien o un sitio físico en la
// ciudad del cliente — mismo criterio que inmobiliarias.
const COBERTURA_POR_SERVICIO: Record<string, 'transversal' | 'local'> = {
  seguros: 'transversal',
  abogados: 'transversal',
  gestorias: 'transversal',
  cuenta_bancaria: 'transversal',
  telefonia_sim: 'transversal',
  inmobiliarias: 'local',
  alquiler_coches: 'local',
  traslados_aeropuerto: 'local',
  guarda_llaves: 'local',
  mantenimiento_hogar: 'local',
  guardacoches: 'local',
  clinica_dental: 'local',
  fisioterapia: 'local',
  optica: 'local',
  peluqueria_estetica: 'local',
  veterinario: 'local',
  gimnasios: 'local',
  clubs_deportivos: 'local',
  campos_golf: 'local',
  senderismo: 'local',
  yoga: 'local',
  alpinismo: 'local',
};

// 03/12/2026 (Taller): orden de lectura por familia, igual que colaboradores.html
// — antes de venir (seguros, abogados, gestorías, cuenta) · a tu llegada
// (vivienda, teléfono, coche, traslado) · tu casa en España (llaves,
// mantenimiento, garaje) · bienestar · ocio. Lo no listado cae al final por
// orden alfabético (fallback de getServicios), así que esto cubre las 22.
const SERVICIOS_ORDER_UI = [
  'seguros', 'abogados', 'gestorias', 'cuenta_bancaria',
  'inmobiliarias', 'telefonia_sim', 'alquiler_coches', 'traslados_aeropuerto',
  'guarda_llaves', 'mantenimiento_hogar', 'guardacoches',
  'clinica_dental', 'fisioterapia', 'optica', 'peluqueria_estetica', 'veterinario',
  'gimnasios', 'clubs_deportivos', 'campos_golf', 'senderismo', 'yoga', 'alpinismo',
];

export default async function ServiciosPage({ searchParams }: { searchParams: { ciudad?: string } }) {
  const servicios = [...await getServicios(LOCALE)].sort((a, b) => {
    const ia = SERVICIOS_ORDER_UI.indexOf(a.slug);
    const ib = SERVICIOS_ORDER_UI.indexOf(b.slug);
    if (ia === -1 && ib === -1) return 0;
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
  const ciudades = await getCiudades();
  const ciudad = searchParams?.ciudad || '';
  const qCiudad = ciudad ? `?ciudad=${encodeURIComponent(ciudad)}` : '';

  return (
    <div id="itin-root">
      <link rel="stylesheet" href="/itinerario/styles.css" />

      {/* Hero — mismo patrón que /es (hero + stat-strip + trust-strip) */}
      <section className="hero">
        <div className="container">
          <div className="hero-copy">
            <span className="eyebrow">servicios{ciudad ? ` · ${ciudad}` : ''}</span>
            <h1>{t.servicesPage.title}</h1>
            <p className="lead">
              {ciudad ? `el kit de servicios de siempre, para quien llega a ${ciudad}.` : t.home.servicesSubtitle}
            </p>
            <div className="hero-ctas">
              <Link href={`/${LOCALE}/${r.request}${qCiudad}`} className="btn">{t.home.requestInfo}</Link>
            </div>
            <div className="stat-strip">
              <div className="stat">
                <div className="num">{servicios.length}</div>
                <div className="lbl">{t.destinations.servicesCount}</div>
              </div>
              <div className="stat">
                <div className="num">150+</div>
                <div className="lbl">{t.destinations.professionals}</div>
              </div>
              <div className="stat">
                <div className="num">{ciudades.length}</div>
                <div className="lbl">{t.destinations.cityCount}</div>
              </div>
            </div>
            <div className="trust-strip">
              <span className="trust-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m9 12 2 2 4-4" /></svg>
                <span>{t.servicesPage.response24h}</span>
              </span>
              <span className="trust-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
                <span>{t.servicesPage.noCommitment}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Lista de servicios — Seguros siempre primero (transversal, obligatorio,
          negocio real) con su propio CTA de 3 caminos. Abogados/Gestorías son
          transversales también: se muestran con la misma confianza en cualquier
          ciudad. Inmobiliarias es la única que depende de colaborador local. */}
      <section className="section-alt">
        <div className="container">
          <Breadcrumbs items={[
            { label: t.common.breadcrumbHome, href: `/${LOCALE}` },
            { label: t.servicesPage.title }
          ]} />
          <div className="fam-grid" style={{ marginTop: '1.5rem' }}>
            {servicios.map((servicio, index) => {
              const beneficios = BENEFICIOS_POR_SERVICIO[servicio.slug] || [];
              const cobertura = COBERTURA_POR_SERVICIO[servicio.slug] || 'transversal';
              const esSeguros = servicio.slug === 'seguros';
              const esLocal = cobertura === 'local';
              const numero = String(index + 1).padStart(2, '0');
              const requestHref = `/${LOCALE}/${r.request}?servicio=${servicio.slug}${ciudad ? `&ciudad=${encodeURIComponent(ciudad)}` : ''}`;

              return (
                <div className="fam-card abierto" key={servicio.slug} id={index === 1 ? 'resto-del-kit' : undefined}>
                  {esSeguros ? (
                    <div className="fam-head" style={{ cursor: 'default' }}>
                      <span className="fam-ico" aria-hidden="true">
                        <img src={`/images/servicios/${servicio.slug}.png`} alt="" />
                      </span>
                      <span className="fam-num">{numero}</span>
                      <span>
                        <span className="fam-tt">{servicio.nombre_plural || servicio.nombre}</span>
                        <span className="fam-sub">{servicio.descripcion_corta}</span>
                      </span>
                    </div>
                  ) : (
                    <Link href={requestHref} className="fam-head" style={{ textDecoration: 'none' }}>
                      <span className="fam-ico" aria-hidden="true">
                        <img src={`/images/servicios/${servicio.slug}.png`} alt="" />
                      </span>
                      <span className="fam-num">{numero}</span>
                      <span>
                        <span className="fam-tt">{servicio.nombre_plural || servicio.nombre}</span>
                        <span className="fam-sub">{servicio.descripcion_corta}</span>
                      </span>
                    </Link>
                  )}
                  <div className="fam-body" style={{ display: 'block' }}>
                    {esLocal ? (
                      <p className="fam-sub" style={{ marginTop: '0.5rem' }}>
                        {ciudad
                          ? `en ${ciudad} lo resolvemos con nuestra red de colaboradores — si no tenemos uno cerca, te lo decimos, sin vueltas.`
                          : 'lo resolvemos con nuestra red de colaboradores en tu zona — si no tenemos uno cerca, te lo decimos, sin vueltas.'}
                      </p>
                    ) : beneficios.length > 0 ? (
                      <div className="fam-items">
                        {beneficios.map((beneficio, idx) => (
                          <span className="item-chip" key={idx} style={{ cursor: 'default' }}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>
                            {beneficio}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    {esSeguros && <SegurosCTA requestUrl={requestHref} ciudad={ciudad} />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Homologación de título — 02/12/2026 (fase 5 roadmap): migrado del
          home antiguo (ItinerarioClient, #carrera), que ya no se renderiza.
          Va aquí porque es un trámite real de extranjería, en la misma
          familia que abogados/gestorías — y cierra con el mismo CTA de
          hablar con un asesor, no solo con el enlace al ministerio. */}
      <section className="section-alt">
        <div className="container">
          <div className="carrera-homolog">
            <span className="eyebrow">si vienes a estudiar o a trabajar</span>
            <h2 style={{ marginBottom: '0.6rem' }}>cómo se homologa un título extranjero en españa</h2>
            <ol className="carrera-steps">
              <li><strong>legaliza o apostilla</strong> tu título en tu país de origen (Convenio de La Haya si tu país lo firmó).</li>
              <li><strong>traducción jurada</strong> al español por traductor/a jurado reconocido por el Ministerio de Asuntos Exteriores.</li>
              <li><strong>solicitud y tasa 790</strong> en la sede electrónica del Ministerio de Educación, Formación Profesional y Deportes.</li>
              <li><strong>certificado de plan de estudios</strong> sellado por tu universidad de origen, con horas y contenidos por asignatura.</li>
              <li><strong>resolución</strong>: homologación directa, equivalencia a nivel académico, o pruebas de aptitud, según el título y la rama.</li>
            </ol>
            <p className="carrera-nota">si tu título es de medicina y quieres ejercer en España, la vía es homologación + examen MIR, no la homologación general.</p>
            <div className="hero-ctas" style={{ marginTop: '1.25rem' }}>
              <a href="https://universidades.sede.gob.es/procedimientos/index/categoria/1355" target="_blank" rel="noopener noreferrer" className="btn-outline">ir a la sede electrónica del ministerio</a>
              <Link href={`/${LOCALE}/${r.request}?servicio=abogados${ciudad ? `&ciudad=${encodeURIComponent(ciudad)}` : ''}`} className="btn">
                que alguien me ayude con el trámite →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA final — mismo bloque azul de cierre que /es */}
      <section className="section-blue text-center">
        <div className="container" style={{ maxWidth: '34rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>{t.servicesPage.dontKnow}</h2>
          <p className="lead" style={{ color: 'rgba(255,255,255,0.8)', margin: '0 auto 1.5rem' }}>
            {t.servicesPage.dontKnowDesc}
          </p>
          <Link href={`/${LOCALE}/${r.request}${qCiudad}`} className="btn-outline-white">{t.home.requestInfoNow}</Link>
        </div>
      </section>
    </div>
  );
}

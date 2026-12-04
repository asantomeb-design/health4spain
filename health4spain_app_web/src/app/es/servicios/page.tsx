import Link from 'next/link';
import { Metadata } from 'next';
import { getServicios } from '@/lib/services';
import { getCiudades } from '@/lib/ciudades';
import Breadcrumbs from '@/components/Breadcrumbs';
import SegurosCTA from '@/components/SegurosCTA';
import { getDictionary } from '@/lib/dictionaries';
import { ROUTES, type Locale } from '@/lib/routes';
import { buildAlternates } from '@/lib/seo';
import { getBeneficios, ordenarPorFamilia, SEGUROS_KUBEO } from '@/lib/servicios-kit-ui';
import ArmaTuKit from '@/components/ArmaTuKit';

const LOCALE: Locale = 'es';
const t = getDictionary(LOCALE);
const r = ROUTES[LOCALE];

export const metadata: Metadata = {
  title: t.servicesPage.metaTitle,
  description: t.servicesPage.metaDesc,
  alternates: buildAlternates(LOCALE, '/servicios'),
};

// 03/12/2026 (Taller): beneficios, cobertura y orden del kit viven en
// src/lib/servicios-kit-ui.ts — una sola verdad por dato, compartida con
// en/fr/de/pt (ver su comentario del 03/12 ahí).

export default async function ServiciosPage({ searchParams }: { searchParams: { ciudad?: string } }) {
  const servicios = ordenarPorFamilia(await getServicios(LOCALE));
  const ciudades = await getCiudades();
  const ciudad = searchParams?.ciudad || '';
  const qCiudad = ciudad ? `?ciudad=${encodeURIComponent(ciudad)}` : '';
  // 04/12/2026 (Taller, Fase 3): el seguro de salud y el de KUBEO³ siguen
  // siendo DOS tarjetas "seguro-destacado" aparte del kit (como en la
  // maqueta validada) — cada seguro KUBEO³ concreto (hogar/vida/decesos/
  // mascota/accidentes/dental) vive DENTRO de su familia en ArmaTuKit, con
  // su propia coletilla "puede estar incluido en tu seguro de X", y esta
  // tarjeta combinada es el único CTA directo a KUBEO³. Ninguna de las dos
  // nombra compañía aseguradora ni mediador concreto (regla del Taller: ni
  // mediadores, ni marcas de seguros, ni publicidad de nadie — solo
  // nuestras propias marcas, H4S y KUBEO³).
  const servicioSalud = servicios.find((s) => s.slug === 'seguros');
  const serviciosKubeo = servicios.filter((s) => (SEGUROS_KUBEO as readonly string[]).includes(s.slug));
  const nombresKubeo = serviciosKubeo.map((s) => (s.nombre_plural || s.nombre).toLowerCase().replace(/^seguros? de /, ''));
  const requestHrefSalud = `/${LOCALE}/${r.request}?servicio=seguros${ciudad ? `&ciudad=${encodeURIComponent(ciudad)}` : ''}`;
  const requestHrefKubeo = `/${LOCALE}/${r.request}?servicio=${serviciosKubeo.map((s) => s.slug).join(',')}${ciudad ? `&ciudad=${encodeURIComponent(ciudad)}` : ''}`;

  return (
    <div id="itin-root">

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

      {/* Dos tarjetas "seguro-destacado", aparte del kit — igual que en la
          maqueta validada: una para ASISA (salud) y una combinada para
          KUBEO (hogar, vida, decesos, mascotas, accidentes y dental). Cada
          seguro KUBEO concreto aparece también DENTRO de su familia más
          abajo, con su propia coletilla — no como tarjeta suelta. */}
      <section className="section-alt">
        <div className="container">
          <Breadcrumbs items={[
            { label: t.common.breadcrumbHome, href: `/${LOCALE}` },
            { label: t.servicesPage.title }
          ]} />
          <div className="fam-grid" style={{ marginTop: '1.5rem', marginBottom: '1.5rem' }}>
            {servicioSalud && (
              <div className="fam-card abierto">
                <div className="fam-head" style={{ cursor: 'default' }}>
                  <span className="fam-ico" aria-hidden="true"><img src={`/images/servicios/${servicioSalud.slug}.png`} alt="" /></span>
                  <span className="fam-num">01</span>
                  <span>
                    <span className="fam-tt">{servicioSalud.nombre_plural || servicioSalud.nombre}</span>
                    <span className="fam-sub">{servicioSalud.descripcion_corta}</span>
                  </span>
                </div>
                <div className="fam-body" style={{ display: 'block' }}>
                  {getBeneficios(LOCALE, servicioSalud.slug).length > 0 && (
                    <div className="fam-items">
                      {getBeneficios(LOCALE, servicioSalud.slug).map((beneficio, idx) => (
                        <span className="item-chip" key={idx} style={{ cursor: 'default' }}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>
                          {beneficio}
                        </span>
                      ))}
                    </div>
                  )}
                  <SegurosCTA requestUrl={requestHrefSalud} ciudad={ciudad} tipo="seguros" />
                </div>
              </div>
            )}
            {serviciosKubeo.length > 0 && (
              <div className="fam-card abierto" id="seguro-kubeo-destacado">
                <div className="fam-head" style={{ cursor: 'default' }}>
                  <span className="fam-ico" aria-hidden="true"><span style={{ fontSize: '1.5rem', lineHeight: 1 }}>🛡️</span></span>
                  <span className="fam-num">02</span>
                  <span>
                    <span className="fam-tt">Seguro con KUBEO³</span>
                    <span className="fam-sub">{nombresKubeo.join(', ')} — los seis, accionables desde aquí</span>
                  </span>
                </div>
                <div className="fam-body" style={{ display: 'block' }}>
                  <SegurosCTA
                    requestUrl={requestHrefKubeo}
                    ciudad={ciudad}
                    tipo="kubeo"
                    labels={{
                      talkNow: 'hablar con KUBEO³ ahora',
                      saveLater: 'guardarlo para más tarde',
                      saved: 'guardado — te contactamos para seguirlo',
                      keepLooking: 'seguir mirando el resto',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Arma tu kit — familias y sub-servicios, traspaso 1:1 de la
              maqueta validada (src/lib/kit-familias.ts). */}
          <h2 style={{ marginBottom: '0.3rem' }}>arma tu kit de servicios</h2>
          <p className="fam-sub" style={{ marginBottom: '1.25rem' }}>
            marca lo que necesitas por familia — lo guardamos en tu carpeta y lo envías todo junto cuando quieras.
          </p>
          <ArmaTuKit ciudad={ciudad} hrefSalud={requestHrefSalud} hrefKubeo={requestHrefKubeo} />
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

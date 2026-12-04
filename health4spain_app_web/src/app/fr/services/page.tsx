import Link from 'next/link';
import { Metadata } from 'next';
import { getServicios } from '@/lib/services';
import { getCiudades } from '@/lib/ciudades';
import Breadcrumbs from '@/components/Breadcrumbs';
import SegurosCTA from '@/components/SegurosCTA';
import { getDictionary } from '@/lib/dictionaries';
import { ROUTES, type Locale } from '@/lib/routes';
import { buildAlternates } from '@/lib/seo';
import { getBeneficios, COBERTURA_POR_SERVICIO, ordenarPorFamilia, avisoLocal } from '@/lib/servicios-kit-ui';

const LOCALE: Locale = 'fr';
const t = getDictionary(LOCALE);
const r = ROUTES[LOCALE];

export const metadata: Metadata = {
  title: t.servicesPage.metaTitle,
  description: t.servicesPage.metaDesc,
  alternates: buildAlternates(LOCALE, '/services'),
};

// 03/12/2026 (Taller): puesta al día con la versión ES — mismo kit de 22
// categorías. Beneficios y cobertura viven en servicios-kit-ui.ts.
const CTA_LABELS = {
  talkNow: 'parler à un conseiller maintenant',
  saveLater: 'garder pour plus tard',
  saved: 'enregistré — nous vous recontactons',
  keepLooking: 'continuer à explorer le reste',
};

export default async function ServicesPage({ searchParams }: { searchParams: { ciudad?: string } }) {
  const servicios = ordenarPorFamilia(await getServicios(LOCALE));
  const ciudades = await getCiudades();
  const ciudad = searchParams?.ciudad || '';
  const qCiudad = ciudad ? `?ciudad=${encodeURIComponent(ciudad)}` : '';

  return (
    <div id="itin-root">
      <link rel="stylesheet" href="/itinerario/styles.css" />

      <section className="hero">
        <div className="container">
          <div className="hero-copy">
            <span className="eyebrow">services{ciudad ? ` · ${ciudad}` : ''}</span>
            <h1>{t.servicesPage.title}</h1>
            <p className="lead">
              {ciudad ? `le même kit de services, pour qui arrive à ${ciudad}.` : t.home.servicesSubtitle}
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

      <section className="section-alt">
        <div className="container">
          <Breadcrumbs items={[
            { label: t.common.breadcrumbHome, href: `/${LOCALE}` },
            { label: t.servicesPage.title }
          ]} />
          <div className="fam-grid" style={{ marginTop: '1.5rem' }}>
            {servicios.map((servicio, index) => {
              const beneficios = getBeneficios(LOCALE, servicio.slug);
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
                        {avisoLocal(LOCALE, ciudad)}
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
                    {esSeguros && <SegurosCTA requestUrl={requestHref} ciudad={ciudad} labels={CTA_LABELS} />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-alt">
        <div className="container">
          <div className="carrera-homolog">
            <span className="eyebrow">si vous venez étudier ou travailler</span>
            <h2 style={{ marginBottom: '0.6rem' }}>comment faire reconnaître un diplôme étranger en espagne</h2>
            <ol className="carrera-steps">
              <li><strong>légalisez ou apostillez</strong> votre diplôme dans votre pays d&apos;origine (Convention de La Haye, si votre pays l&apos;a signée).</li>
              <li><strong>traduction assermentée</strong> en espagnol par un traducteur assermenté reconnu par le Ministère des Affaires étrangères.</li>
              <li><strong>demande et taxe du formulaire 790</strong> sur le site du Ministère de l&apos;Éducation, de la Formation professionnelle et des Sports.</li>
              <li><strong>relevé de notes</strong> certifié par votre université d&apos;origine, tamponné, avec les heures et le contenu par matière.</li>
              <li><strong>décision</strong> : reconnaissance directe, équivalence académique, ou épreuve d&apos;aptitude, selon le diplôme et la filière.</li>
            </ol>
            <p className="carrera-nota">si votre diplôme est en médecine et que vous voulez exercer en Espagne, la voie est la reconnaissance + l&apos;examen MIR, pas l&apos;homologation générale.</p>
            <div className="hero-ctas" style={{ marginTop: '1.25rem' }}>
              <a href="https://universidades.sede.gob.es/procedimientos/index/categoria/1355" target="_blank" rel="noopener noreferrer" className="btn-outline">aller sur le site du ministère</a>
              <Link href={`/${LOCALE}/${r.request}?servicio=abogados${ciudad ? `&ciudad=${encodeURIComponent(ciudad)}` : ''}`} className="btn">
                qu&apos;on m&apos;aide avec la démarche →
              </Link>
            </div>
          </div>
        </div>
      </section>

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

import Link from 'next/link';
import { Metadata } from 'next';
import Breadcrumbs from '@/components/Breadcrumbs';
import RutaExplorer from '@/components/RutaExplorer';
import { getDictionary } from '@/lib/dictionaries';
import { ROUTES, type Locale } from '@/lib/routes';
import { buildAlternates } from '@/lib/seo';

const LOCALE: Locale = 'pt';
const t = getDictionary(LOCALE);
const r = ROUTES[LOCALE];

export const metadata: Metadata = {
  title: t.ruta.metaTitle,
  description: t.ruta.metaDesc,
  alternates: buildAlternates(LOCALE, '/ruta'),
};

export default function RutaPage({ searchParams }: { searchParams: { ciudad?: string } }) {
  const ciudad = searchParams?.ciudad || '';
  const requestUrl = `/${LOCALE}/${r.request}`;
  const servicesUrl = `/${LOCALE}/${r.services}`;

  return (
    <div id="itin-root">
      <link rel="stylesheet" href="/itinerario/styles.css" />

      <section className="hero">
        <div className="container">
          <div className="hero-copy">
            <span className="eyebrow">{t.ruta.pageEyebrow}</span>
            <h1>{ciudad ? t.ruta.pageTitleCiudad.replace('{ciudad}', ciudad) : t.ruta.pageTitleDefault}</h1>
            <p className="lead">
              {ciudad
                ? t.ruta.pageLeadCiudad.replace('{ciudad}', ciudad)
                : t.ruta.pageLeadDefault}
            </p>
          </div>
        </div>
      </section>

      <section className="section-alt">
        <div className="container">
          <Breadcrumbs items={[
            { label: t.common.breadcrumbHome, href: `/${LOCALE}` },
            { label: t.destinations.title, href: `/${LOCALE}/${r.destinations}` },
            { label: t.ruta.breadcrumbLabel },
          ]} />
          <RutaExplorer ciudad={ciudad} requestUrl={requestUrl} servicesUrl={servicesUrl} t={t.ruta} locale={LOCALE} />
        </div>
      </section>

      <section className="section-blue text-center">
        <div className="container" style={{ maxWidth: '34rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>{t.ruta.ctaTitle}</h2>
          <p className="lead" style={{ color: 'rgba(255,255,255,0.8)', margin: '0 auto 1.5rem' }}>
            {t.ruta.ctaLead}
          </p>
          <Link href={`${requestUrl}${ciudad ? `?ciudad=${encodeURIComponent(ciudad)}` : ''}`} className="btn-outline-white">{t.ruta.ctaButton}</Link>
        </div>
      </section>
    </div>
  );
}

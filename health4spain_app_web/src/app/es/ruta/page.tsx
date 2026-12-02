import Link from 'next/link';
import { Metadata } from 'next';
import Breadcrumbs from '@/components/Breadcrumbs';
import RutaExplorer from '@/components/RutaExplorer';
import { getDictionary } from '@/lib/dictionaries';
import { ROUTES, type Locale } from '@/lib/routes';
import { buildAlternates } from '@/lib/seo';

const LOCALE: Locale = 'es';
const t = getDictionary(LOCALE);
const r = ROUTES[LOCALE];

export const metadata: Metadata = {
  title: 'Tu ruta a España: paso a paso según tu caso',
  description: 'Elige tu destino y tu perfil (estudios, trabajo, jubilación, negocio) y te mostramos la ruta completa: visado, seguro de salud y kit de llegada.',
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
            <span className="eyebrow">tu ruta</span>
            <h1>{ciudad ? `tu ruta hacia ${ciudad}` : 'tu ruta, parada a parada'}</h1>
            <p className="lead">
              {ciudad
                ? `el mismo recorrido que ves en el itinerario, centrado en tu destino: ${ciudad}. elige a qué vienes y te mostramos cada parada.`
                : 'elige a qué vienes y, si quieres, tu destino, y te mostramos cada parada: visado, seguro de salud y kit de llegada.'}
            </p>
            {!ciudad && (
              <div className="hero-ctas">
                <Link href={`/${LOCALE}/${r.destinations}`} className="btn-outline">elegir primero tu zona</Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section-alt">
        <div className="container">
          <Breadcrumbs items={[
            { label: t.common.breadcrumbHome, href: `/${LOCALE}` },
            { label: t.destinations.title, href: `/${LOCALE}/${r.destinations}` },
            { label: 'tu ruta' },
          ]} />
          <RutaExplorer ciudad={ciudad} requestUrl={requestUrl} servicesUrl={servicesUrl} />
        </div>
      </section>

      <section className="section-blue text-center">
        <div className="container" style={{ maxWidth: '34rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>el seguro te lo resuelve un agente</h2>
          <p className="lead" style={{ color: 'rgba(255,255,255,0.8)', margin: '0 auto 1.5rem' }}>
            de toda la ruta, el seguro de salud es lo único que resolvemos nosotros — sin coste por el contacto, respuesta en 24h.
          </p>
          <Link href={`${requestUrl}${ciudad ? `?ciudad=${encodeURIComponent(ciudad)}` : ''}`} className="btn-outline-white">hablar con un asesor</Link>
        </div>
      </section>
    </div>
  );
}

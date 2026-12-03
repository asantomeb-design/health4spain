import Link from 'next/link';
import { Metadata } from 'next';
import { getCiudades } from '@/lib/ciudades';
import Breadcrumbs from '@/components/Breadcrumbs';
import DestinosDropdown from '@/components/DestinosDropdown';
import ZonaMapPicker from '@/components/ZonaMapPicker';
import { getDictionary } from '@/lib/dictionaries';
import { ROUTES, type Locale } from '@/lib/routes';
import { buildAlternates } from '@/lib/seo';

const LOCALE: Locale = 'es';
const t = getDictionary(LOCALE);
const r = ROUTES[LOCALE];

const PROVINCIA_LABELS: Record<string, (t: ReturnType<typeof getDictionary>) => string> = {
  Murcia: (t) => t.home.regionMurcia,
  Alicante: (t) => t.home.provinceAlicante,
  Málaga: (t) => t.home.provinceMalaga,
  Valencia: (t) => t.home.provinceValencia,
  Barcelona: (t) => t.home.provinceBarcelona,
  Madrid: (t) => t.home.provinceMadrid,
  Sevilla: (t) => t.home.provinceSevilla,
  Baleares: (t) => t.home.provinceBaleares,
  'Las Palmas': (t) => t.home.provinceLasPalmas,
  'Santa Cruz de Tenerife': (t) => t.home.provinceTenerife,
  Girona: (t) => t.home.provinceGirona,
  Almería: (t) => t.home.provinceAlmeria,
  Granada: (t) => t.home.provinceGranada,
};

export const metadata: Metadata = {
  title: t.destinations.metaTitle,
  description: t.destinations.metaDesc,
  alternates: buildAlternates(LOCALE, '/destinos'),
};

export default async function DestinosPage() {
  const ciudades = await getCiudades();

  // Agrupar por región/provincia: Región de Murcia y Provincia de Alicante
  const porRegion = ciudades.reduce<Record<string, { nombre: string; slug: string; porcentaje_extranjeros?: number }[]>>(
    (acc, c) => {
      const prov = c.provincia || 'Otras';
      const label = PROVINCIA_LABELS[prov]?.(t) ?? prov;
      if (!acc[label]) acc[label] = [];
      acc[label].push({ nombre: c.nombre, slug: c.slug, porcentaje_extranjeros: c.porcentaje_extranjeros });
      return acc;
    },
    {}
  );

  const ordenLabels = [t.home.regionMurcia, t.home.provinceAlicante, t.home.provinceMalaga, t.home.provinceValencia, t.home.provinceBarcelona, t.home.provinceMadrid, t.home.provinceSevilla, t.home.provinceBaleares, t.home.provinceLasPalmas, t.home.provinceTenerife, t.home.provinceGirona, t.home.provinceAlmeria, t.home.provinceGranada];
  const regiones = ordenLabels
    .filter((label) => porRegion[label]?.length)
    .map((label) => ({ label, ciudades: porRegion[label] }))
    .concat(
      Object.entries(porRegion)
        .filter(([label]) => !ordenLabels.includes(label))
        .map(([label, ciudades]) => ({ label, ciudades }))
    );

  return (
    <div id="itin-root">
      <link rel="stylesheet" href="/itinerario/styles.css" />

      {/* Hero — mismo patrón que /es */}
      <section className="hero">
        <div className="container">
          <div className="hero-copy">
            <span className="eyebrow">destinos</span>
            <h1>{t.destinations.title}</h1>
            <p className="lead">
              {ciudades.length} ciudades españolas con red de colaboradores verificada. Monta tu ruta de residencia o estudios desde la tuya.
            </p>
            <div className="hero-ctas">
              <Link href={`/${LOCALE}/${r.request}`} className="btn">{t.home.requestInfo}</Link>
            </div>
            <div className="stat-strip">
              <div className="stat">
                <div className="num">{ciudades.length}</div>
                <div className="lbl">{t.destinations.cityCount}</div>
              </div>
              <div className="stat">
                <div className="num">150+</div>
                <div className="lbl">{t.destinations.professionals}</div>
              </div>
              <div className="stat">
                <div className="num">1</div>
                <div className="lbl">{t.destinations.servicesCount}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tu zona — el mapa real del itinerario (mismo componente, mismas ciudades).
          Elegir aquí lleva a /es/ruta?ciudad=... — primer paso del embudo. */}
      <section className="section-alt">
        <div className="container">
          <Breadcrumbs items={[
            { label: t.common.breadcrumbHome, href: `/${LOCALE}` },
            { label: t.destinations.title }
          ]} />
          <h2 style={{ margin: '1.5rem 0 1rem' }}>¿a qué zona vienes?</h2>
          <ZonaMapPicker />
        </div>
      </section>

      {/* Todas las ciudades con red de colaboradores — se mantiene indexable por SEO.
          Cada ciudad entra también en la ruta, no directo al formulario. */}
      <section className="section">
        <div className="container">
          <h2 style={{ marginBottom: '1.25rem' }}>o elige tu ciudad directamente</h2>
          <DestinosDropdown
            regiones={regiones}
            requestUrl={`/${LOCALE}/${ROUTES[LOCALE].route ?? 'ruta'}`}
            selectPlaceholder={t.destinations.selectPlaceholder}
            foreignPopLabel={t.destinations.foreignPop}
            requestLabel="Ver mi ruta"
          />
          <p className="aviso-bloqueo" style={{ marginTop: '2.5rem', textAlign: 'center' }}>
            {t.destinations.cantFindCity}{' '}
            <Link href={`/${LOCALE}/${r.request}`} style={{ color: 'var(--color-blue)', fontWeight: 700, textDecoration: 'underline' }}>
              {t.home.requestInfo} →
            </Link>
          </p>
        </div>
      </section>

      {/* CTA final — mismo bloque azul de cierre que /es */}
      <section className="section-blue text-center">
        <div className="container" style={{ maxWidth: '34rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>{t.about.readyCta}</h2>
          <p className="lead" style={{ color: 'rgba(255,255,255,0.8)', margin: '0 auto 1.5rem' }}>
            {t.landingUI.dontDoAlone}
          </p>
          <Link href={`/${LOCALE}/${r.request}`} className="btn-outline-white">{t.home.requestInfoNow}</Link>
        </div>
      </section>
    </div>
  );
}

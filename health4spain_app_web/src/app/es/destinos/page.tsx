import Link from 'next/link';
import { Metadata } from 'next';
import { getCiudades } from '@/lib/ciudades';
import { getServicios } from '@/lib/services';
import Breadcrumbs from '@/components/Breadcrumbs';
import DestinosMapaYListado from '@/components/DestinosMapaYListado';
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
  Zaragoza: (t) => t.home.provinceZaragoza,
  Salamanca: (t) => t.home.provinceSalamanca,
  Bizkaia: (t) => t.home.provinceBizkaia,
  'A Coruña': (t) => t.home.provinceACoruna,
  Pontevedra: (t) => t.home.provincePontevedra,
};

// Nombre del pin en ZonaMapPicker → label de provincia ya traducido, para que
// DestinosMapaYListado sepa qué sección del desplegable abrir al pinchar.
const PIN_TO_LABEL: Record<string, (t: ReturnType<typeof getDictionary>) => string> = {
  Madrid: (t) => t.home.provinceMadrid,
  Barcelona: (t) => t.home.provinceBarcelona,
  Valencia: (t) => t.home.provinceValencia,
  Alicante: (t) => t.home.provinceAlicante,
  Murcia: (t) => t.home.regionMurcia,
  Málaga: (t) => t.home.provinceMalaga,
  Sevilla: (t) => t.home.provinceSevilla,
  Granada: (t) => t.home.provinceGranada,
  Almería: (t) => t.home.provinceAlmeria,
  Girona: (t) => t.home.provinceGirona,
  Zaragoza: (t) => t.home.provinceZaragoza,
  Salamanca: (t) => t.home.provinceSalamanca,
  Bilbao: (t) => t.home.provinceBizkaia,
  'A Coruña': (t) => t.home.provinceACoruna,
  Vigo: (t) => t.home.provincePontevedra,
  'Palma de Mallorca': (t) => t.home.provinceBaleares,
  'Las Palmas de Gran Canaria': (t) => t.home.provinceLasPalmas,
  'Santa Cruz de Tenerife': (t) => t.home.provinceTenerife,
};

export const metadata: Metadata = {
  title: t.destinations.metaTitle,
  description: t.destinations.metaDesc,
  alternates: buildAlternates(LOCALE, '/destinos'),
};

export default async function DestinosPage() {
  const [ciudades, servicios] = await Promise.all([getCiudades(), getServicios(LOCALE)]);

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

  const ordenLabels = [t.home.regionMurcia, t.home.provinceAlicante, t.home.provinceMalaga, t.home.provinceValencia, t.home.provinceBarcelona, t.home.provinceMadrid, t.home.provinceSevilla, t.home.provinceBaleares, t.home.provinceLasPalmas, t.home.provinceTenerife, t.home.provinceGirona, t.home.provinceAlmeria, t.home.provinceGranada, t.home.provinceZaragoza, t.home.provinceSalamanca, t.home.provinceBizkaia, t.home.provinceACoruna, t.home.provincePontevedra];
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
                <div className="num">{servicios.length}</div>
                <div className="lbl">{t.destinations.servicesCount}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tu zona (mapa) + listado por provincia, unidos: pinchar una capital
          en el mapa abre esa provincia en el listado y hace scroll hasta ahí
          — no manda a /es/ruta, ese es el flujo del itinerario, no el de
          explorar Destinos. */}
      <DestinosMapaYListado
        breadcrumbs={
          <Breadcrumbs items={[
            { label: t.common.breadcrumbHome, href: `/${LOCALE}` },
            { label: t.destinations.title }
          ]} />
        }
        zonaHeading="¿a qué zona vienes?"
        listadoHeading="o elige tu ciudad directamente"
        regiones={regiones}
        requestUrl={`/${LOCALE}/${ROUTES[LOCALE].route ?? 'ruta'}`}
        selectPlaceholder={t.destinations.selectPlaceholder}
        foreignPopLabel={t.destinations.foreignPop}
        requestLabel="Ver mi ruta"
        pinToLabel={Object.fromEntries(
          Object.entries(PIN_TO_LABEL).map(([pin, fn]) => [pin, fn(t)])
        )}
        cantFindCityText={t.destinations.cantFindCity}
        requestInfoLabel={t.home.requestInfo}
        requestInfoHref={`/${LOCALE}/${r.request}`}
      />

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

import { Metadata } from 'next';
import TeHaSidoUtil from './TeHaSidoUtil';
import { ROUTES, type Locale } from '@/lib/routes';
import { OPINAR, REDES, TEXTOS_OPINIONES } from '@/lib/opiniones';
import { buildAlternates, buildOpenGraph, buildTwitter, breadcrumbJsonLd, JsonLd } from '@/lib/seo';

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.health4spain.com';

export function metadataOpiniones(locale: Locale): Metadata {
  const t = TEXTOS_OPINIONES[locale];
  const ruta = `/${ROUTES[locale].reviews}`;
  return {
    title: { absolute: t.metaTitle },
    description: t.metaDesc,
    alternates: buildAlternates(locale, ruta),
    openGraph: buildOpenGraph(locale, { title: t.metaTitle, description: t.metaDesc, url: `${BASE}/${locale}${ruta}` }),
    twitter: buildTwitter({ title: t.metaTitle, description: t.metaDesc }),
  };
}

export default function OpinionesPagina({ locale }: { locale: Locale }) {
  const t = TEXTOS_OPINIONES[locale];
  const sitios = [
    { nombre: 'Trustpilot', url: OPINAR.trustpilot },
    { nombre: 'Facebook', url: OPINAR.facebook },
  ].filter((s) => s.url);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([
        { name: 'Health4Spain', url: `/${locale}` },
        { name: t.pie, url: `/${locale}/${ROUTES[locale].reviews}` },
      ])} />
      <section className="section">
        <div className="container-narrow">
          <h1 className="mb-6">{t.h1}</h1>
          <p className="text-xl text-gray-700 leading-relaxed mb-12">{t.lead}</p>

          <div id="consejo" className="p-6 sm:p-10 bg-gray-50 border-l-4 border-accent mb-16">
            <h2 className="text-2xl font-bold mb-3">{t.consejoH}</h2>
            <p className="text-gray-700 mb-6">{t.consejoP}</p>
            <TeHaSidoUtil locale={locale} consejo={t.consejoLabel} />
          </div>

          <h2 className="text-2xl font-bold mb-3">{t.opinarH}</h2>
          {sitios.length > 0 ? (
            <>
              <p className="text-gray-700 mb-6">{t.opinarP}</p>
              <div className="flex flex-wrap gap-4 mb-16">
                {sitios.map((s) => (
                  <a key={s.nombre} href={s.url} target="_blank" rel="noopener noreferrer" className="btn-minimal-lg">{t.opinarEn(s.nombre)}</a>
                ))}
              </div>
            </>
          ) : (
            <p className="text-gray-700 mb-16">{t.opinarPronto}</p>
          )}

          <h2 className="text-2xl font-bold mb-4">{t.reglasH}</h2>
          <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-16">
            {t.reglas.map((r) => <li key={r}>{r}</li>)}
          </ul>

          <h2 className="text-2xl font-bold mb-3">{t.arreglarH}</h2>
          <p className="text-gray-700 mb-4">{t.arreglarP}</p>
          <p className="mb-16">
            <a href="mailto:info@health4spain.com" className="text-secondary font-semibold underline underline-offset-4">{t.arreglarCta}</a>
          </p>

          <h2 className="text-2xl font-bold mb-3">{t.redesH}</h2>
          <p className="text-gray-700 mb-4">{t.redesP}</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-2">
            {REDES.map((r) => (
              <li key={r.nombre}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-block py-2 text-secondary font-semibold underline underline-offset-4">{r.nombre}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

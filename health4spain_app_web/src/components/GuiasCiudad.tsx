import Link from 'next/link';
import { resolveBlogImage } from '@/lib/seo';
import { ROUTES, type Locale } from '@/lib/routes';
import { getGuiasDeCiudad, hayGestoriaEnCiudad, TEXTOS_LOCAL } from '@/lib/contenido-local';

/** Artículos del blog de una ciudad y enlace a su página de gestoría. Sin nada que enseñar, no pinta nada. */
export default async function GuiasCiudad({ slug, nombre, locale }: { slug: string; nombre: string; locale: Locale }) {
  const [guias, gestoria] = await Promise.all([
    getGuiasDeCiudad(slug, locale),
    hayGestoriaEnCiudad(slug, locale),
  ]);
  if (guias.length === 0 && !gestoria) return null;

  const textos = TEXTOS_LOCAL[locale];

  return (
    <section className="pb-8 md:pb-16">
      <div className="container-narrow">
        {guias.length > 0 && (
          <>
            <h2 className="mb-6 md:mb-8 text-xl sm:text-2xl md:text-3xl">{textos.guias(nombre)}</h2>
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-10">
              {guias.map((guia) => (
                <li key={guia.slug}>
                  <Link href={`/${locale}/blog/${guia.slug}`} className="group block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveBlogImage(guia.featured_image || undefined, guia.category)}
                      alt=""
                      loading="lazy"
                      className="w-full aspect-[16/9] object-cover bg-gray-100 mb-4"
                    />
                    <h3 className="text-lg font-semibold leading-snug text-[#1a1a1a] group-hover:text-accent-700 transition-colors">
                      {guia.title}
                    </h3>
                    {guia.excerpt && (
                      <p className="mt-2 text-gray-600 leading-relaxed line-clamp-2">{guia.excerpt}</p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        {gestoria && (
          <p className={guias.length > 0 ? 'mt-10' : ''}>
            <Link href={`/${locale}/${ROUTES[locale].destinations}/gestorias-${slug}`} className="btn-minimal">
              {textos.gestoria(nombre)} →
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}

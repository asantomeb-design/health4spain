import type { Locale } from './routes';
import { LOCALES, ROUTES } from './routes';
import { OPINAR } from './opiniones';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.health4spain.com';

const OG_LOCALE_MAP: Record<Locale, string> = {
  es: 'es_ES',
  en: 'en_US',
  fr: 'fr_FR',
  de: 'de_DE',
  pt: 'pt_PT',
};

// ── Alternates & Canonical ──────────────────────────────────────────────

// 03/12/2026 (Taller, G8 — hreflang roto): esta función aplicaba el mismo
// `path` literal a los 5 idiomas. Vale para una ruta que es igual en todos
// (blog, cookies, ruta…), pero cualquier página con slug traducido
// (contacto/contact/kontakt, servicios/services/dienstleistungen/servicos,
// sobre-nosotros/about-us/a-propos/ueber-uns/sobre-nos…) generaba hreflang
// hacia URLs que no existen en el resto de locales — el slug que se pasa
// solo es correcto para el locale que llama. Se busca a qué routeKey
// corresponde ese slug dentro de ROUTES[locale] y se reconstruye cada
// idioma con su propio slug para ese mismo routeKey (igual que ya hace
// buildDynamicAlternates). Si el slug no está en ROUTES (p. ej.
// /itinerario, que es solo ES y no tiene equivalente en otros locales), se
// mantiene el comportamiento anterior — no rompe nada que ya funcionara.
export function buildAlternates(locale: Locale, path: string) {
  const slug = path.startsWith('/') ? path.slice(1) : path;
  const routeKey = slug === ''
    ? 'home'
    : Object.keys(ROUTES[locale]).find((k) => ROUTES[locale][k] === slug);

  const languages: Record<string, string> = {};
  for (const l of LOCALES) {
    const localizedSlug = routeKey ? ROUTES[l][routeKey] : slug;
    languages[l] = `${BASE_URL}/${l}${localizedSlug ? `/${localizedSlug}` : ''}`;
  }
  const esSlug = routeKey ? ROUTES.es[routeKey] : slug;
  languages['x-default'] = `${BASE_URL}/es${esSlug ? `/${esSlug}` : ''}`;
  return {
    canonical: `${BASE_URL}/${locale}${path}`,
    languages,
  };
}

export function buildDynamicAlternates(
  locale: Locale,
  routeKey: string,
  slug: string
) {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) {
    const segment = ROUTES[l][routeKey] || routeKey;
    languages[l] = `${BASE_URL}/${l}/${segment}/${slug}`;
  }
  languages['x-default'] = `${BASE_URL}/es/${ROUTES.es[routeKey] || routeKey}/${slug}`;
  return {
    canonical: `${BASE_URL}/${locale}/${ROUTES[locale][routeKey] || routeKey}/${slug}`,
    languages,
  };
}

/**
 * Genera alternates/canonical para artículos de blog usando un mapa real
 * de slugs por idioma. Solo emite hreflang para los idiomas presentes en
 * `siblings`. Pensado para vincular traducciones reales (translation_group_id).
 *
 * @param locale Idioma del artículo actual.
 * @param siblings Mapa { lang → slug } con todas las traducciones publicadas
 *                 del artículo (debe incluir al menos el idioma actual).
 */
export function buildBlogAlternates(
  locale: Locale,
  siblings: Partial<Record<Locale, string>>
) {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) {
    const sib = siblings[l];
    if (!sib) continue;
    const segment = ROUTES[l].blog || 'blog';
    languages[l] = `${BASE_URL}/${l}/${segment}/${sib}`;
  }
  if (siblings.es) {
    languages['x-default'] = `${BASE_URL}/es/${ROUTES.es.blog || 'blog'}/${siblings.es}`;
  } else if (languages[locale]) {
    languages['x-default'] = languages[locale];
  }
  const ownSlug = siblings[locale];
  const canonicalSegment = ROUTES[locale].blog || 'blog';
  return {
    canonical: ownSlug
      ? `${BASE_URL}/${locale}/${canonicalSegment}/${ownSlug}`
      : `${BASE_URL}/${locale}/${canonicalSegment}`,
    languages,
  };
}

// ── Blog portada / cover image resolver ────────────────────────────────
// IMPORTANTE: este mapeo debe coincidir EXACTAMENTE con el `categoryImages`
// que usan las páginas del blog (listado y artículo). Si se añade/quita una
// categoría aquí, hay que replicarlo allí (o las páginas deben pasar a usar
// este mismo helper). Así el OG/Twitter siempre muestra la misma portada
// que ve el usuario en la web.
export const BLOG_CATEGORY_IMAGES: Record<string, string> = {
  'guias-ciudad': '/blog/categoria-guias-ciudad.webp',
  'procedimientos': '/blog/categoria-procedimientos.webp',
  'salud': '/blog/categoria-salud.webp',
  'finanzas': '/blog/categoria-finanzas.webp',
  'vida-espana': '/blog/categoria-vida-espana.webp',
  // Alias mismos que el selector del admin (`/administrator/blog/[slug]`) —
  // noticias/testimonios no tienen foto propia, caen a vida-espana (igual
  // que el fallback por defecto de resolveBlogImage).
  guias: '/blog/categoria-guias-ciudad.webp',
  tramites: '/blog/categoria-procedimientos.webp',
  noticias: '/blog/categoria-vida-espana.webp',
  testimonios: '/blog/categoria-vida-espana.webp',
};

/**
 * Devuelve la URL absoluta de la portada (OG image) de un post.
 * Mismo fallback que usa la página del artículo para la imagen de cabecera:
 *   featured_image → imagen por categoría → vida-espana.
 */
export function resolveBlogImage(featuredImage?: string | null, category?: string | null): string {
  const pick =
    (featuredImage && featuredImage.trim()) ||
    (category && BLOG_CATEGORY_IMAGES[category]) ||
    BLOG_CATEGORY_IMAGES['vida-espana'];
  if (/^https?:\/\//i.test(pick)) return pick;
  return `${BASE_URL}${pick.startsWith('/') ? '' : '/'}${pick}`;
}

// ── Open Graph helpers ──────────────────────────────────────────────────

export function buildOpenGraph(locale: Locale, opts: {
  title: string;
  description: string;
  url: string;
  image?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  authors?: string[];
}) {
  return {
    title: opts.title,
    description: opts.description,
    url: opts.url,
    siteName: 'Health4Spain',
    locale: OG_LOCALE_MAP[locale],
    alternateLocale: LOCALES.filter(l => l !== locale).map(l => OG_LOCALE_MAP[l]),
    type: opts.type || 'website',
    images: opts.image
      ? [{ url: opts.image, width: 1200, height: 630, alt: opts.title }]
      : [{ url: `${BASE_URL}/images/hero-servicios.webp`, width: 1200, height: 630, alt: 'Health4Spain - Servicios para extranjeros en España' }],
    ...(opts.publishedTime && { publishedTime: opts.publishedTime }),
    ...(opts.authors && { authors: opts.authors }),
  };
}

export function buildTwitter(opts: { title: string; description: string; image?: string }) {
  return {
    card: 'summary_large_image' as const,
    title: opts.title,
    description: opts.description,
    images: opts.image ? [opts.image] : [`${BASE_URL}/images/hero-servicios.webp`],
  };
}

// ── JSON-LD Structured Data ─────────────────────────────────────────────

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Health4Spain',
    url: BASE_URL,
    logo: `${BASE_URL}/images/h4s vertical color_recortado.webp`,
    // 03/12/2026 (Taller): descripción anterior ("conectamos... profesionales
    // verificados") es lenguaje de marketplace/mediación — no es lo que hace
    // COASEMED (tecnología y marketing, no media ni compara). Reescrito igual
    // que footer.description.
    description: 'La ruta para instalarte en España: seguro de salud vía agente colegiado, y te buscamos profesional para vivienda, gestoría y abogados.',
    contactPoint: {
      '@type': 'ContactPoint',
      email: 'info@health4spain.com',
      contactType: 'customer service',
      availableLanguage: ['Spanish', 'English', 'French', 'German', 'Portuguese'],
    },
    sameAs: [
      'https://www.facebook.com/health4spain',
      // cuenta real: @health4spain.es (el handle sin ".es" no existe/no carga)
      'https://www.instagram.com/health4spain.es',
      'https://www.linkedin.com/company/health4spain',
      ...(OPINAR.trustpilot ? [OPINAR.trustpilot] : []),
    ],
  };
}

export function websiteJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Health4Spain',
    url: `${BASE_URL}/${locale}`,
    inLanguage: locale,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${BASE_URL}/${locale}/${ROUTES[locale].request}?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${BASE_URL}${item.url}`,
    })),
  };
}

export function blogPostingJsonLd(opts: {
  title: string;
  description: string;
  url: string;
  image?: string;
  publishedAt: string;
  author: string;
  locale: Locale;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: opts.title,
    description: opts.description,
    url: opts.url.startsWith('http') ? opts.url : `${BASE_URL}${opts.url}`,
    image: opts.image || `${BASE_URL}/images/hero-servicios.webp`,
    datePublished: opts.publishedAt,
    dateModified: opts.publishedAt,
    author: {
      '@type': 'Organization',
      name: opts.author || 'Health4Spain',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Health4Spain',
      logo: { '@type': 'ImageObject', url: `${BASE_URL}/images/h4s vertical color_recortado.webp` },
    },
    inLanguage: opts.locale,
    mainEntityOfPage: { '@type': 'WebPage', '@id': opts.url.startsWith('http') ? opts.url : `${BASE_URL}${opts.url}` },
  };
}

export function faqPageJsonLd(faqs: { question: string; answer: string }[]) {
  if (!faqs || faqs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

const TITULO_PREGUNTAS =
  /^(preguntas frecuentes|frequently asked questions|questions fréquentes|häufige fragen|perguntas frequentes)/i;

const ENTIDADES: Record<string, string> = {
  '&nbsp;': ' ',
  '&quot;': '"',
  '&#39;': "'",
  '&eacute;': 'é',
  '&auml;': 'ä',
  '&lt;': '<',
  '&gt;': '>',
  '&amp;': '&',
};

function textoPlano(html: string) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:nbsp|quot|#39|eacute|auml|lt|gt|amp);/g, (e) => ENTIDADES[e])
    .replace(/\s+/g, ' ')
    .replace(/ ([.,;:])/g, '$1')
    .trim();
}

/** Saca las preguntas (h3) del apartado de preguntas frecuentes de un artículo. */
export function faqsDelArticulo(html: string) {
  const apartado = (html || '')
    .split(/<h2[^>]*>/i)
    .slice(1)
    .find((parte) => TITULO_PREGUNTAS.test(textoPlano(parte.split(/<\/h2>/i)[0])));
  if (!apartado) return [];
  return apartado
    .split(/<h3[^>]*>/i)
    .slice(1)
    .map((bloque) => {
      const [pregunta, ...respuesta] = bloque.split(/<\/h3>/i);
      return { question: textoPlano(pregunta), answer: textoPlano(respuesta.join(' ')) };
    })
    .filter((faq) => faq.question && faq.answer);
}

export function serviceJsonLd(opts: {
  name: string;
  description: string;
  url: string;
  locale: Locale;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: opts.name,
    description: opts.description,
    url: opts.url.startsWith('http') ? opts.url : `${BASE_URL}${opts.url}`,
    provider: {
      '@type': 'Organization',
      name: 'Health4Spain',
      url: BASE_URL,
    },
    areaServed: {
      '@type': 'Country',
      name: 'Spain',
    },
    availableLanguage: ['Spanish', 'English', 'French', 'German', 'Portuguese'],
  };
}

// ── Place schema for city destination pages ─────────────────────────────

export function cityPlaceJsonLd(opts: {
  name: string;
  slug: string;
  provincia: string;
  comunidad?: string;
  poblacion?: number;
  porcentajeExtranjeros?: number;
  locale: Locale;
}) {
  const url = `${BASE_URL}/${opts.locale}/${ROUTES[opts.locale].destinations}/${opts.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Place',
    name: opts.name,
    url,
    address: {
      '@type': 'PostalAddress',
      addressLocality: opts.name,
      addressRegion: opts.provincia,
      addressCountry: 'ES',
    },
    containedInPlace: {
      '@type': 'AdministrativeArea',
      name: opts.comunidad || opts.provincia,
      containedInPlace: {
        '@type': 'Country',
        name: 'Spain',
      },
    },
    ...(opts.poblacion && {
      additionalProperty: [
        ...(opts.poblacion ? [{
          '@type': 'PropertyValue',
          name: 'Population',
          value: opts.poblacion,
        }] : []),
        ...(opts.porcentajeExtranjeros ? [{
          '@type': 'PropertyValue',
          name: 'Foreign population percentage',
          value: `${opts.porcentajeExtranjeros}%`,
        }] : []),
      ],
    }),
  };
}

// ── Service schema with city-level areaServed ───────────────────────────

export function localServiceJsonLd(opts: {
  name: string;
  description: string;
  url: string;
  locale: Locale;
  cityName?: string;
  provincia?: string;
}) {
  const areaServed = opts.cityName
    ? {
        '@type': 'City' as const,
        name: opts.cityName,
        ...(opts.provincia && {
          containedInPlace: {
            '@type': 'AdministrativeArea' as const,
            name: opts.provincia,
            containedInPlace: { '@type': 'Country' as const, name: 'Spain' },
          },
        }),
      }
    : { '@type': 'Country' as const, name: 'Spain' };

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: opts.name,
    description: opts.description,
    url: opts.url.startsWith('http') ? opts.url : `${BASE_URL}${opts.url}`,
    provider: {
      '@type': 'Organization',
      name: 'Health4Spain',
      url: BASE_URL,
    },
    areaServed,
    availableLanguage: ['Spanish', 'English', 'French', 'German', 'Portuguese'],
  };
}

// ── Helper to render JSON-LD as script tag ──────────────────────────────

export function JsonLd({ data }: { data: Record<string, unknown> | null }) {
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

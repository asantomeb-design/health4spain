import { MetadataRoute } from 'next';
import { ahoraParaCache, lecturaServidor } from '@/lib/lectura';
import { LOCALES, ROUTES, type Locale } from '@/lib/routes';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.health4spain.com';

const STATIC_ROUTE_KEYS = [
  'home', 'services', 'destinations', 'blog', 'contact',
  'about', 'privacy', 'cookies', 'terms', 'legalNotice',
  'sitemap', 'request',
];

function buildLocaleStaticPages(locale: Locale): string[] {
  const routes = ROUTES[locale];
  return STATIC_ROUTE_KEYS.map((key) => {
    const segment = routes[key] ?? key;
    return segment ? `/${locale}/${segment}` : `/${locale}`;
  });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let landingsByLocale: Record<string, { slug: string; updated_at?: string }[]> = {};
  let postsByLocale: Record<string, { slug: string; updated_at?: string }[]> = {};
  let ciudades: { slug: string }[] = [];
  let fichas: { slug: string; ciudad_base: string; updated_at: string }[] = [];
  // null = no se pudo leer: en ese caso se publican todas, como antes.
  let conContenido: Set<string> | null = null;

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = lecturaServidor();

    const results = await Promise.all([
      ...LOCALES.map((l) =>
        supabase.from('landing_pages').select('slug, updated_at, idioma').eq('activo', true).eq('idioma', l)
      ),
      ...LOCALES.map((l) =>
        supabase.from('blog_posts').select('slug, updated_at, lang').eq('status', 'published').eq('lang', l).lte('published_at', ahoraParaCache())
      ),
      supabase.from('ciudades_catalogo').select('slug'),
    ]);

    const contenido = await supabase
      .from('ciudades_contenido')
      .select('ciudad_slug, idioma')
      .eq('activo', true);
    if (!contenido.error && contenido.data) {
      conContenido = new Set(contenido.data.map((c) => `${c.idioma}/${c.ciudad_slug}`));
    }

    // Si la tabla aún no existe o falla, no se anuncia ninguna ficha.
    const { data: fichasPublicadas } = await supabase
      .from('fichas_profesionales')
      .select('slug, ciudad_base, updated_at')
      .eq('estado', 'publicada');
    fichas = fichasPublicadas || [];

    const localeCount = LOCALES.length;
    LOCALES.forEach((l, i) => {
      landingsByLocale[l] = results[i].data || [];
      postsByLocale[l] = results[localeCount + i].data || [];
    });
    ciudades = results[localeCount * 2].data || [];
  }

  const now = new Date().toISOString();
  const entries: MetadataRoute.Sitemap = [];

  entries.push({ url: BASE_URL, lastModified: now, changeFrequency: 'weekly', priority: 1 });

  for (const ficha of fichas) {
    entries.push({
      url: `${BASE_URL}/es/destinos/${ficha.ciudad_base}/${ficha.slug}`,
      lastModified: ficha.updated_at,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  for (const locale of LOCALES) {
    const routes = ROUTES[locale];
    const landings = landingsByLocale[locale] || [];
    const posts = postsByLocale[locale] || [];

    const staticPages = buildLocaleStaticPages(locale);
    for (const path of staticPages) {
      entries.push({
        url: `${BASE_URL}${path}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: path === `/${locale}` ? 0.9 : 0.7,
      });
    }

    // 04/12/2026 (Taller): cada landing compuesta (servicio+ciudad) vivía por
    // partida doble en /destinos/{slug} y /servicios/{slug} — misma fila de
    // landing_pages, contenido duplicado, sin canonical cruzado. Decisión de
    // Adol: /destinos/{slug} es la canónica (satélite de ciudad, el patrón de
    // clusters SEO del proyecto); /servicios/{slug} ahora redirige allí con
    // 308, así que ya no se publica como URL propia en el sitemap.
    for (const landing of landings) {
      entries.push({
        url: `${BASE_URL}/${locale}/${routes.destinations}/${landing.slug}`,
        lastModified: landing.updated_at || now,
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }

    for (const ciudad of ciudades) {
      const alreadyHasLanding = landings.some((l) => l.slug === ciudad.slug);
      // Las ciudades sin contenido propio llevan noindex: fuera del sitemap.
      const indexable = !conContenido || conContenido.has(`${locale}/${ciudad.slug}`);
      if (!alreadyHasLanding && indexable) {
        entries.push({
          url: `${BASE_URL}/${locale}/${routes.destinations}/${ciudad.slug}`,
          lastModified: now,
          changeFrequency: 'monthly',
          priority: 0.6,
        });
      }
    }

    for (const post of posts) {
      entries.push({
        url: `${BASE_URL}/${locale}/${routes.blog || 'blog'}/${post.slug}`,
        lastModified: post.updated_at || now,
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }
  }

  return entries;
}

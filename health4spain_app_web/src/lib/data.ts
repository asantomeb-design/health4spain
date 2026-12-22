import { createServerSupabaseClient } from './supabase';
import { ahoraParaCache, lecturaPublica, lecturaServidor } from './lectura';
import { LandingPage } from './types';
import type { Locale } from './routes';

// ── Lectura de una fila ──────────────────────────────────────────────────

/** Código de PostgREST cuando `.single()` no encuentra la fila: el dato no existe. */
const SIN_FILA = 'PGRST116';

/**
 * Lee una fila y distingue «no existe» (null) de «la base no contesta» (error).
 * Antes las dos cosas daban null, y con la base saturada una página buena salía
 * como 404 y noindex. Ahora se reintenta y, si sigue fallando, la página da 500,
 * que Google trata como fallo pasajero.
 */
export async function leerFila<T>(
  consulta: () => PromiseLike<{ data: T | null; error: { code?: string; message?: string } | null }>
): Promise<T | null> {
  let fallo = '';
  for (let intento = 0; intento < 2; intento++) {
    if (intento > 0) await new Promise((r) => setTimeout(r, 300 * intento));
    try {
      const { data, error } = await consulta();
      if (!error) return data;
      if (error.code === SIN_FILA) return null;
      fallo = error.message || error.code || '';
    } catch (e) {
      fallo = e instanceof Error ? e.message : String(e);
    }
  }
  throw new Error(`Supabase no responde: ${fallo}`);
}

// ── Landing Pages ────────────────────────────────────────────────────────

export async function getLandingBySlug(slug: string, locale: Locale): Promise<LandingPage | null> {
  const sb = lecturaServidor();
  return leerFila<LandingPage>(() =>
    sb
      .from('landing_pages')
      .select('*')
      .eq('slug', slug)
      .eq('activo', true)
      .eq('idioma', locale)
      .maybeSingle()
  );
}

export async function getActiveLandingSlugs(locale: Locale) {
  const sb = lecturaServidor();
  const { data } = await sb
    .from('landing_pages')
    .select('slug')
    .eq('activo', true)
    .eq('idioma', locale);
  return (data || []).map(l => l.slug).filter((s): s is string => !!s);
}

// ── Ciudad Contenido ─────────────────────────────────────────────────────

export async function getCiudadContenido(ciudadSlug: string, locale: Locale = 'es') {
  const sb = lecturaServidor();
  return leerFila<any>(() =>
    sb
      .from('ciudades_contenido')
      .select('*')
      .eq('ciudad_slug', ciudadSlug)
      .eq('activo', true)
      .eq('idioma', locale)
      .maybeSingle()
  );
}

/**
 * true solo si la consulta fue bien y la ciudad no tiene contenido propio en ese
 * idioma: su página es la plantilla común y no debe indexarse. Si la consulta
 * falla devuelve false, para no sacar de Google una página buena por un error.
 */
export async function ciudadSinContenidoPropio(ciudadSlug: string, locale: Locale): Promise<boolean> {
  try {
    const sb = lecturaServidor();
    const { data, error } = await sb
      .from('ciudades_contenido')
      .select('ciudad_slug')
      .eq('ciudad_slug', ciudadSlug)
      .eq('activo', true)
      .eq('idioma', locale)
      .limit(1);
    return !error && Array.isArray(data) && data.length === 0;
  } catch {
    return false;
  }
}

// ── Ciudad Catalogo (sin idioma, datos base) ─────────────────────────────

export async function getCiudadCatalogo(ciudadSlug: string) {
  const sb = lecturaServidor();
  return leerFila<any>(() =>
    sb
      .from('ciudades_catalogo')
      .select('*')
      .eq('slug', ciudadSlug)
      .maybeSingle()
  );
}

// ── Blog Posts ────────────────────────────────────────────────────────────

export async function getBlogPosts(locale: Locale) {
  try {
    const nowIso = ahoraParaCache();
    const { data, error } = await lecturaPublica
      .from('blog_posts')
      .select('slug, title, excerpt, category, published_at, featured_image, views')
      .eq('status', 'published')
      .eq('lang', locale)
      .lte('published_at', nowIso)
      .order('published_at', { ascending: false });

    if (error) return [];
    return data || [];
  } catch {
    return [];
  }
}

export async function getPopularBlogPosts(locale: Locale, limit = 5) {
  try {
    const nowIso = ahoraParaCache();
    const { data, error } = await lecturaPublica
      .from('blog_posts')
      .select('slug, title, excerpt, category, published_at, views, featured_image')
      .eq('status', 'published')
      .eq('lang', locale)
      .lte('published_at', nowIso)
      .order('views', { ascending: false })
      .limit(limit);

    if (error) return [];
    return data || [];
  } catch {
    return [];
  }
}

export async function getBlogPost(slug: string, locale: Locale) {
  const nowIso = ahoraParaCache();
  const data = await leerFila<any>(() =>
    lecturaPublica
      .from('blog_posts')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .eq('lang', locale)
      .lte('published_at', nowIso)
      .maybeSingle()
  );
  if (!data) return null;

  try {
    // El artículo puede venir de la caché: las visitas se leen aparte para no pisarlas.
    const sb = createServerSupabaseClient();
    const { data: fila } = await sb.from('blog_posts').select('id, views').eq('slug', slug).eq('lang', locale).maybeSingle();
    if (fila) await sb.from('blog_posts').update({ views: (fila.views || 0) + 1 }).eq('id', fila.id);
  } catch {
    // El contador de visitas no debe tumbar el artículo.
  }
  return data;
}

export async function getBlogPostMeta(slug: string, locale: Locale) {
  try {
    const nowIso = ahoraParaCache();
    const { data, error } = await lecturaPublica
      .from('blog_posts')
      .select('title, excerpt, category, published_at, featured_image')
      .eq('slug', slug)
      .eq('status', 'published')
      .eq('lang', locale)
      .lte('published_at', nowIso)
      .maybeSingle();
    return error || !data ? null : data;
  } catch {
    return null;
  }
}

export async function getRelatedBlogPosts(category: string, currentSlug: string, locale: Locale, limit = 2) {
  try {
    const nowIso = ahoraParaCache();
    const { data, error } = await lecturaPublica
      .from('blog_posts')
      .select('slug, title, category, featured_image')
      .eq('status', 'published')
      .eq('lang', locale)
      .eq('category', category)
      .neq('slug', currentSlug)
      .lte('published_at', nowIso)
      .limit(limit);

    if (error) return [];
    return data || [];
  } catch {
    return [];
  }
}

export async function getBlogSlugs(locale: Locale) {
  try {
    const nowIso = ahoraParaCache();
    const { data } = await lecturaPublica
      .from('blog_posts')
      .select('slug')
      .eq('status', 'published')
      .eq('lang', locale)
      .lte('published_at', nowIso);
    return data?.map(p => p.slug) || [];
  } catch {
    return [];
  }
}

// ── Translation groups ───────────────────────────────────────────────────
//
// Un grupo de traducción agrupa el mismo artículo en distintos idiomas con
// un UUID común (`translation_group_id`). Estas funciones permiten resolver
// "dame el slug del hermano de este post en idioma X" sin asumir que los
// slugs son iguales en todos los idiomas.

/**
 * Devuelve un mapa { lang → slug } con todos los hermanos publicados del
 * artículo identificado por (slug, locale). Solo posts en estado published
 * con published_at <= ahora.
 */
export async function getBlogTranslations(
  slug: string,
  locale: Locale
): Promise<Partial<Record<Locale, string>>> {
  try {
    const nowIso = ahoraParaCache();
    const { data: source, error: sourceError } = await lecturaPublica
      .from('blog_posts')
      .select('translation_group_id')
      .eq('slug', slug)
      .eq('lang', locale)
      .eq('status', 'published')
      .lte('published_at', nowIso)
      .maybeSingle();

    if (sourceError || !source?.translation_group_id) {
      // Sin grupo, el único "hermano" es el propio artículo en su idioma
      return { [locale]: slug };
    }

    const { data: siblings, error } = await lecturaPublica
      .from('blog_posts')
      .select('lang, slug')
      .eq('translation_group_id', source.translation_group_id)
      .eq('status', 'published')
      .lte('published_at', nowIso);

    if (error || !siblings) return { [locale]: slug };

    const map: Partial<Record<Locale, string>> = {};
    for (const s of siblings) {
      if (s?.lang && s?.slug) {
        map[s.lang as Locale] = s.slug as string;
      }
    }
    if (!map[locale]) map[locale] = slug;
    return map;
  } catch {
    return { [locale]: slug };
  }
}

/**
 * Versión que también devuelve borradores y archivados (para uso del admin).
 * No se debe exponer públicamente.
 */
export async function getBlogTranslationsAllStatuses(
  slug: string,
  locale: Locale
): Promise<Array<{ lang: Locale; slug: string; status: string }>> {
  try {
    const sb = createServerSupabaseClient();
    const { data: source, error: sourceError } = await sb
      .from('blog_posts')
      .select('translation_group_id')
      .eq('slug', slug)
      .eq('lang', locale)
      .single();

    if (sourceError || !source?.translation_group_id) return [];

    const { data, error } = await sb
      .from('blog_posts')
      .select('lang, slug, status')
      .eq('translation_group_id', source.translation_group_id);

    if (error || !data) return [];
    return data as Array<{ lang: Locale; slug: string; status: string }>;
  } catch {
    return [];
  }
}

// ── Landing Pages for sitemap ────────────────────────────────────────────

export async function getLandingPagesForSitemap(locale: Locale) {
  try {
    const { data, error } = await lecturaPublica
      .from('landing_pages')
      .select('slug, servicio_nombre, ciudad_nombre, meta_title')
      .eq('activo', true)
      .eq('idioma', locale)
      .order('servicio_slug')
      .order('ciudad_slug');
    if (error) return [];
    return data || [];
  } catch {
    return [];
  }
}

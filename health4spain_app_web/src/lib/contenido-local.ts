import { createServerSupabaseClient } from './supabase';
import type { Locale } from './routes';

/** Artículo del blog tal como se enseña en la página de su ciudad. */
export interface GuiaLocal {
  slug: string;
  title: string;
  excerpt: string | null;
  category: string;
  featured_image: string | null;
}

export const TEXTOS_LOCAL: Record<Locale, {
  guias: (ciudad: string) => string;
  gestoria: (ciudad: string) => string;
  recuadroTitulo: (ciudad: string) => string;
  recuadroTexto: string;
  pedirAyuda: string;
  verCiudad: (ciudad: string) => string;
}> = {
  es: {
    guias: (c) => `Guías de ${c}`,
    gestoria: (c) => `Gestoría en ${c}`,
    recuadroTitulo: (c) => `¿Lo tuyo es en ${c}?`,
    recuadroTexto: 'Cuéntanos qué necesitas y te ponemos en contacto con quien lo lleva en tu zona. El contacto no tiene coste.',
    pedirAyuda: 'Cuéntanos tu caso',
    verCiudad: (c) => `Todo sobre vivir en ${c}`,
  },
  en: {
    guias: (c) => `${c} guides`,
    gestoria: (c) => `Gestoría (admin services) in ${c}`,
    recuadroTitulo: (c) => `Sorting this out in ${c}?`,
    recuadroTexto: 'Tell us what you need and we will put you in touch with someone who handles it in your area. There is no charge for the introduction.',
    pedirAyuda: 'Tell us your case',
    verCiudad: (c) => `All about living in ${c}`,
  },
  fr: {
    guias: (c) => `Nos guides : ${c}`,
    gestoria: (c) => `Gestoría (démarches administratives) : ${c}`,
    recuadroTitulo: (c) => `Votre démarche se passe à ${c} ?`,
    recuadroTexto: 'Dites-nous ce dont vous avez besoin et nous vous mettons en contact avec la bonne personne dans votre zone. La mise en contact est sans frais.',
    pedirAyuda: 'Expliquez-nous votre cas',
    verCiudad: (c) => `Tout savoir sur la vie à ${c}`,
  },
  de: {
    guias: (c) => `Ratgeber für ${c}`,
    gestoria: (c) => `Gestoría (Behördenservice) in ${c}`,
    recuadroTitulo: (c) => `Geht es bei Ihnen um ${c}?`,
    recuadroTexto: 'Sagen Sie uns, was Sie brauchen, und wir bringen Sie mit jemandem zusammen, der das in Ihrer Gegend erledigt. Die Vermittlung kostet Sie nichts.',
    pedirAyuda: 'Schildern Sie Ihren Fall',
    verCiudad: (c) => `Alles über das Leben in ${c}`,
  },
  pt: {
    guias: (c) => `Guias de ${c}`,
    gestoria: (c) => `Gestoría (serviços administrativos) em ${c}`,
    recuadroTitulo: (c) => `O seu caso é em ${c}?`,
    recuadroTexto: 'Diga-nos do que precisa e pomo-lo em contacto com quem trata disso na sua zona. O contacto não tem custos.',
    pedirAyuda: 'Conte-nos o seu caso',
    verCiudad: (c) => `Tudo sobre viver em ${c}`,
  },
};

/** Artículos publicados de una ciudad, en el idioma de la página: primero los que solo hablan de ella. */
export async function getGuiasDeCiudad(ciudadSlug: string, locale: Locale, limite = 4): Promise<GuiaLocal[]> {
  try {
    const { data, error } = await createServerSupabaseClient()
      .from('blog_posts')
      .select('slug, title, excerpt, category, featured_image, ciudades')
      .eq('status', 'published')
      .eq('lang', locale)
      .contains('ciudades', [ciudadSlug])
      .lte('published_at', new Date().toISOString())
      .order('published_at', { ascending: false });

    if (error || !data) return [];
    return [...data].sort((a, b) => a.ciudades.length - b.ciudades.length).slice(0, limite);
  } catch {
    return [];
  }
}

/** ¿Existe la página de gestoría de esta ciudad en este idioma? */
export async function hayGestoriaEnCiudad(ciudadSlug: string, locale: Locale): Promise<boolean> {
  try {
    const { data } = await createServerSupabaseClient()
      .from('landing_pages')
      .select('slug')
      .eq('slug', `gestorias-${ciudadSlug}`)
      .eq('idioma', locale)
      .eq('activo', true)
      .maybeSingle();
    return !!data;
  } catch {
    return false;
  }
}

/** Nombres de las ciudades de un artículo, en el orden en que se asignaron. */
export async function getNombresCiudades(slugs: string[]): Promise<Array<{ slug: string; nombre: string }>> {
  if (slugs.length === 0) return [];
  try {
    const { data } = await createServerSupabaseClient()
      .from('ciudades_catalogo')
      .select('slug, nombre')
      .in('slug', slugs);
    return slugs.flatMap((s) => (data || []).filter((c) => c.slug === s));
  } catch {
    return [];
  }
}

/** Servicio que se deja elegido en la solicitud según el tema del artículo; undefined si no está claro. */
export function servicioDelArticulo(slug: string): 'gestorias' | 'seguros' | undefined {
  if (/(^|-)(nie|tie|empadron|gestor|autonom|self-employed|selbststaendig|independant)/.test(slug)) return 'gestorias';
  if (/(^|-)(seguro|insurance|assurance|versicherung|krankenversicherung)/.test(slug)) return 'seguros';
  return undefined;
}

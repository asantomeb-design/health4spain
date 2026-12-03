import Link from 'next/link';
import { Metadata } from 'next';
import { getBlogPosts as fetchBlogPosts, getPopularBlogPosts } from '@/lib/data';
import { getDictionary } from '@/lib/dictionaries';
import type { Locale } from '@/lib/routes';
import { buildAlternates } from '@/lib/seo';
import BlogSearch from '@/components/BlogSearch';

const LOCALE: Locale = 'es';
const t = getDictionary(LOCALE);

// Sin cache ISR: permite que los posts programados a futuro
// y las retro-publicaciones se reflejen al instante en el público.
export const revalidate = 0;

export const metadata: Metadata = {
  title: t.blog.metaTitle,
  description: t.blog.metaDesc,
  alternates: buildAlternates(LOCALE, '/blog'),
};

// Colores por categoría
const categoryColors: Record<string, string> = {
  'guias-ciudad': 'bg-blue-500',
  'procedimientos': 'bg-purple-500',
  'salud': 'bg-green-500',
  'finanzas': 'bg-orange-500',
  'vida-espana': 'bg-pink-500',
};

// Imágenes por categoría
const categoryImages: Record<string, string> = {
  'guias-ciudad': '/blog/categoria-guias-ciudad.webp',
  'procedimientos': '/blog/categoria-procedimientos.webp',
  'salud': '/blog/categoria-salud.webp',
  'finanzas': '/blog/categoria-finanzas.webp',
  'vida-espana': '/blog/categoria-vida-espana.webp',
};

interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  published_at: string;
  featured_image?: string;
  views?: number;
}

export default async function BlogPage() {
  const posts = await fetchBlogPosts(LOCALE) as BlogPost[];
  const popularPosts = await getPopularBlogPosts(LOCALE) as BlogPost[];

  const categories = Array.from(new Set(posts.map(p => p.category)));

  return (
    <>
      {/* HEADER */}
      <section className="section-blue-dark">
        <div className="container-base">
          <h1 className="text-white mb-4">
            Blog
          </h1>
          <p className="text-xl text-white/90 max-w-2xl">
            Guías, consejos y recursos para vivir en España
          </p>
        </div>
      </section>

      {/* CONTENIDO PRINCIPAL */}
      <section className="section-alt">
        <div className="container-base">
          {posts.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">No hay artículos publicados.</p>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Más Leídos — se mantiene igual, encima del buscador */}
              {popularPosts.length > 0 && (
                <div className="bg-white border border-gray-200 p-6 max-w-6xl mx-auto">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.364 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.364-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                    Más Leídos
                  </h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    {popularPosts.map((post, index) => (
                      <Link
                        key={post.slug}
                        href={`/es/blog/${post.slug}`}
                        className="group flex gap-3 items-start"
                      >
                        {/* 03/12/2026 (Taller, B1): bg-accent + text-white en hover daba
                            ~2,6:1 de contraste (el cian #00AEDB es demasiado claro para
                            texto blanco). accent-50/accent-700 da 4,61:1, ≥4,5:1 exigido. */}
                        <span className="flex-shrink-0 w-7 h-7 bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600 group-hover:bg-accent-50 group-hover:text-accent-700 transition-colors">
                          {index + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-gray-900 group-hover:text-accent transition-colors line-clamp-2">
                            {post.title}
                          </h4>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                            <span className="uppercase">{t.blog.categoryLabels[post.category] || post.category}</span>
                            {post.views && post.views > 0 && (
                              <>
                                <span>•</span>
                                <span>{post.views} vistas</span>
                              </>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Buscador + categorías que sí filtran + grid de resultados —
                  02/12/2026 (fase 5 roadmap): migrado del home antiguo, que
                  tenía buscador real (#blogSearch) y esta página no. */}
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6 max-w-6xl mx-auto text-center">Todos los artículos</h2>
                <BlogSearch
                  posts={posts}
                  categories={categories}
                  categoryLabels={t.blog.categoryLabels}
                  categoryColors={categoryColors}
                  categoryImages={categoryImages}
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

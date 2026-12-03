'use client';

// 02/12/2026 (fase 5 roadmap): el buscador del blog vivía en el home antiguo
// (ItinerarioClient + app.js, #blogSearch) filtrando sobre un array ya
// cargado en el cliente — aquí migramos la misma idea (filtro en cliente,
// sin red) a /es/blog, que hoy no tenía buscador y cuyos botones de
// categoría eran decorativos (sin onClick). Reutiliza el Tailwind propio de
// esta página, cero clases de itinerario/styles.css: /es/blog no usa ese
// sistema visual y mezclar los dos aquí sería romper "un acento, un sistema
// por pantalla".
import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  published_at: string;
  featured_image?: string;
  views?: number;
}

export default function BlogSearch({
  posts,
  categories,
  categoryLabels,
  categoryColors,
  categoryImages,
}: {
  posts: BlogPost[];
  categories: string[];
  categoryLabels: Record<string, string>;
  categoryColors: Record<string, string>;
  categoryImages: Record<string, string>;
}) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);

  const filtrados = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return posts.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (!qq) return true;
      const label = (categoryLabels[p.category] || p.category).toLowerCase();
      return (
        p.title.toLowerCase().includes(qq) ||
        p.excerpt.toLowerCase().includes(qq) ||
        label.includes(qq)
      );
    });
  }, [posts, q, cat, categoryLabels]);

  return (
    <>
      {/* Buscador */}
      <div className="relative max-w-2xl mx-auto mb-8">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="buscar: ej. NIE en Murcia, visa no lucrativa, seguro estudiante…"
          aria-label="buscar en el blog"
          className="w-full min-h-[44px] pl-11 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
        />
      </div>

      {/* Categorías — ahora sí filtran */}
      <div className="bg-white border border-gray-200 p-6 max-w-6xl mx-auto mb-8">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Categorías</h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCat(null)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${cat === null ? 'bg-secondary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            Todas ({posts.length})
          </button>
          {categories.map((c) => {
            const count = posts.filter((p) => p.category === c).length;
            const activo = cat === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCat(activo ? null : c)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activo ? 'bg-secondary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                {categoryLabels[c] || c} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Resultados */}
      {filtrados.length === 0 ? (
        <div className="text-center py-16 max-w-6xl mx-auto">
          <p className="text-gray-500 text-lg">
            nada con &quot;{q}&quot;{cat ? ` en ${categoryLabels[cat] || cat}` : ''} — prueba con otro término.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {filtrados.map((post) => {
            const imageUrl = post.featured_image || categoryImages[post.category] || categoryImages['vida-espana'];
            const categoryLabel = categoryLabels[post.category] || post.category;
            return (
              <article key={post.slug} className="group bg-white border border-gray-200 overflow-hidden hover:border-gray-300 transition-colors">
                <div className="relative h-40 overflow-hidden">
                  <Image src={imageUrl} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                  <span className={`absolute top-3 left-3 ${categoryColors[post.category] || 'bg-secondary'} text-white px-2 py-1 text-xs uppercase tracking-wider font-semibold`}>
                    {categoryLabel}
                  </span>
                </div>
                <div className="p-4">
                  <time className="text-xs text-gray-500 mb-1 block">
                    {new Date(post.published_at).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </time>
                  <h2 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-accent transition-colors line-clamp-2">
                    <Link href={`/es/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p className="text-gray-600 text-sm mb-2 line-clamp-2">{post.excerpt}</p>
                  <Link href={`/es/blog/${post.slug}`} className="inline-flex items-center gap-1 text-sm text-accent font-medium hover:gap-2 transition-all border-b-2 border-accent">
                    Leer más
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

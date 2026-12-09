import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Metadata } from 'next';
import { supabase } from '@/lib/supabase';
import { getBlogTranslations } from '@/lib/data';
import { getDictionary } from '@/lib/dictionaries';
import type { Locale } from '@/lib/routes';
import { buildBlogAlternates, buildOpenGraph, buildTwitter, blogPostingJsonLd, JsonLd, resolveBlogImage } from '@/lib/seo';

const locale: Locale = 'pt';
const t = getDictionary(locale);

// Sin cache ISR: los posts programados aparecen al instante en cuanto llega su fecha.
export const revalidate = 0;

export async function generateStaticParams() {
  const { getBlogSlugs } = await import('@/lib/data');
  const slugs = await getBlogSlugs(locale);
  return slugs.map((slug) => ({ slug }));
}

async function getBlogPost(slug: string) {
  const { data, error } = await supabase.from('blog_posts').select('*').eq('slug', slug).eq('status', 'published').eq('lang', 'pt').single();
  if (error || !data) return null;
  await supabase.from('blog_posts').update({ views: (data.views || 0) + 1 }).eq('slug', slug);
  return data;
}

async function getRelatedPosts(category: string, currentSlug: string) {
  const { data } = await supabase.from('blog_posts').select('slug, title, category, featured_image').eq('status', 'published').eq('lang', 'pt').eq('category', category).neq('slug', currentSlug).limit(2);
  return data || [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await supabase.from('blog_posts').select('title, excerpt, category, published_at, featured_image').eq('slug', slug).eq('status', 'published').eq('lang', 'pt').single();
  if (!data) return { title: t.blog.articleNotFound };
  
  const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.health4spain.com';
  const description = data.excerpt?.slice(0, 155) || '';
  const ogImage = resolveBlogImage(data.featured_image, data.category);
  const siblings = await getBlogTranslations(slug, locale);

  return {
    title: { absolute: `${data.title} | Health4Spain Blog` },
    description,
    alternates: buildBlogAlternates(locale, siblings),
    openGraph: buildOpenGraph(locale, {
      title: data.title,
      description,
      url: `${BASE}/${locale}/blog/${slug}`,
      type: 'article',
      publishedTime: data.published_at,
      image: ogImage,
    }),
    twitter: buildTwitter({
      title: data.title,
      description,
      image: ogImage,
    }),
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();

  const relatedPosts = await getRelatedPosts(post.category, post.slug);
  const categoryLabel = t.blog.categoryLabels[post.category] || post.category;

  const blogJsonLd = blogPostingJsonLd({
    title: post.title,
    description: post.excerpt,
    url: `/${locale}/blog/${post.slug}`,
    image: resolveBlogImage(post.featured_image, post.category),
    publishedAt: post.published_at,
    author: post.author_name || 'Health4Spain',
    locale: locale,
  });

  return (
    <>
      <JsonLd data={blogJsonLd} />
      <article className="section">
      <div className="container-narrow">
        <nav className="mb-8 flex items-center gap-2 text-sm text-gray-500">
          <Link href="/pt" className="hover:text-accent">{t.common.home}</Link><span>/</span>
          <Link href="/pt/blog" className="hover:text-accent">{t.blog.title}</Link><span>/</span>
          <span className="text-gray-900">{categoryLabel}</span>
        </nav>
        <div className="flex items-center gap-4 mb-6">
          <span className="uppercase text-[0.8rem] text-accent tracking-wider font-semibold">{categoryLabel}</span>
          <span className="text-gray-400">•</span>
          <span className="text-[0.9rem] text-gray-500">{post.views || 0} {t.blog.views}</span>
        </div>
        <h1 className="leading-[1.2] mb-6">{post.title}</h1>
        <p className="text-[1.3rem] text-gray-600 leading-relaxed mb-8 border-l-4 border-accent pl-6">{post.excerpt}</p>
        <div className="flex items-center gap-4 mb-12 pb-8 border-b border-gray-200">
          <div className="w-12 h-12 bg-[#2C3F91] flex items-center justify-center text-white font-bold">H4S</div>
          <div><div className="font-semibold">{post.author_name || 'Health4Spain Team'}</div><div className="text-sm text-gray-500">{t.blog.editorialTeam}</div></div>
        </div>
      </div>
      <div className="container-narrow">
        <div className="prose prose-lg max-w-none blog-article-content" dangerouslySetInnerHTML={{ __html: post.content }} />
        <div className="mt-16 p-10 bg-gray-50 border-l-4 border-accent">
          <h3 className="text-2xl font-bold mb-4">{t.blog.needHelp}</h3>
          <p className="text-gray-600 mb-6 leading-relaxed">{t.blog.needHelpDesc}</p>
          <Link href="/pt/solicitar" className="btn-minimal-lg">{t.blog.talkToExpert}</Link>
        </div>
        {relatedPosts.length > 0 && (
          <div className="mt-20 pt-12 border-t border-gray-200">
            <h3 className="text-2xl font-bold mb-8">{t.blog.relatedArticles}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {relatedPosts.map((rp: any) => (
                <Link key={rp.slug} href={`/pt/blog/${rp.slug}`} className="group">
                  <div className="text-xs uppercase text-accent font-semibold mb-2">{t.blog.categoryLabels[rp.category] || rp.category}</div>
                  <h4 className="text-lg font-semibold group-hover:text-accent transition-colors">{rp.title}</h4>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
    </>
  );
}

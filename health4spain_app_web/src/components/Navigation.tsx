'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { LOGO_PATHS } from '@/lib/constants';
import { ROUTES, type Locale } from '@/lib/routes';
import { getDictionary } from '@/lib/dictionaries';
import { BLOG_ARTICLE_PATH_RE, hrefForLocaleSwitch } from '@/lib/blog-locale-switch';

// 04/12/2026 (Adol: "no me pongas las banderitas en los idiomas, por
// Dios"): una bandera es un país, no un idioma (el español no es solo de
// España...) — se quita el emoji flag, el selector va solo con el código.
const LANGUAGES = [
  { code: 'es' as Locale, label: 'ES' },
  { code: 'en' as Locale, label: 'EN' },
  { code: 'de' as Locale, label: 'DE' },
  { code: 'fr' as Locale, label: 'FR' },
  { code: 'pt' as Locale, label: 'PT' },
];

const SOCIAL_LINKS = [
  { name: 'LinkedIn', href: 'https://linkedin.com/company/health4spain' },
  { name: 'Facebook', href: 'https://facebook.com/health4spain' },
  // cuenta real confirmada: @health4spain.es (el handle "health4spain" sin
  // ".es" no existe/no carga)
  { name: 'Instagram', href: 'https://instagram.com/health4spain.es' },
  { name: 'Twitter', href: 'https://twitter.com/health4spain' },
];

function getNavLinks(locale: Locale) {
  const t = getDictionary(locale);
  const r = ROUTES[locale];
  return [
    { href: `/${locale}`, label: t.nav.home, exact: true },
    { href: `/${locale}/${r.destinations}`, label: t.nav.destinations },
    { href: `/${locale}/${r.services}`, label: t.nav.services },
    { href: `/${locale}/${r.about}`, label: t.nav.about },
    { href: `/${locale}/${r.blog}`, label: t.nav.blog },
  ];
}

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const [blogTranslations, setBlogTranslations] = useState<Partial<Record<Locale, string>> | null>(null);

  const currentLang = (pathname.split('/')[1] || 'es') as Locale;
  const t = getDictionary(currentLang);
  const navLinks = getNavLinks(currentLang);

  useEffect(() => {
    const match = pathname.match(BLOG_ARTICLE_PATH_RE);
    if (!match) {
      setBlogTranslations(null);
      return;
    }
    const [, lang, slug] = match;
    let cancelled = false;
    fetch(`/api/blog/translations?slug=${encodeURIComponent(slug)}&lang=${lang}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (cancelled || !json?.success) return;
        setBlogTranslations(json.data || null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const switchLanguage = (langCode: Locale) =>
    hrefForLocaleSwitch(pathname, currentLang, langCode, blogTranslations);

  const isActive = (href: string, exact = false) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  useEffect(() => { setIsMenuOpen(false); }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isMenuOpen]);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-20">
            <Link href={`/${currentLang}`} className="flex items-center">
              <Image src={LOGO_PATHS.siglas} alt="H4S - Health4Spain" height={80} width={160} className="max-h-11 w-auto h-auto" priority fetchPriority="high" />
            </Link>

            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href} className={`text-base font-medium transition-colors hover:text-accent ${isActive(link.href, link.exact) ? 'text-secondary' : 'text-gray-700'}`}>
                  {link.label}
                </Link>
              ))}

              {/* 03/12/2026 (Taller, C1+C3): color suelto fuera de :root (ya
                  token secondary) y objetivo táctil < 44 px (px-2 py-1 ≈ 24 px) */}
              <div className="flex items-center gap-1 border-l border-gray-300 pl-6">
                {LANGUAGES.map((lang) => (
                  <Link key={lang.code} href={switchLanguage(lang.code)} className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded text-xs font-semibold uppercase transition-colors ${currentLang === lang.code ? 'bg-secondary text-white' : 'text-gray-600 hover:bg-gray-100'}`} title={lang.label}>
                    {lang.label}
                  </Link>
                ))}
              </div>

              {/* 03/12/2026 (Taller, B1): hover:bg-[#00AEDB] con texto blanco daba
                  ~2,6:1 — bg-accent-700 (#007a9a) con blanco da 4,94:1, ≥4,5:1 */}
              <Link href={`/${currentLang}/${ROUTES[currentLang].contact}`} className="bg-secondary text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-accent-700 transition-all shadow-md hover:shadow-lg">
                {t.nav.contact}
              </Link>
            </nav>

            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2.5 text-gray-700 hover:text-accent transition-colors" aria-label="Menu">
              {isMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="h-20" />

      {isMenuOpen && (
        <div className="fixed inset-0 z-[999] md:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />
          <div className="absolute top-0 bottom-0 right-0 w-full max-w-sm bg-white shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <Image src={LOGO_PATHS.siglas} alt="H4S" height={64} width={128} className="max-h-10 w-auto h-auto" />
              {/* 03/12/2026 (Taller, C3): p-2 + icono 24px = 40px, < 44px */}
              <button onClick={() => setIsMenuOpen(false)} className="min-h-[44px] min-w-[44px] flex items-center justify-center text-gray-500 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <nav className="p-6 space-y-1">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href} className={`block px-4 py-3 rounded-lg text-base font-medium transition-all ${isActive(link.href, link.exact) ? 'bg-gray-100 text-secondary' : 'text-gray-700 hover:bg-gray-50 hover:text-accent'}`}>
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="px-6 pb-6 space-y-3">
              {/* 03/12/2026 (Taller, B1): ver nota equivalente del CTA de escritorio */}
              <Link href={`/${currentLang}/${ROUTES[currentLang].contact}`} className="block w-full bg-secondary text-white text-center px-6 py-4 rounded-lg font-semibold text-base hover:bg-accent-700 transition-colors shadow-md">
                {t.nav.contact}
              </Link>
            </div>

            <div className="px-6 pb-6 border-t border-gray-200 pt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">{t.nav.language}</p>
              <div className="grid grid-cols-5 gap-2">
                {LANGUAGES.map((lang) => (
                  <Link key={lang.code} href={switchLanguage(lang.code)} className={`flex items-center justify-center px-3 py-3 rounded-lg text-sm font-semibold uppercase transition-colors ${currentLang === lang.code ? 'bg-secondary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                    {lang.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="px-6 pb-8 border-t border-gray-200 pt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-4">{t.nav.followUs}</p>
              <div className="flex gap-3">
                {/* 03/12/2026 (Taller, B1+C3): hover:bg-[#00AEDB] + texto blanco
                    daba ~2,6:1 — bg-secondary pasa a 9,43:1. px-3 py-2.5 con una
                    sola línea de texto quedaba en ~36px, bajo el objetivo de 44px. */}
                {SOCIAL_LINKS.map((social) => (
                  <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" className="flex-1 min-h-[44px] flex items-center justify-center text-center px-3 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium hover:bg-secondary hover:text-white transition-colors">
                    {social.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

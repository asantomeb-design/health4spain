'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/lib/routes';
import { BLOG_ARTICLE_PATH_RE, hrefForLocaleSwitch } from '@/lib/blog-locale-switch';

// 04/12/2026 (Adol: "no me pongas las banderitas en los idiomas, por Dios"):
// una bandera es un país, no un idioma (el español no es solo de España, el
// francés no es solo de Francia...) — se quita el emoji flag por completo,
// el selector va solo con el código/nombre del idioma.
const languages: { code: Locale; name: string }[] = [
  { code: 'es', name: 'Español' },
  { code: 'en', name: 'English' },
  { code: 'de', name: 'Deutsch' },
  { code: 'fr', name: 'Français' },
  { code: 'pt', name: 'Português' },
];

export default function LanguageSwitcher() {
  const pathname = usePathname();
  const [blogTranslations, setBlogTranslations] = useState<Partial<Record<Locale, string>> | null>(null);

  const currentLocale = (pathname.split('/')[1] || 'es') as Locale;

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

  const getLocalizedPath = (newLocale: Locale) =>
    hrefForLocaleSwitch(pathname, currentLocale, newLocale, blogTranslations);

  return (
    <div className="relative group">
      <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded hover:border-accent transition-colors">
        <span className="uppercase text-sm font-semibold">{currentLocale}</span>
        <span className="text-sm">▼</span>
      </button>
      
      <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
        {languages.map((lang) => (
          <Link
            key={lang.code}
            href={getLocalizedPath(lang.code)}
            className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 no-underline transition-colors ${
              currentLocale === lang.code ? 'bg-gray-100' : ''
            }`}
          >
            <span className="text-gray-700 font-medium">{lang.name}</span>
            {currentLocale === lang.code && (
              <span className="ml-auto text-accent">✓</span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}

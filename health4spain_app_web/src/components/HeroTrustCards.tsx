import Link from 'next/link';
import { getDictionary } from '@/lib/dictionaries';
import { ROUTES, type Locale } from '@/lib/routes';

// Columna derecha del hero de Servicios (09/12/2026, decisión de Adol): el
// hero quedaba con un hueco vacío a la derecha. Reutiliza las tarjetas de
// confianza de la portada (.hero-pair-info + a.trust-card), sin CSS nuevo.
const PRIVACY_LABEL: Record<Locale, string> = {
  es: 'Datos protegidos (RGPD)',
  en: 'Your data protected (GDPR)',
  fr: 'Données protégées (RGPD)',
  de: 'Daten geschützt (DSGVO)',
  pt: 'Dados protegidos (RGPD)',
};

export default function HeroTrustCards({ locale, requestHref }: { locale: Locale; requestHref: string }) {
  const t = getDictionary(locale);
  const r = ROUTES[locale];
  const cards = [
    {
      href: requestHref,
      label: t.servicesPage.response24h,
      icon: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></>,
    },
    {
      href: requestHref,
      label: t.servicesPage.noCommitment,
      icon: <><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m9 12 2 2 4-4" /></>,
    },
    {
      href: `/${locale}/${r.privacy}`,
      label: PRIVACY_LABEL[locale],
      icon: <><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
    },
  ];
  return (
    <aside className="hero-pair-info" style={{ alignSelf: 'center' }}>
      <div className="trust-strip--cards">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="trust-card">
            <span className="tc-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{c.icon}</svg>
            </span>
            <span className="tc-label">{c.label}</span>
          </Link>
        ))}
      </div>
    </aside>
  );
}

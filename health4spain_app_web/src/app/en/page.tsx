import Link from 'next/link';
import { Metadata } from 'next';
import { organizationJsonLd, websiteJsonLd, JsonLd, buildAlternates } from '@/lib/seo';
import { ROUTES, type Locale } from '@/lib/routes';
import AnimatedStat from '@/components/AnimatedStat';

const LOCALE: Locale = 'en';
const r = ROUTES[LOCALE];

// 04/12/2026 (Taller): migración de la home EN al mismo patrón que /es/
// desde el 02/12 (fase 4 del roadmap de migración opción A) — hero + UN
// solo CTA hacia /en/route, sin el grid de servicios/audiencias ni las
// listas de ciudades a mano de la versión "marketplace" anterior. El cierre
// en azul prioriza el seguro de salud a propósito (negocio directo vía
// ASISA/Claudia): es lo único que la web resuelve ella misma, todo lo demás
// se cualifica y deriva desde /route.
export const metadata: Metadata = {
  title: 'Your route to Spain: visa, insurance, kit',
  description:
    "Spain granted 108,253 study-residence permits in 2025 (OPI). Tell us why you're coming and we'll show your full route: visa, health insurance and arrival kit.",
  keywords: 'spain visa route, health insurance for visa, spain arrival kit, spain residency foreigners',
  alternates: buildAlternates(LOCALE, ''),
};

export default function HomePage() {
  return (
    <div id="itin-root">
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={websiteJsonLd(LOCALE)} />
      <link rel="stylesheet" href="/itinerario/styles.css" />

      <section className="hero">
        <div className="container">
          <div className="hero-copy">
            <h1>where you're from. where you'll stay.</h1>
            <p className="lead">
              Health4Spain is your route to settling in Spain: visa, health insurance and arrival kit, in one place.
              Tell us why you're coming and we'll show you the full route, step by step —
              and we only step in where we genuinely solve something: your health insurance.
            </p>
            <div className="hero-ctas">
              <Link href={`/${LOCALE}/${r.route}`} className="btn">see my route →</Link>
            </div>
            <div className="ph-row hero-pair">
              <div className="hero-pair-info">
                <Link href={`/${LOCALE}/${r.route}#carpetaBox`} className="jump-card">
                  <span className="jc-ico">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" /></svg>
                  </span>
                  <span className="jc-tt">your folder</span>
                  <span className="jc-ds">track your case step by step — direct access</span>
                </Link>
                <div className="trust-strip trust-strip--cards">
                  <Link href={`/${LOCALE}/${r.services}`} className="trust-card">
                    <span className="tc-ico">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m9 12 2 2 4-4" /></svg>
                    </span>
                    <span className="tc-label">verified partner network</span>
                  </Link>
                  <Link href={`/${LOCALE}/${r.request}`} className="trust-card">
                    <span className="tc-ico">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
                    </span>
                    <span className="tc-label">reply within 24 business hours</span>
                  </Link>
                  <Link href={`/${LOCALE}/${r.privacy}`} className="trust-card">
                    <span className="tc-ico">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
                    </span>
                    <span className="tc-label">your data, protected (GDPR)</span>
                  </Link>
                </div>
              </div>
              <div className="reel-embed featured reel-embed--paired">
                <video className="reel-video" autoPlay muted loop playsInline aria-hidden="true">
                  <source src="/itinerario/hero-reel-visado.mp4" type="video/mp4" />
                </video>
              </div>
            </div>
            <div className="stat-strip">
              <div className="stat">
                <div className="num"><AnimatedStat value={108253} /></div>
                <div className="lbl">study-residence permits granted in Spain in 2025</div>
                <div className="src">source: Spanish Permanent Immigration Observatory (OPI), 06/07/2026</div>
              </div>
              <div className="stat">
                <div className="num"><AnimatedStat value={94465} /></div>
                <div className="lbl">people with a valid study permit as of 30/06/2026</div>
                <div className="src">source: OPI</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-blue text-center">
        <div className="container" style={{ maxWidth: '34rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>the insurance is handled by an agent</h2>
          <p className="lead" style={{ color: 'rgba(255,255,255,0.8)', margin: '0 auto 1.5rem' }}>
            of the whole route, health insurance is the only part we handle ourselves — no cost to get in touch, reply within 24h.
          </p>
          <Link href={`/${LOCALE}/${r.route}`} className="btn-outline-white">start my route →</Link>
        </div>
      </section>
    </div>
  );
}

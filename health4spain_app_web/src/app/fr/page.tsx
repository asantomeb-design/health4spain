import Link from 'next/link';
import { Metadata } from 'next';
import { organizationJsonLd, websiteJsonLd, JsonLd, buildAlternates } from '@/lib/seo';
import { ROUTES, type Locale } from '@/lib/routes';
import AnimatedStat from '@/components/AnimatedStat';

const LOCALE: Locale = 'fr';
const r = ROUTES[LOCALE];

// 04/12/2026 (Taller): migración de la home FR al mismo patrón que /es/
// desde el 02/12 (fase 4 del roadmap de migración opción A) — hero + UN
// solo CTA hacia /fr/route, sin el grid de servicios/audiencias ni las
// listas de ciudades a mano de la versión "marketplace" anterior. El cierre
// en azul prioriza el seguro de salud a propósito (negocio directo vía
// ASISA/Claudia): es lo único que la web resuelve ella misma, todo lo demás
// se cualifica y deriva desde /route.
export const metadata: Metadata = {
  title: "Ta route vers l'Espagne : visa, assurance, kit",
  description:
    "L'Espagne a accordé 108 253 autorisations d'études en 2025 (OPI). Dis-nous pourquoi tu viens, on te montre la route : visa, assurance santé et kit d'arrivée.",
  keywords: "itinéraire visa espagne, assurance santé pour visa, kit d'arrivée espagne, résidence espagne étrangers",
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
            <h1>d'où tu viens. où tu t'installes.</h1>
            <p className="lead">
              Health4Spain est la voie pour t'installer en Espagne : visa, assurance santé et kit d'arrivée, en un seul endroit.
              Dis-nous pourquoi tu viens et on te montre tout le parcours, étape par étape —
              et on n'intervient que là où on résout vraiment quelque chose : ton assurance santé.
            </p>
            <div className="hero-ctas">
              <Link href={`/${LOCALE}/${r.route}`} className="btn">voir mon parcours →</Link>
            </div>
            <div className="ph-row hero-pair">
              <div className="hero-pair-info">
                <Link href={`/${LOCALE}/${r.route}#carpetaBox`} className="jump-card">
                  <span className="jc-ico">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" /></svg>
                  </span>
                  <span className="jc-tt">ton dossier</span>
                  <span className="jc-ds">suis ton dossier étape par étape — accès direct</span>
                </Link>
                <div className="trust-strip trust-strip--cards">
                  <Link href={`/${LOCALE}/${r.services}`} className="trust-card">
                    <span className="tc-ico">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m9 12 2 2 4-4" /></svg>
                    </span>
                    <span className="tc-label">réseau de partenaires vérifié</span>
                  </Link>
                  <Link href={`/${LOCALE}/${r.request}`} className="trust-card">
                    <span className="tc-ico">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
                    </span>
                    <span className="tc-label">réponse en moins de 24h ouvrées</span>
                  </Link>
                  <Link href={`/${LOCALE}/${r.privacy}`} className="trust-card">
                    <span className="tc-ico">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
                    </span>
                    <span className="tc-label">tes données, protégées (RGPD)</span>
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
                <div className="lbl">autorisations de séjour pour études en Espagne en 2025</div>
                <div className="src">source : Observatoire Permanent de l'Immigration (OPI), 06/07/2026</div>
              </div>
              <div className="stat">
                <div className="num"><AnimatedStat value={94465} /></div>
                <div className="lbl">personnes avec autorisation d'études en vigueur au 30/06/2026</div>
                <div className="src">source : OPI</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-blue text-center">
        <div className="container" style={{ maxWidth: '34rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>l'assurance, c'est un agent qui s'en occupe</h2>
          <p className="lead" style={{ color: 'rgba(255,255,255,0.8)', margin: '0 auto 1.5rem' }}>
            de tout le parcours, l'assurance santé est la seule chose que nous gérons nous-mêmes — sans coût pour le contact, réponse en 24h.
          </p>
          <Link href={`/${LOCALE}/${r.route}`} className="btn-outline-white">commencer mon parcours →</Link>
        </div>
      </section>
    </div>
  );
}

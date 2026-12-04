import Link from 'next/link';
import { Metadata } from 'next';
import { organizationJsonLd, websiteJsonLd, JsonLd, buildAlternates } from '@/lib/seo';
import { ROUTES, type Locale } from '@/lib/routes';
import AnimatedStat from '@/components/AnimatedStat';

const LOCALE: Locale = 'de';
const r = ROUTES[LOCALE];

// 04/12/2026 (Taller): migración de la home DE al mismo patrón que /es/
// desde el 02/12 (fase 4 del roadmap de migración opción A) — hero + UN
// solo CTA hacia /de/route, sin el grid de servicios/audiencias ni las
// listas de ciudades a mano de la versión "marketplace" anterior. El cierre
// en azul prioriza el seguro de salud a propósito (negocio directo vía
// ASISA/Claudia): es lo único que la web resuelve ella misma, todo lo demás
// se cualifica y deriva desde /route.
export const metadata: Metadata = {
  title: 'Deine Route nach Spanien: Visum, Versicherung, Kit',
  description:
    'Spanien erteilte 2025 108.253 Studienaufenthaltserlaubnisse (OPI). Sag uns, warum du kommst — wir zeigen deine Route: Visum, Versicherung und Ankunfts-Kit.',
  keywords: 'spanien visum route, krankenversicherung für visum, spanien ankunfts-kit, aufenthalt spanien ausländer',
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
            <h1>woher du kommst. wo du bleibst.</h1>
            <p className="lead">
              Health4Spain ist dein Weg zum Leben in Spanien: Visum, Krankenversicherung und Ankunfts-Kit, an einem Ort.
              Sag uns, warum du kommst, und wir zeigen dir die komplette Route, Schritt für Schritt —
              und wir übernehmen nur das, was wir wirklich lösen: deine Krankenversicherung.
            </p>
            <div className="hero-ctas">
              <Link href={`/${LOCALE}/${r.route}`} className="btn">meine Route ansehen →</Link>
            </div>
            <div className="ph-row hero-pair">
              <div className="hero-pair-info">
                <Link href={`/${LOCALE}/${r.route}#carpetaBox`} className="jump-card">
                  <span className="jc-ico">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" /></svg>
                  </span>
                  <span className="jc-tt">deine Akte</span>
                  <span className="jc-ds">verfolge deinen Vorgang Schritt für Schritt — direkter Zugang</span>
                </Link>
                <div className="trust-strip trust-strip--cards">
                  <Link href={`/${LOCALE}/${r.services}`} className="trust-card">
                    <span className="tc-ico">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m9 12 2 2 4-4" /></svg>
                    </span>
                    <span className="tc-label">geprüftes Partnernetzwerk</span>
                  </Link>
                  <Link href={`/${LOCALE}/${r.request}`} className="trust-card">
                    <span className="tc-ico">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
                    </span>
                    <span className="tc-label">Antwort innerhalb von 24 Werkstunden</span>
                  </Link>
                  <Link href={`/${LOCALE}/${r.privacy}`} className="trust-card">
                    <span className="tc-ico">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
                    </span>
                    <span className="tc-label">deine Daten, geschützt (DSGVO)</span>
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
                <div className="lbl">Aufenthaltserlaubnisse zu Studienzwecken in Spanien 2025</div>
                <div className="src">Quelle: Ständiges Migrationsobservatorium (OPI), 06.07.2026</div>
              </div>
              <div className="stat">
                <div className="num"><AnimatedStat value={94465} /></div>
                <div className="lbl">Personen mit gültiger Studienerlaubnis zum 30.06.2026</div>
                <div className="src">Quelle: OPI</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-blue text-center">
        <div className="container" style={{ maxWidth: '34rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>die Versicherung übernimmt ein Berater für dich</h2>
          <p className="lead" style={{ color: 'rgba(255,255,255,0.8)', margin: '0 auto 1.5rem' }}>
            von der ganzen Route übernehmen wir nur die Krankenversicherung selbst — kostenloser Kontakt, Antwort innerhalb von 24h.
          </p>
          <Link href={`/${LOCALE}/${r.route}`} className="btn-outline-white">meine Route starten →</Link>
        </div>
      </section>
    </div>
  );
}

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
//
// 04/12/2026 (Adol, Taller): mismo rediseño visual que /es/ (hero + cifras,
// maqueta https://claude.ai/artifact/MMVNKJBcsNRAyoWSPmDcPm), copy traducido.
// Mismo contenido real: H1, lead, los 3 puntos de confianza y el CTA de
// cierre sin cambios de fondo. Vídeo 16:9 compartido con ES
// (hero-reel-visado-16x9.mp4); el original 9:16 sigue vivo para
// /es/itinerario, que lo sigue usando. Cifras con AnimatedStat, con la
// general de residencia (OPI/Moncloa) delante de las dos de estudios.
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

      <section className="home-hero">
        <div className="home-hero-grid">
          <div className="home-hero-copy">
            <div className="home-eyebrow">Visum, Versicherung und Ankunfts-Kit</div>
            <h1>woher du kommst.<br />wo du <em style={{ color: 'var(--color-accent)', fontStyle: 'normal' }}>bleibst</em>.</h1>
            <p className="lead">
              Health4Spain ist dein Weg zum Leben in Spanien: Visum, Krankenversicherung und Ankunfts-Kit, an einem Ort.
              Sag uns, warum du kommst, und wir zeigen dir die komplette Route, Schritt für Schritt —
              und wir übernehmen nur das, was wir wirklich lösen: deine Krankenversicherung.
            </p>
            <div className="home-hero-cta">
              <Link href={`/${LOCALE}/${r.route}`} className="btn">
                Meine Route ansehen
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1.1rem', height: '1.1rem', marginLeft: '.5rem', verticalAlign: '-2px' }}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
            </div>
            <nav className="home-waylist" aria-label="Vertrauenslinks">
              <Link href={`/${LOCALE}/${r.route}#carpetaBox`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" /></svg>
                deine Akte
              </Link>
              <Link href={`/${LOCALE}/${r.services}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m9 12 2 2 4-4" /></svg>
                geprüftes Partnernetzwerk
              </Link>
              <Link href={`/${LOCALE}/${r.request}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
                Antwort in &lt;24 Werkstunden
              </Link>
              <Link href={`/${LOCALE}/${r.privacy}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
                Daten geschützt (DSGVO)
              </Link>
            </nav>
          </div>
          <div className="home-video-wrap">
            <video autoPlay muted loop playsInline aria-hidden="true">
              <source src="/itinerario/hero-reel-visado-16x9.mp4" type="video/mp4" />
            </video>
            <div className="home-video-tab"><span className="dot" />heute bereiten Tausende Menschen ihr Visum vor</div>
          </div>
        </div>
      </section>

      <section className="home-stats">
        <div className="container">
          <div className="home-stat-row">
            <div className="home-stat-label">
              <span className="tt">Ausländer mit gültigem Aufenthaltstitel in Spanien Ende 2025</span>
              <span className="src">Quelle: Ständiges Migrationsobservatorium (OPI) / Moncloa, 20.03.2026</span>
            </div>
            <div className="home-stat-num"><AnimatedStat value={7500944} /></div>
          </div>
          <div className="home-stat-row">
            <div className="home-stat-label">
              <span className="tt">Aufenthaltserlaubnisse zu Studienzwecken in Spanien 2025</span>
              <span className="src">Quelle: Ständiges Migrationsobservatorium (OPI), 06.07.2026</span>
            </div>
            <div className="home-stat-num"><AnimatedStat value={108253} /></div>
          </div>
          <div className="home-stat-row">
            <div className="home-stat-label">
              <span className="tt">Personen mit gültiger Studienerlaubnis zum 30.06.2026</span>
              <span className="src">Quelle: OPI</span>
            </div>
            <div className="home-stat-num"><AnimatedStat value={94465} /></div>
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

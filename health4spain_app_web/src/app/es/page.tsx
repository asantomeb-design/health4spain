import Link from 'next/link';
import { Metadata } from 'next';
import { organizationJsonLd, websiteJsonLd, JsonLd, buildAlternates } from '@/lib/seo';
import { ROUTES, type Locale } from '@/lib/routes';
import AnimatedStat from '@/components/AnimatedStat';

const LOCALE: Locale = 'es';
const r = ROUTES[LOCALE];

// 02/12/2026 (fase 4 del roadmap de migración opción A): la home deja de ser
// el itinerario entero portado 1:1 en HTML/app.js — eso duplicaba, con peor
// tecnología, lo que /es/ruta ya hace en React (zona, carpeta, "mi caso es
// otro" con voz — fases 1-3). La home pasa a ser hero + UN solo CTA hacia
// /es/ruta, sin acordeón ni lead-flow propio aquí. Prioridad del hero: captar
// (seguro/match), no vender España como destino — nada de fotos ni lenguaje
// de folleto turístico, solo el dato real (OPI) y la propuesta de valor.
export const metadata: Metadata = {
  title: 'Tu ruta a España: visado, seguro y kit, paso a paso',
  description:
    'España concedió 108.253 autorizaciones de estudios en 2025 (OPI). Elige a qué vienes y te mostramos tu ruta completa: visado, seguro de salud y kit de llegada.',
  keywords: 'itinerario visado españa, seguro de salud para visado, kit de llegada españa, residencia españa extranjeros',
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
            <h1>de dónde llegas. dónde te quedas.</h1>
            <p className="lead">
              Health4Spain es la ruta para instalarte en España: visado, seguro de salud y kit de llegada, en un solo sitio.
              Elige a qué vienes y te mostramos la ruta completa, papel a papel —
              y solo entramos donde de verdad resolvemos algo: tu seguro de salud.
            </p>
            <div className="hero-ctas">
              <Link href={`/${LOCALE}/${r.route}`} className="btn">ver mi ruta →</Link>
            </div>
            <div className="ph-row hero-pair">
              <Link href={`/${LOCALE}/${r.route}#carpetaBox`} className="jump-card">
                <span className="jc-ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" /></svg>
                </span>
                <span className="jc-tt">tu carpeta</span>
                <span className="jc-ds">sigue tu expediente paso a paso — acceso directo</span>
              </Link>
              <div className="reel-embed featured reel-embed--paired">
                <video className="reel-video" autoPlay muted loop playsInline aria-hidden="true">
                  <source src="/itinerario/hero-reel-visado.mp4" type="video/mp4" />
                </video>
              </div>
            </div>
            <div className="stat-strip">
              <div className="stat">
                <div className="num"><AnimatedStat value={108253} /></div>
                <div className="lbl">autorizaciones de estancia por estudios en España en 2025</div>
                <div className="src">fuente: Observatorio Permanente de la Inmigración (OPI), 06/07/2026</div>
              </div>
              <div className="stat">
                <div className="num"><AnimatedStat value={94465} /></div>
                <div className="lbl">personas con autorización de estudios en vigor a 30/06/2026</div>
                <div className="src">fuente: OPI</div>
              </div>
            </div>
            <div className="trust-strip trust-strip--cards">
              <Link href={`/${LOCALE}/${r.services}`} className="trust-card">
                <span className="tc-ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m9 12 2 2 4-4" /></svg>
                </span>
                <span className="tc-label">red de colaboradores verificada</span>
              </Link>
              <Link href={`/${LOCALE}/${r.request}`} className="trust-card">
                <span className="tc-ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
                </span>
                <span className="tc-label">respuesta en menos de 24h laborables</span>
              </Link>
              <Link href={`/${LOCALE}/${r.privacy}`} className="trust-card">
                <span className="tc-ico">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
                </span>
                <span className="tc-label">tus datos, protegidos (RGPD)</span>
              </Link>
            </div>
          </div>
          <div className="reel-embed featured reel-embed--below">
            <video className="reel-video" autoPlay muted loop playsInline aria-hidden="true">
              <source src="/itinerario/hero-reel-visado.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      </section>

      <section className="section-blue text-center">
        <div className="container" style={{ maxWidth: '34rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>el seguro te lo resuelve un agente</h2>
          <p className="lead" style={{ color: 'rgba(255,255,255,0.8)', margin: '0 auto 1.5rem' }}>
            de toda la ruta, el seguro de salud es lo único que resolvemos nosotros — sin coste por el contacto, respuesta en 24h.
          </p>
          <Link href={`/${LOCALE}/${r.route}`} className="btn-outline-white">empezar mi ruta →</Link>
        </div>
      </section>
    </div>
  );
}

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
//
// 04/12/2026 (Adol, Taller — ciclo-construccion-taller, maqueta validada en
// https://claude.ai/artifact/MMVNKJBcsNRAyoWSPmDcPm): rediseño visual del
// hero y las cifras, publicado primero solo en ES y portado el mismo día a
// EN/FR/DE/PT con el copy traducido (mismo contenido real: H1, lead, cifras
// OPI con su fuente, los 3 puntos de confianza, el CTA de cierre — cambia el
// tratamiento, no el mensaje). Las clases .hero-pair/.stat-strip--cards/
// .hero-ctas de styles.css no se tocan: las siguen usando /destinos,
// /servicios y /itinerario en los 5 idiomas. El vídeo pasa de reel vertical (9:16) a 16:9
// apaisado (pedido de Adol) — fondo desenfocado del mismo vídeo ampliado +
// el vídeo nítido centrado encima, para llenar el cuadro sin bandas negras;
// fichero nuevo (hero-reel-visado-16x9.mp4), el original no se toca porque
// lo siguen usando los otros 4 idiomas. Añadida una cifra general de
// residencia (7.500.944, OPI/Moncloa 20/03/2026) delante de las dos de
// estudios, para que no parezca que H4S es solo para estudiantes.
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

      <section className="home-hero">
        <div className="home-hero-grid">
          <div className="home-hero-copy">
            <div className="home-eyebrow">visado, seguro y kit de llegada</div>
            <h1>de dónde llegas.<br />dónde te <em style={{ color: 'var(--color-accent)', fontStyle: 'normal' }}>quedas</em>.</h1>
            <p className="lead">
              Health4Spain es la ruta para instalarte en España: visado, seguro de salud y kit de llegada, en un solo sitio.
              Elige a qué vienes y te mostramos la ruta completa, papel a papel —
              y solo entramos donde de verdad resolvemos algo: tu seguro de salud.
            </p>
            <div className="home-hero-cta">
              <Link href={`/${LOCALE}/${r.route}`} className="btn">
                Ver mi ruta
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1.1rem', height: '1.1rem', marginLeft: '.5rem', verticalAlign: '-2px' }}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
            </div>
            <nav className="home-waylist" aria-label="accesos de confianza">
              <Link href={`/${LOCALE}/${r.route}#carpetaBox`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" /></svg>
                tu carpeta
              </Link>
              <Link href={`/${LOCALE}/${r.services}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m9 12 2 2 4-4" /></svg>
                red de colaboradores verificada
              </Link>
              <Link href={`/${LOCALE}/${r.request}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
                respuesta en &lt;24h laborables
              </Link>
              <Link href={`/${LOCALE}/${r.privacy}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
                datos protegidos (RGPD)
              </Link>
            </nav>
          </div>
          <div className="home-video-wrap">
            <video autoPlay muted loop playsInline aria-hidden="true">
              <source src="/itinerario/hero-reel-visado-16x9.mp4" type="video/mp4" />
            </video>
            <div className="home-video-tab"><span className="dot" />hoy, miles de personas preparan su visado</div>
          </div>
        </div>
      </section>

      <section className="home-stats">
        <div className="container">
          <div className="home-stat-row">
            <div className="home-stat-label">
              <span className="tt">extranjeros con residencia en vigor en España a cierre de 2025</span>
              <span className="src">fuente: Observatorio Permanente de la Inmigración (OPI) / Moncloa, 20/03/2026</span>
            </div>
            <div className="home-stat-num"><AnimatedStat value={7500944} /></div>
          </div>
          <div className="home-stat-row">
            <div className="home-stat-label">
              <span className="tt">autorizaciones de estancia por estudios en España en 2025</span>
              <span className="src">fuente: Observatorio Permanente de la Inmigración (OPI), 06/07/2026</span>
            </div>
            <div className="home-stat-num"><AnimatedStat value={108253} /></div>
          </div>
          <div className="home-stat-row">
            <div className="home-stat-label">
              <span className="tt">personas con autorización de estudios en vigor a 30/06/2026</span>
              <span className="src">fuente: OPI</span>
            </div>
            <div className="home-stat-num"><AnimatedStat value={94465} /></div>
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

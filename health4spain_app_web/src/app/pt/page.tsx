import Link from 'next/link';
import { Metadata } from 'next';
import { organizationJsonLd, websiteJsonLd, JsonLd, buildAlternates } from '@/lib/seo';
import { ROUTES, type Locale } from '@/lib/routes';
import AnimatedStat from '@/components/AnimatedStat';

const LOCALE: Locale = 'pt';
const r = ROUTES[LOCALE];

// 04/12/2026 (Taller): migración de la home PT al mismo patrón que /es/
// desde el 02/12 (fase 4 del roadmap de migración opción A) — hero + UN
// solo CTA hacia /pt/route, sin el grid de servicios/audiencias ni las
// listas de ciudades a mano de la versión "marketplace" anterior. El cierre
// en azul prioriza el seguro de salud a propósito (negocio directo vía
// ASISA/Claudia): es lo único que la web resuelve ella misma, todo lo demás
// se cualifica y deriva desde /route.
export const metadata: Metadata = {
  title: 'O teu caminho para Espanha: visto, seguro, kit',
  description:
    'Espanha concedeu 108.253 autorizações de estudos em 2025 (OPI). Diz-nos porque vens e mostramos-te o percurso completo: visto, seguro de saúde e kit de chegada.',
  keywords: 'itinerário visto espanha, seguro de saúde para visto, kit de chegada espanha, residência espanha estrangeiros',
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
            <h1>de onde vens. onde ficas.</h1>
            <p className="lead">
              A Health4Spain é o caminho para te instalares em Espanha: visto, seguro de saúde e kit de chegada, num só lugar.
              Diz-nos porque vens e mostramos-te o percurso completo, passo a passo —
              e só entramos onde realmente resolvemos algo: o teu seguro de saúde.
            </p>
            <div className="hero-ctas">
              <Link href={`/${LOCALE}/${r.route}`} className="btn">ver o meu percurso →</Link>
            </div>
            <div className="ph-row hero-pair">
              <div className="hero-pair-info">
                <Link href={`/${LOCALE}/${r.route}#carpetaBox`} className="jump-card">
                  <span className="jc-ico">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" /></svg>
                  </span>
                  <span className="jc-tt">a tua pasta</span>
                  <span className="jc-ds">acompanha o teu processo passo a passo — acesso direto</span>
                </Link>
                <div className="trust-strip trust-strip--cards">
                  <Link href={`/${LOCALE}/${r.services}`} className="trust-card">
                    <span className="tc-ico">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m9 12 2 2 4-4" /></svg>
                    </span>
                    <span className="tc-label">rede de colaboradores verificada</span>
                  </Link>
                  <Link href={`/${LOCALE}/${r.request}`} className="trust-card">
                    <span className="tc-ico">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
                    </span>
                    <span className="tc-label">resposta em menos de 24h úteis</span>
                  </Link>
                  <Link href={`/${LOCALE}/${r.privacy}`} className="trust-card">
                    <span className="tc-ico">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
                    </span>
                    <span className="tc-label">os teus dados, protegidos (RGPD)</span>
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
                <div className="lbl">autorizações de residência por estudos em Espanha em 2025</div>
                <div className="src">fonte: Observatório Permanente da Imigração (OPI), 06/07/2026</div>
              </div>
              <div className="stat">
                <div className="num"><AnimatedStat value={94465} /></div>
                <div className="lbl">pessoas com autorização de estudos em vigor a 30/06/2026</div>
                <div className="src">fonte: OPI</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-blue text-center">
        <div className="container" style={{ maxWidth: '34rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>o seguro é tratado por um agente</h2>
          <p className="lead" style={{ color: 'rgba(255,255,255,0.8)', margin: '0 auto 1.5rem' }}>
            de todo o percurso, o seguro de saúde é a única coisa que tratamos nós — sem custo pelo contacto, resposta em 24h.
          </p>
          <Link href={`/${LOCALE}/${r.route}`} className="btn-outline-white">começar o meu percurso →</Link>
        </div>
      </section>
    </div>
  );
}

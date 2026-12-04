import Link from 'next/link';
import { Metadata } from 'next';
import { getServicios } from '@/lib/services';
import { getCiudades } from '@/lib/ciudades';
import Breadcrumbs from '@/components/Breadcrumbs';
import SegurosCTA from '@/components/SegurosCTA';
import { getDictionary } from '@/lib/dictionaries';
import { ROUTES, type Locale } from '@/lib/routes';
import { buildAlternates } from '@/lib/seo';
import { ordenarPorFamilia, SEGUROS_KUBEO } from '@/lib/servicios-kit-ui';
import ArmaTuKit from '@/components/ArmaTuKit';

const LOCALE: Locale = 'en';
const t = getDictionary(LOCALE);
const r = ROUTES[LOCALE];

export const metadata: Metadata = {
  title: t.servicesPage.metaTitle,
  description: t.servicesPage.metaDesc,
  alternates: buildAlternates(LOCALE, '/services'),
};

// 04/12/2026 (Taller, Adol): puesta al día con la versión ES (Fase 3) —
// fuera el grid plano de 22 tarjetas, dentro las dos tarjetas de seguro
// destacado + "arma tu kit" real (ArmaTuKit, con traducción vía
// kit-familias-i18n.ts). El bloque de homologación de más abajo no se toca
// (sigue vivo aquí, pendiente aparte).
const CTA_LABELS = {
  talkNow: 'talk to an agent now',
  saveLater: 'save it for later',
  saved: "saved — we'll follow up with you",
  keepLooking: 'keep browsing the rest',
};
const KUBEO_LABELS = {
  talkNow: 'talk to KUBEO³ now',
  saveLater: 'save it for later',
  saved: "saved — we'll follow up with you",
  keepLooking: 'keep browsing the rest',
};

export default async function ServicesPage({ searchParams }: { searchParams: { ciudad?: string } }) {
  const servicios = ordenarPorFamilia(await getServicios(LOCALE));
  const ciudades = await getCiudades();
  const ciudad = searchParams?.ciudad || '';
  const qCiudad = ciudad ? `?ciudad=${encodeURIComponent(ciudad)}` : '';
  const servicioSalud = servicios.find((s) => s.slug === 'seguros');
  const serviciosKubeo = servicios.filter((s) => (SEGUROS_KUBEO as readonly string[]).includes(s.slug));
  const nombresKubeo = serviciosKubeo.map((s) => (s.nombre_plural || s.nombre).toLowerCase().replace(/^seguros? de /, ''));
  const requestHrefSalud = `/${LOCALE}/${r.request}?servicio=seguros${ciudad ? `&ciudad=${encodeURIComponent(ciudad)}` : ''}`;
  const requestHrefKubeo = `/${LOCALE}/${r.request}?servicio=${serviciosKubeo.map((s) => s.slug).join(',')}${ciudad ? `&ciudad=${encodeURIComponent(ciudad)}` : ''}`;

  return (
    <div id="itin-root">

      <section className="hero">
        <div className="container">
          <div className="hero-copy">
            <span className="eyebrow">services{ciudad ? ` · ${ciudad}` : ''}</span>
            <h1>{t.servicesPage.title}</h1>
            <p className="lead">
              {ciudad ? `the same kit of services, for anyone arriving in ${ciudad}.` : t.home.servicesSubtitle}
            </p>
            <div className="hero-ctas">
              <Link href={`/${LOCALE}/${r.request}${qCiudad}`} className="btn">{t.home.requestInfo}</Link>
            </div>
            <div className="stat-strip">
              <div className="stat">
                <div className="num">{servicios.length}</div>
                <div className="lbl">{t.destinations.servicesCount}</div>
              </div>
              <div className="stat">
                <div className="num">150+</div>
                <div className="lbl">{t.destinations.professionals}</div>
              </div>
              <div className="stat">
                <div className="num">{ciudades.length}</div>
                <div className="lbl">{t.destinations.cityCount}</div>
              </div>
            </div>
            <div className="trust-strip">
              <span className="trust-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m9 12 2 2 4-4" /></svg>
                <span>{t.servicesPage.response24h}</span>
              </span>
              <span className="trust-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
                <span>{t.servicesPage.noCommitment}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-alt">
        <div className="container">
          <Breadcrumbs items={[
            { label: t.common.breadcrumbHome, href: `/${LOCALE}` },
            { label: t.servicesPage.title }
          ]} />
          <div className="fam-grid" style={{ marginTop: '1.5rem', marginBottom: '1.5rem' }}>
            {servicioSalud && (
              <div className="fam-card abierto">
                <div className="fam-head" style={{ cursor: 'default' }}>
                  <span className="fam-ico" aria-hidden="true"><img src={`/images/servicios/${servicioSalud.slug}.png`} alt="" /></span>
                  <span className="fam-num">01</span>
                  <span>
                    <span className="fam-tt">{servicioSalud.nombre_plural || servicioSalud.nombre}</span>
                    <span className="fam-sub">{servicioSalud.descripcion_corta}</span>
                  </span>
                </div>
                <div className="fam-body" style={{ display: 'block' }}>
                  <SegurosCTA requestUrl={requestHrefSalud} ciudad={ciudad} tipo="seguros" labels={CTA_LABELS} />
                </div>
              </div>
            )}
            {serviciosKubeo.length > 0 && (
              <div className="fam-card abierto" id="seguro-kubeo-destacado">
                <div className="fam-head" style={{ cursor: 'default' }}>
                  <span className="fam-ico" aria-hidden="true"><span style={{ fontSize: '1.5rem', lineHeight: 1 }}>🛡️</span></span>
                  <span className="fam-num">02</span>
                  <span>
                    <span className="fam-tt">Insurance with KUBEO³</span>
                    <span className="fam-sub">{nombresKubeo.join(', ')} — all six, actionable right here</span>
                  </span>
                </div>
                <div className="fam-body" style={{ display: 'block' }}>
                  <SegurosCTA requestUrl={requestHrefKubeo} ciudad={ciudad} tipo="kubeo" labels={KUBEO_LABELS} />
                </div>
              </div>
            )}
          </div>

          <h2 style={{ marginBottom: '0.3rem' }}>build your services kit</h2>
          <p className="fam-sub" style={{ marginBottom: '1.25rem' }}>
            tick what you need, family by family — we save it to your folder and you send it all together whenever you want.
          </p>
          <ArmaTuKit ciudad={ciudad} hrefSalud={requestHrefSalud} hrefKubeo={requestHrefKubeo} hrefSolicitar={`/${LOCALE}/${r.request}`} locale={LOCALE} />
        </div>
      </section>

      <section className="section-alt">
        <div className="container">
          <div className="carrera-homolog">
            <span className="eyebrow">if you&apos;re coming to study or work</span>
            <h2 style={{ marginBottom: '0.6rem' }}>how to get a foreign degree recognised in spain</h2>
            <ol className="carrera-steps">
              <li><strong>legalise or apostille</strong> your degree in your home country (Hague Convention, if your country signed it).</li>
              <li><strong>sworn translation</strong> into Spanish by a sworn translator recognised by the Ministry of Foreign Affairs.</li>
              <li><strong>application and form 790 fee</strong> on the online office of the Ministry of Education, Vocational Training and Sports.</li>
              <li><strong>certified transcript</strong> stamped by your home university, with hours and content per subject.</li>
              <li><strong>decision</strong>: direct recognition, academic equivalence, or an aptitude test, depending on the degree and field.</li>
            </ol>
            <p className="carrera-nota">if your degree is in medicine and you want to practise in Spain, the route is recognition + the MIR exam, not the general homologation.</p>
            <div className="hero-ctas" style={{ marginTop: '1.25rem' }}>
              <a href="https://universidades.sede.gob.es/procedimientos/index/categoria/1355" target="_blank" rel="noopener noreferrer" className="btn-outline">go to the ministry&apos;s online office</a>
              <Link href={`/${LOCALE}/${r.request}?servicio=abogados${ciudad ? `&ciudad=${encodeURIComponent(ciudad)}` : ''}`} className="btn">
                get help with the procedure →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-blue text-center">
        <div className="container" style={{ maxWidth: '34rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>{t.servicesPage.dontKnow}</h2>
          <p className="lead" style={{ color: 'rgba(255,255,255,0.8)', margin: '0 auto 1.5rem' }}>
            {t.servicesPage.dontKnowDesc}
          </p>
          <Link href={`/${LOCALE}/${r.request}${qCiudad}`} className="btn-outline-white">{t.home.requestInfoNow}</Link>
        </div>
      </section>
    </div>
  );
}

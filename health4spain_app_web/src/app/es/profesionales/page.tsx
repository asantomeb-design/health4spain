import { Metadata } from 'next';
import { getDictionary } from '@/lib/dictionaries';
import type { Locale } from '@/lib/routes';
import { buildAlternates } from '@/lib/seo';

// 03/12/2026 (Taller): reescrita de arriba abajo — la versión anterior tenía
// una sección "Modelo de Comisiones" con porcentajes inventados por servicio
// (incluido seguro de salud, exclusivo de ASISA/Claudia), contra la línea roja
// del proyecto (COASEMED no media/no asesora/no compara/no cobra comisión).
const LOCALE: Locale = 'es';
const t = getDictionary(LOCALE);

export const metadata: Metadata = {
  title: t.professionals.metaTitle,
  description: t.professionals.metaDesc,
  alternates: buildAlternates(LOCALE, '/profesionales'),
};

export default function ProfesionalesPage() {
  return (
    <>
      <section className="section">
        <div className="container-narrow text-center">
          <h1 className="mb-8">{t.professionals.title}</h1>
          <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto">{t.professionals.subtitle}</p>
        </div>
      </section>

      <section className="section-alt">
        <div className="container-narrow">
          <div className="bg-white border-t-3 border-accent p-8">
            <p className="text-lg md:text-xl text-gray-700 leading-relaxed">{t.professionals.intro}</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-narrow text-center mb-16">
          <h2 className="mb-6">{t.professionals.benefits}</h2>
        </div>
        <div className="container-narrow">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {t.professionals.benefitsItems.map((item: string, i: number) => (
              <div key={i} className="flex items-start gap-3 profile-card">
                <svg className="w-6 h-6 text-accent shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-base md:text-lg text-gray-700 leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-blue-light">
        <div className="container-narrow text-center mb-16">
          <h2 className="mb-6">{t.professionals.categoriesTitle}</h2>
        </div>
        <div className="container-narrow">
          <ul className="service-list-minimal">
            {t.professionals.categoriesItems.map((item: { title: string; desc: string }, i: number) => (
              <li key={i} className="service-item-minimal py-8">
                <div className="service-number">0{i + 1}</div>
                <div>
                  <h3 className="text-2xl md:text-3xl font-bold mb-2">{item.title}</h3>
                  <p className="text-base md:text-lg text-gray-600">{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-alt">
        <div className="container-narrow text-center mb-16">
          <h2 className="mb-6">{t.professionals.howTitle}</h2>
        </div>
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mt-12">
          {t.professionals.howItems.map((item: { num: string; title: string; desc: string }, i: number) => (
            <div key={i} className="timeline-item">
              <div className="timeline-number">{item.num}</div>
              <div>
                <h3 className="text-xl md:text-2xl font-bold mb-4">{item.title}</h3>
                <p className="text-base md:text-lg text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section-blue-dark">
        <div className="container-narrow text-center">
          <h2 className="mb-8" style={{ color: 'white' }}>{t.professionals.cta}</h2>
          <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl mx-auto">{t.professionals.ctaDesc}</p>
          <a href="https://coasemed.com/colaboradores.html" target="_blank" rel="noopener noreferrer" className="btn-minimal-white">
            {t.professionals.ctaButton}
          </a>
        </div>
      </section>
    </>
  );
}

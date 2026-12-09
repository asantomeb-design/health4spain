import Link from 'next/link';
import Image from 'next/image';
import { HERO_IMAGES, SITE_CONFIG } from '@/lib/constants';
import Breadcrumbs from '@/components/Breadcrumbs';
import ContactoPageMarker from '@/app/es/contacto/ContactoPageMarker';
import { getDictionary } from '@/lib/dictionaries';
import { localePath, type Locale } from '@/lib/routes';

// 09/12/2026 (Taller, Adol: «cambia y optimiza todo esto»). Contacto rehecho
// con la misma filosofía que /solicitar:
//  - Hero sin panel borroso: texto sobre fondo claro de marca y la foto al
//    lado solo en escritorio (en el móvil lo primero que se ve son las salidas).
//  - Tres salidas claras, en este orden: WhatsApp (con origen en el mensaje,
//    como el del footer, para distinguirlo en GHL), formulario y email
//    (info@, el de SITE_CONFIG: antes iba contacto@ suelto en cada página).
//  - «Qué pasa después» cuenta el circuito real del CRM: entra en GHL, te
//    llamamos o escribimos y te ponemos en contacto con el mediador (salud)
//    o con un colaborador real (resto). Nada de «verificados» ni «compara».
//  - Una sola página para los 5 idiomas: antes eran 5 copias que divergían.

function IconoWhatsApp() {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3.5 20.5l1.3-4A8.5 8.5 0 1 1 8 19.4z" />
      <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8a5 5 0 0 1-2.8-2.8l.8-1-1-2z" />
    </svg>
  );
}

function IconoFormulario() {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </svg>
  );
}

function IconoEmail() {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function IconoReloj() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function IconoCheck() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

export default function ContactoPagina({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).contact;
  const tc = getDictionary(locale).common;
  const formHref = localePath(locale, 'request');
  const whatsappHref = `https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(t.whatsappMsg)}`;
  const email = SITE_CONFIG.email;

  const salidas = [
    { key: 'whatsapp', titulo: t.whatsapp, dato: SITE_CONFIG.phone, desc: t.whatsappDesc, cta: t.openChat, href: whatsappHref, externo: true, icono: <IconoWhatsApp /> },
    { key: 'form', titulo: t.onlineForm, dato: null, desc: t.onlineFormDesc, cta: t.goToForm, href: formHref, externo: false, icono: <IconoFormulario /> },
    { key: 'email', titulo: t.email, dato: email, desc: t.emailDesc, cta: t.sendEmail, href: `mailto:${email}`, externo: false, icono: <IconoEmail /> },
  ];

  return (
    <>
      <ContactoPageMarker />

      <section className="section-blue-light">
        <div className="container-base grid md:grid-cols-2 gap-8 md:gap-12 items-center">
          <div>
            <Breadcrumbs items={[{ label: tc.breadcrumbHome, href: `/${locale}` }, { label: t.title }]} />
            <h1 className="mb-4">{t.heroTitle}</h1>
            <p className="text-lg md:text-xl text-gray-700 leading-relaxed max-w-xl mb-6">{t.subtitle}</p>
            <p className="flex items-center gap-2 text-sm text-gray-700">
              <span className="text-secondary"><IconoReloj /></span>
              <span><span className="font-semibold">{t.scheduleLabel}:</span> {t.schedule}</span>
            </p>
          </div>
          <div className="hidden md:block relative aspect-[4/3] rounded-[12px] overflow-hidden">
            <Image src={HERO_IMAGES.contacto} alt="" fill sizes="(min-width: 768px) 50vw, 1px" className="object-cover object-center" />
          </div>
        </div>
      </section>

      <section className="py-8 md:py-12" aria-labelledby="contacto-salidas">
        <div className="container-base">
          <h2 id="contacto-salidas" className="text-xl md:text-2xl mb-6">{t.channelsTitle}</h2>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {salidas.map((s) => (
              <li key={s.key}>
                <a
                  href={s.href}
                  {...(s.externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group h-full flex md:flex-col gap-4 bg-white border border-gray-200 rounded-[12px] p-4 md:p-6 hover:border-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary transition-colors duration-200"
                >
                  <span className="w-12 h-12 shrink-0 rounded-full bg-secondary-50 text-secondary flex items-center justify-center">{s.icono}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-lg font-bold text-secondary">{s.titulo}</span>
                    {s.dato && <span className="block text-sm font-semibold text-gray-800 break-all">{s.dato}</span>}
                    <span className="block text-sm text-gray-600 leading-relaxed mt-1">{s.desc}</span>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-secondary">
                      {s.cta}
                      <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-alt" aria-labelledby="contacto-despues">
        <div className="container-base">
          <h2 id="contacto-despues" className="mb-8">{t.whatHappens}</h2>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.steps.map((paso, i) => (
              <li key={paso.title} className="flex sm:flex-col gap-4">
                <span className="w-10 h-10 shrink-0 rounded-full bg-secondary text-white font-bold flex items-center justify-center" aria-hidden>{i + 1}</span>
                <span>
                  <span className="block font-bold text-secondary mb-1">{paso.title}</span>
                  <span className="block text-sm text-gray-600 leading-relaxed">{paso.desc}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="contacto-esperar">
        <div className="container-base">
          <h2 id="contacto-esperar" className="mb-8">{t.guarantees}</h2>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.guaranteeItems.map((g) => (
              <li key={g.title} className="flex gap-3">
                <span className="text-secondary mt-0.5"><IconoCheck /></span>
                <span>
                  <span className="block font-bold text-secondary mb-1">{g.title}</span>
                  <span className="block text-sm text-gray-600 leading-relaxed">{g.desc}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-blue-dark">
        <div className="container-narrow text-center">
          <h2 className="mb-4" style={{ color: 'white' }}>{t.needHelp}</h2>
          <p className="text-lg text-gray-200 mb-8 max-w-2xl mx-auto">{t.needHelpDesc}</p>
          <div className="flex flex-col items-center gap-2">
            <Link href={formHref} className="btn-minimal-white text-lg min-h-[44px] inline-flex items-center">{t.fillForm}</Link>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="text-sm text-gray-200 underline underline-offset-4 hover:text-white min-h-[44px] inline-flex items-center">
              {t.orWhatsapp}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

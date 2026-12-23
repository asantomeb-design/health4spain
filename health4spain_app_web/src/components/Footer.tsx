import { LEGAL_LINK_LABEL } from './LegalNotice';
import Link from 'next/link';
import Image from 'next/image';
import { getServicios } from '@/lib/services';
import { getCiudadesDestacadas } from '@/lib/ciudades';
import { ordenarPorFamilia } from '@/lib/servicios-kit-ui';
import { LOGO_PATHS } from '@/lib/constants';
import { ROUTES, type Locale } from '@/lib/routes';
import { getDictionary } from '@/lib/dictionaries';
import { TEXTOS_OPINIONES } from '@/lib/opiniones';
import CookieConsentLink from './CookieConsentLink';

// 03/12/2026 (Taller): el enlace de WhatsApp del footer iba pelado (sin texto
// ni origen) — no se podía distinguir en GHL un contacto que viene del pie de
// página de cualquier otro. Mensaje corto con el origen, en el idioma de la
// página. Es el único punto de entrada de WhatsApp del sitio (04/12: se quitó
// el widget flotante WhatsAppButton, que era código muerto — nunca se montó
// en ningún layout, y revivirlo sin el mismo origen por página habría vuelto
// a abrir el hueco de atribución que este enlace ya resuelve).
const WHATSAPP_FOOTER_TEXT: Record<Locale, string> = {
  es: 'Hola, vengo desde la web de Health4Spain (pie de página)',
  en: 'Hi, I\'m coming from the Health4Spain website (footer)',
  fr: 'Bonjour, je viens du site Health4Spain (pied de page)',
  de: 'Hallo, ich komme von der Health4Spain-Website (Footer)',
  pt: 'Olá, venho do site da Health4Spain (rodapé)',
};

// 03/12/2026 (Taller, idiomas): "Lun - Vie" iba fijo en español en los 5
// locales, sin pasar por el diccionario ni por ningún Record — mismo
// problema que el WhatsApp de arriba antes de arreglarse.
const HOURS_FOOTER_TEXT: Record<Locale, string> = {
  es: 'Lun - Vie: 9:00 - 18:00',
  en: 'Mon - Fri: 9:00 - 18:00',
  fr: 'Lun - Ven : 9h00 - 18h00',
  de: 'Mo - Fr: 9:00 - 18:00 Uhr',
  pt: 'Seg - Sex: 9h00 - 18h00',
};

const socialLinks = [
  { 
    name: 'LinkedIn', 
    href: 'https://linkedin.com/company/health4spain',
    icon: (<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>)
  },
  { 
    name: 'Facebook', 
    href: 'https://facebook.com/health4spain',
    icon: (<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>)
  },
  {
    name: 'Instagram',
    // cuenta real confirmada: @health4spain.es (el handle sin ".es" no existe/no carga)
    href: 'https://instagram.com/health4spain.es',
    icon: (<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>)
  },
  { 
    name: 'Twitter', 
    href: 'https://twitter.com/health4spain',
    icon: (<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>)
  },
];


interface FooterProps {
  locale?: Locale;
}

// 03/12/2026 (Taller, idiomas): el pie de /en, /fr, /de y /pt enseñaba los
// nombres de servicio en español — getServicios() se llamaba sin locale y
// por defecto trae la traducción 'es' (getServicios(locale: Locale = 'es')
// en lib/services.ts), aunque el Footer ya recibía el locale correcto desde
// cada layout. Una sola verdad por dato: get_servicios_traducidos ya sabe
// traducir, solo faltaba pasarle el idioma.
export default async function Footer({ locale = 'es' }: FooterProps) {
  const servicios = await getServicios(locale);
  // 02/12/2026 (Adol): el pie llevaba Torrevieja/Alicante/Lorca/Murcia fijos a
  // mano — se quedó desactualizado (Lorca ya no es destacada; Benidorm y
  // Cartagena sí lo son y no salían). Una sola verdad por dato: se lee
  // "destacada" de ciudades_catalogo, igual que hace /es/destinos — así el
  // pie se actualiza solo cuando se cambia esa marca en el catálogo.
  const ciudadesDestacadas = await getCiudadesDestacadas();
  const t = getDictionary(locale);
  const r = ROUTES[locale];

  // 03/12/2026 (Adol): el pie volcaba los 22 servicios y las ~27 ciudades
  // destacadas enteros — desproporcionado frente al resto de la página
  // (regla "lo que no se va a usar no se entrega"). Aquí no se decide qué es
  // destacado (eso sigue siendo servicios_catalogo/ciudades_catalogo, una
  // sola verdad por dato); solo se recorta cuánto enseña el pie, con el
  // mismo patrón "ver todos" que ya tenía Destinos.
  const serviciosFooter = ordenarPorFamilia(servicios).slice(0, 6);
  const destinosFooter = ciudadesDestacadas.slice(0, 8);

  const destinos = destinosFooter.map((c) => ({
    href: `/${locale}/${r.destinations}/${c.slug}`,
    label: c.nombre,
  }));

  const empresa = [
    { href: `/${locale}/${r.about}`, label: t.footer.aboutUs },
    { href: `/${locale}/${r.blog}`, label: t.nav.blog },
    { href: `/${locale}/${r.reviews}`, label: TEXTOS_OPINIONES[locale].pie },
    { href: `/${locale}/${r.contact}`, label: t.nav.contact },
  ];

  const legal = [
    { href: `/${locale}/${r.legalNotice}`, label: LEGAL_LINK_LABEL[locale] },
    { href: `/${locale}/${r.privacy}`, label: t.footer.privacy },
    { href: `/${locale}/${r.terms}`, label: t.footer.terms },
    { href: `/${locale}/${r.cookies}`, label: t.footer.cookies },
  ];
  
  return (
    <footer className="stats-minimal">
      <div className="container-base">
        <div className="grid md:grid-cols-5 gap-12 md:gap-16 pb-16 border-b border-gray-800">
          <div className="md:col-span-2">
            <Link href={`/${locale}`} className="inline-block mb-6">
              <Image src={LOGO_PATHS.horizontal} alt="Health 4 Spain" height={65} width={260} className="h-14 md:h-16 w-auto" />
            </Link>
            <p className="text-gray-400 mb-8 text-lg leading-relaxed">{t.footer.description}</p>
            
            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-3 text-gray-300">
                <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                <a href="mailto:info@health4spain.com" className="hover:text-white transition-colors">info@health4spain.com</a>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                <a href="tel:+34614404562" className="hover:text-white transition-colors">+34 614 404 562</a>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <svg className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                <a href={`https://wa.me/34614404562?text=${encodeURIComponent(WHATSAPP_FOOTER_TEXT[locale])}`} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">WhatsApp</a>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span>{HOURS_FOOTER_TEXT[locale]}</span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold mb-4 uppercase tracking-widest text-gray-400">{t.footer.followUs}</h4>
              <div className="flex gap-4">
                {socialLinks.map((social) => (
                  <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-white transition-colors hover:scale-110 transform" aria-label={social.name}>
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold mb-6 uppercase tracking-widest text-gray-400">{t.footer.services}</h4>
            <ul className="space-y-3">
              {serviciosFooter.map((servicio) => (
                <li key={servicio.slug}>
                  <Link href={`/${locale}/${r.services}/${servicio.slug}`} className="text-base text-gray-300 hover:text-white hover:pl-2 transition-all">
                    {servicio.nombre_plural || servicio.nombre}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={`/${locale}/${r.services}`} className="text-base text-accent hover:text-accent-400 font-semibold">
                  {t.footer.viewAllServices} →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold mb-6 uppercase tracking-widest text-gray-400">{t.footer.mainDestinations}</h4>
            <ul className="space-y-3">
              {destinos.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-base text-gray-300 hover:text-white hover:pl-2 transition-all">{link.label}</Link>
                </li>
              ))}
              <li>
                <Link href={`/${locale}/${r.destinations}`} className="text-base text-accent hover:text-accent-400 font-semibold">
                  {t.footer.viewAllDestinations} →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold mb-6 uppercase tracking-widest text-gray-400">{t.footer.company}</h4>
            <ul className="space-y-3 mb-8">
              {empresa.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-base text-gray-300 hover:text-white hover:pl-2 transition-all">{link.label}</Link>
                </li>
              ))}
            </ul>
            
            <h4 className="text-sm font-bold mb-6 uppercase tracking-widest text-gray-400">{t.footer.legal}</h4>
            <ul className="space-y-3">
              {legal.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-base text-gray-300 hover:text-white hover:pl-2 transition-all">{link.label}</Link>
                </li>
              ))}
              <li>
                <CookieConsentLink lang={locale} />
              </li>
            </ul>
          </div>
        </div>

        <div className="py-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="stat-label text-center md:text-left">
            {t.footer.copyrightLine.replace('{year}', String(new Date().getFullYear()))}
          </p>
          <div className="flex items-center gap-6 text-sm text-gray-500">
            {/* Única mención a profesionales en la web del cliente (Adol, 22/12/2026). La landing solo está en español. */}
            {locale === 'es' && (
              <a href="/es/profesionales?src=H4S-PIE" className="text-gray-400 hover:text-white transition-colors">¿Eres profesional?</a>
            )}
            <span>🇪🇸 {t.footer.madeIn}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

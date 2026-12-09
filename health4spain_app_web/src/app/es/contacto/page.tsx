import { Metadata } from 'next';
import ContactoPagina from '@/components/ContactoPagina';
import { getDictionary } from '@/lib/dictionaries';
import type { Locale } from '@/lib/routes';
import { buildAlternates } from '@/lib/seo';

// 09/12/2026 (Taller): la página vive en un solo componente para los 5
// idiomas (src/components/ContactoPagina.tsx); aquí solo van los metadatos.
const LOCALE: Locale = 'es';
const t = getDictionary(LOCALE);

export const metadata: Metadata = {
  title: t.contact.metaTitle,
  description: t.contact.metaDesc,
  keywords: 'contacto health4spain, servicios extranjeros españa, abogados españa, seguros salud españa, inmobiliarias españa',
  alternates: buildAlternates(LOCALE, '/contacto'),
};

export default function ContactoPage() {
  return <ContactoPagina locale={LOCALE} />;
}

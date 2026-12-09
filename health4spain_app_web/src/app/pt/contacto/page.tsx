import { Metadata } from 'next';
import ContactoPagina from '@/components/ContactoPagina';
import { getDictionary } from '@/lib/dictionaries';
import type { Locale } from '@/lib/routes';
import { buildAlternates } from '@/lib/seo';

// 09/12/2026 (Taller): la página vive en un solo componente para los 5
// idiomas (src/components/ContactoPagina.tsx); aquí solo van los metadatos.
const LOCALE: Locale = 'pt';
const t = getDictionary(LOCALE);

export const metadata: Metadata = {
  title: t.contact.metaTitle,
  description: t.contact.metaDesc,
  alternates: buildAlternates(LOCALE, '/contacto'),
};

export default function ContactoPage() {
  return <ContactoPagina locale={LOCALE} />;
}

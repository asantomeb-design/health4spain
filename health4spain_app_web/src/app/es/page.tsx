import { Metadata } from 'next';
import { organizationJsonLd, websiteJsonLd, JsonLd, buildAlternates } from '@/lib/seo';
import ItinerarioClient from './itinerario/ItinerarioClient';

const LOCALE = 'es' as const;

// 01/12/2026: el itinerario pasa a ser la home. Antes convivían dos páginas
// (home simple en /es + itinerario real en /es/itinerario) y eso generaba dos
// puertas de entrada duplicadas — confuso para quien navegaba la web.
// /es/itinerario ahora redirige aquí (ver next.config.js).
export const metadata: Metadata = {
  title: 'Tu itinerario a España: visado, seguro y kit | Health4Spain',
  description:
    'España concedió 108.253 autorizaciones de estudios en 2025 (OPI). Tu ruta completa paso a paso: visado, seguro de salud, NIE y kit de llegada.',
  keywords: 'itinerario visado españa, seguro de salud para visado, kit de llegada españa, residencia españa extranjeros',
  alternates: buildAlternates(LOCALE, ''),
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={websiteJsonLd(LOCALE)} />
      <ItinerarioClient />
    </>
  );
}

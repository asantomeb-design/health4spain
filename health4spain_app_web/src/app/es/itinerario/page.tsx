import { Metadata } from 'next';
import { buildAlternates } from '@/lib/seo';
import type { Locale } from '@/lib/routes';
import ItinerarioClient from './ItinerarioClient';

const LOCALE: Locale = 'es';

export const metadata: Metadata = {
  title: 'Tu itinerario a España: visado, seguro y kit | Health4Spain',
  description:
    'España concedió 108.253 autorizaciones de estudios en 2025 (OPI). Tu ruta completa paso a paso: visado, seguro de salud, NIE y kit de llegada.',
  keywords: 'itinerario visado españa, seguro de salud para visado, kit de llegada españa, residencia españa extranjeros',
  alternates: buildAlternates(LOCALE, '/itinerario'),
};

export default function ItinerarioPage() {
  return <ItinerarioClient />;
}

import OpinionesPagina, { metadataOpiniones } from '@/components/OpinionesPagina';

export const metadata = metadataOpiniones('fr');

export default function Page() {
  return <OpinionesPagina locale="fr" />;
}

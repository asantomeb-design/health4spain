import OpinionesPagina, { metadataOpiniones } from '@/components/OpinionesPagina';

export const metadata = metadataOpiniones('de');

export default function Page() {
  return <OpinionesPagina locale="de" />;
}

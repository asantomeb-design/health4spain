import OpinionesPagina, { metadataOpiniones } from '@/components/OpinionesPagina';

export const metadata = metadataOpiniones('en');

export default function Page() {
  return <OpinionesPagina locale="en" />;
}

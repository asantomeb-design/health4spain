import OpinionesPagina, { metadataOpiniones } from '@/components/OpinionesPagina';

export const metadata = metadataOpiniones('pt');

export default function Page() {
  return <OpinionesPagina locale="pt" />;
}

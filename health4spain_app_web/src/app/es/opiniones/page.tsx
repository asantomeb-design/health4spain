import OpinionesPagina, { metadataOpiniones } from '@/components/OpinionesPagina';

export const metadata = metadataOpiniones('es');

export default function Page() {
  return <OpinionesPagina locale="es" />;
}

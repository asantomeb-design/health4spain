import Link from 'next/link';
import { ROUTES, type Locale } from '@/lib/routes';
import { getNombresCiudades, servicioDelArticulo, TEXTOS_LOCAL } from '@/lib/contenido-local';

/**
 * Cierre de un artículo local: lleva a la solicitud con la ciudad y el servicio puestos y a la página
 * de cada ciudad. En un artículo sin ciudad enseña `children`, el cierre general del blog.
 */
export default async function RecuadroCiudad({ slug, ciudades, locale, children }: {
  slug: string;
  ciudades?: string[] | null;
  locale: Locale;
  children: React.ReactNode;
}) {
  const lista = await getNombresCiudades(ciudades || []);
  if (lista.length === 0) return <>{children}</>;

  const textos = TEXTOS_LOCAL[locale];
  const rutas = ROUTES[locale];
  const unica = lista.length === 1 ? lista[0] : undefined;
  const servicio = servicioDelArticulo(slug);

  const params = new URLSearchParams();
  if (servicio) params.set('servicio', servicio);
  if (unica) params.set('ciudad', unica.slug);
  params.set('desde', `BLOG-${slug.slice(0, 40)}`);

  return (
    <div className="mt-16 p-6 sm:p-10 bg-gray-50 border-l-4 border-accent">
      <h3 className="text-2xl font-bold mb-4">{textos.recuadroTitulo(lista.map((c) => c.nombre).join(' / '))}</h3>
      <p className="text-gray-600 mb-6 leading-relaxed">{textos.recuadroTexto}</p>
      <Link href={`/${locale}/${rutas.request}?${params}`} className="btn-minimal-lg">{textos.pedirAyuda}</Link>
      <ul className="mt-6 space-y-2">
        {lista.map((c) => (
          <li key={c.slug}>
            <Link href={`/${locale}/${rutas.destinations}/${c.slug}`} className="text-gray-700 hover:text-black underline underline-offset-4">
              {textos.verCiudad(c.nombre)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

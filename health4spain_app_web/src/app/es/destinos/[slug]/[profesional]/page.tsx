import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import OpinionesProfesional from '@/components/OpinionesProfesional';
import { JsonLd, breadcrumbJsonLd } from '@/lib/seo';
import { getCiudadCatalogo } from '@/lib/data';
import { enlaceCita, enumera, fecha, fichaJsonLd, getProfesional, presentacion } from '@/lib/profesionales';

export const revalidate = 3600;

const BASE = 'https://www.health4spain.com';
type Props = { params: Promise<{ slug: string; profesional: string }> };

async function carga(params: Props['params']) {
  const { slug, profesional } = await params;
  const ficha = await getProfesional(profesional);
  if (!ficha) notFound();
  // Una sola dirección por profesional, aunque cubra varias ciudades.
  if (ficha.ciudad_base !== slug) permanentRedirect(`/es/destinos/${ficha.ciudad_base}/${ficha.slug}`);
  const ciudad = await getCiudadCatalogo(slug);
  if (!ciudad) notFound();
  return { ficha, ciudad: ciudad.nombre as string, url: `${BASE}/es/destinos/${slug}/${ficha.slug}` };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ficha, ciudad, url } = await carga(params);
  const title = `${ficha.nombre}, ${ficha.oficio} en ${ciudad}`;
  const description = `Atiende en ${enumera(ficha.idiomas.map((i) => i.toLowerCase()))}. «${ficha.frase}»`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [ficha.foto_url], locale: 'es_ES', type: 'profile' },
  };
}

function Lista({ titulo, items }: { titulo: string; items: ReactNode[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h2 className="text-xl font-bold text-[#2C3F91] mb-3">{titulo}</h2>
      <ul>
        {items.map((item, i) => (
          <li key={i} className="py-3 border-t border-gray-300 first-letter:uppercase">{item}</li>
        ))}
      </ul>
    </div>
  );
}

export default async function FichaPage({ params }: Props) {
  const { ficha: f, ciudad, url } = await carga(params);
  const nombrePila = f.nombre.split(' ')[0];

  return (
    <>
      <JsonLd data={fichaJsonLd(f, ciudad, url)} />
      <JsonLd data={breadcrumbJsonLd([
        { name: 'Destinos', url: `${BASE}/es/destinos` },
        { name: ciudad, url: `${BASE}/es/destinos/${f.ciudad_base}` },
        { name: f.nombre, url },
      ])} />

      <div className="container-narrow pt-8">
        <Breadcrumbs items={[
          { label: 'Destinos', href: '/es/destinos' },
          { label: ciudad, href: `/es/destinos/${f.ciudad_base}` },
          { label: f.nombre },
        ]} />
      </div>

      <section className="bg-[#2C3F91] text-white">
        <div className="container-narrow grid md:grid-cols-[minmax(280px,400px)_1fr] !px-0 md:!px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f.foto_url} alt={`${f.nombre}, ${f.oficio} en ${ciudad}`} className="w-full h-[380px] md:h-[480px] object-cover object-[50%_18%]" />
          <div className="p-6 md:p-12 self-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {f.logo_url && <img src={f.logo_url} alt={f.negocio || f.titular} className="h-12 w-auto bg-white p-1.5 mb-4" />}
            <h1 className="text-white">{f.nombre}</h1>
            <p className="mt-2 text-white">{f.negocio ? `${f.negocio} · ${ciudad}` : ciudad}</p>
            <p className="my-6 text-2xl md:text-3xl leading-tight font-medium text-white">«{f.frase}»</p>
            <Link href={enlaceCita(f, f.ciudad_base)} className="inline-flex items-center min-h-[50px] px-6 bg-white text-[#2C3F91] font-medium">
              Pedir cita con {nombrePila}
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-narrow">
          <h2>Quién es {f.nombre}</h2>
          <p className="mt-4 text-xl md:text-2xl leading-relaxed">{presentacion(f, ciudad)}</p>
          <p className="mt-4 text-gray-600">Ficha revisada por Health4Spain el {fecha(f.revisada_en)}.</p>
        </div>
      </section>

      <section className="section-alt">
        <div className="container-narrow grid md:grid-cols-2 gap-12">
          <Lista titulo="Lo que hace" items={f.hace} />
          <Lista titulo="Lo que no hace" items={f.no_hace} />
          <Lista titulo="Dónde y cuándo" items={[
            f.direccion && `Oficina: ${f.direccion}`,
            `Horario: ${f.horario}`,
            `Titular: ${f.titular} · NIF ${f.nif}`,
            f.colegio,
          ].filter(Boolean)} />
          <Lista titulo="Qué llevar a la cita" items={f.llevar} />
          <Lista titulo="Lo que hemos comprobado" items={f.comprobado.map((c) => `${c.que} · ${fecha(c.fecha)}`)} />
        </div>
      </section>

      {f.preguntas.length > 0 && (
        <section className="bg-[#2C3F91] text-white py-16">
          <div className="container-narrow">
            <h2 className="text-white mb-8">Lo que más le preguntan a {nombrePila}</h2>
            <dl>
              {f.preguntas.map((p) => (
                <div key={p.pregunta} className="grid md:grid-cols-2 gap-2 md:gap-8 py-5 border-t border-white/30">
                  <dt className="text-xl font-bold">{p.pregunta}</dt>
                  <dd className="text-lg">{p.respuesta}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-white">Responde {f.nombre}. Revisado el {fecha(f.revisada_en)}.</p>
          </div>
        </section>
      )}

      <OpinionesProfesional ficha={f} />

      <section className="section">
        <div className="container-narrow">
          <p className="bg-[#F0F2F9] p-5 text-gray-700">
            <strong>Cuentas claras.</strong> {nombrePila} paga a Health4Spain por cada cita concertada, la contrates o no.
            No nos llevamos nada de lo que tú le pagues. Su teléfono te llega con la cita confirmada.
          </p>
        </div>
      </section>
    </>
  );
}

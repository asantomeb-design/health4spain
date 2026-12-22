import Link from 'next/link';
import { getProfesionalesDeCiudad } from '@/lib/profesionales';

const CORTE = { clipPath: 'polygon(0 0, calc(100% - 28px) 0, 100% 100%, 0 100%)' };

/** Los profesionales de una ciudad, cada uno en su carpeta. Sin fichas publicadas, no pinta nada. */
export default async function ProfesionalesCiudad({ slug, nombre }: { slug: string; nombre: string }) {
  const fichas = await getProfesionalesDeCiudad(slug);
  if (fichas.length === 0) return null;

  return (
    <section className="section" id="te-esperan">
      <div className="container-narrow">
        <h2 className="mb-4">En {nombre} ya te esperan</h2>
        <p className="text-lg text-gray-600 max-w-2xl">
          Profesionales que atienden en tu idioma. Elige con quién quieres hablar y pide tu cita.
        </p>
        {fichas.map((f) => (
          <article key={f.slug} className="mt-10">
            <p className="inline-block bg-[#2C3F91] text-white font-bold pl-5 pr-12 pt-3 pb-2" style={CORTE}>
              {f.pestana}
            </p>
            <div className="grid md:grid-cols-[270px_1fr] bg-[#2C3F91] text-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.foto_url} alt={`${f.nombre}, ${f.oficio}`} loading="lazy" className="w-full h-80 object-cover object-[50%_18%]" />
              <div className="p-6 md:p-8 self-center">
                <h3 className="text-3xl font-bold text-white">{f.nombre}</h3>
                {f.negocio && <p className="text-white">{f.negocio}</p>}
                <p className="mt-4 text-xl leading-snug text-white max-w-md">«{f.frase}»</p>
                <p className="mt-4 text-white">{f.idiomas.join(', ')}</p>
                <Link
                  href={`/es/destinos/${f.ciudad_base}/${f.slug}`}
                  className="inline-flex items-center min-h-[48px] mt-6 px-6 bg-white text-[#2C3F91] font-medium"
                >
                  Abrir la carpeta de {f.nombre.split(' ')[0]}
                </Link>
              </div>
            </div>
          </article>
        ))}
        <p className="mt-10 bg-[#F0F2F9] p-5 text-gray-700">
          <strong>Cómo se ordenan.</strong> Por orden alfabético. Los profesionales pagan a Health4Spain por cada cita
          concertada, pero nadie paga por salir antes. Para ti, concertar la cita no tiene coste.
        </p>
      </div>
    </section>
  );
}

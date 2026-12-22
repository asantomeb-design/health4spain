import { getGuiasDeCiudad } from '@/lib/contenido-local';
import { fecha, notaMedia, opinionesVisibles, type FichaProfesional, type Opinion } from '@/lib/profesionales';

const A_LA_VISTA = 4;

function Tarjeta({ opinion: o, profesional }: { opinion: Opinion; profesional: string }) {
  return (
    <li className="py-6 border-t border-gray-300 grid md:grid-cols-[180px_1fr] gap-2 md:gap-8">
      <div>
        <p className="font-bold text-[#2C3F91]">{o.puntos} de 5</p>
        <p>{o.nombre}</p>
        <p className="text-gray-600">{fecha(o.fecha)}</p>
      </div>
      <div>
        <p className="text-lg leading-relaxed break-words">{o.texto}</p>
        {o.respuesta && (
          <div className="mt-4 pl-4 border-l-4 border-[#00AEDB]">
            <p className="font-bold">
              Responde {profesional}
              {o.respuesta_fecha && <span className="font-normal text-gray-600"> · {fecha(o.respuesta_fecha)}</span>}
            </p>
            <p className="mt-1 break-words">{o.respuesta}</p>
          </div>
        )}
      </div>
    </li>
  );
}

/** Opiniones de clientes, de la más reciente a la más antigua. Sin opiniones, no pinta nada. */
export default async function OpinionesProfesional({ ficha }: { ficha: FichaProfesional }) {
  const opiniones = opinionesVisibles(ficha);
  if (opiniones.length === 0) return null;

  const profesional = ficha.nombre.split(' ')[0];
  const hayGuia = (await getGuiasDeCiudad(ficha.ciudad_base, 'es', 1)).length > 0;
  const resto = opiniones.slice(A_LA_VISTA);

  return (
    <section className="section">
      <div className="container-narrow">
        <h2>Lo que cuentan quienes ya fueron</h2>
        <p className="mt-4 text-xl">
          <strong className="text-[#2C3F91]">{notaMedia(opiniones)} de 5</strong> con{' '}
          {opiniones.length === 1 ? '1 opinión' : `${opiniones.length} opiniones`}
        </p>
        <p className="mt-2 mb-8 text-gray-600">
          Solo opina quien acudió a una cita reservada aquí. Publicamos las buenas y las malas.
          {hayGuia && ' Quien opina recibe una guía de su ciudad, sea cual sea su nota.'}
        </p>
        <ul>
          {opiniones.slice(0, A_LA_VISTA).map((o, i) => <Tarjeta key={i} opinion={o} profesional={profesional} />)}
        </ul>
        {resto.length > 0 && (
          <details>
            <summary className="py-4 border-t border-gray-300 cursor-pointer font-medium text-[#2C3F91]">
              {resto.length === 1 ? 'Ver 1 opinión más' : `Ver ${resto.length} opiniones más`}
            </summary>
            <ul>
              {resto.map((o, i) => <Tarjeta key={i} opinion={o} profesional={profesional} />)}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}

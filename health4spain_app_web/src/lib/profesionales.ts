import { lecturaServidor } from './lectura';

export interface Opinion {
  nombre: string;
  puntos: number;
  texto: string;
  fecha: string;
  respuesta: string | null;
  respuesta_fecha: string | null;
}

/** Ficha pública de un profesional (tabla fichas_profesionales). */
export interface FichaProfesional {
  slug: string;
  nombre: string;
  negocio: string | null;
  titular: string;
  nif: string;
  oficio: string;
  pestana: string;
  servicio_slug: string;
  ciudad_base: string;
  ciudades: string[];
  direccion: string | null;
  modalidad: string;
  idiomas: string[];
  frase: string;
  hace: string[];
  no_hace: string[];
  llevar: string[];
  horario: string;
  primera_consulta: string;
  colegio: string | null;
  foto_url: string;
  logo_url: string | null;
  preguntas: { pregunta: string; respuesta: string }[];
  comprobado: { que: string; fecha: string }[];
  opiniones: Opinion[];
  revisada_en: string;
  updated_at: string;
}

/** La tabla aún no existe: para la web es lo mismo que no tener profesionales. */
const SIN_TABLA = ['PGRST205', '42P01'];

/** Fichas publicadas en una ciudad. Si la base falla, la ciudad se pinta sin el bloque. */
export async function getProfesionalesDeCiudad(ciudad: string): Promise<FichaProfesional[]> {
  try {
    const { data, error } = await lecturaServidor()
      .from('fichas_profesionales')
      .select('*')
      .eq('estado', 'publicada')
      .contains('ciudades', [ciudad])
      .order('nombre');
    return error || !data ? [] : (data as FichaProfesional[]);
  } catch {
    return [];
  }
}

/** Una ficha publicada, o null si no existe. Si la base falla, lanza error: así no sale un 404 falso. */
export async function getProfesional(slug: string): Promise<FichaProfesional | null> {
  const { data, error } = await lecturaServidor()
    .from('fichas_profesionales')
    .select('*')
    .eq('slug', slug)
    .eq('estado', 'publicada')
    .maybeSingle();
  if (error && SIN_TABLA.includes(error.code)) return null;
  if (error) throw new Error(`Supabase no responde: ${error.message}`);
  return data as FichaProfesional | null;
}

/** «español, inglés y francés» */
export function enumera(lista: string[]): string {
  return new Intl.ListFormat('es', { type: 'conjunction' }).format(lista);
}

export function fecha(iso: string): string {
  return new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));
}

/** Presentación que buscadores y asistentes pueden citar. Sale entera de datos comprobados, sin adjetivos. */
export function presentacion(f: FichaProfesional, ciudad: string): string {
  return `${f.nombre} trabaja como ${f.oficio} en ${ciudad} y atiende en ${enumera(f.idiomas.map((i) => i.toLowerCase()))}, ${f.modalidad}. ` +
    `Servicios: ${enumera(f.hace)}. La primera consulta ${f.primera_consulta}.`;
}

/** Ciudades con la guía que recibe quien opina ya publicada (no son los artículos del blog). Añadir el slug al publicarla. */
export const CIUDADES_CON_GUIA: string[] = [];

/** Los servicios sanitarios no publican opiniones. */
const SIN_OPINIONES = ['dental', 'fisioterapia', 'optica'];

export function opinionesVisibles(f: FichaProfesional): Opinion[] {
  return SIN_OPINIONES.includes(f.servicio_slug) ? [] : f.opiniones;
}

/** «4,3»: media de todas las publicadas, buenas y malas. */
export function notaMedia(opiniones: Opinion[]): string {
  const media = opiniones.reduce((suma, o) => suma + o.puntos, 0) / opiniones.length;
  return media.toLocaleString('es-ES', { maximumFractionDigits: 1 });
}

export function enlaceCita(f: FichaProfesional, ciudad: string): string {
  const mensaje = encodeURIComponent(`Quiero cita con ${f.nombre}`);
  return `/es/solicitar?servicio=${f.servicio_slug}&ciudad=${ciudad}&mensaje=${mensaje}`;
}

/** Datos estructurados: repiten lo que se lee en la ficha, nada más. */
export function fichaJsonLd(f: FichaProfesional, ciudad: string, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url,
    dateModified: f.revisada_en,
    mainEntity: {
      '@type': 'Person',
      name: f.nombre,
      jobTitle: f.oficio,
      image: f.foto_url,
      description: presentacion(f, ciudad),
      knowsLanguage: f.idiomas,
      worksFor: {
        '@type': 'ProfessionalService',
        name: f.negocio || f.titular,
        legalName: f.titular,
        taxID: f.nif,
        areaServed: ciudad,
        ...(f.direccion ? { address: { '@type': 'PostalAddress', streetAddress: f.direccion, addressLocality: ciudad, addressCountry: 'ES' } } : {}),
      },
    },
  };
}

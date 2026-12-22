import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Lecturas públicas con caché.
 *
 * El layout raíz lee la cabecera del idioma, así que Next genera cada página en
 * cada visita y el `revalidate` de las páginas no se aplica. Sin esta caché, cada
 * visita repetía todas las consultas y un rastreo de Google bastaba para saturar
 * la base (caída del 22/12/2026). Next solo guarda las respuestas 200: un fallo
 * de la base no se queda en la caché.
 */
export const SEGUNDOS_CACHE = 300;

const fetchConCache: typeof fetch = (input, init) =>
  fetch(input, { ...init, next: { revalidate: SEGUNDOS_CACHE } } as RequestInit);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const opciones = {
  auth: { autoRefreshToken: false, persistSession: false },
  global: { fetch: fetchConCache },
};

/** Con la clave pública: solo ve lo que ve cualquier visitante. */
export const lecturaPublica: SupabaseClient = createClient(
  url,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
  opciones
);

/** Con la clave de servicio, solo en el servidor. Para leer, nunca para escribir. */
export const lecturaServidor = (): SupabaseClient =>
  createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, opciones);

/**
 * Hora actual redondeada a 5 minutos, para filtrar por `published_at`. Con la hora
 * exacta cada consulta sería distinta y la caché no serviría.
 */
export function ahoraParaCache(): string {
  const paso = SEGUNDOS_CACHE * 1000;
  return new Date(Math.floor(Date.now() / paso) * paso).toISOString();
}

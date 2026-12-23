import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';

// 23/12/2026: cuenta visitas y botones de las páginas de profesionales por origen (?src=).
// Solo día, página, origen y evento: ni IP, ni navegador, ni cookies. Tabla: supabase/20-profesionales-visitas.sql
export const dynamic = 'force-dynamic';

const PAGINAS = ['landing', 'presentacion'];
const EVENTOS = ['visita', 'plaza', 'correo', 'whatsapp', 'enviado'];

export async function POST(req: NextRequest) {
  const nada = new NextResponse(null, { status: 204 });
  try {
    const origin = req.headers.get('origin');
    if (!origin || new URL(origin).host !== req.headers.get('host')) return nada;
    if (Number(req.headers.get('content-length')) > 500) return nada;
    const b = await req.json();
    if (!PAGINAS.includes(b?.pagina) || !EVENTOS.includes(b?.evento)) return nada;
    const src = String(b.src || '').toLowerCase();
    const { error } = await createServerSupabaseClient()
      .from('profesionales_visitas')
      .insert({ pagina: b.pagina, evento: b.evento, src: /^[a-z0-9][a-z0-9_-]{2,39}$/.test(src) ? src : 'directo' })
      .abortSignal(AbortSignal.timeout(3000));
    if (error) console.error('profesionales-visita', error.code);
  } catch (e) {
    console.error('profesionales-visita', e instanceof Error ? e.name : 'error');
  }
  return nada;
}

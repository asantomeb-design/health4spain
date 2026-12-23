import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';

// 23/12/2026: respuestas anónimas a «¿Te ha sido útil?» y «¿Qué te habría gustado saber?».
// No guarda IP, nombre ni correo. El segundo envío (el texto) completa la fila del primero (el voto).
export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ORIGENES = ['articulo', 'guia', 'opiniones'];
const IDIOMAS = ['es', 'en', 'fr', 'de', 'pt'];
const VENTANA_MS = 10 * 60 * 1000;
const intentos = new Map<string, number[]>();

function demasiados(ip: string) {
  const ahora = Date.now();
  if (intentos.size > 5000) intentos.clear();
  const previos = (intentos.get(ip) || []).filter((t) => ahora - t < VENTANA_MS);
  previos.push(ahora);
  intentos.set(ip, previos);
  return previos.length > 30;
}

export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin');
  let mismoSitio = false;
  try {
    mismoSitio = !!origin && new URL(origin).host === req.headers.get('host');
  } catch {
    mismoSitio = false;
  }
  if (!mismoSitio) return NextResponse.json({ ok: false }, { status: 403 });
  if (Number(req.headers.get('content-length')) > 5000) return NextResponse.json({ ok: false }, { status: 413 });

  const b = await req.json().catch(() => null);
  const texto = typeof b?.texto === 'string' ? b.texto.trim().slice(0, 600) : '';
  const util = typeof b?.util === 'boolean' ? b.util : null;
  const ruta = typeof b?.ruta === 'string' ? b.ruta.slice(0, 200) : '';
  if (!b || !UUID.test(b.id) || !ORIGENES.includes(b.origen) || !IDIOMAS.includes(b.idioma)
    || !ruta.startsWith('/') || (util === null && !texto)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Robots: misma respuesta que un envío correcto, sin guardar nada.
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '';
  if (b.hp || !(Number(b.ms) > 1500) || (ip && demasiados(ip))) return NextResponse.json({ ok: true });

  const { error } = await createServerSupabaseClient()
    .from('utilidad_contenido')
    .upsert({ id: b.id, origen: b.origen, ruta, idioma: b.idioma, util, texto: texto || null }, { onConflict: 'id' });
  if (error) {
    console.error('utilidad', error.code);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}

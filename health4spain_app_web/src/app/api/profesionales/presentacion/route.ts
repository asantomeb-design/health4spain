import { NextRequest, NextResponse } from 'next/server';

// 23/12/2026: «Mándamela por correo» de /es/profesionales/presentacion. Igual que la lista de espera:
// aquí se comprueba el origen y el permiso se guarda en el CRM desde la API de coasemed.com.
export const dynamic = 'force-dynamic';

const API = 'https://coasemed.com/api/colaboradores/presentacion';
const FALLO = 'No hemos podido guardar tu petición. Inténtalo de nuevo en unos minutos.';

const txt = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin');
  let mismoSitio = false;
  try {
    mismoSitio = !!origin && new URL(origin).host === req.headers.get('host');
  } catch {
    mismoSitio = false;
  }
  if (!mismoSitio) return NextResponse.json({ ok: false, error: 'Origen no permitido.' }, { status: 403 });

  const tipo = req.headers.get('content-type') || '';
  if (!/^application\/json\b/i.test(tipo) || Number(req.headers.get('content-length')) > 10_000) {
    return NextResponse.json({ ok: false, error: 'Formato no permitido.' }, { status: 413 });
  }
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== 'object') {
    return NextResponse.json({ ok: false, error: 'Faltan los datos del formulario.' }, { status: 400 });
  }

  try {
    const r = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        nombre: txt(b.nombre, 120),
        categoria: txt(b.categoria, 40),
        otro: txt(b.otro, 300),
        zona: txt(b.zona, 160),
        ciudad: txt(b.ciudad, 40),
        email: txt(b.email, 160),
        consent: b.consent === true,
        campana: txt(b.campana, 80) || 'directo',
        empresa_web: txt(b.empresa_web, 80),
        reto: txt(b.reto, 200),
        solucion: typeof b.solucion === 'number' ? b.solucion : null,
      }),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j?.ok) {
      console.error('profesionales-presentacion', r.status);
      return NextResponse.json({ ok: false, codigo: j?.codigo, error: j?.error || FALLO }, { status: [400, 403].includes(r.status) ? r.status : 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('profesionales-presentacion', e instanceof Error ? e.name : 'error');
    return NextResponse.json({ ok: false, error: FALLO }, { status: 502 });
  }
}

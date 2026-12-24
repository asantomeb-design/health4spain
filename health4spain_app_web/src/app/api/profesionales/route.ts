import { NextRequest, NextResponse } from 'next/server';

// 22/12/2026: formulario de /es/profesionales (lista de espera de colaboradores).
// Los datos entran en el CRM por la API que ya lo hacía desde coasemed.com: aquí solo se
// comprueba el origen y se reenvían. No pasa por /api/leads, que es el de los clientes.
export const dynamic = 'force-dynamic';

const API = 'https://coasemed.com/api/colaboradores';
const FALLO = 'No hemos podido guardar tus datos. Inténtalo de nuevo en unos minutos.';

const txt = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Reto contra robots: lo firma y lo comprueba la API de coasemed.com; aquí solo se pasa.
export async function GET() {
  try {
    const r = await fetch(`${API}/reto`, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(String(r.status));
    return NextResponse.json(await r.json(), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}

export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin');
  let mismoSitio = false;
  try {
    mismoSitio = !!origin && new URL(origin).host === req.headers.get('host');
  } catch {
    mismoSitio = false;
  }
  if (!mismoSitio) {
    return NextResponse.json({ ok: false, error: 'Origen no permitido.' }, { status: 403 });
  }

  const tipo = req.headers.get('content-type') || '';
  if (!/^application\/json\b/i.test(tipo) || Number(req.headers.get('content-length')) > 10_000) {
    return NextResponse.json({ ok: false, error: 'Formato no permitido.' }, { status: 413 });
  }

  const b = await req.json().catch(() => null);
  if (!b || typeof b !== 'object') {
    return NextResponse.json({ ok: false, error: 'Faltan los datos del formulario.' }, { status: 400 });
  }

  // Una categoría «otro» exige que se cuente el servicio; se comprueba antes de añadir el resto de la nota.
  const otro = txt(b.otro, 300);
  if (b.categoria === 'otro' && !otro) {
    return NextResponse.json({ ok: false, error: 'Cuéntanos qué servicio ofreces.' }, { status: 400 });
  }

  try {
    const r = await fetch(`${API}/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        nombre: txt(b.nombre, 120),
        categoria: txt(b.categoria, 40),
        zona: txt(b.zona, 1200),
        zonas_cerca: txt(b.zonas_cerca, 1200),
        ciudad: txt(b.ciudad, 40),
        idiomas: txt(b.idiomas, 160),
        contacto: txt(b.contacto, 40),
        email: txt(b.email, 160),
        otro: [otro, txt(b.atiende, 60) && `Atiende: ${txt(b.atiende, 60)}`, 'Desde health4spain.com/es/profesionales']
          .filter(Boolean)
          .join(' · '),
        consent: b.consent === true,
        campana: txt(b.campana, 80) || 'directo',
        empresa_web: txt(b.empresa_web, 80),
        reto: txt(b.reto, 200),
        solucion: typeof b.solucion === 'number' ? b.solucion : null,
      }),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j?.ok) {
      console.error('profesionales', r.status);
      return NextResponse.json({ ok: false, codigo: j?.codigo, error: j?.error || FALLO }, { status: [400, 403].includes(r.status) ? r.status : 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('profesionales', e instanceof Error ? e.name : 'error');
    return NextResponse.json({ ok: false, error: FALLO }, { status: 502 });
  }
}

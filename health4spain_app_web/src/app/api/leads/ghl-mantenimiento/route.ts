import { NextRequest, NextResponse } from 'next/server';
import { LOCATION_H4S } from '@/lib/mar-ia-crm';

// 09/12/2026 (Taller): mantenimiento puntual del canal formulario → GHL. Solo existe en las
// previews de Vercel (protegidas por el login de Vercel); en producción responde 404.
//  - ?accion=diagnostico → usuarios de la location y correo de la location, para saber a quién avisar.
//  - ?accion=verificar&contacto=ID → asignación, tags, tareas, notas y oportunidades de un contacto.
// El volcado de los 41 leads antiguos (09/12, con el sí de Adol) ya se hizo y se quitó de aquí para
// que no se repita por error: duplicaría las oportunidades.
export const maxDuration = 300;
export const dynamic = 'force-dynamic';

const GHL_API = 'https://services.leadconnectorhq.com';

export async function GET(request: NextRequest) {
  if (process.env.VERCEL_ENV !== 'preview') return new NextResponse(null, { status: 404 });
  const token = process.env.H4S_GHL_TOKEN;
  if (!token) return NextResponse.json({ error: 'sin H4S_GHL_TOKEN en preview' }, { status: 500 });
  const locationId = process.env.H4S_GHL_LOCATION_ID || LOCATION_H4S;
  const cab = { Authorization: `Bearer ${token}`, Version: '2021-07-28' };
  const q = new URL(request.url).searchParams;

  if (q.get('accion') === 'diagnostico') {
    const u = await fetch(`${GHL_API}/users/?locationId=${locationId}`, { headers: cab });
    const users = ((await u.json().catch(() => ({})))?.users || []).map(
      (x: { id: string; name?: string; email?: string; roles?: { role?: string }; deleted?: boolean }) => ({
        id: x.id, name: x.name, email: x.email, role: x.roles?.role, deleted: x.deleted,
      }),
    );
    const l = await fetch(`${GHL_API}/locations/${locationId}`, { headers: cab });
    const loc = (await l.json().catch(() => ({})))?.location || {};
    // Si el token no tiene permiso de usuarios, el id del usuario se saca de quién tiene asignadas
    // las oportunidades y contactos que ya existen.
    const o = await fetch(`${GHL_API}/opportunities/search?location_id=${locationId}&limit=100`, { headers: cab });
    const opps: { assignedTo?: string }[] = (await o.json().catch(() => ({})))?.opportunities || [];
    const c = await fetch(`${GHL_API}/contacts/?locationId=${locationId}&limit=100`, { headers: cab });
    const contactos: { assignedTo?: string }[] = (await c.json().catch(() => ({})))?.contacts || [];
    const cuenta = (xs: { assignedTo?: string }[]) =>
      xs.reduce<Record<string, number>>((acc, x) => { const k = x.assignedTo || '(sin asignar)'; acc[k] = (acc[k] || 0) + 1; return acc; }, {});
    const ids = [...new Set([...opps, ...contactos].map((x) => x.assignedTo).filter(Boolean))] as string[];
    const fichas = await Promise.all(ids.map(async (uid) => {
      const r = await fetch(`${GHL_API}/users/${uid}`, { headers: cab });
      const d = await r.json().catch(() => ({}));
      const ultimas = (opps as { assignedTo?: string; updatedAt?: string; pipelineId?: string; source?: string }[])
        .filter((x) => x.assignedTo === uid).map((x) => `${x.updatedAt?.slice(0, 10)} ${x.source ?? ''}`).sort().slice(-3);
      return { id: uid, status: r.status, name: d?.name, email: d?.email, role: d?.roles?.role, ultimas };
    }));
    return NextResponse.json({
      fichas,
      asignados_oportunidades: { status: o.status, total: opps.length, por_usuario: cuenta(opps) },
      asignados_contactos: { status: c.status, total: contactos.length, por_usuario: cuenta(contactos) },
      usuarios_status: u.status, usuarios: users,
      location_status: l.status, location: { name: loc.name, email: loc.email, phone: loc.phone },
    });
  }

  if (q.get('accion') === 'verificar' && q.get('contacto')) {
    const id = q.get('contacto');
    const j = async (ruta: string) => { const r = await fetch(`${GHL_API}${ruta}`, { headers: cab }); return { status: r.status, d: await r.json().catch(() => ({})) }; };
    const c = await j(`/contacts/${id}`);
    const t = await j(`/contacts/${id}/tasks`);
    const n = await j(`/contacts/${id}/notes`);
    const o = await j(`/opportunities/search?location_id=${locationId}&contact_id=${id}`);
    return NextResponse.json({
      contacto: { status: c.status, assignedTo: c.d?.contact?.assignedTo, tags: c.d?.contact?.tags, source: c.d?.contact?.source },
      tareas: { status: t.status, lista: (t.d?.tasks || []).map((x: { title?: string; assignedTo?: string; dueDate?: string }) => ({ title: x.title, assignedTo: x.assignedTo, dueDate: x.dueDate })) },
      notas: { status: n.status, total: (n.d?.notes || []).length },
      oportunidades: { status: o.status, lista: (o.d?.opportunities || []).map((x: { name?: string; assignedTo?: string; pipelineStageId?: string }) => ({ name: x.name, assignedTo: x.assignedTo, etapa: x.pipelineStageId })) },
    });
  }

  return NextResponse.json({ uso: '?accion=diagnostico | ?accion=verificar&contacto=ID' });
}

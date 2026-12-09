import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { LOCATION_H4S } from '@/lib/mar-ia-crm';
import { enviarLeadWebAGhl } from '@/lib/lead-web-ghl';
import { serviciosEs, parseServiciosSlug } from '@/lib/ghl-spanish-labels';
import type { Lead } from '@/lib/types';

// 09/12/2026 (Taller): mantenimiento puntual del canal formulario → GHL. Solo existe en las
// previews de Vercel (protegidas por el login de Vercel); en producción responde 404.
//  - ?accion=diagnostico → usuarios de la location y correo de la location, para saber a quién avisar.
//  - ?accion=volcar&confirmar=si&offset=0&limit=10 → sube a GHL los leads de Supabase que nunca
//    llegaron (Adol dio el sí el 09/12). Entran en «Nuevo», con tag lead-recuperado-web, sin W1.
export const maxDuration = 300;
export const dynamic = 'force-dynamic';

const GHL_API = 'https://services.leadconnectorhq.com';
// Prueba del propio Adol del 04/12: no es un cliente.
const EXCLUIR = new Set(['e8cec47d-fd10-4449-95b9-1ba8e5584e74']);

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

  if (q.get('accion') === 'volcar' && q.get('confirmar') === 'si') {
    const offset = Number(q.get('offset') || 0);
    const limit = Math.min(Number(q.get('limit') || 10), 15);
    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase
      .from('leads').select('*').eq('status', 'nuevo')
      .order('created_at', { ascending: true }).range(offset, offset + limit - 1);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const out: { lead: string; contacto: string | null }[] = [];
    for (const lead of (data || []) as Lead[]) {
      if (EXCLUIR.has(lead.id)) { out.push({ lead: lead.id, contacto: 'excluido' }); continue; }
      const servicios = parseServiciosSlug(lead.servicio).map((s) => (s === 'seguros-de-salud' ? 'seguros' : s));
      const id = await enviarLeadWebAGhl(
        {
          nombre: lead.nombre, email: lead.email, codigo_pais: lead.codigo_pais, telefono: lead.telefono,
          pais_origen: lead.pais_origen, fecha_nacimiento: lead.fecha_nacimiento, servicios,
          ciudad: lead.ciudad, urgencia: lead.urgencia, mensaje: lead.mensaje,
          idioma: lead.idioma_preferido || 'es', landing_page: lead.landing_page,
          utm_source: lead.utm_source, utm_medium: lead.utm_medium, utm_campaign: lead.utm_campaign,
        },
        serviciosEs(servicios),
        undefined,
        undefined,
        { recuperado: true, fecha: String(lead.created_at).slice(0, 10) },
      );
      out.push({ lead: lead.id, contacto: id });
      await new Promise((r) => setTimeout(r, 400));
    }
    return NextResponse.json({ offset, procesados: out.length, resultados: out });
  }

  return NextResponse.json({ uso: '?accion=diagnostico | ?accion=volcar&confirmar=si&offset=0&limit=10' });
}

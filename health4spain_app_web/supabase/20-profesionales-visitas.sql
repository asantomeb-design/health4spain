-- 23/12/2026: visitas y botones de las páginas de profesionales, por origen. Sin datos personales.
create table if not exists public.profesionales_visitas (
  id bigint generated always as identity primary key,
  dia date not null default (now() at time zone 'Europe/Madrid')::date,
  pagina text not null check (pagina in ('landing', 'presentacion')),
  evento text not null check (evento in ('visita', 'plaza', 'correo', 'whatsapp', 'enviado')),
  src text not null default 'directo' check (char_length(src) <= 40)
);
create index if not exists profesionales_visitas_dia on public.profesionales_visitas (dia, src);
-- RLS sin políticas: solo escribe y lee el servidor (service role).
alter table public.profesionales_visitas enable row level security;

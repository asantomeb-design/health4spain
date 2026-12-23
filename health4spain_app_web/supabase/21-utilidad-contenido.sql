-- 23/12/2026: respuestas a «¿Te ha sido útil?» (artículos y guías) y a «¿Qué te habría gustado saber
-- antes de llegar?» (página de opiniones). Anónimas: sin nombre, correo ni IP. No son reseñas.
-- Solo entra y lee el servidor (service role); RLS sin políticas cierra el acceso público.
create table if not exists public.utilidad_contenido (
  id uuid primary key,
  created_at timestamptz not null default now(),
  origen text not null check (origen in ('articulo', 'guia', 'opiniones')),
  ruta text not null check (char_length(ruta) <= 200),
  idioma text not null check (idioma in ('es', 'en', 'fr', 'de', 'pt')),
  util boolean,
  texto text check (char_length(texto) <= 600),
  revisado boolean not null default false
);
alter table public.utilidad_contenido enable row level security;
revoke all on public.utilidad_contenido from anon, authenticated;
create index if not exists idx_utilidad_contenido_pendiente on public.utilidad_contenido (created_at) where not revisado;

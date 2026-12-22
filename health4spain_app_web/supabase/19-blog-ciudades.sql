-- 22/12/2026: ciudades de cada artículo del blog (slugs de ciudades_catalogo, hasta tres).
-- La página de ciudad enseña y enlaza sus artículos; el artículo enlaza de vuelta a la ciudad.
ALTER TABLE public.blog_posts
  ADD COLUMN IF NOT EXISTS ciudades text[] NOT NULL DEFAULT '{}';

ALTER TABLE public.blog_posts
  DROP CONSTRAINT IF EXISTS blog_posts_ciudades_max3;
ALTER TABLE public.blog_posts
  ADD CONSTRAINT blog_posts_ciudades_max3 CHECK (cardinality(ciudades) <= 3);

CREATE INDEX IF NOT EXISTS idx_blog_posts_ciudades
  ON public.blog_posts USING gin (ciudades);

COMMENT ON COLUMN public.blog_posts.ciudades IS
  'Slugs de ciudades_catalogo a las que pertenece el artículo (máx. 3).';

-- 22/12/2026: ficha pública de cada profesional. SIN APLICAR: se ejecuta cuando Adol lo apruebe.
-- Solo guarda lo que se publica. Teléfono, correo y documentos se quedan en `partners`.
CREATE TABLE IF NOT EXISTS public.fichas_profesionales (
  slug              text PRIMARY KEY CHECK (slug ~ '^[a-z0-9-]{3,60}$'),
  partner_id        uuid REFERENCES public.partners(id) ON DELETE CASCADE,
  estado            text NOT NULL DEFAULT 'borrador'
                    CHECK (estado IN ('borrador', 'revision', 'publicada', 'oculta')),
  nombre            text NOT NULL CHECK (char_length(nombre) <= 40),
  negocio           text,
  titular           text NOT NULL,
  nif               text NOT NULL,
  oficio            text NOT NULL,          -- «gestora», «agente inmobiliario»: se lee en la presentación
  pestana           text NOT NULL,          -- «Empadronarte y pedir el NIE»: lo que resuelve
  servicio_slug     text NOT NULL,
  ciudad_base       text NOT NULL,          -- slug de ciudades_catalogo; da la URL única
  ciudades          text[] NOT NULL CHECK (cardinality(ciudades) >= 1),
  direccion         text,                   -- solo si recibe al público
  modalidad         text NOT NULL,          -- «en su oficina o por videollamada»
  idiomas           text[] NOT NULL CHECK (cardinality(idiomas) >= 1),
  frase             text NOT NULL CHECK (char_length(frase) BETWEEN 30 AND 90),
  hace              text[] NOT NULL CHECK (cardinality(hace) BETWEEN 1 AND 6),
  no_hace           text[] NOT NULL DEFAULT '{}',
  llevar            text[] NOT NULL DEFAULT '{}',
  horario           text NOT NULL,
  primera_consulta  text NOT NULL,          -- «dura 30 minutos y cuesta 30 €, IVA incluido»
  colegio           text,                   -- colegio y número, o autorización sanitaria
  foto_url          text NOT NULL,
  logo_url          text,
  preguntas         jsonb NOT NULL DEFAULT '[]',  -- [{pregunta, respuesta}], hasta tres
  comprobado        jsonb NOT NULL DEFAULT '[]',  -- [{que, fecha}], solo lo comprobado de verdad
  -- [{nombre, puntos, texto, fecha, respuesta, respuesta_fecha}], de la más reciente a la más antigua.
  -- Copia de las publicadas en la reserva de citas: la web no consulta el CRM en cada visita.
  opiniones         jsonb NOT NULL DEFAULT '[]',
  revisada_en       date NOT NULL DEFAULT current_date,
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CHECK (ciudad_base = ANY (ciudades)),
  -- Los servicios sanitarios no publican opiniones.
  CHECK (servicio_slug NOT IN ('dental', 'fisioterapia', 'optica') OR opiniones = '[]'::jsonb)
);

CREATE INDEX IF NOT EXISTS idx_fichas_ciudades ON public.fichas_profesionales USING gin (ciudades);

-- Sin políticas: solo la lee el servidor, con la clave de servicio.
ALTER TABLE public.fichas_profesionales ENABLE ROW LEVEL SECURITY;

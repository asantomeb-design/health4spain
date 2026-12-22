// =============================================
// HEALTH4SPAIN - Constantes de la aplicación
// =============================================

// Imágenes hero por página (Adobe Stock, WebP para mejor LCP)
export const HERO_IMAGES = {
  home: '/images/hero-home.webp',
  servicios: '/images/hero-servicios.webp',
  destinos: '/images/hero-destinos.webp',
  contacto: '/images/hero-contacto.webp',
  sobreNosotros: '/images/hero-nosotros.webp',
} as const;

/** @deprecated Use HERO_IMAGES.home instead */
export const HERO_IMAGE_URL = HERO_IMAGES.home;

// Logos en WebP para mejor LCP y carga rápida
export const LOGO_PATHS = {
  siglas: '/images/h4s siglas color_recortado.webp',  // Navbar / menú
  vertical: '/images/h4s vertical color_recortado.webp',
  // 02/12/2026 (Adol, "utiliza los logos nuevos"): horizontal apuntaba por
  // error al archivo vertical — ya existe el recorte horizontal real
  // (sin eslogan, misma extracción que el resto), se usa el suyo.
  horizontal: '/images/h4s horizontal_recortado.webp',
} as const;

// Configuración del sitio
export const SITE_CONFIG = {
  name: 'Health4Spain',
  tagline: 'Tu nueva vida en España',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.health4spain.com',
  email: 'info@health4spain.com',
  phone: '+34 614 404 562',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '34614404562',
};

// Idiomas soportados
export const LANGUAGES = [
  { code: 'es', name: 'Español', flag: '🇪🇸', locale: 'es-ES' },
  { code: 'en', name: 'English', flag: '🇬🇧', locale: 'en-GB' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪', locale: 'de-DE' },
  { code: 'fr', name: 'Français', flag: '🇫🇷', locale: 'fr-FR' },
] as const;

export type LanguageCode = typeof LANGUAGES[number]['code'];

// Servicios disponibles
export const SERVICES = [
  { 
    slug: 'seguros', 
    icon: '🏥',
    name: { es: 'Seguros de Salud', en: 'Health Insurance', de: 'Krankenversicherung', fr: 'Assurance Santé' },
  },
  { 
    slug: 'abogados', 
    icon: '⚖️',
    name: { es: 'Abogados', en: 'Lawyers', de: 'Rechtsanwälte', fr: 'Avocats' },
  },
  { 
    slug: 'inmobiliarias', 
    icon: '🏠',
    name: { es: 'Inmobiliarias', en: 'Real Estate', de: 'Immobilien', fr: 'Immobilier' },
  },
  { 
    slug: 'gestorias', 
    icon: '📋',
    name: { es: 'Gestorías', en: 'Admin Services', de: 'Verwaltung', fr: 'Services Administratifs' },
  },
] as const;

export type ServiceSlug = typeof SERVICES[number]['slug'];

// Ciudades disponibles - LAS 19 CIUDADES ESTRATÉGICAS
// Región de Murcia (12) + Provincia de Alicante (7)
export const CITIES = [
  // REGIÓN DE MURCIA (12 ciudades)
  { slug: 'murcia', name: 'Murcia', province: 'Murcia', popular: true },
  { slug: 'cartagena', name: 'Cartagena', province: 'Murcia', popular: true },
  { slug: 'lorca', name: 'Lorca', province: 'Murcia', popular: false },
  { slug: 'mazarron', name: 'Mazarrón', province: 'Murcia', popular: false },
  { slug: 'torre-pacheco', name: 'Torre Pacheco', province: 'Murcia', popular: false },
  { slug: 'san-javier', name: 'San Javier', province: 'Murcia', popular: false },
  { slug: 'san-pedro-pinatar', name: 'San Pedro del Pinatar', province: 'Murcia', popular: false },
  { slug: 'molina-de-segura', name: 'Molina de Segura', province: 'Murcia', popular: false },
  { slug: 'aguilas', name: 'Águilas', province: 'Murcia', popular: false },
  { slug: 'cieza', name: 'Cieza', province: 'Murcia', popular: false },
  { slug: 'jumilla', name: 'Jumilla', province: 'Murcia', popular: false },
  { slug: 'yecla', name: 'Yecla', province: 'Murcia', popular: false },
  
  // PROVINCIA DE ALICANTE (7 ciudades)
  { slug: 'alicante', name: 'Alicante', province: 'Alicante', popular: true },
  { slug: 'elche', name: 'Elche', province: 'Alicante', popular: false },
  { slug: 'torrevieja', name: 'Torrevieja', province: 'Alicante', popular: true },
  { slug: 'orihuela', name: 'Orihuela', province: 'Alicante', popular: false },
  { slug: 'rojales', name: 'Rojales', province: 'Alicante', popular: false },
  { slug: 'benidorm', name: 'Benidorm', province: 'Alicante', popular: true },
  { slug: 'denia', name: 'Dénia', province: 'Alicante', popular: false },
] as const;

// Total: 19 ciudades × 4 servicios = 76 landing pages

export type CitySlug = typeof CITIES[number]['slug'];

// Países de los formularios con su prefijo. `pais` (en español) es el valor que
// se guarda y llega al CRM; en/fr/de/pt son solo el texto que ve la persona.
export const PAISES_CON_CODIGO = [
  { pais: 'Alemania', codigo: '+49', en: 'Germany', fr: 'Allemagne', de: 'Deutschland', pt: 'Alemanha' },
  { pais: 'Andorra', codigo: '+376', en: 'Andorra', fr: 'Andorre', de: 'Andorra', pt: 'Andorra' },
  { pais: 'Argelia', codigo: '+213', en: 'Algeria', fr: 'Algérie', de: 'Algerien', pt: 'Argélia' },
  { pais: 'Argentina', codigo: '+54', en: 'Argentina', fr: 'Argentine', de: 'Argentinien', pt: 'Argentina' },
  { pais: 'Australia', codigo: '+61', en: 'Australia', fr: 'Australie', de: 'Australien', pt: 'Austrália' },
  { pais: 'Austria', codigo: '+43', en: 'Austria', fr: 'Autriche', de: 'Österreich', pt: 'Áustria' },
  { pais: 'Bélgica', codigo: '+32', en: 'Belgium', fr: 'Belgique', de: 'Belgien', pt: 'Bélgica' },
  { pais: 'Bolivia', codigo: '+591', en: 'Bolivia', fr: 'Bolivie', de: 'Bolivien', pt: 'Bolívia' },
  { pais: 'Brasil', codigo: '+55', en: 'Brazil', fr: 'Brésil', de: 'Brasilien', pt: 'Brasil' },
  { pais: 'Bulgaria', codigo: '+359', en: 'Bulgaria', fr: 'Bulgarie', de: 'Bulgarien', pt: 'Bulgária' },
  { pais: 'Canadá', codigo: '+1', en: 'Canada', fr: 'Canada', de: 'Kanada', pt: 'Canadá' },
  { pais: 'Chile', codigo: '+56', en: 'Chile', fr: 'Chili', de: 'Chile', pt: 'Chile' },
  { pais: 'China', codigo: '+86', en: 'China', fr: 'Chine', de: 'China', pt: 'China' },
  { pais: 'Colombia', codigo: '+57', en: 'Colombia', fr: 'Colombie', de: 'Kolumbien', pt: 'Colômbia' },
  { pais: 'Corea del Sur', codigo: '+82', en: 'South Korea', fr: 'Corée du Sud', de: 'Südkorea', pt: 'Coreia do Sul' },
  { pais: 'Costa Rica', codigo: '+506', en: 'Costa Rica', fr: 'Costa Rica', de: 'Costa Rica', pt: 'Costa Rica' },
  { pais: 'Croacia', codigo: '+385', en: 'Croatia', fr: 'Croatie', de: 'Kroatien', pt: 'Croácia' },
  { pais: 'Cuba', codigo: '+53', en: 'Cuba', fr: 'Cuba', de: 'Kuba', pt: 'Cuba' },
  { pais: 'Dinamarca', codigo: '+45', en: 'Denmark', fr: 'Danemark', de: 'Dänemark', pt: 'Dinamarca' },
  { pais: 'Ecuador', codigo: '+593', en: 'Ecuador', fr: 'Équateur', de: 'Ecuador', pt: 'Equador' },
  { pais: 'Egipto', codigo: '+20', en: 'Egypt', fr: 'Égypte', de: 'Ägypten', pt: 'Egito' },
  { pais: 'El Salvador', codigo: '+503', en: 'El Salvador', fr: 'Salvador', de: 'El Salvador', pt: 'El Salvador' },
  { pais: 'Eslovaquia', codigo: '+421', en: 'Slovakia', fr: 'Slovaquie', de: 'Slowakei', pt: 'Eslováquia' },
  { pais: 'Eslovenia', codigo: '+386', en: 'Slovenia', fr: 'Slovénie', de: 'Slowenien', pt: 'Eslovénia' },
  { pais: 'Estados Unidos', codigo: '+1', en: 'United States', fr: 'États-Unis', de: 'Vereinigte Staaten', pt: 'Estados Unidos' },
  { pais: 'Estonia', codigo: '+372', en: 'Estonia', fr: 'Estonie', de: 'Estland', pt: 'Estónia' },
  { pais: 'Filipinas', codigo: '+63', en: 'Philippines', fr: 'Philippines', de: 'Philippinen', pt: 'Filipinas' },
  { pais: 'Finlandia', codigo: '+358', en: 'Finland', fr: 'Finlande', de: 'Finnland', pt: 'Finlândia' },
  { pais: 'Francia', codigo: '+33', en: 'France', fr: 'France', de: 'Frankreich', pt: 'França' },
  { pais: 'Grecia', codigo: '+30', en: 'Greece', fr: 'Grèce', de: 'Griechenland', pt: 'Grécia' },
  { pais: 'Guatemala', codigo: '+502', en: 'Guatemala', fr: 'Guatemala', de: 'Guatemala', pt: 'Guatemala' },
  { pais: 'Honduras', codigo: '+504', en: 'Honduras', fr: 'Honduras', de: 'Honduras', pt: 'Honduras' },
  { pais: 'Hungría', codigo: '+36', en: 'Hungary', fr: 'Hongrie', de: 'Ungarn', pt: 'Hungria' },
  { pais: 'India', codigo: '+91', en: 'India', fr: 'Inde', de: 'Indien', pt: 'Índia' },
  { pais: 'Irlanda', codigo: '+353', en: 'Ireland', fr: 'Irlande', de: 'Irland', pt: 'Irlanda' },
  { pais: 'Islandia', codigo: '+354', en: 'Iceland', fr: 'Islande', de: 'Island', pt: 'Islândia' },
  { pais: 'Israel', codigo: '+972', en: 'Israel', fr: 'Israël', de: 'Israel', pt: 'Israel' },
  { pais: 'Italia', codigo: '+39', en: 'Italy', fr: 'Italie', de: 'Italien', pt: 'Itália' },
  { pais: 'Japón', codigo: '+81', en: 'Japan', fr: 'Japon', de: 'Japan', pt: 'Japão' },
  { pais: 'Letonia', codigo: '+371', en: 'Latvia', fr: 'Lettonie', de: 'Lettland', pt: 'Letónia' },
  { pais: 'Lituania', codigo: '+370', en: 'Lithuania', fr: 'Lituanie', de: 'Litauen', pt: 'Lituânia' },
  { pais: 'Luxemburgo', codigo: '+352', en: 'Luxembourg', fr: 'Luxembourg', de: 'Luxemburg', pt: 'Luxemburgo' },
  { pais: 'Marruecos', codigo: '+212', en: 'Morocco', fr: 'Maroc', de: 'Marokko', pt: 'Marrocos' },
  { pais: 'México', codigo: '+52', en: 'Mexico', fr: 'Mexique', de: 'Mexiko', pt: 'México' },
  { pais: 'Nicaragua', codigo: '+505', en: 'Nicaragua', fr: 'Nicaragua', de: 'Nicaragua', pt: 'Nicarágua' },
  { pais: 'Nigeria', codigo: '+234', en: 'Nigeria', fr: 'Nigeria', de: 'Nigeria', pt: 'Nigéria' },
  { pais: 'Noruega', codigo: '+47', en: 'Norway', fr: 'Norvège', de: 'Norwegen', pt: 'Noruega' },
  { pais: 'Países Bajos', codigo: '+31', en: 'Netherlands', fr: 'Pays-Bas', de: 'Niederlande', pt: 'Países Baixos' },
  { pais: 'Pakistán', codigo: '+92', en: 'Pakistan', fr: 'Pakistan', de: 'Pakistan', pt: 'Paquistão' },
  { pais: 'Panamá', codigo: '+507', en: 'Panama', fr: 'Panama', de: 'Panama', pt: 'Panamá' },
  { pais: 'Paraguay', codigo: '+595', en: 'Paraguay', fr: 'Paraguay', de: 'Paraguay', pt: 'Paraguai' },
  { pais: 'Perú', codigo: '+51', en: 'Peru', fr: 'Pérou', de: 'Peru', pt: 'Peru' },
  { pais: 'Polonia', codigo: '+48', en: 'Poland', fr: 'Pologne', de: 'Polen', pt: 'Polónia' },
  { pais: 'Portugal', codigo: '+351', en: 'Portugal', fr: 'Portugal', de: 'Portugal', pt: 'Portugal' },
  { pais: 'Reino Unido', codigo: '+44', en: 'United Kingdom', fr: 'Royaume-Uni', de: 'Vereinigtes Königreich', pt: 'Reino Unido' },
  { pais: 'República Checa', codigo: '+420', en: 'Czechia', fr: 'Tchéquie', de: 'Tschechien', pt: 'Chéquia' },
  { pais: 'República Dominicana', codigo: '+1', en: 'Dominican Republic', fr: 'République dominicaine', de: 'Dominikanische Republik', pt: 'República Dominicana' },
  { pais: 'Rumanía', codigo: '+40', en: 'Romania', fr: 'Roumanie', de: 'Rumänien', pt: 'Roménia' },
  { pais: 'Rusia', codigo: '+7', en: 'Russia', fr: 'Russie', de: 'Russland', pt: 'Rússia' },
  { pais: 'Senegal', codigo: '+221', en: 'Senegal', fr: 'Sénégal', de: 'Senegal', pt: 'Senegal' },
  { pais: 'Sudáfrica', codigo: '+27', en: 'South Africa', fr: 'Afrique du Sud', de: 'Südafrika', pt: 'África do Sul' },
  { pais: 'Suecia', codigo: '+46', en: 'Sweden', fr: 'Suède', de: 'Schweden', pt: 'Suécia' },
  { pais: 'Suiza', codigo: '+41', en: 'Switzerland', fr: 'Suisse', de: 'Schweiz', pt: 'Suíça' },
  { pais: 'Turquía', codigo: '+90', en: 'Türkiye', fr: 'Turquie', de: 'Türkei', pt: 'Turquia' },
  { pais: 'Ucrania', codigo: '+380', en: 'Ukraine', fr: 'Ukraine', de: 'Ukraine', pt: 'Ucrânia' },
  { pais: 'Uruguay', codigo: '+598', en: 'Uruguay', fr: 'Uruguay', de: 'Uruguay', pt: 'Uruguai' },
  { pais: 'Venezuela', codigo: '+58', en: 'Venezuela', fr: 'Venezuela', de: 'Venezuela', pt: 'Venezuela' },
] as const;

export const PAISES = [...PAISES_CON_CODIGO.map(p => p.pais), 'Otro'] as const;

const OTRO_PAIS: Record<string, string> = { es: 'Otro', en: 'Other', fr: 'Autre', de: 'Anderes Land', pt: 'Outro' };

/** Nombre del país en el idioma de la página. */
export function nombrePais(pais: string, locale: string): string {
  if (pais === 'Otro') return OTRO_PAIS[locale] ?? pais;
  const p = PAISES_CON_CODIGO.find((x) => x.pais === pais);
  return p && locale in p ? p[locale as 'en' | 'fr' | 'de' | 'pt'] : pais;
}

/** Nueve cifras que empiezan por 6, 7, 8 o 9: un número español sin prefijo. */
export const pareceTelefonoEspanol = (telefono: string) => /^[6-9]\d{8}$/.test(telefono.replace(/\D/g, ''));

// Todos los prefijos, uno por código (+1 lo comparten varios países) y España
// primero: el teléfono puede ser español aunque la persona venga de otro país.
export const PREFIJOS: { codigo: string; paises: string[] }[] = PAISES_CON_CODIGO.reduce(
  (lista, { codigo, pais }) => {
    const ya = lista.find((x) => x.codigo === codigo);
    if (ya) ya.paises.push(pais);
    else lista.push({ codigo, paises: [pais] });
    return lista;
  },
  [{ codigo: '+34', paises: ['España'] }] as { codigo: string; paises: string[] }[],
);

// Niveles de urgencia
export const URGENCY_LEVELS = [
  { value: 'esta_semana', label: { es: 'Esta semana', en: 'This week' }, priority: 'hot' },
  { value: 'este_mes', label: { es: 'Este mes', en: 'This month' }, priority: 'warm' },
  { value: 'sin_prisa', label: { es: 'Sin prisa', en: 'No rush' }, priority: 'cold' },
] as const;

// Estados de leads
export const LEAD_STATUSES = [
  { value: 'nuevo', label: 'Nuevo', color: 'blue' },
  { value: 'contactado', label: 'Contactado', color: 'yellow' },
  { value: 'cualificado', label: 'Cualificado', color: 'purple' },
  { value: 'asignado', label: 'Asignado', color: 'indigo' },
  { value: 'en_proceso', label: 'En proceso', color: 'cyan' },
  { value: 'convertido', label: 'Convertido', color: 'green' },
  { value: 'perdido', label: 'Perdido', color: 'gray' },
  { value: 'descartado', label: 'Descartado', color: 'gray' },
] as const;

// Categorías de blog
export const BLOG_CATEGORIES = [
  { slug: 'guias', name: { es: 'Guías', en: 'Guides' }, color: 'blue' },
  { slug: 'tramites', name: { es: 'Trámites', en: 'Procedures' }, color: 'purple' },
  { slug: 'vida-espana', name: { es: 'Vida en España', en: 'Life in Spain' }, color: 'green' },
  { slug: 'noticias', name: { es: 'Noticias', en: 'News' }, color: 'orange' },
  { slug: 'testimonios', name: { es: 'Testimonios', en: 'Testimonials' }, color: 'pink' },
] as const;

// Supabase Storage Buckets
export const STORAGE_BUCKETS = {
  BLOG_IMAGES: 'blog-images',
  SERVICE_IMAGES: 'service-images',
  CITY_IMAGES: 'city-images',
  PARTNER_LOGOS: 'partner-logos',
  UPLOADS: 'uploads',
} as const;

// Tamaños de imagen recomendados
export const IMAGE_SIZES = {
  hero: { width: 1920, height: 1080 },
  card: { width: 800, height: 600 },
  thumbnail: { width: 400, height: 300 },
  avatar: { width: 200, height: 200 },
  logo: { width: 400, height: 200 },
  og: { width: 1200, height: 630 },
} as const;

// Límites y configuración
export const LIMITS = {
  maxLeadsPerHour: 5, // Límite de leads por IP por hora
  maxFileSize: 5 * 1024 * 1024, // 5MB
  maxBlogExcerpt: 160, // Caracteres
  maxMetaTitle: 60, // Caracteres
  maxMetaDescription: 160, // Caracteres
} as const;

// URLs de redes sociales
export const SOCIAL_LINKS = {
  facebook: 'https://facebook.com/health4spain',
  instagram: 'https://instagram.com/health4spain',
  linkedin: 'https://linkedin.com/company/health4spain',
  twitter: 'https://twitter.com/health4spain',
} as const;

// Textos comunes reutilizables
export const COMMON_TEXTS = {
  es: {
    cta: {
      primary: 'Solicitar contacto',
      secondary: 'Ver servicios',
      contact: 'Contactar ahora',
    },
    trust: {
      free: '100% gratis',
      response: 'Respuesta en 48h',
      verified: 'Profesionales',
      language: 'En tu idioma',
    },
    form: {
      success: '¡Recibido! Te contactaremos en menos de 48 horas.',
      error: 'Error al enviar. Por favor, inténtalo de nuevo.',
    },
  },
  en: {
    cta: {
      primary: 'Get free help',
      secondary: 'View services',
      contact: 'Contact now',
    },
    trust: {
      free: '100% free',
      response: 'Response in 48h',
      verified: 'Professionals',
      language: 'In your language',
    },
    form: {
      success: "Received! We'll contact you within 48 hours.",
      error: 'Error sending. Please try again.',
    },
  },
} as const;

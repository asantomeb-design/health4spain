// 22/12/2026: cabeceras de la landing de profesionales. Solo carga lo suyo, nadie puede meterla en un
// marco para imitarla y el formulario solo puede enviar a esta web.
const SEGURIDAD_PROFESIONALES = [
  { key: 'Content-Security-Policy', value: "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; media-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; upgrade-insecure-requests" },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'geolocation=(), microphone=(), camera=(), payment=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Dominios permitidos para imágenes externas
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.in',
        pathname: '/storage/v1/object/public/**',
      },
    ],
    // Formatos modernos
    formats: ['image/avif', 'image/webp'],
    // Tamaños de dispositivo para srcset
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    // Tamaños de imagen para srcset
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Minimizar tiempo de caché en desarrollo
    minimumCacheTTL: 60,
  },
  // Optimizaciones de rendimiento
  experimental: {
    optimizeCss: true,
  },
  // Compresión
  compress: true,
  // Canonical: redirigir health4spain.com → www.health4spain.com
  // 22/12/2026 (Adol): la landing de profesionales vuelve a H4S, en /es/profesionales, aparte de la web del cliente
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'health4spain.com' }],
        destination: 'https://www.health4spain.com/:path*',
        permanent: true,
      },
      {
        source: '/es/partners',
        destination: '/es/profesionales',
        permanent: true,
      },
      {
        source: '/es/partners/acceso',
        destination: '/es/profesionales',
        permanent: true,
      },
      {
        // El resto de páginas del sistema antiguo de partners (gracias, acceso/contrato…),
        // retirado el 27/11/2026.
        source: '/es/partners/:path*',
        destination: '/es/profesionales',
        permanent: true,
      },
      // Restos B2B (presupuesto web + directorio de profesionales) fuera de la web B2C (decisión de Adol 09/12/2026):
      // van a la landing de profesionales, igual que /es/partners.
      { source: '/es/presupuesto', destination: '/es/profesionales', permanent: true },
      { source: '/en/professionals', destination: '/es/profesionales', permanent: true },
      { source: '/en/quote', destination: '/es/profesionales', permanent: true },
      { source: '/fr/professionnels', destination: '/es/profesionales', permanent: true },
      { source: '/fr/devis', destination: '/es/profesionales', permanent: true },
      { source: '/de/fachleute', destination: '/es/profesionales', permanent: true },
      { source: '/de/angebot', destination: '/es/profesionales', permanent: true },
      { source: '/pt/profissionais', destination: '/es/profesionales', permanent: true },
      { source: '/pt/orcamento', destination: '/es/profesionales', permanent: true },
      {
        // El itinerario pasa a ser la home (01/12/2026): ya no es una página aparte,
        // evita las dos puertas de entrada duplicadas que generaban confusión.
        source: '/es/itinerario',
        destination: '/es',
        permanent: true,
      },
      // 22/12/2026: guías del NIE en inglés y francés publicadas por error como españolas.
      { source: '/es/blog/nie-in-lorca', destination: '/en/blog/nie-in-lorca', permanent: true },
      { source: '/es/blog/nie-a-lorca', destination: '/fr/blog/nie-a-lorca', permanent: true },
      { source: '/es/blog/nie-in-molina-de-segura', destination: '/en/blog/nie-in-molina-de-segura', permanent: true },
      { source: '/es/blog/nie-a-molina-de-segura', destination: '/fr/blog/nie-a-molina-de-segura', permanent: true },
      { source: '/es/blog/nie-in-murcia-city-centre', destination: '/en/blog/nie-in-murcia-city-centre', permanent: true },
      { source: '/es/blog/nie-a-murcia-centre', destination: '/fr/blog/nie-a-murcia-centre', permanent: true },
      // 10/12/2026 (Taller): GHL enlaza /<idioma>/guia/{{contact.h4s_perfil_cliente}},
      // cuyos valores son los del itinerario (estudiante, trabajador, jubilado,
      // empresario): se llevan al slug de la guía.
      { source: '/:lang(es|en|de|fr|pt)/guia/estudiante', destination: '/:lang/guia/estudiar', permanent: true },
      { source: '/:lang(es|en|de|fr|pt)/guia/trabajador', destination: '/:lang/guia/trabajar', permanent: true },
      { source: '/:lang(es|en|de|fr|pt)/guia/jubilado', destination: '/:lang/guia/jubilarse', permanent: true },
      { source: '/:lang(es|en|de|fr|pt)/guia/empresario', destination: '/:lang/guia/emprender', permanent: true },
      { source: '/:lang(es|en|de|fr|pt)/guia/otro', destination: '/:lang/guia/ya-estoy', permanent: true },
    ];
  },
  // Headers de seguridad y caché
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/:all*(js|css)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // 03/12/2026 (Taller): /itinerario/styles.css y app.js no son build
        // output con nombre con hash — son los únicos .css/.js del repo que
        // se editan a mano y sirven sin pasar por el bundler, con la MISMA
        // URL siempre. La regla "immutable" de arriba los dejaba cacheados
        // hasta un año: cada ajuste de estilo de hoy quedaba invisible para
        // quien ya los tuviera en caché, aunque el HTML sí se sirviera
        // fresco. Esta regla, al ir después, gana para esta ruta.
        source: '/itinerario/:path*(js|css)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate',
          },
        ],
      },
      { source: '/profesionales/:path*(js|css)', headers: [{ key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' }] },
      { source: '/es/profesionales', headers: SEGURIDAD_PROFESIONALES },
      { source: '/profesionales/:path*', headers: SEGURIDAD_PROFESIONALES },
      { source: '/api/profesionales', headers: SEGURIDAD_PROFESIONALES },
      { source: '/es/profesionales/presentacion', headers: SEGURIDAD_PROFESIONALES },
      { source: '/api/profesionales/:path*', headers: SEGURIDAD_PROFESIONALES },
    ];
  },
  // 10/12/2026 (Taller): guías por perfil en 5 idiomas, un único HTML estático
  // (public/guia/index.html) que lee idioma y perfil de la propia ruta.
  // URL estables para que GHL las envíe con la etiqueta pidio-guia.
  async rewrites() {
    return [
      // Landing de profesionales: HTML estático, sin el menú ni el layout de la web del cliente
      { source: '/es/profesionales', destination: '/profesionales/index.html' },
      { source: '/es/profesionales/presentacion', destination: '/profesionales/presentacion.html' },
      { source: '/:lang(es|en|de|fr|pt)/guia', destination: '/guia/index.html' },
      { source: '/:lang(es|en|de|fr|pt)/guia/:perfil(estudiar|trabajar|jubilarse|emprender|ya-estoy)', destination: '/guia/index.html' },
    ];
  },
};
 
module.exports = nextConfig;

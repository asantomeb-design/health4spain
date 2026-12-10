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
  // Partners/profesionales sale de H4S hacia coasemed.com (decisión 16/11/2026, ver plan 19/11)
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
        destination: 'https://coasemed.com/colaboradores.html',
        permanent: true,
      },
      {
        source: '/es/partners/acceso',
        destination: 'https://coasemed.com/colaboradores.html',
        permanent: true,
      },
      {
        // El resto de páginas del sistema antiguo de partners (gracias, acceso/contrato…),
        // retirado el 27/11/2026: el alta de colaboradores vive en coasemed.com.
        source: '/es/partners/:path*',
        destination: 'https://coasemed.com/colaboradores.html',
        permanent: true,
      },
      // Restos B2B (presupuesto web + directorio de profesionales) fuera de la web B2C (decisión de Adol 09/12/2026):
      // el alta y la oferta a profesionales viven en coasemed.com, igual que /es/partners.
      { source: '/es/presupuesto', destination: 'https://coasemed.com/colaboradores.html', permanent: true },
      { source: '/es/profesionales', destination: 'https://coasemed.com/colaboradores.html', permanent: true },
      { source: '/en/professionals', destination: 'https://coasemed.com/colaboradores.html', permanent: true },
      { source: '/en/quote', destination: 'https://coasemed.com/colaboradores.html', permanent: true },
      { source: '/fr/professionnels', destination: 'https://coasemed.com/colaboradores.html', permanent: true },
      { source: '/fr/devis', destination: 'https://coasemed.com/colaboradores.html', permanent: true },
      { source: '/de/fachleute', destination: 'https://coasemed.com/colaboradores.html', permanent: true },
      { source: '/de/angebot', destination: 'https://coasemed.com/colaboradores.html', permanent: true },
      { source: '/pt/profissionais', destination: 'https://coasemed.com/colaboradores.html', permanent: true },
      { source: '/pt/orcamento', destination: 'https://coasemed.com/colaboradores.html', permanent: true },
      {
        // El itinerario pasa a ser la home (01/12/2026): ya no es una página aparte,
        // evita las dos puertas de entrada duplicadas que generaban confusión.
        source: '/es/itinerario',
        destination: '/es',
        permanent: true,
      },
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
    ];
  },
  // 10/12/2026 (Taller): guías por perfil en 5 idiomas, un único HTML estático
  // (public/guia/index.html) que lee idioma y perfil de la propia ruta.
  // URL estables para que GHL las envíe con la etiqueta pidio-guia.
  async rewrites() {
    return [
      { source: '/:lang(es|en|de|fr|pt)/guia', destination: '/guia/index.html' },
      { source: '/:lang(es|en|de|fr|pt)/guia/:perfil(estudiar|trabajar|jubilarse|emprender|ya-estoy)', destination: '/guia/index.html' },
    ];
  },
};
 
module.exports = nextConfig;

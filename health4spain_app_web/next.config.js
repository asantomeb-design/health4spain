/** @type {import('next').NextConfig} */
const createNextIntlPlugin = require('next-intl/plugin');
 
const withNextIntl = createNextIntlPlugin();
 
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
      {
        // El itinerario pasa a ser la home (01/12/2026): ya no es una página aparte,
        // evita las dos puertas de entrada duplicadas que generaban confusión.
        source: '/es/itinerario',
        destination: '/es',
        permanent: true,
      },
      {
        // Parche temporal (02/12/2026): /ruta solo existe en español (roadmap
        // migración opción A). En en/fr/de/pt el selector de idioma intentaba
        // enlazar a /ruta y daba 404 — hasta que se traduzca, cae en destinos,
        // su puerta de entrada de siempre. No permanente: quitar en cuanto
        // /ruta tenga versión real en estos 4 idiomas (ver skills-propuestas).
        source: '/en/ruta',
        destination: '/en/destinations',
        permanent: false,
      },
      {
        source: '/fr/ruta',
        destination: '/fr/destinations',
        permanent: false,
      },
      {
        source: '/de/ruta',
        destination: '/de/reiseziele',
        permanent: false,
      },
      {
        source: '/pt/ruta',
        destination: '/pt/destinos',
        permanent: false,
      },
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
    ];
  },
};
 
module.exports = withNextIntl(nextConfig);

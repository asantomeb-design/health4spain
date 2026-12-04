import type { Metadata } from "next";
import { Roboto_Slab, Ubuntu } from "next/font/google";
import { headers } from "next/headers";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import MetaPixel from "@/components/MetaPixel";
import UtmCapture from "@/components/UtmCapture";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

// Roboto Slab para títulos
const robotoSlab = Roboto_Slab({ 
  subsets: ["latin", "latin-ext"],
  variable: '--font-heading',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700', '800'],
});

// Ubuntu para body
const ubuntu = Ubuntu({ 
  subsets: ["latin", "latin-ext"],
  variable: '--font-body',
  display: 'swap',
  weight: ['300', '400', '500', '700'],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.health4spain.com'),
  manifest: '/manifest.json',
  title: {
    default: "Health4Spain - Tu Nueva Vida en España",
    template: "%s | Health4Spain"
  },
  // 03/12/2026 (Taller): misma corrección que footer.description y Organization
  // JSON-LD — fuera el lenguaje de marketplace que "conecta" gratis.
  description: "Tu ruta para instalarte en España: el seguro de salud vía agente colegiado, y una red de colaboradores reales para vivienda, gestoría y abogados.",
  keywords: ["extranjeros españa", "residentes internacionales", "seguros extranjeros", "abogados", "inmobiliarias extranjeros", "servicios para extranjeros"],
  authors: [{ name: "Health4Spain" }],
  creator: "Health4Spain",
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Health4Spain",
    images: [
      {
        url: "/images/hero-servicios.webp",
        width: 1200,
        height: 630,
        alt: "Health4Spain - Servicios para extranjeros en España",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/hero-servicios.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 03/12/2026 (Taller): lang correcto desde el primer render del servidor
  // (antes era "es" fijo hasta que HtmlLang lo corregía tras la hidratación,
  // así que un crawler o lector de pantalla veía siempre español). El valor
  // lo pone middleware.ts leyendo el primer segmento de la URL.
  const locale = headers().get('x-locale') || 'es';

  return (
    <html lang={locale} className={`${robotoSlab.variable} ${ubuntu.variable}`}>
      <head>
        <meta name="theme-color" content="#43beda" />
      </head>
      <body className="font-body antialiased">
        <GoogleAnalytics />
        <MetaPixel />
        <UtmCapture />
        <SpeedInsights />
        {children}
      </body>
    </html>
  );
}

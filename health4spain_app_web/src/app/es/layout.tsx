import { Metadata } from "next";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import StickyCTA from "@/components/StickyCTA";
import BackToTop from "@/components/BackToTop";
import CookieConsent from "@/components/CookieConsent";
import AIChatWidget from "@/components/AIChatWidget";

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.health4spain.com';

export const metadata: Metadata = {
  alternates: {
    canonical: `${BASE}/es`,
    languages: {
      'es': `${BASE}/es`,
      'en': `${BASE}/en`,
      'fr': `${BASE}/fr`,
      'de': `${BASE}/de`,
      'pt': `${BASE}/pt`,
      'x-default': `${BASE}/es`,
    },
  },
};

export default function SpanishLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* 04/12/2026 (Taller): antes cada página volvía a declarar este <link> por su
         cuenta (18 sitios) — en una navegación cliente entre páginas del mismo
         idioma (home → destinos → servicios...) la página vieja se desmonta
         y la nueva remonta su propio <link>, así que la hoja de estilos se
         quita y se vuelve a aplicar: un parpadeo real de iconos sin tamaño ni
         color (lo que vio Adol en la home). Puesto aquí, en el layout del
         idioma, el <link> persiste mientras se navega dentro del mismo
         idioma — ya no se desmonta entre páginas. */}
      <link rel="stylesheet" href="/itinerario/styles.css" />
      <Navigation />
      <main className="min-h-screen">
        {children}
      </main>
      <Footer locale="es" />
      <StickyCTA />
      <BackToTop />
      <CookieConsent lang="es" />
      <AIChatWidget lang="es" />
    </>
  );
}

'use client';

import { useEffect } from 'react';
import { apuntarEntrada } from '@/lib/entrada';

// 04/12/2026 (Taller): hallazgo del barrido de origen en radiografia-web-taller
// — los CTA internos de Destinos/Servicios hacia /solicitar reconstruyen la
// URL con solo servicio/ciudad (`requestUrl` en esas plantillas) y descartan
// cualquier utm_source/medium/campaign que llevara la página de aterrizaje.
// Si alguien llega por un anuncio de Meta a una landing de Destinos y pulsa
// el CTA interno, el lead llega a GHL sin atribución de campaña.
//
// Arreglo mínimo sin tocar cada CTA de las 5 locales: se captura el UTM de
// primer toque una sola vez por sesión (sessionStorage) aquí, en el layout
// raíz, y ContactFormClient.tsx cae a este valor cuando su propia URL no
// lleva los parámetros (ver ese fichero).
const KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const;

export default function UtmCapture() {
  useEffect(() => {
    apuntarEntrada();
    try {
      // Ya hay un primer toque guardado en esta sesión: no se pisa con una
      // navegación interna posterior que no lleve UTMs.
      if (sessionStorage.getItem('h4s_utm_source')) return;

      const params = new URLSearchParams(window.location.search);
      const hasAny = KEYS.some((k) => params.get(k));
      if (!hasAny) return;

      KEYS.forEach((k) => {
        const value = params.get(k);
        if (value) sessionStorage.setItem(`h4s_${k}`, value);
      });
    } catch {
      // sessionStorage puede fallar (modo privado, cuotas); no rompe la página.
    }
  }, []);

  return null;
}

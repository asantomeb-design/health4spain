// 09/12/2026 (Taller): extraído de ArmaTuKit.tsx para reutilizar los mismos
// iconos de línea de /servicios en el formulario /solicitar (Adol: "pon los
// mismos que hay en los servicios, no los dibujitos") — una sola fuente.
import type { IconoFamiliaKey } from '@/lib/kit-familias';

// Los mismos 11 iconos de línea de la maqueta — un solo estilo, dentro del
// círculo .fam-ico que ya trae el degradado y la animación de hover.
export default function IconoFamilia({ icono, size = '1.7rem' }: { icono: IconoFamiliaKey; size?: string }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    // 04/12/2026 (Adol): el dibujo se queda chico dentro del círculo
    // (.fam-ico svg trae 1.2rem de base) — más grande para que se
    // distinga a simple vista; el estilo en línea manda sobre esa regla.
    style: { width: size, height: size },
  };
  switch (icono) {
    case 'casa':
      return <svg {...common}><path d="M3 11.5 12 4l9 7.5" /><path d="M5 10v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9" /><path d="M9.5 20v-6h5v6" /></svg>;
    case 'pata':
      return <svg {...common}><circle cx="8" cy="8" r="1.6" /><circle cx="12.5" cy="6" r="1.6" /><circle cx="17" cy="8" r="1.6" /><path d="M12.5 11c-3 0-5 2.2-5 4.6 0 1.7 1.3 2.9 3 2.9.9 0 1.4-.4 2-.4s1.1.4 2 .4c1.7 0 3-1.2 3-2.9 0-2.4-2-4.6-5-4.6Z" /></svg>;
    case 'wifi':
      return <svg {...common}><path d="M3.5 9a13 13 0 0 1 17 0" /><path d="M6.5 13a9 9 0 0 1 11 0" /><path d="M9.7 17a5 5 0 0 1 4.6 0" /><circle cx="12" cy="20" r="1" fill="currentColor" stroke="none" /></svg>;
    case 'sello':
      return <svg {...common}><rect x="4" y="4" width="16" height="12" rx="1.5" /><path d="M4 5.5 12 11l8-5.5" /><path d="M9 19h6" /><path d="M10 16v3" /><path d="M14 16v3" /></svg>;
    case 'balanza':
      return <svg {...common}><path d="M12 3v18" /><path d="M6 7h12" /><path d="M9.5 20h5" /><path d="M3.5 11 6 7l2.5 4Z" /><path d="M15.5 11 18 7l2.5 4Z" /><path d="M3 11c0 1.7 1.3 3 3 3s3-1.3 3-3" /><path d="M15 11c0 1.7 1.3 3 3 3s3-1.3 3-3" /></svg>;
    case 'documento':
      return <svg {...common}><path d="M7 3h7l4 4v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" /><path d="M14 3v4h4" /><path d="M9 13h6" /><path d="M9 17h6" /></svg>;
    case 'coche':
      return <svg {...common}><path d="M4 16V11l2-5h12l2 5v5" /><path d="M4 16h16" /><circle cx="7.5" cy="16.5" r="1.6" /><circle cx="16.5" cy="16.5" r="1.6" /><path d="M6 11h12" /></svg>;
    case 'corazon':
      return <svg {...common}><path d="M12 20s-7.2-4.5-9.5-9A5 5 0 0 1 12 6a5 5 0 0 1 9.5 5c-2.3 4.5-9.5 9-9.5 9Z" /></svg>;
    case 'spa':
      // Bienestar: distinta de Salud (corazón) a propósito — una flor/loto de
      // líneas, lectura "spa/relax", no clínica.
      return <svg {...common}><path d="M12 21c-3-2-5-5-5-8a5 5 0 0 1 5-5 5 5 0 0 1 5 5c0 3-2 6-5 8Z" /><path d="M12 12V4" /><path d="M7.5 7.5c1 .8 2 2 2.5 3" /><path d="M16.5 7.5c-1 .8-2 2-2.5 3" /></svg>;
    case 'tijeras':
      return <svg {...common}><circle cx="6" cy="6" r="2.2" /><circle cx="6" cy="18" r="2.2" /><path d="M7.8 7.3 20 18" /><path d="M7.8 16.7 20 6" /></svg>;
    case 'pesa':
      return <svg {...common}><rect x="2.5" y="9" width="3" height="6" rx="1" /><rect x="18.5" y="9" width="3" height="6" rx="1" /><path d="M7.5 12h9" /><rect x="5.5" y="7.5" width="2" height="9" rx="1" /><rect x="16.5" y="7.5" width="2" height="9" rx="1" /></svg>;
    case 'comunidad':
      return <svg {...common}><circle cx="8.5" cy="8" r="2.3" /><circle cx="16" cy="9" r="2" /><path d="M3.5 19c.5-3 2.5-5 5-5s4.5 2 5 5" /><path d="M14 19c.4-2.3 1.8-4 3.8-4 1.9 0 3.3 1.5 3.7 4" /></svg>;
    case 'escudo':
      // 09/12/2026: familia Seguros del formulario /solicitar.
      return <svg {...common}><path d="M12 3 5 6v5c0 4.4 3 8.3 7 9.5 4-1.2 7-5.1 7-9.5V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></svg>;
    default:
      return null;
  }
}


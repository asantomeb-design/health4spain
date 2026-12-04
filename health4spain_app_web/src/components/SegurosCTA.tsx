'use client';

// 02/12/2026 (Adol): Seguros es lo único obligatorio y transversal (se vende
// desde cualquier sitio — un agente en Murcia le vende a uno en Almería) y lo
// único que es negocio real garantizado (código personal de Claudia). Nunca
// se nombra aquí la compañía aseguradora ni el mediador: ni mediadores, ni
// marcas de seguros, ni publicidad de nadie (regla del Taller). Por eso
// va siempre primero en Servicios y con 3 caminos, no un único botón:
// hablar con un agente ahora, guardarlo para más tarde (sin dato de cliente,
// solo interés — no hay backend aquí, ver regla 2 del Taller), o seguir
// mirando el resto del kit antes de decidir.
import { useState } from 'react';
import Link from 'next/link';

interface SegurosCTAProps {
  requestUrl: string;
  ciudad: string;
  // 03/12/2026 (Taller): opcional para no tocar la llamada ES ya en producción
  // (cambio mínimo) — EN/FR/DE/PT pasan sus propias etiquetas.
  labels?: {
    talkNow: string;
    saveLater: string;
    saved: string;
    keepLooking: string;
  };
  // 04/12/2026 (Taller): slug del seguro (seguros | seguro_hogar | ...) para
  // distinguir el interés guardado por tipo — mismo mecanismo, sin backend.
  tipo?: string;
}

const DEFAULT_LABELS = {
  // 04/12/2026 (Adol): el seguro de salud va SIEMPRE por un canal propio,
  // genérico — "un asesor", nunca una marca ni un mediador por su nombre —
  // y nunca mezclado con el canal de KUBEO³, aunque detrás pueda acabar en
  // el mismo mediador: aquí hablamos de extranjeros, no de KUBEO³.
  talkNow: 'hablar con un asesor ahora',
  saveLater: 'guardarlo para más tarde',
  saved: 'guardado — te contactamos para seguirlo',
  keepLooking: 'seguir mirando el resto',
};

export default function SegurosCTA({ requestUrl, ciudad, labels, tipo }: SegurosCTAProps) {
  const [guardado, setGuardado] = useState(false);
  const l = labels || DEFAULT_LABELS;

  function guardarInteres() {
    try {
      const raw = localStorage.getItem('h4s_interes_seguro');
      const lista = raw ? JSON.parse(raw) : [];
      lista.push({ ciudad: ciudad || null, tipo: tipo || 'seguros', ts: Date.now() });
      localStorage.setItem('h4s_interes_seguro', JSON.stringify(lista.slice(-5)));
    } catch {
      // localStorage puede fallar (modo privado, cuota) — no es crítico, seguimos sin romper la página
    }
    setGuardado(true);
  }

  return (
    <div className="fam-cta-group" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1rem' }}>
      <Link href={requestUrl} className="btn">{l.talkNow}</Link>
      {guardado ? (
        <span className="item-chip" style={{ cursor: 'default' }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>
          {l.saved}
        </span>
      ) : (
        <button type="button" onClick={guardarInteres} className="btn-outline">{l.saveLater}</button>
      )}
      <a href="#resto-del-kit" className="btn-outline">{l.keepLooking}</a>
    </div>
  );
}

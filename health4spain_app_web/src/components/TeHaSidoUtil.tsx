'use client';

import { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/lib/routes';
import { TEXTOS_UTIL } from '@/lib/opiniones';

/**
 * «¿Te ha sido útil? ¿Qué más añadirías?» al final de cada artículo, y con `consejo` el campo abierto de la
 * página de opiniones. Anónimo: solo viaja la respuesta y la página.
 */
export default function TeHaSidoUtil({ locale, consejo }: { locale: Locale; consejo?: string }) {
  const t = TEXTOS_UTIL[locale];
  const ruta = usePathname() || '';
  const id = useRef('');
  const abierto = useRef(Date.now());
  const [util, setUtil] = useState<boolean | null>(null);
  const [texto, setTexto] = useState('');
  const [hp, setHp] = useState('');
  const [estado, setEstado] = useState<'' | 'enviando' | 'hecho' | 'fallo'>('');

  async function enviar(valor: boolean | null, comentario: string) {
    if (!id.current) id.current = crypto.randomUUID();
    const r = await fetch('/api/utilidad', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: id.current, origen: consejo ? 'opiniones' : 'articulo', ruta, idioma: locale,
        util: valor, texto: comentario, hp, ms: Date.now() - abierto.current,
      }),
    });
    if (!r.ok) throw new Error(String(r.status));
  }

  function votar(valor: boolean) {
    setUtil(valor);
    enviar(valor, '').catch(() => {});
  }

  async function mandarTexto(e: React.FormEvent) {
    e.preventDefault();
    if (!texto.trim() || estado === 'enviando') return;
    setEstado('enviando');
    try {
      await enviar(util, texto.trim());
      setEstado('hecho');
    } catch {
      setEstado('fallo');
    }
  }

  const etiqueta = consejo || (util ? t.masSi : t.masNo);

  return (
    <div className={consejo ? '' : 'mt-16 pt-10 border-t border-gray-200'}>
      {!consejo && (
        <div className="flex flex-wrap items-center gap-4">
          <p className="text-xl font-bold m-0">{t.pregunta}</p>
          {[true, false].map((v) => (
            <button
              key={String(v)}
              type="button"
              onClick={() => votar(v)}
              aria-pressed={util === v}
              disabled={estado === 'hecho'}
              className={`min-h-[44px] px-5 border-2 font-semibold transition-colors ${util === v ? 'bg-secondary text-white border-secondary' : 'border-gray-300 text-gray-800 hover:border-secondary'}`}
            >
              {v ? t.si : t.no}
            </button>
          ))}
        </div>
      )}

      <div aria-live="polite">
        {estado === 'hecho' && (
          <p className="mt-6 text-lg text-gray-800">
            {t.gracias} {(consejo || util) && t.seguir}
          </p>
        )}
      </div>

      {(consejo || util !== null) && estado !== 'hecho' && (
        <form onSubmit={mandarTexto} className={consejo ? '' : 'mt-6'}>
          <label className="block font-semibold text-gray-900 mb-2" htmlFor="util-texto">{etiqueta}</label>
          <textarea
            id="util-texto"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={600}
            rows={3}
            aria-describedby="util-aviso"
            className="w-full border-2 border-gray-300 focus:border-secondary p-3 text-base"
          />
          <input type="text" value={hp} onChange={(e) => setHp(e.target.value)} name="web" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute w-px h-px opacity-0 -left-[9999px]" />
          <p id="util-aviso" className="text-sm text-gray-600 mt-1 mb-4">{t.aviso}</p>
          <button type="submit" disabled={!texto.trim() || estado === 'enviando'} className="min-h-[44px] px-6 bg-secondary text-white font-semibold disabled:opacity-50">
            {t.enviar}
          </button>
          {estado === 'fallo' && <p role="alert" className="mt-3 text-red-700">{t.fallo}</p>}
        </form>
      )}
    </div>
  );
}

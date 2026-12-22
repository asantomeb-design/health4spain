'use client';

import { useEffect, useState } from 'react';
import { getCiudades, type Ciudad } from '@/lib/ciudades';

const MAXIMO = 3;

/** Ciudades de un artículo: decide en qué páginas de ciudad aparece. */
export default function CiudadesPicker({ value, onChange }: { value: string[]; onChange: (slugs: string[]) => void }) {
  const [ciudades, setCiudades] = useState<Ciudad[]>([]);

  useEffect(() => {
    getCiudades().then(setCiudades);
  }, []);

  const nombre = (slug: string) => ciudades.find((c) => c.slug === slug)?.nombre || slug;

  return (
    <div>
      <label htmlFor="ciudades" className="block text-sm font-medium text-gray-700 mb-2">Ciudades</label>
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2 mb-3">
          {value.map((slug) => (
            <li key={slug} className="inline-flex items-center gap-1 pl-3 pr-1 py-1 bg-gray-100 rounded-full text-sm">
              {nombre(slug)}
              <button
                type="button"
                onClick={() => onChange(value.filter((s) => s !== slug))}
                aria-label={`Quitar ${nombre(slug)}`}
                className="w-6 h-6 rounded-full hover:bg-gray-200"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <select
        id="ciudades"
        value=""
        disabled={value.length >= MAXIMO}
        onChange={(e) => e.target.value && onChange([...value, e.target.value])}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none disabled:bg-gray-50 disabled:text-gray-400"
      >
        <option value="">{value.length >= MAXIMO ? 'Máximo tres ciudades' : 'Añadir ciudad…'}</option>
        {ciudades.filter((c) => !value.includes(c.slug)).map((c) => (
          <option key={c.slug} value={c.slug}>{c.nombre}</option>
        ))}
      </select>
      <p className="text-xs text-gray-400 mt-1">El artículo sale en la página de cada ciudad, en su idioma. Déjalo vacío si es nacional.</p>
    </div>
  );
}

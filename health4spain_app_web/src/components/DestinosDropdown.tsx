'use client';

import { useState } from 'react';
import Link from 'next/link';

interface CiudadItem {
  nombre: string;
  slug: string;
  porcentaje_extranjeros?: number;
}

interface RegionGroup {
  label: string;
  ciudades: CiudadItem[];
}

interface DestinosDropdownProps {
  regiones: RegionGroup[];
  requestUrl: string;
  selectPlaceholder: string;
  foreignPopLabel: string;
  requestLabel: string;
  // Controlado opcionalmente desde fuera (DestinosMapaYListado): el mapa de
  // "tu zona" necesita poder abrir la provincia que se ha pinchado y hacer
  // scroll hasta aquí. Si no se pasan, se comporta exactamente igual que
  // antes (estado interno, empieza con la primera provincia abierta).
  openRegion?: number;
  onOpenRegionChange?: (idx: number) => void;
}

export default function DestinosDropdown({
  regiones,
  requestUrl,
  requestLabel,
  openRegion: openRegionProp,
  onOpenRegionChange,
}: DestinosDropdownProps) {
  const [openRegionState, setOpenRegionState] = useState<number>(-1);
  const openRegion = openRegionProp ?? openRegionState;
  const setOpenRegion = onOpenRegionChange ?? setOpenRegionState;

  // El embudo (Destinos → Ruta → Servicios) hila el destino por nombre, no por
  // slug — es como lo espera /es/ruta y como ya lo usan los chips de ciudad del
  // itinerario (Madrid, Barcelona…), para no tener dos formatos distintos.
  const buildUrl = (nombre: string) =>
    `${requestUrl}${requestUrl.includes('?') ? '&' : '?'}ciudad=${encodeURIComponent(nombre)}`;

  return (
    <div className="space-y-4">
      {regiones.map((region, idx) => {
        const isOpen = openRegion === idx;

        return (
          <div key={region.label}>
            <button
              type="button"
              onClick={() => setOpenRegion(isOpen ? -1 : idx)}
              className="w-full flex items-center justify-between py-4 border-b-2 border-accent text-left group"
              aria-expanded={isOpen}
            >
              <div className="flex items-center gap-3">
                <h2 className="text-xl md:text-2xl font-bold m-0">
                  {region.label}
                </h2>
                <span className="text-sm text-gray-400 font-normal">
                  {region.ciudades.length}
                </span>
              </div>
              <svg
                className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            <div
              className={`grid transition-all duration-300 ease-in-out ${
                isOpen
                  ? 'grid-rows-[1fr] opacity-100 mt-4'
                  : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {region.ciudades.map((ciudad) => (
                    <Link
                      key={ciudad.slug}
                      href={buildUrl(ciudad.nombre)}
                      className="group/card border border-gray-200 rounded-lg p-3 sm:p-4 hover:border-accent hover:bg-white transition-all duration-200"
                    >
                      <span className="block font-semibold text-sm sm:text-base text-gray-900 group-hover/card:text-black mb-1">
                        {ciudad.nombre}
                      </span>
                      <span className="block text-xs font-semibold text-accent-700 mt-2 group-hover/card:text-accent-700 transition-colors">
                        {requestLabel} →
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

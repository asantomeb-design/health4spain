'use client';

import { useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import ZonaMapPicker from './ZonaMapPicker';
import DestinosDropdown from './DestinosDropdown';

interface CiudadItem {
  nombre: string;
  slug: string;
  porcentaje_extranjeros?: number;
}

interface RegionGroup {
  label: string;
  ciudades: CiudadItem[];
}

interface Props {
  breadcrumbs: ReactNode;
  zonaHeading: string;
  listadoHeading: string;
  regiones: RegionGroup[];
  requestUrl: string;
  selectPlaceholder: string;
  foreignPopLabel: string;
  requestLabel: string;
  // Nombre del pin del mapa (ej. "Granada") → label ya traducido de la
  // provincia tal y como aparece en `regiones` (ej. "Provincia de Granada").
  pinToLabel: Record<string, string>;
  cantFindCityText: string;
  requestInfoLabel: string;
  requestInfoHref: string;
}

// Une el mapa de "tu zona" con el listado de provincias de Destinos: pinchar
// una capital de provincia en el mapa (o elegirla en su desplegable) abre esa
// misma provincia en el listado de abajo y hace scroll hasta ahí — no manda
// a /es/ruta, que es el flujo del itinerario, no el de explorar Destinos.
export default function DestinosMapaYListado({
  breadcrumbs,
  zonaHeading,
  listadoHeading,
  regiones,
  requestUrl,
  selectPlaceholder,
  foreignPopLabel,
  requestLabel,
  pinToLabel,
  cantFindCityText,
  requestInfoLabel,
  requestInfoHref,
}: Props) {
  const listadoRef = useRef<HTMLHeadingElement>(null);
  const [openRegion, setOpenRegion] = useState<number>(0);

  const irARegion = (ciudad: string) => {
    const label = pinToLabel[ciudad];
    const idx = label ? regiones.findIndex((r) => r.label === label) : -1;
    if (idx === -1) return;
    setOpenRegion(idx);
    requestAnimationFrame(() => {
      listadoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <>
      <section className="section-alt">
        <div className="container">
          {breadcrumbs}
          <h2 style={{ margin: '1.5rem 0 1rem' }}>{zonaHeading}</h2>
          <ZonaMapPicker onElegir={irARegion} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 ref={listadoRef} style={{ marginBottom: '1.25rem' }}>{listadoHeading}</h2>
          <DestinosDropdown
            regiones={regiones}
            requestUrl={requestUrl}
            selectPlaceholder={selectPlaceholder}
            foreignPopLabel={foreignPopLabel}
            requestLabel={requestLabel}
            openRegion={openRegion}
            onOpenRegionChange={setOpenRegion}
          />
          <p className="aviso-bloqueo" style={{ marginTop: '2.5rem', textAlign: 'center' }}>
            {cantFindCityText}{' '}
            <Link href={requestInfoHref} style={{ color: 'var(--color-blue)', fontWeight: 700, textDecoration: 'underline' }}>
              {requestInfoLabel} →
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}

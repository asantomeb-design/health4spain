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
  // Si se pasa, el mapa sube a la columna derecha del hero (junto a este
  // contenido) en vez de ir en su propia sección — decisión de Adol 09/12/2026
  // para no dejar el hero de /es/destinos con un hueco vacío a la derecha.
  hero?: ReactNode;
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
  cantFindCityText?: string;
  requestInfoLabel?: string;
  requestInfoHref?: string;
  // Si se pasa, sustituye por completo al aviso "¿no encuentras tu ciudad?"
  // de por defecto (pensado para en/fr/de/pt, que usan su propio estilo de
  // bloque final en vez del aviso-bloqueo de /es/destinos).
  footer?: ReactNode;
  // Clases de sección/contenedor — por defecto las de /es/destinos; en/fr/de/pt
  // pasan 'container-narrow' para no cambiar su maquetación ya publicada.
  mapSectionClassName?: string;
  mapContainerClassName?: string;
  listSectionClassName?: string;
  listContainerClassName?: string;
}

// Une el mapa de "tu zona" con el listado de provincias de Destinos: pinchar
// una capital de provincia en el mapa (o elegirla en su desplegable) abre esa
// misma provincia en el listado de abajo y hace scroll hasta ahí — no manda
// a /es/ruta, que es el flujo del itinerario, no el de explorar Destinos.
export default function DestinosMapaYListado({
  breadcrumbs,
  hero,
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
  footer,
  mapSectionClassName = 'section-alt',
  mapContainerClassName = 'container',
  listSectionClassName = 'section',
  listContainerClassName = 'container',
}: Props) {
  const listadoRef = useRef<HTMLHeadingElement>(null);
  // -1 = ninguna región abierta por defecto; solo se abre una al pinchar su
  // pin en el mapa o su cabecera en el desplegable (antes abría siempre la
  // primera del array, que resultaba ser Murcia).
  const [openRegion, setOpenRegion] = useState<number>(-1);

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
      {hero ? (
        <section className="hero">
          <div className="container hero-grid hero-grid--mapa" style={{ alignItems: 'center' }}>
            {hero}
            <div>
              <h2 style={{ fontSize: 'var(--fs-lg)', margin: '0 0 0.75rem' }}>{zonaHeading}</h2>
              <ZonaMapPicker onElegir={irARegion} />
            </div>
          </div>
        </section>
      ) : (
        <section className={mapSectionClassName}>
          <div className={mapContainerClassName}>
            {breadcrumbs}
            <h2 style={{ margin: '1.5rem 0 1rem' }}>{zonaHeading}</h2>
            <ZonaMapPicker onElegir={irARegion} />
          </div>
        </section>
      )}

      <section className={hero ? 'section-alt' : listSectionClassName}>
        <div className={listContainerClassName}>
          {hero && breadcrumbs}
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
          {footer ?? (
            <p className="aviso-bloqueo" style={{ marginTop: '2.5rem', textAlign: 'center' }}>
              {cantFindCityText}{' '}
              <Link href={requestInfoHref ?? '#'} style={{ color: 'var(--color-blue)', fontWeight: 700, textDecoration: 'underline' }}>
                {requestInfoLabel} →
              </Link>
            </p>
          )}
        </div>
      </section>
    </>
  );
}

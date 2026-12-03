'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

// Mapa real de "tu zona", portado 1:1 desde el itinerario (/es/itinerario,
// public/itinerario/app.js + styles.css) — mismas 9 ciudades, mismas coordenadas.
// Aquí solo hace una cosa: elegir ciudad y pasarla a /es/ruta?ciudad=... — no
// lleva carpeta ni localStorage, eso se queda en el itinerario.
const PINES = [
  { ciudad: 'Madrid', x: 174, y: 173, r: 9 },
  { ciudad: 'Barcelona', x: 351, y: 125, r: 7 },
  { ciudad: 'Valencia', x: 273, y: 216, r: 7 },
  { ciudad: 'Alicante', x: 270, y: 274, r: 6 },
  { ciudad: 'Murcia', x: 251, y: 289, r: 6 },
  { ciudad: 'Málaga', x: 153, y: 350, r: 6 },
  { ciudad: 'Sevilla', x: 110, y: 318, r: 6 },
  { ciudad: 'Granada', x: 180, y: 338, r: 5 },
  { ciudad: 'Almería', x: 218, y: 345, r: 5 },
  { ciudad: 'Girona', x: 368, y: 98, r: 5 },
  { ciudad: 'Zaragoza', x: 258, y: 108, r: 6 },
  { ciudad: 'Salamanca', x: 95, y: 148, r: 5 },
  { ciudad: 'Bilbao', x: 213, y: 40, r: 6 },
  { ciudad: 'A Coruña', x: 22, y: 48, r: 5 },
  { ciudad: 'Vigo', x: 38, y: 92, r: 5 },
  { ciudad: 'Palma de Mallorca', x: 365, y: 213, r: 5 },
  { ciudad: 'Las Palmas de Gran Canaria', x: 60, y: 430, r: 5 },
  { ciudad: 'Santa Cruz de Tenerife', x: 135, y: 430, r: 5 },
];

// Fotos reales por ciudad, recortadas 16:10 y servidas en .webp (900px, ~50-170KB
// cada una — solo se carga la de la ciudad elegida, nunca las 9 de golpe). Criterio
// de foto fijado el 02/12/2026 (Adol): nada de monumento-postal (Cibeles, catedral,
// Calatrava...); gente de espaldas o a distancia, nunca primeros planos de caras;
// que se vea parte de la ciudad real y gente paseándola/viviéndola — zoom o foto
// algo comprimida también vale. alt y leyenda (ZONA_LEYENDAS) llevan la entidad
// geográfica para SEO/GEO (sección 7 del Taller).
const FOTOS: Record<string, string> = {
  'Madrid': '/itinerario/zona-madrid.webp',
  'Barcelona': '/itinerario/zona-barcelona.webp',
  'Valencia': '/itinerario/zona-valencia.webp',
  'Alicante': '/itinerario/zona-alicante.webp',
  'Murcia': '/itinerario/zona-murcia.webp',
  'Málaga': '/itinerario/zona-malaga.webp',
  'Sevilla': '/itinerario/zona-sevilla.webp',
  'Granada': '/itinerario/zona-granada.webp',
  'Almería': '/itinerario/zona-almeria.webp',
  'Girona': '/itinerario/zona-girona.webp',
  'Zaragoza': '/itinerario/zona-zaragoza.webp',
  'Salamanca': '/itinerario/zona-salamanca.webp',
  'Bilbao': '/itinerario/zona-bilbao.webp',
  'A Coruña': '/itinerario/zona-acoruna.webp',
  'Vigo': '/itinerario/zona-vigo.webp',
  'Palma de Mallorca': '/itinerario/zona-palma.webp',
  'Las Palmas de Gran Canaria': '/itinerario/zona-laspalmas.webp',
  'Santa Cruz de Tenerife': '/itinerario/zona-tenerife.webp',
};

// Leyenda corta y geolocalizada bajo cada foto (SEO/GEO) + alt descriptivo de la
// escena real (nunca el nombre del banco de imágenes). Sin cifras ni superlativos
// (regla 10.10 del Taller): solo la ciudad, su comunidad y un rasgo de vida real.
const ZONA_LEYENDAS: Record<string, { alt: string; leyenda: string }> = {
  'Madrid': {
    alt: 'Familia paseando bajo los árboles del parque de El Retiro, en Madrid',
    leyenda: 'Madrid — paseos en el Retiro, vida de capital para profesionales y familias',
  },
  'Barcelona': {
    alt: 'Gente caminando por La Rambla arbolada de Barcelona',
    leyenda: 'Barcelona — Rambla y vida mediterránea para estudiantes y profesionales',
  },
  'Valencia': {
    alt: 'Mujer caminando de espaldas por una calle del casco histórico de Valencia',
    leyenda: 'Valencia — callejeando por el casco histórico, llegada tranquila para quien se instala',
  },
  'Alicante': {
    alt: 'Persona corriendo junto a una fachada de colores en Alicante',
    leyenda: 'Alicante — luz, deporte y comunidad internacional en la costa',
  },
  'Murcia': {
    alt: 'Estudiante con el portátil en un banco de un bulevar de Murcia',
    leyenda: 'Murcia — vida de campus, ciudad universitaria del sureste',
  },
  'Málaga': {
    alt: 'Calle peatonal con ambiente y gente paseando en Málaga',
    leyenda: 'Málaga — calles con ambiente, tecnología y vida internacional',
  },
  'Sevilla': {
    alt: 'Mujer cruzando una calle del centro de Sevilla, con la muralla del Alcázar al fondo',
    leyenda: 'Sevilla — casco histórico y luz andaluza, vida de barrio en el centro',
  },
  'Granada': {
    alt: 'Gente en las terrazas de la Plaza de la Universidad de Granada',
    leyenda: 'Granada — terrazas junto a la universidad, ciudad de estudiantes',
  },
  'Almería': {
    alt: 'Callejón con palmeras entre casas encaladas en Almería',
    leyenda: 'Almería — casco encalado y luz mediterránea en la costa',
  },
  'Girona': {
    alt: 'Fachadas de colores sobre el río Onyar, en Girona',
    leyenda: 'Girona — casco histórico junto al río, a un paso de Barcelona',
  },
  'Zaragoza': {
    alt: 'Gente paseando por una calle comercial del centro de Zaragoza',
    leyenda: 'Zaragoza — calles comerciales y vida de barrio en el Ebro',
  },
  'Salamanca': {
    alt: 'Hombre caminando por una calle empedrada del casco histórico de Salamanca',
    leyenda: 'Salamanca — piedra dorada y ciudad universitaria por excelencia',
  },
  'Bilbao': {
    alt: 'Persona paseando junto a la ría de Bilbao, con el puente de San Antón al fondo',
    leyenda: 'Bilbao — paseos junto a la ría, vida urbana en el norte',
  },
  'A Coruña': {
    alt: 'Pareja caminando por una calle con galerías acristaladas en A Coruña',
    leyenda: 'A Coruña — galerías de cristal y vida de barrio frente al Atlántico',
  },
  'Vigo': {
    alt: 'Mujer caminando por una calle soleada del casco antiguo de Vigo',
    leyenda: 'Vigo — casco antiguo y ciudad atlántica con vida propia',
  },
  'Palma de Mallorca': {
    alt: 'Terraza con gente junto a fachadas de colores en Palma de Mallorca',
    leyenda: 'Palma de Mallorca — terrazas y vida isleña en Baleares',
  },
  'Las Palmas de Gran Canaria': {
    alt: 'Vista de la playa de Las Canteras y la ciudad de Las Palmas de Gran Canaria',
    leyenda: 'Las Palmas de Gran Canaria — playa y ciudad, clima todo el año',
  },
  'Santa Cruz de Tenerife': {
    alt: 'Mujer paseando por una avenida con palmeras en Santa Cruz de Tenerife',
    leyenda: 'Santa Cruz de Tenerife — paseos junto al mar en Canarias',
  },
};

const RESTO_CAPITALES = [
  'Álava/Vitoria-Gasteiz', 'Albacete', 'Ávila', 'Badajoz', 'Burgos', 'Cáceres', 'Cádiz',
  'Castellón de la Plana', 'Ciudad Real', 'Córdoba', 'Cuenca',
  'Guadalajara', 'Gipuzkoa/San Sebastián', 'Huelva', 'Huesca', 'Jaén', 'León', 'Lleida', 'Lugo',
  'Navarra/Pamplona', 'Ourense', 'Asturias/Oviedo', 'Palencia', 'Pontevedra', 'La Rioja/Logroño',
  'Cantabria/Santander', 'Segovia', 'Soria', 'Tarragona', 'Teruel', 'Toledo',
  'Valladolid', 'Zamora',
];

// onElegir (02/12/2026, fase 3; extendido 03/12/2026 para Destinos): cuando el
// picker vive dentro de /es/ruta (RutaExplorer) o dentro de /es/destinos
// (DestinosMapaYListado), elegir ciudad no debe navegar a /es/ruta — cada
// contexto decide qué hacer con la ciudad elegida. Si no se pasa onElegir, se
// usa el comportamiento de siempre: router.push a /es/ruta?ciudad=...
export default function ZonaMapPicker({ onElegir }: { onElegir?: (ciudad: string) => void }) {
  const router = useRouter();
  const [ciudad, setCiudad] = useState('');

  const irARuta = (c: string) => {
    if (!c) return;
    if (onElegir) { onElegir(c); return; }
    router.push(`/es/ruta?ciudad=${encodeURIComponent(c)}`);
  };

  return (
    <div id="itin-root">
      <div className="zona-box">
        <div className="zona-map-wrap">
          <svg
            className="zona-map"
            viewBox="0 0 400 460"
            role="img"
            aria-label="mapa de España con las ciudades que más estudiantes y residentes extranjeros reciben, más Baleares y Canarias"
          >
            <path d="M6 53 L28 22 L58 15 L100 12 L140 18 L171 24 L198 34 L231 34 L300 40 L345 55 L372 77 L365 100 L351 125 L321 139 L305 165 L285 192 L273 216 L270 274 L275 295 L258 307 L245 330 L222 350 L195 355 L153 350 L130 365 L117 384 L96 360 L63 326 L70 285 L75 245 L81 120 L55 105 L36 96 Z" />
            {PINES.map((p) => (
              <g
                key={p.ciudad}
                className={`zona-pin${ciudad === p.ciudad ? ' activo' : ''}`}
                data-ciudad={p.ciudad}
                tabIndex={0}
                role="button"
                aria-label={p.ciudad}
                onClick={() => setCiudad(p.ciudad)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setCiudad(p.ciudad); }}
                style={{ cursor: 'pointer' }}
              >
                <circle cx={p.x} cy={p.y} r={p.r} />
                <text x={p.x} y={p.y - 15}>{p.ciudad === 'Las Palmas de Gran Canaria' ? 'Las Palmas' : p.ciudad === 'Santa Cruz de Tenerife' ? 'Sta. Cruz Tfe' : p.ciudad === 'Palma de Mallorca' ? 'Palma' : p.ciudad}</text>
              </g>
            ))}
            <g style={{ opacity: 0.85 }}>
              <rect x="10" y="398" width="175" height="55" rx="6" fill="none" stroke="#2C3F91" strokeWidth="1" strokeDasharray="3 3" />
              <text x="97" y="411" fontSize="10" fill="#2C3F91" textAnchor="middle" fontWeight="700">Canarias</text>
            </g>
          </svg>
          <p className="zona-map-nota">mapa de España (esquemático, no a escala), con Baleares y Canarias.</p>
        </div>
        <div className="zona-panel">
          {ciudad && FOTOS[ciudad] && (
            <div className="zona-foto activa">
              <img
                className="zona-foto-img"
                src={FOTOS[ciudad]}
                alt={ZONA_LEYENDAS[ciudad]?.alt ?? ciudad}
                loading="lazy"
                decoding="async"
                width={900}
                height={562}
              />
              <div className="zona-foto-cont">
                <div>
                  <span className="zona-foto-nombre">{ciudad}</span>
                  <p className="zona-foto-leyenda">{ZONA_LEYENDAS[ciudad]?.leyenda}</p>
                </div>
              </div>
            </div>
          )}
          <h3 style={{ fontSize: 'var(--fs-md)' }}>busca tu zona</h3>
          <p className="zona-panel-hint">
            {ciudad ? `has elegido ${ciudad}.` : 'pincha una ciudad del mapa, o elige tu capital de provincia.'}
          </p>
          <label htmlFor="zonaCapitalPicker" style={{ display: 'block', fontSize: '0.85rem', margin: '0.6rem 0 0.2rem' }}>
            o elige tu capital de provincia
          </label>
          <select
            id="zonaCapitalPicker"
            className="zona-capital-select"
            style={{ width: '100%', padding: '0.6rem 0.7rem', border: '1px solid #ccc', borderRadius: '8px', fontSize: '0.9rem', marginBottom: '0.8rem', minHeight: '44px' }}
            value={ciudad}
            onChange={(e) => setCiudad(e.target.value)}
          >
            <option value="">— selecciona —</option>
            <optgroup label="Más estudiantes y residentes extranjeros">
              {PINES.slice(0, 15).map((p) => <option key={p.ciudad} value={p.ciudad}>{p.ciudad}</option>)}
            </optgroup>
            <optgroup label="Resto de capitales de provincia">
              {RESTO_CAPITALES.map((c) => <option key={c} value={c}>{c}</option>)}
            </optgroup>
            <optgroup label="Baleares"><option value="Palma de Mallorca">Palma de Mallorca</option></optgroup>
            <optgroup label="Canarias">
              <option value="Las Palmas de Gran Canaria">Las Palmas de Gran Canaria</option>
              <option value="Santa Cruz de Tenerife">Santa Cruz de Tenerife</option>
            </optgroup>
            <optgroup label="Ceuta y Melilla"><option value="Ceuta">Ceuta</option><option value="Melilla">Melilla</option></optgroup>
          </select>
          <button type="button" className="btn" disabled={!ciudad} onClick={() => irARuta(ciudad)} style={{ width: '100%' }}>
            ver mi ruta en {ciudad || 'tu ciudad'} →
          </button>
        </div>
      </div>
    </div>
  );
}

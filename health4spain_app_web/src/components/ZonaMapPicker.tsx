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
  { ciudad: 'Palma de Mallorca', x: 365, y: 213, r: 5 },
  { ciudad: 'Las Palmas de Gran Canaria', x: 60, y: 430, r: 5 },
  { ciudad: 'Santa Cruz de Tenerife', x: 135, y: 430, r: 5 },
];

// Fotos reales por ciudad, portadas 1:1 del itinerario (public/itinerario/zona-*.jpg,
// mismo fichero, mismo zoom lento vía CSS .zona-foto-img / @keyframes itinZonaZoom en
// public/itinerario/styles.css). Solo las 9 ciudades que ya tienen foto subida.
const FOTOS: Record<string, string> = {
  'Madrid': '/itinerario/zona-madrid.jpg',
  'Barcelona': '/itinerario/zona-barcelona.jpg',
  'Valencia': '/itinerario/zona-valencia.jpg',
  'Alicante': '/itinerario/zona-alicante.jpg',
  'Murcia': '/itinerario/zona-murcia.jpg',
  'Málaga': '/itinerario/zona-malaga.jpg',
  'Palma de Mallorca': '/itinerario/zona-palma.jpg',
  'Las Palmas de Gran Canaria': '/itinerario/zona-laspalmas.jpg',
  'Santa Cruz de Tenerife': '/itinerario/zona-tenerife.jpg',
};

const RESTO_CAPITALES = [
  'Álava/Vitoria-Gasteiz', 'Albacete', 'Almería', 'Ávila', 'Badajoz', 'Burgos', 'Cáceres', 'Cádiz',
  'Castellón de la Plana', 'Ciudad Real', 'Córdoba', 'A Coruña', 'Cuenca', 'Girona', 'Granada',
  'Guadalajara', 'Gipuzkoa/San Sebastián', 'Huelva', 'Huesca', 'Jaén', 'León', 'Lleida', 'Lugo',
  'Navarra/Pamplona', 'Ourense', 'Asturias/Oviedo', 'Palencia', 'Pontevedra', 'La Rioja/Logroño',
  'Salamanca', 'Cantabria/Santander', 'Segovia', 'Sevilla', 'Soria', 'Tarragona', 'Teruel', 'Toledo',
  'Valladolid', 'Bizkaia/Bilbao', 'Zamora', 'Zaragoza',
];

export default function ZonaMapPicker() {
  const router = useRouter();
  const [ciudad, setCiudad] = useState('');

  const irARuta = (c: string) => {
    if (!c) return;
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
              <div className="zona-foto-img" style={{ backgroundImage: `url('${FOTOS[ciudad]}')` }} />
              <div className="zona-foto-cont">
                <span className="zona-foto-nombre">{ciudad}</span>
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
              {PINES.slice(0, 6).map((p) => <option key={p.ciudad} value={p.ciudad}>{p.ciudad}</option>)}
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

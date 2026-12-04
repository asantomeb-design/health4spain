'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  FAMILIAS,
  KITS_EJEMPLO,
  NOMBRE_SEGURO,
  canalSeguro,
  slugReal,
  type Familia,
  type IconoFamiliaKey,
  type KitItem,
  type SeguroSlug,
} from '@/lib/kit-familias';
import { KIT_I18N, type KitLocale } from '@/lib/kit-familias-i18n';
import type { Locale } from '@/lib/routes';

// 04/12/2026 (Taller, Fase 3 — traspaso de la maqueta validada
// https://claude.ai/artifact/F5Pxb45QoH373n8vbrf4rg): "arma tu kit" real de
// /es/servicios, con familias y sub-servicios en acordeón. Reutiliza al
// 100% las clases ya existentes en public/itinerario/styles.css
// (.fam-grid/.fam-card/.fam-head/.fam-ico/.fam-body/.fam-items/.item-chip),
// que ya estaban escritas para encajar con esta misma maqueta — cero CSS
// nuevo. La carpeta del kit usa su propia clave de localStorage
// ('h4s_kit_servicios'), distinta de 'h4s_carpeta_ruta' (RutaExplorer) para
// no pisarse con la carpeta de la ruta.
//
// 04/12/2026 (Adol, Taller): ahora también en EN/FR/DE/PT, vía el prop
// `locale` opcional — kit-familias.ts (slugs, estructura, rutaReal) sigue
// siendo una sola verdad en español; el texto que lee el usuario (label,
// paraQue, nombre de familia/grupo/seguro, y todo el texto fijo de este
// componente) se traduce con la capa KIT_I18N, con fallback automático al
// español si a algún slug le falta traducción — nunca rompe, nunca queda
// en blanco.

const KIT_KEY = 'h4s_kit_servicios';

// Los mismos 11 iconos de línea de la maqueta — un solo estilo, dentro del
// círculo .fam-ico que ya trae el degradado y la animación de hover.
function IconoFamilia({ icono }: { icono: IconoFamiliaKey }) {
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
    style: { width: '1.7rem', height: '1.7rem' },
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
    default:
      return null;
  }
}

function IconoCarpeta() {
  return (
    <svg className="carpeta-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7z" />
    </svg>
  );
}

interface ArmaTuKitProps {
  /** Ciudad ya detectada (de la zona elegida en /es/ruta), si la hay. */
  ciudad?: string;
  /** 04/12/2026 (Adol): las coletillas "puede estar incluido en tu seguro
   * de X" tienen que ser accionables DESDE la propia familia, sin tener
   * que subir a buscar la tarjeta — por eso enlazan directo a la misma
   * solicitud que usan las dos tarjetas de cabecera (salud / KUBEO³). */
  hrefSalud?: string;
  hrefKubeo?: string;
  /** Ruta de "enviar mi kit": por defecto /es/solicitar; EN/FR/DE/PT pasan
   * la suya (p.ej. /en/request) para no enviar siempre a la versión ES. */
  hrefSolicitar?: string;
  /** Idioma de la página — se admite el Locale completo (incluido 'es') para
   * poder pasar directamente la constante LOCALE de cada page.tsx sin cast.
   * Sin esto, o con 'es', todo el texto es español (comportamiento previo,
   * sin cambios). Con en/fr/de/pt, usa KIT_I18N con fallback a español por
   * slug/campo que no tenga traducción todavía. */
  locale?: Locale;
}

export default function ArmaTuKit({ ciudad, hrefSalud, hrefKubeo, hrefSolicitar, locale }: ArmaTuKitProps) {
  const dict = locale && locale !== 'es' ? KIT_I18N[locale as KitLocale] : null;
  const ui = dict?.ui;
  const tFamilia = (f: Familia) => dict?.familias[f.id] || f.nombre;
  const tItemLabel = (i: KitItem) => dict?.items[i.slug]?.label || i.label;
  const tItemParaQue = (i: KitItem) => dict?.items[i.slug]?.paraQue ?? i.paraQue;
  const tGrupo = (g: string) => dict?.grupos[g] || g;
  const tSeguro = (s: SeguroSlug) => dict?.seguros[s] || NOMBRE_SEGURO[s];

  const [kit, setKit] = useState<Set<string>>(new Set());
  const [abiertas, setAbiertas] = useState<Set<string>>(new Set());
  const [busquedaSalud, setBusquedaSalud] = useState('');
  const [nombreCarpeta, setNombreCarpeta] = useState('');
  const [listo, setListo] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KIT_KEY);
      if (raw) {
        const data = JSON.parse(raw) as { slugs?: string[]; nombre?: string };
        if (Array.isArray(data.slugs)) setKit(new Set(data.slugs));
        if (data.nombre) setNombreCarpeta(data.nombre);
      }
    } catch {
      // localStorage puede fallar (modo privado, cuota) — el kit sigue
      // funcionando en memoria para esta visita.
    }
    setListo(true);
  }, []);

  useEffect(() => {
    if (!listo) return;
    try {
      window.localStorage.setItem(KIT_KEY, JSON.stringify({ slugs: [...kit], nombre: nombreCarpeta }));
    } catch {
      // igual que arriba: si falla, no se bloquea nada.
    }
  }, [kit, nombreCarpeta, listo]);

  const toggleFamilia = (id: string) => {
    setAbiertas((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleItem = (slug: string) => {
    setKit((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const cargarEjemplo = (perfil: keyof typeof KITS_EJEMPLO) => {
    setKit(new Set(KITS_EJEMPLO[perfil]));
    setAbiertas(new Set(FAMILIAS.filter((f) => f.items.some((i) => KITS_EJEMPLO[perfil].includes(i.slug))).map((f) => f.id)));
  };

  const vaciar = () => setKit(new Set());

  const itemsSeleccionados: KitItem[] = useMemo(
    () => FAMILIAS.flatMap((f) => f.items).filter((i) => kit.has(i.slug)),
    [kit],
  );

  const hrefEnviar = useMemo(() => {
    const categorias = itemsSeleccionados.map((i) => slugReal(i)).join(',');
    const params = new URLSearchParams();
    if (categorias) params.set('categorias', categorias);
    if (ciudad) params.set('ciudad', ciudad);
    return `${hrefSolicitar || '/es/solicitar'}?${params.toString()}`;
  }, [itemsSeleccionados, ciudad, hrefSolicitar]);

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        <span style={{ fontSize: '0.78rem', color: 'var(--color-gray-muted)', alignSelf: 'center' }}>
          {ui?.tryExample || 'probarlo rápido con un kit de ejemplo:'}
        </span>
        {(Object.keys(KITS_EJEMPLO) as Array<keyof typeof KITS_EJEMPLO>).map((perfil) => (
          <button
            key={perfil}
            type="button"
            onClick={() => cargarEjemplo(perfil)}
            style={{
              border: '1.5px solid var(--color-gray-border)', borderRadius: 999, padding: '0.35rem 0.8rem',
              background: 'var(--color-white)', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-blue)', cursor: 'pointer',
            }}
          >
            {ui?.perfiles[perfil] || perfil}
          </button>
        ))}
      </div>

      <div className="fam-grid">
        {FAMILIAS.map((familia, idx) => (
          <FamiliaCard
            key={familia.id}
            familia={familia}
            numero={idx + 1}
            abierta={abiertas.has(familia.id)}
            onToggle={() => toggleFamilia(familia.id)}
            kit={kit}
            onToggleItem={toggleItem}
            busqueda={familia.buscador ? busquedaSalud : ''}
            onBusqueda={familia.buscador ? setBusquedaSalud : undefined}
            hrefSalud={hrefSalud}
            hrefKubeo={hrefKubeo}
            tFamilia={tFamilia}
            tItemLabel={tItemLabel}
            tItemParaQue={tItemParaQue}
            tGrupo={tGrupo}
            tSeguro={tSeguro}
            ui={ui}
          />
        ))}
      </div>

      {/* tu carpeta — mismas clases que RutaExplorer.tsx (public/itinerario/styles.css),
          clave de localStorage propia para no pisar la de la ruta. */}
      <div className="carpeta-box" id="carpetaKitBox" style={{ marginTop: '1.5rem' }}>
        <div className="carpeta-head">
          <IconoCarpeta />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="carpeta-tt">
              {nombreCarpeta ? `${ui?.kitOfPrefix || 'el kit de'} ${nombreCarpeta}` : (ui?.yourKit || 'tu kit de servicios')}
            </div>
            <input
              type="text"
              className="carpeta-nombre-input"
              value={nombreCarpeta}
              onChange={(e) => setNombreCarpeta(e.target.value)}
              placeholder={ui?.namePlaceholder || 'ponle tu nombre (opcional) — solo para ti, no se envía a ningún sitio'}
              maxLength={40}
            />
            <div className="carpeta-sub">{ui?.savedLocally || 'se guarda solo en este navegador — no lo vemos ni lo guardamos nosotros'}</div>
          </div>
          <button type="button" className="carpeta-clear" onClick={vaciar}>{ui?.clear || 'vaciar'}</button>
        </div>
        <div className="carpeta-count">
          {itemsSeleccionados.length === 0
            ? (ui?.emptyKit || 'nada en el kit todavía — marca lo que necesites en las familias de arriba')
            : (ui?.servicesInKit(itemsSeleccionados.length) || `${itemsSeleccionados.length} servicio${itemsSeleccionados.length === 1 ? '' : 's'} en tu kit`)}
        </div>
        {itemsSeleccionados.length > 0 && (
          <div className="carpeta-list">
            {itemsSeleccionados.map((item) => (
              <div className="carpeta-item" key={item.slug}>
                <label>{tItemLabel(item)}</label>
                <button type="button" className="carpeta-ver" onClick={() => toggleItem(item.slug)} aria-label={ui?.removeAria(tItemLabel(item)) || `quitar ${item.label}`}>
                  {ui?.remove || 'quitar'}
                </button>
              </div>
            ))}
          </div>
        )}
        {itemsSeleccionados.length > 0 && (
          <a
            href={hrefEnviar}
            style={{
              display: 'inline-block', marginTop: '1rem', background: 'var(--color-accent)', color: 'var(--color-blue)',
              fontWeight: 700, padding: '0.75rem 1.4rem', borderRadius: 999, textDecoration: 'none', fontSize: '0.9rem',
            }}
          >
            {ui?.sendKit || 'enviar mi kit'} →
          </a>
        )}
      </div>
    </div>
  );
}

function FamiliaCard({
  familia, numero, abierta, onToggle, kit, onToggleItem, busqueda, onBusqueda, hrefSalud, hrefKubeo,
  tFamilia, tItemLabel, tItemParaQue, tGrupo, tSeguro, ui,
}: {
  familia: Familia;
  numero: number;
  abierta: boolean;
  onToggle: () => void;
  kit: Set<string>;
  onToggleItem: (slug: string) => void;
  busqueda: string;
  onBusqueda?: (v: string) => void;
  hrefSalud?: string;
  hrefKubeo?: string;
  tFamilia: (f: Familia) => string;
  tItemLabel: (i: KitItem) => string;
  tItemParaQue: (i: KitItem) => string | undefined;
  tGrupo: (g: string) => string;
  tSeguro: (s: SeguroSlug) => string;
  ui: import('@/lib/kit-familias-i18n').KitUiText | null | undefined;
}) {
  const seleccionadosEnFamilia = familia.items.filter((i) => kit.has(i.slug)).length;

  // familia Salud: agrupa por .grupo y filtra por el buscador propio
  // (el buscador compara contra la etiqueta YA traducida, para que
  // "cardiology" encuentre "Cardiology" en EN igual que "cardiología" en ES).
  const itemsFiltrados = familia.buscador && busqueda.trim()
    ? familia.items.filter((i) => tItemLabel(i).toLowerCase().includes(busqueda.trim().toLowerCase()))
    : familia.items;

  const grupos = useMemo(() => {
    if (!familia.buscador) return null;
    const mapa = new Map<string, KitItem[]>();
    for (const item of itemsFiltrados) {
      const g = item.grupo || 'Otros';
      if (!mapa.has(g)) mapa.set(g, []);
      mapa.get(g)!.push(item);
    }
    return mapa;
  }, [familia.buscador, itemsFiltrados]);

  // coletilla por familia: si algún ítem tiene seguro relacionado, se avisa
  // una vez por CANAL (salud vs KUBEO³) — nunca mezclados en la misma
  // frase, aunque una familia (Bienestar: dental es KUBEO³, fisio/óptica
  // son salud) tenga ítems de los dos canales a la vez.
  const segurosDeFamilia = [...new Set(familia.items.map((i) => i.seguroRelacionado).filter(Boolean))] as SeguroSlug[];
  const segurosSalud = segurosDeFamilia.filter((s) => canalSeguro(s) === 'salud');
  const segurosKubeo = segurosDeFamilia.filter((s) => canalSeguro(s) === 'kubeo');

  return (
    <div className={`fam-card${abierta ? ' abierto' : ''}`}>
      <button type="button" className="fam-head" onClick={onToggle} aria-expanded={abierta}>
        <span className="fam-ico"><IconoFamilia icono={familia.icono} /></span>
        <span className="fam-num">{numero}</span>
        <span style={{ flex: 1 }}>
          <span className="fam-tt">{tFamilia(familia)}</span>
          <span className="fam-sub">
            {seleccionadosEnFamilia > 0 ? (ui?.selectedPrefix(seleccionadosEnFamilia) || `${seleccionadosEnFamilia} en tu kit · `) : ''}
            {ui?.servicesCount(familia.items.length) || `${familia.items.length} servicios`}
          </span>
        </span>
        <span className="fam-chev">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </span>
      </button>
      <div className="fam-body">
        {familia.buscador && onBusqueda && (
          <input
            type="text"
            value={busqueda}
            onChange={(e) => onBusqueda(e.target.value)}
            placeholder={ui?.searchSpecialty || 'busca una especialidad o prueba (p. ej. «cardiología», «análisis»)'}
            style={{
              width: '100%', marginBottom: '0.8rem', padding: '0.6rem 0.9rem', borderRadius: 8,
              border: '1.5px solid var(--color-gray-border)', fontSize: '0.85rem', fontFamily: 'inherit',
            }}
          />
        )}
        {grupos
          ? [...grupos.entries()].map(([nombreGrupo, items]) => (
            <div key={nombreGrupo} style={{ marginBottom: '0.9rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-gray-muted)', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {tGrupo(nombreGrupo)}
              </div>
              <div className="fam-items">
                {items.map((item) => (
                  <ItemChip key={item.slug} item={item} seleccionado={kit.has(item.slug)} onToggle={() => onToggleItem(item.slug)} label={tItemLabel(item)} paraQue={tItemParaQue(item)} nuevoLabel={ui?.new} />
                ))}
              </div>
            </div>
          ))
          : (
            <div className="fam-items">
              {itemsFiltrados.map((item) => (
                <ItemChip key={item.slug} item={item} seleccionado={kit.has(item.slug)} onToggle={() => onToggleItem(item.slug)} label={tItemLabel(item)} paraQue={tItemParaQue(item)} nuevoLabel={ui?.new} />
              ))}
            </div>
          )}
        {segurosSalud.length > 0 && (
          <p style={{ fontSize: '0.78rem', color: 'var(--color-gray-muted)', marginTop: '0.9rem' }}>
            {ui
              ? ui.includedIn(segurosSalud.map(tSeguro).join(` ${ui.orWord} `))
              : `puede estar incluido en tu ${segurosSalud.map((s) => NOMBRE_SEGURO[s]).join(' o ')} — `}
            {hrefSalud ? <a href={hrefSalud}>{ui?.talkToAdvisor || 'habla con un asesor'}</a> : (ui?.talkToAdvisor || 'habla con un asesor')}
            {!ui && ' para comprobarlo'}.
          </p>
        )}
        {segurosKubeo.length > 0 && (
          <p style={{ fontSize: '0.78rem', color: 'var(--color-gray-muted)', marginTop: '0.4rem' }}>
            {ui
              ? ui.includedIn(segurosKubeo.map(tSeguro).join(` ${ui.orWord} `))
              : `puede estar incluido en tu ${segurosKubeo.map((s) => NOMBRE_SEGURO[s]).join(' o ')} — `}
            {hrefKubeo ? <a href={hrefKubeo}>{ui?.checkWithKubeo || 'compruébalo con KUBEO³'}</a> : (ui?.checkWithKubeo || 'compruébalo con KUBEO³')}.
          </p>
        )}
      </div>
    </div>
  );
}

function ItemChip({
  item, seleccionado, onToggle, label, paraQue, nuevoLabel,
}: {
  item: KitItem; seleccionado: boolean; onToggle: () => void; label: string; paraQue?: string; nuevoLabel?: string;
}) {
  return (
    <button type="button" className={`item-chip${seleccionado ? ' sel' : ''}`} onClick={onToggle} title={paraQue}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {seleccionado ? <path d="M20 6 9 17l-5-5" /> : <circle cx="12" cy="12" r="9" />}
      </svg>
      {label}
      {item.nuevo && <span className="reco">{nuevoLabel || 'nuevo'}</span>}
    </button>
  );
}

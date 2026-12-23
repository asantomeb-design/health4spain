'use client';

import { paginaConEntrada } from '@/lib/entrada';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { PAISES_CON_CODIGO, PREFIJOS, PAISES, nombrePais, pareceTelefonoEspanol } from '@/lib/constants';
import { getDictionary } from '@/lib/dictionaries';
import { trackMetaEvent } from '@/lib/meta-pixel';
import { localePath, type Locale } from '@/lib/routes';
import { SERVICIOS_ORDER_UI } from '@/lib/servicios-kit-ui';
import { itemPorSlug } from '@/lib/kit-familias';
import { KIT_I18N } from '@/lib/kit-familias-i18n';
import { FAMILIAS_FORM, SOLICITAR_I18N, normalizar, type FamiliaFormId, type SolicitarTextos } from '@/lib/solicitar-i18n';
import IconoFamilia from '@/components/IconoFamilia';
import type { IconoFamiliaKey } from '@/lib/kit-familias';

// 09/12/2026 (Adol: "esto está roto… por familias desplegables y ciudades,
// provincias desplegables con sus ciudades, o un buscador que escriba poco…
// súper fluido, también en el móvil"). Rediseño completo del formulario:
//  1. ¿Qué necesitas?  buscador sin tildes + familias plegables con los
//     mismos iconos de línea de /servicios (fuera los emojis).
//  2. ¿En qué ciudad?  buscador + provincias plegables con sus ciudades;
//     al tocar una ciudad avanza solo.
//  3. ¿Cómo te contactamos?  nombre, email, prefijo+teléfono/WhatsApp y,
//     opcionales, país de origen y fecha de nacimiento (solo si pide seguro
//     de salud). Urgencia y mensaje quedan dentro de «añadir detalles».
// El contrato con /api/leads no cambia (mismos campos y nombres).

export interface ServicioUI {
  slug: string;
  nombre: string;
  icon?: string;
  descripcion_corta?: string;
  keywords?: string[];
}

export interface CiudadOpcion {
  id: string;
  label: string;
  provincia?: string;
}

const SERVICIOS_FALLBACK: ServicioUI[] = [
  { slug: 'seguros', nombre: 'Seguro de Salud' },
  { slug: 'abogados', nombre: 'Abogado' },
  { slug: 'inmobiliarias', nombre: 'Inmobiliaria' },
  { slug: 'gestorias', nombre: 'Gestoría' },
];

const WHATSAPP_URL = 'https://wa.me/34614404562';

interface FormData {
  servicios: string[];
  ciudad_interes: string;
  nombre: string;
  email: string;
  codigo_pais: string;
  telefono: string;
  pais_origen: string;
  fecha_nacimiento: string;
  urgencia: string;
  mensaje: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  landing_page: string;
}

type Errores = Partial<Record<keyof FormData, string>>;

const URGENCIA_SCORES: Record<string, number> = {
  'esta-semana': 30, 'este-mes': 20, 'proximo-trimestre': 10, 'solo-informacion': 5,
};

/* ---------- piezas pequeñas ---------- */

function Chevron({ abierto }: { abierto: boolean }) {
  return (
    <svg
      className={`w-5 h-5 shrink-0 text-[#666666] transition-transform duration-200 ${abierto ? 'rotate-180' : ''}`}
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function Check({ activo }: { activo: boolean }) {
  return (
    <span
      className={`w-5 h-5 shrink-0 rounded-[4px] border-2 flex items-center justify-center transition-colors duration-200 ${
        activo ? 'bg-secondary border-secondary' : 'bg-white border-gray-300'
      }`}
      aria-hidden
    >
      {activo && (
        <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path d="m5 12 5 5 9-10" />
        </svg>
      )}
    </span>
  );
}

function Lupa() {
  return (
    <svg className="w-5 h-5 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function Buscador({ id, value, onChange, placeholder, label, limpiar }: {
  id: string; value: string; onChange: (v: string) => void; placeholder: string; label: string; limpiar: string;
}) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">{label}</label>
      <Lupa />
      <input
        id={id}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-12 pl-10 pr-12 rounded-xl border border-gray-300 bg-white text-base text-[#1D1D1B] placeholder:text-[#666666] focus:border-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={limpiar}
          className="absolute right-0 top-0 h-12 w-12 flex items-center justify-center text-[#666666] hover:text-[#1D1D1B]"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      )}
    </div>
  );
}

function Titulo({ titulo, sub }: { titulo: string; sub: string }) {
  return (
    <div className="mb-4">
      <h1 className="text-2xl md:text-[2rem] leading-tight font-bold text-secondary mb-1">{titulo}</h1>
      <p className="text-base text-[#666666]">{sub}</p>
    </div>
  );
}

/* ---------- paso 1: servicios ---------- */

function PasoServicios({ servicios, elegidos, onToggle, tx, error }: {
  servicios: ServicioUI[]; elegidos: string[]; onToggle: (slug: string) => void; tx: SolicitarTextos; error?: string;
}) {
  const [q, setQ] = useState('');
  const grupos = useMemo(() => {
    const usados = new Set<string>();
    const out: { id: FamiliaFormId; icono: IconoFamiliaKey; items: ServicioUI[] }[] = [];
    for (const f of FAMILIAS_FORM) {
      const items = f.slugs
        .map((slug) => servicios.find((s) => s.slug === slug))
        .filter((s): s is ServicioUI => Boolean(s));
      items.forEach((s) => usados.add(s.slug));
      if (items.length) out.push({ id: f.id, icono: f.icono, items });
    }
    const resto = servicios.filter((s) => !usados.has(s.slug));
    if (resto.length) out.push({ id: 'otros', icono: 'comunidad', items: resto });
    return out;
  }, [servicios]);

  const [abiertas, setAbiertas] = useState<Set<string>>(() => {
    const ini = new Set<string>();
    grupos.forEach((g) => { if (g.items.some((s) => elegidos.includes(s.slug))) ini.add(g.id); });
    return ini;
  });
  const alternar = (id: string) => setAbiertas((prev) => {
    const n = new Set(prev);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });

  const nq = normalizar(q);
  const resultados = nq
    ? grupos.flatMap((g) => g.items
        .filter((s) => normalizar([s.nombre, s.descripcion_corta ?? '', (s.keywords ?? []).join(' '), tx.familias[g.id], s.slug.replace(/_/g, ' ')].join(' ')).includes(nq))
        .map((s) => ({ s, g })))
    : [];

  const fila = (s: ServicioUI, sub?: string) => {
    const activo = elegidos.includes(s.slug);
    return (
      <li key={s.slug}>
        <button
          type="button"
          role="checkbox"
          aria-checked={activo}
          onClick={() => onToggle(s.slug)}
          className={`w-full min-h-[48px] flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors duration-200 ${
            activo ? 'bg-[#F0F2F9]' : 'hover:bg-[#F0F2F9]'
          }`}
        >
          <Check activo={activo} />
          <span className="flex-1 min-w-0">
            <span className={`block text-base text-[#1D1D1B] ${activo ? 'font-semibold' : ''}`}>{s.nombre}</span>
            {sub && <span className="block text-sm text-[#666666]">{sub}</span>}
          </span>
        </button>
      </li>
    );
  };

  return (
    <div>
      <Titulo titulo={tx.step1Title} sub={tx.step1Sub} />
      <Buscador id="buscar-servicio" value={q} onChange={setQ} placeholder={tx.buscarServicio} label={tx.step1Title} limpiar={tx.limpiar} />
      {error && <p className="text-red-700 text-sm mt-2" role="alert">{error}</p>}

      <div className="mt-4">
        {nq ? (
          resultados.length ? (
            <ul className="space-y-1">{resultados.map(({ s, g }) => fila(s, tx.familias[g.id]))}</ul>
          ) : (
            <p className="text-sm text-[#666666] py-4">{tx.sinResultados}</p>
          )
        ) : (
          <ul className="divide-y divide-gray-200 border border-gray-200 rounded-xl bg-white">
            {grupos.map((g) => {
              const abierto = abiertas.has(g.id);
              const n = g.items.filter((s) => elegidos.includes(s.slug)).length;
              return (
                <li key={g.id}>
                  <button
                    type="button"
                    aria-expanded={abierto}
                    aria-controls={`fam-${g.id}`}
                    onClick={() => alternar(g.id)}
                    className="w-full min-h-[56px] flex items-center gap-3 px-3 py-2 text-left"
                  >
                    <span className="w-10 h-10 shrink-0 rounded-full bg-[#F0F2F9] text-secondary flex items-center justify-center">
                      <IconoFamilia icono={g.icono} size="1.4rem" />
                    </span>
                    <span className="flex-1 min-w-0 text-base font-semibold text-[#1D1D1B]">{tx.familias[g.id]}</span>
                    {n > 0 && (
                      <span className="text-xs font-semibold text-white bg-secondary rounded-full px-2 py-0.5">{n}</span>
                    )}
                    <Chevron abierto={abierto} />
                  </button>
                  {abierto && (
                    <ul id={`fam-${g.id}`} className="px-2 pb-2 space-y-1">
                      {g.items.map((s) => fila(s))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ---------- paso 2: ciudad ---------- */

function PasoCiudad({ ciudades, elegida, onElegir, tx, otraCiudad, error }: {
  ciudades: CiudadOpcion[]; elegida: string; onElegir: (id: string) => void; tx: SolicitarTextos; otraCiudad: string; error?: string;
}) {
  const [q, setQ] = useState('');
  const reales = ciudades.filter((c) => c.id !== 'otra');
  const provincias = useMemo(() => {
    const m = new Map<string, CiudadOpcion[]>();
    reales.forEach((c) => {
      const p = c.provincia || '—';
      m.set(p, [...(m.get(p) ?? []), c]);
    });
    return Array.from(m.entries())
      .map(([provincia, lista]) => ({ provincia, lista: lista.sort((a, b) => a.label.localeCompare(b.label, 'es')) }))
      .sort((a, b) => b.lista.length - a.lista.length || a.provincia.localeCompare(b.provincia, 'es'));
  }, [ciudades]);

  const [abierta, setAbierta] = useState<string | null>(
    () => reales.find((c) => c.id === elegida)?.provincia ?? null,
  );

  const nq = normalizar(q);
  const resultados = nq
    ? reales.filter((c) => normalizar(`${c.label} ${c.provincia ?? ''}`).includes(nq))
    : [];

  const boton = (c: CiudadOpcion, conProvincia: boolean) => {
    const activo = elegida === c.id;
    return (
      <li key={c.id}>
        <button
          type="button"
          aria-pressed={activo}
          onClick={() => onElegir(c.id)}
          className={`w-full min-h-[48px] flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left text-base transition-colors duration-200 ${
            activo ? 'bg-secondary text-white font-semibold' : 'text-[#1D1D1B] hover:bg-[#F0F2F9]'
          }`}
        >
          <span>{c.label}</span>
          {conProvincia && c.provincia && c.provincia !== c.label && (
            <span className={`text-sm ${activo ? 'text-white' : 'text-[#666666]'}`}>{c.provincia}</span>
          )}
        </button>
      </li>
    );
  };

  return (
    <div>
      <Titulo titulo={tx.step2Title} sub={tx.step2Sub} />
      <Buscador id="buscar-ciudad" value={q} onChange={setQ} placeholder={tx.buscarCiudad} label={tx.step2Title} limpiar={tx.limpiar} />
      {error && <p className="text-red-700 text-sm mt-2" role="alert">{error}</p>}

      <div className="mt-4">
        {nq ? (
          resultados.length ? (
            <ul className="space-y-1">{resultados.map((c) => boton(c, true))}</ul>
          ) : (
            <p className="text-sm text-[#666666] py-4">{tx.sinResultados}</p>
          )
        ) : (
          <ul className="divide-y divide-gray-200 border border-gray-200 rounded-xl bg-white">
            {provincias.map(({ provincia, lista }) => {
              const abierto = abierta === provincia;
              const tieneElegida = lista.some((c) => c.id === elegida);
              return (
                <li key={provincia}>
                  <button
                    type="button"
                    aria-expanded={abierto}
                    onClick={() => setAbierta(abierto ? null : provincia)}
                    className="w-full min-h-[52px] flex items-center gap-3 px-4 py-2 text-left"
                  >
                    <span className={`flex-1 text-base text-[#1D1D1B] ${tieneElegida ? 'font-bold' : 'font-semibold'}`}>{provincia}</span>
                    <span className="text-sm text-[#666666]">{tx.ciudadesN(lista.length)}</span>
                    <Chevron abierto={abierto} />
                  </button>
                  {abierto && <ul className="px-2 pb-2 space-y-1">{lista.map((c) => boton(c, false))}</ul>}
                </li>
              );
            })}
          </ul>
        )}
        <button
          type="button"
          aria-pressed={elegida === 'otra'}
          onClick={() => onElegir('otra')}
          className={`mt-3 w-full min-h-[48px] px-4 rounded-xl border text-base text-left transition-colors duration-200 ${
            elegida === 'otra' ? 'bg-secondary border-secondary text-white font-semibold' : 'border-dashed border-gray-300 text-[#1D1D1B] hover:bg-[#F0F2F9]'
          }`}
        >
          {otraCiudad}
        </button>
      </div>
    </div>
  );
}

/* ---------- paso 3: datos ---------- */

const inputCls = (err?: string) =>
  `w-full h-12 px-3 rounded-xl border bg-white text-base text-[#1D1D1B] placeholder:text-[#666666] focus:border-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary ${
    err ? 'border-red-700' : 'border-gray-300'
  }`;
const labelCls = 'block text-sm font-semibold text-[#1D1D1B] mb-1';

function PasoDatos({ f, set, errores, tx, t, locale, pideFecha }: {
  f: FormData; set: (k: keyof FormData, v: string) => void; errores: Errores; tx: SolicitarTextos;
  t: ReturnType<typeof getDictionary>['request']; locale: Locale; pideFecha: boolean;
}) {
  const [detalles, setDetalles] = useState(Boolean(f.mensaje || f.urgencia));
  const [prefijoElegido, setPrefijoElegido] = useState(false);
  const urgenciaIds = Object.keys(t.urgencias) as Array<keyof typeof t.urgencias>;

  const onPais = (pais: string) => {
    set('pais_origen', pais);
    // El país propone el prefijo; si la persona ya eligió uno o su número es español, no se toca.
    if (!prefijoElegido && !pareceTelefonoEspanol(f.telefono)) {
      set('codigo_pais', PAISES_CON_CODIGO.find((p) => p.pais === pais)?.codigo ?? '+34');
    }
  };

  const err = (k: keyof FormData) =>
    errores[k] ? <p id={`err-${k}`} className="text-red-700 text-sm mt-1" role="alert">{errores[k]}</p> : null;

  return (
    <div>
      <Titulo titulo={tx.step3Title} sub={tx.step3Sub} />
      <div className="space-y-4">
        <div>
          <label htmlFor="f-nombre" className={labelCls}>{tx.labelNombre}</label>
          <input id="f-nombre" type="text" autoComplete="name" value={f.nombre}
            onChange={(e) => set('nombre', e.target.value)} className={inputCls(errores.nombre)}
            aria-invalid={Boolean(errores.nombre)} aria-describedby={errores.nombre ? 'err-nombre' : undefined} />
          {err('nombre')}
        </div>
        <div>
          <label htmlFor="f-tel" className={labelCls}>{tx.labelTelefono}</label>
          <div className="flex gap-2">
            <label htmlFor="f-prefijo" className="sr-only">{tx.labelPrefijo}</label>
            <select id="f-prefijo" autoComplete="tel-country-code" value={f.codigo_pais}
              onChange={(e) => { setPrefijoElegido(true); set('codigo_pais', e.target.value); }} className={`${inputCls(errores.codigo_pais)} !w-[96px] shrink-0`}>
              {PREFIJOS.map(({ codigo }) => <option key={codigo} value={codigo}>{codigo}</option>)}
            </select>
            <input id="f-tel" type="tel" inputMode="tel" autoComplete="tel-national" value={f.telefono}
              onChange={(e) => set('telefono', e.target.value.replace(/[^\d ]/g, ''))}
              placeholder={t.placeholderTelefono} className={`${inputCls(errores.telefono)} min-w-0`}
              aria-invalid={Boolean(errores.telefono)} aria-describedby={errores.telefono ? 'err-telefono' : undefined} />
          </div>
          {err('telefono')}
        </div>
        <div>
          <label htmlFor="f-email" className={labelCls}>{tx.labelEmail}</label>
          <input id="f-email" type="email" inputMode="email" autoComplete="email" value={f.email}
            onChange={(e) => set('email', e.target.value.trim())} placeholder={t.placeholderEmail} className={inputCls(errores.email)}
            aria-invalid={Boolean(errores.email)} aria-describedby={errores.email ? 'err-email' : undefined} />
          {err('email')}
        </div>
        <div className={pideFecha ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : ''}>
          <div>
            <label htmlFor="f-pais" className={labelCls}>{tx.labelPais}</label>
            <select id="f-pais" autoComplete="country-name" value={f.pais_origen} onChange={(e) => onPais(e.target.value)} className={inputCls()}>
              <option value="">{t.placeholderPais}</option>
              {PAISES.map((p) => <option key={p} value={p}>{nombrePais(p, locale)}</option>)}
            </select>
          </div>
          {pideFecha && (
            <div>
              <label htmlFor="f-fecha" className={labelCls}>{tx.labelFecha}</label>
              <input id="f-fecha" type="date" autoComplete="bday" value={f.fecha_nacimiento}
                onChange={(e) => set('fecha_nacimiento', e.target.value)} className={inputCls()} />
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 pt-3">
          <button type="button" aria-expanded={detalles} onClick={() => setDetalles(!detalles)}
            className="w-full min-h-[44px] flex items-center justify-between text-base font-semibold text-secondary">
            {tx.masDetalles}
            <Chevron abierto={detalles} />
          </button>
          {detalles && (
            <div className="space-y-4 pt-2">
              <fieldset>
                <legend className={labelCls}>{tx.labelUrgencia}</legend>
                <div className="grid grid-cols-2 gap-2">
                  {urgenciaIds.map((id) => {
                    const activo = f.urgencia === id;
                    return (
                      <button key={id} type="button" aria-pressed={activo}
                        onClick={() => set('urgencia', activo ? '' : id)}
                        className={`min-h-[44px] px-3 rounded-xl border text-sm transition-colors duration-200 ${
                          activo ? 'bg-secondary border-secondary text-white font-semibold' : 'border-gray-300 text-[#1D1D1B] hover:bg-[#F0F2F9]'
                        }`}>
                        {t.urgencias[id]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <div>
                <label htmlFor="f-mensaje" className={labelCls}>{tx.labelMensaje}</label>
                <textarea id="f-mensaje" value={f.mensaje} onChange={(e) => set('mensaje', e.target.value)}
                  placeholder={t.placeholderMensaje}
                  className="w-full min-h-[96px] px-3 py-2 rounded-xl border border-gray-300 bg-white text-base text-[#1D1D1B] placeholder:text-[#666666] focus:border-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- formulario ---------- */

interface ContactFormClientProps {
  ciudades: CiudadOpcion[];
  servicios?: ServicioUI[];
  locale?: Locale;
}

const TOTAL = 3;

export default function ContactFormClient({ ciudades, servicios, locale = 'es' }: ContactFormClientProps) {
  const t = getDictionary(locale).request;
  const tx = SOLICITAR_I18N[locale];
  // La agencia de viajes se puede marcar en /servicios y tiene clave en el CRM, pero no fila en servicios_catalogo.
  const lista = useMemo(() => {
    const base = servicios && servicios.length > 0 ? servicios : SERVICIOS_FALLBACK;
    if (base.some((s) => s.slug === 'agencias_viaje')) return base;
    const nombre = (locale !== 'es' && KIT_I18N[locale].items.agencias_viaje?.label) || itemPorSlug('agencias_viaje')?.label;
    return nombre ? [...base, { slug: 'agencias_viaje', nombre }] : base;
  }, [servicios, locale]);
  const nombrePorSlug: Record<string, string> = Object.fromEntries(lista.map((s) => [s.slug, s.nombre]));
  const searchParams = useSearchParams();
  const topRef = useRef<HTMLDivElement>(null);

  const [paso, setPaso] = useState(0);
  const [ciudadPrecargada, setCiudadPrecargada] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState('');
  const [errores, setErrores] = useState<Errores>({});

  // Anti-bot sin fricción (campo trampa + tiempo mínimo), igual que antes.
  const [hp, setHp] = useState('');
  const [formOpenedAt] = useState(() => Date.now());

  const [f, setF] = useState<FormData>({
    servicios: [], ciudad_interes: '', nombre: '', email: '', codigo_pais: '+34', telefono: '',
    pais_origen: '', fecha_nacimiento: '', urgencia: '', mensaje: '',
    utm_source: '', utm_medium: '', utm_campaign: '', landing_page: '',
  });

  // Precarga desde la URL: servicio / categorias (CSV, del kit) / ciudad /
  // mensaje (de «mi caso es otro») y UTMs con respaldo en sessionStorage.
  useEffect(() => {
    let servicio = searchParams.get('servicio') || '';
    let ciudad = searchParams.get('ciudad') || '';
    const categorias = (searchParams.get('categorias') || '').split(',').map((s) => s.trim()).filter(Boolean);
    const mensaje = searchParams.get('mensaje') || '';
    const readUtm = (key: string) => {
      const fromUrl = searchParams.get(key);
      if (fromUrl) return fromUrl;
      try { return sessionStorage.getItem(`h4s_${key}`) || ''; } catch { return ''; }
    };
    // "abogados-elche" → servicio + ciudad
    if (servicio && servicio.includes('-') && !ciudad) {
      const parts = servicio.split('-');
      if ((SERVICIOS_ORDER_UI as readonly string[]).includes(parts[0])) {
        servicio = parts[0];
        ciudad = parts.slice(1).join('-');
      }
    }
    const servs = categorias.length ? categorias : servicio ? [servicio] : [];
    const ciudadValida = ciudad && ciudades.some((c) => c.id === ciudad) ? ciudad : '';
    setF((prev) => ({
      ...prev,
      servicios: servs.length ? servs : prev.servicios,
      ciudad_interes: ciudadValida || prev.ciudad_interes,
      mensaje: mensaje || prev.mensaje,
      utm_source: readUtm('utm_source'),
      utm_medium: readUtm('utm_medium'),
      utm_campaign: readUtm('utm_campaign'),
      landing_page: paginaConEntrada(),
    }));
    setCiudadPrecargada(Boolean(ciudadValida));
    setPaso(servs.length && ciudadValida ? 2 : servs.length ? 1 : 0);
  }, [searchParams, ciudades]);

  useEffect(() => {
    document.body.classList.add('form-active');
    return () => document.body.classList.remove('form-active');
  }, []);

  const set = (k: keyof FormData, v: string | string[]) => {
    setF((prev) => ({ ...prev, [k]: v }));
    if (errores[k]) setErrores((prev) => ({ ...prev, [k]: undefined }));
  };

  const irA = (n: number) => {
    setPaso(n);
    setErrorEnvio('');
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const validar = (n: number): boolean => {
    const e: Errores = {};
    if (n === 0 && !f.servicios.length) e.servicios = t.errorServicio;
    if (n === 1 && !f.ciudad_interes) e.ciudad_interes = t.errorCiudad;
    if (n === 2) {
      if (!f.nombre.trim()) e.nombre = t.errorNombre;
      if (!f.email.trim()) e.email = t.errorEmail;
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = t.errorEmailInvalido;
      if (f.telefono.replace(/\D/g, '').length < 6) e.telefono = t.errorTelefono;
      if (!f.codigo_pais) e.codigo_pais = t.errorCodigoPais;
    }
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const siguiente = () => {
    if (!validar(paso)) return;
    // Si la ciudad ya venía de la página de origen, no se vuelve a preguntar.
    if (paso === 0 && ciudadPrecargada && f.ciudad_interes) irA(2);
    else irA(Math.min(paso + 1, TOTAL - 1));
  };

  const elegirCiudad = (id: string) => {
    set('ciudad_interes', id);
    setTimeout(() => irA(2), 250);
  };

  const toggleServicio = (slug: string) => {
    set('servicios', f.servicios.includes(slug) ? f.servicios.filter((s) => s !== slug) : [...f.servicios, slug]);
  };

  const enviar = async () => {
    if (enviando || !validar(2)) return;
    setEnviando(true);
    setErrorEnvio('');
    try {
      let score = 50 + (URGENCIA_SCORES[f.urgencia] ?? 0);
      if (['seguros', 'abogados', 'inmobiliarias'].some((s) => f.servicios.includes(s))) score += 10;
      if (f.ciudad_interes && f.ciudad_interes !== 'otra') score += 5;
      if (f.mensaje.length > 50) score += 5;
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: f.nombre.trim(),
          email: f.email,
          codigo_pais: f.codigo_pais,
          telefono: f.telefono.replace(/\D/g, ''),
          pais_origen: f.pais_origen,
          fecha_nacimiento: f.fecha_nacimiento || undefined,
          servicios: f.servicios,
          servicio: f.servicios.join(','),
          ciudad: f.ciudad_interes,
          ciudad_servicio_espana_nombre: ciudades.find((c) => c.id === f.ciudad_interes)?.label ?? '',
          urgencia: f.urgencia,
          mensaje: f.mensaje,
          landing_page: f.landing_page,
          utm_source: f.utm_source,
          utm_medium: f.utm_medium,
          utm_campaign: f.utm_campaign,
          score: Math.min(100, score),
          idioma_preferido: locale,
          hp,
          ts: formOpenedAt,
        }),
      });
      if (res.ok) {
        trackMetaEvent('Lead');
        setExito(true);
        requestAnimationFrame(() => window.scrollTo({ top: 0 }));
      } else {
        const data = await res.json().catch(() => ({}));
        setErrorEnvio(data.error || t.errorEnvio);
      }
    } catch {
      setErrorEnvio(t.errorConexion);
    } finally {
      setEnviando(false);
    }
  };

  if (exito) {
    return (
      <div className="py-10 md:py-16">
        <div className="container-narrow text-center max-w-xl mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#F0F2F9] text-secondary mb-6">
            <svg className="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-secondary mb-4">{t.successTitle}</h1>
          <p className="text-lg text-[#666666] mb-8">{t.successMessage}</p>
          <Link href={`/${locale}`} className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-xl bg-secondary text-white font-semibold">
            {t.volverInicio}
          </Link>
        </div>
      </div>
    );
  }

  const ciudadLabel = ciudades.find((c) => c.id === f.ciudad_interes)?.label;

  return (
    <div className="py-4 md:py-10 scroll-mt-20" ref={topRef}>
      <div className="container-narrow max-w-2xl">
        {/* progreso */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-secondary" aria-live="polite">{tx.paso(paso + 1, TOTAL)}</span>
            {paso === 0 && f.servicios.length > 0 && (
              <span className="text-sm text-[#666666]">{tx.elegidos(f.servicios.length)}</span>
            )}
          </div>
          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-secondary rounded-full transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${(paso + 1) / TOTAL})` }} />
          </div>
        </div>

        {/* lo ya elegido, siempre editable */}
        {(f.servicios.length > 0 || f.ciudad_interes) && (
          <div className="mb-4 flex flex-wrap gap-2">
            {f.servicios.map((slug) => (
              <span key={slug} className="inline-flex items-center gap-1 min-h-[36px] pl-3 pr-1 rounded-full bg-[#F0F2F9] text-sm text-[#1D1D1B]">
                {nombrePorSlug[slug] ?? slug}
                <button type="button" onClick={() => toggleServicio(slug)} aria-label={`${tx.cambiar}: ${nombrePorSlug[slug] ?? slug}`}
                  className="w-9 h-9 flex items-center justify-center rounded-full text-[#666666] hover:text-[#1D1D1B]">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
              </span>
            ))}
            {paso !== 0 && (
              <button type="button" onClick={() => irA(0)} className="min-h-[36px] px-3 text-sm font-semibold text-secondary underline underline-offset-2">
                + {tx.cambiar}
              </button>
            )}
            {f.ciudad_interes && paso !== 1 && (
              <button type="button" onClick={() => irA(1)}
                className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full border border-gray-300 text-sm text-[#1D1D1B] hover:bg-[#F0F2F9]">
                <svg className="w-4 h-4 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657 13.414 20.9a2 2 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" /></svg>
                {ciudadLabel} · <span className="text-secondary font-semibold">{tx.cambiar}</span>
              </button>
            )}
          </div>
        )}

        <div className="bg-white">
          <input type="text" name="empresa" value={hp} onChange={(e) => setHp(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true"
            style={{ position: 'absolute', width: '1px', height: '1px', margin: '-1px', padding: 0, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: 0 }} />

          {paso === 0 && <PasoServicios servicios={lista} elegidos={f.servicios} onToggle={toggleServicio} tx={tx} error={errores.servicios} />}
          {paso === 1 && <PasoCiudad ciudades={ciudades} elegida={f.ciudad_interes} onElegir={elegirCiudad} tx={tx} otraCiudad={t.otherCity} error={errores.ciudad_interes} />}
          {paso === 2 && <PasoDatos f={f} set={set} errores={errores} tx={tx} t={t} locale={locale} pideFecha={f.servicios.includes('seguros')} />}

          {errorEnvio && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800" role="alert">
              {errorEnvio}{' '}
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{tx.errorWhatsapp}</a>
            </div>
          )}

          {/* acciones: fijas abajo en el móvil para no tener que buscar el botón */}
          <div className="sticky bottom-0 z-10 -mx-4 px-4 py-3 mt-6 bg-white/95 backdrop-blur border-t border-gray-200 md:static md:mx-0 md:px-0 md:bg-transparent md:backdrop-blur-0">
            <div className="flex items-center gap-3">
              {paso > 0 && (
                <button type="button" onClick={() => irA(paso - 1)}
                  className="min-h-[48px] px-4 rounded-xl text-base font-semibold text-[#1D1D1B] hover:bg-[#F0F2F9]">
                  {tx.atras}
                </button>
              )}
              {paso < TOTAL - 1 ? (
                paso === 1 ? null : (
                  <button type="button" onClick={siguiente}
                    className="flex-1 min-h-[48px] px-6 rounded-xl bg-secondary text-white text-base font-semibold disabled:opacity-60"
                    disabled={paso === 0 && f.servicios.length === 0}>
                    {tx.continuar}{paso === 0 && f.servicios.length > 0 ? ` (${f.servicios.length})` : ''}
                  </button>
                )
              ) : (
                <button type="button" onClick={enviar} disabled={enviando}
                  className="flex-1 min-h-[48px] px-6 rounded-xl bg-secondary text-white text-base font-semibold disabled:opacity-60">
                  {enviando ? t.enviando : t.enviarSolicitud}
                </button>
              )}
            </div>
            {paso === TOTAL - 1 && (
              <p className="mt-2 text-xs text-[#666666] text-center">
                {tx.privacidad[0]}
                <Link href={localePath(locale, 'privacy')} className="underline">{tx.privacidad[1]}</Link>.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

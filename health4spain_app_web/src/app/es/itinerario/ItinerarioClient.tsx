'use client';

import Script from 'next/script';
import { useEffect } from 'react';

// v1 del itinerario H4S: markup portado 1:1 desde la maqueta validada en artefacto
// (efb7a5e2-1e65-4783-9121-5f3c8f16d5d3), en español únicamente. Deferido a un parche
// posterior: selector de idioma (EN/DE/FR/PT) y el asistente MarIA de voz nativa del
// navegador — el chat real de la web (AIChatWidget) ya viene incluido por el layout de
// este locale y aparece solo en esta página, sin tocar nada aquí.
const BODY_HTML = `
  <header class="site-header">
    <div class="container">
      <a href="/es"><img src="/itinerario/h4s-logo.png" alt="Health4Spain" width="709" height="109" /></a>
      <nav id="navPrincipal">
        <a href="#zona" data-sec="zona"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg><span>tu zona</span></a>
        <a href="#itinerario" data-sec="itinerario"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15 9-2 6-6 2 2-6z"/></svg><span>tu ruta</span></a>
        <a href="#carpetaBox" data-sec="itinerario"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7z"/></svg><span>tu carpeta</span></a>
        <a href="#kit" data-sec="kit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg><span>una vez aquí</span></a>
        <a href="#carrera" data-sec="carrera"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 2 9l10 5 10-5-10-5z"/><path d="M6 11.5V17c0 1.5 2.5 3 6 3s6-1.5 6-3v-5.5"/></svg><span>tu carrera</span></a>
        <a href="#blog" data-sec="blog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 11h8M8 15h8M8 7h4"/></svg><span>blog</span></a>
      </nav>
    </div>
  </header>

  <section class="hero">
    <div class="container">
      <div class="hero-grid">
        <div class="hero-copy">
          <h1>de dónde llegas.<br>dónde te quedas.</h1>
          <p class="lead">residencia o estudios: en 2025 España concedió 108.253 autorizaciones de estancia por estudios (fuente: OPI). te enseñamos la ruta completa, papel a papel — y solo entramos donde de verdad resolvemos algo: tu seguro de salud.</p>
          <div class="hero-ctas">
            <a href="#itinerario" class="btn">ver mi ruta</a>
            <a href="#zona" class="btn-outline">¿a qué zona vengo?</a>
          </div>
          <div class="stat-strip">
            <div class="stat">
              <div class="num">108.253</div>
              <div class="lbl">autorizaciones de estancia por estudios en España en 2025</div>
              <div class="src">fuente: Observatorio Permanente de la Inmigración (OPI), 06/07/2026</div>
            </div>
            <div class="stat">
              <div class="num">94.465</div>
              <div class="lbl">personas con autorización de estudios en vigor a 30/06/2026</div>
              <div class="src">fuente: OPI</div>
            </div>
          </div>
          <div class="trust-strip">
            <span class="trust-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg><span>red de colaboradores verificada</span></span>
            <span class="trust-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg><span>respuesta en menos de 24h laborables</span></span>
            <span class="trust-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span>tus datos, protegidos (RGPD)</span></span>
          </div>
        </div>
        <div class="photo-collage">
          <div class="reel-embed featured">
            <video class="reel-video" autoplay muted loop playsinline aria-hidden="true">
              <source src="/itinerario/hero-reel-visado.mp4" type="video/mp4">
            </video>
            <div class="rl-copy">
              <span class="rl-eyebrow">visado para españa</span>
              <div class="rl-tt">hoy, miles de personas<br>preparan su <em>visado</em><br>para españa.</div>
              <span class="rl-link">dato: 108.253 autorizaciones de estancia por estudios en 2025, fuente OPI</span>
            </div>
          </div>
          <div class="ph-row">
            <a class="ph ph-b" href="#kit" aria-label="ver tu kit de supervivencia: NIE, piso, banco, empadronamiento">
              <div class="ph-copy">
                <div class="ph-tt">primer año en españa:<br>nie, piso, banco,<br>papeleo <em>infinito</em></div>
                <span class="ph-sub">→ tu kit al llegar: paso a paso de cada trámite</span>
              </div>
            </a>
            <a class="ph ph-c" href="#leadFlow" aria-label="hablar con tu asesor de seguro" data-open-lead="1">
              <div class="ph-copy">
                <div class="ph-tt">el seguro es lo único<br>de esa lista que se<br>resuelve en <em>24 horas</em></div>
                <span class="ph-sub">→ habla con tu asesor, sin coste</span>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section-alt" id="itinerario">
    <div class="container">
      <h2 style="margin-bottom:1.25rem;">tu plan, paso a paso</h2>
      <nav class="jump-nav" aria-label="ir directamente a">
        <a href="#zona" class="jump-card"><span class="jc-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg></span><span class="jc-tt">tu zona</span><span class="jc-ds">cuánto se busca tu ciudad y quién te espera allí</span></a>
        <a href="#detRuta" class="jump-card"><span class="jc-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15 9-2 6-6 2 2-6z"/></svg></span><span class="jc-tt">tu ruta</span><span class="jc-ds">parada a parada</span></a>
        <a href="#kit" class="jump-card"><span class="jc-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg></span><span class="jc-tt">tu kit</span><span class="jc-ds">una vez aquí</span></a>
        <a href="#carpetaBox" class="jump-card"><span class="jc-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7z"/></svg></span><span class="jc-tt">tu carpeta</span><span class="jc-ds">lo que vas marcando</span></a>
      </nav>

      <p class="perfil-label">¿a qué vienes?</p>
      <div class="toggle-group toggle-group-perfil" id="togglePerfil">
        <button data-v="estudiante" data-eje="estudios"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.5 2.5 3 6 3s6-1.5 6-3v-5"/></svg><span>a estudiar</span></button>
        <button data-v="trabajador" data-eje="residencia"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/></svg><span>a trabajar</span></button>
        <button data-v="jubilado" data-eje="residencia"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg><span>a jubilarme</span></button>
        <button data-v="empresario" data-eje="residencia"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21V9l9-5 9 5v12"/><path d="M9 21v-6h6v6"/><path d="M9 9h.01M15 9h.01"/></svg><span>a montar un negocio</span></button>
        <button data-v="otro" data-eje="residencia"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2 1.8-2 3.5"/><path d="M12 17h.01"/></svg><span>mi caso es otro</span></button>
      </div>

      <div class="caso-otro-box" id="casoOtroBox">
        <label for="casoOtroTexto">cuéntanoslo con tus palabras — dictado o escrito</label>
        <div class="caso-otro-fila">
          <textarea id="casoOtroTexto" rows="2" placeholder="ej. vengo con una beca Erasmus de 5 meses y no sé si necesito seguro..."></textarea>
          <button type="button" class="caso-otro-mic" id="casoOtroMic" aria-label="dictar">🎤</button>
        </div>
        <button type="button" class="btn" id="casoOtroEnviar" disabled>que me diga un agente qué necesito →</button>
      </div>

      <div class="paso-separador"></div>

      <div id="zona">
        <p class="perfil-label">¿a qué zona vienes, de dónde vienes y dónde te quedas?</p>
        <div class="zona-box">
          <div class="zona-map-wrap">
            <svg class="zona-map" viewBox="0 0 400 460" role="img" aria-label="mapa de España con las seis ciudades que más estudiantes y residentes extranjeros reciben, más Baleares y Canarias">
              <path d="M6 53 L28 22 L58 15 L100 12 L140 18 L171 24 L198 34 L231 34 L300 40 L345 55 L372 77 L365 100 L351 125 L321 139 L305 165 L285 192 L273 216 L270 274 L275 295 L258 307 L245 330 L222 350 L195 355 L153 350 L130 365 L117 384 L96 360 L63 326 L70 285 L75 245 L81 120 L55 105 L36 96 Z" />
              <g class="zona-pin" data-ciudad="Madrid" data-x="174" data-y="173" tabindex="0" role="button" aria-label="Madrid"><circle cx="174" cy="173" r="9"></circle><text x="174" y="158">Madrid</text></g>
              <g class="zona-pin" data-ciudad="Barcelona" data-x="351" data-y="125" tabindex="0" role="button" aria-label="Barcelona"><circle cx="351" cy="125" r="7"></circle><text x="351" y="110">Barcelona</text></g>
              <g class="zona-pin" data-ciudad="Valencia" data-x="273" data-y="216" tabindex="0" role="button" aria-label="Valencia"><circle cx="273" cy="216" r="7"></circle><text x="273" y="201">Valencia</text></g>
              <g class="zona-pin" data-ciudad="Alicante" data-x="270" data-y="274" tabindex="0" role="button" aria-label="Alicante"><circle cx="270" cy="274" r="6"></circle><text x="270" y="259">Alicante</text></g>
              <g class="zona-pin" data-ciudad="Murcia" data-x="251" data-y="289" tabindex="0" role="button" aria-label="Murcia"><circle cx="251" cy="289" r="6"></circle><text x="251" y="307">Murcia</text></g>
              <g class="zona-pin" data-ciudad="Málaga" data-x="153" data-y="350" tabindex="0" role="button" aria-label="Málaga"><circle cx="153" cy="350" r="6"></circle><text x="153" y="368">Málaga</text></g>
              <g class="zona-pin" data-ciudad="Palma de Mallorca" data-x="365" data-y="213" tabindex="0" role="button" aria-label="Palma de Mallorca"><circle cx="365" cy="213" r="5"></circle><text x="365" y="198">Palma</text></g>
              <g style="opacity:0.85"><rect x="10" y="398" width="175" height="55" rx="6" fill="none" stroke="#2C3F91" stroke-width="1" stroke-dasharray="3 3"></rect><text x="97" y="411" font-size="10" fill="#2C3F91" text-anchor="middle" font-weight="700">Canarias</text></g>
              <g class="zona-pin" data-ciudad="Las Palmas de Gran Canaria" data-x="60" data-y="430" tabindex="0" role="button" aria-label="Las Palmas de Gran Canaria"><circle cx="60" cy="430" r="5"></circle><text x="60" y="445">Las Palmas</text></g>
              <g class="zona-pin" data-ciudad="Santa Cruz de Tenerife" data-x="135" data-y="430" tabindex="0" role="button" aria-label="Santa Cruz de Tenerife"><circle cx="135" cy="430" r="5"></circle><text x="135" y="445">Sta. Cruz Tfe</text></g>
            </svg>
            <p class="zona-map-nota">mapa de España (esquemático, no a escala), con Baleares y Canarias. fuente: INE + El Debate, mayo 2026 — mismo orden que en el buscador de carrera.</p>
          </div>
          <div class="zona-panel" id="zonaPanel">
            <h3 style="font-size:var(--fs-md);">busca tu zona</h3>
            <div class="zona-foto" id="zonaFoto"><div class="zona-foto-img" id="zonaFotoImg"></div><div class="zona-foto-cont"><span class="zona-foto-nombre" id="zonaFotoNombre"></span></div></div>
            <p class="zona-panel-hint" id="zonaHint">pincha una ciudad del mapa, o elige tu capital de provincia.</p>
            <button type="button" class="btn-outline" id="btnNoSe" style="margin:0 0 0.9rem;font-size:var(--fs-xs);padding:0.6rem 1rem;">aún no sé dónde — ¿cuáles son las más demandadas?</button>
            <label for="zonaCapital" style="display:block;font-size:0.85rem;margin:0.6rem 0 0.2rem;">o elige tu capital de provincia</label>
            <select id="zonaCapital" class="zona-capital-select" style="width:100%;padding:0.6rem 0.7rem;border:1px solid #ccc;border-radius:8px;font-size:0.9rem;margin-bottom:0.8rem;min-height:44px;">
              <option value="">— selecciona —</option>
              <optgroup label="Más estudiantes y residentes extranjeros (INE + El Debate)">
                <option value="Madrid">Madrid</option><option value="Barcelona">Barcelona</option><option value="Valencia">Valencia</option><option value="Murcia">Murcia</option><option value="Alicante">Alicante</option><option value="Málaga">Málaga</option>
              </optgroup>
              <optgroup label="Resto de capitales de provincia">
                <option value="Álava/Vitoria-Gasteiz">Álava/Vitoria-Gasteiz</option><option value="Albacete">Albacete</option><option value="Almería">Almería</option><option value="Ávila">Ávila</option><option value="Badajoz">Badajoz</option><option value="Burgos">Burgos</option><option value="Cáceres">Cáceres</option><option value="Cádiz">Cádiz</option><option value="Castellón de la Plana">Castellón de la Plana</option><option value="Ciudad Real">Ciudad Real</option><option value="Córdoba">Córdoba</option><option value="A Coruña">A Coruña</option><option value="Cuenca">Cuenca</option><option value="Girona">Girona</option><option value="Granada">Granada</option><option value="Guadalajara">Guadalajara</option><option value="Gipuzkoa/San Sebastián">Gipuzkoa/San Sebastián</option><option value="Huelva">Huelva</option><option value="Huesca">Huesca</option><option value="Jaén">Jaén</option><option value="León">León</option><option value="Lleida">Lleida</option><option value="Lugo">Lugo</option><option value="Navarra/Pamplona">Navarra/Pamplona</option><option value="Ourense">Ourense</option><option value="Asturias/Oviedo">Asturias/Oviedo</option><option value="Palencia">Palencia</option><option value="Pontevedra">Pontevedra</option><option value="La Rioja/Logroño">La Rioja/Logroño</option><option value="Salamanca">Salamanca</option><option value="Cantabria/Santander">Cantabria/Santander</option><option value="Segovia">Segovia</option><option value="Sevilla">Sevilla</option><option value="Soria">Soria</option><option value="Tarragona">Tarragona</option><option value="Teruel">Teruel</option><option value="Toledo">Toledo</option><option value="Valladolid">Valladolid</option><option value="Bizkaia/Bilbao">Bizkaia/Bilbao</option><option value="Zamora">Zamora</option><option value="Zaragoza">Zaragoza</option>
              </optgroup>
              <optgroup label="Baleares"><option value="Palma de Mallorca">Palma de Mallorca</option></optgroup>
              <optgroup label="Canarias"><option value="Las Palmas de Gran Canaria">Las Palmas de Gran Canaria</option><option value="Santa Cruz de Tenerife">Santa Cruz de Tenerife</option></optgroup>
              <optgroup label="Ceuta y Melilla"><option value="Ceuta">Ceuta</option><option value="Melilla">Melilla</option></optgroup>
            </select>
            <form class="zona-form" action="https://miratuzona.com/buscar" method="get" target="_blank">
              <input type="text" name="q" id="zonaInput" placeholder="ej. Alicante, Murcia, Madrid…" />
              <button type="submit" class="btn">comparar en miratuzona.com</button>
            </form>
          </div>
          <p class="zona-note">herramienta externa (miratuzona.com) — comparador independiente de calidad de vida, se abre en pestaña nueva.</p>
        </div>

        <div class="toggle-row" style="margin-top:1.25rem;">
          <div class="toggle-group" id="toggleUbi">
            <button class="on" data-v="fuera">vienes desde fuera</button>
            <button data-v="dentro">ya estás en España</button>
          </div>
        </div>

        <div class="ruta-setup">
          <div class="ruta-setup-grid">
            <div>
              <label for="inOrigen">vienes de</label>
              <select id="inOrigen">
                <option value="">— selecciona —</option>
                <option value="Colombia">Colombia</option><option value="Perú">Perú</option><option value="Marruecos">Marruecos</option><option value="Estados Unidos">Estados Unidos</option><option value="China">China</option><option value="Argentina">Argentina</option><option value="México">México</option><option value="Venezuela">Venezuela</option><option value="Ecuador">Ecuador</option><option value="Reino Unido">Reino Unido</option><option value="Otro">otro país</option>
              </select>
            </div>
            <div>
              <label for="inDestino">quieres vivir en</label>
              <select id="inDestino">
                <option value="">— selecciona —</option>
                <optgroup label="Más estudiantes y residentes extranjeros (INE + El Debate)">
                  <option value="Madrid">Madrid</option><option value="Barcelona">Barcelona</option><option value="Valencia">Valencia</option><option value="Murcia">Murcia</option><option value="Alicante">Alicante</option><option value="Málaga">Málaga</option>
                </optgroup>
                <optgroup label="Resto de capitales de provincia">
                  <option value="Álava/Vitoria-Gasteiz">Álava/Vitoria-Gasteiz</option><option value="Albacete">Albacete</option><option value="Almería">Almería</option><option value="Ávila">Ávila</option><option value="Badajoz">Badajoz</option><option value="Burgos">Burgos</option><option value="Cáceres">Cáceres</option><option value="Cádiz">Cádiz</option><option value="Castellón de la Plana">Castellón de la Plana</option><option value="Ciudad Real">Ciudad Real</option><option value="Córdoba">Córdoba</option><option value="A Coruña">A Coruña</option><option value="Cuenca">Cuenca</option><option value="Girona">Girona</option><option value="Granada">Granada</option><option value="Guadalajara">Guadalajara</option><option value="Gipuzkoa/San Sebastián">Gipuzkoa/San Sebastián</option><option value="Huelva">Huelva</option><option value="Huesca">Huesca</option><option value="Jaén">Jaén</option><option value="León">León</option><option value="Lleida">Lleida</option><option value="Lugo">Lugo</option><option value="Navarra/Pamplona">Navarra/Pamplona</option><option value="Ourense">Ourense</option><option value="Asturias/Oviedo">Asturias/Oviedo</option><option value="Palencia">Palencia</option><option value="Pontevedra">Pontevedra</option><option value="La Rioja/Logroño">La Rioja/Logroño</option><option value="Salamanca">Salamanca</option><option value="Cantabria/Santander">Cantabria/Santander</option><option value="Segovia">Segovia</option><option value="Sevilla">Sevilla</option><option value="Soria">Soria</option><option value="Tarragona">Tarragona</option><option value="Teruel">Teruel</option><option value="Toledo">Toledo</option><option value="Valladolid">Valladolid</option><option value="Bizkaia/Bilbao">Bizkaia/Bilbao</option><option value="Zamora">Zamora</option><option value="Zaragoza">Zaragoza</option>
                </optgroup>
                <optgroup label="Baleares"><option value="Palma de Mallorca">Palma de Mallorca</option></optgroup>
                <optgroup label="Canarias"><option value="Las Palmas de Gran Canaria">Las Palmas de Gran Canaria</option><option value="Santa Cruz de Tenerife">Santa Cruz de Tenerife</option></optgroup>
                <optgroup label="Ceuta y Melilla"><option value="Ceuta">Ceuta</option><option value="Melilla">Melilla</option></optgroup>
              </select>
            </div>
            <button class="btn" id="btnMontarRuta">montar mi ruta</button>
          </div>
        </div>
      </div>

      <div class="paso-separador"></div>

      <p class="aviso-bloqueo" id="avisoBloqueo">elige arriba a qué vienes para desbloquear tu ruta, tu carpeta y tu kit de servicios.</p>

      <details class="acordeon bloqueado" id="detRuta">
        <summary>tu ruta, parada a parada</summary>
        <div class="acordeon-body">
          <div class="ruta-header">
            <div class="ruta-path" id="rutaPath">tu ruta: fuera de España → España</div>
            <div class="progress-track"><div class="progress-fill" id="progressFill"></div></div>
          </div>
          <div class="pasos-resumen" id="pasosResumen"></div>
          <div class="ruta" id="paradas"></div>
          <div class="ruta-nav">
            <button class="btn-outline" id="btnAnterior" disabled>← anterior</button>
            <button class="btn" id="btnSiguiente">marcado, siguiente parada →</button>
          </div>
        </div>
      </details>

      <details class="acordeon bloqueado" id="detCarpeta">
        <summary>tu carpeta</summary>
        <div class="acordeon-body">
          <div class="carpeta-box" id="carpetaBox">
            <div class="carpeta-head">
              <svg class="carpeta-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7z"></path></svg>
              <div style="flex:1;min-width:0;">
                <div class="carpeta-tt" id="carpetaTt">tu carpeta</div>
                <input type="text" id="carpetaNombre" class="carpeta-nombre-input" placeholder="ponle tu nombre (opcional) — solo para ti, no se envía a ningún sitio" maxlength="40">
                <div class="carpeta-sub">se guarda solo en este navegador — no la vemos ni la guardamos nosotros. no es una cuenta: en otro dispositivo verás una carpeta vacía</div>
              </div>
              <button class="carpeta-clear" id="btnVaciarCarpeta" type="button">vaciar</button>
            </div>
            <div class="carpeta-progress"><div class="carpeta-progress-fill" id="carpetaProgressFill"></div></div>
            <div class="carpeta-count" id="carpetaCount"></div>
            <div class="carpeta-list" id="carpetaList"></div>
            <div class="carpeta-kit">
              <div class="carpeta-kit-bloque"><div class="carpeta-kit-tt">tu seguro</div><div class="carpeta-kit-list" id="carpetaKitSeguroList"></div></div>
              <div class="carpeta-kit-bloque"><div class="carpeta-kit-tt">servicios sueltos del kit</div><div class="carpeta-kit-list" id="carpetaKitSueltosList"></div></div>
            </div>
            <div class="carpeta-citas">
              <div class="carpeta-citas-tt">mis citas</div>
              <div class="carpeta-citas-list" id="carpetaCitasList"></div>
              <div class="carpeta-citas-add">
                <input type="date" id="citaFecha">
                <input type="text" id="citaTexto" placeholder="ej. cita de extranjería en Murcia" maxlength="60">
                <button type="button" id="btnAnadirCita">añadir</button>
              </div>
            </div>
          </div>
        </div>
      </details>

      <details class="acordeon bloqueado" id="kit">
        <summary>una vez aquí: tu kit de supervivencia — según tu perfil</summary>
        <div class="acordeon-body">
          <p class="lead" style="margin-bottom:1.25rem;">organizado por familias — abre la que te interese y elige el servicio. cada uno abre un par de preguntas rápidas (zona, idioma y lo propio de ese servicio) y te ponemos en contacto con quien lo lleva en tu zona. orientativo — no se tramita en esta página; es la misma red de colaboradores de Health4Spain de siempre.</p>
          <p class="aviso-seguro-kit oculto" id="avisoSeguroEstudiante"><strong>antes de lo demás:</strong> si vienes a estudiar, el seguro de salud no es un servicio más de esta lista — es un requisito legal de tu visado de estudios, lo pide el consulado junto con tu matrícula. revísalo en «tu seguro», arriba, antes de mirar el resto del kit.</p>
          <div class="fam-grid" id="famGrid"></div>
        </div>
      </details>
    </div>
  </section>

  <div class="item-modal hidden" id="itemModal" role="dialog" aria-modal="true" aria-labelledby="itemModalTt">
    <div class="item-modal-card">
      <button type="button" class="item-modal-close" id="itemModalClose" aria-label="cerrar">✕</button>
      <div class="item-modal-head">
        <div class="item-modal-ico" id="itemModalIco"></div>
        <div><div class="item-modal-fam" id="itemModalFam"></div><div class="item-modal-tt" id="itemModalTt"></div></div>
      </div>
      <div class="item-modal-cruce hidden" id="itemModalCruce">
        <p class="item-modal-cruce-p" id="itemModalCrucePregunta"></p>
        <div class="item-modal-cruce-btns">
          <button type="button" class="btn" id="itemModalCruceSi">sí</button>
          <button type="button" class="btn-outline" id="itemModalCruceNo">no</button>
        </div>
      </div>
      <form id="itemModalForm">
        <div class="item-modal-row"><label for="itemZona">tu zona</label><input type="text" id="itemZona" placeholder="ej. Murcia, Alicante…"></div>
        <div class="item-modal-row">
          <label for="itemIdioma">idioma en el que te atienden</label>
          <select id="itemIdioma"><option value="español">español</option><option value="inglés">inglés</option><option value="alemán">alemán</option><option value="francés">francés</option><option value="portugués">portugués</option></select>
        </div>
        <div class="item-modal-extra" id="itemModalExtra"></div>
        <button type="submit" class="btn" id="itemModalSubmit">enviar esta necesidad →</button>
      </form>
      <div class="item-modal-ok hidden" id="itemModalOk">anotado — te ponemos en contacto con quien lo lleva en tu zona.</div>
    </div>
  </div>

  <section class="section" id="carrera">
    <div class="container">
      <span class="eyebrow">si vienes a estudiar</span>
      <h2 style="margin-bottom:0.5rem;">buscador de tu carrera en españa</h2>
      <p class="lead" style="margin-bottom:1.5rem;max-width:40rem;">elige tu rama de estudios y te llevamos al catálogo oficial de másters, a las becas reales y a los pasos exactos para homologar tu título.</p>
      <div class="carrera-box">
        <div class="carrera-step" id="carreraStep1">
          <div class="carrera-label">¿qué carrera estudiaste o quieres seguir estudiando?</div>
          <div class="carrera-chips" id="carreraChips">
            <button class="chip" data-rama="medicina">medicina</button>
            <button class="chip" data-rama="enfermeria">enfermería</button>
            <button class="chip" data-rama="odontologia">odontología</button>
            <button class="chip" data-rama="psicologia">psicología</button>
            <button class="chip" data-rama="derecho">derecho</button>
            <button class="chip" data-rama="administracion">administración de empresas</button>
            <button class="chip" data-rama="ingenieria">ingeniería</button>
            <button class="chip" data-rama="arquitectura">arquitectura</button>
            <button class="chip" data-rama="educacion">educación y pedagogía</button>
            <button class="chip" data-rama="otra">otra / no la veo aquí</button>
          </div>
        </div>
        <div class="carrera-result" id="carreraResult" style="display:none;"></div>
      </div>
      <div class="carrera-homolog">
        <h3 style="margin-bottom:0.6rem;">cómo se homologa un título extranjero en españa</h3>
        <ol class="carrera-steps">
          <li><strong>legaliza o apostilla</strong> tu título en tu país de origen (Convenio de La Haya si tu país lo firmó).</li>
          <li><strong>traducción jurada</strong> al español por traductor/a jurado reconocido por el Ministerio de Asuntos Exteriores.</li>
          <li><strong>solicitud y tasa 790</strong> en la sede electrónica del Ministerio de Educación, Formación Profesional y Deportes.</li>
          <li><strong>certificado de plan de estudios</strong> sellado por tu universidad de origen, con horas y contenidos por asignatura.</li>
          <li><strong>resolución</strong>: homologación directa, equivalencia a nivel académico, o pruebas de aptitud, según el título y la rama.</li>
        </ol>
        <p class="carrera-nota">si tu título es de medicina y quieres ejercer en España, la vía es homologación + examen MIR, no la homologación general.</p>
        <p style="margin-top:1rem;"><a href="https://universidades.sede.gob.es/procedimientos/index/categoria/1355" target="_blank" class="btn-outline">ir a la sede electrónica del ministerio</a></p>
      </div>
    </div>
  </section>

  <section class="section-alt" id="blog">
    <div class="container">
      <span class="eyebrow">para leer antes de venir</span>
      <h2 style="margin-bottom:0.6rem;">desde el blog</h2>
      <p class="lead" style="margin-bottom:1.25rem;">guías reales y actualizadas. busca tu trámite o tu ciudad.</p>
      <div class="blog-search-box">
        <svg class="bs-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input type="text" id="blogSearch" placeholder="buscar: ej. NIE en Murcia, visa no lucrativa, seguro estudiante…" aria-label="buscar en el blog" />
      </div>
      <div class="blog-grid" id="blogGrid"></div>
      <p style="margin-top:1.25rem;"><a href="https://www.health4spain.com/es/blog" target="_blank" class="btn-outline">ver todo el blog</a></p>
    </div>
  </section>

  <section class="section-blue text-center" id="cierre">
    <div class="container" style="max-width:34rem;">
      <img src="/itinerario/h4s-logo.png" alt="Health4Spain" width="709" height="109" class="brand-logo" style="filter:brightness(0) invert(1);" />
      <h2 style="margin-bottom:1rem;">aquí te ayudamos con todo. el seguro te lo resuelve un agente.</h2>
      <p class="lead" style="color:rgba(255,255,255,0.8);margin:0 auto 1.5rem;">la carpeta, la zona, el kit, tu carrera — te conectamos con quien lo resuelve. para el seguro de salud te pasamos con un agente, sin coste por el contacto. respuesta en 24 horas.</p>
      <div class="confianza-row">
        <div class="confianza-item"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9.5 12l1.8 1.8L15 10"/></svg></span><p>a quien te atiende lo verificamos nosotros antes: profesional registrado, nunca un desconocido</p></div>
        <div class="confianza-item"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12l2.5 2.5 5-5"/></svg></span><p>todo en el mismo sitio: carpeta, trámites, kit, seguro — sin ir de un lado a otro</p></div>
        <div class="confianza-item"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7l8-4 8 4v5c0 5-3.5 8.5-8 9-4.5-0.5-8-4-8-9z"/></svg></span><p>sin coste por el contacto, y sin que tengas que saber a quién llamar</p></div>
      </div>
      <button type="button" class="btn-outline-white" id="btnAbrirLead" aria-expanded="false" aria-controls="leadFlow">hablar con un asesor</button>

      <form class="lead-flow" id="leadFlow" novalidate>
        <div class="lead-progress"><i id="leadProgressBar" style="width:20%;"></i></div>
        <div class="lead-step on" data-step="0">
          <h3>¿ya estás en España o todavía en tu país de origen?</h3>
          <p class="sub">así sabemos si te ponemos en contacto con alguien aquí o antes de que viajes</p>
          <div class="lead-chips" data-field="contact.h4s_situacion" data-group="situacion">
            <button type="button" class="lead-chip" data-v="fuera">vienes desde fuera</button>
            <button type="button" class="lead-chip" data-v="dentro">ya estás en España</button>
          </div>
        </div>
        <div class="lead-step" data-step="1">
          <div class="lead-substep" data-situ="dentro">
            <h3>¿en qué ciudad o zona estás?</h3>
            <p class="sub">para ponerte en contacto con alguien de tu zona</p>
            <div class="lead-chips" data-field="contact.donde" data-group="ciudad">
              <button type="button" class="lead-chip">Madrid</button><button type="button" class="lead-chip">Barcelona</button><button type="button" class="lead-chip">Valencia</button><button type="button" class="lead-chip">Murcia</button><button type="button" class="lead-chip">Alicante</button><button type="button" class="lead-chip">Málaga</button><button type="button" class="lead-chip">Otra ciudad</button>
            </div>
          </div>
          <div class="lead-substep" data-situ="fuera" style="display:none">
            <h3>¿cuál es tu país de origen?</h3>
            <p class="sub">así preparamos lo que necesitas antes de que viajes</p>
            <select class="lead-select" data-field="contact.h4s_pais_origen" id="leadPaisOrigen">
              <option value="">elige tu país</option><option value="Colombia">Colombia</option><option value="Perú">Perú</option><option value="Marruecos">Marruecos</option><option value="Estados Unidos">Estados Unidos</option><option value="China">China</option><option value="Argentina">Argentina</option><option value="México">México</option><option value="Venezuela">Venezuela</option><option value="Ecuador">Ecuador</option><option value="Reino Unido">Reino Unido</option><option value="Otro">otro país</option>
            </select>
          </div>
        </div>
        <div class="lead-step" data-step="2">
          <h3>¿cuál es tu situación?</h3>
          <p class="sub">para enviarte al agente que mejor conoce tu caso</p>
          <div class="lead-chips" data-field="contact.h4s_perfil_cliente" data-group="perfil">
            <button type="button" class="lead-chip">Estudiante</button><button type="button" class="lead-chip">Trabajador</button><button type="button" class="lead-chip">Jubilado</button><button type="button" class="lead-chip">Empresario</button>
          </div>
        </div>
        <div class="lead-step" data-step="3">
          <h3>¿cómo te contactamos?</h3>
          <p class="sub">solo esto — el agente ya sabrá tu zona y tu caso</p>
          <div class="lead-field-group">
            <div><label for="leadNombre">nombre</label><input type="text" id="leadNombre" data-field="contact.firstName" autocomplete="given-name" required></div>
            <div><label for="leadTelefono">teléfono o WhatsApp</label><input type="tel" id="leadTelefono" data-field="contact.phone" autocomplete="tel" placeholder="ej. +34 600 00 00 00" required></div>
            <div><label for="leadEmail">email</label><input type="email" id="leadEmail" data-field="contact.email" autocomplete="email" required></div>
          </div>
          <label class="lead-consent"><input type="checkbox" id="leadConsiente" data-field="contact.consentimiento_poltica_de_privacidad" required><span>acepto la <a href="https://coasemed.com" target="_blank" rel="noopener" style="color:var(--color-blue);">política de privacidad</a> para que podamos ponerte en contacto con el agente</span></label>
        </div>
        <div class="lead-step" data-step="ok">
          <div class="lead-ok"><svg class="ic-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="M8.5 12l2.5 2.5 5-5"/></svg><h3>hecho</h3><p class="sub">en menos de 24 horas te escribe el agente de tu zona. gracias.</p></div>
        </div>
        <div class="lead-nav" id="leadNav">
          <button type="button" class="ant" id="leadAnterior" style="visibility:hidden;">← atrás</button>
          <button type="button" class="sig" id="leadSiguiente" disabled>siguiente →</button>
        </div>
      </form>
    </div>
  </section>

  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <span class="footer-wordmark"><img src="/itinerario/h4s-logo.png" alt="Health4Spain" width="709" height="109" /></span>
        <p class="footer-tagline">Tu puente hacia los servicios esenciales para tu vida en España. Conectamos personas con profesionales verificados — rápido, transparente y sin coste por el contacto.</p>
        <ul class="footer-contact">
          <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg><a href="mailto:info@health4spain.com">info@health4spain.com</a></li>
          <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 14c-.3-.15-1.75-.86-2-.96-.27-.1-.47-.15-.66.15-.2.3-.76.95-.93 1.15-.17.2-.34.22-.63.07-.3-.15-1.24-.46-2.37-1.47-.87-.78-1.47-1.74-1.64-2.03-.17-.3-.02-.46.13-.6.13-.14.3-.34.44-.5.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.66-1.6-.9-2.18-.24-.58-.48-.5-.66-.5-.17 0-.37 0-.56 0-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.87 1.22 3.07c.15.2 2.1 3.2 5.08 4.5.71.3 1.26.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.75-.72 2-1.4.24-.7.24-1.3.17-1.42-.07-.13-.27-.2-.57-.35z"/><path d="M20.5 3.5A10 10 0 0 0 4.7 16.3L3 21l4.8-1.7A10 10 0 1 0 20.5 3.5z"/></svg><a href="https://wa.me/34614404562" target="_blank" rel="noopener">WhatsApp</a></li>
          <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>lun–jue 9:00–20:00 · vie 9:00–15:00 (hora de Madrid)</span></li>
        </ul>
        <p class="footer-social-label">síguenos</p>
        <div class="footer-social">
          <a href="https://linkedin.com/company/health4spain" target="_blank" rel="noopener" aria-label="LinkedIn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 10v7M7 7v.01M11 17v-4.5a2 2 0 0 1 4 0V17M11 11v1"/></svg></a>
          <a href="https://www.facebook.com/profile.php?id=61570810870426" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9h3V5h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4v-2a1 1 0 0 1 1-1z"/></svg></a>
          <a href="https://instagram.com/health4spain" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg></a>
        </div>
      </div>
      <div class="footer-col">
        <h4>servicios</h4>
        <ul><li><a href="#cierre">seguro de salud</a></li><li><a href="#kit">kit de supervivencia</a></li><li><a href="#carrera">homologar tu carrera</a></li><li><a href="https://coasemed.com/colaboradores.html" target="_blank" rel="noopener">red de colaboradores</a></li></ul>
      </div>
      <div class="footer-col">
        <h4>destinos principales</h4>
        <ul><li><a href="?ciudad=Madrid#zona">Madrid</a></li><li><a href="?ciudad=Barcelona#zona">Barcelona</a></li><li><a href="?ciudad=Valencia#zona">Valencia</a></li><li><a href="?ciudad=Alicante#zona">Alicante</a></li><li><a href="?ciudad=Málaga#zona">Málaga</a></li><li><a href="?ciudad=Murcia#zona">Murcia</a></li></ul>
      </div>
      <div class="footer-col">
        <h4>empresa</h4>
        <ul><li><a href="#blog">blog</a></li><li><a href="https://coasemed.com/colaboradores.html" target="_blank" rel="noopener">hazte colaborador</a></li><li><a href="mailto:info@health4spain.com">contacto</a></li></ul>
      </div>
      <div class="footer-legal-note">
        <p>COASEMED, S.L. es una empresa de tecnología y marketing digital. No es aseguradora ni mediadora de seguros, no presta asesoramiento jurídico, inmobiliario ni administrativo y no es un organismo oficial. Cada profesional presta sus servicios en su propio nombre y bajo su responsabilidad.</p>
        <p class="footer-fineprint">COASEMED, S.L. · CIF B-26891572 · Calle Emilio Castelar, 45 — 30740 San Pedro del Pinatar (Murcia) · Registro Mercantil de Murcia, Hoja MU-119811</p>
      </div>
    </div>
    <div class="container footer-bottom">
      <span>© 2026 Health4Spain — por COASEMED S.L.</span>
      <nav class="footer-links">
        <a href="https://coasemed.com" target="_blank" rel="noopener">Aviso legal</a>
        <a href="https://coasemed.com" target="_blank" rel="noopener">Privacidad</a>
        <a href="https://coasemed.com" target="_blank" rel="noopener">Términos</a>
        <a href="https://coasemed.com" target="_blank" rel="noopener">Cookies</a>
      </nav>
      <span>Hecho con ❤️ en España</span>
    </div>
  </footer>
`;

export default function ItinerarioClient() {
  useEffect(() => {
    // nada que montar aquí: toda la lógica vive en /itinerario/app.js,
    // cargado abajo con next/script después de que este HTML esté en el DOM.
  }, []);

  return (
    <>
      <link rel="stylesheet" href="/itinerario/styles.css" />
      <div id="itin-root" dangerouslySetInnerHTML={{ __html: BODY_HTML }} />
      <Script src="/itinerario/app.js" strategy="afterInteractive" />
    </>
  );
}

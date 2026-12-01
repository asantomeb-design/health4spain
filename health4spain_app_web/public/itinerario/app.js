/* H4S · itinerario v1 — lógica portada de la maqueta validada (artefacto efb7a5e2-1e65-4783-9121-5f3c8f16d5d3).
   Español únicamente en este parche. Deferido: selector de idioma (EN/DE/FR/PT) y el asistente
   MarIA en chip/voz de la maqueta — el chat real de la web (AIChatWidget) ya viene en el layout
   de este locale y aparece solo en esta página, así que aquí no se monta ningún widget de chat. */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function qsa(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }

  var BURL = 'https://www.health4spain.com/es/blog/';

  var BLOG_POSTS = [
    { t: 'Vivir en Lorca 2026: barrios, transporte y trabajo', tag: 'vida en España', u: BURL + 'vivir-en-lorca-2026-barrios-transporte-trabajo' },
    { t: 'Vivir en Cartagena 2026: barrios, transporte y trabajo', tag: 'vida en España', u: BURL + 'vivir-en-cartagena-2026-barrios-transporte-trabajo' },
    { t: 'Vivir en Elche 2026: barrios recomendados para expats y familias', tag: 'vida en España', u: BURL + 'vivir-en-elche-2026-barrios-recomendados-expats-familias' },
    { t: 'Vivir en Alicante 2026: barrios, alquiler y transporte', tag: 'vida en España', u: BURL + 'vivir-en-alicante-2026-barrios-alquiler-transporte' },
    { t: 'Vivir en Murcia 2026: barrios, alquiler y transporte', tag: 'vida en España', u: BURL + 'vivir-en-murcia-2026-barrios-alquiler-transporte' },
    { t: 'Seguro privado en España 2026 si tienes enfermedad crónica', tag: 'seguro', u: BURL + 'seguro-privado-espana-2026-enfermedad-cronica' },
    { t: 'Seguro médico privado para británicos en España 2026', tag: 'seguro', u: BURL + 'seguro-medico-privado-britanicos-espana-2026-segundas-residencias' },
    { t: 'Extranjeros en España 2026: quién llega y a qué ciudades', tag: 'vida en España', u: BURL + 'extranjeros-espana-2026-ciudades-mapa-semi-residentes' },
    { t: 'Los mejores posgrados en España por ciudad 2026: másters con empleo', tag: 'estudios', u: BURL + 'mejores-posgrados-espana-ciudad-2026-masteres-empleo' },
    { t: 'Cómo elegir ciudad universitaria en España 2026: 7 pasos', tag: 'estudios', u: BURL + 'como-elegir-ciudad-universitaria-espana-2026' },
    { t: 'Nómadas digitales: cuándo tributar en España en 2026', tag: 'residencia', u: BURL + 'nomadas-digitales-cuando-tributar-espana-2026' },
    { t: 'Seguro médico nómadas 2026: visado España sin sustos', tag: 'seguro', u: BURL + 'seguro-medico-nomadas-2026-visado-espana' },
    { t: 'Subsanación Regularización 2026: documentos y calendario', tag: 'residencia', u: BURL + 'subsanacion-regularizacion-2026-documentos-calendario' },
    { t: 'Salud estudiantes España 2026: qué hacer si enfermas', tag: 'estudios', u: BURL + 'salud-estudiantes-espana-2026-enfermas-primera-semana' },
    { t: 'Seguro médico para el visado de estudiante en España: el certificado en 24-48 h', tag: 'estudios', u: BURL + 'seguro-medico-visado-estudiante-espana-2026' },
    { t: 'Empadronamiento y tarjeta sanitaria 2026: guía por comunidad', tag: 'vida en España', u: BURL + 'empadronamiento-tarjeta-sanitaria-2026-pedir-medico' },
    { t: 'Guía del NIE en Alicante y Murcia 2026: cita, oficinas y trámites', tag: 'vida en España', u: BURL + 'guia-nie-alicante-murcia' },
    { t: 'NIE en Elche 2026: cita previa, tasa y dónde está la Comisaría', tag: 'vida en España', u: BURL + 'nie-en-elche' },
    { t: 'NIE en Murcia Centro 2026: Comisaría de Isaac Albéniz paso a paso', tag: 'vida en España', u: BURL + 'nie-en-murcia-centro' },
    { t: 'NIE en Molina de Segura 2026: cita previa, tasa y comisaría', tag: 'vida en España', u: BURL + 'nie-en-molina-de-segura' },
    { t: 'NIE en Lorca 2026: cita previa, tasa y dónde está la Comisaría', tag: 'vida en España', u: BURL + 'nie-en-lorca' },
    { t: 'NIE en Cartagena 2026: cita previa, tasa y cómo llegar a la Comisaría', tag: 'vida en España', u: BURL + 'nie-en-cartagena' },
    { t: 'NIE en Murcia 2026: cita previa, tasa 790-012 y dónde está la oficina', tag: 'vida en España', u: BURL + 'nie-en-murcia' },
    { t: 'Autónomo en España 2026: alta, cuota y ayudas', tag: 'residencia', u: BURL + 'autonomo-en-espana-2026-alta-cuota-y-ayudas' },
    { t: 'Regularización extraordinaria 2026: guía completa para extranjeros en España', tag: 'residencia', u: BURL + 'regularizacion-extraordinaria-2026-guia-completa-para-extranjeros-en-espana' },
    { t: 'Regularización masiva en España: ¿puedes cancelar ya tu seguro de salud privado?', tag: 'residencia', u: BURL + 'regularizacion-masiva-en-espana-puedes-cancelar-ya-tu-seguro-de-salud-privado' },
    { t: 'Impuestos para Residentes Extranjeros en España', tag: 'residencia', u: BURL + 'impuestos-para-residentes-extranjeros-en-espana' },
    { t: 'Valencia para Expatriados: Todo lo que Necesitas Saber', tag: 'vida en España', u: BURL + 'valencia-para-expatriados-todo-lo-que-necesitas-saber' },
    { t: 'Costo de Vida: Alicante vs Murcia - Comparativa 2026', tag: 'vida en España', u: BURL + 'costo-de-vida-alicante-vs-murcia-comparativa-2026' },
    { t: 'Seguro Público vs Privado en España: ¿Cuál Elegir?', tag: 'seguro', u: BURL + 'seguro-publico-vs-privado-en-espana-cual-elegir' },
    { t: 'Reagrupación Familiar: Cómo Traer a tu Familia a España', tag: 'residencia', u: BURL + 'reagrupacion-familiar-como-traer-a-tu-familia-a-espana' },
    { t: 'Málaga vs Alicante: ¿Dónde Establecerte en 2026?', tag: 'vida en España', u: BURL + 'malaga-vs-alicante-donde-establecerte-en-2026' },
    { t: 'Visas para Nómadas Digitales en España 2026', tag: 'residencia', u: BURL + 'visas-para-nomadas-digitales-en-espana-2026' },
    { t: 'Presupuesto Mensual Realista para Vivir en España', tag: 'vida en España', u: BURL + 'presupuesto-mensual-realista-para-vivir-en-espana' },
    { t: 'Golden Visa España: ¿Vale la Pena en 2026?', tag: 'residencia', u: BURL + 'golden-visa-espana-vale-la-pena-en-2026' },
    { t: 'Las Mejores Ciudades Pequeñas de la Costa Blanca', tag: 'vida en España', u: BURL + 'las-mejores-ciudades-pequenas-de-la-costa-blanca' },
    { t: 'Hacer Amigos en España siendo Extranjero: Consejos Prácticos', tag: 'vida en España', u: BURL + 'hacer-amigos-en-espana-siendo-extranjero-consejos-practicos' },
    { t: 'Seguro de Salud para Visa No Lucrativa: Requisitos 2026', tag: 'residencia', u: BURL + 'seguro-de-salud-para-visa-no-lucrativa-requisitos-2026' },
    { t: 'Cómo Obtener el NIE: Guía Práctica y Documentación', tag: 'vida en España', u: BURL + 'como-obtener-el-nie-guia-practica-y-documentacion' },
    { t: 'Abrir una Cuenta Bancaria en España siendo Extranjero', tag: 'vida en España', u: BURL + 'abrir-una-cuenta-bancaria-en-espana-siendo-extranjero' },
    { t: 'Primeros 30 Días en España: Checklist Completo', tag: 'vida en España', u: BURL + 'primeros-30-dias-en-espana-checklist-completo' },
    { t: 'Sistema de Salud Español: Guía para Extranjeros', tag: 'seguro', u: BURL + 'sistema-de-salud-espanol-guia-para-extranjeros' },
    { t: 'Cobertura Dental en España: Opciones y Recomendaciones', tag: 'seguro', u: BURL + 'cobertura-dental-en-espana-opciones-y-recomendaciones' },
    { t: 'Arraigo Social en España: Requisitos y Proceso Completo', tag: 'residencia', u: BURL + 'arraigo-social-en-espana-requisitos-y-proceso-completo' },
    { t: 'Vivir en Torrevieja: Guía Completa 2026', tag: 'vida en España', u: BURL + 'vivir-en-torrevieja-guia-completa-2026' },
    { t: 'Visa No Lucrativa 2026: Guía Paso a Paso Actualizada', tag: 'residencia', u: BURL + 'visa-no-lucrativa-2026-guia-paso-a-paso-actualizada' },
    { t: 'Transporte en España: Coche vs Transporte Público', tag: 'vida en España', u: BURL + 'transporte-en-espana-coche-vs-transporte-publico' },
    { t: 'Madrid para Extranjeros: Costos, Barrios y Consejos', tag: 'vida en España', u: BURL + 'madrid-para-extranjeros-costos-barrios-y-consejos' },
    { t: 'Seguro de salud para expatriados en España: cómo elegir bien (2026)', tag: 'seguro', u: BURL + 'mejores-seguros-de-salud-para-expatriados-en-espana' },
    { t: 'Alquilar vs Comprar en España: ¿Qué Conviene en 2026?', tag: 'vida en España', u: BURL + 'alquilar-vs-comprar-en-espana-que-conviene-en-2026' },
    { t: 'Aprender Español en España: Mejores Métodos y Escuelas', tag: 'vida en España', u: BURL + 'aprender-espanol-en-espana-mejores-metodos-y-escuelas' },
    { t: 'Empadronamiento en España: Todo lo que Debes Saber', tag: 'vida en España', u: BURL + 'empadronamiento-en-espana-todo-lo-que-debes-saber' },
    { t: 'Renovación de Visa No Lucrativa: Errores Comunes a Evitar', tag: 'residencia', u: BURL + 'renovacion-de-visa-no-lucrativa-errores-comunes-a-evitar' },
    { t: 'Comer Fuera vs Cocinar: Costos Reales en España 2026', tag: 'vida en España', u: BURL + 'comer-fuera-vs-cocinar-costos-reales-en-espana-2026' },
    { t: 'Barcelona: Pros y Contras de Vivir en la Ciudad Condal', tag: 'vida en España', u: BURL + 'barcelona-pros-y-contras-de-vivir-en-la-ciudad-condal' },
    { t: 'El Clima de España: Qué Esperar en Cada Región', tag: 'vida en España', u: BURL + 'el-clima-de-espana-que-esperar-en-cada-region' }
  ];
  var BLOG_DEFAULT = ['visa-no-lucrativa-2026-guia-paso-a-paso-actualizada', 'seguro-medico-visado-estudiante-espana-2026', 'empadronamiento-tarjeta-sanitaria-2026-pedir-medico']
    .map(function (slug) { return BLOG_POSTS.find(function (p) { return p.u.indexOf(slug) !== -1; }); })
    .filter(Boolean);

  function normaliza(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  function pintaBlogCards(lista) {
    var grid = $('blogGrid');
    if (!grid) return;
    if (!lista.length) {
      grid.innerHTML = '<div class="blog-empty">sin resultados para esa búsqueda. prueba con «NIE», «visa», «seguro» o una ciudad.</div>';
      return;
    }
    grid.innerHTML = lista.slice(0, 6).map(function (p) {
      return '<a class="blog-card" href="' + p.u + '" target="_blank" rel="noopener">' +
        '<div class="bc-body"><div class="bc-tag">' + p.tag + '</div><h4>' + p.t + '</h4></div></a>';
    }).join('');
  }

  (function initBlogSearch() {
    var input = $('blogSearch');
    if (!input) return;
    pintaBlogCards(BLOG_DEFAULT);
    var deb;
    input.addEventListener('input', function () {
      clearTimeout(deb);
      deb = setTimeout(function () {
        var q = input.value.trim();
        if (!q) { pintaBlogCards(BLOG_DEFAULT); return; }
        var nq = normaliza(q);
        var encontrados = BLOG_POSTS.filter(function (p) { return normaliza(p.t).indexOf(nq) !== -1 || normaliza(p.tag).indexOf(nq) !== -1; });
        pintaBlogCards(encontrados);
      }, 320);
    });
  })();

  // ---------- buscador de carrera: 9 ramas reales, con fuentes citadas ----------
  var RAMAS = {
    medicina: { nombre: 'medicina', enlaces: [
      { t: 'catálogo oficial de másters en ciencias de la salud (RUCT)', u: 'https://www.ciencia.gob.es/Universidades/RUCT.html' },
      { t: 'becas MEC para grado y máster', u: 'https://www.becaseducacion.gob.es/becas-y-ayudas.html' },
      { t: 'Erasmus+ para estudios de salud (SEPIE)', u: 'https://www.sepie.es' },
      { t: 'trámite de homologación de títulos universitarios', u: 'https://universidades.sede.gob.es/procedimientos/index/categoria/1355' }
    ], nota: 'medicina es, de todas las carreras, la que más solicitudes de homologación recibe en España (Ministerio de Ciencia, Innovación y Universidades, 2025). para ejercer, además de homologar el título, hace falta aprobar el examen MIR.' },
    enfermeria: { nombre: 'enfermería', enlaces: [
      { t: 'catálogo oficial de másters en ciencias de la salud (RUCT)', u: 'https://www.ciencia.gob.es/Universidades/RUCT.html' },
      { t: 'becas MEC para grado y máster', u: 'https://www.becaseducacion.gob.es/becas-y-ayudas.html' },
      { t: 'Erasmus+ para estudios de salud (SEPIE)', u: 'https://www.sepie.es' },
      { t: 'trámite de homologación de títulos universitarios', u: 'https://universidades.sede.gob.es/procedimientos/index/categoria/1355' }
    ], nota: 'enfermería está, junto a medicina y odontología, entre las titulaciones con más solicitudes de homologación en España (Ministerio de Ciencia, Innovación y Universidades, 2025).' },
    odontologia: { nombre: 'odontología', enlaces: [
      { t: 'catálogo oficial de másters en ciencias de la salud (RUCT)', u: 'https://www.ciencia.gob.es/Universidades/RUCT.html' },
      { t: 'becas MEC para grado y máster', u: 'https://www.becaseducacion.gob.es/becas-y-ayudas.html' },
      { t: 'Erasmus+ para estudios de salud (SEPIE)', u: 'https://www.sepie.es' },
      { t: 'trámite de homologación de títulos universitarios', u: 'https://universidades.sede.gob.es/procedimientos/index/categoria/1355' }
    ], nota: 'odontología está, junto a medicina y enfermería, entre las titulaciones con más solicitudes de homologación en España (Ministerio de Ciencia, Innovación y Universidades, 2025).' },
    psicologia: { nombre: 'psicología', enlaces: [
      { t: 'catálogo oficial de másters en ciencias sociales y jurídicas (RUCT)', u: 'https://www.ciencia.gob.es/Universidades/RUCT.html' },
      { t: 'becas MEC para grado y máster', u: 'https://www.becaseducacion.gob.es/becas-y-ayudas.html' },
      { t: 'Erasmus+ para estudios sociales (SEPIE)', u: 'https://www.sepie.es' },
      { t: 'trámite de homologación de títulos universitarios', u: 'https://universidades.sede.gob.es/procedimientos/index/categoria/1355' }
    ], nota: 'psicología es, en países como Chile, la carrera con más matrícula universitaria (58.843 alumnos en 2025). en España, para ejercer como psicólogo/a sanitario/a hace falta, además de homologar, la habilitación sanitaria.' },
    derecho: { nombre: 'derecho', enlaces: [
      { t: 'catálogo oficial de másters en ciencias sociales y jurídicas (RUCT)', u: 'https://www.ciencia.gob.es/Universidades/RUCT.html' },
      { t: 'becas MEC para grado y máster', u: 'https://www.becaseducacion.gob.es/becas-y-ayudas.html' },
      { t: 'Erasmus+ para estudios jurídicos (SEPIE)', u: 'https://www.sepie.es' },
      { t: 'trámite de homologación de títulos universitarios', u: 'https://universidades.sede.gob.es/procedimientos/index/categoria/1355' }
    ], nota: 'derecho es una de las carreras más elegidas en Latinoamérica — la más estudiada en Argentina y en México. en España se homologa el título de grado, pero para ejercer como abogado/a hace falta además colegiarse; no es un trámite automático.' },
    administracion: { nombre: 'administración de empresas', enlaces: [
      { t: 'catálogo oficial de másters en ciencias sociales y jurídicas (RUCT)', u: 'https://www.ciencia.gob.es/Universidades/RUCT.html' },
      { t: 'becas MEC para grado y máster', u: 'https://www.becaseducacion.gob.es/becas-y-ayudas.html' },
      { t: 'Erasmus+ para estudios de empresa (SEPIE)', u: 'https://www.sepie.es' },
      { t: 'trámite de homologación de títulos universitarios', u: 'https://universidades.sede.gob.es/procedimientos/index/categoria/1355' }
    ], nota: 'administración de empresas es la carrera con más matrícula en varios países de Latinoamérica (ej. Colombia). al no ser una profesión regulada en España, su homologación suele ser más directa que la de carreras como medicina o derecho.' },
    ingenieria: { nombre: 'ingeniería', enlaces: [
      { t: 'catálogo oficial de másters en ingeniería (RUCT)', u: 'https://www.ciencia.gob.es/Universidades/RUCT.html' },
      { t: 'becas MEC para grado y máster', u: 'https://www.becaseducacion.gob.es/becas-y-ayudas.html' },
      { t: 'Erasmus+ para estudios de ingeniería (SEPIE)', u: 'https://www.sepie.es' },
      { t: 'trámite de homologación de títulos universitarios', u: 'https://universidades.sede.gob.es/procedimientos/index/categoria/1355' }
    ], nota: 'ingeniería está, junto a arquitectura, entre las ramas con más obstáculos para homologar en España (informe 2025) — conviene reunir bien el certificado de plan de estudios desde el principio.' },
    arquitectura: { nombre: 'arquitectura', enlaces: [
      { t: 'catálogo oficial de másters en arquitectura (RUCT)', u: 'https://www.ciencia.gob.es/Universidades/RUCT.html' },
      { t: 'becas MEC para grado y máster', u: 'https://www.becaseducacion.gob.es/becas-y-ayudas.html' },
      { t: 'Erasmus+ para estudios de arquitectura (SEPIE)', u: 'https://www.sepie.es' },
      { t: 'trámite de homologación de títulos universitarios', u: 'https://universidades.sede.gob.es/procedimientos/index/categoria/1355' }
    ], nota: 'arquitectura está, junto a ingeniería, entre las ramas con más obstáculos para homologar en España (informe 2025) — conviene reunir bien el certificado de plan de estudios desde el principio.' },
    educacion: { nombre: 'educación y pedagogía', enlaces: [
      { t: 'catálogo oficial de másters en educación (RUCT)', u: 'https://www.ciencia.gob.es/Universidades/RUCT.html' },
      { t: 'becas MEC para grado y máster', u: 'https://www.becaseducacion.gob.es/becas-y-ayudas.html' },
      { t: 'Erasmus+ para estudios de educación (SEPIE)', u: 'https://www.sepie.es' },
      { t: 'trámite de homologación de títulos universitarios', u: 'https://universidades.sede.gob.es/procedimientos/index/categoria/1355' }
    ], nota: 'educación es una de las ramas que más ha crecido en matrícula en Latinoamérica (RIESAL/UNESCO, 2024). en España, para ejercer en centros educativos suele exigirse además el máster de profesorado.' }
  };

  (function initCarrera() {
    var chipsBox = $('carreraChips');
    var step1 = $('carreraStep1');
    var result = $('carreraResult');
    if (!chipsBox) return;

    chipsBox.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) return;
      pintaRama(btn.dataset.rama);
    });

    function pintaRama(key) {
      if (key === 'otra') {
        step1.innerHTML = '<div class="carrera-label">tu carrera:</div><div class="carrera-chips"><button class="chip sel" disabled>otra / no la veo aquí</button><button class="cr-chg" id="carreraCambiar">cambiar</button></div>';
        $('carreraCambiar').addEventListener('click', resetCarrera);
        result.style.display = 'block';
        result.innerHTML = '<div class="cr-tt">cada título es un caso distinto</div><div class="carrera-nota">cuéntanos tu caso y te decimos los pasos exactos para tu título — qué rama le corresponde, qué piden homologarlo y qué másters puedes seguir con él.</div><a href="#" class="btn-outline" style="margin-top:0.9rem;" onclick="event.preventDefault();document.getElementById(\'btnAbrirLead\').click();">hablar con un asesor</a>';
        return;
      }
      var r = RAMAS[key];
      if (!r) return;
      step1.innerHTML = '<div class="carrera-label">tu carrera:</div><div class="carrera-chips"><button class="chip sel" disabled>' + r.nombre + '</button><button class="cr-chg" id="carreraCambiar">cambiar</button></div>';
      $('carreraCambiar').addEventListener('click', resetCarrera);
      result.style.display = 'block';
      result.innerHTML = '<div class="cr-tt">para ' + r.nombre + ', empieza por aquí:</div>' +
        r.enlaces.map(function (l) { return '<a class="cr-link" href="' + l.u + '" target="_blank" rel="noopener">→ ' + l.t + '</a>'; }).join('') +
        (r.nota ? '<div class="carrera-nota" style="margin-top:0.9rem;">' + r.nota + '</div>' : '');
    }

    function resetCarrera() {
      step1.innerHTML = '<div class="carrera-label">¿qué carrera estudiaste o quieres seguir estudiando?</div><div class="carrera-chips" id="carreraChips">' +
        '<button class="chip" data-rama="medicina">medicina</button><button class="chip" data-rama="enfermeria">enfermería</button><button class="chip" data-rama="odontologia">odontología</button>' +
        '<button class="chip" data-rama="psicologia">psicología</button><button class="chip" data-rama="derecho">derecho</button><button class="chip" data-rama="administracion">administración de empresas</button>' +
        '<button class="chip" data-rama="ingenieria">ingeniería</button><button class="chip" data-rama="arquitectura">arquitectura</button><button class="chip" data-rama="educacion">educación y pedagogía</button>' +
        '<button class="chip" data-rama="otra">otra / no la veo aquí</button></div>';
      $('carreraChips').addEventListener('click', function (e) {
        var btn = e.target.closest('.chip');
        if (btn) pintaRama(btn.dataset.rama);
      });
      result.style.display = 'none';
      result.innerHTML = '';
    }
  })();

  // ---------- rutas por perfil (residencia/estudios × dentro/fuera) ----------
  var RUTAS = {
    'fuera-residencia': [
      ['en tu país', 'reúnes pasaporte, prueba de fondos y antecedentes apostillados.', null],
      ['visado', 'tu consulado revisa el expediente del no lucrativo, arraigo o reagrupación.', null],
      ['tu seguro', 'lo necesitas para que el consulado admita tu expediente.', { tag: 'aquí entra H4S', titulo: 'seguro de salud para tu visado', texto: 'sin copago, sin carencias, aceptado por el consulado. lo revisamos contigo antes de que lo pidas.', cta: 'hablar con un asesor', relacionados: [{ t: 'Seguro de Salud para Visa No Lucrativa: Requisitos 2026', u: BURL + 'seguro-de-salud-para-visa-no-lucrativa-requisitos-2026' }, { t: 'Visa No Lucrativa 2026: Guía Paso a Paso Actualizada', u: BURL + 'visa-no-lucrativa-2026-guia-paso-a-paso-actualizada' }] }],
      ['llegada a España', 'entras con el permiso ya resuelto.', { tag: 'una vez aquí', titulo: 'tu kit de supervivencia', texto: 'número español, cuenta, alojamiento — lo que necesitas los primeros días.', cta: 'ver el kit', relacionados: [{ t: 'Primeros 30 Días en España: Checklist Completo', u: BURL + 'primeros-30-dias-en-espana-checklist-completo' }, { t: 'Abrir una Cuenta Bancaria en España siendo Extranjero', u: BURL + 'abrir-una-cuenta-bancaria-en-espana-siendo-extranjero' }] }],
      ['tu vida aquí', 'NIE, empadronamiento, y lo que te vaya haciendo falta.', { tag: 'para seguir', titulo: 'guías del blog para tu caso', texto: 'NIE, empadronamiento y renovaciones, explicado paso a paso.', cta: 'ver el blog', relacionados: [{ t: 'Empadronamiento y tarjeta sanitaria 2026: guía por comunidad', u: BURL + 'empadronamiento-tarjeta-sanitaria-2026-pedir-medico' }, { t: 'Cómo Obtener el NIE: Guía Práctica y Documentación', u: BURL + 'como-obtener-el-nie-guia-practica-y-documentacion' }] }]
    ],
    'fuera-estudios': [
      ['en tu país', 'reúnes pasaporte, carta de admisión y prueba de medios.', null],
      ['visado de estudios', 'tu consulado revisa tu matrícula y tu expediente.', null],
      ['tu seguro', 'lo pide tu consulado junto con la matrícula.', { tag: 'aquí entra H4S', titulo: 'seguro de salud para estudiantes', texto: 'cobertura desde el primer día, sin carencias, válido para el visado de estudios.', cta: 'hablar con un asesor', relacionados: [{ t: 'Seguro médico para el visado de estudiante en España: el certificado en 24-48 h', u: BURL + 'seguro-medico-visado-estudiante-espana-2026' }, { t: 'Salud estudiantes España 2026: qué hacer si enfermas', u: BURL + 'salud-estudiantes-espana-2026-enfermas-primera-semana' }] }],
      ['llegada a España', 'entras con el visado ya resuelto.', { tag: 'una vez aquí', titulo: 'tu kit de supervivencia', texto: 'número español, cuenta, alojamiento cerca de tu campus.', cta: 'ver el kit', relacionados: [{ t: 'Primeros 30 Días en España: Checklist Completo', u: BURL + 'primeros-30-dias-en-espana-checklist-completo' }, { t: 'Abrir una Cuenta Bancaria en España siendo Extranjero', u: BURL + 'abrir-una-cuenta-bancaria-en-espana-siendo-extranjero' }] }],
      ['tu vida aquí', 'NIE, empadronamiento, y el curso por delante.', { tag: 'para seguir', titulo: 'guías del blog para estudiantes', texto: 'matrícula, NIE y prórrogas, explicado paso a paso.', cta: 'ver el blog', relacionados: [{ t: 'Cómo elegir ciudad universitaria en España 2026: 7 pasos', u: BURL + 'como-elegir-ciudad-universitaria-espana-2026' }, { t: 'Los mejores posgrados en España por ciudad 2026: másters con empleo', u: BURL + 'mejores-posgrados-espana-ciudad-2026-masteres-empleo' }] }]
    ],
    'dentro-residencia': [
      ['ya estás aquí', 'con tu NIE o TIE actual.', null],
      ['tu trámite', 'arraigo, reagrupación o renovación — según tu caso.', null],
      ['tu seguro', 'lo necesitas vigente para tu renovación.', { tag: 'aquí entra H4S', titulo: 'seguro de salud para tu renovación', texto: 'lo revisamos para que siga siendo válido, sin huecos de cobertura.', cta: 'hablar con un asesor', relacionados: [{ t: 'Renovación de Visa No Lucrativa: Errores Comunes a Evitar', u: BURL + 'renovacion-de-visa-no-lucrativa-errores-comunes-a-evitar' }, { t: 'Arraigo Social en España: Requisitos y Proceso Completo', u: BURL + 'arraigo-social-en-espana-requisitos-y-proceso-completo' }] }],
      ['resolución', 'tu permiso renovado, sin sobresaltos.', { tag: 'para seguir', titulo: 'guías del blog sobre renovaciones', texto: 'plazos y documentación para tu próxima renovación.', cta: 'ver el blog', relacionados: [{ t: 'Reagrupación Familiar: Cómo Traer a tu Familia a España', u: BURL + 'reagrupacion-familiar-como-traer-a-tu-familia-a-espana' }, { t: 'Regularización extraordinaria 2026: guía completa para extranjeros en España', u: BURL + 'regularizacion-extraordinaria-2026-guia-completa-para-extranjeros-en-espana' }] }]
    ],
    'dentro-estudios': [
      ['ya estás aquí', 'con tu NIE o TIE de estudiante.', null],
      ['tu trámite', 'matrícula o prórroga de tus estudios.', null],
      ['tu seguro', 'lo necesitas antes de que caduque el actual.', { tag: 'aquí entra H4S', titulo: 'seguro de salud para tu prórroga', texto: 'lo validamos antes de que caduque, sin perder cobertura.', cta: 'hablar con un asesor', relacionados: [{ t: 'Seguro médico para el visado de estudiante en España: el certificado en 24-48 h', u: BURL + 'seguro-medico-visado-estudiante-espana-2026' }, { t: 'Salud estudiantes España 2026: qué hacer si enfermas', u: BURL + 'salud-estudiantes-espana-2026-enfermas-primera-semana' }] }],
      ['resolución', 'tu prórroga resuelta, sin perder el curso.', { tag: 'para seguir', titulo: 'guías del blog para estudiantes', texto: 'matrícula, NIE y prórrogas, explicado paso a paso.', cta: 'ver el blog', relacionados: [{ t: 'Cómo elegir ciudad universitaria en España 2026: 7 pasos', u: BURL + 'como-elegir-ciudad-universitaria-espana-2026' }, { t: 'Los mejores posgrados en España por ciudad 2026: másters con empleo', u: BURL + 'mejores-posgrados-espana-ciudad-2026-masteres-empleo' }] }]
    ]
  };

  var ICONO_GENERICO = '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>';

  // ---------- kit de supervivencia por familias (5 familias, 26 servicios) ----------
  var FAMILIAS = [
    { id: 'movilidad', label: 'movilidad', sub: 'moverte por tu zona, con o sin coche propio', icono: '<path d="M8 3 4 21"/><path d="M16 3l4 18"/><path d="M12 8v2M11.3 13v2M10.6 18v2"/>', items: [
      { id: 'traslados_aeropuerto', label: 'traslado desde el aeropuerto', icono: '<path d="M21 3 3 10.5l7 2.5M21 3l-9.5 18-2.5-7M21 3l-11 8"/>', extra: { label: 'fecha y hora de tu vuelo', type: 'text', placeholder: 'ej. 14/12, 18:40' } },
      { id: 'agencias_viaje', label: 'agencias de viaje especializadas', icono: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>', extra: { label: 'qué viaje o trámite buscas', type: 'text', placeholder: 'ej. vuelo + visado de estudios' } },
      { id: 'uber_taxi', label: 'uber y taxi', icono: '<circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M5 17h-1a1 1 0 0 1-1-1v-3l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v3a1 1 0 0 1-1 1h-1"/>', extra: { label: '¿lo necesitas de forma puntual o habitual?', type: 'select', options: ['puntual', 'habitual'] } },
      { id: 'alquiler_coches', label: 'alquiler de coches', icono: '<path d="M4 16l1.5-5.5A2 2 0 0 1 7.4 9h9.2a2 2 0 0 1 1.9 1.5L20 16"/><rect x="2.5" y="16" width="19" height="4" rx="1.5"/><circle cx="7" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>', extra: { label: 'días aproximados que lo necesitas', type: 'text', placeholder: 'ej. 10 días, o todo el mes' } },
      { id: 'autoescuelas', label: 'autoescuelas (canje o carné nuevo)', icono: '<circle cx="12" cy="12" r="9"/><path d="M8 15l2-6h4l2 6M9 12h6"/>', extra: { label: '¿canjeas tu carné extranjero o empiezas desde cero?', type: 'select', options: ['canje de carné extranjero', 'carné nuevo'] } },
      { id: 'bonos_transporte', label: 'bonos de transporte público', icono: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M3 11h18M7 17v2M17 17v2"/>', extra: { label: '¿para qué ciudad o línea?', type: 'text', placeholder: 'ej. bus urbano Murcia' } }
    ] },
    { id: 'casa', label: 'tu casa en España', sub: 'vivienda, línea y mantenimiento, estés o no', icono: '<path d="M4 11.5 12 4l8 7.5"/><path d="M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9"/>', items: [
      { id: 'inmobiliarias', label: 'vivienda: alquiler o compra', icono: '<path d="M4 11.5 12 4l8 7.5"/><path d="M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9"/>', extra: { label: '¿alquiler o compra?', type: 'select', options: ['alquiler', 'compra'] }, cruceSeguro: 'hogar' },
      { id: 'telefonia_sim', label: 'teléfono y SIM españoles', icono: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><line x1="11" y1="18.5" x2="13" y2="18.5"/>', extra: { label: '¿solo SIM o también terminal?', type: 'select', options: ['solo SIM', 'SIM + terminal'] } },
      { id: 'guarda_llaves', label: 'guarda llaves', icono: '<circle cx="8" cy="15" r="3.5"/><path d="M10.5 12.5 19 4M16 7l2 2M19 4l1.5 1.5"/>', extra: { label: '¿con qué frecuencia necesitarás entrar o sacar llaves?', type: 'text', placeholder: 'ej. una vez al mes' }, cruceSeguro: 'hogar' },
      { id: 'mantenimiento_hogar', label: 'mantenimiento del hogar', icono: '<path d="M14.7 6.3a4 4 0 0 1-5.6 5.6L4 17l3 3 5.1-5.1a4 4 0 0 1 5.6-5.6L21 6l-3-3-3.3 3.3z"/>', extra: { label: 'qué hay que arreglar o reformar', type: 'textarea', placeholder: 'cuéntanoslo en una frase' }, cruceSeguro: 'hogar' },
      { id: 'guardacoches', label: 'guardacoches', icono: '<rect x="3" y="10" width="18" height="9" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>', extra: { label: '¿cuánto tiempo se queda el coche guardado?', type: 'text', placeholder: 'ej. 4 meses al año' }, cruceSeguro: 'hogar' }
    ] },
    { id: 'gestiones', label: 'gestiones', sub: 'papeleo, trámites y la parte legal', icono: '<path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v4h4"/><path d="M9 13l2 2 4-4"/>', items: [
      { id: 'gestorias', label: 'gestoría para ayudas', icono: '<path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v4h4"/><path d="M9 13l2 2 4-4"/>', extra: { label: 'qué trámite necesitas gestionar', type: 'text', placeholder: 'ej. empadronamiento, alta de autónomo…' } },
      { id: 'abogados_extranjeria', label: 'abogado de extranjería', icono: '<line x1="12" y1="3" x2="12" y2="20"/><line x1="7" y1="20" x2="17" y2="20"/><line x1="4" y1="7" x2="20" y2="7"/><path d="M4 7l-1.5 4.5a2.5 2.5 0 0 0 5 0z"/><path d="M20 7l-1.5 4.5a2.5 2.5 0 0 0 5 0z"/>', extra: { label: 'tu trámite de extranjería', type: 'select', options: ['visado', 'arraigo', 'reagrupación familiar', 'renovación / prórroga', 'otro'] } },
      { id: 'cuenta_bancaria', label: 'cuenta y tarjeta', icono: '<rect x="2.5" y="6" width="19" height="13" rx="2"/><line x1="2.5" y1="10.5" x2="21.5" y2="10.5"/><line x1="6" y1="15" x2="10" y2="15"/>', extra: { label: '¿banco tradicional o digital?', type: 'select', options: ['sin preferencia', 'banco tradicional', 'banco digital'] } },
      { id: 'traduccion_jurada', label: 'traducción jurada', icono: '<path d="M6 3h9l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 11h8M8 15h5M8 7h4"/>', extra: { label: 'qué documento hay que traducir', type: 'text', placeholder: 'ej. partida de nacimiento' } }
    ] },
    { id: 'bienestar', label: 'cuidado y bienestar', sub: 'bienestar, estética y mascotas', icono: '<path d="M12 21s-7-4.35-7-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 19 11c0 5.65-7 10-7 10z"/>', items: [
      { id: 'clinica_dental', label: 'clínica dental', icono: '<path d="M12 21s-7-4.35-7-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 19 11c0 5.65-7 10-7 10z"/>', extra: { label: 'tipo de cita', type: 'select', options: ['revisión o limpieza', 'urgencia', 'tratamiento estético (blanqueamiento, carillas…)', 'ortodoncia'] } },
      { id: 'fisioterapia', label: 'fisioterapia', icono: '<circle cx="12" cy="5" r="2"/><path d="M12 7v6l-4 8M12 13l4 8M8 11l-3 2M16 11l3 2"/>', extra: { label: 'tipo de cita', type: 'select', options: ['primera visita', 'seguimiento de un tratamiento', 'recuperación tras una lesión'] } },
      { id: 'peluqueria_estetica', label: 'peluquería y estética', icono: '<circle cx="12" cy="12" r="9"/><path d="M8 9c1-1.5 2.5-2 4-2s3 .5 4 2M8 15c1 1.5 2.5 2 4 2s3-.5 4-2"/>', extra: { label: 'qué servicio buscas', type: 'text', placeholder: 'ej. corte, color, manicura…' } },
      { id: 'optica', label: 'óptica', icono: '<circle cx="7" cy="13" r="3.5"/><circle cx="17" cy="13" r="3.5"/><path d="M10.5 13h3M3.5 11l1-3h2M20.5 11l-1-3h-2"/>', extra: { label: '¿gafas, lentillas o revisión?', type: 'select', options: ['gafas', 'lentillas', 'revisión'] } },
      { id: 'veterinario', label: 'veterinario', icono: '<circle cx="12" cy="14" r="5"/><circle cx="7" cy="6" r="2"/><circle cx="17" cy="6" r="2"/><circle cx="4" cy="11" r="1.6"/><circle cx="20" cy="11" r="1.6"/>', extra: { label: 'para qué animal y qué necesita', type: 'text', placeholder: 'ej. perro, vacunas al día' }, cruceSeguro: 'mascotas' }
    ] },
    { id: 'ocio', label: 'ocio y deportes', sub: 'gimnasios, clubs y actividades al aire libre', icono: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>', items: [
      { id: 'gimnasios', label: 'gimnasios', icono: '<path d="M6 7v10M18 7v10M2 10v4M22 10v4M6 12h12"/>', extra: { label: '¿qué tipo de entrenamiento buscas?', type: 'text', placeholder: 'ej. pesas, funcional, clases…' } },
      { id: 'clubs_deportivos', label: 'clubs deportivos', icono: '<circle cx="12" cy="12" r="9"/><path d="M3 9h18M3 15h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', extra: { label: 'qué deporte', type: 'text', placeholder: 'ej. pádel, fútbol, natación…' } },
      { id: 'campos_golf', label: 'campos de golf', icono: '<path d="M6 21V5l12 4-12 4"/>', extra: { label: '¿buscas club, clases o ambos?', type: 'select', options: ['club / abono', 'clases', 'ambos'] } },
      { id: 'senderismo', label: 'senderismo', icono: '<path d="M6 21l4-13 3 5 2-3 3 11M4 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>', extra: { label: 'tu nivel', type: 'select', options: ['iniciación', 'intermedio', 'avanzado'] } },
      { id: 'yoga', label: 'yoga', icono: '<circle cx="12" cy="5" r="2"/><path d="M6 19l3-7 3 3 3-3 3 7M9 12l3-4 3 4"/>', extra: { label: 'tu nivel', type: 'select', options: ['iniciación', 'intermedio', 'avanzado'] } },
      { id: 'alpinismo', label: 'alpinismo y montaña', icono: '<path d="M3 20l6-11 4 6 2-3 6 8z"/>', extra: { label: 'tu nivel', type: 'select', options: ['iniciación', 'intermedio', 'avanzado'] } }
    ] }
  ];

  var RECOMENDADOS_POR_PERFIL = {
    estudiante: ['traslados_aeropuerto', 'telefonia_sim', 'cuenta_bancaria', 'gimnasios'],
    trabajador: ['traslados_aeropuerto', 'inmobiliarias', 'cuenta_bancaria', 'gestorias'],
    jubilado: ['inmobiliarias', 'clinica_dental', 'senderismo', 'campos_golf'],
    empresario: ['gestorias', 'abogados_extranjeria', 'cuenta_bancaria', 'autoescuelas'],
    otro: []
  };

  var interesesKit = new Set();
  var solicitudesKit = [];
  var itemModalActual = null;
  var crucesSeguro = {};
  var citas = [];
  var carpeta = {};
  var nombreCarpeta = '';
  var ubi = 'fuera', eje = 'estudios', pasoActual = 0, origen = '', destino = '';
  var perfil = 'estudiante';
  var perfilElegido = false;

  function guardar() {
    try {
      localStorage.setItem('h4s_ruta', JSON.stringify({ ubi: ubi, eje: eje, perfil: perfil, pasoActual: pasoActual, origen: origen, destino: destino, carpeta: carpeta, nombreCarpeta: nombreCarpeta, citas: citas, solicitudesKit: solicitudesKit, crucesSeguro: crucesSeguro }));
    } catch (e) { /* sin almacén: la página sigue funcionando, solo no recuerda el progreso */ }
  }
  function cargar() {
    try {
      var raw = localStorage.getItem('h4s_ruta');
      if (!raw) return;
      var s = JSON.parse(raw);
      ubi = s.ubi || ubi; eje = s.eje || eje; pasoActual = s.pasoActual || 0;
      origen = s.origen || ''; destino = s.destino || '';
      carpeta = s.carpeta || {}; nombreCarpeta = s.nombreCarpeta || ''; perfil = s.perfil || perfil;
      citas = s.citas || []; solicitudesKit = s.solicitudesKit || [];
      solicitudesKit.forEach(function (r) { interesesKit.add(r.item); });
      crucesSeguro = s.crucesSeguro || {};
      $('inOrigen').value = origen; $('inDestino').value = destino; $('carpetaNombre').value = nombreCarpeta;
      pintarTituloCarpeta();
      qsa('#toggleUbi button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === ubi); });
      qsa('#togglePerfil button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === perfil); });
      $('casoOtroBox').classList.toggle('abierto', perfil === 'otro');
      aplicarPerfilKit();
      renderCitas();
      if (s.perfil) desbloquearAcordeon();
    } catch (e) { /* ignorar */ }
  }

  function pintarTituloCarpeta() {
    $('carpetaTt').textContent = nombreCarpeta ? ('la carpeta de ' + nombreCarpeta) : 'tu carpeta';
  }

  function renderFamilias() {
    var wrap = $('famGrid');
    if (!wrap) return;
    var abiertas = new Set(qsa('.fam-card.abierto', wrap).map(function (f) { return f.dataset.fam; }));
    var recos = RECOMENDADOS_POR_PERFIL[perfil] || [];
    wrap.innerHTML = FAMILIAS.map(function (fam) {
      var chips = fam.items.map(function (it) {
        var sel = interesesKit.has(it.id);
        var reco = recos.indexOf(it.id) !== -1;
        return '<button type="button" class="item-chip' + (sel ? ' sel' : '') + '" data-fam="' + fam.id + '" data-item="' + it.id + '">' +
          (reco ? '<span class="reco">para ti</span>' : '') +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (it.icono || ICONO_GENERICO) + '</svg>' + it.label + (sel ? ' ✓' : '') +
          '</button>';
      }).join('');
      return '<div class="fam-card' + (abiertas.has(fam.id) ? ' abierto' : '') + '" data-fam="' + fam.id + '">' +
        '<button type="button" class="fam-head"><span class="fam-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (fam.icono || ICONO_GENERICO) + '</svg></span>' +
        '<span><span class="fam-tt">' + fam.label + '</span><span class="fam-sub">' + fam.sub + '</span></span>' +
        '<span class="fam-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></span></button>' +
        '<div class="fam-body"><div class="fam-items">' + chips + '</div></div></div>';
    }).join('');

    qsa('.fam-head', wrap).forEach(function (head) {
      head.addEventListener('click', function () { head.closest('.fam-card').classList.toggle('abierto'); });
    });
    qsa('.item-chip', wrap).forEach(function (chip) {
      chip.addEventListener('click', function () { abrirItemModal(chip.dataset.fam, chip.dataset.item); });
    });
  }

  function renderCarpetaKit() {
    var wrapSeguro = $('carpetaKitSeguroList');
    var wrapSueltos = $('carpetaKitSueltosList');
    if (!wrapSeguro || !wrapSueltos) return;
    var seguros = Object.keys(crucesSeguro).filter(function (t) { return crucesSeguro[t] === 'si'; });
    wrapSeguro.innerHTML = seguros.length
      ? seguros.map(function (t) { return '<div class="carpeta-kit-item es-seguro"><span class="ck-label">seguro de ' + (t === 'hogar' ? 'Hogar' : 'Mascotas') + '</span><span class="ck-zona">derivado a tu agente</span></div>'; }).join('')
      : '<p class="carpeta-kit-vacio">ningún seguro pedido todavía desde el kit.</p>';
    wrapSueltos.innerHTML = solicitudesKit.length
      ? solicitudesKit.map(function (r) {
          var fam = FAMILIAS.find(function (f) { return f.id === r.familia; });
          var item = fam && fam.items.find(function (i) { return i.id === r.item; });
          var label = item ? item.label : r.item;
          return '<div class="carpeta-kit-item"><span class="ck-label">' + label + '</span><span class="ck-zona">' + (r.zona || 'sin zona') + '</span></div>';
        }).join('')
      : '<p class="carpeta-kit-vacio">ningún servicio suelto pedido todavía desde el kit.</p>';
  }

  function abrirItemModal(famId, itemId) {
    var fam = FAMILIAS.find(function (f) { return f.id === famId; });
    var item = fam && fam.items.find(function (i) { return i.id === itemId; });
    if (!item) return;
    var tipoCruce = item.cruceSeguro;
    if (tipoCruce && crucesSeguro[tipoCruce] === 'si') { derivarSeguroCruce(tipoCruce); return; }
    itemModalActual = { famId: famId, itemId: itemId };
    $('itemModalFam').textContent = fam.label;
    $('itemModalTt').textContent = item.label;
    $('itemModalIco').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (item.icono || ICONO_GENERICO) + '</svg>';
    $('itemModalOk').classList.add('hidden');
    $('itemModal').classList.remove('hidden');
    if (tipoCruce && crucesSeguro[tipoCruce] === undefined) mostrarCruceSeguro(tipoCruce);
    else mostrarFormularioItem(item);
  }
  function mostrarCruceSeguro(tipo) {
    $('itemModalForm').classList.add('hidden');
    $('itemModalCruce').classList.remove('hidden');
    $('itemModalCrucePregunta').textContent = '¿tienes o quieres seguro de ' + (tipo === 'hogar' ? 'Hogar' : 'Mascotas') + '?';
  }
  function mostrarFormularioItem(item) {
    $('itemModalCruce').classList.add('hidden');
    $('itemZona').value = destino || '';
    $('itemIdioma').value = 'español';
    var extraWrap = $('itemModalExtra');
    var ex = item.extra;
    if (ex) {
      if (ex.type === 'select') {
        extraWrap.innerHTML = '<div class="item-modal-row"><label for="itemExtra">' + ex.label + '</label><select id="itemExtra">' + ex.options.map(function (o) { return '<option value="' + o + '">' + o + '</option>'; }).join('') + '</select></div>';
      } else if (ex.type === 'textarea') {
        extraWrap.innerHTML = '<div class="item-modal-row"><label for="itemExtra">' + ex.label + '</label><textarea id="itemExtra" placeholder="' + (ex.placeholder || '') + '"></textarea></div>';
      } else {
        extraWrap.innerHTML = '<div class="item-modal-row"><label for="itemExtra">' + ex.label + '</label><input type="text" id="itemExtra" placeholder="' + (ex.placeholder || '') + '"></div>';
      }
    } else { extraWrap.innerHTML = ''; }
    $('itemModalForm').classList.remove('hidden');
  }
  function derivarSeguroCruce(tipo) {
    var nombreTipo = tipo === 'hogar' ? 'Hogar' : 'Mascotas';
    if (window.abrirLeadDesdeCasoOtro) {
      window.abrirLeadDesdeCasoOtro('Interesado/a en seguro de ' + nombreTipo + ' (detectado desde el kit de supervivencia).', 'seguro-' + tipo);
    }
  }
  function cerrarItemModal() { $('itemModal').classList.add('hidden'); itemModalActual = null; }

  if ($('itemModalCruceSi')) $('itemModalCruceSi').addEventListener('click', function () {
    if (!itemModalActual) return;
    var fam = FAMILIAS.find(function (f) { return f.id === itemModalActual.famId; });
    var item = fam && fam.items.find(function (i) { return i.id === itemModalActual.itemId; });
    if (!item || !item.cruceSeguro) return;
    var tipo = item.cruceSeguro;
    crucesSeguro[tipo] = 'si'; guardar(); cerrarItemModal(); derivarSeguroCruce(tipo); renderCarpetaKit();
  });
  if ($('itemModalCruceNo')) $('itemModalCruceNo').addEventListener('click', function () {
    if (!itemModalActual) return;
    var fam = FAMILIAS.find(function (f) { return f.id === itemModalActual.famId; });
    var item = fam && fam.items.find(function (i) { return i.id === itemModalActual.itemId; });
    if (!item || !item.cruceSeguro) return;
    crucesSeguro[item.cruceSeguro] = 'no'; guardar(); mostrarFormularioItem(item);
  });
  if ($('itemModalClose')) $('itemModalClose').addEventListener('click', cerrarItemModal);
  if ($('itemModal')) $('itemModal').addEventListener('click', function (e) { if (e.target.id === 'itemModal') cerrarItemModal(); });
  if ($('itemModalForm')) $('itemModalForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!itemModalActual) return;
    var famId = itemModalActual.famId, itemId = itemModalActual.itemId;
    var zona = $('itemZona').value.trim();
    var idioma = $('itemIdioma').value;
    var extraEl = $('itemExtra');
    var extra = extraEl ? extraEl.value.trim() : '';
    interesesKit.add(itemId);
    solicitudesKit.push({ familia: famId, item: itemId, zona: zona, idioma: idioma, extra: extra, ts: Date.now() });
    guardar(); renderFamilias(); renderCarpetaKit();
    $('itemModalForm').classList.add('hidden');
    $('itemModalOk').classList.remove('hidden');
    // envía también al CRM real, igual que el lead-flow — mismo endpoint, mismos campos
    enviarLead({
      nombre: '', email: '', telefono: '',
      servicio: 'kit-' + famId + '-' + itemId,
      ciudad: zona || destino || 'Otra ciudad',
      urgencia: 'informativo',
      mensaje: 'Interés en "' + itemId + '" (' + famId + ') vía kit de supervivencia. Idioma de atención: ' + idioma + (extra ? '. Detalle: ' + extra : ''),
      landing_page: '/es/itinerario',
      _silencioso: true // no hay nombre/email todavía: se guarda como señal de interés, no como lead completo
    });
    setTimeout(cerrarItemModal, 1400);
  });

  // ---------- cabecera: sombra al bajar + enlace activo según sección visible ----------
  (function () {
    var header = document.querySelector('.site-header');
    var enlaces = qsa('#navPrincipal a');
    var secciones = ['itinerario', 'zona', 'kit', 'carrera', 'blog', 'cierre'].map(function (id) { return $(id); }).filter(Boolean);
    if (!header) return;
    window.addEventListener('scroll', function () { header.classList.toggle('con-sombra', window.scrollY > 8); }, { passive: true });
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.id;
            enlaces.forEach(function (a) { a.classList.toggle('activo', a.dataset.sec === id); });
          }
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      secciones.forEach(function (s) { obs.observe(s); });
    }
  })();

  // abrir el <details> correspondiente al pulsar cualquier enlace #ancla
  (function () {
    function abrirDetailsDe(destinoEl) {
      if (!destinoEl) return;
      var det = destinoEl.closest ? destinoEl.closest('details') : null;
      if (det && !det.open) det.open = true;
    }
    qsa('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function () { abrirDetailsDe($(a.getAttribute('href').slice(1))); });
    });
    if (location.hash) abrirDetailsDe($(location.hash.slice(1)));
  })();

  // el recuadro "el seguro se resuelve en 24h" del hero abre el flujo de contacto
  qsa('[data-open-lead]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); var b = $('btnAbrirLead'); if (b) b.click(); });
  });

  function actualizarCabecera() {
    var o = origen || 'fuera de España';
    var d = destino ? destino : 'España';
    $('rutaPath').innerHTML = 'tu ruta: ' + o + '<span class="via">→</span>' + d;
  }

  function renderResumenPasos(data) {
    var wrap = $('pasosResumen');
    wrap.innerHTML = '';
    data.forEach(function (p, i) {
      var chip = document.createElement('div');
      chip.className = 'paso-chip' + (i < pasoActual ? ' hecho' : '') + (i === pasoActual ? ' actual' : '');
      chip.textContent = (i + 1) + '. ' + p[0];
      chip.onclick = function () { if (i <= pasoActual) { pasoActual = i; render(); } };
      wrap.appendChild(chip);
    });
    var pct = Math.round((pasoActual) / (data.length - 1) * 100);
    $('progressFill').style.width = pct + '%';
  }

  function renderParada(data) {
    var wrap = $('paradas');
    wrap.innerHTML = '';
    var p = data[pasoActual];
    var div = document.createElement('div');
    div.className = 'parada activa';
    var oferta = p[2];
    var rel = oferta && oferta.relacionados ? oferta.relacionados : null;
    div.innerHTML = '<div class="parada-num">' + (pasoActual + 1) + '</div><div><h3>' + p[0] + '</h3><p>' + p[1] + '</p>' +
      (oferta ? ('<div class="oferta"><div class="of-tag">★ ' + oferta.tag + '</div><div class="of-tt">' + oferta.titulo + '</div><div class="of-dd">' + oferta.texto + '</div>' +
        '<a href="#" class="btn" style="padding:0.6rem 1.2rem;min-height:44px;display:inline-flex;align-items:center;font-size:var(--fs-xs);" data-open-lead="1">' + oferta.cta + '</a></div>') : '') +
      (rel ? ('<div class="relacionados"><div class="rel-tag">artículos relacionados con este tramo</div>' + rel.map(function (r) { return '<a href="' + r.u + '" target="_blank" rel="noopener" class="rel-link">' + r.t + '</a>'; }).join('') + '</div>') : '') +
      '</div>';
    wrap.appendChild(div);
    qsa('[data-open-lead]', div).forEach(function (el) { el.addEventListener('click', function (e) { e.preventDefault(); $('btnAbrirLead').click(); }); });

    $('btnAnterior').disabled = pasoActual === 0;
    var btnSig = $('btnSiguiente');
    btnSig.textContent = pasoActual === data.length - 1 ? 'ruta completa ✓' : 'marcado, siguiente parada →';
    btnSig.disabled = pasoActual === data.length - 1;
  }

  function render() {
    var data = RUTAS[ubi + '-' + eje];
    if (pasoActual > data.length - 1) pasoActual = data.length - 1;
    renderResumenPasos(data);
    renderParada(data);
    renderCarpeta(data);
    actualizarCabecera();
    guardar();
  }

  function renderCarpeta(data) {
    var clave = ubi + '-' + eje;
    var items = carpeta[clave] || {};
    var wrap = $('carpetaList');
    wrap.innerHTML = '';
    var hechos = 0;
    data.forEach(function (p, i) {
      var marcado = !!items[i];
      if (marcado) hechos++;
      var row = document.createElement('div');
      row.className = 'carpeta-item' + (marcado ? ' marcado' : '');
      var cbId = 'carp-' + clave + '-' + i;
      row.innerHTML = '<input type="checkbox" id="' + cbId + '" ' + (marcado ? 'checked' : '') + '><label for="' + cbId + '">' + p[0] + '</label><button type="button" class="carpeta-ver">ver</button>';
      row.querySelector('input').addEventListener('change', function (e) {
        if (!carpeta[clave]) carpeta[clave] = {};
        carpeta[clave][i] = e.target.checked;
        row.classList.toggle('marcado', e.target.checked);
        guardar();
        pintarProgresoCarpeta(data);
      });
      row.querySelector('.carpeta-ver').addEventListener('click', function () { pasoActual = i; render(); });
      wrap.appendChild(row);
    });
    pintarProgresoCarpeta(data, hechos);
  }
  function pintarProgresoCarpeta(data, hechosPrevios) {
    var clave = ubi + '-' + eje;
    var items = carpeta[clave] || {};
    var hechos = hechosPrevios !== undefined ? hechosPrevios : Object.values(items).filter(Boolean).length;
    var pct = Math.round((hechos / data.length) * 100);
    $('carpetaProgressFill').style.width = pct + '%';
    $('carpetaCount').textContent = hechos + ' de ' + data.length + ' marcados como hechos';
  }

  if ($('btnVaciarCarpeta')) $('btnVaciarCarpeta').addEventListener('click', function () { carpeta = {}; guardar(); render(); });
  if ($('carpetaNombre')) $('carpetaNombre').addEventListener('change', function (e) { nombreCarpeta = e.target.value.trim(); pintarTituloCarpeta(); guardar(); });

  if ($('btnMontarRuta')) $('btnMontarRuta').addEventListener('click', function () {
    origen = $('inOrigen').value.trim();
    destino = $('inDestino').value.trim();
    if (destino) { var zi = document.querySelector('.zona-form input'); if (zi) zi.value = destino; }
    render();
    $('itinerario').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  if ($('toggleUbi')) $('toggleUbi').addEventListener('click', function (e) {
    if (e.target.tagName !== 'BUTTON') return;
    qsa('#toggleUbi button').forEach(function (b) { b.classList.remove('on'); });
    e.target.classList.add('on'); ubi = e.target.dataset.v; pasoActual = 0; render();
  });

  if ($('togglePerfil')) $('togglePerfil').addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    qsa('#togglePerfil button').forEach(function (b) { b.classList.remove('on'); });
    btn.classList.add('on');
    perfil = btn.dataset.v; eje = btn.dataset.eje; pasoActual = 0;
    $('casoOtroBox').classList.toggle('abierto', perfil === 'otro');
    aplicarPerfilKit(); desbloquearAcordeon(); guardar(); render();
  });

  function desbloquearAcordeon() {
    if (perfilElegido) return;
    perfilElegido = true;
    qsa('.acordeon.bloqueado').forEach(function (d) { d.classList.remove('bloqueado'); });
    $('avisoBloqueo').classList.add('oculto');
  }
  qsa('.acordeon').forEach(function (det) {
    det.addEventListener('toggle', function () { if (det.classList.contains('bloqueado')) det.open = false; });
  });

  function aplicarPerfilKit() {
    var avisoEstudiante = $('avisoSeguroEstudiante');
    if (avisoEstudiante) avisoEstudiante.classList.toggle('oculto', perfil !== 'estudiante');
    var seccionCarrera = $('carrera');
    if (seccionCarrera) seccionCarrera.classList.toggle('oculto', perfil !== 'estudiante');
    renderFamilias();
  }

  // "mi caso es otro": dictado (Web Speech API nativa, si el navegador la soporta) o texto libre
  (function () {
    var texto = $('casoOtroTexto');
    var mic = $('casoOtroMic');
    var enviar = $('casoOtroEnviar');
    if (!texto || !enviar) return;
    texto.addEventListener('input', function () { enviar.disabled = !texto.value.trim(); });
    var Reconocedor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (Reconocedor && mic) {
      var rec = new Reconocedor();
      rec.lang = 'es-ES'; rec.interimResults = false;
      rec.onresult = function (ev) {
        var dicho = ev.results[0][0].transcript;
        texto.value = (texto.value ? texto.value + ' ' : '') + dicho;
        enviar.disabled = !texto.value.trim();
      };
      rec.onend = function () { mic.classList.remove('oyendo'); };
      mic.addEventListener('click', function () { mic.classList.add('oyendo'); try { rec.start(); } catch (e) {} });
    } else if (mic) {
      mic.disabled = true;
      mic.title = 'dictado no disponible en este navegador, escribe tu caso';
    }
    enviar.addEventListener('click', function () {
      if (enviar.disabled) return;
      window.abrirLeadDesdeCasoOtro(texto.value.trim());
    });
  })();

  // mis citas (solo en este navegador)
  function renderCitas() {
    var wrap = $('carpetaCitasList');
    if (!wrap) return;
    if (!citas.length) { wrap.innerHTML = '<p class="carpeta-citas-vacio">sin citas guardadas. añade la de extranjería, la del banco o la del agente para no perderla de vista.</p>'; return; }
    wrap.innerHTML = citas.map(function (c, i) {
      return '<div class="carpeta-cita"><span class="fecha">' + (c.fecha || 'sin fecha') + '</span><span class="texto">' + c.texto + '</span><button type="button" class="quitar" data-i="' + i + '" aria-label="quitar">x</button></div>';
    }).join('');
    qsa('.quitar', wrap).forEach(function (b) { b.addEventListener('click', function () { citas.splice(Number(b.dataset.i), 1); guardar(); renderCitas(); }); });
  }
  if ($('btnAnadirCita')) $('btnAnadirCita').addEventListener('click', function () {
    var fecha = $('citaFecha').value;
    var texto = $('citaTexto').value.trim();
    if (!texto) return;
    citas.push({ fecha: fecha, texto: texto });
    $('citaFecha').value = ''; $('citaTexto').value = '';
    guardar(); renderCitas();
  });

  if ($('btnSiguiente')) $('btnSiguiente').addEventListener('click', function () {
    var data = RUTAS[ubi + '-' + eje];
    if (pasoActual < data.length - 1) {
      var clave = ubi + '-' + eje;
      if (!carpeta[clave]) carpeta[clave] = {};
      carpeta[clave][pasoActual] = true;
      pasoActual++;
      render();
    }
  });
  if ($('btnAnterior')) $('btnAnterior').addEventListener('click', function () { if (pasoActual > 0) { pasoActual--; render(); } });

  // ---------- mapa de zona: 6 ciudades + Baleares/Canarias, fotos reales por ciudad ----------
  (function () {
    var ZONA_RANKING = ['Madrid', 'Barcelona', 'Valencia', 'Murcia', 'Alicante', 'Málaga'];
    var hint = $('zonaHint');
    var input = $('zonaInput');
    var btnNoSe = $('btnNoSe');
    if (btnNoSe) {
      btnNoSe.addEventListener('click', function () {
        qsa('.zona-pin').forEach(function (p) {
          var c = p.dataset.ciudad;
          p.classList.toggle('activo', ZONA_RANKING.indexOf(c) !== -1);
        });
        if (hint) hint.innerHTML = 'hoy, estas son las que más estudiantes y residentes extranjeros reciben, en este orden: <strong>' + ZONA_RANKING.join('</strong>, <strong>') + '</strong> — fuente: INE (Censo Anual de Población 2025-26) + estudio de movilidad universitaria citado por El Debate, mayo 2026.';
        btnNoSe.setAttribute('aria-pressed', 'true');
      });
    }

    var CIUDADES_GEO = {
      'Madrid': { foto: '/itinerario/zona-madrid.jpg' },
      'Barcelona': { foto: '/itinerario/zona-barcelona.jpg' },
      'Valencia': { foto: '/itinerario/zona-valencia.jpg' },
      'Alicante': { foto: '/itinerario/zona-alicante.jpg' },
      'Murcia': { foto: '/itinerario/zona-murcia.jpg' },
      'Málaga': { foto: '/itinerario/zona-malaga.jpg' },
      'Palma de Mallorca': { foto: '/itinerario/zona-palma.jpg' },
      'Las Palmas de Gran Canaria': { foto: '/itinerario/zona-laspalmas.jpg' },
      'Santa Cruz de Tenerife': { foto: '/itinerario/zona-tenerife.jpg' }
    };
    var zonaFoto = $('zonaFoto');
    var zonaFotoImg = $('zonaFotoImg');
    var zonaFotoNombre = $('zonaFotoNombre');

    function pintaFotoCiudad(ciudad) {
      var geo = CIUDADES_GEO[ciudad];
      if (!geo || !zonaFoto) return;
      zonaFoto.classList.add('activa');
      zonaFotoNombre.textContent = ciudad;
      zonaFotoImg.style.backgroundImage = geo.foto ? "url('" + geo.foto + "')" : 'none';
    }

    qsa('.zona-pin').forEach(function (pin) {
      pin.addEventListener('click', function () { seleccionarZona(pin); });
      pin.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); seleccionarZona(pin); } });
    });
    function seleccionarZona(pin) {
      qsa('.zona-pin').forEach(function (p) { p.classList.remove('activo'); });
      pin.classList.add('activo');
      var ciudad = pin.dataset.ciudad;
      var puesto = ZONA_RANKING.indexOf(ciudad) + 1;
      if (hint) hint.textContent = puesto > 0
        ? (ciudad + ': nº' + puesto + ' en estudiantes y residentes extranjeros a nivel nacional (INE + El Debate, mayo 2026).')
        : (ciudad + ' — compara clima, coste y servicios en miratuzona.com.');
      if (input) input.value = ciudad;
      pintaFotoCiudad(ciudad);
    }

    var selectCapital = $('zonaCapital');
    if (selectCapital) {
      selectCapital.addEventListener('change', function () {
        var val = selectCapital.value;
        if (!val) return;
        var pinCoincide = qsa('.zona-pin').find(function (p) { return p.dataset.ciudad === val; });
        if (pinCoincide) { seleccionarZona(pinCoincide); }
        else {
          qsa('.zona-pin').forEach(function (p) { p.classList.remove('activo'); });
          if (hint) hint.textContent = val + ' — compara clima, coste y servicios en miratuzona.com.';
          if (input) input.value = val;
        }
      });
    }

    var ciudadParam = new URLSearchParams(window.location.search).get('ciudad');
    if (ciudadParam) {
      var pinCoincide2 = qsa('.zona-pin').find(function (p) { return p.dataset.ciudad === ciudadParam; });
      if (pinCoincide2) { seleccionarZona(pinCoincide2); pinCoincide2.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    }
  })();

  // ---------- flujo de contacto (lead-flow): una pregunta por paso, envía a /api/leads real ----------
  (function () {
    var btn = $('btnAbrirLead');
    var flow = $('leadFlow');
    if (!btn || !flow) return;
    var pasos = ['0', '1', '2', '3', 'ok'];
    var i = 0;
    var leadData = {};
    var sig = $('leadSiguiente');
    var ant = $('leadAnterior');
    var bar = $('leadProgressBar');

    btn.addEventListener('click', function () {
      var abrir = !flow.classList.contains('abierto');
      flow.classList.toggle('abierto', abrir);
      btn.setAttribute('aria-expanded', String(abrir));
      if (abrir) flow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    function mostrarPaso() {
      qsa('.lead-step', flow).forEach(function (s) { s.classList.toggle('on', s.dataset.step === pasos[i]); });
      bar.style.width = (Math.min(i + 1, 5) / 5 * 100) + '%';
      ant.style.visibility = i === 0 ? 'hidden' : 'visible';
      var esOk = pasos[i] === 'ok';
      $('leadNav').style.display = esOk ? 'none' : 'flex';
      validarPasoActual();
    }

    function validarPasoActual() {
      var paso = pasos[i];
      if (paso === '1') {
        var subs = qsa('.lead-step[data-step="1"] .lead-substep', flow);
        var activo = subs[0];
        subs.forEach(function (s) { if (s.style.display !== 'none') activo = s; });
        var select = activo.querySelector('select');
        sig.disabled = select ? !select.value : !activo.querySelector('.lead-chip.sel');
      } else if (paso === '0' || paso === '2') {
        var grupo = flow.querySelector('.lead-step[data-step="' + paso + '"] .lead-chips');
        sig.disabled = !grupo.querySelector('.lead-chip.sel');
      } else if (paso === '3') {
        var nombre = $('leadNombre').value.trim();
        var tel = $('leadTelefono').value.trim();
        var email = $('leadEmail').value.trim();
        var consiente = $('leadConsiente').checked;
        sig.disabled = !(nombre && tel && email && consiente);
        sig.textContent = 'enviar →';
      }
      if (paso !== '3') sig.textContent = 'siguiente →';
    }

    qsa('.lead-chips', flow).forEach(function (grupo) {
      qsa('.lead-chip', grupo).forEach(function (chip) {
        chip.addEventListener('click', function () {
          qsa('.lead-chip', grupo).forEach(function (c) { c.classList.remove('sel'); });
          chip.classList.add('sel');
          leadData[grupo.dataset.field] = chip.textContent;
          if (grupo.dataset.group === 'situacion') {
            var v = chip.dataset.v;
            qsa('.lead-step[data-step="1"] .lead-substep', flow).forEach(function (s) { s.style.display = (s.dataset.situ === v) ? '' : 'none'; });
          }
          validarPasoActual();
          setTimeout(function () { if (i < pasos.length - 2) { i++; mostrarPaso(); } }, 180);
        });
      });
    });

    var leadPaisSelect = $('leadPaisOrigen');
    if (leadPaisSelect) {
      leadPaisSelect.addEventListener('change', function () {
        leadData[leadPaisSelect.dataset.field] = leadPaisSelect.value;
        validarPasoActual();
        if (leadPaisSelect.value) setTimeout(function () { if (i < pasos.length - 2) { i++; mostrarPaso(); } }, 180);
      });
    }

    qsa('.lead-field-group input, .lead-consent input', flow).forEach(function (inp) {
      inp.addEventListener('input', validarPasoActual);
      inp.addEventListener('change', validarPasoActual);
    });

    ant.addEventListener('click', function () { if (i > 0) { i--; mostrarPaso(); } });

    sig.addEventListener('click', function () {
      if (sig.disabled) return;
      if (pasos[i] === '3') {
        ['leadNombre', 'leadTelefono', 'leadEmail'].forEach(function (id) {
          var el = $(id);
          leadData[el.dataset.field] = el.value.trim();
        });
        leadData['contact.consentimiento_poltica_de_privacidad'] = $('leadConsiente').checked ? 'Sí' : 'No';
        enviarLeadDesdeFlow(leadData);
        i++;
        mostrarPaso();
        return;
      }
      i++;
      mostrarPaso();
    });

    mostrarPaso();

    window.abrirLeadDesdeCasoOtro = function (textoLibre, subcategoriaSeguro) {
      leadData['contact.vc_mensaje_cliente'] = textoLibre;
      leadData['contact.donde'] = 'Otra ciudad';
      leadData['contact.h4s_perfil_cliente'] = 'otro (ver mensaje)';
      if (subcategoriaSeguro) leadData['contact.h4s_subcategoria_b'] = subcategoriaSeguro;
      if (!flow.classList.contains('abierto')) { flow.classList.add('abierto'); btn.setAttribute('aria-expanded', 'true'); }
      i = 2;
      mostrarPaso();
      flow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
  })();

  // Traduce los campos del lead-flow (nombrados como fieldKeys de GHL, para que el
  // mapeo con el CRM sea literal) al body real que espera POST /api/leads.
  function enviarLeadDesdeFlow(leadData) {
    var situacion = leadData['contact.h4s_situacion'] || '';
    var ciudad = leadData['contact.donde'] || '';
    var paisOrigen = leadData['contact.h4s_pais_origen'] || '';
    var perfilCliente = leadData['contact.h4s_perfil_cliente'] || '';
    var servicio = leadData['contact.h4s_subcategoria_b'] || 'seguro-salud';
    var mensajePartes = [];
    if (perfilCliente) mensajePartes.push('Perfil: ' + perfilCliente);
    if (situacion) mensajePartes.push('Situación: ' + situacion);
    if (leadData['contact.vc_mensaje_cliente']) mensajePartes.push(leadData['contact.vc_mensaje_cliente']);

    enviarLead({
      nombre: leadData['contact.firstName'] || '',
      email: leadData['contact.email'] || '',
      telefono: leadData['contact.phone'] || '',
      servicio: servicio,
      ciudad: ciudad || 'Otra ciudad',
      pais_origen: paisOrigen || undefined,
      urgencia: 'alta',
      mensaje: mensajePartes.join(' · '),
      landing_page: '/es/itinerario'
    });
  }

  // Único punto de envío a /api/leads (el mismo endpoint real que usa el resto de la web).
  function enviarLead(payload) {
    if (payload._silencioso) delete payload._silencioso;
    // sin nombre/email: es una señal de interés del kit, no un lead de contacto completo —
    // no se llama a /api/leads (que exige nombre/email/teléfono) para no generar un 400 en consola;
    // queda guardado igualmente en la carpeta del visitante (localStorage) y visible para el agente
    // cuando ese mismo visitante complete «hablar con un asesor».
    if (!payload.nombre || !payload.email) return;
    fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(function () { /* fallo de red: no se bloquea la experiencia del visitante */ });
  }

  // ---------- arranque ----------
  cargar();
  aplicarPerfilKit();
  renderCitas();
  renderCarpetaKit();
  render();
})();

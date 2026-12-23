// Las 61 ciudades de la web, por provincia, para los formularios de profesionales. Mismos slugs que
// ciudades_catalogo (Supabase) y que api/_lib/h4s-ciudades.js de coasemed-web, que las valida.
// CIUDADES.montar(lista, etiqueta, texto): llena la lista, abre el texto con «Otro municipio» y deja
// elegida la del enlace (?ciudad=slug). CIUDADES.leer(lista, texto) → { ciudad, zona }.
window.CIUDADES = {
 L: [
  ['Murcia', [['aguilas', 'Águilas'], ['cartagena', 'Cartagena'], ['cieza', 'Cieza'], ['jumilla', 'Jumilla'], ['lorca', 'Lorca'], ['mazarron', 'Mazarrón'], ['molina-de-segura', 'Molina de Segura'], ['murcia', 'Murcia'], ['san-javier', 'San Javier'], ['san-pedro-pinatar', 'San Pedro del Pinatar'], ['torre-pacheco', 'Torre Pacheco'], ['yecla', 'Yecla']]],
  ['Alicante', [['alicante', 'Alicante'], ['benidorm', 'Benidorm'], ['denia', 'Dénia'], ['elche', 'Elche'], ['orihuela', 'Orihuela'], ['rojales', 'Rojales'], ['torrevieja', 'Torrevieja']]],
  ['A Coruña', [['a-coruna', 'A Coruña']]],
  ['Almería', [['almeria', 'Almería'], ['el-ejido', 'El Ejido'], ['mojacar', 'Mojácar'], ['roquetas-de-mar', 'Roquetas de Mar']]],
  ['Baleares', [['calvia', 'Calvià'], ['ibiza', 'Ibiza (Eivissa)'], ['palma-de-mallorca', 'Palma de Mallorca']]],
  ['Barcelona', [['barcelona', 'Barcelona'], ['castelldefels', 'Castelldefels'], ['hospitalet-de-llobregat', 'Hospitalet de Llobregat']]],
  ['Bizkaia', [['bilbao', 'Bilbao']]],
  ['Girona', [['figueres', 'Figueres'], ['girona', 'Girona'], ['lloret-de-mar', 'Lloret de Mar']]],
  ['Granada', [['almunecar', 'Almuñécar'], ['granada', 'Granada'], ['motril', 'Motril'], ['orgiva', 'Órgiva']]],
  ['Las Palmas', [['arrecife', 'Arrecife'], ['las-palmas-de-gran-canaria', 'Las Palmas de Gran Canaria']]],
  ['Madrid', [['alcala-de-henares', 'Alcalá de Henares'], ['madrid', 'Madrid'], ['parla', 'Parla'], ['torrejon-de-ardoz', 'Torrejón de Ardoz']]],
  ['Málaga', [['benalmadena', 'Benalmádena'], ['estepona', 'Estepona'], ['fuengirola', 'Fuengirola'], ['malaga', 'Málaga'], ['marbella', 'Marbella'], ['mijas', 'Mijas'], ['torremolinos', 'Torremolinos']]],
  ['Pontevedra', [['vigo', 'Vigo']]],
  ['Salamanca', [['salamanca', 'Salamanca']]],
  ['Santa Cruz de Tenerife', [['adeje', 'Adeje'], ['arona', 'Arona'], ['santa-cruz-de-tenerife', 'Santa Cruz de Tenerife']]],
  ['Sevilla', [['sevilla', 'Sevilla']]],
  ['Valencia', [['cullera', 'Cullera'], ['gandia', 'Gandía'], ['valencia', 'Valencia']]],
  ['Zaragoza', [['zaragoza', 'Zaragoza']]]
 ],
 montar(s, etiqueta, texto) {
  for (const [provincia, l] of this.L) {
   const g = document.createElement('optgroup');
   g.label = provincia;
   for (const [slug, nombre] of l) g.append(new Option(nombre, slug));
   s.append(g);
  }
  s.append(new Option('Otro municipio', 'otra'));
  const ver = () => { const o = s.value === 'otra'; etiqueta.hidden = !o; texto.required = o; };
  s.addEventListener('change', ver);
  const c = new URLSearchParams(location.search).get('ciudad');
  if (c && [...s.options].some((o) => o.value === c)) s.value = c;
  ver();
 },
 leer(s, texto) {
  return { ciudad: s.value, zona: s.value === 'otra' ? texto.value : s.selectedOptions[0].text };
 }
};

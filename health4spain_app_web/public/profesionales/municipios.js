// Municipios con página en health4spain.com, por comunidad: [slug de /es/destinos, nombre que se ve].
// Lista única de la landing y de la presentación: un municipio nuevo se añade solo aquí.
const MUNICIPIOS=[
['Región de Murcia',[['aguilas','Águilas'],['cartagena','Cartagena'],['cieza','Cieza'],['jumilla','Jumilla'],['lorca','Lorca'],['mazarron','Mazarrón'],['molina-de-segura','Molina de Segura'],['murcia','Murcia'],['san-javier','San Javier'],['san-pedro-pinatar','San Pedro del Pinatar'],['torre-pacheco','Torre Pacheco'],['yecla','Yecla']]],
['Andalucía',[['almeria','Almería'],['almunecar','Almuñécar'],['benalmadena','Benalmádena'],['el-ejido','El Ejido'],['estepona','Estepona'],['fuengirola','Fuengirola'],['granada','Granada'],['malaga','Málaga'],['marbella','Marbella'],['mijas','Mijas'],['mojacar','Mojácar'],['motril','Motril'],['orgiva','Órgiva'],['roquetas-de-mar','Roquetas de Mar'],['sevilla','Sevilla'],['torremolinos','Torremolinos']]],
['Aragón',[['zaragoza','Zaragoza']]],
['Canarias',[['adeje','Adeje'],['arona','Arona'],['arrecife','Arrecife'],['las-palmas-de-gran-canaria','Las Palmas de Gran Canaria'],['santa-cruz-de-tenerife','Santa Cruz de Tenerife']]],
['Castilla y León',[['salamanca','Salamanca']]],
['Cataluña',[['barcelona','Barcelona'],['castelldefels','Castelldefels'],['figueres','Figueres'],['girona','Girona'],['hospitalet-de-llobregat','Hospitalet de Llobregat'],['lloret-de-mar','Lloret de Mar']]],
['Comunidad de Madrid',[['alcala-de-henares','Alcalá de Henares'],['madrid','Madrid'],['parla','Parla'],['torrejon-de-ardoz','Torrejón de Ardoz']]],
['Comunitat Valenciana',[['alicante','Alicante'],['benidorm','Benidorm'],['cullera','Cullera'],['denia','Dénia'],['elche','Elche'],['gandia','Gandía'],['orihuela','Orihuela'],['rojales','Rojales'],['torrevieja','Torrevieja'],['valencia','Valencia']]],
['Galicia',[['a-coruna','A Coruña'],['vigo','Vigo']]],
['Illes Balears',[['calvia','Calvià'],['ibiza','Ibiza'],['palma-de-mallorca','Palma de Mallorca']]],
['País Vasco',[['bilbao','Bilbao']]]];
// Ciudades que el cliente puede elegir en el CRM (h4s_ciudad) y que aún no tienen página: solo salen en la landing.
// Al publicar su página, se pasan a MUNICIPIOS.
const SIN_PAGINA={'Región de Murcia':['Los Alcázares'],'Andalucía':['Nerja'],'Comunitat Valenciana':['Altea','Calpe','Guardamar del Segura','Jávea','Santa Pola']};
// En la presentación: rellena los desplegables con data-municipios, delante de «Otro municipio»
document.querySelectorAll('select[data-municipios]').forEach(s=>s.querySelector('[value=otra]').insertAdjacentHTML('beforebegin',MUNICIPIOS.map(([g,l])=>`<optgroup label="${g}">${l.map(([k,x])=>`<option value="${k}">${x}</option>`).join('')}</optgroup>`).join('')));

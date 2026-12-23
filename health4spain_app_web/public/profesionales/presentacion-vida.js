// Interacción de /es/profesionales/presentacion. Aquí no se envía ni se guarda nada: el formulario va en presentacion.js.
{
document.documentElement.classList.add('js');
const $=i=>document.getElementById(i),I='/profesionales/img/',calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const marca=(caja,b,a='aria-pressed')=>caja.querySelectorAll('['+a+']').forEach(x=>x.setAttribute(a,x==b));
const anima=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
let serv='gestorias',oficio='',ciudad='murcia',cara=0,tocada=false,elegido=false;
// Hasta que alguien pulsa su servicio, los ejemplos son neutros: el NIE solo sale a quien elige Gestoría
const ejemplo=()=>elegido?serv:'otro';
// Saldo migratorio exterior de 2025 por comunidad: INE, EMCR, nota del 30/11/2026
const SALDO={"Andalucía": 93273, "Aragón": 21925, "Illes Balears": 14214, "Canarias": 26764, "Castilla y León": 27858, "Cataluña": 109061, "Comunitat Valenciana": 108409, "Galicia": 30500, "Comunidad de Madrid": 78386, "Región de Murcia": 18457, "País Vasco": 21416};
const ZONA_DE={'san-javier':'mm','san-pedro-pinatar':'mm','torre-pacheco':'mm',murcia:'mu','molina-de-segura':'mu',cartagena:'ct',mazarron:'ct'};
const opc=()=>$('ciu').selectedOptions[0],nombre=()=>ciudad=='otra'?'tu municipio':opc().textContent,region=()=>ciudad=='otra'?null:opc().parentElement.label;
let zona='mm';
const NOM={gestorias:'Gestoría',inmobiliarias:'Inmobiliaria',otro:'Tu servicio'},oficioNom=()=>serv=='otro'&&oficio&&oficio!='otro'?$('se').selectedOptions[0].textContent:NOM[serv];

// Portada: cada cliente habla en cinco idiomas. El sonido solo empieza si se pide; el texto y la traducción salen siempre.
const HERO={
gestorias:['p-elin','Una mujer con el móvil y una maleta','en',{es:'¡Hola! Acabo de llegar. ¿Dónde saco el NIE?',en:"Hello! I've just arrived. Where do I get my NIE?",fr:"Bonjour ! Je viens d'arriver. Où est-ce que je demande mon NIE ?",de:'Hallo! Ich bin gerade angekommen. Wo bekomme ich meine NIE?',pt:'Olá! Acabei de chegar. Onde é que trato do NIE?'}],
inmobiliarias:['p-familia','Una familia recién llegada con cajas de mudanza','de',{es:'¡Hola! Buscamos una casa cerca del mar.',en:"Hi! We're looking for a house near the sea.",fr:'Bonjour ! On cherche une maison près de la mer.',de:'Hallo! Wir suchen ein Haus in der Nähe vom Meer.',pt:'Olá! Procuramos uma casa perto do mar.'}],
otro:['p-estudiante','Un estudiante con mochila y libros','fr',{es:'¡Hola! Acabo de llegar. ¿Por dónde empiezo?',en:"Hi! I've just got here. Where do I start?",fr:"Salut ! Je viens d'arriver. Par où je commence ?",de:'Hallo! Ich bin gerade angekommen. Womit fange ich an?',pt:'Olá! Acabei de chegar. Por onde começo?'}]};
const LENGUAS={es:'Español',en:'English',fr:'Français',de:'Deutsch',pt:'Português'},voz=new Audio();voz.preload='none';
let lengua='en',sonido=false,calla=0;
$('len').innerHTML=Object.entries(LENGUAS).map(([k,n])=>`<button type="button" data-l="${k}" lang="${k}" aria-pressed="false">${n}</button>`).join('');
function mudo(){clearTimeout(calla);voz.pause();$('ent').classList.remove('habla')}
// Las palabras aparecen al ritmo de la voz, unas 14 letras por segundo; `tras` espera a que el personaje llegue
function habla(tras=0){mudo();const f=HERO[ejemplo()][3],t=f[lengua];let n=0;
 $('dice').innerHTML=`<b lang="${lengua}">${t.split(' ').map(p=>{const d=tras+n*.07;n+=p.length+1;return `<i style="animation-delay:${d.toFixed(2)}s">${p}</i>`}).join(' ')}</b>${lengua=='es'?'':`<span>${f.es}</span>`}`;
 $('boc').style.animationDelay=tras+'s';anima($('boc'),'pop');marca($('len'),$('len').querySelector(`[data-l=${lengua}]`));
 const gesto=()=>{$('ent').classList.remove('entra');$('ent').classList.add('habla')},fin=()=>$('ent').classList.remove('habla');
 if(sonido){voz.src=`/profesionales/voz/${ejemplo()}-${lengua}.mp3`;voz.onended=fin;gesto();voz.play().catch(fin)}
 else calla=setTimeout(()=>{gesto();calla=setTimeout(fin,n*70)},tras*1000)}
function boton(){$('oir').textContent=sonido?'Quitar sonido':'Activar el sonido'}
function portada(){const h=HERO[ejemplo()];mudo();lengua=h[2];$('ent').src=I+h[0]+'.webp';$('ent').alt=h[1];anima($('ent'),'entra');habla(calma?0:.9)}
$('oir').onclick=()=>{sonido=!sonido;boton();sonido?habla():mudo()};
$('len').onclick=e=>{const b=e.target.closest('button');if(!b)return;lengua=b.dataset.l;sonido=true;boton();habla()};
$('ent').onclick=()=>{sonido=true;boton();habla()};
$('ent').onpointerenter=e=>{if(e.pointerType=='mouse'&&!$('ent').classList.contains('habla'))habla()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)mudo()});
// Los mismos servicios y claves del CRM que la lista de app.js (h4s_categoria_colaborador)
const S=[['Papeles',[['gestorias','Gestoría'],['abogados_extranjeria','Abogacía y extranjería'],['cuenta_bancaria','Cuenta bancaria']]],['Vivienda',[['inmobiliarias','Inmobiliaria']]],['La casa, estés o no',[['guarda_llaves','Guarda llaves'],['mantenimiento_hogar','Mantenimiento del hogar'],['guardacoches','Guardacoches']]],['La llegada',[['traslados_aeropuerto','Traslados al aeropuerto'],['alquiler_coches','Alquiler de coches'],['telefonia_sim','Teléfono y SIM'],['agencias_viaje','Agencia de viajes']]],['Cuidado',[['clinica_dental','Clínica dental'],['fisioterapia','Fisioterapia'],['optica','Óptica'],['peluqueria_estetica','Peluquería y estética'],['veterinario','Veterinario']]],['Deporte y ocio',[['gimnasios','Gimnasio'],['clubs_deportivos','Club deportivo'],['campos_golf','Golf'],['senderismo','Senderismo'],['yoga','Yoga'],['alpinismo','Alpinismo']]]];
const lista=fuera=>S.map(([g,l])=>[g,l.filter(x=>!fuera.includes(x[0]))]).filter(x=>x[1].length).map(([g,l])=>`<optgroup label="${g}">${l.map(([k,x])=>`<option value="${k}">${x}</option>`).join('')}</optgroup>`).join('')+'<option value="otro">El mío no está: os lo cuento</option>';
$('se').innerHTML+=lista(['gestorias','inmobiliarias']);$('s').innerHTML+=lista([]);
// Lo elegido arriba pasa al formulario; si no está en la lista, allí se escribe
function servicio(v){$('s').value=v;$('ol').hidden=v!='otro';$('ool').hidden=serv!='otro'||oficio!='otro';$('o').required=v=='otro'}
$('s').addEventListener('change',()=>servicio($('s').value));
$('oo').oninput=()=>$('o').value=$('oo').value;$('o').oninput=()=>$('oo').value=$('o').value;
$('se').onchange=()=>{oficio=$('se').value;servicio(oficio);plaza()};
$('soy').onclick=e=>{const b=e.target.closest('button');if(!b)return;elegido=true;serv=b.dataset.s;marca($('soy'),b);$('sel').hidden=serv!='otro';servicio(serv=='otro'?oficio:serv);portada();gente();plaza();telefono();medios()};
function pon(c){if(![...$('ciu').options].some(o=>o.value==c))return;ciudad=c;zona=ZONA_DE[c]||null;$('ciu').value=c;if(tocada)$('zc').value=c;$('zl').hidden=c!='otra';$('z').required=c=='otra';cifra();plaza();medios()}
$('ciu').onchange=()=>{tocada=true;pon($('ciu').value)};$('zc').onchange=()=>{tocada=true;pon($('zc').value)};

// Recorrido del cliente. Los enlaces van a páginas que ya existen.
const RUTA=[
['Lo piensa','Todavía está en su país','«¿Qué papeles me hacen falta?»','En Google, Instagram y Facebook, buscando en su idioma.','Más de 140 artículos en cinco idiomas que contestan a lo que pregunta.','/es/blog','Ver el blog'],
['Elige ciudad','Compara dónde vivir','«¿Murcia o Cartagena?»','En las páginas de las 61 ciudades de nuestra web.','La información de tu ciudad, contada en su idioma.','/es/destinos/murcia','Ver la página de Murcia'],
['Se prepara','Pone fecha al viaje','«¿Qué hago primero?»','En nuestra ruta: dice a qué viene y ve sus pasos.','Llega con los papeles en orden y sabiendo qué le falta.','/es/ruta','Ver la ruta'],
['Nos escribe','Necesita a alguien delante','«¿Me ayudáis con esto?»','Por WhatsApp o por el formulario de la web.','Le preguntamos qué necesita, en qué municipio y en qué idioma.','/es/solicitar','Ver el formulario'],
['Se sienta contigo','Ya está en tu ciudad','«Tengo cita el jueves a las 10:30»','En tu mesa, en su casa o por videollamada.','Tú recibes la cita cerrada y sabes a qué viene. Es lo que ponemos en marcha contigo.','#agenda','Probar cómo te llega']];
let paso=-1;
// La carpeta, en un lienzo: camina con el pie apoyado en el suelo, se gira a cámara al llegar y pone el gesto de cada parada;
// en la última se sienta ante la mesa. Medidas en las unidades del dibujo original (590 de ancho), con el cero en el suelo, bajo su cuerpo.
const SILLA=[-357,-623,896,672],GESTO=[-246,-535,428,540];
const mas=$('mas'),lapiz=mas.getContext('2d'),dib={};let sitio=0,meta=0,vel=0,fase=.3,giro=1,lado=1,reloj=0,ve=false;
['cuerpo','brazo','zapato','g0','g1','g2','g3','silla','sentada'].forEach(n=>{const im=new Image();im.onload=()=>{dib[n]=im;if(!ve||calma)pinta(0)};im.src=I+'mas-'+n+'.webp'});
const suave=x=>x*x*(3-2*x),pon2=(n,x,y,an,al)=>dib[n]&&lapiz.drawImage(dib[n],x,y,an,al);
// Un pie: 60 % del ciclo apoyado, retrocediendo a la velocidad del suelo; el resto, por el aire hacia delante
function pie(u,z){u-=Math.floor(u);if(u<.6){const a=u/.6;return[z*(1-2*a),0,a<.18?-.3*(1-a/.18)*z/85:a>.68?.62*((a-.68)/.32)**2*z/85:0]}
 const a=(u-.6)/.4;return[z*(2*suave(a)-1),30*Math.sin(Math.PI*a)*z/85,(a<.5?.62*(1-2*a):-.3*(2*a-1))*z/85]}
function pierna(hx,u,z,alza,color){const[px,sube,r]=pie(u,z),ax=hx-12+px,ay=-sube-(r>0?85*Math.sin(r)+75*Math.cos(r):28*Math.sin(-r)+75*Math.cos(r)),hy=-180-alza;
 const dx=ax-hx,dy=ay-hy,d=Math.hypot(dx,dy),b=Math.sqrt(Math.max(0,5500-d*d/4))*1.25;
 lapiz.lineCap='round';lapiz.strokeStyle=color;lapiz.lineWidth=29;lapiz.beginPath();lapiz.moveTo(hx,hy);lapiz.quadraticCurveTo((hx+ax)/2+dy/d*b,(hy+ay)/2-dx/d*b,ax,ay+6);lapiz.stroke();
 lapiz.save();lapiz.translate(ax,ay);lapiz.rotate(r);pon2('zapato',-32,-16,131,91);lapiz.restore()}
function andando(rap){const z=30+55*rap,alza=(6-6*Math.cos(4*Math.PI*(fase-.05)))*rap;
 pierna(-28,fase+.5,z,alza,'#0B47A8');
 lapiz.save();lapiz.translate(-114,-315-alza);lapiz.rotate(-alza/270);pon2('brazo',-276,-238,590,560);lapiz.restore();
 pierna(4,fase,z,alza,'#0F55C4');
 lapiz.save();lapiz.translate(0,-177-alza);lapiz.rotate(.035*rap+.012*rap*Math.sin(4*Math.PI*fase));pon2('cuerpo',-390,-376,590,560);lapiz.restore()}
function pinta(t){const an=mas.offsetWidth;if(!an)return;const movil=an<640,k=(movil?112:150)/590,al=Math.ceil(640*k),dp=Math.min(2,devicePixelRatio||1);
 if(mas.width!=Math.round(an*dp)||mas.height!=Math.round(al*dp)){mas.width=Math.round(an*dp);mas.height=Math.round(al*dp);mas.style.height=al+'px'}
 const tramo=(an-44)/5,x=p=>22+tramo*(p+.5),n=Math.round(sitio),g=suave(giro),vira=Math.abs(Math.cos(Math.PI*g)),resp=calma?0:Math.sin(t/480)*.007;
 const en=(px,f)=>{lapiz.setTransform(dp*k,0,0,dp*k,dp*px,dp*(al-6*k));f()};
 lapiz.setTransform(1,0,0,1,0,0);lapiz.clearRect(0,0,mas.width,mas.height);
 const sx=x(4)-(movil?30:0),sentada=n==4&&g>.5;
 en(sx,()=>{const e=movil?.88:1;lapiz.scale(e,e);if(!sentada||g<1)pon2('silla',...SILLA);if(sentada){lapiz.globalAlpha=Math.min(1,(g-.5)*4);lapiz.scale(1,1+resp);pon2('sentada',...SILLA);lapiz.globalAlpha=1}});
 if(!sentada)en(x(sitio)-(movil?30*Math.max(0,sitio-3):0),()=>{if(g<.5){lapiz.scale(vira*lado,1);andando(Math.min(1,Math.abs(vel)*tramo/(.6*590*k)))}
  else{lapiz.translate(0,-14*Math.sin(Math.PI*Math.min(1,(g-.5)*2)));lapiz.scale(vira*(1-resp),1+resp);pon2('g'+n,...GESTO)}});
 $('lin').style.transform=`scaleX(${sitio/4})`}
function camina(t){if(!ve){reloj=0;return}const dt=Math.min(.04,(t-reloj)/1000);reloj=t;const falta=meta-sitio,d=Math.abs(falta),tramo=(mas.offsetWidth-44)/5,ancho=mas.offsetWidth<640?112:150;
 if(d>.001){giro=Math.max(0,giro-dt/.4);if(giro<.5){const v=ancho/tramo,tope=Math.min(v*(.8+.55*Math.max(0,d-1)),Math.sqrt(2.6*v*d)+.02);vel+=Math.max(-2.4*v*dt,Math.min(2.4*v*dt,Math.sign(falta)*tope-vel));
   const av=vel*dt;if(av*falta>0&&Math.abs(av)>=d){sitio=meta;vel=0}else sitio+=av;
   const z=30+55*Math.min(1,Math.abs(vel)/(v*.6));fase+=Math.abs(av)*tramo/(ancho/590)*.6/(2*z)}
  lado+=Math.max(-dt*7,Math.min(dt*7,(vel<0?-1:1)-lado))}
 else{sitio=meta;vel=0;giro=Math.min(1,giro+dt/.55);if(giro>=1)lado=1}
 pinta(t);requestAnimationFrame(camina)}
function irA(i){meta=i;if(calma){sitio=i;pinta(0)}}
new IntersectionObserver(l=>{ve=l[0].isIntersecting;if(ve&&!calma&&!reloj){reloj=performance.now();requestAnimationFrame(camina)}}).observe($('cam'));
addEventListener('resize',()=>pinta(0));
$('par').innerHTML=RUTA.map((r,i)=>`<li><button type="button" data-i="${i}">${r[0]}</button></li>`).join('');
function parada(i){if(i==paso)return;paso=i;const r=RUTA[i],f=r[5][0]=='#'?'':' target="_blank" rel="noopener"';
 [...$('par').querySelectorAll('button')].forEach((b,j)=>{b.classList.toggle('ya',j<i);j==i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});
 irA(i);
 $('pan').innerHTML=`<div><h3>${r[1]}</h3><p class="q">${r[2]}</p></div><dl><div><dt>Dónde nos encuentra</dt><dd>${r[3]}</dd></div><div><dt>Qué aportamos</dt><dd>${r[4]}</dd></div><div><a href="${r[5]}"${f}>${r[6]}</a></div></dl>`;anima($('pan'),'sube')}
const ruta=$('recorrido'),fijo=ruta.firstElementChild,largo=()=>ruta.offsetHeight-fijo.offsetHeight;
$('par').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(largo()>400)scrollTo({top:ruta.offsetTop-66+largo()*(i+.5)/5,behavior:calma?'auto':'smooth'});else parada(i)};
const enl=[...document.querySelectorAll('.bar nav a')];let pide=0;
function alMover(){pide=0;const y=scrollY,t=document.documentElement.scrollHeight-innerHeight;$('pg').style.transform=`scaleX(${t?y/t:0})`;
 if(largo()>400)parada(Math.max(0,Math.min(4,Math.floor((y-ruta.offsetTop+66)/largo()*5))));
 let a=null;for(const l of enl)if($(l.hash.slice(1)).getBoundingClientRect().top<innerHeight*.4)a=l;enl.forEach(l=>l.classList.toggle('on',l==a))}
addEventListener('scroll',()=>{pide=pide||requestAnimationFrame(alMover)},{passive:true});addEventListener('resize',alMover);

// Lo que ponemos: capturas de la web hechas el 23/12/2026
const CON_LANDING=new Set(['aguilas','alicante','benidorm','cartagena','cieza','denia','elche','jumilla','lorca','mazarron','molina-de-segura','murcia','orihuela','rojales','san-javier','san-pedro-pinatar','torre-pacheco','torrevieja','yecla']);
let vista=0;
const VISTAS=[['Página de tu ciudad','w-ciudad','Quien piensa en vivir en tu ciudad entra por aquí.'],['Página de tu servicio','w-landing','Quien busca lo que haces deja aquí su petición.'],['Ruta del recién llegado','w-ruta','Elige a qué viene y ve sus pasos.'],['Blog en su idioma','w-blog','Contesta a lo que pregunta antes de venir.'],['Agenda y avisos',null,'Reserva, recordatorio y aviso para ti. En pruebas: se abre con las primeras plazas.']];
$('tabs').innerHTML=VISTAS.map((v,i)=>`<button type="button" data-i="${i}" aria-pressed="${!i}">${v[0]}</button>`).join('');
function medios(){const v=VISTAS[vista],s=serv=='otro'?'gestorias':serv,c=ciudad=='otra'?'murcia':ciudad;
 const u=['/es/destinos/'+c,'/es/destinos/'+s+'-'+(CON_LANDING.has(c)?c:'murcia'),'/es/ruta','/en/blog',''][vista];
 $('url').textContent=u?'health4spain.com'+u:'Tu agenda';
 $('marco').innerHTML=(v[1]?`<img src="${I+v[1]}.webp" width="900" height="468" alt="Captura de la web: ${v[0].toLowerCase()}">`:`<div class="agd"><img src="${I}masc-reloj.webp" alt="" width="649" height="893"><ol><li>Elige hora entre las que tú abres</li><li>Le recordamos la cita</li><li>Te avisamos de quién viene y a qué</li></ol></div>`)+`<p>${v[2]} ${u?`<a href="${u}" target="_blank" rel="noopener">Abrir la página real</a>`:'<a href="#agenda">Probar la agenda</a>'}</p>`;anima($('marco'),'pop')}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;vista=+b.dataset.i;marca($('tabs'),b);medios()};

// Clientes de ejemplo
const GENTE=[['p-elin','Elin','Viene a jubilarse',{gestorias:['El NIE y la residencia','Vender o traer su coche','La renta de cada año'],inmobiliarias:['Un alquiler para probar la zona','La compra cerca del mar','La amiga que también quiere venir']}],
['p-familia','Los Weber','Vienen a trabajar',{gestorias:['El NIE de los tres','El alta de autónomo','Los impuestos de cada trimestre'],inmobiliarias:['Un alquiler cerca del colegio','La compra de su casa','Una más grande cuando crezcan']}],
['p-estudiante','Lucas','Viene a estudiar',{gestorias:['Su tarjeta de estudiante','El permiso para trabajar','Su primera renta'],inmobiliarias:['Una habitación','Su primer piso de alquiler','El piso para quedarse']}]];
const OTRO=['Lo urgente de la llegada','Lo que necesita cuando ya vive aquí','Los conocidos a los que se lo cuenta'],CUANDO=['Al llegar','Meses después','Con el tiempo'];
$('caras').innerHTML=GENTE.map((g,i)=>`<button type="button" aria-pressed="${!i}" data-i="${i}"><img src="${I+g[0]}.webp" alt="" loading="lazy"><span>${g[1]}</span></button>`).join('');
$('caras').onclick=e=>{const b=e.target.closest('button');if(!b)return;cara=+b.dataset.i;marca($('caras'),b);gente()};
function gente(){const g=GENTE[cara],l=g[3][ejemplo()]||OTRO;$('vida').innerHTML=`<h3>${g[2]}</h3><ol class="sube">${l.map((t,i)=>`<li><span>${CUANDO[i]}</span>${t}</li>`).join('')}</ol>`}

// Agenda de prueba
const DIAS=[['Lunes','Monday'],['Miércoles','Wednesday'],['Jueves','Thursday']],HORAS=['10:30','12:00','17:00'];
const abiertas=new Set(['1-1','2-0']);let cita=null;
const PIDE={gestorias:['NIE appointment','Necesita su NIE. Trae el pasaporte.'],inmobiliarias:['Finding a home','Busca alquiler con terraza. Trae su presupuesto.'],otro:['Your appointment','Sabes qué necesita antes de que llegue.']};
function agenda(){$('cal').innerHTML=`<div class="dia">${DIAS.map(d=>`<b>${d[0]}</b>`).join('')}${HORAS.map((h,j)=>DIAS.map((d,i)=>{const k=i+'-'+j;return `<button type="button" data-k="${k}" class="${cita==k?'oc':''}" aria-pressed="${abiertas.has(k)}" aria-label="${d[0]} a las ${h}${cita==k?', cita cerrada':''}">${h}</button>`}).join('')).join('')}</div>`;
 const n=abiertas.size;$('av').innerHTML=cita?`<div class="pop"><b>Cita cerrada: ${DIAS[cita[0]][0].toLowerCase()}, ${HORAS[cita[2]]}</b><br>Viene Elin, 64 años. Habla inglés. ${PIDE[ejemplo()][1]}</div>`:n?`<p>${n==1?'Una hora abierta':n+' horas abiertas'}. El cliente solo ve estas.</p>`:'<p>Sin horas abiertas, el cliente no te ve. Abre alguna.</p>'}
function telefono(){const L=[...abiertas].sort();
 $('tel').innerHTML=cita?`<div class="ok pop"><svg width="38" height="38" viewBox="0 0 38 38" fill="none" stroke="#1D1D1B" stroke-width="6" aria-hidden="true"><path d="M7 20l8 8 16-18"/></svg></div><h3 lang="en">You're booked</h3><p lang="en">${DIAS[cita[0]][1]}, ${HORAS[cita[2]]}. We'll remind you before you go.</p><button type="button" data-v="1">Empezar otra vez</button><p class="es">Tiene cita y le recordamos el día. A ti te llega el aviso.</p>`
 :`<h3 lang="en">${PIDE[ejemplo()][0]}</h3><p lang="en">${L.length?'Choose a time that suits you.':'No times available yet.'}</p>${L.map(k=>`<button type="button" data-k="${k}" lang="en">${DIAS[k[0]][1]}, ${HORAS[k[2]]}</button>`).join('')}<p class="es">El cliente lo ve en su idioma. Toca una hora como si fueras él.</p>`;agenda()}
$('cal').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;if(k==cita)return;abiertas.has(k)?abiertas.delete(k):abiertas.add(k);telefono();$('cal').querySelector(`[data-k="${k}"]`).focus()};
$('tel').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v){abiertas.delete(cita);cita=null}else cita=b.dataset.k;telefono()};

// Zonas
const M={"resto": "M467 217L476 214L490 202L500 202L512 206L527 215L534 230L535 247L527 275L521 288L519 291L508 305L486 281L480 269L472 248L467 217ZM341 277L355 267L364 267L380 262L383 252L390 244L389 236L397 227L398 218L424 215L437 222L445 231L439 239L434 239L426 249L405 249L392 262L386 272L373 274L365 284L356 289L347 288L341 277ZM340 633L335 643L337 655L331 658L320 654L302 667L292 668L277 682L263 669L248 659L255 654L251 646L253 631L260 620L268 615L275 603L285 603L298 592L311 587L318 592L318 615L340 633ZM367 373L365 354L371 348L380 347L385 362L367 373ZM265 473L268 462L294 463L304 469L305 476L299 486L280 490L266 495L265 473ZM302 429L329 428L340 423L363 419L371 427L381 432L382 442L399 434L413 420L418 448L411 459L409 476L415 489L416 500L405 506L390 509L379 511L332 464L302 429ZM402 310L408 311L416 304L419 309L415 322L403 330L395 328L402 316L402 310ZM365 284L373 274L386 272L392 262L405 249L426 249L434 239L439 239L437 263L430 275L424 274L395 286L392 292L385 293L379 291L371 283L365 284ZM245 390L248 376L241 365L242 345L250 336L263 326L279 329L283 346L260 379L245 390ZM232 281L232 268L234 251L242 243L237 235L245 235L245 229L252 234L261 219L293 219L291 222L295 237L297 263L294 279L276 292L251 284L232 281ZM353 317L360 321L367 322L373 336L394 342L398 343L404 350L401 361L399 358L386 364L382 376L371 378L367 373L385 362L380 347L371 348L359 333L351 318L353 317ZM17 371L28 371L53 354L90 324L114 313L135 304L147 306L168 302L181 304L207 301L203 310L205 319L200 324L198 341L202 369L199 389L190 393L180 404L144 433L143 438L135 432L125 437L113 433L94 433L85 422L75 423L66 428L52 414L40 409L25 393L18 379L17 371ZM199 389L202 369L198 341L200 324L205 319L203 310L207 301L219 295L232 281L251 284L276 292L279 329L263 326L250 336L242 345L241 365L248 376L245 390L237 398L231 400L214 396L203 388L199 389ZM293 219L305 212L311 204L336 187L347 189L371 203L385 208L398 218L397 227L389 236L390 244L383 252L380 262L364 267L355 267L341 277L327 282L322 293L307 290L293 283L294 279L297 263L295 237L291 222L293 219ZM439 239L445 231L467 217L472 248L480 269L486 281L508 305L511 316L501 312L483 317L472 314L471 307L464 299L448 270L439 239ZM331 101L340 89L346 85L350 58L348 52L366 32L380 25L389 38L406 65L426 88L433 101L468 149L486 156L489 161L488 192L490 202L476 214L467 217L445 231L437 222L424 215L398 218L385 208L371 203L347 189L336 187L338 171L336 136L328 110L331 101ZM363 419L378 408L392 401L407 408L416 417L413 420L399 434L382 442L381 432L371 427L363 419ZM136 549L128 535L130 512L134 508L130 484L134 462L135 451L143 438L144 433L180 404L190 393L199 389L203 388L214 396L231 400L237 398L250 410L260 423L258 432L263 441L261 460L265 473L266 495L271 503L277 499L288 497L302 502L309 508L311 518L323 537L337 531L343 532L346 538L345 553L338 556L343 560L349 579L343 589L368 611L366 616L351 621L340 633L318 615L318 592L311 587L298 592L285 603L275 603L268 615L260 620L253 631L251 646L255 654L248 659L235 648L206 644L208 653L192 639L197 636L213 611L226 602L229 603L230 591L244 589L245 580L249 579L243 567L224 571L213 567L196 582L186 579L178 583L175 591L166 598L151 576L150 570L136 549ZM50 273L65 263L89 255L101 242L103 233L114 222L124 224L132 232L139 234L174 223L191 208L201 208L206 200L217 197L213 191L223 193L222 186L232 185L243 192L248 188L257 196L252 203L261 219L252 234L245 229L245 235L237 235L242 243L234 251L232 268L232 281L219 295L207 301L181 304L168 302L147 306L135 304L114 313L90 324L53 354L28 371L17 371L0 360L1 349L6 338L29 319L37 299L43 293L50 273ZM237 398L245 390L260 379L283 346L279 329L276 292L294 279L293 283L307 290L322 293L331 314L337 316L353 317L351 318L359 333L371 348L365 354L367 373L371 378L382 376L383 393L373 397L378 408L363 419L340 423L329 428L302 429L297 424L288 426L267 442L263 441L258 432L260 423L250 410L237 398ZM320 369L317 385L313 390L314 397L328 399L341 393L337 385L335 374L323 366L320 369ZM360 321L364 313L387 306L385 293L392 292L396 300L393 306L392 330L394 342L373 336L367 322L360 321ZM320 369L323 366L335 374L337 385L341 393L328 399L314 397L313 390L317 385L320 369ZM166 598L175 591L178 583L186 579L196 582L213 567L224 571L243 567L249 579L245 580L244 589L230 591L229 603L226 602L213 611L197 636L192 639L188 630L167 601L166 598ZM322 293L327 282L341 277L347 288L356 289L365 284L371 283L379 291L385 293L387 306L364 313L360 321L353 317L337 316L331 314L322 293ZM263 441L267 442L288 426L297 424L302 429L332 464L379 511L368 519L343 532L337 531L323 537L311 518L309 508L302 502L288 497L277 499L271 503L266 495L280 490L299 486L305 476L304 469L294 463L268 462L265 473L261 460L263 441ZM392 292L395 286L424 274L430 275L426 290L417 298L416 304L408 311L402 310L396 302L393 306L396 300L392 292ZM393 306L396 302L402 310L402 316L395 328L403 330L402 334L398 343L394 342L392 330L393 306ZM389 38L412 24L425 8L451 0L476 9L478 22L506 46L513 49L516 59L522 90L513 115L517 128L509 139L491 155L486 156L468 149L433 101L426 88L406 65L389 38Z", "mm": "M580 432L585 436L597 455L596 461L604 465L600 472L601 480L594 489L583 491L575 488L581 476L565 464L557 451L567 448L580 432ZM629 536L627 536L622 516L624 500L617 481L622 482L622 493L629 497L623 516L629 536ZM615 474L621 476L615 474ZM615 449L621 476L615 474L610 462L604 465L596 461L597 455L585 436L599 442L605 448L615 449ZM556 511L575 488L583 491L594 489L585 496L577 511L556 511ZM495 484L493 478L512 464L515 455L523 448L530 461L547 457L557 451L565 464L581 476L575 488L556 511L547 509L521 511L516 508L503 509L498 492L495 484Z", "mu": "M498 492L503 509L490 513L485 501L498 492ZM382 376L386 364L399 358L401 361L395 366L409 374L427 374L439 366L444 371L453 362L453 354L459 346L463 337L469 333L472 314L483 317L481 321L488 331L488 340L496 342L504 354L519 343L523 347L518 356L526 371L536 366L553 399L562 411L580 432L567 448L557 451L547 457L530 461L523 448L515 455L512 464L493 478L495 484L486 481L467 496L459 484L460 477L450 465L441 472L431 457L418 448L413 420L416 417L407 408L392 401L378 408L373 397L383 393L382 376ZM445 397L448 391L440 381L430 383L423 377L416 381L425 394L434 389L445 397ZM416 304L417 298L426 290L430 275L437 263L439 239L448 270L464 299L471 307L472 314L469 333L463 337L459 346L453 354L453 362L444 371L439 366L435 354L439 349L425 338L435 320L419 309L416 304ZM445 397L434 389L425 394L416 381L423 377L430 383L440 381L448 391L445 397ZM483 317L501 312L511 316L514 335L519 343L504 354L496 342L488 340L488 331L481 321L483 317ZM523 347L536 366L526 371L518 356L523 347ZM401 361L404 350L423 355L429 349L435 354L439 366L427 374L409 374L395 366L401 361ZM398 343L402 334L423 336L425 338L439 349L435 354L429 349L423 355L404 350L398 343ZM402 334L403 330L415 322L423 336L402 334ZM415 322L419 309L435 320L425 338L423 336L415 322Z", "ct": "M439 555L450 555L456 540L466 526L475 520L476 506L490 513L503 509L516 508L521 511L547 509L556 511L577 511L580 516L596 540L606 545L629 553L631 546L627 536L629 536L640 554L627 570L608 573L592 583L585 582L584 580L584 580L585 570L571 555L560 548L551 553L552 561L560 559L565 570L572 573L573 583L554 593L534 591L541 587L532 582L532 571L527 571L518 583L494 579L486 586L480 586L473 594L481 603L459 599L457 591L444 583L435 583L441 570L439 555ZM585 582L584 580L585 582ZM584 580L573 583L572 573L565 570L560 559L552 561L551 553L560 548L571 555L585 570L584 580ZM390 509L405 506L416 500L415 489L409 476L411 459L418 448L431 457L441 472L450 465L460 477L459 484L467 496L486 481L495 484L498 492L485 501L490 513L476 506L475 520L466 526L456 540L450 555L439 555L425 542L401 533L390 509ZM379 511L390 509L401 533L425 542L439 555L441 570L435 583L430 582L423 591L396 588L380 599L368 611L343 589L349 579L343 560L338 556L345 553L346 538L343 532L368 519L379 511Z", "bmm": "M585 436L580 432M604 465L600 472L601 480L594 489M580 432L567 448L557 451M627 536L629 536M627 536L622 516L624 500L617 481L622 482L622 493L629 497L623 516L629 536M621 476L615 474M615 449L621 476M615 474L610 462L604 465M615 449L605 448L599 442L585 436M557 451L547 457L530 461L523 448L515 455L512 464L493 478L495 484M503 509L516 508L521 511L547 509L556 511M498 492L503 509M495 484L498 492M594 489L585 496L577 511M556 511L577 511", "bmu": "M398 343L402 334M404 350L398 343M536 366L523 347M402 334L403 330M415 322L403 330M419 309L415 322M416 304L417 298L426 290L430 275M439 239L437 263L430 275M472 314L471 307L464 299L448 270L439 239M416 304L419 309M498 492L503 509M490 513L503 509M498 492L485 501L490 513M401 361L399 358L386 364L382 376M483 317L472 314M523 347L519 343M553 399L536 366M580 432L562 411L553 399M580 432L567 448L557 451M557 451L547 457L530 461L523 448L515 455L512 464L493 478L495 484M418 448L431 457L441 472L450 465L460 477L459 484L467 496L486 481L495 484M413 420L418 448M378 408L392 401L407 408L416 417L413 420M382 376L383 393L373 397L378 408M404 350L401 361M511 316L501 312L483 317M519 343L514 335L511 316", "bct": "M490 513L503 509M503 509L516 508L521 511L547 509L556 511M556 511L577 511M577 511L580 516L596 540L606 545L629 553L631 546L627 536M627 536L629 536M629 536L640 554L627 570L608 573L592 583L585 582M584 580L584 580M573 583L554 593L534 591L541 587L532 582L532 571L527 571L518 583L494 579L486 586L480 586L473 594L481 603L459 599L457 591L444 583L435 583M418 448L411 459L409 476L415 489L416 500L405 506L390 509M418 448L431 457L441 472L450 465L460 477L459 484L467 496L486 481L495 484M495 484L498 492M498 492L485 501L490 513M390 509L379 511M435 583L430 582L423 591L396 588L380 599L368 611M343 532L346 538L345 553L338 556L343 560L349 579L343 589L368 611M343 532L368 519L379 511M585 582L584 580M584 580L573 583"};
const ZONAS={mm:['Mar Menor','San Pedro del Pinatar, San Javier, Los Alcázares, Torre-Pacheco',[575,470]],mu:['Murcia y Molina','Murcia, Molina de Segura, Alcantarilla y alrededores',[430,372]],ct:['Cartagena y Mazarrón','Cartagena, La Unión, Fuente Álamo, Mazarrón',[500,560]]};
$('mapa').innerHTML=`<svg viewBox="225 236 500 380" role="group" aria-label="Zonas de la Región de Murcia"><path d="${M.resto}" fill="#D5DBF2" stroke="#fff" stroke-width="1.5"/>${Object.keys(ZONAS).map(k=>`<g data-z="${k}" tabindex="0" role="button" aria-label="${ZONAS[k][0]}"><path class="z" d="${M[k]}" stroke="#fff" stroke-width=".8"/><path class="bo" d="${M['b'+k]}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></g>`).join('')}</svg>`;
function plaza(){const z=ZONAS[zona],otro=serv=='otro',ab=z&&!otro;document.querySelectorAll('#mapa g').forEach(g=>{g.classList.toggle('on',g.dataset.z==zona);g.setAttribute('aria-pressed',g.dataset.z==zona)});
 const q=document.querySelector('.fin [data-m=plaza]').getAttribute('href').replace('#','?').split('?'),src=q.find(x=>x.startsWith('src=')),h='/es/profesionales?'+[src,tocada&&'ciudad='+ciudad].filter(Boolean).join('&')+'#apuntarme';
 $('zp').innerHTML=`<p class="est">${ab?'De las primeras plazas':'Lista de espera'}</p><h3>${oficioNom()} en ${esc(nombre())}</h3><p>${ab?`Una plaza para la zona de ${z[0]}: ${z[1]}. Entra quien cumpla los requisitos, no quien más pague.`:otro?'Empezamos por gestorías e inmobiliarias. Apúntate y te llamamos cuando abramos tu servicio.':'Aquí abrimos cuando haya tres peticiones de tu servicio en 90 días. Apúntate y te llamamos cuando toque.'}</p>${ab?'<p>Si la zona de al lado está libre, puedes atenderla hasta que llegue el suyo.</p>':''}<a class="btn" data-m="plaza" href="${esc(h)}">${ab?'Quiero esta plaza':'Apuntarme a la lista'}</a><p class="sm">Apuntarse no asegura plaza, citas ni fecha.</p>`;ficha()}
const elige=k=>{tocada=true;pon({mm:'san-javier',mu:'murcia',ct:'cartagena'}[k])};
$('mapa').onclick=e=>{const g=e.target.closest('g');if(g)elige(g.dataset.z)};
$('mapa').onkeydown=e=>{const g=e.target.closest('g');if(g&&(e.key=='Enter'||e.key==' ')){e.preventDefault();elige(g.dataset.z)}};

// Ficha
const idi=new Set(['Español','Inglés']);
$('idi').innerHTML=['Español','Inglés','Francés','Alemán','Portugués','Árabe'].map(x=>`<button type="button" aria-pressed="${idi.has(x)}">${x}</button>`).join('');
$('idi').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=b.textContent;idi.has(x)?idi.delete(x):idi.add(x);b.setAttribute('aria-pressed',idi.has(x));ficha()};
const FRASE={gestorias:'Te digo qué papeles faltan antes de que pidas cita.',inmobiliarias:'Te enseño tres casas, no treinta.',otro:'Te lo explico hasta que lo tengas claro.'},EJ={gestorias:['p-marta','Marta Ejemplo'],inmobiliarias:['p-agente','Andrés Ejemplo'],otro:['p-noor','Noor Ejemplo']};
function ficha(){const j=EJ[serv],l=[...idi];if(!$('ci').src.endsWith(j[0]+'.webp'))$('ci').src=I+j[0]+'.webp';$('fn').placeholder=j[1];$('ff').placeholder=FRASE[serv];
 $('cn').textContent=$('fn').value.trim()||j[1];$('cs').textContent=oficioNom()+' en '+nombre();$('cf').textContent='«'+($('ff').value.trim()||FRASE[serv])+'»';
 $('cl').textContent=l.length?'Atiende en '+(l.length>1?l.slice(0,-1).join(', ')+' y '+l.at(-1):l[0]).toLowerCase():'Elige al menos un idioma'}
$('fn').oninput=$('ff').oninput=ficha;
if(!calma&&matchMedia('(hover:hover)').matches){const c=$('card');c.onpointermove=e=>{const r=c.getBoundingClientRect();c.style.transform=`perspective(1000px) rotateY(${((e.clientX-r.left)/r.width-.5)*9}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*7}deg)`};c.onpointerleave=()=>c.style.transform=''}

// Cuentas: cláusulas 4 y 5 del contrato, sin importes
const CASOS=[['Viene y contrata','Todo lo que cobres es tuyo','Pagaste la cita y nada más. Ni comisión por la venta ni por tus honorarios.'],
['Viene y no contrata','La cita se paga igual','Has tenido delante a quien buscaba lo que haces. Convencerle depende de ti.'],
['El cliente no aparece','Otra cita, sin pagar de nuevo','Si no elige otra fecha contigo, te damos otra. Y si en 90 días no la tenemos, te devolvemos el dinero.'],
['Fallas tú','Esa cita se pierde','Salvo causa grave que puedas acreditar. El cliente se ha organizado para verte.']];
$('ops').innerHTML=CASOS.map((c,i)=>`<button type="button" data-i="${i}" aria-pressed="${!i}">${c[0]}</button>`).join('');
function caso(i){$('res').innerHTML=`<h3>${CASOS[i][1]}</h3><p>${CASOS[i][2]}</p>`;anima($('res'),'sube')}
$('ops').onclick=e=>{const b=e.target.closest('button');if(b){marca($('ops'),b);caso(+b.dataset.i)}};

// Cifras: cuentan una vez al verse; la del mercado cambia con la comunidad
const punto=n=>String(n).replace(/(\d)(?=(\d{3})+$)/g,'$1.');
function cuenta(el){const N=+el.dataset.n,v=(el.v||0)+1;el.v=v;if(calma){el.textContent=(el.dataset.p||'')+punto(N);return}const t0=performance.now();(function f(t){if(el.v!=v)return;const p=Math.max(0,Math.min(1,(t-t0)/1200));el.textContent=(el.dataset.p||'')+punto(Math.round(N*(1-(1-p)**4)));if(p<1)requestAnimationFrame(f)})(t0)}
function cifra(){const r=region(),e=$('num');e.dataset.n=r?SALDO[r]:612770;$('reg').textContent='personas más en '+(r?(/^(Región|Comunidad|Comunitat)/.test(r)?'la '+r:r=='Illes Balears'?'las Illes Balears':r):'toda España')+' en 2025';cuenta(e)}
const ojo=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){ojo.unobserve(x.target);cuenta(x.target)}}),{threshold:.6});document.querySelectorAll('[data-n]').forEach(x=>ojo.observe(x));

portada();parada(0);gente();telefono();caso(0);pon(ciudad);{const c=new URLSearchParams(location.search).get('ciudad');if(c){tocada=true;pon(c)}}alMover();
}

// Página /es/profesionales. Va en archivo aparte para que la CSP no permita scripts en línea.
{
// [clave del CRM (h4s_categoria_colaborador), nombre que se ve]
const S=[['Papeles',[['gestorias','Gestoría'],['abogados_extranjeria','Abogacía y extranjería'],['cuenta_bancaria','Cuenta bancaria']]],['Vivienda',[['inmobiliarias','Inmobiliaria']]],['La casa, estés o no',[['guarda_llaves','Guarda llaves'],['mantenimiento_hogar','Mantenimiento del hogar'],['guardacoches','Guardacoches']]],['La llegada',[['traslados_aeropuerto','Traslados al aeropuerto'],['alquiler_coches','Alquiler de coches'],['telefonia_sim','Teléfono y SIM'],['agencias_viaje','Agencia de viajes']]],['Cuidado',[['clinica_dental','Clínica dental'],['fisioterapia','Fisioterapia'],['optica','Óptica'],['peluqueria_estetica','Peluquería y estética'],['veterinario','Veterinario']]],['Deporte y ocio',[['gimnasios','Gimnasio'],['clubs_deportivos','Club deportivo'],['campos_golf','Golf'],['senderismo','Senderismo'],['yoga','Yoga'],['alpinismo','Alpinismo']]]];
const $=i=>document.getElementById(i);
$('ser').innerHTML=S.map(([g,l])=>`<div><h3>${g}</h3><p>${l.map(x=>x[1]).join(', ')}</p></div>`).join('');
$('s').innerHTML+=S.map(([g,l])=>`<optgroup label="${g}">${l.map(([k,x])=>`<option value="${k}">${x}</option>`).join('')}</optgroup>`).join('')+'<option value="otro">Otro servicio</option>';
// Origen de campaña (?src=): en la sesión, sin cookies
let src=new URLSearchParams(location.search).get('src');
try{if(src)sessionStorage.setItem('src',src);else src=sessionStorage.getItem('src')}catch{}
src=src||'directo';
$('seg').href='https://coasemed.com/colaboradores-seguros.html'+(src=='directo'?'':'?src='+encodeURIComponent(src));
$('wa').href='https://wa.me/34614404562?text='+encodeURIComponent('Hola, soy profesional y quiero apuntarme a la lista de espera de Health4Spain. Nombre: ___ Servicio: ___ Ciudad: ___ [origen: '+src+']');
// Los enlaces antiguos a coasemed.com/colaboradores.html#seguros acaban aquí con el ancla: van a su página
if(location.hash=='#seguros')location.replace($('seg').href);
$('s').addEventListener('change',()=>{const o=$('s').value=='otro';$('lo').hidden=!o;$('o').required=o});
CIUDADES.montar($('c'),$('lz'),$('z'));
// Idiomas: los botones escriben en #i, separados por comas. Sin idioma no se puede asignar una cita, así que hace falta uno.
$('idi').innerHTML=['Español','Inglés','Francés','Alemán','Portugués','Árabe','Otro'].map(x=>`<button type="button" aria-pressed="false">${x}</button>`).join('');
function idiomas(){const l=[...$('idi').querySelectorAll('[aria-pressed=true]')].map(b=>b.textContent),otro=l.includes('Otro');$('lio').hidden=!otro;$('io').required=otro;
 const v=l.filter(x=>x!='Otro').concat(otro&&$('io').value.trim()||[]).join(', ');$('i').value=v[0]?v[0]+v.slice(1).toLowerCase():''}
$('idi').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!='true');idiomas()});
$('io').addEventListener('input',idiomas);
const decir=t=>{$('m').textContent=t;$('m').hidden=false};
$('fo').addEventListener('submit',async e=>{e.preventDefault();const f=$('fo'),b=$('b');$('m').hidden=true;
 if(!f.checkValidity()){f.reportValidity();return}
 if(!$('i').value){decir('Elige al menos un idioma en el que atiendes.');$('idi').firstElementChild.focus();return}
 b.disabled=true;b.textContent='Enviando…';
 try{
  const p=await ANTIBOT.resolver($('e').value);
  const r=await fetch('/api/profesionales',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:$('n').value,categoria:$('s').value,...CIUDADES.leer($('c'),$('z')),zonas_cerca:$('zc').value,atiende:$('d').value,otro:$('s').value=='otro'?$('o').value:'',idiomas:$('i').value,contacto:$('t').value,email:$('e').value,consent:$('ok').checked,empresa_web:$('empresa_web').value,campana:src,...p})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.ok){if(j.codigo=='reto')ANTIBOT.renovar().catch(()=>{});throw Error(j.error||'')}
  window.MEDIR&&MEDIR('enviado');f.hidden=true;$('h').hidden=false;$('h').focus();
 }catch(x){b.disabled=false;b.textContent='Apuntarme';decir(x.message&&x.message.length>12&&!/fetch|network/i.test(x.message)?x.message:'No hemos podido guardar tus datos. Inténtalo de nuevo en unos minutos o escríbenos por WhatsApp.')}
});
}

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
$('wa').href='https://wa.me/34614404562?text='+encodeURIComponent('Hola, soy profesional y quiero apuntarme a la lista de espera de Health4Spain. Nombre: ___ Servicio: ___ Municipios: ___ [origen: '+src+']');
// Los enlaces antiguos a coasemed.com/colaboradores.html#seguros acaban aquí con el ancla: van a su página
if(location.hash=='#seguros')location.replace($('seg').href);
$('s').addEventListener('change',()=>{const o=$('s').value=='otro';$('lo').hidden=!o;$('o').required=o});
// Idiomas: los botones escriben en #i, separados por comas. Sin idioma no se puede asignar una cita, así que hace falta uno.
$('idi').innerHTML=['Español','Inglés','Francés','Alemán','Portugués','Árabe','Otro'].map(x=>`<button type="button" aria-pressed="false">${x}</button>`).join('');
function idiomas(){const l=[...$('idi').querySelectorAll('[aria-pressed=true]')].map(b=>b.textContent),otro=l.includes('Otro');$('lio').hidden=!otro;$('io').required=otro;
 const v=l.filter(x=>x!='Otro').concat(otro&&$('io').value.trim()||[]).join(', ');$('i').value=v[0]?v[0]+v.slice(1).toLowerCase():''}
$('idi').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!='true');idiomas()});
$('io').addEventListener('input',idiomas);
// Municipios: casillas por comunidad. Escriben en #z los nombres separados por comas, que es como los lee el cruce del CRM (h4s_zona_colaborador).
const llano=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),TODA='Toda España';
const casilla=(k,x)=>`<label><input type="checkbox" value="${x}" data-k="${k}">${x}</label>`;
$('zo').innerHTML=casilla('toda',TODA+' (a distancia o me desplazo)').replace(/value="[^"]*"/,`value="${TODA}"`)+MUNICIPIOS.map(([g,l],n)=>`<details${n?'':' open'}><summary>${g}</summary>${l.concat((SIN_PAGINA[g]||[]).map(x=>['',x])).sort((a,b)=>a[1].localeCompare(b[1],'es')).map(x=>casilla(...x)).join('')}</details>`).join('');
const cajas=[...$('zo').querySelectorAll('input')],grupos=[...$('zo').querySelectorAll('details')];
function municipios(){const v=cajas.filter(c=>c.checked).map(c=>c.value).concat($('zx').value.split(/[,;]/).map(x=>x.trim()).filter(Boolean));
 $('z').value=[...new Set(v)].join(', ');$('zt').textContent=$('z').value||'Elige uno o varios';
 grupos.forEach((d,n)=>{const c=d.querySelectorAll(':checked').length;d.firstElementChild.textContent=MUNICIPIOS[n][0]+(c?` (${c})`:'')})}
function abrir(si){$('zp').hidden=!si;$('zb').setAttribute('aria-expanded',si)}
$('zb').addEventListener('click',()=>abrir($('zp').hidden));
$('zk').addEventListener('click',()=>{abrir(false);$('zb').focus()});
document.addEventListener('click',e=>{if(!$('mun').contains(e.target))abrir(false)});
$('mun').addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('zp').hidden){abrir(false);$('zb').focus()}if(e.key=='Enter'&&e.target.matches('input'))e.preventDefault()});
$('zo').addEventListener('change',e=>{const t=e.target;if(t.checked)cajas.forEach(c=>{if((c.value==TODA)!=(t.value==TODA))c.checked=false});if(t.checked&&t.value==TODA)$('zx').value='';municipios()});
$('zx').addEventListener('input',()=>{if($('zx').value.trim())cajas[0].checked=false;municipios()});
$('zq').addEventListener('input',()=>{const q=llano($('zq').value);let hay=0;
 cajas.forEach(c=>{const ve=!q||llano(c.value).includes(q);c.parentElement.hidden=!ve;hay+=ve});
 grupos.forEach((d,n)=>{const ve=!!d.querySelector('label:not([hidden])');d.hidden=!ve;d.open=q?ve:!n||!!d.querySelector(':checked')});$('zn').hidden=!!hay});
// La presentación enlaza con ?ciudad=: esa llega ya marcada
{const c=new URLSearchParams(location.search).get('ciudad'),x=c&&cajas.find(b=>b.dataset.k==c);if(x){x.checked=true;x.closest('details')?.setAttribute('open','');municipios()}}
const decir=t=>{$('m').textContent=t;$('m').hidden=false};
$('fo').addEventListener('submit',async e=>{e.preventDefault();const f=$('fo'),b=$('b');$('m').hidden=true;
 if(!f.checkValidity()){f.reportValidity();return}
 if(!$('z').value){decir('Elige al menos un municipio.');abrir(true);$('zq').focus();return}
 if(!$('i').value){decir('Elige al menos un idioma en el que atiendes.');$('idi').firstElementChild.focus();return}
 b.disabled=true;b.textContent='Enviando…';
 try{
  const p=await ANTIBOT.resolver($('e').value);
  const r=await fetch('/api/profesionales',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:$('n').value,categoria:$('s').value,zona:$('z').value,atiende:$('d').value,otro:$('s').value=='otro'?$('o').value:'',idiomas:$('i').value,contacto:$('t').value,email:$('e').value,consent:$('ok').checked,empresa_web:$('empresa_web').value,campana:src,...p})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.ok){if(j.codigo=='reto')ANTIBOT.renovar().catch(()=>{});throw Error(j.error||'')}
  window.MEDIR&&MEDIR('enviado');f.hidden=true;$('h').hidden=false;$('h').focus();
 }catch(x){b.disabled=false;b.textContent='Apuntarme';decir(x.message&&x.message.length>12&&!/fetch|network/i.test(x.message)?x.message:'No hemos podido guardar tus datos. Inténtalo de nuevo en unos minutos o escríbenos por WhatsApp.')}
});
}

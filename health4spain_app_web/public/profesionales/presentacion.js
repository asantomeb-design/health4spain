// Página /es/profesionales/presentacion. En archivo aparte para que la CSP no permita scripts en línea.
{
const $=i=>document.getElementById(i);
let src=new URLSearchParams(location.search).get('src');
try{if(src)sessionStorage.setItem('src',src);else src=sessionStorage.getItem('src')}catch{}
src=src||'directo';
const q=src=='directo'?'':'?src='+encodeURIComponent(src);
document.querySelectorAll('[data-m=plaza]').forEach(a=>a.href='/es/profesionales'+q+'#apuntarme');
$('wa').href='https://wa.me/34614404562?text='+encodeURIComponent('Hola, soy profesional y quiero saber cómo funciona Health4Spain. [origen: '+src+']');
$('hr').addEventListener('click',e=>{e.preventDefault();$('h').hidden=true;$('fo').hidden=false;$('b').disabled=false;$('b').textContent='Mándamela';ANTIBOT.renovar().catch(()=>{});$('e').focus();$('e').select()});
$('fo').addEventListener('submit',async e=>{e.preventDefault();const f=$('fo'),b=$('b');$('m').hidden=true;
 if(!f.checkValidity()){f.reportValidity();return}
 b.disabled=true;b.textContent='Enviando…';
 try{
  const p=await ANTIBOT.resolver($('e').value);
  const r=await fetch('/api/profesionales/presentacion',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:$('n').value,email:$('e').value,categoria:$('s').value,otro:$('s').value=='otro'?$('o').value.trim():'',ciudad:$('zc').value,zona:$('zc').value=='otra'?$('z').value:$('zc').selectedOptions[0].textContent,consent:$('ok').checked,empresa_web:$('empresa_web').value,campana:src,...p})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.ok){if(j.codigo=='reto')ANTIBOT.renovar().catch(()=>{});throw Error(j.error||'')}
  window.MEDIR&&MEDIR('enviado');f.hidden=true;$('hc').textContent=$('e').value.trim();$('h').hidden=false;$('h').focus();
 }catch(x){b.disabled=false;b.textContent='Mándamela';$('m').textContent=x.message&&x.message.length>12&&!/fetch|network/i.test(x.message)?x.message:'No hemos podido guardar tu petición. Inténtalo de nuevo en unos minutos o escríbenos por WhatsApp.';$('m').hidden=false}
});
}

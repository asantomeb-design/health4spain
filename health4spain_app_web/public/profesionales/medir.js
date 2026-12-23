// Cuenta visitas y botones por origen (?src=), sin cookies ni datos de la persona. Servidor: /api/profesionales/visita
window.MEDIR=(()=>{
const pagina=document.currentScript.dataset.pagina;
let src=new URLSearchParams(location.search).get('src');
try{src=src||sessionStorage.getItem('src')}catch{}
const contar=evento=>{try{fetch('/api/profesionales/visita',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({pagina,evento,src:src||'directo'})}).catch(()=>{})}catch{}};
document.addEventListener('click',e=>{const a=e.target.closest('[data-m]');if(a)contar(a.dataset.m)});
contar('visita');
return contar;
})();

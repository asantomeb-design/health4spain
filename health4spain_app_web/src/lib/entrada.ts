// 23/12/2026 (Adol: «medir todas las acciones»): saber por qué página entró quien acaba
// pidiendo ayuda, aunque llegue al formulario por el menú y no por el botón del artículo.
//
// Se guarda solo en memoria, sin cookies ni almacenamiento del navegador: dura lo que dura
// la navegación interna y se pierde al recargar. Los enlaces con ?desde= no dependen de esto.
let entrada: string | null = null;

/** Apunta la primera página de la visita, con su código de origen si lo trae. */
export function apuntarEntrada(): void {
  if (entrada !== null || typeof window === 'undefined') return;
  const desde = new URLSearchParams(window.location.search).get('desde');
  entrada = window.location.pathname + (desde ? `~${desde}` : '');
}

/** Dirección actual más `entrada=` cuando la visita empezó en otra página. */
export function paginaConEntrada(): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  if (entrada && entrada.split('~')[0] !== url.pathname) {
    url.searchParams.set('entrada', entrada.slice(0, 160));
  }
  // La columna admite 500 caracteres; el mensaje ya viaja en su propio campo.
  if (url.toString().length > 500) {
    url.searchParams.delete('mensaje');
    url.searchParams.delete('fbclid');
  }
  return url.toString().slice(0, 500);
}

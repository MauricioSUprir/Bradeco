/**
 * Scripts pequenos que rodam no <head>, antes da pintura. Moram num módulo
 * comum (sem "use client"): constante exportada de arquivo de cliente chega
 * ao servidor como referência, não como texto, e o script sairia quebrado.
 */

/**
 * Quem já escolheu os cookies ganha data-cookies="escolhidos" no <html>, e o
 * CSS esconde o aviso que veio no HTML (components/rastreio/AvisoCookies.tsx).
 */
const COOKIES_ESCOLHIDOS = `try{var c=JSON.parse(localStorage.getItem("bn:cookies:v1")||"null");if(c&&typeof c.desempenho==="boolean")document.documentElement.dataset.cookies="escolhidos"}catch(e){}`;

/**
 * Se uma foto leve do próprio site não existir (falhou no build), a <img>
 * troca sozinha para a original do Hub (data-remota). Pega o erro de qualquer
 * <img> da página, inclusive as que aparecem depois.
 */
const FOTO_RESERVA = `addEventListener("error",function(e){var t=e.target;if(t&&t.tagName==="IMG"&&t.dataset&&t.dataset.remota&&t.src!==t.dataset.remota){t.removeAttribute("srcset");t.src=t.dataset.remota}},true)`;

export const SCRIPT_CABECA = `${COOKIES_ESCOLHIDOS};${FOTO_RESERVA}`;

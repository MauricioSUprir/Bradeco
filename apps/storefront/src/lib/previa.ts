/**
 * Build de prévia (NEXT_PUBLIC_PREVIA=1): o site fica no ar para a loja ver,
 * mas fora do Google (meta noindex e robots.txt fechado).
 *
 * Desde 1º/12/2026 a Cherry é oficial: no Render a variável vale 0 e o site
 * entra no Google. `npm run build:site` gera o site oficial;
 * `npm run build:previa` continua existindo para prévias (e liga a prévia se
 * a variável não estiver definida).
 */
export const PREVIA = process.env.NEXT_PUBLIC_PREVIA === "1";

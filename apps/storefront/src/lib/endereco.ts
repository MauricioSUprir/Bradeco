/**
 * Endereço público do site da Cherry Beauty, sem barra no fim. Vem do build
 * (NEXT_PUBLIC_SITE_URL); enquanto o domínio próprio não é escolhido, o
 * padrão é o endereço do Render. Usado no link canônico, no sitemap, no
 * robots.txt e nos dados estruturados.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://cherry-beauty.onrender.com").replace(/\/+$/, "");

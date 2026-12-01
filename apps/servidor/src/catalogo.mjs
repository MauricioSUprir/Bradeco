import { readFileSync } from "node:fs";

/**
 * O catálogo publicado do site (o mesmo JSON que o site usa), lido pelo
 * servidor para saber o preço de verdade de cada SKU. O navegador nunca manda
 * preço: manda SKU e quantidade, e o valor sai daqui.
 */
export const CAMINHO_CATALOGO = new URL("../../storefront/src/lib/catalogo/dados-hub.json", import.meta.url);

/** SKU → o que o pedido precisa saber do item (preço em centavos, estoque, peso, medidas) */
export function montarCatalogo(dados) {
  const porSku = new Map();
  for (const p of dados.produtos ?? []) {
    for (const v of p.variantes ?? []) {
      if (!v.sku || !(v.precoPor > 0)) continue; // sem preço não se vende
      const variacao = v.tituloVariacao && !/^(único|unica|única)$/i.test(v.tituloVariacao) ? ` · ${v.tituloVariacao}` : "";
      porSku.set(String(v.sku), {
        sku: String(v.sku),
        slug: p.slug,
        titulo: `${p.titulo}${variacao}`,
        precoCentavos: v.precoPor,
        estoque: Math.max(0, Number(v.estoque) || 0),
        pesoG: Number(v.pesoG) > 0 ? Number(v.pesoG) : 200,
        // [altura, largura, profundidade] em cm, como o Hub manda
        medidasCm: Array.isArray(v.medidasCm) && v.medidasCm.length === 3 ? v.medidasCm.map(Number) : [10, 10, 10],
      });
    }
  }
  return { obter: (sku) => porSku.get(String(sku)), total: porSku.size };
}

export function lerCatalogo(caminho = CAMINHO_CATALOGO) {
  return montarCatalogo(JSON.parse(readFileSync(caminho, "utf8")));
}

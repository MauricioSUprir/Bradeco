import dados from "./dados-hub.json";

/**
 * true quando o catálogo publicado já traz o preço de varejo da Cherry Beauty
 * (custo × 2,0, aplicado por scripts/aplicar-preco-varejo.mjs). Enquanto o
 * custo não chega, o catálogo vem sem preço: o site mostra "Preço em breve",
 * não deixa comprar e não manda preço para o Google nem para a Meta.
 */
export const PRECOS_PUBLICADOS = (dados as { politicaPreco?: string }).politicaPreco === "custo-x2";

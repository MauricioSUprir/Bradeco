/**
 * Regra de preço da Cherry Beauty (varejo), decidida pela loja em 30/11/2026:
 *
 *     preço de venda = custo × 2,0   (markup de 2,0 sobre o custo)
 *
 * Fica num ponto só e roda FORA do navegador (na sincronização do
 * catálogo): o catálogo publicado guarda só o preço final, nunca o custo.
 * Produto sem custo conhecido sai sem preço e sem estoque (não dá para
 * comprar), em vez de herdar o preço de distribuidora.
 */
export const MARKUP_VAREJO = 2.0;
export const POLITICA_PRECO = "custo-x2";

/** provador (tester) não é vendido: "Prov", "Provador" ou "Tester" no nome, em qualquer posição */
export const ehProvador = (titulo) => /\b(prov|provador|tester)\b/i.test(String(titulo));

/** custo em centavos → preço de venda em centavos (null = sem custo válido) */
export function precoVarejo(custoCentavos) {
  if (!Number.isFinite(custoCentavos) || custoCentavos <= 0) return null;
  return Math.round(custoCentavos * MARKUP_VAREJO);
}

/** reais (como o Hub informa o custo, ex.: 20.9) → centavos inteiros */
export function reaisParaCentavos(reais) {
  const n = typeof reais === "string" ? Number(reais.replace(",", ".")) : reais;
  return Number.isFinite(n) ? Math.round(n * 100) : NaN;
}

/**
 * Aplica a regra a um catálogo (o formato de dados-hub.json).
 * `custos`: Map sku → custo em centavos; `emConferencia`: SKUs com custo
 * suspeito, que ficam fora da venda. Devolve um catálogo NOVO, com a
 * política marcada, e as listas de SKUs que ficaram sem preço.
 */
export function aplicarPrecoVarejo(catalogo, custos, emConferencia = new Set()) {
  const semCusto = [];
  const conferir = [];
  const produtos = catalogo.produtos.filter((p) => !ehProvador(p.titulo)).map((p) => ({
    ...p,
    variantes: p.variantes.map((v) => {
      // custo suspeito no Hub (scripts/skus-em-conferencia.json): fora da venda até conferir
      if (emConferencia.has(String(v.sku))) {
        conferir.push(String(v.sku));
        return { ...v, precoDe: null, precoPor: 0, estoque: 0 };
      }
      const preco = precoVarejo(custos.get(String(v.sku)));
      if (preco === null) {
        semCusto.push(String(v.sku));
        return { ...v, precoDe: null, precoPor: 0, estoque: 0 };
      }
      // sem "de/por" herdado da tabela de distribuidora: o preço é um só
      return { ...v, precoDe: null, precoPor: preco };
    }),
  }));
  return { catalogo: { ...catalogo, politicaPreco: POLITICA_PRECO, produtos }, semCusto, emConferencia: conferir };
}

/**
 * Tira todo preço do catálogo (enquanto o custo não chega): nada de preço
 * de distribuidora no site nem no repositório público.
 */
export function removerPrecos(catalogo) {
  return {
    ...catalogo,
    politicaPreco: "aguardando-custo",
    produtos: catalogo.produtos.map((p) => ({
      ...p,
      variantes: p.variantes.map((v) => ({ ...v, precoDe: null, precoPor: 0 })),
    })),
  };
}

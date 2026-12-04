/**
 * Atualização automática do catálogo da Cherry a partir do Hub.
 *
 * O catálogo novo vem pronto do robô do BeautyNow (repositório teste), que
 * baixa o Hub a cada 15 dias: produtos, marcas, fotos e estoque. Esse
 * arquivo traz o preço do Hub (tabela de distribuidora), que NUNCA vai para
 * a Cherry. Aqui cada variação fica com:
 *  - o preço de varejo que ela já tinha (custo × 2,0, calculado quando o
 *    custo foi importado do Hub); o custo em si não fica em lugar nenhum;
 *  - preço 0 e estoque 0 se for nova ou não tiver custo conhecido: fica no
 *    site sem vender até alguém importar o custo (aplicar-preco-varejo.mjs);
 *  - preço 0 e estoque 0 se estiver em conferência (skus-em-conferencia.json).
 * O estoque é sempre o do Hub.
 *
 * Sem import de propósito, para o teste rodar direto no Node.
 */

/** abaixo disso o catálogo veio pela metade: não atualiza */
export const MIN_PRODUTOS = 500;

const ehProvador = (titulo) => /\b(prov|provador|tester)\b/i.test(String(titulo));

/**
 * `anterior`: o dados-hub.json da Cherry hoje; `novo`: o do BeautyNow.
 * Devolve o catálogo novo da Cherry e o que mudou, para o resumo do robô.
 */
export function atualizarDoHub(anterior, novo, emConferencia = new Set()) {
  if (!Array.isArray(novo?.produtos) || novo.produtos.length < MIN_PRODUTOS) {
    throw new Error(`catálogo do Hub pequeno demais (${novo?.produtos?.length ?? 0} produtos): não atualizei`);
  }
  const precoAtual = new Map();
  for (const p of anterior.produtos ?? []) {
    for (const v of p.variantes ?? []) {
      if (v.precoPor > 0) precoAtual.set(String(v.sku), v.precoPor);
    }
  }
  const skusAntes = new Set((anterior.produtos ?? []).flatMap((p) => (p.variantes ?? []).map((v) => String(v.sku))));
  const semCusto = [];
  const novos = [];
  const produtos = novo.produtos
    .filter((p) => !ehProvador(p.titulo))
    .map((p) => ({
      ...p,
      variantes: p.variantes.map((v) => {
        const sku = String(v.sku);
        if (!skusAntes.has(sku)) novos.push(sku);
        if (emConferencia.has(sku)) return { ...v, precoDe: null, precoPor: 0, estoque: 0 };
        const preco = precoAtual.get(sku);
        if (!preco) {
          semCusto.push(sku);
          return { ...v, precoDe: null, precoPor: 0, estoque: 0 };
        }
        return { ...v, precoDe: null, precoPor: preco };
      }),
    }));
  const skusDepois = new Set(produtos.flatMap((p) => p.variantes.map((v) => String(v.sku))));
  const sairam = [...skusAntes].filter((s) => !skusDepois.has(s));
  return {
    catalogo: { ...novo, politicaPreco: "custo-x2", produtos },
    semCusto,
    novos,
    sairam,
  };
}

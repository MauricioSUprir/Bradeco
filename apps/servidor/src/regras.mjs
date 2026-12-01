import { readFileSync } from "node:fs";

/**
 * Regras comerciais da Cherry, do mesmo arquivo que o site lê
 * (apps/storefront/src/lib/regras-venda.json): 3% no Pix, até 3x sem juros
 * com parcela mínima de R$ 30, frete grátis acima de R$ 199. Centavos.
 */
export const CAMINHO_REGRAS = new URL("../../storefront/src/lib/regras-venda.json", import.meta.url);

export function lerRegras(caminho = CAMINHO_REGRAS) {
  const r = JSON.parse(readFileSync(caminho, "utf8"));
  return {
    descontoPixPct: Number(r.descontoPixPct) || 0,
    maxParcelasSemJuros: Math.max(1, Number(r.maxParcelasSemJuros) || 1),
    parcelaMinimaCentavos: Number(r.parcelaMinimaCentavos) || 0,
    freteGratisAPartirCentavos: Number(r.freteGratisAPartirCentavos) || 0,
    pedidoMinimoCentavos: Number(r.pedidoMinimoCentavos) || 0,
  };
}

export const FORMAS = ["pix", "cartao"];

/** frete grátis: a opção mais barata sai de graça quando o subtotal passa do limite */
export function aplicarFreteGratis(opcoes, subtotalCentavos, regras) {
  const gratis = regras.freteGratisAPartirCentavos > 0 && subtotalCentavos >= regras.freteGratisAPartirCentavos;
  if (!gratis || opcoes.length === 0) return opcoes.map((o) => ({ ...o, gratis: false }));
  const maisBarata = opcoes.reduce((a, b) => (b.valorCentavos < a.valorCentavos ? b : a));
  return opcoes.map((o) => (o.id === maisBarata.id ? { ...o, valorCentavos: 0, gratis: true } : { ...o, gratis: false }));
}

/** o total do pedido, calculado aqui e só aqui */
export function calcularResumo({ subtotalCentavos, freteCentavos, forma, regras }) {
  const descontoPixCentavos = forma === "pix" ? Math.round((subtotalCentavos * regras.descontoPixPct) / 100) : 0;
  const totalCentavos = subtotalCentavos - descontoPixCentavos + freteCentavos;
  const parcelasMax =
    forma === "cartao" && regras.parcelaMinimaCentavos > 0
      ? Math.max(1, Math.min(regras.maxParcelasSemJuros, Math.floor(totalCentavos / regras.parcelaMinimaCentavos)))
      : 1;
  return { subtotalCentavos, descontoPixCentavos, freteCentavos, totalCentavos, parcelasMax };
}

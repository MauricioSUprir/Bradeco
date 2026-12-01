/**
 * Regras de preço — CLAUDE.md: preços sempre em centavos (inteiro).
 * Formatação apenas na borda de apresentação.
 */

import regras from "./regras-venda.json";
import { VENDAS_ABERTAS } from "./vendas";

/**
 * Regras comerciais da Cherry (decididas em 1º/12/2026), em regras-venda.json,
 * o mesmo arquivo que o servidor usa para calcular o total: 3% no Pix, até 3x
 * sem juros (parcela mínima R$ 30) e frete grátis acima de R$ 199.
 *
 * As telas só anunciam as condições quando as compras estiverem abertas
 * (VENDAS_ABERTAS): antes disso, "no Pix" e "x sem juros" seriam promessa de
 * uma compra que ainda não dá para fazer. A faixa do topo avisa que vêm aí.
 */
export const REGRAS_VENDA = {
  descontoPixPct: regras.descontoPixPct,
  maxParcelasSemJuros: regras.maxParcelasSemJuros,
  parcelaMinimaCentavos: regras.parcelaMinimaCentavos,
  freteGratisAPartirCentavos: regras.freteGratisAPartirCentavos,
  pedidoMinimoCentavos: regras.pedidoMinimoCentavos,
} as const;

export const DESCONTO_PIX_PCT = VENDAS_ABERTAS ? REGRAS_VENDA.descontoPixPct : 0;
export const MAX_PARCELAS = VENDAS_ABERTAS ? REGRAS_VENDA.maxParcelasSemJuros : 1;
/** true quando a loja tem desconto no Pix (as linhas "no Pix" só aparecem assim) */
export const TEM_DESCONTO_PIX = DESCONTO_PIX_PCT > 0;
export const PARCELA_MINIMA_CENTAVOS = REGRAS_VENDA.parcelaMinimaCentavos;
export const PEDIDO_MINIMO_CENTAVOS = REGRAS_VENDA.pedidoMinimoCentavos;
/** frete grátis a partir deste subtotal (0 = sem frete grátis); só anunciado com as vendas abertas */
export const FRETE_GRATIS_CENTAVOS = VENDAS_ABERTAS ? REGRAS_VENDA.freteGratisAPartirCentavos : 0;
// faixa de brinde: 0 = desligada (o brinde acima de R$ 250 era da BeautyNow)
export const FAIXA_BRINDE_CENTAVOS = 0;

export function formatarPreco(centavos: number): string {
  return (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function precoPix(centavos: number): number {
  return Math.round(centavos * (1 - DESCONTO_PIX_PCT / 100));
}

export function parcelamento(centavos: number): { vezes: number; valor: number } {
  let vezes = Math.min(MAX_PARCELAS, Math.floor(centavos / PARCELA_MINIMA_CENTAVOS));
  if (vezes < 1) vezes = 1;
  return { vezes, valor: Math.round(centavos / vezes) };
}

export function percentualDesconto(precoDe: number, precoPor: number): number {
  return Math.round(((precoDe - precoPor) / precoDe) * 100);
}

/**
 * Meios de pagamento mostrados no rodapé (Pix e cartão; sem boleto, decisão
 * da loja). Vazio enquanto as compras estão fechadas: o rodapé esconde o bloco.
 */
export const MEIOS_PAGAMENTO: string[] = VENDAS_ABERTAS ? ["Pix", "Cartão de crédito"] : [];

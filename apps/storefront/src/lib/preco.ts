/**
 * Regras de preço — CLAUDE.md: preços sempre em centavos (inteiro).
 * Formatação apenas na borda de apresentação.
 */

// Cherry Beauty: o pagamento ainda vai ser definido pela loja. Até lá, nada
// de desconto no Pix nem de parcelamento anunciado (os 5% e os 6x eram regras
// da BeautyNow). Quando a loja definir, é só mudar aqui: as telas ligam sozinhas.
export const DESCONTO_PIX_PCT = 0;
export const MAX_PARCELAS = 1;
/** true quando a loja tem desconto no Pix (as linhas "no Pix" só aparecem assim) */
export const TEM_DESCONTO_PIX = DESCONTO_PIX_PCT > 0;
export const PARCELA_MINIMA_CENTAVOS = 3000; // R$ 30,00
// pedido mínimo desligado a pedido do Mauricio (20/08) — qualquer valor finaliza
export const PEDIDO_MINIMO_CENTAVOS = 0;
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
 * Meios de pagamento mostrados no rodapé. Vazio enquanto a Cherry Beauty não
 * define o pagamento (o rodapé esconde o bloco): os da BeautyNow não valem aqui.
 */
export const MEIOS_PAGAMENTO: string[] = [];

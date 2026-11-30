/**
 * Compras abertas? Só quando o pagamento de verdade estiver ligado
 * (NEXT_PUBLIC_VENDAS_ABERTAS=1 no build, depois do plano de pagamento
 * aprovado e testado — docs/plano-vendas.md).
 *
 * Fechado, o site mostra preço e deixa montar a sacola, mas o fechamento de
 * compra só avisa que as compras abrem em breve: nada de pedido de
 * demonstração nem código Pix de mentira (o modo demonstração herdado da
 * BeautyNow mostrava um).
 */
export const VENDAS_ABERTAS = process.env.NEXT_PUBLIC_VENDAS_ABERTAS === "1";

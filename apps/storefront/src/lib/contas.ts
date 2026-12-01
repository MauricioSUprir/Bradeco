/**
 * Conta de cliente (entrar com código por e-mail, "Meus pedidos", painel da
 * loja) só existe com o servidor de verdade: e-mail chegando de fato e
 * pedido guardado no banco. Abre junto com as compras.
 *
 * Fechada, o site não oferece "Entrar": o modo de demonstração herdado da
 * BeautyNow mostrava o código na tela e guardava a "conta" só no navegador,
 * o que num site oficial confunde quem compra.
 */
import { SERVIDOR_URL } from "./servidor";
import { VENDAS_ABERTAS } from "./vendas";

export const CONTAS_ABERTAS = VENDAS_ABERTAS && SERVIDOR_URL.length > 0;

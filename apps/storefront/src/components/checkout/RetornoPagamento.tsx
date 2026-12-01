"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { copy } from "@/lib/copy";
import { formatarPreco } from "@/lib/preco";
import { useCarrinho } from "@/lib/carrinho/contexto";
import { conferirPedido, situacaoDoPedido, type SituacaoPedido } from "@/lib/vendas-api";

const t = copy.cherry.retorno;
const INTERVALO_MS = 5_000;
const LIMITE_MS = 10 * 60_000;

/**
 * Volta do Mercado Pago. Pede ao servidor para conferir o pagamento (o aviso
 * do Mercado Pago pode demorar) e acompanha a situação até virar "pago".
 * Pago: limpa a sacola. A página só mostra o que o servidor diz.
 */
export function RetornoPagamento() {
  const params = useSearchParams();
  const carrinho = useCarrinho();
  const numero = params.get("pedido") ?? "";
  const token = params.get("t") ?? "";
  const pagamentoId = params.get("payment_id") ?? params.get("collection_id") ?? "";
  const falhou = params.get("situacao") === "falhou";
  const [situacao, setSituacao] = useState<SituacaoPedido | null>(null);
  const [naoAchou, setNaoAchou] = useState(false);

  useEffect(() => {
    if (!numero || !token) {
      setNaoAchou(true);
      return;
    }
    let vivo = true;
    const inicio = Date.now();
    let espera: ReturnType<typeof setTimeout>;
    const olhar = async (primeira: boolean) => {
      const r = primeira ? await conferirPedido(numero, token, pagamentoId) : await situacaoDoPedido(numero, token);
      if (!vivo) return;
      if (!r.ok) {
        if (primeira) setNaoAchou(true);
        return;
      }
      setSituacao(r.dados);
      if (r.dados.status === "aguardando_pagamento" && !falhou && Date.now() - inicio < LIMITE_MS) {
        espera = setTimeout(() => void olhar(false), INTERVALO_MS);
      }
    };
    void olhar(true);
    return () => {
      vivo = false;
      clearTimeout(espera);
    };
  }, [numero, token, pagamentoId, falhou]);

  const pago = situacao?.status === "pago";
  useEffect(() => {
    if (pago && carrinho.itens.length > 0) carrinho.limpar();
  }, [pago, carrinho]);

  let titulo: string = t.conferindo;
  let texto: string = "";
  if (naoAchou) titulo = t.naoEncontrado;
  else if (pago) [titulo, texto] = [t.pago(situacao!.primeiroNome), t.pagoTexto];
  else if (situacao?.status === "divergente") [titulo, texto] = [t.divergente, t.divergenteTexto];
  else if (falhou) [titulo, texto] = [t.falhou, t.falhouTexto];
  else if (situacao) [titulo, texto] = [t.aguardando, t.aguardandoTexto];

  return (
    <div className="container-bn max-w-2xl py-12 md:py-16">
      {situacao && <p className="text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-vinho">{t.numero(situacao.numero)}</p>}
      <h1 className="titulo-cherry mt-2 text-[clamp(2rem,5vw,3rem)] text-cacau" aria-live="polite">
        {titulo}
      </h1>
      {texto && <p className="mt-3 text-[1.0625rem] text-grafite">{texto}</p>}

      {situacao && (
        <div className="mt-8 rounded-[28px] bg-white p-6">
          <ul className="flex flex-col gap-2 text-[0.9375rem]">
            {situacao.itens.map((i, k) => (
              <li key={k} className="flex justify-between gap-3">
                <span className="text-cacau">
                  {i.quantidade}× {i.titulo}
                </span>
                <span className="num shrink-0 text-cacau">{formatarPreco(i.precoCentavos * i.quantidade)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-cacau/10 pt-3 font-bold text-cacau">
            <span>{copy.cherry.checkout.total}</span>
            <span className="num">{formatarPreco(situacao.resumo.totalCentavos)}</span>
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {falhou && !pago && (
          <Link href="/checkout" className="inline-flex h-12 items-center rounded-full bg-vinho px-7 font-bold text-white hover:bg-vinho-escuro">
            {t.tentar}
          </Link>
        )}
        <Link href="/" className="inline-flex h-12 items-center rounded-full border-2 border-vinho px-7 font-bold text-vinho hover:bg-rosa">
          {t.continuar}
        </Link>
      </div>
    </div>
  );
}

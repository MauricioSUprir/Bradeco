"use client";

/**
 * Gate de preço — mostra o conteúdo (preço/compra) só quando pode: na
 * Cherry Beauty (varejo), quando o preço de varejo já foi publicado; nas
 * lojas de preço fechado, quando o CNPJ do navegador está aprovado. No lugar do preço aparece o convite para
 * o cadastro profissional. No BeautyNow `liberado` é sempre true e o gate
 * é transparente.
 *
 * `comLink=false` para uso DENTRO de um <Link> (ex.: CardProduto) — HTML não
 * permite link dentro de link, então ali o convite é só texto e o clique do
 * card leva à PDP, onde o botão com link aparece.
 */
import Link from "next/link";
import { copy } from "@/lib/copy";
import { useB2B } from "@/lib/b2b/contexto";
import { PRECOS_PUBLICADOS } from "@/lib/catalogo/politica-preco";

export function PrecoProtegido({
  children,
  comLink = true,
  compacto = false,
  oculto = false,
}: {
  children: React.ReactNode;
  comLink?: boolean;
  compacto?: boolean;
  /** travado, não mostra nada (ex.: botão de compra do card — o convite já aparece no preço) */
  oculto?: boolean;
}) {
  const { liberado, status } = useB2B();
  if (liberado) return <>{children}</>;
  if (oculto) return null;

  // loja de varejo ainda sem preço publicado (aguardando o custo do Hub)
  if (!PRECOS_PUBLICADOS) {
    return comLink ? (
      <div className="rounded-[8px] bg-roxo-claro p-4">
        <p className="text-[0.9375rem] font-semibold text-roxo">{copy.preco.emBreve}</p>
        <p className="mt-1 text-[0.875rem] text-grafite">{copy.preco.emBreveTexto}</p>
      </div>
    ) : (
      <p className={`font-medium text-roxo ${compacto ? "text-[0.8125rem]" : "text-[0.9375rem]"}`}>{copy.preco.emBreve}</p>
    );
  }

  const texto =
    status === "pendente"
      ? copy.b2b.aguardandoAprovacao
      : status === "recusado"
        ? copy.b2b.recusado
        : copy.b2b.liberarPrecos;

  if (!comLink) {
    return (
      <p
        className={`flex items-center gap-1.5 font-medium text-roxo ${
          compacto ? "text-[0.8125rem]" : "text-[0.9375rem]"
        }`}
      >
        <span aria-hidden="true">🔒</span> {texto}
      </p>
    );
  }

  return (
    <div className="rounded-[8px] bg-roxo-claro p-4">
      <p className="flex items-center gap-2 text-[0.9375rem] font-semibold text-roxo-escuro">
        <span aria-hidden="true">🔒</span> {copy.b2b.precoFechado}
      </p>
      <p className="mt-1 text-[0.875rem] text-grafite">{texto}</p>
      {status !== "pendente" && (
        <>
          <Link
            href="/profissional"
            className="mt-3 inline-flex h-11 items-center rounded-[40px] bg-roxo px-5 text-[0.875rem] font-semibold text-white hover:bg-roxo-escuro"
          >
            {copy.b2b.paginaTitulo} →
          </Link>
        </>
      )}
      {status === "pendente" && (
        <Link
          href="/profissional"
          className="mt-3 inline-flex h-11 items-center rounded-[40px] border border-roxo px-5 text-[0.875rem] font-semibold text-roxo hover:bg-white"
        >
          {copy.b2b.statusTitulo} →
        </Link>
      )}
    </div>
  );
}

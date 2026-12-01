"use client";

import Link from "next/link";
import { copy } from "@/lib/copy";
import { notaMedia, obterMarca, temEstoque } from "@/lib/catalogo/consultas";
import { corDoProduto } from "@/lib/catalogo/secoes";
import { fotoNoBranco } from "@/lib/catalogo/fotos";
import { useProdutoAjustado } from "@/lib/catalogo/useProdutoAjustado";
import type { Produto } from "@/lib/catalogo/tipos";
import { TEM_DESCONTO_PIX, formatarPreco, parcelamento, percentualDesconto, precoPix } from "@/lib/preco";
import { useCarrinho } from "@/lib/carrinho/contexto";
import { PrecoProtegido } from "@/components/b2b/PrecoProtegido";
import { BotaoFavorito } from "./BotaoFavorito";
import { ImagemProduto } from "./ImagemProduto";
import { NotaEstrelas } from "./NotaEstrelas";

/** URL da página do produto — locais (criados no admin) usam a rota client /p */
export function urlProduto(produto: Produto): string {
  return produto.local ? `/p/?slug=${produto.slug}` : `/produto/${produto.slug}`;
}

/**
 * Card de produto da Cherry (1º/12/2026): a foto fica dentro de um arco (o
 * topo redondo da cereja) pintado com a cor da seção do produto, e o fundo
 * branco da foto some no "multiply". Embaixo: MARCA pequena em vinho, nome em
 * duas linhas, preço na serifa da marca e o botão redondo de sacola.
 *
 * Dois links para a mesma página: o da foto sai do Tab (tabIndex -1, oculto
 * do leitor de tela) e o do nome é o principal. O coração e o botão ficam
 * fora dos links (botão dentro de link é HTML inválido). Produto com mais de
 * uma opção leva à página dele em vez de adicionar uma opção às cegas. Com
 * preço fechado (LOJA.precoFechado) preço e botão só aparecem com o CNPJ
 * aprovado (PrecoProtegido). Após a hidratação aplica os ajustes do admin.
 *
 * `deitado` (loja 3D no celular): a foto vai para o lado do texto.
 */
export function CardProduto({
  produto: produtoBase,
  prioridade = false,
  abrirSacola = true,
  deitado = false,
}: {
  produto: Produto;
  /** cards da primeira dobra: a foto carrega na frente, sem esperar o scroll */
  prioridade?: boolean;
  /** false: o Adicionar não abre a gaveta da sacola (na loja 3D o produto vai para a cesta) */
  abrirSacola?: boolean;
  /** a foto ao lado do texto (card da loja 3D no celular) */
  deitado?: boolean;
}) {
  const ajustado = useProdutoAjustado(produtoBase);
  const carrinho = useCarrinho();
  if (ajustado === null) return null;
  const produto = ajustado;

  const marca = obterMarca(produto.marca);
  const variante = produto.variantes.find((v) => v.estoque > 0) ?? produto.variantes[0];
  const { media, total } = notaMedia(produto);
  const disponivel = temEstoque(produto);
  const temOpcoes = produto.variantes.length > 1;
  const desconto =
    variante.precoDe && variante.precoDe > variante.precoPor
      ? percentualDesconto(variante.precoDe, variante.precoPor)
      : null;
  const parcela = parcelamento(variante.precoPor);
  const alt = `${marca?.nome ?? ""} ${produto.titulo} ${variante.tituloVariacao}`.trim();
  const url = urlProduto(produto);
  const cor = corDoProduto(produto.categorias);
  // foto com fundo cinza, colorido ou de ambiente não some no "multiply":
  // entra recortada, como um cartão branco dentro do arco
  const recortada = !fotoNoBranco(produto);

  return (
    <article className={`revelar group relative flex w-full ${deitado ? "flex-row gap-3 rounded-[24px] bg-white p-3" : "flex-col"}`}>
      {/* foto no arco da cor da seção */}
      <div
        className={`relative shrink-0 overflow-hidden ${deitado ? "w-[92px] rounded-[18px]" : "arco"}`}
        style={{ background: cor }}
      >
        <Link href={url} tabIndex={-1} aria-hidden="true" className={`block ${deitado ? "p-2" : "px-[11%] pb-[9%] pt-[13%]"}`}>
          <div
            className={`transition-transform duration-300 ease-out group-hover:scale-[1.05] ${
              recortada ? "overflow-hidden rounded-[18px]" : "foto-sobre-cor"
            } ${disponivel ? "" : "opacity-50 grayscale"}`}
          >
            <ImagemProduto produto={produto} alt="" prioridade={prioridade} />
          </div>
        </Link>
        {desconto !== null && disponivel && (
          <span className="num absolute bottom-3 left-3 rounded-full bg-vinho px-2.5 py-1 text-[0.75rem] font-bold leading-none text-white">
            -{desconto}%
          </span>
        )}
        {!disponivel && !deitado && (
          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cacau/85 px-3 py-1 text-[0.75rem] font-semibold text-white">
            {variante.precoPor > 0 ? copy.card.esgotado : copy.card.emBreve}
          </span>
        )}
        {!deitado && (
          <div className="absolute bottom-2.5 right-2.5 z-10">
            <BotaoFavorito slug={produto.slug} />
          </div>
        )}
      </div>

      <div className={`flex grow flex-col ${deitado ? "min-w-0 pr-8" : "mt-3.5 px-1"}`}>
        <span className="text-[0.6875rem] font-bold uppercase leading-tight tracking-[0.12em] text-vinho">
          {marca?.nome}
          {produto.lancamento && <span className="ml-2 rounded-full bg-rosa px-2 py-0.5 tracking-normal normal-case">{copy.card.lancamento}</span>}
        </span>
        <Link href={url} className="mt-1 rounded-[6px] after:absolute after:inset-0 after:content-[''] focus-visible:outline-offset-4">
          <h3 className="line-clamp-2 min-h-[2.7em] text-[0.9375rem] font-medium leading-[1.35] text-cacau group-hover:text-vinho">
            {produto.titulo}
          </h3>
        </Link>

        <div className="mt-1 flex min-h-[1.125rem] items-center gap-2 text-[0.75rem] text-cinza">
          {disponivel && temOpcoes && (
            <span className="num">
              {produto.variantes.length} {copy.card.opcoes}
            </span>
          )}
          {/* nota só com ≥ 3 avaliações — docs/03 */}
          {total >= 3 && (
            <span className="inline-flex items-center gap-1">
              <NotaEstrelas nota={media} tamanho={12} />
              <span className="sr-only">{copy.card.nota(media.toFixed(1).replace(".", ","))}</span>
              <span className="num">({total})</span>
            </span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          {disponivel ? (
            <PrecoProtegido comLink={false} compacto>
              <div className="min-w-0">
                {variante.precoDe && variante.precoDe > variante.precoPor && (
                  <s className="num block text-[0.75rem] text-cinza">
                    {copy.card.de} {formatarPreco(variante.precoDe)}
                  </s>
                )}
                {TEM_DESCONTO_PIX ? (
                  <>
                    <p className="num titulo-cherry text-[1.25rem] text-cacau">
                      {formatarPreco(precoPix(variante.precoPor))}{" "}
                      <span className="font-texto text-[0.75rem] font-semibold tracking-normal">{copy.card.noPix}</span>
                    </p>
                    <p className="num text-[0.75rem] text-grafite">
                      {copy.card.ouNoCartao(formatarPreco(variante.precoPor))}
                      {parcela.vezes > 1 && (
                        <>
                          {" "}
                          {copy.card.ate} {parcela.vezes}x {copy.card.semJuros}
                        </>
                      )}
                    </p>
                  </>
                ) : (
                  <p className="num titulo-cherry text-[1.25rem] text-cacau">{formatarPreco(variante.precoPor)}</p>
                )}
              </div>
            </PrecoProtegido>
          ) : (
            <p className="text-[0.8125rem] text-cinza">{copy.pdp.aviseMe}</p>
          )}

          {disponivel && (
            <PrecoProtegido comLink={false} compacto oculto>
              {temOpcoes ? (
                <Link
                  href={url}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-cacau/20 bg-white text-cacau transition-colors hover:border-vinho hover:bg-vinho hover:text-white"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3 8 H13 M9 4 L13 8 L9 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => carrinho.adicionar(produto.slug, variante.sku, 1, abrirSacola)}
                  aria-label={`${copy.card.adicionar} ${alt}`}
                  className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-vinho text-white transition-colors hover:bg-vinho-escuro"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                    <path d="M3.5 6 H14.5 L13.6 15.2 a1.5 1.5 0 0 1 -1.5 1.3 H5.9 a1.5 1.5 0 0 1 -1.5 -1.3 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                    <path d="M6.2 6 V5 a2.8 2.8 0 0 1 5.6 0 V6" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </button>
              )}
            </PrecoProtegido>
          )}
        </div>
      </div>
      {deitado && (
        <div className="absolute right-2 top-2 z-10">
          <BotaoFavorito slug={produto.slug} />
        </div>
      )}
    </article>
  );
}

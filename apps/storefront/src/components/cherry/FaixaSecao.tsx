import type { Produto } from "@/lib/catalogo/tipos";
import { CardPorSlug } from "@/components/produto/CardPorSlug";
import { ItemPrateleira, Prateleira } from "@/components/home/Prateleira";
import { TituloSecao } from "@/components/home/TituloSecao";
import { ProdutosLocaisDestaque } from "@/components/produto/ProdutosLocaisDestaque";

/**
 * Prateleira de produtos (carrossel ou grade). Com `cor`, vira uma faixa de
 * ponta a ponta na cor da seção; sem cor, fica no creme da página. Os cards
 * vão só pelo slug (CardPorSlug): a página não carrega o produto inteiro.
 */
export function FaixaSecao({
  id,
  sobre,
  titulo,
  link,
  produtos,
  cor,
  comLocais = false,
  grade = false,
}: {
  id: string;
  sobre: string;
  titulo: string;
  link?: string;
  produtos: Produto[];
  cor?: string;
  /** inclui na frente os produtos criados no painel admin (só no navegador) */
  comLocais?: boolean;
  /** em grade (várias fileiras) em vez de carrossel */
  grade?: boolean;
}) {
  if (produtos.length < 4) return null;
  return (
    <section
      aria-labelledby={id}
      className={cor ? "mt-20 py-14 md:mt-28 md:py-20" : "pt-20 md:pt-28"}
      style={cor ? { background: `color-mix(in srgb, ${cor} 55%, #FFF8F1)` } : undefined}
    >
      <div className="container-bn">
        <TituloSecao id={id} sobre={sobre} link={link}>
          {titulo}
        </TituloSecao>
        <div className="mt-8">
          {grade ? (
            <ul aria-label={titulo} className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
              {produtos.map((p) => (
                <li key={p.slug} className="flex">
                  <CardPorSlug slug={p.slug} />
                </li>
              ))}
            </ul>
          ) : (
            <Prateleira rotulo={titulo}>
              {comLocais && <ProdutosLocaisDestaque emPrateleira />}
              {produtos.map((p) => (
                <ItemPrateleira key={p.slug}>
                  <CardPorSlug slug={p.slug} />
                </ItemPrateleira>
              ))}
            </Prateleira>
          )}
        </div>
      </div>
    </section>
  );
}

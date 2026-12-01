import type { Produto } from "@/lib/catalogo/tipos";
import { CardProduto } from "@/components/produto/CardProduto";
import { ItemPrateleira, Prateleira } from "@/components/home/Prateleira";
import { TituloSecao } from "@/components/home/TituloSecao";
import { ProdutosLocaisDestaque } from "@/components/produto/ProdutosLocaisDestaque";

/**
 * Prateleira de produtos. Com `cor`, vira uma faixa de ponta a ponta na cor
 * da seção (e os cards ganham fundo creme por cima dela); sem cor, fica no
 * creme da página.
 */
export function FaixaSecao({
  id,
  sobre,
  titulo,
  link,
  produtos,
  cor,
  comLocais = false,
}: {
  id: string;
  sobre: string;
  titulo: string;
  link?: string;
  produtos: Produto[];
  cor?: string;
  /** inclui na frente os produtos criados no painel admin (só no navegador) */
  comLocais?: boolean;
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
          <Prateleira rotulo={titulo}>
            {comLocais && <ProdutosLocaisDestaque emPrateleira />}
            {produtos.map((p) => (
              <ItemPrateleira key={p.slug}>
                <CardProduto produto={p} />
              </ItemPrateleira>
            ))}
          </Prateleira>
        </div>
      </div>
    </section>
  );
}

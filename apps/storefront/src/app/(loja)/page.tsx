import type { Metadata } from "next";
import { copy } from "@/lib/copy";
import { produtos, produtosDoTom, produtosPorCategoria, produtosPorMarca, marcas } from "@/lib/catalogo/consultas";
import { MENU_SECOES, filhasDe, obterSecao } from "@/lib/catalogo/secoes";
import { TONS } from "@/lib/catalogo/tons";
import { variados, vitrinavel } from "@/lib/catalogo/vitrine";
import type { Produto } from "@/lib/catalogo/tipos";
import { CarrosselBanners } from "@/components/home/CarrosselBanners";
import { CapaCherry } from "@/components/cherry/CapaCherry";
import { BolhasSecoes, type Bolha } from "@/components/cherry/BolhasSecoes";
import { EncontreSeuTom } from "@/components/cherry/EncontreSeuTom";
import { DuoEditorial } from "@/components/cherry/DuoEditorial";
import { FaixaSecao } from "@/components/cherry/FaixaSecao";
import { NuvemMarcas } from "@/components/cherry/NuvemMarcas";
import { Convite3D } from "@/components/cherry/Convite3D";
import { PorQueCherry } from "@/components/cherry/PorQueCherry";
import { LOJA } from "@/lib/loja";

// URL canônica da home (cada loja já tem o próprio domínio no metadataBase)
export const metadata: Metadata = { alternates: { canonical: "./" } };

const t = copy.cherry;
const POR_PRATELEIRA = 10;
const daSecao = (slug: string) => produtosPorCategoria(slug).filter(vitrinavel);

/**
 * Home da Cherry (1º/12/2026), em ritmo de revista: capa com o mote, as
 * seções em bolhas, a seleção da casa, "Encontre seu tom", faixas coloridas
 * por seção, cabelo e pele em dois cartões, o convite para a loja 3D, as
 * marcas em nuvem e os motivos para comprar aqui.
 *
 * Tudo sai do catálogo real: vitrine só com produto com foto, estoque e
 * preço; bloco sem produto suficiente não aparece.
 */
export default function Home() {
  // um produto aparece uma vez só na home: cada bloco escolhe entre os que sobraram
  const usados = new Set<string>();
  const pega = (lista: Produto[], n: number): Produto[] => {
    const escolhidos = variados(lista.filter((p) => !usados.has(p.slug)), n);
    for (const p of escolhidos) usados.add(p.slug);
    return escolhidos;
  };
  const primeiro = (slug: string): Produto | undefined => pega(daSecao(slug), 1)[0];

  const vitrine = produtos.filter(vitrinavel);
  const totalMarcas = new Set(vitrine.map((p) => p.marca)).size;

  // capa: boca, rosto, olhos e pele, como a peça da marca
  const capa = ["labios", "rosto", "olhos", "skincare"].map(primeiro).filter((p): p is Produto => Boolean(p));

  const bolhas: Bolha[] = MENU_SECOES.map((slug) => {
    const s = obterSecao(slug)!;
    const total = produtosPorCategoria(slug).length;
    return { slug, nome: s.nome, cor: s.cor, total, foto: primeiro(slug) };
  }).filter((b) => b.total > 0);

  const tons = TONS.map((tom) => ({ ...tom, total: produtosDoTom(tom.slug).filter(vitrinavel).length })).filter((tom) => tom.total >= 3);

  const labios = pega(daSecao("labios"), POR_PRATELEIRA);
  const rosto = pega(daSecao("rosto"), POR_PRATELEIRA);
  const olhos = pega(daSecao("olhos"), POR_PRATELEIRA);

  const cabelo = obterSecao("cabelos")!;
  const pele = obterSecao("skincare")!;
  const cartoes = [
    {
      ...t.duo.cabelo,
      href: "/categoria/cabelos",
      cor: cabelo.cor,
      atalhos: filhasDe("cabelos").map((s) => ({ nome: s.nome, href: `/categoria/${s.slug}` })),
      fotos: pega(daSecao("cabelos"), 3),
    },
    {
      ...t.duo.pele,
      href: "/categoria/skincare",
      cor: pele.cor,
      atalhos: ["skincare", "corpo-e-banho", "perfumaria"].map((s) => ({ nome: obterSecao(s)!.nome, href: `/categoria/${s}` })),
      fotos: [primeiro("skincare"), primeiro("corpo-e-banho"), primeiro("perfumaria")].filter((p): p is Produto => Boolean(p)),
    },
  ];

  // seleção da casa: um pouco de cada seção que não tem faixa própria
  const selecao = pega(
    ["cabelos", "skincare", "corpo-e-banho", "perfumaria", "unhas", "acessorios", "labios", "rosto"].flatMap((s) =>
      variados(daSecao(s).filter((p) => !usados.has(p.slug)), 2)
    ),
    POR_PRATELEIRA
  );

  const nuvem = marcas
    .map((m) => ({ slug: m.slug, nome: m.nome, total: produtosPorMarca(m.slug).filter(vitrinavel).length }))
    .filter((m) => m.total > 0);

  return (
    <>
      <CapaCherry produtos={capa.length >= 4 ? capa : variados(vitrine, 4)} totalProdutos={vitrine.length} totalMarcas={totalMarcas} />
      {/* banners do lojista (painel admin), quando houver */}
      <CarrosselBanners />
      <BolhasSecoes bolhas={bolhas} />
      <FaixaSecao id="titulo-selecao" sobre={t.selecao.sobre} titulo={t.selecao.titulo} produtos={selecao} comLocais />
      <EncontreSeuTom tons={tons} />
      <FaixaSecao
        id="titulo-labios"
        sobre={t.faixas.labios.sobre}
        titulo={t.faixas.labios.titulo}
        link="/categoria/labios"
        produtos={labios}
        cor={obterSecao("labios")!.cor}
      />
      <DuoEditorial cartoes={cartoes} />
      <FaixaSecao
        id="titulo-rosto"
        sobre={t.faixas.rosto.sobre}
        titulo={t.faixas.rosto.titulo}
        link="/categoria/rosto"
        produtos={rosto}
      />
      {LOJA.loja3d && <Convite3D />}
      <FaixaSecao
        id="titulo-olhos"
        sobre={t.faixas.olhos.sobre}
        titulo={t.faixas.olhos.titulo}
        link="/categoria/olhos"
        produtos={olhos}
        cor={obterSecao("olhos")!.cor}
      />
      <NuvemMarcas marcas={nuvem} />
      <PorQueCherry />
    </>
  );
}

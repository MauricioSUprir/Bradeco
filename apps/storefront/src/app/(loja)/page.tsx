import type { Metadata } from "next";
import { copy } from "@/lib/copy";
import { produtos, produtosDoTom, produtosPorCategoria, produtosPorMarca, marcas } from "@/lib/catalogo/consultas";
import { MENU_SECOES, filhasDe, obterSecao } from "@/lib/catalogo/secoes";
import { TONS } from "@/lib/catalogo/tons";
import { precoVitrine, variados, vitrinavel } from "@/lib/catalogo/vitrine";
import { formatarPreco } from "@/lib/preco";
import { PRECOS_PUBLICADOS } from "@/lib/catalogo/politica-preco";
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
import { VitrineToda } from "@/components/cherry/VitrineToda";
import { Adiado } from "@/components/efeitos/Adiado";
import { LOJA } from "@/lib/loja";

// URL canônica da home (cada loja já tem o próprio domínio no metadataBase)
export const metadata: Metadata = { alternates: { canonical: "./" } };

const t = copy.cherry;
const POR_PRATELEIRA = 16;
const POR_PRATELEIRA_MENOR = 12;
const NA_GRADE = 15;
const daSecao = (slug: string) => produtosPorCategoria(slug).filter(vitrinavel);

/**
 * Home da Cherry (1º/12/2026), em ritmo de revista: capa com o mote, as
 * seções em bolhas (com o "a partir de"), a seleção da casa em grade,
 * "Encontre seu tom", uma prateleira por seção (faixas coloridas alternadas),
 * cabelo e pele em dois cartões, o convite para a loja 3D, as marcas em
 * nuvem, a loja inteira em grade com "Ver mais" e os motivos para comprar aqui.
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
    const precos = daSecao(slug).map(precoVitrine).filter((v) => v > 0);
    const aPartirDe = PRECOS_PUBLICADOS && precos.length ? formatarPreco(Math.min(...precos)) : undefined;
    return { slug, nome: s.nome, cor: s.cor, total, foto: primeiro(slug), aPartirDe };
  }).filter((b) => b.total > 0);

  const tons = TONS.map((tom) => ({ ...tom, total: produtosDoTom(tom.slug).filter(vitrinavel).length })).filter((tom) => tom.total >= 3);

  const labios = pega(daSecao("labios"), POR_PRATELEIRA);
  const rosto = pega(daSecao("rosto"), POR_PRATELEIRA);
  const olhos = pega(daSecao("olhos"), POR_PRATELEIRA);
  const cabelos = pega(daSecao("cabelos"), POR_PRATELEIRA);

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

  // prateleiras das outras seções (cada uma só aparece com 4 produtos ou mais)
  const outras = (
    [
      ["skincare", t.faixas.skincare, false],
      ["corpo-e-banho", t.faixas.corpo, true],
      ["perfumaria", t.faixas.perfumes, false],
      ["acessorios", t.faixas.acessorios, true],
      ["maquinas-e-aparadores", t.faixas.maquinas, false],
      ["beleza", t.faixas.bemEstar, true],
    ] as const
  ).map(([slug, textos, comCor]) => ({ slug, textos, cor: comCor ? obterSecao(slug)?.cor : undefined, lista: pega(daSecao(slug), POR_PRATELEIRA_MENOR) }));

  // seleção da casa (em grade, logo no começo): um pouco de cada seção
  const selecao = pega(
    ["labios", "rosto", "olhos", "cabelos", "skincare", "corpo-e-banho", "perfumaria", "unhas", "acessorios"].flatMap((s) =>
      variados(daSecao(s).filter((p) => !usados.has(p.slug)), 3)
    ),
    NA_GRADE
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
      <FaixaSecao id="titulo-selecao" sobre={t.selecao.sobre} titulo={t.selecao.titulo} produtos={selecao} grade />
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
      <FaixaSecao
        id="titulo-cabelo"
        sobre={t.faixas.cabelo.sobre}
        titulo={t.faixas.cabelo.titulo}
        link="/categoria/cabelos"
        produtos={cabelos}
        cor={obterSecao("cabelos")!.cor}
        comLocais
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
      {outras.map((o) => (
        <FaixaSecao
          key={o.slug}
          id={`titulo-${o.slug}`}
          sobre={o.textos.sobre}
          titulo={o.textos.titulo}
          link={`/categoria/${o.slug}`}
          produtos={o.lista}
          cor={o.cor}
        />
      ))}
      <NuvemMarcas marcas={nuvem} />
      <Adiado altura="1600px">
        <VitrineToda excluir={[...usados]} />
      </Adiado>
      <PorQueCherry />
    </>
  );
}

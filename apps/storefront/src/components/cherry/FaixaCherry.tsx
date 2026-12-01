import { copy } from "@/lib/copy";
import { VENDAS_ABERTAS } from "@/lib/vendas";
import { REGRAS_VENDA, formatarPreco } from "@/lib/preco";
import { produtos } from "@/lib/catalogo/consultas";
import { SimboloCereja } from "@/components/marca/SimboloCereja";

const t = copy.cherry.faixa;

/**
 * Faixa vinho do topo, com os avisos da loja correndo devagar, separados por
 * cerejinhas. Para quem pede menos movimento, fica parada. A lista vai
 * duplicada para a volta não ter emenda; a cópia é escondida do leitor de tela.
 * Os números saem do catálogo (produto com foto e estoque).
 */
export function FaixaCherry() {
  const vitrine = produtos.filter((p) => (p.imagens?.length ?? 0) > 0 && p.variantes.some((v) => v.estoque > 0));
  const totalMarcas = new Set(vitrine.map((p) => p.marca)).size;
  const avisos = [
    ...(VENDAS_ABERTAS
      ? []
      : [
          t.comprasEmBreve,
          t.condicoesEmBreve(
            REGRAS_VENDA.descontoPixPct,
            REGRAS_VENDA.maxParcelasSemJuros,
            formatarPreco(REGRAS_VENDA.freteGratisAPartirCentavos).replace(",00", "")
          ),
        ]),
    t.originais,
    t.catalogo(vitrine.length, totalMarcas),
    t.loja3d,
    t.ra,
  ];
  const lista = (copia: boolean) => (
    <ul aria-hidden={copia || undefined} className="flex shrink-0 items-center">
      {avisos.map((a) => (
        <li key={a} className="flex items-center gap-5 whitespace-nowrap pr-5">
          <SimboloCereja altura={13} cor="#F3DCE2" />
          <span>{a}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div role="region" aria-label={t.rotulo} className="overflow-hidden bg-vinho text-creme">
      <div className="faixa-corre flex w-max py-2 text-[0.75rem] font-semibold tracking-[0.03em] md:text-[0.8125rem]">
        {lista(false)}
        {lista(true)}
      </div>
    </div>
  );
}

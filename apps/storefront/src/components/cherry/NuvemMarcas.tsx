import Link from "next/link";
import { copy } from "@/lib/copy";
import { TituloSecao } from "@/components/home/TituloSecao";

const t = copy.cherry.marcas;

/**
 * As marcas em nuvem: o nome de cada uma na serifa macia, maior quanto mais
 * produto ela tem, alternando vinho e cacau. Tudo link, tudo navegável.
 */
export function NuvemMarcas({ marcas }: { marcas: { slug: string; nome: string; total: number }[] }) {
  if (marcas.length === 0) return null;
  const max = Math.max(...marcas.map((m) => m.total));
  const min = Math.min(...marcas.map((m) => m.total));
  // tamanho pela raiz do total: a maior não engole as pequenas
  const tamanho = (n: number) => {
    const f = max === min ? 1 : (Math.sqrt(n) - Math.sqrt(min)) / (Math.sqrt(max) - Math.sqrt(min));
    return 1.05 + f * 1.75; // rem
  };
  // embaralha de um jeito fixo (sem sorteio): grandes e pequenas misturadas
  const ordem = [...marcas].sort((a, b) => b.total - a.total);
  const misturadas = ordem.map((_, i) => ordem[i % 2 === 0 ? i / 2 : ordem.length - 1 - (i - 1) / 2]);
  return (
    <section aria-labelledby="titulo-marcas" className="container-bn pt-20 md:pt-28">
      <TituloSecao id="titulo-marcas" sobre={t.sobre} link="/marcas" centro>
        {t.titulo}
      </TituloSecao>
      <ul className="mx-auto mt-10 flex max-w-[1080px] flex-wrap items-baseline justify-center gap-x-5 gap-y-3 md:gap-x-7">
        {misturadas.map((m, i) => (
          <li key={m.slug}>
            <Link
              href={`/marca/${m.slug}`}
              className={`titulo-cherry inline-block rounded-[8px] leading-tight transition-colors hover:text-chiclete ${i % 3 === 1 ? "text-vinho" : "text-cacau"}`}
              style={{ fontSize: `${tamanho(m.total).toFixed(2)}rem` }}
            >
              {m.nome}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

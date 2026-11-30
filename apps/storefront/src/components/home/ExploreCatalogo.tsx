import Link from "next/link";
import { copy } from "@/lib/copy";
import type { Produto } from "@/lib/catalogo/tipos";

const t = copy.home.capa;

export type CardCategoria = { slug: string; rotulo: string; total: number; fotos: Produto[] };

/**
 * "Explore o catálogo" — os três cards grandes da aplicação web do manual
 * (Pele, Maquiagem, Cabelos). No lugar das fotos de banco, cada card monta
 * uma composição com produtos reais da categoria, num fundo escuro com o
 * nome em Unbounded embaixo, como no mockup.
 */
export function ExploreCatalogo({ cards }: { cards: CardCategoria[] }) {
  if (cards.length === 0) return null;
  return (
    <section aria-labelledby="titulo-explore" className="bg-superficie py-10 md:py-14">
      <div className="container-bn">
        <h2 id="titulo-explore" className="font-titulo text-[clamp(1.5rem,2.6vw,2.125rem)] font-medium leading-tight text-tinta">
          {t.exploreTitulo}
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-3 md:gap-4">
          {cards.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/categoria/${c.slug}`}
                className="group relative flex h-[168px] overflow-hidden rounded-[10px] bg-[#1c1c1c] sm:h-[240px] md:h-[280px]"
              >
                <span aria-hidden="true" className="absolute inset-0 flex items-start justify-end gap-1 p-4 pr-3">
                  {c.fotos.slice(0, 3).map((p, i) => (
                    // eslint-disable-next-line @next/next/no-img-element -- site estático, foto do catálogo
                    <img
                      key={p.slug}
                      src={p.imagens![0]}
                      alt=""
                      loading="lazy"
                      width={160}
                      height={160}
                      className={`aspect-square w-[34%] rounded-[8px] bg-white object-contain p-1.5 transition-transform duration-300 group-hover:-translate-y-1 ${
                        i === 1 ? "mt-6" : i === 2 ? "mt-12" : ""
                      }`}
                    />
                  ))}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent"
                />
                <span className="relative mt-auto flex w-full items-end justify-between gap-3 p-4 md:p-5">
                  <span className="font-titulo text-[1.5rem] font-medium leading-none text-white md:text-[1.75rem]">
                    {c.rotulo}
                  </span>
                  <span className="dado-tecnico text-[0.8125rem] text-[#e6e6e3]">{t.produtosNaCategoria(c.total)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

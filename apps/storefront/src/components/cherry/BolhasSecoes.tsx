import Link from "next/link";
import { copy } from "@/lib/copy";
import type { Produto } from "@/lib/catalogo/tipos";
import { TituloSecao } from "@/components/home/TituloSecao";
import { fotoPrincipal } from "@/lib/catalogo/fotos";

const t = copy.cherry.bolhas;

export interface Bolha {
  slug: string;
  nome: string;
  cor: string;
  total: number;
  foto?: Produto;
  /** menor preço da seção, já formatado ("R$ 9,90"); sem preço publicado, nada */
  aPartirDe?: string;
}

/**
 * As seções da loja em bolhas redondas, cada uma na sua cor e com um produto
 * dela dentro. No celular deslizam de lado; no computador ficam em duas
 * fileiras centradas.
 */
export function BolhasSecoes({ bolhas }: { bolhas: Bolha[] }) {
  return (
    <section id="secoes" aria-labelledby="titulo-bolhas" className="scroll-mt-40 pt-20 md:pt-28">
      <div className="container-bn">
        <TituloSecao id="titulo-bolhas" sobre={t.sobre} centro>
          {t.titulo}
        </TituloSecao>
      </div>
      <div className="scroll-sem-barra mt-10 overflow-x-auto md:overflow-visible">
        <ul className="flex w-max snap-x snap-mandatory gap-4 px-4 md:mx-auto md:w-auto md:max-w-[1120px] md:flex-wrap md:justify-center md:gap-x-6 md:gap-y-9 md:px-6">
          {bolhas.map((b, i) => (
            <li key={b.slug} className="w-[112px] shrink-0 snap-start sm:w-[132px] lg:w-[148px]">
              <Link href={`/categoria/${b.slug}`} className="group flex flex-col items-center gap-3 rounded-[24px] text-center">
                <span
                  className="relative block aspect-square w-full overflow-hidden rounded-full transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:-rotate-3"
                  style={{ background: b.cor }}
                >
                  {b.foto?.imagens?.[0] && (
                    <span className="foto-sobre-cor absolute inset-[15%] transition-transform duration-300 group-hover:scale-110">
                      {/* eslint-disable-next-line @next/next/no-img-element -- site estático, foto do catálogo */}
                      <img
                        {...fotoPrincipal(b.foto)}
                        sizes="150px"
                        alt=""
                        width={160}
                        height={160}
                        loading={i < 4 ? "eager" : "lazy"}
                        className="h-full w-full bg-white object-contain"
                      />
                    </span>
                  )}
                </span>
                <span className="titulo-cherry text-[1.0625rem] leading-tight text-cacau group-hover:text-vinho md:text-[1.1875rem]">
                  {b.nome}
                </span>
                {b.aPartirDe && (
                  <span className="num -mt-2 text-[0.8125rem] font-semibold text-vinho">{t.aPartirDe(b.aPartirDe)}</span>
                )}
                <span className="num -mt-2.5 text-[0.75rem] text-cinza">{t.produtos(b.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

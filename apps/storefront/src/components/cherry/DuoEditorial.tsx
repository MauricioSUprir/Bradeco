import Link from "next/link";
import type { Produto } from "@/lib/catalogo/tipos";
import { SimboloCereja } from "@/components/marca/SimboloCereja";
import { fotoPrincipal } from "@/lib/catalogo/fotos";

export interface CartaoEditorial {
  sobre: string;
  titulo: string;
  texto: string;
  cta: string;
  href: string;
  cor: string;
  atalhos: { nome: string; href: string }[];
  fotos: Produto[];
}

/**
 * Dois cartões grandes lado a lado (cabelo e pele), cada um na cor da sua
 * seção: título, atalhos para as partes da seção e três produtos em círculos
 * que se sobrepõem.
 */
export function DuoEditorial({ cartoes }: { cartoes: CartaoEditorial[] }) {
  return (
    <section className="container-bn pt-20 md:pt-28">
      <div className="grid gap-5 lg:grid-cols-2">
        {cartoes.map((c, k) => (
          <article
            key={c.href}
            aria-labelledby={`titulo-duo-${k}`}
            className="relative flex min-h-[440px] flex-col overflow-hidden rounded-[40px] px-7 pb-8 pt-9 md:px-10"
            style={{ background: c.cor }}
          >
            <p className="inline-flex items-center gap-2 text-[0.75rem] font-bold uppercase tracking-[0.14em] text-vinho">
              <SimboloCereja altura={14} />
              {c.sobre}
            </p>
            <h2 id={`titulo-duo-${k}`} className="titulo-cherry mt-2 max-w-[13ch] text-[clamp(2rem,3.6vw,3rem)] text-cacau">
              {c.titulo}
            </h2>
            <p className="mt-3 max-w-[30ch] text-[1rem] leading-relaxed text-cacau/85">{c.texto}</p>
            <ul className="mt-5 flex flex-wrap gap-2 sm:max-w-[58%]">
              {c.atalhos.map((a) => (
                <li key={a.href}>
                  <Link href={a.href} className="inline-flex h-9 items-center rounded-full bg-white/80 px-3.5 text-[0.8125rem] font-semibold text-cacau hover:bg-white">
                    {a.nome}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={c.href}
              className="mt-auto inline-flex h-12 items-center gap-2 self-start rounded-full bg-cacau px-6 text-[0.9375rem] font-bold text-white transition-colors hover:bg-vinho"
            >
              {c.cta} <span aria-hidden="true">→</span>
            </Link>
            {/* três produtos em círculos brancos, sobrepostos no canto */}
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-6 -right-6 hidden h-[300px] w-[300px] sm:block">
              {c.fotos.slice(0, 3).map((p, i) => {
                const pos = ["right-[18%] top-0 w-[52%]", "right-0 bottom-[14%] w-[46%]", "left-0 bottom-0 w-[44%]"][i];
                return (
                  <span key={p.slug} className={`absolute aspect-square overflow-hidden rounded-full bg-white/70 ${pos}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- site estático, foto do catálogo */}
                    <img {...fotoPrincipal(p)} sizes="160px" alt="" loading="lazy" width={180} height={180} className="absolute inset-[14%] h-[72%] w-[72%] object-contain mix-blend-multiply" />
                  </span>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

import Link from "next/link";
import { copy } from "@/lib/copy";
import type { Tom } from "@/lib/catalogo/tons";
import { SimboloCereja } from "@/components/marca/SimboloCereja";

const t = copy.cherry.tom;

/** Faixa rosa com as famílias de cor de batom em amostras redondas. */
export function EncontreSeuTom({ tons }: { tons: (Tom & { total: number })[] }) {
  if (tons.length < 3) return null;
  return (
    <section aria-labelledby="titulo-tom" className="container-bn pt-20 md:pt-28">
      <div className="grid gap-10 rounded-[40px] bg-rosa px-6 py-10 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)] md:items-center md:px-12 md:py-14">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 text-[0.75rem] font-bold uppercase tracking-[0.14em] text-vinho">
            <SimboloCereja altura={14} />
            {t.sobre}
          </p>
          <h2 id="titulo-tom" className="titulo-cherry text-[clamp(2.25rem,4.5vw,3.5rem)] text-cacau">
            {t.titulo}
          </h2>
          <p className="mt-3 max-w-[32ch] text-[1rem] leading-relaxed text-cacau/85">{t.texto}</p>
        </div>
        <ul className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-6">
          {tons.map((tom) => (
            <li key={tom.slug}>
              <Link href={`/tom/${tom.slug}`} className="group flex flex-col items-center gap-2.5 rounded-[20px] py-1 text-center">
                <span
                  aria-hidden="true"
                  className="amostra-tom block aspect-square w-[72px] rounded-full transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105 md:w-[84px]"
                  style={{ backgroundColor: tom.cor }}
                />
                <span className="text-[0.9375rem] font-bold text-cacau group-hover:text-vinho">{tom.nome}</span>
                <span className="num -mt-2 text-[0.75rem] text-cacau/70">{t.opcoes(tom.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

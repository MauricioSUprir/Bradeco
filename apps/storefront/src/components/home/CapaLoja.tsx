import Link from "next/link";
import { copy } from "@/lib/copy";
import type { Produto } from "@/lib/catalogo/tipos";

const t = copy.home.capa;

/**
 * Capa da home com o mote da marca, "Beleza do seu jeito", como na peça de
 * identidade da Cherry Beauty: título em Fraunces vinho, frase em Lexend e,
 * do lado, cards brancos de produto sobre o rosa da marca.
 *
 * O título é texto de verdade (não imagem): é o H1 da home e o maior
 * elemento da primeira dobra, então já sai pintado sem esperar foto.
 */
export function CapaLoja({ produtos }: { produtos: Produto[] }) {
  const fotos = produtos.filter((p) => p.imagens?.[0]).slice(0, 4);
  return (
    <section aria-labelledby="titulo-capa" className="container-bn pt-4 md:pt-8">
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-12">
        <div className="py-4 md:py-10">
          <h1
            id="titulo-capa"
            className="font-titulo text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.03em] text-roxo"
          >
            {t.titulo}
          </h1>
          <p className="mt-4 text-[1.1875rem] leading-snug text-tinta md:text-[1.375rem]">{t.texto}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/categorias"
              className="inline-flex h-12 items-center rounded-[14px] bg-roxo px-7 text-[1rem] font-semibold text-white hover:bg-roxo-escuro"
            >
              {t.ctaPrincipal}
            </Link>
            <Link
              href="/marcas"
              className="inline-flex h-12 items-center rounded-[14px] border border-roxo px-7 text-[1rem] font-semibold text-roxo hover:bg-roxo-claro"
            >
              {t.ctaSecundario}
            </Link>
          </div>
        </div>
        <ul
          aria-label={t.vitrine}
          className="grid grid-cols-2 gap-3 rounded-[24px] bg-roxo-claro p-4 sm:gap-4 sm:p-6"
        >
          {fotos.map((p, i) => (
            <li key={p.slug} className={i % 2 === 1 ? "translate-y-4" : ""}>
              <Link
                href={`/produto/${p.slug}`}
                className="block rounded-[16px] border border-linha bg-white p-3 transition-transform hover:-translate-y-0.5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- site estático, foto do catálogo */}
                <img
                  src={p.imagens![0]}
                  alt={p.titulo}
                  width={260}
                  height={260}
                  loading={i < 2 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : undefined}
                  className="aspect-square w-full object-contain"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

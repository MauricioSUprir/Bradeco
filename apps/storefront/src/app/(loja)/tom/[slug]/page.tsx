import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { copy } from "@/lib/copy";
import { produtosDoTom } from "@/lib/catalogo/consultas";
import { TONS, obterTom } from "@/lib/catalogo/tons";
import { GradeFiltrada } from "@/components/catalogo/GradeFiltrada";
import { GradeCarregando } from "@/components/catalogo/GradeCarregando";
import { Breadcrumb } from "@/components/layout/Breadcrumb";

const t = copy.cherry.tom;

export function generateStaticParams() {
  return TONS.map((tom) => ({ slug: tom.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tom = obterTom(slug);
  if (!tom) return {};
  return {
    title: t.paginaTitulo(tom.nome),
    description: t.paginaTexto(tom.nome),
    alternates: { canonical: `tom/${slug}` },
  };
}

/** Lábios de uma família de cor, com as outras cores logo em cima para trocar. */
export default async function PaginaTom({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tom = obterTom(slug);
  if (!tom) notFound();
  const produtos = produtosDoTom(tom.slug);

  const slugs = produtos.map((p) => p.slug);
  return (
    <div className="container-bn py-6">
      <Breadcrumb itens={[{ rotulo: "Lábios", href: "/categoria/labios" }, { rotulo: tom.nome }]} />
      <section className="mt-3 flex flex-col gap-6 rounded-[32px] bg-rosa px-6 py-8 md:flex-row md:items-center md:justify-between md:px-10">
        <div className="flex items-center gap-5">
          <span aria-hidden="true" className="amostra-tom h-20 w-20 shrink-0 rounded-full md:h-24 md:w-24" style={{ backgroundColor: tom.cor }} />
          <div>
            <h1 className="titulo-cherry text-[clamp(2.25rem,5vw,3.5rem)] text-cacau">{t.paginaTitulo(tom.nome)}</h1>
            <p className="mt-2 text-[1rem] text-cacau/80">{copy.cherry.categoria.produtos(produtos.length)}</p>
          </div>
        </div>
        <nav aria-label={t.titulo}>
          <ul className="flex flex-wrap gap-2">
            {TONS.filter((o) => o.slug !== tom.slug).map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/tom/${o.slug}`}
                  className="flex h-10 items-center gap-2 rounded-full bg-white px-3.5 text-[0.875rem] font-semibold text-cacau hover:ring-2 hover:ring-vinho"
                >
                  <span aria-hidden="true" className="amostra-tom h-4 w-4 rounded-full" style={{ backgroundColor: o.cor }} />
                  {o.nome}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
      <div className="mt-8">
        <Suspense fallback={<GradeCarregando slugs={slugs} />}>
          <GradeFiltrada slugs={slugs} />
        </Suspense>
      </div>
    </div>
  );
}

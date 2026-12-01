import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { copy } from "@/lib/copy";
import { todasCategorias, obterCategoria, produtosPorCategoria } from "@/lib/catalogo/consultas";
import { filhasDe, obterSecao } from "@/lib/catalogo/secoes";
import { variados } from "@/lib/catalogo/vitrine";
import type { CategoriaSlug } from "@/lib/catalogo/tipos";
import { GradeFiltrada } from "@/components/catalogo/GradeFiltrada";
import { GradeCarregando } from "@/components/catalogo/GradeCarregando";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { fotoPrincipal } from "@/lib/catalogo/fotos";

export function generateStaticParams() {
  return todasCategorias.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categoria = obterCategoria(slug as CategoriaSlug);
  if (!categoria) return {};
  return {
    title: categoria.nome,
    description: categoria.descricao,
    alternates: { canonical: `categoria/${slug}` },
  };
}

/**
 * Página de categoria/seção: topo na cor da seção, com o título grande, três
 * produtos em círculos e as partes da seção em pílulas (Lábios, Olhos,
 * Rosto... dentro de Maquiagem; lavar, tratar, finalizar, colorir no Cabelo).
 */
export default async function PaginaCategoria({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const categoria = obterCategoria(slug as CategoriaSlug);
  if (!categoria) notFound();
  const produtos = produtosPorCategoria(categoria.slug);
  const secao = obterSecao(categoria.slug);
  const cor = secao?.cor ?? "#F3DCE2";
  // a família da seção: a mãe e as irmãs (ou as filhas, se é a mãe)
  const mae = secao?.regra ? obterSecao(secao.mae) : secao;
  const familia = mae ? [mae, ...filhasDe(mae.slug)] : [];
  const trilha = secao?.regra && mae ? [{ rotulo: mae.nome, href: `/categoria/${mae.slug}` }] : [];
  const fotos = variados(produtos, 3);

  const slugs = produtos.map((p) => p.slug);
  return (
    <div className="container-bn py-6">
      <Breadcrumb itens={[...trilha, { rotulo: categoria.nome }]} />
      <section className="relative mt-3 overflow-hidden rounded-[32px] px-6 py-9 md:px-10 md:py-12" style={{ background: cor }}>
        <div className="relative z-10 max-w-[620px]">
          <h1 className="titulo-cherry text-[clamp(2.5rem,6vw,4.5rem)] text-cacau">{categoria.nome}</h1>
          <p className="mt-3 max-w-[48ch] text-[1.0625rem] leading-relaxed text-cacau/85">{categoria.descricao}</p>
          <p className="num mt-2 text-[0.875rem] font-semibold text-cacau/85">{copy.cherry.categoria.produtos(produtos.length)}</p>
          {familia.length > 1 && (
            <nav aria-label={categoria.nome} className="mt-6">
              <ul className="flex flex-wrap gap-2">
                {familia.map((s) => {
                  const atual = s.slug === categoria.slug;
                  return (
                    <li key={s.slug}>
                      <Link
                        href={`/categoria/${s.slug}`}
                        aria-current={atual ? "page" : undefined}
                        className={`inline-flex h-10 items-center rounded-full px-4 text-[0.875rem] font-semibold transition-colors ${
                          atual ? "bg-cacau text-white" : "bg-white/75 text-cacau hover:bg-white"
                        }`}
                      >
                        {s.slug === mae?.slug ? copy.cherry.categoria.tudo(s.nome) : s.nome}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>
        {/* três produtos da seção em círculos, de enfeite (sem transform no
            invólucro: ele isolaria o "multiply" e o branco da foto voltaria) */}
        <div aria-hidden="true" className="pointer-events-none absolute -right-8 top-1/2 -mt-[140px] hidden h-[280px] w-[380px] lg:block">
          {fotos.map((p, i) => {
            const pos = ["right-[34%] top-0 w-[44%]", "right-[6%] top-[16%] w-[40%]", "right-[26%] bottom-[-6%] w-[36%]"][i];
            return (
              <span key={p.slug} className={`absolute aspect-square overflow-hidden rounded-full bg-white/60 ${pos}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- site estático, foto do catálogo */}
                <img {...fotoPrincipal(p)} sizes="170px" alt="" width={170} height={170} className="absolute inset-[14%] h-[72%] w-[72%] object-contain mix-blend-multiply" />
              </span>
            );
          })}
        </div>
      </section>
      <div className="mt-8">
        <Suspense fallback={<GradeCarregando slugs={slugs} />}>
          <GradeFiltrada slugs={slugs} categoria={categoria.slug} />
        </Suspense>
      </div>
    </div>
  );
}

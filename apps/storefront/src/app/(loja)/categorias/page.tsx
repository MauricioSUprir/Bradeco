import type { Metadata } from "next";
import Link from "next/link";
import { LOJA } from "@/lib/loja";
import { copy } from "@/lib/copy";
import { produtosPorCategoria } from "@/lib/catalogo/consultas";
import { MENU_SECOES, filhasDe, obterSecao, type Secao } from "@/lib/catalogo/secoes";
import { variados } from "@/lib/catalogo/vitrine";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { fotoPrincipal } from "@/lib/catalogo/fotos";

export const metadata: Metadata = {
  title: "Seções",
  description: `Compre por seção na ${LOJA.nome}: lábios, olhos, rosto, cabelo, skincare e mais.`,
};

const t = copy.cherry;

/** Todas as seções da Cherry em cartões coloridos, cada um com as suas partes. */
export default function PaginaCategorias() {
  const lista = MENU_SECOES.map((slug) => obterSecao(slug))
    .filter((s): s is Secao => Boolean(s))
    .map((s) => {
      const produtos = produtosPorCategoria(s.slug);
      return { ...s, total: produtos.length, foto: variados(produtos, 1)[0], filhas: filhasDe(s.slug) };
    })
    .filter((s) => s.total > 0);

  return (
    <div className="container-bn py-6">
      <Breadcrumb itens={[{ rotulo: t.topo.todasSecoes }]} />
      <h1 className="titulo-cherry mt-3 text-[clamp(2.5rem,6vw,4.5rem)] text-vinho">{t.topo.todasSecoes}</h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lista.map((s, i) => (
          <li key={s.slug} className="relative flex min-h-[220px] flex-col overflow-hidden rounded-[32px] p-6" style={{ background: s.cor }}>
            <Link href={`/categoria/${s.slug}`} className="titulo-cherry max-w-[60%] text-[2rem] text-cacau after:absolute after:inset-0 after:content-[''] hover:text-vinho">
              {s.nome}
            </Link>
            <span className="num mt-1 text-[0.875rem] font-semibold text-cacau/70">{t.categoria.produtos(s.total)}</span>
            {s.filhas.length > 0 && (
              <ul className="relative z-10 mt-auto flex max-w-[70%] flex-wrap gap-1.5 pt-4">
                {s.filhas.map((f) => (
                  <li key={f.slug}>
                    <Link href={`/categoria/${f.slug}`} className="inline-flex h-8 items-center rounded-full bg-white/75 px-3 text-[0.8125rem] font-semibold text-cacau hover:bg-white">
                      {f.nome}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {s.foto?.imagens?.[0] && (
              <span aria-hidden="true" className="absolute -bottom-6 -right-6 aspect-square w-[46%] overflow-hidden rounded-full bg-white/60">
                {/* eslint-disable-next-line @next/next/no-img-element -- site estático, foto do catálogo */}
                <img {...fotoPrincipal(s.foto)} sizes="180px" alt="" loading={i < 3 ? "eager" : "lazy"} width={180} height={180} className="absolute inset-[14%] h-[72%] w-[72%] object-contain mix-blend-multiply" />
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

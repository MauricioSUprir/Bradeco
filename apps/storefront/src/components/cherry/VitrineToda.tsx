"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { copy } from "@/lib/copy";
import { produtos } from "@/lib/catalogo/consultas";
import { variados } from "@/lib/catalogo/vitrine";
import { CardPorSlug } from "@/components/produto/CardPorSlug";
import { TituloSecao } from "@/components/home/TituloSecao";

const t = copy.cherry.toda;

/**
 * "Mais para você descobrir": a loja inteira em grade, alternando as marcas,
 * 20 de cada vez com o botão "Ver mais". A lista é montada aqui mesmo, com o
 * catálogo que já está no navegador (igual no servidor e no navegador, então
 * não muda nada ao hidratar); a página só manda os produtos que já
 * apareceram mais acima, para não repetir.
 */
export function VitrineToda({ excluir, porVez = 20 }: { excluir: string[]; porVez?: number }) {
  const lista = useMemo(() => {
    const fora = new Set(excluir);
    const resto = produtos.filter((p) => !fora.has(p.slug));
    return variados(resto, resto.length, false);
  }, [excluir]);
  const [qtd, setQtd] = useState(porVez);
  const mostrando = Math.min(qtd, lista.length);
  if (lista.length === 0) return null;

  return (
    <section aria-labelledby="titulo-toda" className="container-bn pt-20 md:pt-28">
      <TituloSecao id="titulo-toda" sobre={t.sobre} link="/categorias">
        {t.titulo}
      </TituloSecao>
      <ul aria-label={t.titulo} className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
        {lista.slice(0, mostrando).map((p) => (
          <li key={p.slug} className="flex">
            <CardPorSlug slug={p.slug} />
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-col items-center gap-3">
        <p className="num text-[0.875rem] text-cinza" role="status">
          {t.mostrando(mostrando, lista.length)}
        </p>
        {mostrando < lista.length ? (
          <button
            type="button"
            onClick={() => setQtd((q) => q + porVez)}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-vinho px-8 text-[1rem] font-bold text-white transition-colors hover:bg-vinho-escuro"
          >
            {t.verMais(Math.min(porVez, lista.length - mostrando))}
          </button>
        ) : (
          <Link href="/categorias" className="text-[0.9375rem] font-semibold text-vinho hover:underline">
            {copy.cherry.topo.todasSecoes} →
          </Link>
        )}
      </div>
    </section>
  );
}

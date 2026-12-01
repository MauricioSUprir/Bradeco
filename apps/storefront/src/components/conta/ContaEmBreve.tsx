"use client";

import Link from "next/link";
import { copy } from "@/lib/copy";
import { useFavoritos } from "@/lib/favoritos/contexto";
import { CardPorSlug } from "@/components/produto/CardPorSlug";

const t = copy.cherry.contaEmBreve;

/**
 * "Minha conta" enquanto as compras não abrem: os favoritos (que ficam neste
 * navegador e funcionam sem conta) e o aviso de que a conta chega junto com
 * as compras. Também é o que aparece no lugar do painel da loja.
 */
export function ContaEmBreve({ titulo = t.titulo }: { titulo?: string }) {
  const { slugs } = useFavoritos();
  return (
    <div className="container-bn py-10 md:py-14">
      <h1 className="titulo-cherry text-[clamp(2.25rem,5vw,3.5rem)] text-vinho">{titulo}</h1>
      <p className="mt-3 max-w-[56ch] text-[1.0625rem] leading-relaxed text-grafite">{t.texto}</p>

      <section id="favoritos" aria-labelledby="titulo-favoritos" className="mt-12 scroll-mt-40">
        <h2 id="titulo-favoritos" className="titulo-cherry text-[1.75rem] text-cacau">
          {t.favoritos}
        </h2>
        {slugs.length === 0 ? (
          <p className="mt-3 text-[0.9375rem] text-grafite">
            {t.semFavoritos}{" "}
            <Link href="/" className="font-semibold text-vinho underline underline-offset-4">
              {t.verProdutos}
            </Link>
          </p>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {slugs.map((s) => (
              <li key={s} className="flex">
                <CardPorSlug slug={s} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

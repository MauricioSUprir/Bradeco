"use client";

import { obterProdutoBase } from "@/lib/catalogo/consultas";
import { CardProduto } from "./CardProduto";

/**
 * Card a partir só do slug. O catálogo já está no navegador, então a página
 * manda o slug (algumas letras) em vez do produto inteiro (descrição, modo de
 * uso, composição...) para cada card: com muitas vitrines, isso é o que
 * mantém a página leve.
 */
export function CardPorSlug({ slug, prioridade = false }: { slug: string; prioridade?: boolean }) {
  const produto = obterProdutoBase(slug);
  if (!produto) return null;
  return <CardProduto produto={produto} prioridade={prioridade} />;
}

/**
 * Escolhas de vitrine da Cherry (home, bolhas, capa): só entra produto com
 * foto de fundo branco, estoque e preço, e as listas alternam as marcas para não virar uma fileira
 * da mesma marca.
 */
import type { Produto } from "./tipos";
import { fotoNoBranco } from "./fotos";

/** produto que dá vitrine: tem foto e tem estoque */
export const vitrinavel = (p: Produto): boolean =>
  (p.imagens?.length ?? 0) > 0 && p.variantes.some((v) => v.estoque > 0 && v.precoPor > 0);

/** menor preço que dá para comprar (opção com estoque e preço), em centavos */
export function precoVitrine(p: Produto): number {
  const precos = p.variantes.filter((v) => v.estoque > 0 && v.precoPor > 0).map((v) => v.precoPor);
  return precos.length ? Math.min(...precos) : 0;
}

/** dá vitrine sobre as cores da Cherry: além de tudo, a foto tem fundo branco */
export const vitrinavelNaCor = (p: Produto): boolean => vitrinavel(p) && fotoNoBranco(p);

/**
 * `n` produtos alternando as marcas (um de cada, depois o segundo de cada...).
 * Dentro da marca, vai primeiro o produto com mais opções (cores, tamanhos):
 * costuma ser a linha mais procurada. `soFotoNoBranco` false aceita também
 * foto de fundo cinza ou de ambiente (o card mostra recortada).
 */
export function variados(lista: Produto[], n: number, soFotoNoBranco = true): Produto[] {
  const porMarca = new Map<string, Produto[]>();
  for (const p of lista.filter(soFotoNoBranco ? vitrinavelNaCor : vitrinavel)) {
    const fila = porMarca.get(p.marca) ?? [];
    fila.push(p);
    porMarca.set(p.marca, fila);
  }
  const filas = [...porMarca.values()]
    .map((f) => f.sort((a, b) => b.variantes.length - a.variantes.length))
    .sort((a, b) => b.length - a.length);
  const escolhidos: Produto[] = [];
  for (let rodada = 0; escolhidos.length < n && filas.some((f) => f.length > rodada); rodada++) {
    for (const fila of filas) {
      if (fila[rodada]) escolhidos.push(fila[rodada]);
      if (escolhidos.length === n) break;
    }
  }
  return escolhidos;
}

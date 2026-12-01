/**
 * Fundo da foto principal do produto. A lista das fotos SEM fundo branco é
 * gerada por scripts/fundo-das-fotos.mjs (rodar de novo quando o catálogo
 * mudar). Foto fora da lista (ou guardada no próprio site) conta como branca.
 */
import fundos from "./fotos-fundo.json";
import type { Produto } from "./tipos";

const FORA_DO_BRANCO = new Set<string>(fundos.foraDoBranco);

/** true quando a foto principal tem fundo branco (some no "multiply" sobre a cor) */
export function fotoNoBranco(produto: Produto): boolean {
  const id = produto.imagens?.[0]?.match(/\/(\d+)$/)?.[1];
  return !id || !FORA_DO_BRANCO.has(id);
}

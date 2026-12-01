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

/** fotos leves do próprio site (scripts/fotos-locais.mjs), ligadas no build */
const FOTOS_LOCAIS = process.env.NEXT_PUBLIC_FOTOS_LOCAIS === "1";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export interface AtributosFoto {
  src: string;
  srcSet?: string;
  /** a foto original do Hub: se a leve faltar, o script do <head> troca por ela */
  "data-remota"?: string;
}

/**
 * Atributos da foto PRINCIPAL do produto: a cópia leve do próprio site
 * (400 e 800 px, WebP) quando existe, senão a do Hub. Quem usa põe o `sizes`
 * do lugar onde a foto aparece.
 */
export function fotoPrincipal(produto: Produto): AtributosFoto | null {
  const url = produto.imagens?.[0];
  if (!url) return null;
  const id = url.match(/\/imagem\/(\d+)$/)?.[1];
  if (!FOTOS_LOCAIS || !id) return { src: url };
  const local = (w: number) => `${BASE}/fotos/${id}-${w}.webp`;
  return { src: local(800), srcSet: `${local(400)} 400w, ${local(800)} 800w`, "data-remota": url };
}


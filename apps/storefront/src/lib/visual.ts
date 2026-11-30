/**
 * Qual das 3 versões de visual este build monta (decidido no build, pela
 * variável NEXT_PUBLIC_VISUAL; o script `build:visuais` gera as três).
 *
 * 1 = modelo da BeautyNow com as cores da Bradeco
 * 2 = identidade própria da Bradeco (manual da marca em docs/identidade)
 * 3 = identidade a partir do JSON que a loja vai mandar (até lá, igual à 2)
 */
export type Visual = 1 | 2 | 3;

const bruto = process.env.NEXT_PUBLIC_VISUAL;
export const VISUAL: Visual = bruto === "1" ? 1 : bruto === "3" ? 3 : 2;

/** a 3 ainda não tem desenho próprio: usa a identidade da 2 */
export const IDENTIDADE_PROPRIA = VISUAL !== 1;

/**
 * Endereço de cada versão quando as três são publicadas juntas para
 * comparar: a 2 fica na raiz e as outras em subpastas.
 */
export const CAMINHO_VISUAL: Record<Visual, string> = { 1: "/v1", 2: "", 3: "/v3" };

/** a versão 3 só existe depois que o JSON chegar */
export const VISUAIS_PRONTOS: Visual[] = (process.env.NEXT_PUBLIC_VISUAIS_PRONTOS ?? "1,2")
  .split(",")
  .map((v) => Number(v.trim()))
  .filter((v): v is Visual => v === 1 || v === 2 || v === 3);

/** o seletor só aparece no build de comparação, nunca no site final */
export const MOSTRAR_SELETOR = process.env.NEXT_PUBLIC_SELETOR_VISUAL === "1";

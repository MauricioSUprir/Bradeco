/**
 * Build de prévia (NEXT_PUBLIC_PREVIA=1): o site fica no ar para a loja ver,
 * mas fora do Google (meta noindex e robots.txt fechado) até o lançamento.
 */
export const PREVIA = process.env.NEXT_PUBLIC_PREVIA === "1";

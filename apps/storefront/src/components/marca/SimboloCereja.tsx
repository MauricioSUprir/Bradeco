/**
 * Símbolo da Cherry Beauty: o "C" em forma de cereja, com o cabinho.
 * Contorno traçado sobre a peça de identidade enviada pela loja (30/11/2026):
 * a cereja com a covinha no topo onde entra o cabinho, a ponta de cima
 * cortada na diagonal e a de baixo puxando para a direita.
 * Coordenadas no quadro de 460 × 600 (exportadas para o logo usar as mesmas).
 *
 * Sempre decorativo: quem usa coloca o nome da marca em texto ao lado.
 */
export const CAMINHO_CEREJA =
  "M435 215 L388 298 A120 120 0 1 0 428 408 L452 446 C420 545 330 593 228 593 C110 593 13 500 13 378 C13 250 95 160 205 160 C248 160 280 172 300 193 C318 176 340 168 365 170 C395 172 425 190 435 215 Z";
export const CAMINHO_CABINHO = "M292 196 C 312 128, 362 60, 436 22";
export const ESPESSURA_CABINHO = 27;

export function SimboloCereja({
  altura = 24,
  cor = "#8F1239",
  className,
}: {
  altura?: number | string;
  cor?: string;
  className?: string;
}) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 460 600" height={altura} className={className}>
      <path d={CAMINHO_CEREJA} fill={cor} />
      <path d={CAMINHO_CABINHO} stroke={cor} strokeWidth={ESPESSURA_CABINHO} fill="none" strokeLinecap="round" />
    </svg>
  );
}

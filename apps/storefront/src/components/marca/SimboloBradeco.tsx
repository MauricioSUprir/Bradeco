/**
 * Símbolo da Bradeco: o duplo ângulo derivado do "A" (manual da marca).
 * O ângulo de fora segue a cor do texto (preto no claro, branco no escuro) e
 * o de dentro é sempre laranja. Desenho vetorial próprio, sem arquivo externo.
 *
 * Sempre decorativo: quem usa coloca o nome da marca em texto ao lado.
 */
export function SimboloBradeco({
  tamanho = 24,
  corFora = "currentColor",
  corDentro = "#FF761C",
  fino = false,
  className,
}: {
  tamanho?: number;
  corFora?: string;
  corDentro?: string;
  /** traço mais leve, para casar com a espessura das letras no logo */
  fino?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 100 82"
      width={tamanho}
      height={(tamanho * 82) / 100}
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="9,73 50,9 91,73" stroke={corFora} strokeWidth={fino ? 11 : 14} />
      <polyline points="29.5,73 50,41 70.5,73" stroke={corDentro} strokeWidth={fino ? 6 : 7.5} />
    </svg>
  );
}

/**
 * Símbolo da Cherry Beauty: o "C" em forma de cereja, com o cabinho (logo e
 * ícone da identidade da marca). Desenho vetorial próprio: um círculo cheio
 * com a abertura do C recortada à direita (máscara, então funciona em
 * qualquer fundo: miolo redondo + uma fenda reta, que deixa as pontas do C
 * cortadas como na letra) e o cabinho saindo do topo.
 *
 * Sempre decorativo: quem usa coloca o nome da marca em texto ao lado.
 */
export function SimboloCereja({
  altura = 24,
  cor = "#8F1239",
  className,
  style,
}: {
  altura?: number | string;
  cor?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  // ids únicos por cor: duas máscaras com o mesmo id na página se atrapalham
  const id = `cereja-${cor.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 100 110"
      height={altura}
      className={className}
      style={{ overflow: "visible", ...style }}
    >
      <defs>
        <mask id={id}>
          <rect width="100" height="110" fill="#fff" />
          <circle cx="58" cy="66" r="19" fill="#000" />
          <rect x="58" y="58" width="50" height="16" fill="#000" />
        </mask>
      </defs>
      <circle cx="48" cy="66" r="42" fill={cor} mask={`url(#${id})`} />
      <path d="M47 25 C 49 13, 58 5, 72 1" stroke={cor} strokeWidth="5.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

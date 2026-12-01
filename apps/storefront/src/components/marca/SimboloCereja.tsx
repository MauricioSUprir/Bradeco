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

/**
 * A cereja do logo (o "C" com cabinho), traçada da peça de identidade
 * (1º/12/2026). Mesmo quadro do logo: caixa x 8–158, y 6–198.
 * As formas geométricas acima continuam servindo à cereja 3D da loja.
 */
export const CAMINHO_CEREJA_LOGO =
  "M76.7 196.1C73.9 196 71.7 195.8 70.4 195.5C69.8 195.4 68.6 195.2 67.7 195C64.9 194.6 60.9 193.5 57.6 192.4C55 191.6 54.6 191.4 51.5 190.1C47 188.1 40.1 183.8 35.9 180.3C30.5 175.9 25.9 170.8 21.7 165C20 162.7 17 157.5 16 155.2C15.7 154.5 15.4 153.9 15.4 153.8C15.3 153.7 15.1 153.3 14.9 152.8C14.7 152.2 14.3 151.2 14 150.6C12.4 146.7 10.8 141.4 10.1 137.6C10 136.7 9.7 135.4 9.6 134.5C9.1 131.9 8.9 129.8 8.9 124.5C8.9 120.1 9 119.3 9.2 117.1C10.2 108.8 12.4 100.8 15.6 94.1C18.8 87.2 21.6 82.6 25.1 78.2C30 72 35.8 66.8 41.8 63C45.4 60.8 48.2 59.4 50.8 58.3C51.2 58.2 52.1 57.8 52.7 57.6C56.6 56 61.9 54.8 66.6 54.3C69 54.1 74.5 54 76.8 54.2C79 54.4 82.8 55.1 84 55.4C84.5 55.6 85.4 55.9 85.9 56C89.8 57 94.5 59.1 98 61.4C100.3 62.9 100.6 63 101 62.6C101.2 62.4 102.3 60.4 103.7 57.6C106.7 51.3 108.1 48.6 111 44.2C113.1 40.9 113.9 39.6 116.9 35.4C118.3 33.4 120.4 30.8 123.9 26.7C126.5 23.6 133.7 16.6 136.6 14.4C141.8 10.2 144.8 8.2 147.2 7.4C148.6 6.9 150.7 6.9 152.2 7.4C153.8 8 154.5 8.3 155.3 9.2C157.1 10.8 157.2 12.5 155.8 14.1C155.3 14.6 154.9 14.9 152.7 16C149.5 17.6 149.1 17.9 145.5 20.2C141.6 22.8 139.4 24.4 135.3 27.9C132.7 30.2 132.1 30.7 129.9 33.1C125 38.1 123.6 39.8 118.7 46.5C117.4 48.2 113.3 54.6 111.9 57.2C110.5 59.5 109.4 61.9 109.4 62.2C109.4 62.6 109.7 62.7 110.4 62.5C113 61.5 116.7 60.3 118.2 60C120.5 59.5 123.9 59.3 126.4 59.5C131.6 59.8 137 61.8 140.7 64.7C144.9 68 148.8 72.8 149.2 75C149.2 75.2 149.2 75.7 149.2 75.9C149 76.5 145.5 82.2 142.8 86.2C141.3 88.6 137.9 94.2 135.6 98.3C134.8 99.8 134 100.5 133.2 100.5C132.6 100.5 132.2 100.1 129.7 97.2C128.1 95.4 124.7 92.1 123.2 90.8C121.5 89.4 119 87.8 116.7 86.7C115.3 86 112.8 85.1 110.5 84.5L108.2 84L104.8 83.9C100.9 83.8 100.5 83.9 96.9 84.8C92.2 85.9 89.8 87 85.9 89.7C83 91.7 79.6 95.1 77 98.5C75.3 100.8 73 104.9 71.8 107.8C70.6 110.7 69.3 115.1 69 117.7C68.7 119.5 68.2 123.7 68.2 124.8C68.2 126.2 68.7 131.1 69 132.9C70.2 140.3 74 148.2 79 153.7C82.5 157.5 87 160.6 91.3 162.3C97.8 164.8 104.4 165.4 110.9 164C122.2 161.7 132.8 152.9 140.6 139.6C141.1 138.6 141.8 137.4 142.1 136.9C142.3 136.4 142.7 135.8 143 135.6C143.7 135 143.9 135 149.3 137.5C152.7 139.1 153.3 139.5 153.8 140.4C154 140.8 154 141.1 154 141.7C153.8 143.8 150.8 150.7 148.5 154.6C147 157 143.7 161.9 141.7 164.5C138.2 169.2 133.9 173.6 128.4 178.4C123.4 182.7 114.7 188.1 109.6 190.1C109.1 190.3 108 190.8 107.1 191.1C104.9 192 100.2 193.5 98.2 194.1C92 195.7 83.9 196.5 76.7 196.1Z ";

export function SimboloCereja({
  altura = 24,
  cor = "#8F1239",
  className,
}: {
  altura?: number | string;
  cor?: string;
  className?: string;
}) {
  // o desenho mora uma vez só na página (SpriteMarca, no layout); aqui só aponta
  return (
    <svg aria-hidden="true" focusable="false" viewBox="8 6 150 192" height={altura} className={className} fill={cor}>
      <use href={`#${ID_CEREJA}`} />
    </svg>
  );
}

export const ID_CEREJA = "marca-cereja";
export const ID_LOGO = "marca-logo";

/**
 * Os desenhos da marca (a cereja e o logo inteiro) uma vez só, escondidos, no
 * começo da página. Cada cerejinha de título e cada logo usa `<use>` para
 * apontar para cá: com dezenas deles na home, o desenho não se repete no HTML.
 * A cor vem de quem usa (fill do <svg> de fora).
 */
export function SpriteMarca({ herry }: { herry: string }) {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      <symbol id={ID_CEREJA} viewBox="8 6 150 192">
        <path d={CAMINHO_CEREJA_LOGO} fillRule="evenodd" />
      </symbol>
      <symbol id={ID_LOGO} viewBox="8 6 448 192">
        <path d={CAMINHO_CEREJA_LOGO} fillRule="evenodd" />
        <path d={herry} fillRule="evenodd" />
      </symbol>
    </svg>
  );
}

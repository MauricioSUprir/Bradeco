/**
 * Configuração da loja — o mesmo código serve duas "peles":
 *
 *  - beautynow  (padrão): consumidor final, tema roxo, preço do Hub ×1,7
 *  - be2beauty:           comunicação para o profissional da beleza, tema
 *                         azul-marinho. Desde 23/11 somente CNPJ
 *                         aprovado, preço do Hub (×1,0).
 *
 * Escolhida no build por NEXT_PUBLIC_LOJA=be2beauty. Markup do BeautyNow
 * definido pelo Mauricio em 23/08 após pesquisa de mercado: ×1,4 sobre o
 * preço do Hub (o ×1,7 anterior ficava acima dos concorrentes).
 */

export type LojaId = "beautynow" | "be2beauty" | "pulse" | "cherry";

// projeto só da Cherry Beauty: as outras lojas saíram (ficam com a agência no
// repositório antigo). Os outros nomes seguem no tipo só porque partes do
// código herdado ainda comparam com eles.
export const LOJA_ID = "cherry" as LojaId;

interface ConfigLoja {
  id: LojaId;
  nome: string;
  /** multiplicador aplicado sobre o preço do Hub (centavos) ao carregar o catálogo */
  multiplicadorPreco: number;
  /** loja voltada ao profissional (textos, cadastro de CNPJ, FAQ) */
  b2b: boolean;
  /** true = preço e compra só com CNPJ aprovado no admin */
  precoFechado: boolean;
  /** home abre com as linhas profissionais em destaque (lib/catalogo/destaques.ts) */
  vitrineProfissional: boolean;
  /** opção "Loja em 3D" no topo (só aparece no computador) */
  loja3d: boolean;
}

const CONFIGS: Record<LojaId, ConfigLoja> = {
  beautynow: {
    id: "beautynow",
    nome: "BeautyNow",
    multiplicadorPreco: 1.3,
    b2b: false,
    precoFechado: false,
    vitrineProfissional: false,
    loja3d: true,
  },
  // 23/11 (Mauricio): compra somente com CNPJ aprovado e preço do Hub (×1,0).
  // (de 16/10 a 23/11 ficou aberta a todos com ×1,3)
  be2beauty: {
    id: "be2beauty",
    nome: "Be2Beauty",
    multiplicadorPreco: 1.0,
    b2b: true,
    precoFechado: true,
    vitrineProfissional: true,
    loja3d: true,
  },
  // 3ª loja (12/09): varejo com o mesmo catálogo e preço do BeautyNow,
  // identidade visual própria — formas retas e tipografia display forte
  pulse: {
    id: "pulse",
    nome: "Pulse",
    multiplicadorPreco: 1.3,
    b2b: false,
    precoFechado: false,
    vitrineProfissional: false,
    loja3d: true,
  },
  // Cherry Beauty (30/11/2026): varejo para o consumidor final, vendido pela
  // Bradeco Distribuidora (Vinhedo/SP). O preço de venda é custo × 2,0 e já
  // chega pronto no catálogo (scripts/preco-varejo.mjs): aqui não multiplica.
  cherry: {
    id: "cherry",
    nome: "Cherry Beauty",
    multiplicadorPreco: 1,
    b2b: false,
    precoFechado: false,
    vitrineProfissional: false,
    // loja em 3D e "ver no espaço" (RA) ligados (pedido da loja, 30/11/2026)
    loja3d: true,
  },
};

export const LOJA: ConfigLoja = CONFIGS[LOJA_ID];

/** ajusta um valor em centavos pela política de preço da loja */
export function ajustarPrecoLoja(centavos: number): number {
  return Math.round(centavos * LOJA.multiplicadorPreco);
}

/**
 * "Encontre seu tom": os produtos de Lábios por família de cor, achados pelo
 * nome do produto e das opções (cor) dele. O nome da marca sai antes da
 * conta ("Ruby Rose" não é tom rosa).
 *
 * Sem import de propósito, para o teste rodar direto no Node.
 */
export interface Tom {
  slug: string;
  nome: string;
  /** cor da amostra redonda */
  cor: string;
  palavras: RegExp;
}

export const TONS: Tom[] = [
  { slug: "nude", nome: "Nude", cor: "#C9967F", palavras: /\b(nude|bege|caramel\w*|canela|cinnamon|toffee|mel|honey|baunilha|biscoito|cookie)\b/ },
  { slug: "rosa", nome: "Rosa", cor: "#E27C9C", palavras: /\b(rosa|pink|rose|rosado|chiclete|malva|mauve|hibiscus|bubble ?gum|candy)\b/ },
  { slug: "vermelho", nome: "Vermelho", cor: "#C3162F", palavras: /\b(vermelh\w*|red|cereja|cherry|scarlet|rouge|morango|strawberry)\b/ },
  { slug: "coral", nome: "Coral", cor: "#EE7A5F", palavras: /\b(coral|pessego|peach|laranja|orange|terracota|tangerina|melancia|watermelon|goiaba|guava)\b/ },
  { slug: "marrom", nome: "Marrom", cor: "#7A4A39", palavras: /\b(marrom|brown|chocolate|cafe|coffee|cacau|cocoa|mocha|choco)\b/ },
  { slug: "vinho", nome: "Vinho", cor: "#7B1638", palavras: /\b(vinho|wine|bordo|bordeaux|berry|ameixa|sangria|uva|marsala|jam|amora|plum)\b/ },
];

const MARCAS_COM_COR = /\bruby rose\b|\brose ?gold\b/g;

const normalizar = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** famílias de cor em que o produto entra (pelo nome e pelas opções) */
export function tonsDoProduto(titulo: string, opcoes: string[]): string[] {
  const texto = normalizar([titulo, ...opcoes].join(" ")).replace(MARCAS_COM_COR, " ");
  return TONS.filter((t) => t.palavras.test(texto)).map((t) => t.slug);
}

export const obterTom = (slug: string): Tom | undefined => TONS.find((t) => t.slug === slug);

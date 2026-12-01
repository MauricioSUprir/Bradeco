/**
 * Seções da Cherry: como a loja organiza o catálogo para quem compra.
 *
 * O Hub manda poucas categorias e muito grandes (Maquiagem tem mais de 800
 * produtos, Cabelos mais de 600). A Cherry abre essas categorias pelo que a
 * pessoa procura: Lábios, Olhos, Rosto; no cabelo, lavar, tratar, finalizar,
 * colorir. Cada seção tem a sua cor, que aparece no menu, nas bolhas da home,
 * no topo da página da seção e no fundo da foto do produto.
 *
 * As seções "derivadas" são achadas pelo nome do produto (regras abaixo) e
 * entram como categoria extra do produto; as outras são as próprias
 * categorias do Hub, só com nome e cor da Cherry.
 *
 * Sem import de propósito, para o teste rodar direto no Node.
 */

export interface Secao {
  slug: string;
  nome: string;
  /** frase curta da seção (topo da página e menu) */
  descricao: string;
  /** fundo pastel da seção; o texto por cima é sempre o marrom da marca */
  cor: string;
  /** categoria do Hub de onde a seção sai (derivada) ou que ela é (própria) */
  mae: string;
  /** regra pelo nome do produto; sem regra, a seção é a categoria do Hub inteira */
  regra?: RegExp;
  /** nome que bate na regra mas é de outra seção (ex.: "Base Tint" não é de lábios) */
  exceto?: RegExp;
}

/** tira acento e caixa, para as regras valerem com ou sem acento */
export const normalizarTitulo = (s: string): string =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// ordem importa dentro da mesma mãe: a primeira regra que bater leva o produto
export const SECOES: Secao[] = [
  {
    slug: "acessorios",
    nome: "Pincéis e acessórios",
    descricao: "Pincéis, esponjas, curvex, pinças e necessaires para a sua make.",
    cor: "#EADFD6",
    mae: "maquiagem",
    regra: /\b(pinc(el|eis)|esponjas?|pinca|curvex|apontador|aplicador|necessa\w*|maleta|case|kit pinc\w*|blender|puff)\b/,
  },
  {
    slug: "labios",
    nome: "Lábios",
    descricao: "Batom, gloss, tint e lápis de boca: a sua próxima cor favorita.",
    cor: "#F6B7C6",
    mae: "maquiagem",
    regra: /\b(batom|batons|lip|lips|lipgloss|gloss|labia(l|is)?|boca|lipstick|balm|tint|lapis de boca|lip ?liner|lip ?oil)\b/,
    exceto: /\b(base|foundation|skin tint|blush|cheeks?)\b/,
  },
  {
    slug: "olhos",
    nome: "Olhos",
    descricao: "Máscara de cílios, sombra, delineador, lápis e sobrancelha.",
    cor: "#D9CCF2",
    mae: "maquiagem",
    regra:
      /\b(mascara|rimel|cilios|sombras?|paleta de sombras?|eyeshadow|delineador\w*|eyeliner|eye ?pencil|eyepencil|lapis (de |para )?olhos?|lapiseira|olhos?|kajal|sobrancelhas?|brow|glitter|pigmento)\b/,
  },
  {
    slug: "rosto",
    nome: "Rosto",
    descricao: "Base, corretivo, pó, blush, iluminador e contorno.",
    cor: "#F7D3BC",
    mae: "maquiagem",
    regra:
      /\b(base|bases|corretivo|concealer|foundation|po|powder|compacto|soft silk|blush|cheeks?|iluminador|highlight(er)?|shimmer|contorno|contour|bronzer|bronzeador|primer|fixador|bruma|cc cream|bb cream|paleta|glow|skin tint|stick|serum|remover|demaquilante)\b/,
  },
  {
    slug: "shampoo-e-condicionador",
    nome: "Shampoo e condicionador",
    descricao: "Para lavar do jeito certo para o seu cabelo.",
    cor: "#F5E09A",
    mae: "cabelos",
    regra: /\b(shampoo|shampoos|condicionador|conditioner|co-?wash|low ?poo|no ?poo)\b/,
  },
  {
    slug: "coloracao",
    nome: "Coloração",
    descricao: "Coloração, tonalizante, descolorante e oxidante.",
    cor: "#F5E09A",
    mae: "cabelos",
    regra:
      /\b(coloracao|caviar color|color|tonalizante|tonalizador|descolorante|oxidante|oxi|emulsao|matizador|pinta mechas|white blond|\d{1,2}\.\d{1,2}|\d{1,2}nl)\b/,
  },
  {
    slug: "tratamento-capilar",
    nome: "Tratamento",
    descricao: "Máscara, ampola, reconstrução e cronograma capilar.",
    cor: "#F5E09A",
    mae: "cabelos",
    regra:
      /\b(mascara|masque|mask|ampola|unidose|tratamento|reconstru\w*|hidrata\w*|nutri\w*|botox|selagem|progressiva|alisante|cronograma|tonico|acidificante|ph balancer|restore|reparacao|regener|queratina|reduct|detox|scalp|protein|creme capilar|noite|kit)\b/,
  },
  {
    slug: "finalizacao",
    nome: "Finalização",
    descricao: "Leave-in, creme de pentear, óleo, spray e protetor térmico.",
    cor: "#F5E09A",
    mae: "cabelos",
    regra:
      /\b(leave|pentear|spray|mousse|gel|geleia|pomada|finaliza\w*|protetor|termico|fluido|oleos?|oil|serum|pontas|ativador\w*|gelatina|gommage|texturiza\w*|cera|bruma|blindagem|cc cream|iluminador|beach waves|day after|booster|cachos|style|anti-?frizz|frizz)\b/,
  },
  // as próprias categorias do Hub, com nome e cor da Cherry
  { slug: "maquiagem", nome: "Maquiagem", descricao: "Lábios, olhos e rosto: tudo de make num lugar só.", cor: "#F3DCE2", mae: "maquiagem" },
  { slug: "cabelos", nome: "Cabelo", descricao: "Do shampoo à finalização, com as marcas que os salões usam.", cor: "#F5E09A", mae: "cabelos" },
  { slug: "skincare", nome: "Skincare", descricao: "Limpeza, hidratação, tratamento e protetor solar.", cor: "#CDE6C4", mae: "skincare" },
  { slug: "corpo-e-banho", nome: "Corpo e banho", descricao: "Hidratantes, óleos, esfoliantes e cuidados para o corpo.", cor: "#C9E3F2", mae: "corpo-e-banho" },
  { slug: "perfumaria", nome: "Perfumes", descricao: "Perfumes, body splash e colônias.", cor: "#EBC6E3", mae: "perfumaria" },
  { slug: "unhas", nome: "Unhas", descricao: "Esmaltes e cuidados para as unhas.", cor: "#FBC2B5", mae: "unhas" },
  { slug: "maquinas-e-aparadores", nome: "Máquinas", descricao: "Máquinas de corte, aparadores e shavers.", cor: "#D3DBE2", mae: "maquinas-e-aparadores" },
  { slug: "beleza", nome: "Bem-estar", descricao: "Suplementos, nutrição e cuidados com a barba.", cor: "#D8EBD9", mae: "beleza" },
];

const PERFUME = /\b(perfume|body splash|splash|eau de|edp|edt|colonia|parfum)\b/;
const ESMALTE = /\b(esmalte|esmaltes|nail|nails)\b/;

/**
 * Corrige a categoria do Hub quando o nome do produto não deixa dúvida
 * (perfume e esmalte que chegaram como maquiagem ou "beleza").
 */
export function corrigirCategorias(titulo: string, categorias: string[]): string[] {
  const t = normalizarTitulo(titulo);
  const deMake = (c: string) => c === "maquiagem" || c === "beleza";
  if (PERFUME.test(t) && !/\bcabel|capilar\b/.test(t) && categorias.some(deMake)) {
    return [...new Set(categorias.map((c) => (deMake(c) ? "perfumaria" : c)))];
  }
  if (ESMALTE.test(t) && categorias.includes("maquiagem")) {
    return [...new Set(categorias.map((c) => (c === "maquiagem" ? "unhas" : c)))];
  }
  return categorias;
}

/** seções derivadas em que o produto entra (no máximo uma por categoria mãe) */
export function secoesDoProduto(titulo: string, categorias: string[]): string[] {
  const t = normalizarTitulo(titulo);
  const saida: string[] = [];
  const maesFeitas = new Set<string>();
  for (const s of SECOES) {
    if (!s.regra || maesFeitas.has(s.mae) || !categorias.includes(s.mae)) continue;
    if (s.regra.test(t) && !s.exceto?.test(t)) {
      saida.push(s.slug);
      maesFeitas.add(s.mae);
    }
  }
  return saida;
}

/** ordem de exibição das seções filhas (a ordem das regras é outra: precedência) */
const ORDEM_FILHAS = [
  "labios",
  "olhos",
  "rosto",
  "acessorios",
  "shampoo-e-condicionador",
  "tratamento-capilar",
  "finalizacao",
  "coloracao",
];

/** seções filhas de uma categoria do Hub (as derivadas dela), na ordem de exibição */
export const filhasDe = (mae: string): Secao[] =>
  SECOES.filter((s) => s.regra && s.mae === mae).sort(
    (a, b) => ORDEM_FILHAS.indexOf(a.slug) - ORDEM_FILHAS.indexOf(b.slug)
  );

export const obterSecao = (slug: string): Secao | undefined => SECOES.find((s) => s.slug === slug);

/**
 * Menu da Cherry, na ordem em que a loja quer mostrar: make aberta por parte
 * do rosto, depois cabelo, pele, corpo e o resto.
 */
export const MENU_SECOES = [
  "labios",
  "olhos",
  "rosto",
  "cabelos",
  "skincare",
  "corpo-e-banho",
  "perfumaria",
  "unhas",
  "acessorios",
  "maquinas-e-aparadores",
  "beleza",
] as const;

/** fundo da foto do produto: a cor da seção mais específica dele */
export function corDoProduto(categorias: string[]): string {
  for (const s of SECOES) if (s.regra && categorias.includes(s.slug)) return s.cor;
  for (const s of SECOES) if (!s.regra && categorias.includes(s.slug)) return s.cor;
  return "#F3DCE2";
}

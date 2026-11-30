import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { NossoTime } from "@/components/institucional/NossoTime";
import { LOJA } from "@/lib/loja";
import { NEGOCIO, enderecoEmLinha } from "@/lib/negocio";

/**
 * Páginas institucionais e legais (Sprint 7, ticket 7.1).
 * Os textos abaixo são os mesmos para as lojas do grupo, com nome, contato e
 * praça de cada uma preenchidos a partir de `lib/negocio`. Antes de campanhas
 * pagas, revisar juridicamente conforme docs/08-juridico-fiscal-lgpd.md.
 */
const contato = NEGOCIO.whatsappVisivel
  ? `pelo WhatsApp ${NEGOCIO.whatsappVisivel} ou por ${NEGOCIO.email}`
  : `por ${NEGOCIO.email}`;

const quemSomos = LOJA.b2b && !LOJA.precoFechado
  ? [
      `A ${LOJA.nome} é only professional, de uma operação com 15 anos de estrada na distribuição de cosméticos profissionais. ${NEGOCIO.regiao}`,
      "Atendemos salões, studios, clínicas e lojas com as linhas que o profissional usa todo dia: tamanhos de 1 litro, finalizadores, descoloração e tratamento. A compra é aberta a todos, e quem tem CNPJ recebe condições exclusivas.",
      "Trabalhamos apenas com marcas das quais somos distribuidores autorizados: o produto sai do fabricante e chega até você sem passar por atravessador, com nota fiscal em toda venda.",
    ]
  : LOJA.b2b
  ? [
      `A ${LOJA.nome} é o braço de venda para empresas de uma operação com 15 anos de estrada na distribuição de cosméticos. ${NEGOCIO.regiao}`,
      "Atendemos salões, clínicas, farmácias, lojas e redes: catálogo aberto para consulta, preço de distribuidor liberado assim que o CNPJ é aprovado, e nota fiscal em toda venda.",
      "Trabalhamos apenas com marcas das quais somos distribuidores autorizados: o produto sai do fabricante e chega no seu estoque sem passar por atravessador.",
    ]
  : LOJA.id === "cherry"
  ? [
      `A ${LOJA.nome} é a loja online da Bradeco Distribuidora, de Vinhedo (SP), para quem quer comprar maquiagem, cabelo e skincare direto de quem distribui as marcas.`,
      "Cada produto vem da distribuidora, com garantia de originalidade e nota fiscal.",
      "Beleza do seu jeito: a ideia é você encontrar a sua próxima cor favorita sem complicação, com gente de verdade para tirar as dúvidas.",
    ]
  : [
      `A ${LOJA.nome} nasceu de uma operação com 15 anos de mercado na distribuição de cosméticos profissionais. Depois de mais de uma década abastecendo salões e profissionais de beleza, trouxemos a mesma curadoria para quem cuida do cabelo e da pele em casa.`,
      "Trabalhamos apenas com marcas que conhecemos de perto, como distribuidores autorizados: cada produto vem direto do fabricante, com garantia de originalidade e nota fiscal.",
      "Preferimos um catálogo menor, escolhido produto a produto. Quem atende no WhatsApp conhece as linhas que vende e fala o que cada produto faz e o que ele não faz.",
    ];

const paginas: Record<string, { titulo: string; paragrafos: string[] }> = {
  "quem-somos": {
    titulo: "Quem somos",
    paragrafos: [
      ...quemSomos,
      NEGOCIO.endereco
        ? `Você encontra a gente em ${enderecoEmLinha(NEGOCIO.endereco)}. Atendimento ${NEGOCIO.horario.toLowerCase()}.`
        : `Atendimento ${NEGOCIO.horario.toLowerCase()}. Fale com a gente ${contato}.`,
    ],
  },
  "politica-de-privacidade": {
    titulo: "Política de privacidade",
    paragrafos: [
      `Esta política explica como a ${LOJA.nome} trata os seus dados pessoais, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018). A controladora dos dados é a ${NEGOCIO.nomeLegal}${NEGOCIO.cnpj ? `, CNPJ ${NEGOCIO.cnpj}` : ""}${NEGOCIO.endereco ? `, ${enderecoEmLinha(NEGOCIO.endereco)}` : ""}.`,
      "Coletamos só o que é preciso para atender o seu pedido: nome, CPF, e-mail, telefone e endereço de entrega. Com o seu consentimento, usamos o e-mail para novidades e ofertas, e você pode cancelar quando quiser.",
      "Usamos cookies necessários para o site funcionar (sacola, login e segurança). Ferramentas de medição de navegação só funcionam se você permitir no aviso de cookies, e você muda a escolha quando quiser em “Preferências de cookies”, no rodapé.",
      "Não vendemos seus dados. Eles só são compartilhados com quem participa da operação, na medida do necessário: meio de pagamento, transportadora, emissão de nota fiscal e, se você permitir, as ferramentas de medição.",
      `Para exercer seus direitos de titular (acesso, correção, exclusão, portabilidade), escreva para ${NEGOCIO.email}. Respondemos dentro dos prazos da LGPD.`,
    ],
  },
  "termos-de-uso": {
    titulo: "Termos de uso",
    paragrafos: [
      `Ao usar o site da ${LOJA.nome} você concorda com estes termos, com as regras do comércio eletrônico (Decreto nº 7.962/2013) e com o Código de Defesa do Consumidor. A ${LOJA.nome} é uma marca da ${NEGOCIO.nomeLegal}${NEGOCIO.cnpj ? `, CNPJ ${NEGOCIO.cnpj}` : ""}${NEGOCIO.endereco ? `, ${enderecoEmLinha(NEGOCIO.endereco)}` : ""}.`,
      "Os preços valem enquanto aparecem no site. As formas de pagamento, o frete e o prazo de entrega aparecem no fechamento da compra, antes de você confirmar o pedido.",
      "As imagens são ilustrativas e as embalagens podem variar conforme o lote do fabricante. Informações de uso e composição seguem o que consta na embalagem do produto.",
      "Se faltar estoque de um produto já pago, avisamos na hora e devolvemos o valor integral.",
      `Dúvidas sobre estes termos: fale com a gente ${contato}.`,
    ],
  },
  "politica-de-entrega": {
    titulo: "Política de entrega",
    paragrafos: [
      "O valor do frete e o prazo de entrega para o seu CEP aparecem no fechamento da compra, antes do pagamento.",
      "Quando o pedido sai para entrega, você recebe por e-mail o código de rastreio.",
      "Se a entrega não acontecer por endereço incorreto ou por não haver quem receba, o pedido volta para a gente e entramos em contato para combinar uma nova entrega.",
      `Dúvidas sobre a sua entrega? Fale com a gente ${contato}.`,
    ],
  },
  "trocas-e-devolucoes": {
    titulo: "Trocas e devoluções",
    paragrafos: [
      "Direito de arrependimento: você pode desistir da compra em até 7 dias corridos depois de receber o produto (Código de Defesa do Consumidor, art. 49), com devolução integral do valor pago, inclusive o frete.",
      "Produto com defeito ou avaria no transporte: avise em até 30 dias depois de receber e fazemos a troca ou devolvemos o valor, com o frete de volta por nossa conta.",
      `Para pedir troca ou devolução, fale com a gente ${contato} com o número do pedido.`,
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(paginas).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pagina = paginas[slug];
  if (!pagina) return {};
  // título único e descrição própria em cada página (o resumo que aparece no Google)
  return {
    title: pagina.titulo,
    description: `${pagina.titulo} da ${LOJA.nome}. ${pagina.paragrafos[0].slice(0, 120)}…`,
  };
}

export default async function PaginaInstitucional({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pagina = paginas[slug];
  if (!pagina) notFound();

  return (
    <div className="container-bn max-w-3xl py-6">
      <Breadcrumb itens={[{ rotulo: pagina.titulo }]} />
      <h1 className="font-titulo mt-2 text-[clamp(1.625rem,3.5vw,2.25rem)] font-semibold">
        {pagina.titulo}
      </h1>
      <div className="mt-6 space-y-4">
        {pagina.paragrafos.map((p) => (
          <p key={p.slice(0, 40)} className="text-[0.9375rem] leading-relaxed text-grafite">
            {p}
          </p>
        ))}
      </div>
      {slug === "quem-somos" && <NossoTime />}
    </div>
  );
}

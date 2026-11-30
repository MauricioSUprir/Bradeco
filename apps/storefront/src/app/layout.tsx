import type { Metadata } from "next";
import localFont from "next/font/local";
import { B2BProvider } from "@/lib/b2b/contexto";
import { CarrinhoProvider } from "@/lib/carrinho/contexto";
import { ContaProvider } from "@/lib/conta/contexto";
import { FavoritosProvider } from "@/lib/favoritos/contexto";
import { LOJA, LOJA_ID } from "@/lib/loja";
import { MOSTRAR_SELETOR, VISUAL } from "@/lib/visual";
import { SITE_URL } from "@/lib/endereco";
import { SeletorVisual } from "@/components/layout/SeletorVisual";
import { Analytics } from "@/components/layout/Analytics";
import { GOOGLE_IDS } from "@/lib/google";
import { Celebracao } from "@/components/efeitos/Vidro";
import { AvisoCookies } from "@/components/rastreio/AvisoCookies";
import { Rastreio } from "@/components/rastreio/Rastreio";
import { SincronizaEstoque } from "@/components/layout/SincronizaEstoque";
import "./globals.css";

// Fontes do manual da marca Bradeco (docs/identidade/manual-da-marca.webp),
// dentro do projeto (pasta fontes/, licença OFL): o build não depende do
// Google Fonts. Unbounded nos títulos, Barlow no texto e nos botões, IBM Plex
// Mono nos dados técnicos (SKU, volume, quantidade por caixa). O logo usa a
// Unbounded 600, a mais próxima do wordmark, até chegar o arquivo oficial.
const unbounded = localFont({
  src: [{ path: "./fontes/unbounded-latin.woff2", weight: "500 700", style: "normal" }],
  variable: "--font-unbounded",
  display: "swap",
});

const barlow = localFont({
  src: [
    { path: "./fontes/barlow-400-latin.woff2", weight: "400", style: "normal" },
    { path: "./fontes/barlow-500-latin.woff2", weight: "500", style: "normal" },
    { path: "./fontes/barlow-600-latin.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-barlow",
  display: "swap",
});

const plexMono = localFont({
  src: [{ path: "./fontes/plexmono-500-latin.woff2", weight: "500", style: "normal" }],
  variable: "--font-plexmono",
  display: "swap",
  preload: false,
});

// O site pode ser servido num subcaminho (/pro, /pulse, /bradeco). Caminho
// relativo em ícone e manifest faz o navegador procurar o arquivo DENTRO da
// pasta da página aberta (/categoria/cabelos/icone-192.png → 404), então todos
// levam o prefixo na frente.
const prefixo = process.env.BASE_PATH ?? "";
// o celular guarda o ícone da tela de início pelo endereço: quando a arte
// muda, o número muda junto e ele busca a nova
const versaoArte = "?v=2";

const tituloLoja =
  LOJA_ID === "be2beauty"
    ? "Be2Beauty: only professional"
    : LOJA_ID === "pulse"
      ? "Pulse Beauty Store: cuidado no ritmo certo"
      : LOJA_ID === "bradeco"
        ? "Bradeco Distribuidora: elo entre indústria e varejo"
        : "BeautyNow: cosméticos profissionais com curadoria";
const descricaoLoja =
  LOJA_ID === "bradeco"
    ? "Distribuição, consultoria e representação de cosméticos em todo o estado de SP. Cadastre o CNPJ da sua loja e acesse a tabela de preços de distribuidora."
    : LOJA.b2b && !LOJA.precoFechado
      ? "Linhas profissionais de cabelo para salões, studios e quem trabalha com beleza: tamanhos de 1 litro, finalizadores, descoloração e as marcas que o salão usa. Compre com ou sem CNPJ."
      : LOJA.b2b
      ? "Distribuidora de cosméticos para profissionais e revenda. Cadastre o CNPJ do seu salão ou loja e acesse a tabela de preços exclusiva."
      : LOJA_ID === "pulse"
        ? "O encontro entre beleza, bem-estar e performance. Produtos de cabelo, perfumaria e cuidado pessoal para usar depois do treino. Pix com 5% de desconto."
        : "Haircare profissional, perfumaria e cuidado pessoal com curadoria de quem distribui há 15 anos. Pix com 5% de desconto.";

// cada loja tem o próprio domínio (o /pro do beautynowstore vira só um espelho;
// a PULSE começa provisoriamente em beautynowstore.com.br/pulse até o domínio
// próprio chegar)
const dominioLoja =
  LOJA_ID === "be2beauty"
    ? "https://www.be2beauty.com.br/"
    : LOJA_ID === "pulse"
      ? "https://www.beautynowstore.com.br/pulse/"
      : LOJA_ID === "bradeco"
        ? `${SITE_URL}/`
        : "https://www.beautynowstore.com.br/";

export const metadata: Metadata = {
  metadataBase: new URL(dominioLoja),
  // o build de comparação (3 versões do visual) não entra no Google: seriam
  // cópias da mesma loja em endereços diferentes
  ...(MOSTRAR_SELETOR ? { robots: { index: false, follow: false } } : {}),
  // Google Search Console: código de verificação por loja (meta google-site-verification)
  ...(GOOGLE_IDS.searchConsole ? { verification: { google: GOOGLE_IDS.searchConsole } } : {}),
  title: {
    default: tituloLoja,
    template: `%s | ${LOJA.nome}`,
  },
  description: descricaoLoja,
  // ícone para favoritos e "adicionar à tela de início" no celular — cada
  // loja com a própria logo (os arquivos -b2b são a identidade Be2Beauty)
  icons:
    LOJA_ID === "be2beauty"
      ? {
          icon: [
            { url: `${prefixo}/icone-b2b-192.png${versaoArte}`, sizes: "192x192", type: "image/png" },
            { url: `${prefixo}/icone-b2b-512.png${versaoArte}`, sizes: "512x512", type: "image/png" },
          ],
          apple: `${prefixo}/apple-touch-icon-b2b.png${versaoArte}`,
        }
      : LOJA_ID === "pulse"
        ? {
            icon: [
              { url: `${prefixo}/icone-pulse-192.png`, sizes: "192x192", type: "image/png" },
              { url: `${prefixo}/icone-pulse-512.png`, sizes: "512x512", type: "image/png" },
            ],
            apple: `${prefixo}/apple-touch-icon-pulse.png`,
          }
        : LOJA_ID === "bradeco"
          ? {
              icon: [
                { url: `${prefixo}/icone-bradeco-192.png`, sizes: "192x192", type: "image/png" },
                { url: `${prefixo}/icone-bradeco-512.png`, sizes: "512x512", type: "image/png" },
              ],
              apple: `${prefixo}/apple-touch-icon-bradeco.png`,
            }
          : {
              icon: [
                { url: `${prefixo}/icone-192.png${versaoArte}`, sizes: "192x192", type: "image/png" },
                { url: `${prefixo}/icone-512.png${versaoArte}`, sizes: "512x512", type: "image/png" },
              ],
              apple: `${prefixo}/apple-touch-icon.png${versaoArte}`,
            },
  manifest:
    LOJA_ID === "be2beauty"
      ? `${prefixo}/manifest-b2b.webmanifest${versaoArte}`
      : LOJA_ID === "pulse"
        ? `${prefixo}/manifest-pulse.webmanifest`
        : LOJA_ID === "bradeco"
          ? `${prefixo}/manifest-bradeco.webmanifest`
          : `${prefixo}/manifest.webmanifest${versaoArte}`,
  // prévia com imagem ao compartilhar o link (WhatsApp, Instagram, etc.)
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: dominioLoja,
    siteName: LOJA.nome,
    title: tituloLoja,
    description:
      LOJA_ID === "bradeco"
        ? "Distribuição, consultoria e representação. Cadastre o CNPJ e veja os preços."
        : LOJA.b2b && !LOJA.precoFechado
          ? "Linhas profissionais para salões e studios. Compre com ou sem CNPJ."
          : LOJA.b2b
          ? "Venda exclusiva para profissionais. Cadastre seu CNPJ e veja os preços."
          : "Pix com 5% de desconto · Produtos 100% originais.",
    images: [
      {
        url:
          LOJA_ID === "be2beauty"
            ? "og-imagem-b2b.jpg"
            : LOJA_ID === "pulse"
              ? "og-imagem-pulse.png"
              : LOJA_ID === "bradeco"
                ? "og-imagem-bradeco.png"
                : "og-imagem.jpg",
        width: 1200,
        height: 630,
        alt: LOJA.nome,
      },
    ],
  },
};

/**
 * Hosts de onde vêm as fotos de produto e os dados ao vivo (banners, preços).
 * Avisar o navegador cedo economiza o DNS + TLS na hora de buscar a primeira
 * foto, que é justamente o que o Google cronometra na primeira dobra.
 */
const HOSTS_EXTERNOS = [
  "https://comercial.thebeautyhub.app",
  process.env.NEXT_PUBLIC_SERVIDOR_URL,
].filter((h): h is string => Boolean(h));

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      data-loja={LOJA_ID}
      data-visual={VISUAL}
      className={`${unbounded.variable} ${barlow.variable} ${plexMono.variable}`}
    >
      <body>
        {HOSTS_EXTERNOS.map((host) => (
          <link key={host} rel="preconnect" href={host} crossOrigin="" />
        ))}
        <Analytics />
        <ContaProvider>
          {/* jornada do cliente no PostHog (só depois do aceite no aviso de cookies) */}
          <Rastreio />
          {/* estoque atual do Hub por cima do catálogo publicado (vale também no checkout) */}
          <SincronizaEstoque />
          <B2BProvider>
            <FavoritosProvider>
              <CarrinhoProvider>{children}</CarrinhoProvider>
            </FavoritosProvider>
          </B2BProvider>
        </ContaProvider>
        {/* cartão "vidro" de sucesso (código confirmado, pagamento aprovado) */}
        <Celebracao />
        <AvisoCookies />
        <SeletorVisual />
      </body>
    </html>
  );
}

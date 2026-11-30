import type { Metadata } from "next";
import localFont from "next/font/local";
import { B2BProvider } from "@/lib/b2b/contexto";
import { CarrinhoProvider } from "@/lib/carrinho/contexto";
import { ContaProvider } from "@/lib/conta/contexto";
import { FavoritosProvider } from "@/lib/favoritos/contexto";
import { LOJA, LOJA_ID } from "@/lib/loja";
import { SITE_URL } from "@/lib/endereco";
import { PREVIA } from "@/lib/previa";
import { Analytics } from "@/components/layout/Analytics";
import { GOOGLE_IDS } from "@/lib/google";
import { Celebracao } from "@/components/efeitos/Vidro";
import { AvisoCookies } from "@/components/rastreio/AvisoCookies";
import { Rastreio } from "@/components/rastreio/Rastreio";
import { SincronizaEstoque } from "@/components/layout/SincronizaEstoque";
import "./globals.css";

// Fontes da identidade da Cherry Beauty, dentro do projeto (pasta fontes/,
// licença OFL): o build não depende do Google Fonts.
// Fraunces (serifa forte) nos títulos e no "Cherry" do logo; Lexend (sem
// serifa, arredondada e muito legível) no texto, nos botões e no "Beauty".
const fraunces = localFont({
  src: [{ path: "./fontes/fraunces-latin.woff2", weight: "600 800", style: "normal" }],
  variable: "--font-fraunces",
  display: "swap",
});

const lexend = localFont({
  src: [{ path: "./fontes/lexend-latin.woff2", weight: "400 700", style: "normal" }],
  variable: "--font-lexend",
  display: "swap",
});

// O site pode ser servido num subcaminho: caminho relativo em ícone e
// manifest faria o navegador procurar o arquivo DENTRO da pasta da página
// aberta, então todos levam o prefixo na frente.
const prefixo = process.env.BASE_PATH ?? "";

const tituloLoja = "Cherry Beauty: beleza do seu jeito";
const descricaoLoja =
  "Maquiagem, cabelo e skincare das marcas que você ama, originais e direto da distribuidora. Descubra sua próxima cor favorita.";

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  // prévia: no ar para a loja ver, fora do Google até o lançamento
  ...(PREVIA ? { robots: { index: false, follow: false } } : {}),
  // Google Search Console: código de verificação (meta google-site-verification)
  ...(GOOGLE_IDS.searchConsole ? { verification: { google: GOOGLE_IDS.searchConsole } } : {}),
  title: {
    default: tituloLoja,
    template: `%s | ${LOJA.nome}`,
  },
  description: descricaoLoja,
  // ícone para favoritos e "adicionar à tela de início" no celular
  icons: {
    icon: [
      { url: `${prefixo}/icone-cherry-192.png`, sizes: "192x192", type: "image/png" },
      { url: `${prefixo}/icone-cherry-512.png`, sizes: "512x512", type: "image/png" },
    ],
    apple: `${prefixo}/apple-touch-icon-cherry.png`,
  },
  manifest: `${prefixo}/manifest-cherry.webmanifest`,
  // prévia com imagem ao compartilhar o link (WhatsApp, Instagram, etc.)
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: `${SITE_URL}/`,
    siteName: LOJA.nome,
    title: tituloLoja,
    description: "Descubra sua próxima cor favorita.",
    images: [{ url: "og-imagem-cherry.png", width: 1200, height: 630, alt: LOJA.nome }],
  },
};

/**
 * Hosts de onde vêm as fotos de produto e os dados ao vivo.
 * Avisar o navegador cedo economiza o DNS + TLS na hora de buscar a primeira
 * foto, que é justamente o que o Google cronometra na primeira dobra.
 */
const HOSTS_EXTERNOS = [
  "https://comercial.thebeautyhub.app",
  process.env.NEXT_PUBLIC_SERVIDOR_URL,
].filter((h): h is string => Boolean(h));

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" data-loja={LOJA_ID} className={`${fraunces.variable} ${lexend.variable}`}>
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
      </body>
    </html>
  );
}

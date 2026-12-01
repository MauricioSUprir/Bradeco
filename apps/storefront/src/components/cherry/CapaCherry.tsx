import Link from "next/link";
import { copy } from "@/lib/copy";
import { LOJA } from "@/lib/loja";
import { PREVIA } from "@/lib/previa";
import { corDoProduto } from "@/lib/catalogo/secoes";
import { precoVitrine } from "@/lib/catalogo/vitrine";
import { formatarPreco } from "@/lib/preco";
import { PRECOS_PUBLICADOS } from "@/lib/catalogo/politica-preco";
import type { Produto } from "@/lib/catalogo/tipos";
import { SimboloCereja } from "@/components/marca/SimboloCereja";
import { fotoPrincipal } from "@/lib/catalogo/fotos";

const t = copy.cherry.capa;

/**
 * Capa da home: o mote da marca enorme, na serifa macia, com o "jeito"
 * sublinhado à mão; do lado, uma composição de arco e círculos nas cores das
 * seções, cada um com um produto, e o selo redondo girando devagar.
 *
 * O título é texto (não imagem): é o H1 e o maior elemento da primeira dobra,
 * então pinta sem esperar foto nenhuma.
 */
export function CapaCherry({ produtos, totalProdutos, totalMarcas }: { produtos: Produto[]; totalProdutos: number; totalMarcas: number }) {
  const palavras = t.titulo.split(" ");
  const ultima = palavras.pop();
  const [p1, p2, p3, p4] = produtos;
  // posição de cada forma da composição (em % do quadro, para escalar junto)
  const formas: { p?: Produto; classe: string; pad: string; etiqueta: string }[] = [
    { p: p1, classe: "arco left-[6%] top-0 h-[84%] w-[56%]", pad: "inset-x-[12%] top-[16%] bottom-[10%]", etiqueta: "left-[1%] top-[30%]" },
    { p: p2, classe: "right-[2%] top-[6%] w-[40%] rounded-full aspect-square", pad: "inset-[16%]", etiqueta: "right-[1%] top-[8%]" },
    { p: p3, classe: "right-[8%] bottom-0 w-[42%] rounded-full aspect-square", pad: "inset-[16%]", etiqueta: "right-[4%] bottom-[4%]" },
    { p: p4, classe: "left-0 bottom-[2%] w-[30%] rounded-full aspect-square", pad: "inset-[17%]", etiqueta: "left-[2%] bottom-[2%]" },
  ];
  return (
    <section aria-labelledby="titulo-capa" className="container-bn overflow-hidden pt-8 md:overflow-visible md:pt-14">
      <div className="grid items-center gap-12 md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] md:gap-10">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-rosa px-3.5 py-1.5 text-[0.75rem] font-bold uppercase tracking-[0.12em] text-vinho">
            <SimboloCereja altura={14} />
            {PREVIA ? t.sobretitulo : t.sobretituloOficial}
          </p>
          <h1 id="titulo-capa" className="titulo-cherry mt-5 text-[clamp(3.4rem,9vw,7.25rem)] text-vinho">
            {palavras.join(" ")}{" "}
            <span className="relative inline-block whitespace-nowrap">
              {ultima}
              <svg
                aria-hidden="true"
                viewBox="0 0 200 24"
                preserveAspectRatio="none"
                className="absolute -bottom-[0.14em] left-[-2%] h-[0.26em] w-[104%]"
              >
                <path d="M4 16 C 48 5, 120 3, 196 11" stroke="#F6B7C6" strokeWidth="9" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-6 text-[1.25rem] leading-snug text-cacau md:text-[1.5rem]">{t.texto}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="#secoes"
              className="inline-flex h-14 items-center gap-2 rounded-full bg-vinho px-8 text-[1rem] font-bold text-white transition-colors hover:bg-vinho-escuro"
            >
              {t.cta} <span aria-hidden="true">→</span>
            </Link>
            {LOJA.loja3d && (
              <Link
                href="/loja-3d"
                className="inline-flex h-14 items-center gap-2.5 rounded-full border-2 border-vinho px-7 text-[1rem] font-bold text-vinho transition-colors hover:bg-rosa"
              >
                <svg width="20" height="20" viewBox="0 0 18 18" aria-hidden="true">
                  <path d="M9 1.8 L15.5 5.4 V12.6 L9 16.2 L2.5 12.6 V5.4 Z M2.5 5.4 L9 9 L15.5 5.4 M9 9 V16.2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
                {t.cta3d}
              </Link>
            )}
          </div>
          <ul className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.875rem] font-semibold text-cacau/80">
            {t.numeros(totalProdutos, totalMarcas).map((n, i) => (
              <li key={n} className="flex items-center gap-4">
                {i > 0 && <SimboloCereja altura={12} cor="#F6B7C6" />}
                <span className="num">{n}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[540px]">
          <ul aria-label={t.vitrine}>
            {formas.map(({ p, classe, pad }, i) =>
              p ? (
                <li key={p.slug} className={`absolute overflow-hidden ${classe}`} style={{ background: corDoProduto(p.categorias) }}>
                  <Link
                    href={`/produto/${p.slug}`}
                    aria-label={PRECOS_PUBLICADOS ? `${p.titulo}, ${formatarPreco(precoVitrine(p))}` : p.titulo}
                    className="group absolute inset-0 block"
                  >
                    <span className={`foto-sobre-cor absolute ${pad} transition-transform duration-500 group-hover:scale-[1.06]`}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- site estático, foto do catálogo */}
                      <img
                        {...fotoPrincipal(p)}
                        sizes="(min-width: 768px) 300px, 60vw"
                        alt=""
                        width={320}
                        height={320}
                        loading={i < 2 ? "eager" : "lazy"}
                        fetchPriority={i === 0 ? "high" : undefined}
                        className="h-full w-full bg-white object-contain"
                      />
                    </span>
                  </Link>
                </li>
              ) : null
            )}
          </ul>
          {/* etiqueta de preço de cada produto da composição, fora das formas
              (o arco e os círculos cortam o que passa da borda) */}
          {PRECOS_PUBLICADOS && (
            <div aria-hidden="true">
              {formas.map(({ p, etiqueta }) =>
                p ? (
                  <span
                    key={p.slug}
                    className={`num pointer-events-none absolute whitespace-nowrap rounded-full bg-cacau px-3 py-1.5 text-[0.8125rem] font-bold text-white shadow-[0_6px_16px_-8px_rgba(48,36,38,0.6)] md:text-[0.875rem] ${etiqueta}`}
                  >
                    {formatarPreco(precoVitrine(p))}
                  </span>
                ) : null
              )}
            </div>
          )}
          {/* selo redondo, girando devagar (parado para quem pede menos movimento) */}
          <div aria-hidden="true" className="absolute left-[44%] top-[50%] w-[27%] -translate-x-1/2 -translate-y-1/2">
            <div className="relative aspect-square rounded-full bg-creme shadow-[0_10px_30px_-12px_rgba(48,36,38,0.35)]">
              <svg viewBox="0 0 200 200" className="gira-devagar absolute inset-0 h-full w-full">
                <defs>
                  <path id="circulo-selo" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" />
                </defs>
                <text fill="#8F1239" fontSize="17" fontWeight="800" style={{ fontFamily: "var(--fonte-texto)", textTransform: "uppercase" }}>
                  <textPath href="#circulo-selo" textLength="448" lengthAdjust="spacing">
                    {t.selo}
                  </textPath>
                </text>
              </svg>
              <span className="absolute inset-0 flex items-center justify-center">
                <SimboloCereja altura="38%" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

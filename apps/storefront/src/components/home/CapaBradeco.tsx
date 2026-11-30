import Link from "next/link";
import { copy } from "@/lib/copy";
import { NEGOCIO, linkWhatsapp } from "@/lib/negocio";
import type { Produto } from "@/lib/catalogo/tipos";
import { SimboloBradeco } from "@/components/marca/SimboloBradeco";

const t = copy.home.capa;

/**
 * Capa da home com o mote do manual da marca, "Da marca à prateleira."
 *
 * - `escura` (V2): como a aplicação web do manual — bloco preto com o título
 *   em Unbounded, a faixa diagonal laranja e, do outro lado, uma prateleira
 *   com fotos reais do catálogo (no lugar da foto de banco do mockup).
 * - `clara` (V1): o banner do modelo da BeautyNow (bloco claro de cantos
 *   arredondados), com as mesmas fotos e os mesmos botões.
 *
 * O título é texto de verdade (não imagem): é o H1 da home e o maior
 * elemento da primeira dobra, então já sai pintado sem esperar foto.
 */
export function CapaBradeco({ produtos, variante }: { produtos: Produto[]; variante: "escura" | "clara" }) {
  const escura = variante === "escura";
  const fotos = produtos.filter((p) => p.imagens?.[0]).slice(0, 6);
  const linkEquipe = NEGOCIO.whatsapp ? linkWhatsapp(NEGOCIO.whatsapp) : "/atendimento";
  const externo = Boolean(NEGOCIO.whatsapp);

  const botoes = (
    <div className="mt-7 flex flex-wrap gap-3">
      <Link
        href="/categorias"
        className="inline-flex h-12 items-center gap-2.5 rounded-[40px] bg-roxo px-6 text-[1rem] font-semibold hover:bg-roxo-escuro"
      >
        <SimboloBradeco tamanho={22} corFora="#000" corDentro="#000" />
        {t.ctaCatalogo}
      </Link>
      <a
        href={linkEquipe}
        {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className={`inline-flex h-12 items-center rounded-[40px] border px-6 text-[1rem] font-semibold transition-colors ${
          escura ? "border-white text-white hover:bg-white hover:text-black" : "border-tinta text-tinta hover:bg-white"
        }`}
      >
        {t.ctaEquipe}
      </a>
    </div>
  );

  const prateleira = (
    <ul aria-label={t.prateleira} className="grid grid-cols-3 gap-x-3 gap-y-4 sm:gap-x-4">
      {fotos.map((p, i) => (
        <li key={p.slug} className="relative">
          <Link
            href={`/produto/${p.slug}`}
            className="block rounded-[8px] bg-white p-2 transition-transform hover:-translate-y-0.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- site estático, foto do catálogo */}
            <img
              src={p.imagens![0]}
              alt={p.titulo}
              width={240}
              height={240}
              loading={i < 3 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : undefined}
              className="aspect-square w-full object-contain"
            />
          </Link>
          {/* a tábua da prateleira, embaixo de cada fileira */}
          <span aria-hidden="true" className="absolute -bottom-2 left-[-6px] right-[-6px] h-1 rounded-full bg-[#c9c9c4]" />
        </li>
      ))}
    </ul>
  );

  if (!escura) {
    return (
      <section aria-labelledby="titulo-capa" className="container-bn pt-4 md:pt-6">
        <div className="grid items-center gap-8 overflow-hidden rounded-[8px] bg-roxo-claro px-6 py-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:px-12 md:py-12">
          <div>
            <h1 id="titulo-capa" className="font-titulo text-[clamp(2rem,4.4vw,3.25rem)] font-semibold leading-[1.05] text-tinta">
              {t.titulo}
            </h1>
            <p className="mt-4 max-w-[34rem] text-[1.0625rem] leading-snug text-grafite">{t.texto}</p>
            {botoes}
          </div>
          {prateleira}
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="titulo-capa" className="area-escura relative overflow-hidden text-white">
      <div className="container-bn relative grid items-center gap-10 py-10 md:min-h-[460px] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:py-14">
        <div className="relative z-10">
          <h1 id="titulo-capa" className="font-titulo text-[clamp(2.25rem,5.2vw,4rem)] font-medium leading-[1.02] tracking-[-0.02em]">
            {t.titulo}
          </h1>
          <p className="mt-5 max-w-[30rem] text-[1.0625rem] leading-snug text-[#e6e6e3] md:text-[1.1875rem]">{t.texto}</p>
          {botoes}
        </div>
        {/* fundo off-white em diagonal com a faixa laranja: .capa-prateleira */}
        <div className="capa-prateleira md:pl-16">{prateleira}</div>
      </div>
    </section>
  );
}

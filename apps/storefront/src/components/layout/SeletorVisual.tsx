"use client";

import { usePathname } from "next/navigation";
import { copy } from "@/lib/copy";
import { CAMINHO_VISUAL, MOSTRAR_SELETOR, VISUAL, VISUAIS_PRONTOS, type Visual } from "@/lib/visual";

const t = copy.visual;

/**
 * Seletor das 3 versões de visual, para a loja comparar lado a lado.
 * Só existe no build de comparação (NEXT_PUBLIC_SELETOR_VISUAL=1): cada
 * versão é um build próprio (a 2 na raiz, as outras em /v1 e /v3), e o link
 * leva para a MESMA página na outra versão.
 */
export function SeletorVisual() {
  const caminho = usePathname() ?? "/";
  if (!MOSTRAR_SELETOR) return null;
  return (
    <nav
      aria-label={t.rotulo}
      className="fixed bottom-3 left-3 z-[60] flex items-center gap-1 rounded-[40px] border border-white/15 bg-black/90 p-1 text-white shadow-lg backdrop-blur"
    >
      <span className="px-2 text-[0.75rem] font-medium text-white/80">{t.rotulo}</span>
      {([1, 2, 3] as Visual[]).map((v) => {
        const pronto = VISUAIS_PRONTOS.includes(v);
        const ativo = v === VISUAL;
        const titulo = pronto ? t.nomes[v] : `${t.nomes[v]}: ${t.aguardando}`;
        if (ativo || !pronto) {
          return (
            <span
              key={v}
              title={titulo}
              aria-current={ativo ? "page" : undefined}
              aria-disabled={!pronto || undefined}
              className={`inline-flex h-8 min-w-10 items-center justify-center rounded-[40px] px-3 text-[0.8125rem] font-semibold ${
                ativo ? "bg-[#FF761C] text-black" : "text-white/40"
              }`}
            >
              {t.versao(v)}
              <span className="sr-only"> — {ativo ? `${titulo} (${t.atual})` : titulo}</span>
            </span>
          );
        }
        return (
          <a
            key={v}
            href={`${CAMINHO_VISUAL[v]}${caminho}`}
            title={titulo}
            className="inline-flex h-8 min-w-10 items-center justify-center rounded-[40px] px-3 text-[0.8125rem] font-semibold text-white hover:bg-white/15"
          >
            {t.versao(v)}
            <span className="sr-only"> — {titulo}</span>
          </a>
        );
      })}
    </nav>
  );
}

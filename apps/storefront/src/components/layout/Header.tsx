"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { copy } from "@/lib/copy";
import { LOJA } from "@/lib/loja";
import { marcas, produtosPorMarca } from "@/lib/catalogo/consultas";
import { MENU_SECOES, obterSecao, type Secao } from "@/lib/catalogo/secoes";
import { useCarrinho } from "@/lib/carrinho/contexto";
import { useConta } from "@/lib/conta/contexto";
import { useFavoritos } from "@/lib/favoritos/contexto";
import { NEGOCIO, linkWhatsapp } from "@/lib/negocio";
import { CONTAS_ABERTAS } from "@/lib/contas";
import { Logo } from "./Logo";
import { BuscaHeader } from "./BuscaHeader";

const t = copy.cherry.topo;
const atalhos = copy.header.atalhos;
const secoesMenu = MENU_SECOES.map((s) => obterSecao(s)).filter((s): s is Secao => Boolean(s));
// no menu, as marcas com mais produto primeiro
const marcasMenu = marcas
  .map((m) => ({ ...m, total: produtosPorMarca(m.slug).length }))
  .sort((a, b) => b.total - a.total)
  .slice(0, 14);

/**
 * Topo da Cherry (1º/12/2026): logo no centro, como na peça da marca.
 * À esquerda o menu e a busca; à direita a loja 3D, a conta, os favoritos e
 * a sacola. Embaixo, as seções da loja em pílulas, cada uma com a bolinha da
 * sua cor (a mesma do topo da página da seção e do fundo das fotos).
 *
 * O menu abre uma gaveta pela esquerda, igual no celular e no computador:
 * Esc fecha, o foco vai para dentro ao abrir e volta para o botão ao fechar.
 */
export function Header() {
  const { totalItens, abrir } = useCarrinho();
  const { usuario } = useConta();
  const { slugs: favoritos } = useFavoritos();
  const caminho = usePathname().replace(/\/$/, "");
  const [menuAberto, setMenuAberto] = useState(false);
  const botaoMenu = useRef<HTMLButtonElement>(null);
  const rotuloConta = usuario ? usuario.nome.split(" ")[0] : copy.conta.entrar;
  const totalFavoritos = favoritos.length;
  const em3d = caminho === "/loja-3d";

  return (
    <header className="sticky top-0 z-40 border-b border-vinho/10 bg-creme/95 backdrop-blur-md supports-[backdrop-filter]:bg-creme/85">
      <div className="container-bn grid h-16 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 lg:h-[4.75rem]">
        {/* esquerda: menu e (no computador) busca */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            ref={botaoMenu}
            type="button"
            onClick={() => setMenuAberto(true)}
            aria-expanded={menuAberto}
            aria-controls="menu-cherry"
            className="flex h-11 shrink-0 items-center gap-2 rounded-full px-2.5 text-cacau hover:bg-rosa lg:border lg:border-vinho/15 lg:px-4"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 6 H17 M3 10 H13 M3 14 H17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <span className="sr-only lg:not-sr-only lg:text-[0.9375rem] lg:font-semibold">{t.menu}</span>
          </button>
          <div className="hidden w-full max-w-[340px] lg:block">
            <BuscaHeader />
          </div>
        </div>

        {/* centro: logo */}
        <Link href="/" className="rounded-full px-1" aria-label={`${LOJA.nome}, ${t.inicio}`}>
          <Logo classeSvg="h-[34px] w-auto lg:h-[46px]" />
        </Link>

        {/* direita: loja 3D, conta, favoritos, sacola */}
        <div className="flex items-center justify-end gap-0.5 sm:gap-1">
          {LOJA.loja3d && !em3d && (
            <Link
              href="/loja-3d"
              aria-label={t.entrarLoja3d}
              className="flex h-11 items-center gap-2 rounded-full px-2.5 text-[0.875rem] font-semibold text-vinho hover:bg-rosa sm:bg-rosa sm:px-4 sm:hover:bg-chiclete"
            >
              <IconeCubo />
              <span className="hidden sm:inline">{t.loja3d}</span>
            </Link>
          )}
          {CONTAS_ABERTAS && (
            <Link
              href="/conta"
              aria-label={rotuloConta}
              className="hidden h-11 items-center gap-2 rounded-full px-3 text-[0.875rem] font-medium text-cacau hover:bg-rosa sm:flex"
            >
              <IconeConta />
              <span className="hidden xl:inline">{rotuloConta}</span>
            </Link>
          )}
          <Link
            href="/conta#favoritos"
            aria-label={`${atalhos.favoritos}${totalFavoritos > 0 ? `, ${totalFavoritos}` : ""}`}
            className="relative hidden h-11 w-11 items-center justify-center rounded-full text-cacau hover:bg-rosa sm:flex"
          >
            <IconeCoracao />
            {totalFavoritos > 0 && <Bolinha>{totalFavoritos}</Bolinha>}
          </Link>
          <button
            type="button"
            onClick={abrir}
            aria-label={`${copy.header.sacola}${totalItens > 0 ? `, ${totalItens} itens` : ""}`}
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-cacau hover:bg-rosa"
          >
            <IconeSacola />
            {totalItens > 0 && <Bolinha>{totalItens}</Bolinha>}
          </button>
        </div>
      </div>

      {/* busca no celular */}
      <div className="container-bn pb-3 lg:hidden">
        <BuscaHeader />
      </div>

      {/* seções em pílulas: centradas quando cabem, deslizando de lado quando não */}
      <nav aria-label={t.secoes} className="border-t border-vinho/10">
        <div className="scroll-sem-barra overflow-x-auto">
          <ul className="mx-auto flex w-max items-center gap-1.5 px-4 py-2 md:px-6">
            {secoesMenu.map((s) => {
              const atual = caminho === `/categoria/${s.slug}`;
              return (
                <li key={s.slug}>
                  <Link
                    href={`/categoria/${s.slug}`}
                    aria-current={atual ? "page" : undefined}
                    className="flex h-9 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-[0.875rem] font-semibold text-cacau transition-colors hover:bg-[var(--cor)]"
                    style={{ "--cor": s.cor, ...(atual ? { background: s.cor } : {}) } as React.CSSProperties}
                  >
                    <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full ring-1 ring-cacau/15" style={{ background: s.cor }} />
                    {s.nome}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/marcas"
                className="flex h-9 items-center whitespace-nowrap rounded-full px-3.5 text-[0.875rem] font-semibold text-vinho underline-offset-4 hover:underline"
              >
                {t.marcas}
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* a gaveta vai para o <body>: o desfoque do topo prenderia o "fixed" dentro dele */}
      {menuAberto &&
        createPortal(
          <MenuGaveta
            aoFechar={() => {
              setMenuAberto(false);
              botaoMenu.current?.focus();
            }}
            rotuloConta={usuario ? copy.conta.ola(usuario.nome) : copy.conta.entrar}
            totalFavoritos={totalFavoritos}
          />,
          document.body,
        )}
    </header>
  );
}

function MenuGaveta({
  aoFechar,
  rotuloConta,
  totalFavoritos,
}: {
  aoFechar: () => void;
  rotuloConta: string;
  totalFavoritos: number;
}) {
  const fechar = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  // a função muda a cada render do topo: guardada numa ref, o efeito roda uma vez só
  const aoFecharRef = useRef(aoFechar);
  aoFecharRef.current = aoFechar;

  useEffect(() => {
    fechar.current?.focus();
    const corpo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") aoFecharRef.current();
      // o Tab gira dentro da gaveta enquanto ela está aberta
      if (e.key === "Tab" && painel.current) {
        const focaveis = painel.current.querySelectorAll<HTMLElement>("a[href], button");
        const primeiro = focaveis[0];
        const ultimo = focaveis[focaveis.length - 1];
        if (e.shiftKey && document.activeElement === primeiro) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primeiro.focus();
        }
      }
    };
    document.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = corpo;
      document.removeEventListener("keydown", tecla);
    };
  }, []);

  const link = "inline-block rounded-full px-1 py-1.5 text-[1rem] font-medium text-cacau hover:text-vinho";

  return (
    <div className="fixed inset-0 z-50">
      <div aria-hidden="true" className="absolute inset-0 bg-cacau/40" onClick={aoFechar} />
      <div
        ref={painel}
        id="menu-cherry"
        role="dialog"
        aria-modal="true"
        aria-label={t.menu}
        className="drawer-slide absolute inset-y-0 left-0 flex w-[min(420px,90vw)] flex-col overflow-y-auto overscroll-contain rounded-r-[32px] bg-creme"
      >
        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <Logo altura={34} />
          <button
            ref={fechar}
            type="button"
            onClick={aoFechar}
            aria-label={t.fecharMenu}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-rosa text-vinho hover:bg-chiclete"
          >
            <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5 5 L15 15 M15 5 L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col gap-7 px-5 pb-8 pt-3">
          {LOJA.loja3d && (
            <Link
              href="/loja-3d"
              onClick={aoFechar}
              className="flex items-center justify-between gap-3 rounded-[24px] bg-vinho px-5 py-4 text-creme hover:bg-vinho-escuro"
            >
              <span className="titulo-cherry text-[1.5rem]">{t.entrarLoja3d}</span>
              <IconeCubo tamanho={26} />
            </Link>
          )}

          <nav aria-label={t.secoes}>
            <ul className="grid grid-cols-2 gap-2">
              {secoesMenu.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/categoria/${s.slug}`}
                    onClick={aoFechar}
                    className="flex h-[72px] items-end rounded-[20px] px-4 pb-3 transition-transform hover:-translate-y-0.5"
                    style={{ background: s.cor }}
                  >
                    <span className="titulo-cherry text-[1.1875rem] leading-tight text-cacau">{s.nome}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-[0.75rem] font-bold uppercase tracking-[0.12em] text-vinho">{t.marcas}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {marcasMenu.map((m) => (
                <li key={m.slug}>
                  <Link
                    href={`/marca/${m.slug}`}
                    onClick={aoFechar}
                    className="inline-flex h-9 items-center rounded-full border border-vinho/15 bg-white px-3.5 text-[0.875rem] font-medium text-cacau hover:border-vinho"
                  >
                    {m.nome}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/marcas" onClick={aoFechar} className="mt-3 inline-block text-[0.9375rem] font-semibold text-vinho hover:underline">
              {t.todasMarcas} →
            </Link>
          </div>

          <div>
            <p className="text-[0.75rem] font-bold uppercase tracking-[0.12em] text-vinho">{t.ajuda}</p>
            <ul className="mt-2 flex flex-col">
              {CONTAS_ABERTAS && (
                <>
                  <li>
                    <Link href="/conta" onClick={aoFechar} className={link}>
                      {rotuloConta}
                    </Link>
                  </li>
                  <li>
                    <Link href="/conta#pedidos" onClick={aoFechar} className={link}>
                      {atalhos.pedidos}
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link href="/conta#favoritos" onClick={aoFechar} className={link}>
                  {atalhos.favoritos}
                  {totalFavoritos > 0 && <span className="num"> ({totalFavoritos})</span>}
                </Link>
              </li>
              <li>
                <Link href="/atendimento" onClick={aoFechar} className={link}>
                  {atalhos.atendimento}
                </Link>
              </li>
              {NEGOCIO.whatsapp && (
                <li>
                  <a href={linkWhatsapp(NEGOCIO.whatsapp)} target="_blank" rel="noopener noreferrer" className={link}>
                    {atalhos.whatsapp}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function Bolinha({ children }: { children: React.ReactNode }) {
  return (
    <span className="num absolute right-0 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-vinho px-1 text-[0.6875rem] font-bold text-white">
      {children}
    </span>
  );
}

function IconeCubo({ tamanho = 18 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 18 18" aria-hidden="true">
      <path
        d="M9 1.8 L15.5 5.4 V12.6 L9 16.2 L2.5 12.6 V5.4 Z M2.5 5.4 L9 9 L15.5 5.4 M9 9 V16.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconeConta() {
  return (
    <svg width="20" height="20" viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="9" cy="6" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 15.5 a6 6 0 0 1 12 0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconeCoracao() {
  return (
    <svg width="20" height="20" viewBox="0 0 18 18" aria-hidden="true">
      <path
        d="M9 15.5 C3.5 12 2 9.3 2 6.8 A3.6 3.6 0 0 1 9 5.2 A3.6 3.6 0 0 1 16 6.8 C16 9.3 14.5 12 9 15.5 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconeSacola() {
  return (
    <svg width="20" height="20" viewBox="0 0 18 18" aria-hidden="true">
      <path
        d="M3.5 6 H14.5 L13.6 15.2 a1.5 1.5 0 0 1 -1.5 1.3 H5.9 a1.5 1.5 0 0 1 -1.5 -1.3 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M6.2 6 V5 a2.8 2.8 0 0 1 5.6 0 V6" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

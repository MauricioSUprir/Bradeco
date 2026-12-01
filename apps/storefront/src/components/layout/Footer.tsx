import Link from "next/link";
import { copy } from "@/lib/copy";
import { MEIOS_PAGAMENTO } from "@/lib/preco";
import { MENU_SECOES, obterSecao } from "@/lib/catalogo/secoes";
import { Logo } from "./Logo";
import { NEGOCIO, enderecoEmLinha, linkWhatsapp } from "@/lib/negocio";
import { BotaoPreferenciasCookies } from "@/components/rastreio/AvisoCookies";
import { CONTAS_ABERTAS } from "@/lib/contas";

const t = copy.cherry.rodape;
const r = copy.rodape;

/**
 * Rodapé da Cherry: bloco vinho de cantos redondos, a frase da marca grande,
 * as seções, a ajuda e o institucional, e no fim o "Cherry" de ponta a ponta,
 * em rosa, como assinatura.
 */
export function Footer() {
  const secoes = MENU_SECOES.slice(0, 8).map((s) => obterSecao(s)!);
  const link = "text-creme/85 hover:text-white hover:underline underline-offset-4";
  const titulo = "text-[0.75rem] font-bold uppercase tracking-[0.14em] text-rosa";
  return (
    <footer className="mt-24 overflow-hidden rounded-t-[40px] bg-vinho text-creme md:rounded-t-[64px]">
      <div className="container-bn pt-14 md:pt-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)]">
          <div>
            <p className="titulo-cherry text-[clamp(2.25rem,4.5vw,3.5rem)] text-creme">{t.frase}</p>
            <p className="mt-4 max-w-[34ch] text-[1rem] leading-relaxed text-creme/85">{t.texto}</p>
            <ul className="mt-6 space-y-1.5 text-[0.875rem]">
              <li className={titulo}>{t.contato}</li>
              {NEGOCIO.whatsapp && NEGOCIO.whatsappVisivel && (
                <li>
                  <a href={linkWhatsapp(NEGOCIO.whatsapp, "Olá! Vim pelo site.")} target="_blank" rel="noopener noreferrer" className={`num ${link}`}>
                    WhatsApp {NEGOCIO.whatsappVisivel}
                  </a>
                </li>
              )}
              <li>
                <a href={`mailto:${NEGOCIO.email}`} className={link}>
                  {NEGOCIO.email}
                </a>
              </li>
              <li className="text-creme/75">{NEGOCIO.horario}</li>
              <li className="text-creme/75">{NEGOCIO.promessaResposta}</li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <nav aria-label={t.secoes}>
              <p className={titulo}>{t.secoes}</p>
              <ul className="mt-4 space-y-2.5 text-[0.9375rem]">
                {secoes.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/categoria/${s.slug}`} className={`inline-flex items-center gap-2 ${link}`}>
                      <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: s.cor }} />
                      {s.nome}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label={r.ajuda}>
              <p className={titulo}>{r.ajuda}</p>
              <ul className="mt-4 space-y-2.5 text-[0.9375rem]">
                <li><Link className={link} href="/atendimento">{r.faq}</Link></li>
                <li><Link className={link} href="/atendimento#contato">{r.contato}</Link></li>
                {CONTAS_ABERTAS && <li><Link className={link} href="/conta">{r.rastrearPedido}</Link></li>}
                <li><Link className={link} href="/loja-3d">{copy.cherry.topo.loja3d}</Link></li>
                <li><Link className={link} href="/marcas">{copy.cherry.topo.marcas}</Link></li>
              </ul>
            </nav>
            <nav aria-label={r.institucional}>
              <p className={titulo}>{r.institucional}</p>
              <ul className="mt-4 space-y-2.5 text-[0.9375rem]">
                <li><Link className={link} href="/institucional/quem-somos">{r.quemSomos}</Link></li>
                <li><Link className={link} href="/institucional/politica-de-privacidade">{r.politicaPrivacidade}</Link></li>
                <li><Link className={link} href="/institucional/termos-de-uso">{r.termosUso}</Link></li>
                <li><Link className={link} href="/institucional/politica-de-entrega">{r.politicaEntrega}</Link></li>
                <li><Link className={link} href="/institucional/trocas-e-devolucoes">{r.trocasDevolucoes}</Link></li>
                <li><BotaoPreferenciasCookies className={`text-left ${link}`} /></li>
              </ul>
            </nav>
          </div>
        </div>

        {MEIOS_PAGAMENTO.length > 0 && (
          <ul className="mt-10 flex flex-wrap gap-2" aria-label={r.meiosAceitos}>
            {MEIOS_PAGAMENTO.map((meio) => (
              <li key={meio} className="rounded-full border border-creme/30 px-3 py-1 text-[0.75rem] font-semibold">
                {meio}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-12 flex flex-col gap-2 border-t border-creme/20 pt-6 text-[0.75rem] text-creme/75 md:flex-row md:justify-between">
          <p>
            {r.cnpj} · {NEGOCIO.endereco ? enderecoEmLinha(NEGOCIO.endereco) : NEGOCIO.regiao}
          </p>
          <p>{r.direitos}</p>
        </div>
      </div>

      {/* assinatura: o logo de ponta a ponta, cortado embaixo */}
      <div aria-hidden="true" className="container-bn mt-10 flex select-none justify-center">
        <Logo className="w-full max-w-[880px] translate-y-[8%] text-rosa/90" classeSvg="block h-auto w-full" />
      </div>
    </footer>
  );
}

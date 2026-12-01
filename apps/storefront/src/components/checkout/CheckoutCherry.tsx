"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { copy } from "@/lib/copy";
import { useCarrinho } from "@/lib/carrinho/contexto";
import { REGRAS_VENDA, formatarPreco } from "@/lib/preco";
import { obterMarca } from "@/lib/catalogo/consultas";
import { cotarFrete, criarPedido, enderecoPorCep, type OpcaoFreteServidor } from "@/lib/vendas-api";
import { ImagemProduto } from "@/components/produto/ImagemProduto";

const t = copy.cherry.checkout;
const soDigitos = (v: string) => v.replace(/\D/g, "");

/** mesma conta do servidor, só para mostrar (quem decide o valor é o servidor) */
function previa(subtotal: number, frete: number | null, forma: "pix" | "cartao") {
  const desconto = forma === "pix" ? Math.round((subtotal * REGRAS_VENDA.descontoPixPct) / 100) : 0;
  const total = subtotal - desconto + (frete ?? 0);
  const parcelas =
    forma === "cartao" ? Math.max(1, Math.min(REGRAS_VENDA.maxParcelasSemJuros, Math.floor(total / REGRAS_VENDA.parcelaMinimaCentavos))) : 1;
  return { desconto, total, parcelas };
}

function cpfValido(v: string) {
  const c = soDigitos(v);
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  const dv = (n: number) => {
    let s = 0;
    for (let i = 0; i < n; i++) s += Number(c[i]) * (n + 1 - i);
    const r = (s * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dv(9) === Number(c[9]) && dv(10) === Number(c[10]);
}

/**
 * Checkout da Cherry: dados, entrega (CEP → endereço e frete cotado no
 * servidor) e pagamento (Pix com desconto ou cartão em até 3x). O botão cria o
 * pedido no servidor, que devolve o link do Mercado Pago: a pessoa paga lá e
 * volta para /checkout/retorno.
 */
export function CheckoutCherry() {
  const carrinho = useCarrinho();
  const id = useId();
  const [dados, setDados] = useState({ nome: "", email: "", cpf: "", telefone: "" });
  const [end, setEnd] = useState({ cep: "", logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "" });
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [opcoes, setOpcoes] = useState<OpcaoFreteServidor[] | null>(null);
  const [cotando, setCotando] = useState(false);
  const [freteId, setFreteId] = useState("");
  const [forma, setForma] = useState<"pix" | "cartao">("pix");
  const [erro, setErro] = useState("");
  const [erros, setErros] = useState<Record<string, boolean>>({});
  const [enviando, setEnviando] = useState(false);
  const avisoErro = useRef<HTMLParagraphElement>(null);

  const itens = useMemo(() => carrinho.itens.map((i) => ({ sku: i.sku, quantidade: i.quantidade })), [carrinho.itens]);
  const chaveItens = itens.map((i) => `${i.sku}:${i.quantidade}`).join(",");
  const cep = soDigitos(end.cep);

  // CEP completo: endereço (ViaCEP) e frete (servidor)
  useEffect(() => {
    if (cep.length !== 8) {
      setOpcoes(null);
      return;
    }
    let vivo = true;
    setBuscandoCep(true);
    enderecoPorCep(cep).then((e) => {
      if (!vivo) return;
      setBuscandoCep(false);
      if (e) setEnd((atual) => ({ ...atual, logradouro: e.logradouro || atual.logradouro, bairro: e.bairro || atual.bairro, cidade: e.cidade, uf: e.uf }));
    });
    return () => {
      vivo = false;
    };
  }, [cep]);

  useEffect(() => {
    if (cep.length !== 8 || itens.length === 0) return;
    let vivo = true;
    setCotando(true);
    setErro("");
    cotarFrete(itens, cep).then((r) => {
      if (!vivo) return;
      setCotando(false);
      if (!r.ok) {
        setOpcoes(null);
        setErro(r.erro);
        return;
      }
      setOpcoes(r.dados.opcoes);
      setFreteId((atual) => (r.dados.opcoes.some((o) => o.id === atual) ? atual : (r.dados.opcoes[0]?.id ?? "")));
    });
    return () => {
      vivo = false;
    };
    // a cotação muda com o CEP e com a sacola
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cep, chaveItens]);

  const escolhido = opcoes?.find((o) => o.id === freteId) ?? null;
  const conta = previa(carrinho.subtotalCentavos, escolhido ? escolhido.valorCentavos : null, forma);

  if (carrinho.itens.length === 0 && !enviando) {
    return (
      <div className="container-bn max-w-xl py-16 text-center">
        <h1 className="titulo-cherry text-[clamp(2rem,4vw,2.75rem)] text-vinho">{t.titulo}</h1>
        <p className="mt-3 text-[1rem] text-grafite">{t.sacolaVazia}</p>
        <Link href="/" className="mt-6 inline-flex h-12 items-center rounded-full bg-vinho px-7 font-bold text-white hover:bg-vinho-escuro">
          {t.voltarLoja}
        </Link>
      </div>
    );
  }

  async function finalizar(e: React.FormEvent) {
    e.preventDefault();
    const faltando: Record<string, boolean> = {
      nome: dados.nome.trim().split(/\s+/).length < 2,
      email: !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(dados.email.trim()),
      cpf: !cpfValido(dados.cpf),
      telefone: ![10, 11].includes(soDigitos(dados.telefone).length),
      cep: cep.length !== 8,
      logradouro: !end.logradouro.trim(),
      numero: !end.numero.trim(),
      bairro: !end.bairro.trim(),
      cidade: !end.cidade.trim(),
      uf: !/^[A-Za-z]{2}$/.test(end.uf.trim()),
      frete: !escolhido,
    };
    setErros(faltando);
    if (Object.values(faltando).some(Boolean)) {
      setErro(t.confira);
      requestAnimationFrame(() => avisoErro.current?.focus());
      return;
    }
    setEnviando(true);
    setErro("");
    const r = await criarPedido({
      itens,
      cep,
      freteId,
      forma,
      cliente: { nome: dados.nome.trim(), email: dados.email.trim(), cpf: soDigitos(dados.cpf), telefone: soDigitos(dados.telefone) },
      endereco: { logradouro: end.logradouro, numero: end.numero, complemento: end.complemento, bairro: end.bairro, cidade: end.cidade, uf: end.uf },
    });
    if (!r.ok) {
      setEnviando(false);
      setErro(r.erro);
      requestAnimationFrame(() => avisoErro.current?.focus());
      return;
    }
    // guarda o acesso ao pedido para a volta do Mercado Pago (e para "Meus pedidos")
    try {
      localStorage.setItem("cherry:ultimo-pedido", JSON.stringify({ numero: r.dados.numero, token: r.dados.token }));
    } catch {
      /* sem armazenamento: o link de volta já leva o acesso */
    }
    window.location.assign(r.dados.initPoint);
  }

  const campo = (rotulo: string, nome: string, valor: string, mudar: (v: string) => void, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="flex flex-col gap-1.5 text-[0.875rem] font-semibold text-cacau">
      {rotulo}
      <input
        {...extra}
        name={nome}
        value={valor}
        onChange={(ev) => mudar(ev.target.value)}
        aria-invalid={erros[nome] || undefined}
        className={`h-12 rounded-[14px] border bg-white px-4 text-[1rem] font-normal text-cacau outline-none focus:border-vinho ${
          erros[nome] ? "border-erro" : "border-cacau/20"
        }`}
      />
    </label>
  );

  const secao = "rounded-[28px] bg-white p-5 md:p-7";
  const tituloSecao = "titulo-cherry text-[1.5rem] text-cacau";

  return (
    <form onSubmit={finalizar} noValidate className="container-bn py-8 md:py-12">
      <h1 className="titulo-cherry text-[clamp(2.25rem,5vw,3.5rem)] text-vinho">{t.titulo}</h1>
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="flex flex-col gap-5">
          <fieldset className={secao}>
            <legend className="sr-only">{t.dados}</legend>
            <h2 className={tituloSecao} aria-hidden="true">{t.dados}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">{campo(t.nome, "nome", dados.nome, (v) => setDados({ ...dados, nome: v }), { autoComplete: "name" })}</div>
              {campo(t.email, "email", dados.email, (v) => setDados({ ...dados, email: v }), { type: "email", autoComplete: "email", inputMode: "email" })}
              {campo(t.telefone, "telefone", dados.telefone, (v) => setDados({ ...dados, telefone: v }), { type: "tel", autoComplete: "tel-national", inputMode: "tel" })}
              {campo(t.cpf, "cpf", dados.cpf, (v) => setDados({ ...dados, cpf: v }), { inputMode: "numeric", maxLength: 14 })}
            </div>
          </fieldset>

          <fieldset className={secao}>
            <legend className="sr-only">{t.entrega}</legend>
            <h2 className={tituloSecao} aria-hidden="true">{t.entrega}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-6">
              <div className="sm:col-span-2">
                {campo(t.cep, "cep", end.cep, (v) => setEnd({ ...end, cep: v }), { inputMode: "numeric", autoComplete: "postal-code", maxLength: 9 })}
              </div>
              <p className="self-end pb-3 text-[0.8125rem] text-cinza sm:col-span-4" aria-live="polite">
                {buscandoCep ? t.buscandoCep : ""}
              </p>
              <div className="sm:col-span-4">{campo(t.logradouro, "logradouro", end.logradouro, (v) => setEnd({ ...end, logradouro: v }), { autoComplete: "address-line1" })}</div>
              <div className="sm:col-span-2">{campo(t.numero, "numero", end.numero, (v) => setEnd({ ...end, numero: v }))}</div>
              <div className="sm:col-span-3">{campo(t.complemento, "complemento", end.complemento, (v) => setEnd({ ...end, complemento: v }), { autoComplete: "address-line2" })}</div>
              <div className="sm:col-span-3">{campo(t.bairro, "bairro", end.bairro, (v) => setEnd({ ...end, bairro: v }))}</div>
              <div className="sm:col-span-4">{campo(t.cidade, "cidade", end.cidade, (v) => setEnd({ ...end, cidade: v }), { autoComplete: "address-level2" })}</div>
              <div className="sm:col-span-2">{campo(t.uf, "uf", end.uf, (v) => setEnd({ ...end, uf: v.toUpperCase() }), { maxLength: 2, autoComplete: "address-level1" })}</div>
            </div>

            <div className="mt-6" aria-live="polite">
              {cotando && <p className="text-[0.9375rem] text-grafite">{t.calculandoFrete}</p>}
              {opcoes && !cotando && (
                <fieldset>
                  <legend className="text-[0.875rem] font-semibold text-cacau">{t.escolhaFrete}</legend>
                  <ul className="mt-2 flex flex-col gap-2">
                    {opcoes.map((o) => (
                      <li key={o.id}>
                        <label
                          className={`flex cursor-pointer items-center gap-3 rounded-[16px] border px-4 py-3 ${
                            freteId === o.id ? "border-vinho bg-rosa/50" : "border-cacau/15"
                          }`}
                        >
                          <input type="radio" name={`${id}-frete`} value={o.id} checked={freteId === o.id} onChange={() => setFreteId(o.id)} className="h-4 w-4 accent-[var(--color-vinho)]" />
                          <span className="grow">
                            <span className="block text-[0.9375rem] font-semibold text-cacau">
                              {o.empresa} {o.nome}
                            </span>
                            <span className="block text-[0.8125rem] text-grafite">{t.prazo(o.prazoDias)}</span>
                          </span>
                          <span className={`num text-[0.9375rem] font-bold ${o.gratis ? "text-sucesso" : "text-cacau"}`}>
                            {o.gratis ? t.gratis : formatarPreco(o.valorCentavos)}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </fieldset>
              )}
            </div>
          </fieldset>

          <fieldset className={secao}>
            <legend className="sr-only">{t.pagamento}</legend>
            <h2 className={tituloSecao} aria-hidden="true">{t.pagamento}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(["pix", "cartao"] as const).map((f) => (
                <label
                  key={f}
                  className={`flex cursor-pointer items-start gap-3 rounded-[20px] border p-4 ${forma === f ? "border-vinho bg-rosa/50" : "border-cacau/15"}`}
                >
                  <input type="radio" name={`${id}-forma`} value={f} checked={forma === f} onChange={() => setForma(f)} className="mt-1 h-4 w-4 accent-[var(--color-vinho)]" />
                  <span>
                    <span className="block text-[1rem] font-bold text-cacau">{f === "pix" ? t.pix : t.cartao}</span>
                    <span className="mt-0.5 block text-[0.8125rem] text-grafite">
                      {f === "pix" ? t.pixTexto(REGRAS_VENDA.descontoPixPct) : t.cartaoTexto(previa(carrinho.subtotalCentavos, escolhido?.valorCentavos ?? 0, "cartao").parcelas)}
                    </span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-4 text-[0.8125rem] text-grafite">{t.seguro}</p>
          </fieldset>
        </div>

        <aside className={`${secao} lg:sticky lg:top-40`} aria-labelledby={`${id}-resumo`}>
          <h2 id={`${id}-resumo`} className={tituloSecao}>{t.resumo}</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {carrinho.itens.map((i) => (
              <li key={i.sku} className="flex items-center gap-3">
                <span className="w-14 shrink-0 overflow-hidden rounded-[12px] bg-white ring-1 ring-cacau/10">
                  <ImagemProduto produto={i.produto} alt="" sizes="56px" />
                </span>
                <span className="min-w-0 grow">
                  <span className="block text-[0.6875rem] font-bold uppercase tracking-[0.1em] text-vinho">{obterMarca(i.produto.marca)?.nome}</span>
                  <span className="line-clamp-2 text-[0.8125rem] text-cacau">{i.produto.titulo}</span>
                  <span className="num text-[0.75rem] text-cinza">{i.quantidade} ×</span>
                </span>
                <span className="num shrink-0 text-[0.875rem] font-semibold text-cacau">{formatarPreco(i.variante.precoPor * i.quantidade)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 flex flex-col gap-2 border-t border-cacau/10 pt-4 text-[0.9375rem]">
            <div className="flex justify-between">
              <dt className="text-grafite">{t.produtos}</dt>
              <dd className="num text-cacau">{formatarPreco(carrinho.subtotalCentavos)}</dd>
            </div>
            {conta.desconto > 0 && (
              <div className="flex justify-between">
                <dt className="text-grafite">{t.descontoPix}</dt>
                <dd className="num text-sucesso">-{formatarPreco(conta.desconto)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-grafite">{t.frete}</dt>
              <dd className="num text-cacau">{escolhido ? (escolhido.gratis ? t.gratis : formatarPreco(escolhido.valorCentavos)) : t.freteACalcular}</dd>
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t border-cacau/10 pt-3">
              <dt className="font-bold text-cacau">{t.total}</dt>
              <dd className="num titulo-cherry text-[1.75rem] text-cacau">{formatarPreco(conta.total)}</dd>
            </div>
            {forma === "cartao" && conta.parcelas > 1 && (
              <p className="num text-right text-[0.8125rem] text-grafite">{t.parcelas(conta.parcelas, formatarPreco(Math.round(conta.total / conta.parcelas)))}</p>
            )}
          </dl>
          <p ref={avisoErro} tabIndex={-1} role="alert" className={`mt-4 rounded-[12px] text-[0.875rem] text-erro ${erro ? "bg-erro/10 px-3 py-2" : ""}`}>
            {erro}
          </p>
          <button
            type="submit"
            disabled={enviando}
            className="mt-3 flex h-14 w-full items-center justify-center rounded-full bg-vinho text-[1rem] font-bold text-white transition-colors hover:bg-vinho-escuro disabled:opacity-60"
          >
            {enviando ? t.abrindo : t.irPagar}
          </button>
          <p className="mt-3 text-[0.75rem] text-cinza">{t.aviso}</p>
        </aside>
      </div>
    </form>
  );
}

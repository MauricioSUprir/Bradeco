import express from "express";
import { aplicarFreteGratis, calcularResumo, FORMAS } from "./regras.mjs";
import { emailValido, gerarToken, hashToken, iguaisSeguro, normalizarEmail, tokenDoCabecalho } from "./seguranca.mjs";
import { limitarPorIp } from "./limite.mjs";
import { assinaturaValida } from "./mercadopago.mjs";
import { mascarar } from "./email.mjs";

/**
 * Pedido da Cherry, do carrinho ao pago.
 *
 * Regra de ouro: o navegador manda só O QUE (SKU e quantidade), PARA ONDE
 * (CEP e endereço), o frete escolhido e a forma de pagamento. Preço,
 * desconto do Pix, frete, total e número do pedido saem daqui.
 *
 *   POST /frete/cotar                 opções de frete e subtotal para o carrinho
 *   POST /pedidos                     cria o pedido e o pagamento no Mercado Pago
 *   GET  /pedidos/:numero             situação (com o token do pedido)
 *   POST /pedidos/:numero/conferir    confere um pagamento na volta do Mercado Pago
 *   POST /webhooks/mercadopago        aviso do Mercado Pago (conferido na API)
 */

export const MAX_ITENS = 30;
export const MAX_QTD = 20;

const soDigitos = (v) => String(v ?? "").replace(/\D/g, "");

export function cpfValido(valor) {
  const c = soDigitos(valor);
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  const dv = (n) => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += Number(c[i]) * (n + 1 - i);
    const r = (soma * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dv(9) === Number(c[9]) && dv(10) === Number(c[10]);
}

export const formatarNumero = (n) => `CB${1000 + n}`;
const reais = (centavos) => Number((centavos / 100).toFixed(2));
const brl = (centavos) => (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

class ErroPedido extends Error {
  constructor(mensagem, status = 400) {
    super(mensagem);
    this.status = status;
  }
}

/** confere e resolve os itens no catálogo do servidor (preço e estoque daqui, nunca do navegador) */
export function resolverItens(itens, catalogo) {
  if (!Array.isArray(itens) || itens.length === 0) throw new ErroPedido("A sacola está vazia.");
  if (itens.length > MAX_ITENS) throw new ErroPedido(`No máximo ${MAX_ITENS} produtos diferentes por pedido.`);
  const juntos = new Map();
  for (const i of itens) {
    const sku = String(i?.sku ?? "");
    const qtd = Number(i?.quantidade);
    if (!sku || !Number.isInteger(qtd) || qtd < 1 || qtd > MAX_QTD) throw new ErroPedido("Quantidade inválida na sacola.");
    juntos.set(sku, (juntos.get(sku) ?? 0) + qtd);
  }
  return [...juntos].map(([sku, quantidade]) => {
    const item = catalogo.obter(sku);
    if (!item) throw new ErroPedido("Um produto da sacola não está mais à venda. Atualize a sacola.");
    if (quantidade > MAX_QTD) throw new ErroPedido("Quantidade inválida na sacola.");
    if (quantidade > item.estoque) throw new ErroPedido(`Só temos ${item.estoque} unidade(s) de "${item.titulo}".`);
    return { item, quantidade };
  });
}

function validarCep(cep) {
  const c = soDigitos(cep);
  if (c.length !== 8) throw new ErroPedido("CEP inválido.");
  return c;
}

function validarCliente(cliente) {
  const nome = String(cliente?.nome ?? "").trim().replace(/\s+/g, " ");
  const email = normalizarEmail(cliente?.email);
  const cpf = soDigitos(cliente?.cpf);
  const telefone = soDigitos(cliente?.telefone);
  if (nome.length < 5 || !nome.includes(" ") || nome.length > 120) throw new ErroPedido("Informe o nome completo.");
  if (!emailValido(email)) throw new ErroPedido("E-mail inválido.");
  if (!cpfValido(cpf)) throw new ErroPedido("CPF inválido.");
  if (telefone.length < 10 || telefone.length > 11) throw new ErroPedido("Telefone inválido (DDD + número).");
  return { nome, email, cpf, telefone };
}

function validarEndereco(e, cep) {
  const campo = (v, max) => String(v ?? "").trim().slice(0, max);
  const endereco = {
    cep,
    logradouro: campo(e?.logradouro, 120),
    numero: campo(e?.numero, 20),
    complemento: campo(e?.complemento, 60),
    bairro: campo(e?.bairro, 80),
    cidade: campo(e?.cidade, 80),
    uf: campo(e?.uf, 2).toUpperCase(),
  };
  if (!endereco.logradouro || !endereco.numero || !endereco.bairro || !endereco.cidade || !/^[A-Z]{2}$/.test(endereco.uf)) {
    throw new ErroPedido("Endereço incompleto.");
  }
  return endereco;
}

export function rotasPedidos({ repo, email, config, agora, catalogo, regras, frete, mercadoPago }) {
  const r = express.Router();
  const prontas = () => Boolean(frete && mercadoPago && config.vendasProntas);

  async function cotarFrete(cep, resolvidos) {
    const subtotalCentavos = resolvidos.reduce((s, { item, quantidade }) => s + item.precoCentavos * quantidade, 0);
    let opcoes;
    try {
      opcoes = await frete.cotar({ cepDestino: cep, itens: resolvidos });
    } catch (e) {
      console.error("[frete]", e.message);
      throw new ErroPedido("Não conseguimos calcular o frete agora. Tente de novo em instantes.", 502);
    }
    if (opcoes.length === 0) throw new ErroPedido("Não encontramos frete para esse CEP.", 422);
    return { subtotalCentavos, opcoes: aplicarFreteGratis(opcoes, subtotalCentavos, regras) };
  }

  const responderErro = (res, e) => {
    if (e instanceof ErroPedido) return res.status(e.status).json({ erro: e.message });
    console.error("[pedidos]", e);
    return res.status(500).json({ erro: "Não deu certo agora. Tente de novo em instantes." });
  };

  r.post("/frete/cotar", limitarPorIp({ max: 30, janelaMs: 60_000, agora }), async (req, res) => {
    if (!frete) return res.status(503).json({ erro: "Frete ainda não está disponível." });
    try {
      const cep = validarCep(req.body?.cep);
      const resolvidos = resolverItens(req.body?.itens, catalogo);
      const { subtotalCentavos, opcoes } = await cotarFrete(cep, resolvidos);
      res.json({ subtotalCentavos, opcoes, regras: { descontoPixPct: regras.descontoPixPct, freteGratisAPartirCentavos: regras.freteGratisAPartirCentavos } });
    } catch (e) {
      responderErro(res, e);
    }
  });

  r.post("/pedidos", limitarPorIp({ max: 10, janelaMs: 10 * 60_000, agora }), async (req, res) => {
    if (!prontas()) return res.status(503).json({ erro: "As compras pelo site ainda não abriram." });
    try {
      const corpo = req.body ?? {};
      const cep = validarCep(corpo.cep);
      const resolvidos = resolverItens(corpo.itens, catalogo);
      const forma = String(corpo.forma ?? "");
      if (!FORMAS.includes(forma)) throw new ErroPedido("Escolha Pix ou cartão.");
      const cliente = validarCliente(corpo.cliente);
      const endereco = validarEndereco(corpo.endereco, cep);

      // o frete é cotado de novo aqui: vale o preço de agora, não o que o navegador viu
      const { subtotalCentavos, opcoes } = await cotarFrete(cep, resolvidos);
      if (subtotalCentavos < regras.pedidoMinimoCentavos) throw new ErroPedido(`O pedido mínimo é ${brl(regras.pedidoMinimoCentavos)}.`);
      const escolhido = opcoes.find((o) => o.id === String(corpo.freteId ?? ""));
      if (!escolhido) throw new ErroPedido("O frete mudou. Escolha a entrega de novo.", 409);
      const resumo = calcularResumo({ subtotalCentavos, freteCentavos: escolhido.valorCentavos, forma, regras });

      const numero = formatarNumero(await repo.proximo("pedidos"));
      const token = gerarToken();
      const pedido = {
        numero,
        tokenHash: hashToken(token),
        status: "aguardando_pagamento",
        criadoEm: new Date(agora()).toISOString(),
        forma,
        itens: resolvidos.map(({ item, quantidade }) => ({
          sku: item.sku,
          titulo: item.titulo,
          quantidade,
          precoCentavos: item.precoCentavos,
        })),
        frete: { id: escolhido.id, nome: escolhido.nome, empresa: escolhido.empresa, prazoDias: escolhido.prazoDias, valorCentavos: escolhido.valorCentavos, gratis: escolhido.gratis },
        resumo,
        cliente,
        endereco,
        pagamentos: [],
      };
      await repo.salvar("pedidos", numero, pedido);

      const preferencia = montarPreferencia({ pedido, token, config });
      let mp;
      try {
        mp = await mercadoPago.criarPreferencia(preferencia, `pedido-${numero}`);
      } catch (e) {
        console.error("[mercadopago]", e.message);
        await repo.salvar("pedidos", numero, { ...pedido, status: "falha_pagamento" });
        throw new ErroPedido("Não conseguimos abrir o pagamento agora. Tente de novo em instantes.", 502);
      }
      await repo.salvar("pedidos", numero, { ...pedido, preferenciaId: mp.id });
      res.status(201).json({ numero, token, initPoint: mp.initPoint, resumo });
    } catch (e) {
      responderErro(res, e);
    }
  });

  /** o dono do pedido prova que é dele pelo token devolvido na criação */
  async function pedidoDoToken(req) {
    const numero = String(req.params.numero ?? "");
    const token = tokenDoCabecalho(req) || String(req.query?.t ?? "");
    const pedido = /^CB\d+$/.test(numero) ? await repo.obter("pedidos", numero) : undefined;
    if (!pedido || !token || !iguaisSeguro(pedido.tokenHash, hashToken(token))) return null;
    return pedido;
  }

  const situacao = (p) => ({
    numero: p.numero,
    status: p.status,
    forma: p.forma,
    resumo: p.resumo,
    frete: { nome: p.frete.nome, prazoDias: p.frete.prazoDias, gratis: p.frete.gratis },
    itens: p.itens.map(({ titulo, quantidade, precoCentavos }) => ({ titulo, quantidade, precoCentavos })),
    primeiroNome: p.cliente.nome.split(" ")[0],
  });

  r.get("/pedidos/:numero", async (req, res) => {
    res.set("Cache-Control", "no-store");
    const pedido = await pedidoDoToken(req);
    if (!pedido) return res.status(404).json({ erro: "Pedido não encontrado." });
    res.json(situacao(pedido));
  });

  // na volta do Mercado Pago, a página de confirmação pede a conferência na hora
  // (o aviso do Mercado Pago pode demorar alguns segundos)
  r.post("/pedidos/:numero/conferir", limitarPorIp({ max: 30, janelaMs: 60_000, agora }), async (req, res) => {
    const pedido = await pedidoDoToken(req);
    if (!pedido) return res.status(404).json({ erro: "Pedido não encontrado." });
    const pagamentoId = String(req.body?.pagamentoId ?? "");
    if (pagamentoId && /^\d+$/.test(pagamentoId) && mercadoPago) {
      await conferirPagamento(pagamentoId).catch((e) => console.error("[conferir]", e.message));
    }
    res.json(situacao((await repo.obter("pedidos", pedido.numero)) ?? pedido));
  });

  /**
   * Consulta o pagamento no Mercado Pago e atualiza o pedido. Só vira "pago"
   * com status aprovado, em reais e no valor exato do pedido. Pode ser chamado
   * várias vezes para o mesmo pagamento: o e-mail sai uma vez só.
   */
  async function conferirPagamento(pagamentoId) {
    const pg = await mercadoPago.obterPagamento(pagamentoId);
    const numero = String(pg.external_reference ?? "");
    const pedido = /^CB\d+$/.test(numero) ? await repo.obter("pedidos", numero) : undefined;
    if (!pedido) return null;
    const registro = { id: String(pg.id), status: pg.status, tipo: pg.payment_type_id ?? null, valorCentavos: Math.round(Number(pg.transaction_amount) * 100), em: new Date(agora()).toISOString() };
    const pagamentos = [...(pedido.pagamentos ?? []).filter((x) => x.id !== registro.id), registro];
    let atualizado = { ...pedido, pagamentos };

    if (pg.status === "approved") {
      const valorCerto = registro.valorCentavos === pedido.resumo.totalCentavos && pg.currency_id === "BRL";
      if (!valorCerto) {
        atualizado = { ...atualizado, status: "divergente" };
        await repo.salvar("pedidos", numero, atualizado);
        if (pedido.status !== "divergente") {
          await avisarLoja(`ATENÇÃO: pagamento divergente no pedido ${numero}`, [
            `O Mercado Pago aprovou ${brl(registro.valorCentavos)} (${pg.currency_id}) no pagamento ${registro.id},`,
            `mas o pedido ${numero} é de ${brl(pedido.resumo.totalCentavos)}. O pedido NÃO foi liberado. Confira no Mercado Pago.`,
          ]);
        }
        return atualizado;
      }
      if (pedido.status !== "pago") {
        atualizado = { ...atualizado, status: "pago", pagoEm: new Date(agora()).toISOString(), pagamentoAprovado: registro.id };
        await repo.salvar("pedidos", numero, atualizado);
        await enviarConfirmacoes(atualizado);
        return atualizado;
      }
    } else if ((pg.status === "refunded" || pg.status === "charged_back") && pedido.status === "pago") {
      atualizado = { ...atualizado, status: "estornado" };
      await avisarLoja(`Pedido ${numero} estornado`, [`O pagamento ${registro.id} do pedido ${numero} foi ${pg.status === "refunded" ? "devolvido" : "contestado"} no Mercado Pago.`]);
    }
    await repo.salvar("pedidos", numero, atualizado);
    return atualizado;
  }

  async function avisarLoja(assunto, linhas) {
    if (!config.emailLoja) return;
    await email.enviar({ para: config.emailLoja, assunto, texto: linhas.join("\n") }).catch((e) => console.error("[email loja]", e.message));
  }

  async function enviarConfirmacoes(p) {
    const itens = p.itens.map((i) => `- ${i.quantidade}× ${i.titulo}: ${brl(i.precoCentavos * i.quantidade)}`);
    const totais = [
      `Produtos: ${brl(p.resumo.subtotalCentavos)}`,
      ...(p.resumo.descontoPixCentavos > 0 ? [`Desconto do Pix: -${brl(p.resumo.descontoPixCentavos)}`] : []),
      `Frete (${p.frete.nome}): ${p.frete.valorCentavos === 0 ? "grátis" : brl(p.frete.valorCentavos)}`,
      `Total pago: ${brl(p.resumo.totalCentavos)}`,
    ];
    const end = p.endereco;
    const enderecoLinha = `${end.logradouro}, ${end.numero}${end.complemento ? ` - ${end.complemento}` : ""} - ${end.bairro}, ${end.cidade}/${end.uf} - CEP ${end.cep}`;
    await email
      .enviar({
        para: p.cliente.email,
        assunto: `Pedido ${p.numero} confirmado - Cherry`,
        texto: [
          `Oi, ${p.cliente.nome.split(" ")[0]}! Recebemos o pagamento do seu pedido ${p.numero}.`,
          "",
          ...itens,
          "",
          ...totais,
          "",
          `Entrega em: ${enderecoLinha}`,
          `Prazo: até ${p.frete.prazoDias} dias úteis depois do envio. Avisamos por e-mail quando sair daqui.`,
          "",
          "Cherry · Beleza do seu jeito",
        ].join("\n"),
      })
      .catch((e) => console.error("[email cliente]", e.message, mascarar(p.cliente.email)));
    await avisarLoja(`Novo pedido pago: ${p.numero} (${brl(p.resumo.totalCentavos)})`, [
      `Pedido ${p.numero}, pago em ${p.pagoEm} (${p.forma === "pix" ? "Pix" : "cartão"}, pagamento ${p.pagamentoAprovado}).`,
      "",
      ...itens.map((l, k) => `${l} [SKU ${p.itens[k].sku}]`),
      "",
      ...totais,
      "",
      `Cliente: ${p.cliente.nome} · CPF ${p.cliente.cpf} · ${p.cliente.email} · tel. ${p.cliente.telefone}`,
      `Entrega: ${enderecoLinha}`,
      `Frete: ${p.frete.empresa} ${p.frete.nome} (serviço ${p.frete.id}), ${p.frete.prazoDias} dias úteis`,
      "",
      "Emitir a NF-e de venda ao consumidor e comprar a etiqueta no Melhor Envio.",
    ]);
  }

  r.post("/webhooks/mercadopago", async (req, res) => {
    const dataId = String(req.query?.["data.id"] ?? req.body?.data?.id ?? "");
    const tipo = String(req.query?.type ?? req.body?.type ?? req.query?.topic ?? "");
    if (config.mpWebhookSecret) {
      const ok = assinaturaValida({
        segredo: config.mpWebhookSecret,
        xSignature: req.headers["x-signature"],
        xRequestId: req.headers["x-request-id"],
        dataId,
      });
      if (!ok) return res.status(401).json({ erro: "Assinatura inválida." });
    }
    // responde logo; o Mercado Pago tenta de novo se não receber 2xx
    res.status(200).json({ ok: true });
    if (tipo !== "payment" || !/^\d+$/.test(dataId) || !mercadoPago) return;
    await conferirPagamento(dataId).catch((e) => console.error("[webhook]", e.message));
  });

  return r;
}

/**
 * Preferência do Checkout Pro. Um item com os produtos (já com o desconto do
 * Pix) e outro com o frete: o total do Mercado Pago bate centavo a centavo com
 * o do pedido. Pix: só Pix. Cartão: crédito em até 3x (sem juros conforme a
 * configuração da conta), sem boleto.
 */
export function montarPreferencia({ pedido, token, config }) {
  const { resumo } = pedido;
  const produtos = resumo.subtotalCentavos - resumo.descontoPixCentavos;
  const qtd = pedido.itens.reduce((s, i) => s + i.quantidade, 0);
  const items = [
    {
      id: pedido.numero,
      title: `Cherry - pedido ${pedido.numero} (${qtd} ${qtd === 1 ? "produto" : "produtos"})`,
      quantity: 1,
      currency_id: "BRL",
      unit_price: reais(produtos),
    },
  ];
  if (resumo.freteCentavos > 0) {
    items.push({ id: `${pedido.numero}-frete`, title: `Frete: ${pedido.frete.nome}`, quantity: 1, currency_id: "BRL", unit_price: reais(resumo.freteCentavos) });
  }
  const volta = (situacao) => `${config.siteUrl}/checkout/retorno/?pedido=${pedido.numero}&t=${encodeURIComponent(token)}&situacao=${situacao}`;
  const excluidos =
    pedido.forma === "pix"
      ? ["credit_card", "debit_card", "prepaid_card", "ticket", "atm"]
      : ["bank_transfer", "ticket", "atm", "debit_card", "prepaid_card"];
  return {
    items,
    external_reference: pedido.numero,
    payer: { name: pedido.cliente.nome, email: pedido.cliente.email },
    payment_methods: {
      excluded_payment_types: excluidos.map((id) => ({ id })),
      installments: pedido.forma === "cartao" ? resumo.parcelasMax : 1,
    },
    back_urls: { success: volta("aprovado"), pending: volta("pendente"), failure: volta("falhou") },
    auto_return: "approved",
    notification_url: `${config.servidorUrlPublica}/webhooks/mercadopago`,
    statement_descriptor: "CHERRY",
    metadata: { pedido: pedido.numero },
  };
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { criarApp } from "../src/app.mjs";
import { montarCatalogo } from "../src/catalogo.mjs";
import { lerRegras, calcularResumo } from "../src/regras.mjs";
import { criarFreteFixo } from "../src/frete.mjs";
import { cpfValido } from "../src/pedidos.mjs";
import { assinaturaValida } from "../src/mercadopago.mjs";

const SITE = "https://cherry.exemplo";
const CPF = "52998224725";
const catalogo = montarCatalogo({
  produtos: [
    { slug: "batom", titulo: "Batom Vermelho", variantes: [{ sku: "B1", tituloVariacao: "Único", precoPor: 5000, estoque: 10, pesoG: 50, medidasCm: [10, 3, 3] }] },
    { slug: "mascara", titulo: "Máscara Capilar", variantes: [{ sku: "M1", tituloVariacao: "500g", precoPor: 12000, estoque: 2, pesoG: 600, medidasCm: [10, 10, 10] }] },
    { slug: "sem-preco", titulo: "Sem preço", variantes: [{ sku: "X1", precoPor: 0, estoque: 5 }] },
  ],
});
const regras = lerRegras(); // o arquivo de verdade do site: 3% Pix, 3x, frete grátis R$ 199
const OPCOES = [
  { id: "1", nome: "PAC", empresa: "Correios", valorCentavos: 2190, prazoDias: 7 },
  { id: "2", nome: "SEDEX", empresa: "Correios", valorCentavos: 3490, prazoDias: 3 },
];

function mercadoPagoFalso() {
  const preferencias = [];
  const pagamentos = new Map();
  return {
    preferencias,
    pagamentos,
    async criarPreferencia(corpo) {
      preferencias.push(corpo);
      return { id: `pref-${preferencias.length}`, initPoint: `https://mp.exemplo/checkout/${preferencias.length}` };
    },
    async obterPagamento(id) {
      const p = pagamentos.get(String(id));
      if (!p) throw new Error("não existe");
      return p;
    },
  };
}

function montar(extra = {}) {
  const mp = mercadoPagoFalso();
  const enviados = [];
  const email = { async enviar(m) { enviados.push(m); } };
  const config = { siteUrl: SITE, servidorUrlPublica: "https://api.exemplo", vendasProntas: true, emailLoja: "loja@exemplo.com", ...extra };
  const app = criarApp({ config, catalogo, regras, frete: criarFreteFixo(OPCOES), mercadoPago: mp, email });
  return { app, mp, enviados };
}

async function comServidor(app, fn) {
  const srv = app.listen(0);
  await new Promise((r) => srv.once("listening", r));
  try {
    await fn(`http://127.0.0.1:${srv.address().port}`);
  } finally {
    srv.close();
  }
}

const post = (url, corpo, headers = {}) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(corpo) });

const pedidoBase = (extra = {}) => ({
  itens: [{ sku: "B1", quantidade: 2 }],
  cep: "01310-100",
  freteId: "1",
  forma: "pix",
  cliente: { nome: "Maria Silva", email: "Maria@Exemplo.com", cpf: CPF, telefone: "(11) 98888-7777" },
  endereco: { logradouro: "Av. Paulista", numero: "1000", bairro: "Bela Vista", cidade: "São Paulo", uf: "sp" },
  ...extra,
});

test("as regras de venda do site valem no servidor", () => {
  assert.deepEqual(
    { pix: regras.descontoPixPct, parcelas: regras.maxParcelasSemJuros, minima: regras.parcelaMinimaCentavos, gratis: regras.freteGratisAPartirCentavos },
    { pix: 3, parcelas: 3, minima: 3000, gratis: 19900 }
  );
  // 3% no Pix só sobre os produtos; frete cheio
  assert.deepEqual(calcularResumo({ subtotalCentavos: 10000, freteCentavos: 2190, forma: "pix", regras }), {
    subtotalCentavos: 10000, descontoPixCentavos: 300, freteCentavos: 2190, totalCentavos: 11890, parcelasMax: 1,
  });
  // cartão: até 3x, parcela mínima R$ 30
  assert.equal(calcularResumo({ subtotalCentavos: 5000, freteCentavos: 2190, forma: "cartao", regras }).parcelasMax, 2);
  assert.equal(calcularResumo({ subtotalCentavos: 50000, freteCentavos: 0, forma: "cartao", regras }).parcelasMax, 3);
  assert.equal(calcularResumo({ subtotalCentavos: 2000, freteCentavos: 0, forma: "cartao", regras }).parcelasMax, 1);
});

test("cotação: preço do servidor e frete grátis acima de R$ 199 na opção mais barata", async () => {
  const { app } = montar();
  await comServidor(app, async (base) => {
    let r = await post(`${base}/frete/cotar`, { itens: [{ sku: "B1", quantidade: 1, precoCentavos: 1 }], cep: "01310100" });
    let d = await r.json();
    assert.equal(r.status, 200);
    assert.equal(d.subtotalCentavos, 5000); // o preço mandado pelo navegador é ignorado
    assert.deepEqual(d.opcoes.map((o) => [o.id, o.valorCentavos, o.gratis]), [["1", 2190, false], ["2", 3490, false]]);

    r = await post(`${base}/frete/cotar`, { itens: [{ sku: "B1", quantidade: 4 }], cep: "01310100" }); // R$ 200
    d = await r.json();
    assert.deepEqual(d.opcoes.map((o) => [o.id, o.valorCentavos, o.gratis]), [["1", 0, true], ["2", 3490, false]]);
  });
});

test("sacola inválida: SKU sem preço, quantidade errada, acima do estoque, CEP ruim", async () => {
  const { app } = montar();
  await comServidor(app, async (base) => {
    for (const [corpo, trecho] of [
      [{ itens: [{ sku: "X1", quantidade: 1 }], cep: "01310100" }, "não está mais à venda"],
      [{ itens: [{ sku: "B1", quantidade: 0 }], cep: "01310100" }, "Quantidade inválida"],
      [{ itens: [{ sku: "B1", quantidade: 1.5 }], cep: "01310100" }, "Quantidade inválida"],
      [{ itens: [{ sku: "M1", quantidade: 3 }], cep: "01310100" }, "Só temos 2"],
      [{ itens: [{ sku: "B1", quantidade: 1 }], cep: "123" }, "CEP inválido"],
      [{ itens: [], cep: "01310100" }, "vazia"],
    ]) {
      const r = await post(`${base}/frete/cotar`, corpo);
      assert.equal(r.status, 400, JSON.stringify(corpo));
      assert.match((await r.json()).erro, new RegExp(trecho));
    }
  });
});

test("pedido no Pix: total do servidor, 3% de desconto, preferência só com Pix e valores que batem", async () => {
  const { app, mp } = montar();
  await comServidor(app, async (base) => {
    const r = await post(`${base}/pedidos`, pedidoBase({ totalCentavos: 1, desconto: 99 }));
    const d = await r.json();
    assert.equal(r.status, 201, JSON.stringify(d));
    assert.match(d.numero, /^CB\d+$/);
    assert.ok(d.token.length > 20);
    assert.equal(d.initPoint, "https://mp.exemplo/checkout/1");
    assert.deepEqual(d.resumo, { subtotalCentavos: 10000, descontoPixCentavos: 300, freteCentavos: 2190, totalCentavos: 11890, parcelasMax: 1 });

    const pref = mp.preferencias[0];
    assert.equal(pref.external_reference, d.numero);
    const soma = pref.items.reduce((s, i) => s + Math.round(i.unit_price * 100) * i.quantity, 0);
    assert.equal(soma, 11890);
    const excluidos = pref.payment_methods.excluded_payment_types.map((x) => x.id);
    assert.ok(excluidos.includes("credit_card") && excluidos.includes("ticket") && !excluidos.includes("bank_transfer"));
    assert.equal(pref.notification_url, "https://api.exemplo/webhooks/mercadopago");
    assert.ok(pref.back_urls.success.startsWith(`${SITE}/checkout/retorno/?pedido=${d.numero}&t=`));
  });
});

test("pedido no cartão: sem desconto, até 3x, sem Pix nem boleto", async () => {
  const { app, mp } = montar();
  await comServidor(app, async (base) => {
    const r = await post(`${base}/pedidos`, pedidoBase({ forma: "cartao", itens: [{ sku: "M1", quantidade: 2 }], freteId: "2" }));
    const d = await r.json();
    assert.equal(r.status, 201, JSON.stringify(d));
    // R$ 240 em produtos passa de R$ 199: a opção mais barata (PAC) é grátis, mas a pessoa escolheu SEDEX
    assert.deepEqual(d.resumo, { subtotalCentavos: 24000, descontoPixCentavos: 0, freteCentavos: 3490, totalCentavos: 27490, parcelasMax: 3 });
    const pref = mp.preferencias[0];
    assert.equal(pref.payment_methods.installments, 3);
    const excluidos = pref.payment_methods.excluded_payment_types.map((x) => x.id);
    assert.ok(excluidos.includes("bank_transfer") && excluidos.includes("ticket") && !excluidos.includes("credit_card"));
  });
});

test("pedido recusado com dado ruim e com frete que não existe mais", async () => {
  const { app, mp } = montar();
  await comServidor(app, async (base) => {
    const casos = [
      [pedidoBase({ cliente: { ...pedidoBase().cliente, cpf: "11111111111" } }), 400, "CPF"],
      [pedidoBase({ cliente: { ...pedidoBase().cliente, email: "sem-arroba" } }), 400, "E-mail"],
      [pedidoBase({ cliente: { ...pedidoBase().cliente, nome: "Maria" } }), 400, "nome completo"],
      [pedidoBase({ endereco: { ...pedidoBase().endereco, uf: "" } }), 400, "Endereço"],
      [pedidoBase({ forma: "boleto" }), 400, "Pix ou cartão"],
      [pedidoBase({ freteId: "99" }), 409, "frete mudou"],
    ];
    for (const [corpo, status, trecho] of casos) {
      const r = await post(`${base}/pedidos`, corpo);
      assert.equal(r.status, status);
      assert.match((await r.json()).erro, new RegExp(trecho));
    }
    assert.equal(mp.preferencias.length, 0);
  });
});

test("sem as chaves de verdade, o servidor não aceita pedido", async () => {
  const { app } = montar({ vendasProntas: false });
  await comServidor(app, async (base) => {
    const r = await post(`${base}/pedidos`, pedidoBase());
    assert.equal(r.status, 503);
  });
});

test("pagamento: só vira pago depois de conferir na API, no valor exato; e-mail sai uma vez", async () => {
  const { app, mp, enviados } = montar();
  await comServidor(app, async (base) => {
    const { numero, token } = await (await post(`${base}/pedidos`, pedidoBase())).json();
    const situacao = async () => (await fetch(`${base}/pedidos/${numero}`, { headers: { Authorization: `Bearer ${token}` } })).json();

    // aviso de um pagamento pendente: continua aguardando
    mp.pagamentos.set("111", { id: 111, status: "pending", external_reference: numero, transaction_amount: 118.9, currency_id: "BRL" });
    await post(`${base}/webhooks/mercadopago?data.id=111&type=payment`, { type: "payment", data: { id: "111" } });
    await new Promise((r) => setTimeout(r, 30));
    assert.equal((await situacao()).status, "aguardando_pagamento");

    // aprovado no valor certo: pago, e-mail para a cliente e para a loja
    mp.pagamentos.set("111", { id: 111, status: "approved", external_reference: numero, transaction_amount: 118.9, currency_id: "BRL", payment_type_id: "bank_transfer" });
    await post(`${base}/webhooks/mercadopago?data.id=111&type=payment`, {});
    await post(`${base}/webhooks/mercadopago?data.id=111&type=payment`, {}); // aviso repetido
    await new Promise((r) => setTimeout(r, 30));
    const s = await situacao();
    assert.equal(s.status, "pago");
    assert.equal(s.primeiroNome, "Maria");
    assert.equal(s.cliente, undefined); // a página de status não expõe CPF, e-mail ou endereço
    assert.deepEqual(enviados.map((e) => e.para).sort(), ["loja@exemplo.com", "maria@exemplo.com"]);
    assert.match(enviados.find((e) => e.para === "loja@exemplo.com").texto, /CPF 52998224725/);
  });
});

test("pagamento aprovado com valor diferente não libera o pedido e avisa a loja", async () => {
  const { app, mp, enviados } = montar();
  await comServidor(app, async (base) => {
    const { numero, token } = await (await post(`${base}/pedidos`, pedidoBase())).json();
    mp.pagamentos.set("222", { id: 222, status: "approved", external_reference: numero, transaction_amount: 1.0, currency_id: "BRL" });
    const r = await post(`${base}/pedidos/${numero}/conferir`, { pagamentoId: "222" }, { Authorization: `Bearer ${token}` });
    assert.equal((await r.json()).status, "divergente");
    assert.equal(enviados.length, 1);
    assert.equal(enviados[0].para, "loja@exemplo.com");
  });
});

test("situação do pedido exige o token dele", async () => {
  const { app } = montar();
  await comServidor(app, async (base) => {
    const { numero } = await (await post(`${base}/pedidos`, pedidoBase())).json();
    assert.equal((await fetch(`${base}/pedidos/${numero}`)).status, 404);
    assert.equal((await fetch(`${base}/pedidos/${numero}?t=chute`)).status, 404);
  });
});

test("aviso do Mercado Pago com segredo: assinatura errada é recusada", async () => {
  const segredo = "segredo-de-teste";
  const { app, mp } = montar({ mpWebhookSecret: segredo });
  await comServidor(app, async (base) => {
    const r = await post(`${base}/webhooks/mercadopago?data.id=333&type=payment`, {}, { "x-signature": "ts=1,v1=errado", "x-request-id": "abc" });
    assert.equal(r.status, 401);
    const ts = "1764699137";
    const v1 = createHmac("sha256", segredo).update(`id:333;request-id:abc;ts:${ts};`).digest("hex");
    mp.pagamentos.set("333", { id: 333, status: "pending", external_reference: "CB999", transaction_amount: 1, currency_id: "BRL" });
    const ok = await post(`${base}/webhooks/mercadopago?data.id=333&type=payment`, {}, { "x-signature": `ts=${ts},v1=${v1}`, "x-request-id": "abc" });
    assert.equal(ok.status, 200);
  });
  assert.equal(assinaturaValida({ segredo: "", xSignature: "ts=1,v1=x", xRequestId: "a", dataId: "1" }), false);
});

test("CORS só para o endereço do site", async () => {
  const { app } = montar();
  await comServidor(app, async (base) => {
    const bom = await fetch(`${base}/frete/cotar`, { method: "OPTIONS", headers: { Origin: SITE } });
    assert.equal(bom.headers.get("access-control-allow-origin"), SITE);
    const ruim = await fetch(`${base}/frete/cotar`, { method: "OPTIONS", headers: { Origin: "https://outro.exemplo" } });
    assert.equal(ruim.headers.get("access-control-allow-origin"), null);
  });
});

test("CPF: dígitos verificadores", () => {
  assert.equal(cpfValido("529.982.247-25"), true);
  assert.equal(cpfValido("529.982.247-24"), false);
  assert.equal(cpfValido("000.000.000-00"), false);
});

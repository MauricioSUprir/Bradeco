import { test } from "node:test";
import assert from "node:assert/strict";
import { criarFreteMelhorEnvio } from "../src/frete.mjs";

test("Melhor Envio: manda medidas em cm, peso em kg, seguro em reais; lê custom_price e soma o dia de postagem", async () => {
  let pedido;
  const fetchFalso = async (url, init) => {
    pedido = { url, init, corpo: JSON.parse(init.body) };
    return new Response(
      JSON.stringify([
        { id: 1, name: "PAC", price: "25.00", custom_price: "21.90", delivery_time: 8, custom_delivery_time: 7, company: { name: "Correios" } },
        { id: 2, name: "SEDEX", price: "40.00", custom_price: "34.90", custom_delivery_time: 3, company: { name: "Correios" } },
        { id: 3, name: "Jadlog", error: "Serviço indisponível para o trecho." },
      ]),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };
  const frete = criarFreteMelhorEnvio({ token: "tk", userAgent: "Cherry (contato@exemplo.com)", fetch: fetchFalso });
  const opcoes = await frete.cotar({
    cepDestino: "01310100",
    itens: [{ item: { sku: "B1", precoCentavos: 5090, pesoG: 50, medidasCm: [10, 3, 4] }, quantidade: 2 }],
  });
  assert.equal(pedido.url, "https://melhorenvio.com.br/api/v2/me/shipment/calculate");
  assert.equal(pedido.init.headers.Authorization, "Bearer tk");
  assert.equal(pedido.init.headers["User-Agent"], "Cherry (contato@exemplo.com)");
  assert.deepEqual(pedido.corpo.from, { postal_code: "13289010" });
  assert.deepEqual(pedido.corpo.products[0], { id: "B1", height: 10, width: 3, length: 4, weight: 0.05, insurance_value: 50.9, quantity: 2 });
  assert.deepEqual(opcoes, [
    { id: "1", nome: "PAC", empresa: "Correios", valorCentavos: 2190, prazoDias: 8 },
    { id: "2", nome: "SEDEX", empresa: "Correios", valorCentavos: 3490, prazoDias: 4 },
  ]);
});

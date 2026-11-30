import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MARKUP_VAREJO,
  aplicarPrecoVarejo,
  ehProvador,
  precoVarejo,
  reaisParaCentavos,
  removerPrecos,
} from "../scripts/preco-varejo.mjs";

const catalogo = {
  origem: "teste",
  produtos: [
    {
      slug: "a",
      variantes: [
        { sku: "RIT437", precoDe: 4000, precoPor: 3553, estoque: 20 },
        { sku: "SEM-CUSTO", precoDe: null, precoPor: 1000, estoque: 5 },
      ],
    },
  ],
};

test("o markup é 2,0 sobre o custo, em centavos inteiros", () => {
  assert.equal(MARKUP_VAREJO, 2.0);
  assert.equal(precoVarejo(2090), 4180);
  assert.equal(precoVarejo(1), 2);
  assert.equal(precoVarejo(0), null);
  assert.equal(precoVarejo(-5), null);
  assert.equal(precoVarejo(NaN), null);
  assert.equal(precoVarejo(undefined), null);
});

test("custo do Hub em reais vira centavos sem erro de arredondamento", () => {
  assert.equal(reaisParaCentavos(20.9), 2090);
  assert.equal(reaisParaCentavos(6.05), 605);
  assert.equal(reaisParaCentavos("12,45"), 1245);
});

test("aplica o preço de varejo e nunca herda o preço de distribuidora", () => {
  const { catalogo: novo, semCusto } = aplicarPrecoVarejo(catalogo, new Map([["RIT437", 2090]]));
  const [comCusto, semPreco] = novo.produtos[0].variantes;
  assert.equal(novo.politicaPreco, "custo-x2");
  assert.deepEqual({ precoPor: comCusto.precoPor, precoDe: comCusto.precoDe, estoque: comCusto.estoque }, { precoPor: 4180, precoDe: null, estoque: 20 });
  // sem custo: sem preço e sem estoque (não dá para comprar)
  assert.deepEqual({ precoPor: semPreco.precoPor, estoque: semPreco.estoque }, { precoPor: 0, estoque: 0 });
  assert.deepEqual(semCusto, ["SEM-CUSTO"]);
  // o custo nunca vai para o catálogo publicado
  assert.doesNotMatch(JSON.stringify(novo), /custo"?\s*:/i);
  // o original não muda
  assert.equal(catalogo.produtos[0].variantes[0].precoPor, 3553);
});

test("sem custo nenhum, o catálogo fica sem preço", () => {
  const novo = removerPrecos(catalogo);
  assert.equal(novo.politicaPreco, "aguardando-custo");
  assert.ok(novo.produtos[0].variantes.every((v) => v.precoPor === 0 && v.precoDe === null));
});

test("provador (tester) sai do catálogo de varejo", () => {
  assert.equal(ehProvador("Oceane Prov Glossy Me - Brilho Labial"), true);
  assert.equal(ehProvador("Provador Base Líquida"), true);
  assert.equal(ehProvador("Tester Perfume 100ml"), true);
  assert.equal(ehProvador("Provence Creme de Mãos"), false);
  const comProvador = { produtos: [...catalogo.produtos, { slug: "p", titulo: "Oceane Prov Gloss", variantes: [{ sku: "X-1", precoDe: null, precoPor: 1, estoque: 3 }] }] };
  const { catalogo: novo } = aplicarPrecoVarejo(comProvador, new Map([["X-1", 500]]));
  assert.equal(novo.produtos.some((p) => p.slug === "p"), false);
});

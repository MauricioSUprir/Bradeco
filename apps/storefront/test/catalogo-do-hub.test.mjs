import { test } from "node:test";
import assert from "node:assert/strict";
import { atualizarDoHub, MIN_PRODUTOS } from "../scripts/catalogo-do-hub.mjs";

const produto = (slug, variantes, titulo = slug) => ({ slug, titulo, variantes });
const v = (sku, precoPor, estoque, precoDe = null) => ({ sku, precoPor, estoque, precoDe });
// catálogo do Hub com o mínimo de produtos, mais os do teste
const doHub = (...extras) => ({
  atualizadoEm: "2026-12-16T09:10:00.000Z",
  produtos: [...extras, ...Array.from({ length: MIN_PRODUTOS }, (_, i) => produto(`enche-${i}`, [v(`E${i}`, 999, 1)]))],
});

test("mantém o preço de varejo da Cherry e pega o estoque do Hub", () => {
  const anterior = { produtos: [produto("a", [v("A1", 4180, 20)])] };
  const novo = doHub(produto("a", [v("A1", 2090, 3, 2500)]));
  const { catalogo } = atualizarDoHub(anterior, novo);
  const a = catalogo.produtos.find((p) => p.slug === "a").variantes[0];
  assert.deepEqual(a, { sku: "A1", precoPor: 4180, estoque: 3, precoDe: null });
  assert.equal(catalogo.politicaPreco, "custo-x2");
});

test("produto novo ou sem custo não vende e o preço do Hub nunca passa", () => {
  const anterior = { produtos: [produto("b", [v("B1", 0, 0)])] };
  const novo = doHub(produto("b", [v("B1", 1500, 8)]), produto("c", [v("C1", 1200, 5, 1800)]));
  const { catalogo, semCusto, novos } = atualizarDoHub(anterior, novo);
  for (const p of catalogo.produtos) {
    for (const x of p.variantes) {
      assert.equal(x.precoDe, null);
      // só sobra preço que já era da Cherry: aqui, nenhum
      assert.equal(x.precoPor, 0);
      assert.equal(x.estoque, 0);
    }
  }
  assert.ok(semCusto.includes("B1") && semCusto.includes("C1"));
  assert.ok(novos.includes("C1") && !novos.includes("B1"));
});

test("SKU em conferência fica fora da venda mesmo com preço antigo", () => {
  const anterior = { produtos: [produto("k", [v("940", 1078, 4)])] };
  const { catalogo } = atualizarDoHub(anterior, doHub(produto("k", [v("940", 600, 9)])), new Set(["940"]));
  assert.deepEqual(catalogo.produtos.find((p) => p.slug === "k").variantes[0], { sku: "940", precoPor: 0, estoque: 0, precoDe: null });
});

test("provador não entra e quem saiu do Hub é contado", () => {
  const anterior = { produtos: [produto("x", [v("X1", 3000, 2)]), produto("p", [v("P1", 3000, 2)], "Batom Provador")] };
  const { catalogo, sairam } = atualizarDoHub(anterior, doHub(produto("p", [v("P1", 1000, 1)], "Batom Provador")));
  assert.ok(!catalogo.produtos.some((p) => p.slug === "p"));
  assert.ok(sairam.includes("X1"));
});

test("catálogo do Hub pela metade não atualiza", () => {
  assert.throws(() => atualizarDoHub({ produtos: [] }, { produtos: [produto("a", [v("A1", 1, 1)])] }), /pequeno demais/);
});

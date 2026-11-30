import { test } from "node:test";
import assert from "node:assert/strict";
import { ehCategoriaML, normalizarCategorias } from "../src/lib/catalogo/categorias-ml.ts";

test("categoria do Mercado Livre vira a categoria da loja", () => {
  assert.deepEqual(normalizarCategorias(["mlb-lipsticks"]), ["maquiagem"]);
  assert.deepEqual(normalizarCategorias(["mlb-perfumes"]), ["perfumaria"]);
  assert.deepEqual(normalizarCategorias(["mlb-hair-treatments"]), ["cabelos"]);
  assert.deepEqual(normalizarCategorias(["mlb-nail-polish"]), ["unhas"]);
});

test("não repete categoria e não mexe nas da loja", () => {
  assert.deepEqual(normalizarCategorias(["maquiagem", "mlb-foundations", "mlb-concealers"]), ["maquiagem"]);
  assert.deepEqual(normalizarCategorias(["cabelos", "skincare"]), ["cabelos", "skincare"]);
  assert.equal(ehCategoriaML("mlb-tweezers"), true);
  assert.equal(ehCategoriaML("maquiagem"), false);
});

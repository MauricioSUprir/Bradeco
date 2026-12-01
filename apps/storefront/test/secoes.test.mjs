import { test } from "node:test";
import assert from "node:assert/strict";
import { MENU_SECOES, SECOES, corrigirCategorias, secoesDoProduto } from "../src/lib/catalogo/secoes.ts";

const secoes = (titulo, cats = ["maquiagem"]) => secoesDoProduto(titulo, corrigirCategorias(titulo, cats));

test("make: cada produto vai para a parte do rosto certa", () => {
  assert.deepEqual(secoes("Ruby Rose Batom Matte Vermelho"), ["labios"]);
  assert.deepEqual(secoes("Nina Lipgloss Glasting Galaxy - Marte"), ["labios"]);
  assert.deepEqual(secoes("MM Caneta Delineadora - Cat Eyes"), ["olhos"]);
  assert.deepEqual(secoes("Ruby Rose Lapis Colorido Em Gel para Olhos Game On - Pause"), ["olhos"]);
  assert.deepEqual(secoes("MM Base Cover Up - MM35N"), ["rosto"]);
  assert.deepEqual(secoes("Contour Stick Oceane - Coffee - Marrom Escuro"), ["rosto"]);
  assert.deepEqual(secoes("Kit Pincéis Para Maquiagem 12 peças"), ["acessorios"]);
  assert.deepEqual(secoes("Oceane Necessarie Best Travel/Rosa"), ["acessorios"]);
});

test("cabelo: lavar, tratar, finalizar e colorir", () => {
  const c = ["cabelos"];
  assert.deepEqual(secoes("K.PRO Caviar Shampoo 300ml", c), ["shampoo-e-condicionador"]);
  assert.deepEqual(secoes("K.PRO 6.0 Caviar Color Louro Escuro 60G", c), ["coloracao"]);
  assert.deepEqual(secoes("K.PRO Caviar Intense Hair Masque 500G", c), ["tratamento-capilar"]);
  assert.deepEqual(secoes("D'vence Daily Use Leave-in Multifuncional 260ml", c), ["finalizacao"]);
});

test("perfume e esmalte que chegam como maquiagem vão para a categoria certa", () => {
  assert.deepEqual(corrigirCategorias("Perfume Feminino Giverny Desire Pour Femme - 30ml", ["maquiagem"]), ["perfumaria"]);
  assert.deepEqual(corrigirCategorias("Giverny Desert Flower White Edp - 30Ml", ["beleza"]), ["perfumaria"]);
  assert.deepEqual(corrigirCategorias("Kit Nails Esmaltes Infantis Hello Kitty", ["maquiagem"]), ["unhas"]);
  // perfume de cabelo continua no cabelo
  assert.deepEqual(corrigirCategorias("Oceane Perfume Capilar 60ML", ["cabelos"]), ["cabelos"]);
});

test("produto entra em no máximo uma seção por categoria do Hub", () => {
  assert.deepEqual(secoes("Paleta de Sombras e Delineador"), ["olhos"]);
  // "tint" de base e blush de bochecha são do rosto, não da boca
  assert.deepEqual(secoes("Ruby Rose Base Tint Tint Foundation Made in 50 Melu"), ["rosto"]);
  assert.deepEqual(secoes("Ruby Rose HBM02 - 6 Creamy Cheeks Berry Balm"), ["rosto"]);
});

test("todo item do menu é uma seção com nome e cor", () => {
  for (const slug of MENU_SECOES) {
    const s = SECOES.find((x) => x.slug === slug);
    assert.ok(s, slug);
    assert.match(s.cor, /^#[0-9A-F]{6}$/i);
  }
  assert.equal(new Set(SECOES.map((s) => s.slug)).size, SECOES.length);
});

test("tom do batom pelo nome e pelas cores, sem contar o nome da marca", async () => {
  const { tonsDoProduto } = await import("../src/lib/catalogo/tons.ts");
  assert.deepEqual(tonsDoProduto("Lip Matte Latika No. 30 - Nude Matte 4 ml", []), ["nude"]);
  assert.deepEqual(tonsDoProduto("Ruby Rose Gloss Plum Mood", []), ["vinho"]);
  assert.deepEqual(tonsDoProduto("MM Batom Líquido", ["Vermelho Paixão", "Rosa Chá"]), ["rosa", "vermelho"]);
});

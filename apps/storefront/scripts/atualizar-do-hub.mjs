#!/usr/bin/env node
/**
 * Atualiza o catálogo da Cherry com o catálogo do Hub (via robô do BeautyNow).
 *
 *   node scripts/atualizar-do-hub.mjs caminho/dados-hub-beautynow.json
 *
 * Quem chama é o robô .github/workflows/atualizar-catalogo.yml (dias 1 e 16).
 * As regras estão em catalogo-do-hub.mjs.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { atualizarDoHub } from "./catalogo-do-hub.mjs";

const AQUI = dirname(fileURLToPath(import.meta.url));
const CATALOGO = join(AQUI, "../src/lib/catalogo/dados-hub.json");
const arquivoNovo = process.argv[2];
if (!arquivoNovo) {
  console.error("Uso: node scripts/atualizar-do-hub.mjs caminho/dados-hub-beautynow.json");
  process.exit(1);
}

const anterior = JSON.parse(readFileSync(CATALOGO, "utf8"));
const novo = JSON.parse(readFileSync(arquivoNovo, "utf8"));
const conferencia = JSON.parse(readFileSync(join(AQUI, "skus-em-conferencia.json"), "utf8"));
const emConferencia = new Set(Object.keys(conferencia).filter((k) => !k.startsWith("_")));

const { catalogo, semCusto, novos, sairam } = atualizarDoHub(anterior, novo, emConferencia);
writeFileSync(CATALOGO, JSON.stringify(catalogo));

const variacoes = catalogo.produtos.reduce((n, p) => n + p.variantes.length, 0);
const aVenda = catalogo.produtos.reduce((n, p) => n + p.variantes.filter((v) => v.precoPor > 0 && v.estoque > 0).length, 0);
console.log(`Catálogo do Hub de ${novo.atualizadoEm ?? "?"}: ${catalogo.produtos.length} produtos, ${variacoes} variações.`);
console.log(`À venda (com preço e estoque): ${aVenda}.`);
console.log(`Novas no catálogo: ${novos.length}. Saíram do Hub: ${sairam.length}.`);
if (semCusto.length) {
  console.log(`Sem custo conhecido (ficam sem preço até importar o custo): ${semCusto.length}`);
  console.log(`  ex.: ${semCusto.slice(0, 20).join(", ")}`);
}

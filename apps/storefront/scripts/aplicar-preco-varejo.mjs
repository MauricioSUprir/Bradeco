#!/usr/bin/env node
/**
 * Aplica o preço de varejo (custo × 2,0) no catálogo publicado.
 *
 *   node scripts/aplicar-preco-varejo.mjs caminho/custos.json
 *
 * custos.json = { "SKU": custo_em_reais, ... } (ex.: { "RIT437": 20.9 }),
 * tirado do Hub. Esse arquivo NUNCA entra no repositório (o .gitignore barra
 * custos*.json): o repositório é público e só o preço final é publicado.
 *
 * Sem argumento, tira todos os preços (modo "aguardando custo").
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { aplicarPrecoVarejo, reaisParaCentavos, removerPrecos } from "./preco-varejo.mjs";

const CATALOGO = join(dirname(fileURLToPath(import.meta.url)), "../src/lib/catalogo/dados-hub.json");
const catalogo = JSON.parse(readFileSync(CATALOGO, "utf8"));
const arquivoCustos = process.argv[2];

if (!arquivoCustos) {
  writeFileSync(CATALOGO, JSON.stringify(removerPrecos(catalogo)));
  console.log("Preços retirados: o site mostra \"Preço em breve\" até o custo chegar.");
  process.exit(0);
}

const bruto = JSON.parse(readFileSync(arquivoCustos, "utf8"));
const custos = new Map(Object.entries(bruto).map(([sku, reais]) => [sku, reaisParaCentavos(reais)]));
const conferencia = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "skus-em-conferencia.json"), "utf8"));
const emConferencia = new Set(Object.keys(conferencia).filter((k) => !k.startsWith("_")));
const { catalogo: novo, semCusto, emConferencia: fora } = aplicarPrecoVarejo(catalogo, custos, emConferencia);
writeFileSync(CATALOGO, JSON.stringify(novo));
const total = novo.produtos.reduce((n, p) => n + p.variantes.length, 0);
console.log(`Preço de varejo aplicado em ${total - semCusto.length - fora.length} de ${total} variações.`);
if (semCusto.length) console.log(`Sem custo (ficaram sem preço e sem estoque): ${semCusto.length}`);
if (fora.length) console.log(`Em conferência (custo suspeito, fora da venda): ${fora.join(", ")}`);

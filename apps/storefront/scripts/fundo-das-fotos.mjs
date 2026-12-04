#!/usr/bin/env node
/**
 * Confere o fundo da foto principal de cada produto do catálogo e grava em
 * src/lib/catalogo/fotos-fundo.json as que NÃO têm fundo branco.
 *
 * Por quê: no visual da Cherry a foto entra sobre a cor da seção em
 * "multiply", que some com o branco. Foto com fundo cinza ou colorido viraria
 * um quadrado sobre a cor; essas a vitrine evita e o card mostra recortada.
 *
 * Uso (depois de atualizar o catálogo): node scripts/fundo-das-fotos.mjs
 * Usa o sharp que já vem com o Next.js.
 */
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const RAIZ = new URL("../src/lib/catalogo/", import.meta.url);
const catalogo = JSON.parse(readFileSync(new URL("dados-hub.json", RAIZ), "utf8"));
const LADO = 48;
const CANTO = 5; // lado, em pixels, de cada canto conferido (≈ 10% da foto)
const PARALELO = 16;

/** branco: claro e sem cor (canal mínimo alto, pouca diferença entre canais) */
const branco = ([r, g, b]) => Math.min(r, g, b) >= 244 && Math.max(r, g, b) - Math.min(r, g, b) <= 10;

/**
 * Olha os quatro cantos da foto (média de cada um). Fundo branco = pelo menos
 * três cantos brancos: produto encostando numa borda não estraga a conta.
 */
async function fundoBranco(url) {
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`${resp.status} ${url}`);
  const { data, info } = await sharp(Buffer.from(await resp.arrayBuffer()))
    .flatten({ background: "#ffffff" })
    .resize(LADO, LADO, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const media = (x0, y0) => {
    const soma = [0, 0, 0];
    for (let y = y0; y < y0 + CANTO; y++)
      for (let x = x0; x < x0 + CANTO; x++) {
        const i = (y * LADO + x) * info.channels;
        for (let c = 0; c < 3; c++) soma[c] += data[i + c];
      }
    return soma.map((s) => s / (CANTO * CANTO));
  };
  const fim = LADO - CANTO;
  const cantos = [media(0, 0), media(fim, 0), media(0, fim), media(fim, fim)];
  return cantos.filter(branco).length >= 3;
}

const ids = [...new Set(catalogo.produtos.map((p) => p.imagens?.[0]).filter((u) => u && /^\d+$/.test(u)))];
const fora = [];
let feitos = 0;
let falhas = 0;
const fila = [...ids];
await Promise.all(
  Array.from({ length: PARALELO }, async () => {
    while (fila.length) {
      const id = fila.shift();
      try {
        if (!(await fundoBranco(`${catalogo.baseImagem}${id}`))) fora.push(id);
      } catch {
        falhas++;
      }
      if (++feitos % 200 === 0) console.log(`${feitos}/${ids.length}`);
    }
  })
);
// muita foto sem baixar = o Hub estava fora: mantém a lista que já existe
// (senão toda foto viraria "fundo branco" e apareceria como quadrado na cor)
if (falhas > ids.length * 0.1) {
  console.error(`fotos: ${falhas} de ${ids.length} não baixaram; mantive fotos-fundo.json como estava`);
  process.exit(1);
}
fora.sort((a, b) => Number(a) - Number(b));
writeFileSync(
  new URL("fotos-fundo.json", RAIZ),
  JSON.stringify({ conferidoEm: new Date().toISOString().slice(0, 10), foraDoBranco: fora }, null, 0) + "\n"
);
console.log(`fotos: ${ids.length} · fundo não branco: ${fora.length} · falhas: ${falhas}`);

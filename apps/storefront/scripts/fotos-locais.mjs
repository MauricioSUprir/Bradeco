#!/usr/bin/env node
/**
 * Fotos da loja servidas pelo próprio site, leves e no tamanho certo.
 *
 * O servidor de fotos do Hub responde devagar (0,6 a 1 s por foto), manda o
 * navegador NÃO guardar a foto (cache-control: no-store) e entrega o arquivo
 * grande até para card pequeno. Na hora de publicar, este script baixa a
 * foto principal de cada produto e grava duas cópias em WebP (400 e 800 px)
 * em public/fotos/. Fotos de galeria (2ª em diante) continuam vindo do Hub.
 *
 * Roda antes do build (prebuild:site / prebuild:previa). Só baixa no Render
 * (RENDER=true) ou com FOTOS_LOCAIS=1; fora disso, desliga as fotos locais.
 * Deu certo para quase todas (≥ 90%)? Grava public/fotos/.pronto, e o
 * next.config liga NEXT_PUBLIC_FOTOS_LOCAIS. A foto que faltar cai sozinha
 * para a do Hub (script no <head>, ver lib/catalogo/fotos.ts).
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const RAIZ = new URL("../", import.meta.url);
const PASTA = new URL("public/fotos/", RAIZ);
const PRONTO = new URL(".pronto", PASTA);
const LARGURAS = [400, 800];
const PARALELO = 12;
const PRAZO_TOTAL_MS = 6 * 60_000;

const ligado = process.env.FOTOS_LOCAIS === "1" || (process.env.RENDER === "true" && process.env.FOTOS_LOCAIS !== "0");
if (!ligado) {
  rmSync(PRONTO, { force: true });
  console.log("fotos locais: desligadas (só no Render ou com FOTOS_LOCAIS=1)");
  process.exit(0);
}

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  rmSync(PRONTO, { force: true });
  console.log("fotos locais: sem o sharp, o site usa as fotos do Hub");
  process.exit(0);
}

const catalogo = JSON.parse(readFileSync(new URL("src/lib/catalogo/dados-hub.json", RAIZ), "utf8"));
const ids = [...new Set(catalogo.produtos.map((p) => p.imagens?.[0]).filter((u) => u && /^\d+$/.test(u)))];
mkdirSync(PASTA, { recursive: true });

const arquivo = (id, w) => new URL(`${id}-${w}.webp`, PASTA);
const fim = Date.now() + PRAZO_TOTAL_MS;

async function gerar(id) {
  if (LARGURAS.every((w) => existsSync(arquivo(id, w)))) return true; // já gerada (build anterior)
  for (let tentativa = 0; tentativa < 2; tentativa++) {
    try {
      const resp = await fetch(`${catalogo.baseImagem}${id}`, { signal: AbortSignal.timeout(20_000) });
      if (!resp.ok) continue;
      const original = Buffer.from(await resp.arrayBuffer());
      for (const w of LARGURAS) {
        await sharp(original)
          .flatten({ background: "#ffffff" })
          .resize({ width: w, height: w, fit: "inside", withoutEnlargement: true })
          .webp({ quality: 78 })
          .toFile(arquivo(id, w).pathname);
      }
      return true;
    } catch {
      // tenta de novo uma vez
    }
  }
  return false;
}

let feitas = 0;
let falhas = 0;
const fila = [...ids];
await Promise.all(
  Array.from({ length: PARALELO }, async () => {
    while (fila.length && Date.now() < fim) {
      const id = fila.shift();
      if (await gerar(id)) feitas++;
      else falhas++;
    }
  })
);
const fora = ids.length - feitas;
if (feitas / Math.max(ids.length, 1) >= 0.9) {
  writeFileSync(PRONTO, JSON.stringify({ feitas, faltando: fora, em: new Date().toISOString() }) + "\n");
  console.log(`fotos locais: ${feitas} de ${ids.length} prontas (faltando ${fora}, as do Hub cobrem)`);
} else {
  rmSync(PRONTO, { force: true });
  console.log(`fotos locais: só ${feitas} de ${ids.length}; o site usa as fotos do Hub`);
}

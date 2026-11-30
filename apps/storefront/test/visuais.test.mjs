// Confere o resultado do `npm run build:visuais` (pasta dist-visuais/):
// cada versão sai com o próprio visual, o seletor aponta para a outra e
// nada da BeautyNow (link, promessa de Pix, brinde) sobra no site da Bradeco.
// Rodar depois do build: npm run test:visuais
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DIST = new URL("../dist-visuais/", import.meta.url).pathname;
const ler = (...p) => readFileSync(join(DIST, ...p), "utf8");
const semBuild = !existsSync(join(DIST, "index.html"));

test("V2 na raiz e V1 em /v1, cada uma com o próprio visual", { skip: semBuild && "rode npm run build:visuais antes" }, () => {
  assert.match(ler("index.html"), /data-visual="2"/);
  assert.match(ler("v1", "index.html"), /data-visual="1"/);
});

test("a capa tem o mote da marca como H1 nas duas versões", { skip: semBuild }, () => {
  for (const pagina of [ler("index.html"), ler("v1", "index.html")]) {
    assert.match(pagina, /<h1[^>]*id="titulo-capa"[^>]*>Da marca à prateleira\.<\/h1>/);
  }
});

test("o seletor leva para a mesma página na outra versão", { skip: semBuild }, () => {
  assert.match(ler("index.html"), /href="\/v1\/"/);
  assert.match(ler("v1", "index.html"), /href="\/"/);
});

test("nada da BeautyNow nem promessa comercial que a Bradeco não definiu", { skip: semBuild }, () => {
  const paginas = [ler("index.html"), ler("v1", "index.html")];
  for (const pagina of paginas) {
    assert.doesNotMatch(pagina, /beautynowstore\.com\.br\/?["']/);
    assert.doesNotMatch(pagina, /Compre no varejo pela BeautyNow/);
    assert.doesNotMatch(pagina, /% off no Pix/);
    assert.doesNotMatch(pagina, /Brinde acima de/);
    assert.doesNotMatch(pagina, /href="[^"]*\/avaliacoes/);
  }
});

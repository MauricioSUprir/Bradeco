// Confere o site gerado (pasta out/, depois de `npm run build:previa`):
// nada de promessa comercial que a loja não definiu, nada de pedido de
// demonstração e a prévia fora do Google. Sem build, os testes são pulados.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const OUT = new URL("../out/", import.meta.url).pathname;
const ler = (...p) => readFileSync(join(OUT, ...p), "utf8");
const semBuild = !existsSync(join(OUT, "index.html")) && "rode npm run build:previa antes";

test("home sem as promessas da BeautyNow", { skip: semBuild }, () => {
  const home = ler("index.html");
  for (const proibido of [/% off no Pix/i, /Brinde acima de/i, /BEMVINDA10/, /6x sem juros/i, /beautynowstore\.com\.br/]) {
    assert.doesNotMatch(home, proibido);
  }
  assert.match(home, /Beleza do seu jeito/);
});

test("sem pagamento ligado, o checkout só avisa que as compras abrem em breve", { skip: semBuild }, () => {
  const checkout = ler("checkout", "index.html");
  assert.match(checkout, /As compras abrem em breve/);
  assert.doesNotMatch(checkout, /demo-nao-pagavel/);
});

test("prévia fica fora do Google", { skip: semBuild }, () => {
  assert.match(ler("robots.txt"), /Disallow: \//);
  assert.match(ler("index.html"), /<meta name="robots" content="noindex, nofollow"\/>/);
});

test("loja 3D e o caminho para ela existem", { skip: semBuild }, () => {
  assert.ok(existsSync(join(OUT, "loja-3d", "index.html")));
});

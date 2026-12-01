// Confere o site gerado (pasta out/, depois de `npm run build:site` ou
// `npm run build:previa`): nada de promessa comercial que a loja não definiu,
// nada de pedido de demonstração, e o Google vendo o site só quando não é
// prévia. Sem build, os testes são pulados.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const OUT = new URL("../out/", import.meta.url).pathname;
const ler = (...p) => readFileSync(join(OUT, ...p), "utf8");
const semBuild = !existsSync(join(OUT, "index.html")) && "rode npm run build:site antes";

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

test("prévia fica fora do Google; o site oficial entra, com o mapa do site", { skip: semBuild }, () => {
  const home = ler("index.html");
  const robots = ler("robots.txt");
  const previa = /<meta name="robots" content="noindex, nofollow"\/>/.test(home);
  if (previa) {
    assert.match(robots, /Disallow: \/\s*$/m);
  } else {
    assert.match(robots, /Allow: \//);
    assert.match(robots, /Sitemap: https:\/\/.+\/sitemap\.xml/);
    assert.doesNotMatch(home, /noindex/);
    assert.doesNotMatch(home, /Prévia/);
  }
});

test("home com muitos produtos, cada um com preço", { skip: semBuild }, () => {
  const home = ler("index.html");
  // os cards da primeira parte já vêm no HTML, cada um com preço
  const cards = (home.match(/<article/g) ?? []).length;
  assert.ok(cards >= 15, `só ${cards} produtos no HTML da home`);
  const precos = (home.match(/R\$\s?\d/g) ?? []).length;
  assert.ok(precos >= cards, `${precos} preços para ${cards} produtos`);
  // as prateleiras de baixo montam ao chegar perto da tela: os produtos vão na página pelo slug
  const slugs = new Set([...home.matchAll(/slug\\":\\"([^"\\]+)/g)].map((m) => m[1]));
  assert.ok(slugs.size >= 150, `só ${slugs.size} produtos na página`);
});

test("loja 3D e o caminho para ela existem", { skip: semBuild }, () => {
  assert.ok(existsSync(join(OUT, "loja-3d", "index.html")));
});

test("com as compras fechadas, o feed do Google/Meta sai vazio", { skip: semBuild }, () => {
  assert.doesNotMatch(ler("merchant", "google.xml"), /<item>/);
  assert.doesNotMatch(ler("merchant", "meta.xml"), /<item>/);
});

test("com o preço publicado, a vitrine mostra preço e nenhum 'no Pix'", { skip: semBuild }, () => {
  const home = ler("index.html");
  assert.doesNotMatch(home, /no Pix/);
});

test("sem frete de verdade, a página do produto não simula frete", { skip: semBuild }, () => {
  const pdp = ler("produto", "byem-bm-700-batom-liquido-matte-grupo-1", "index.html");
  assert.doesNotMatch(pdp, /Calcular frete/i);
  assert.doesNotMatch(pdp, /motoboy/i);
});

test("o script do <head> sai como texto de verdade (aviso de cookies e foto reserva)", { skip: semBuild }, () => {
  const home = ler("index.html");
  assert.match(home, /dataset\.cookies="escolhidos"/);
  assert.match(home, /dataset\.remota/);
  assert.doesNotMatch(home, /Attempted to call|client function from the server/);
});

test("com as compras fechadas, nada de login de demonstração", { skip: semBuild }, () => {
  const home = ler("index.html");
  assert.doesNotMatch(home, /href="\/conta\/"/); // só o coração dos favoritos leva a /conta#favoritos
  const conta = ler("conta", "index.html");
  assert.match(conta, /chega junto com as compras/);
  assert.doesNotMatch(conta, /Entrar com Google|código de demonstração/i);
  assert.match(ler("admin", "index.html"), /Painel da loja/);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { criarApp } from "../src/app.mjs";

async function comServidor(app, fn) {
  const srv = app.listen(0);
  await new Promise((r) => srv.once("listening", r));
  try {
    await fn(`http://127.0.0.1:${srv.address().port}`);
  } finally {
    srv.close();
  }
}

test("/saude responde e não expõe cabeçalho do Express", async () => {
  await comServidor(criarApp({ config: { versao: "teste" } }), async (base) => {
    const r = await fetch(`${base}/saude`);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get("x-powered-by"), null);
    assert.deepEqual(await r.json(), { ok: true, servico: "cherry-beauty", versao: "teste" });
  });
});

test("rota desconhecida dá 404 em JSON", async () => {
  await comServidor(criarApp(), async (base) => {
    const r = await fetch(`${base}/nada`);
    assert.equal(r.status, 404);
  });
});

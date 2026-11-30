import { test } from "node:test";
import assert from "node:assert/strict";
import { criarLimitador, ipDoVisitante } from "../src/limite.mjs";

test("IP: vale o último valor do X-Forwarded-For (o que o Render acrescenta)", () => {
  assert.equal(ipDoVisitante({ headers: { "x-forwarded-for": "1.1.1.1, 9.9.9.9" } }), "9.9.9.9");
  assert.equal(ipDoVisitante({ headers: {}, socket: { remoteAddress: "127.0.0.1" } }), "127.0.0.1");
});

test("limitador: bloqueia depois do máximo e libera depois da janela", () => {
  let t = 0;
  const l = criarLimitador({ max: 2, janelaMs: 1000, agora: () => t });
  assert.equal(l.permitir("a").ok, true);
  assert.equal(l.permitir("a").ok, true);
  const r = l.permitir("a");
  assert.equal(r.ok, false);
  assert.equal(r.tenteEmMs, 1000);
  assert.equal(l.permitir("b").ok, true, "outro IP não é afetado");
  t = 1001;
  assert.equal(l.permitir("a").ok, true);
});

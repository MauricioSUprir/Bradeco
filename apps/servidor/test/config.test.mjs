import { test } from "node:test";
import assert from "node:assert/strict";
import { lerConfig } from "../src/config.mjs";

test("lê porta, versão e e-mails de admin", () => {
  const c = lerConfig({ PORT: "5000", RENDER_GIT_COMMIT: "abcdef123456", ADMIN_EMAILS: " Ana@Loja.com.br , ,beto@loja.com.br" });
  assert.equal(c.porta, 5000);
  assert.equal(c.versao, "abcdef1");
  assert.deepEqual(c.adminEmails, ["ana@loja.com.br", "beto@loja.com.br"]);
});

test("sem variável: porta padrão e nenhum admin", () => {
  const c = lerConfig({});
  assert.equal(c.porta, 4100);
  assert.deepEqual(c.adminEmails, []);
});

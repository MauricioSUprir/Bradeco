import { test } from "node:test";
import assert from "node:assert/strict";
import { cnpjValido, consultarReceita, limparCnpj } from "../src/cnpj.mjs";

test("dígitos verificadores", () => {
  assert.equal(cnpjValido("11.222.333/0001-81"), true);
  assert.equal(cnpjValido("11222333000181"), true);
  assert.equal(cnpjValido("11.222.333/0001-82"), false);
  assert.equal(cnpjValido("00.000.000/0000-00"), false);
  assert.equal(cnpjValido("123"), false);
  assert.equal(limparCnpj(" 11.222.333/0001-81 "), "11222333000181");
});

const resposta = (status, corpo) => ({ status, ok: status >= 200 && status < 300, json: async () => corpo });

test("Receita: empresa ativa na 1ª fonte", async () => {
  const fetch = async () =>
    resposta(200, { razao_social: "SALAO X LTDA", estabelecimento: { situacao_cadastral: "Ativa", estado: { sigla: "RJ" }, cidade: { nome: "Niterói" } } });
  const r = await consultarReceita("11222333000181", { fetch });
  assert.deepEqual(r, { achou: true, ativa: true, razao: "SALAO X LTDA", situacao: "Ativa", uf: "RJ", cidade: "Niterói" });
});

test("Receita: 1ª fonte no limite, 2ª responde baixada", async () => {
  const urls = [];
  const fetch = async (url) => {
    urls.push(url);
    return url.includes("cnpj.ws") ? resposta(429, {}) : resposta(200, { nome: "Y ME", situacao: "BAIXADA", uf: "SP", municipio: "Santos" });
  };
  const r = await consultarReceita("11222333000181", { fetch });
  assert.equal(urls.length, 2);
  assert.equal(r.achou, true);
  assert.equal(r.ativa, false);
});

test("Receita: 404 é 'não existe'", async () => {
  const r = await consultarReceita("11222333000181", { fetch: async () => resposta(404, {}) });
  assert.equal(r.achou, false);
});

test("Receita: tudo fora do ar devolve null (vai para aprovação manual)", async () => {
  const r = await consultarReceita("11222333000181", {
    fetch: async () => {
      throw new Error("rede");
    },
  });
  assert.equal(r, null);
});

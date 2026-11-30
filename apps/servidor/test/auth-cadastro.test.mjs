import { test } from "node:test";
import assert from "node:assert/strict";
import { criarApp } from "../src/app.mjs";
import { criarEmailConsole } from "../src/email.mjs";
import { criarRepositorioMemoria } from "../src/repositorio.mjs";

function montar({ receita } = {}) {
  let t = 1_000_000;
  const email = criarEmailConsole();
  const repo = criarRepositorioMemoria();
  const app = criarApp({
    config: { adminEmails: ["equipe@bradeco.test"] },
    repo,
    email,
    agora: () => t,
    receita: receita ?? (async () => ({ achou: true, ativa: true, razao: "SALAO X LTDA", situacao: "ATIVA", uf: "SP", cidade: "São Paulo" })),
  });
  const srv = app.listen(0);
  const base = () => `http://127.0.0.1:${srv.address().port}`;
  const chamar = async (metodo, caminho, corpo, token) => {
    const r = await fetch(base() + caminho, {
      method: metodo,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
    return { status: r.status, corpo: await r.json() };
  };
  const codigoEnviado = (para) => email.enviados.filter((e) => e.para === para).at(-1)?.texto.match(/\d{6}/)?.[0];
  const entrar = async (endereco) => {
    await chamar("POST", "/auth/codigo", { email: endereco });
    return (await chamar("POST", "/auth/entrar", { email: endereco, codigo: codigoEnviado(endereco) })).corpo.token;
  };
  return { srv, chamar, entrar, codigoEnviado, avancar: (ms) => (t += ms), email };
}

test("login: código por e-mail vira sessão; sair encerra", async () => {
  const m = montar();
  try {
    const r1 = await m.chamar("POST", "/auth/codigo", { email: "Cliente@Salao.test" });
    assert.equal(r1.status, 200);
    const codigo = m.codigoEnviado("cliente@salao.test");
    assert.match(codigo, /^\d{6}$/);
    const r2 = await m.chamar("POST", "/auth/entrar", { email: "cliente@salao.test", codigo });
    assert.equal(r2.status, 200);
    assert.equal(r2.corpo.admin, false);
    const eu = await m.chamar("GET", "/auth/eu", null, r2.corpo.token);
    assert.equal(eu.corpo.email, "cliente@salao.test");
    await m.chamar("POST", "/auth/sair", {}, r2.corpo.token);
    assert.equal((await m.chamar("GET", "/auth/eu", null, r2.corpo.token)).status, 401);
    // código não vale duas vezes
    assert.equal((await m.chamar("POST", "/auth/entrar", { email: "cliente@salao.test", codigo })).status, 400);
  } finally {
    m.srv.close();
  }
});

test("login: código errado 5x invalida o código e bloqueia o e-mail", async () => {
  const m = montar();
  try {
    await m.chamar("POST", "/auth/codigo", { email: "a@b.test" });
    const certo = m.codigoEnviado("a@b.test");
    const errado = certo === "000000" ? "111111" : "000000";
    for (let i = 0; i < 5; i++) assert.equal((await m.chamar("POST", "/auth/entrar", { email: "a@b.test", codigo: errado })).status, 400);
    const bloqueado = await m.chamar("POST", "/auth/entrar", { email: "a@b.test", codigo: certo });
    assert.equal(bloqueado.status, 429, "5 erros seguidos bloqueiam o e-mail");
    m.avancar(61_000);
    assert.equal((await m.chamar("POST", "/auth/entrar", { email: "a@b.test", codigo: certo })).status, 400, "o código antigo já foi invalidado");
  } finally {
    m.srv.close();
  }
});

test("login: código expira em 10 min e há limite de envios", async () => {
  const m = montar();
  try {
    await m.chamar("POST", "/auth/codigo", { email: "x@y.test" });
    const c = m.codigoEnviado("x@y.test");
    m.avancar(10 * 60_000 + 1);
    assert.equal((await m.chamar("POST", "/auth/entrar", { email: "x@y.test", codigo: c })).status, 400);
    await m.chamar("POST", "/auth/codigo", { email: "z@y.test" });
    await m.chamar("POST", "/auth/codigo", { email: "z@y.test" });
    await m.chamar("POST", "/auth/codigo", { email: "z@y.test" });
    assert.equal((await m.chamar("POST", "/auth/codigo", { email: "z@y.test" })).status, 429);
  } finally {
    m.srv.close();
  }
});

test("cadastro exige sessão e CNPJ válido; fica em análise com o resultado da Receita", async () => {
  const m = montar();
  try {
    const dados = { cnpj: "11.222.333/0001-81", nomeFantasia: "Salão X", telefone: "(11) 99999-0000", tipo: "salao" };
    assert.equal((await m.chamar("POST", "/cadastro", dados)).status, 401);
    const token = await m.entrar("dono@salao.test");
    assert.equal((await m.chamar("POST", "/cadastro", { ...dados, cnpj: "11.222.333/0001-82" }, token)).status, 400);
    const r = await m.chamar("POST", "/cadastro", { ...dados, nomeFantasia: "<b>Salão X</b>" }, token);
    assert.equal(r.status, 201);
    assert.equal(r.corpo.cadastro.status, "em_analise");
    assert.equal(r.corpo.cadastro.nomeFantasia, "bSalão X/b", "texto vindo do cliente sai sem < e >");
    assert.equal(r.corpo.cadastro.receita, undefined, "o cliente não vê as anotações internas");
  } finally {
    m.srv.close();
  }
});

test("admin aprova; cliente comum não acessa a área da equipe; CNPJ repetido vira alerta, não aviso público", async () => {
  const m = montar();
  try {
    const dados = { cnpj: "11222333000181", nomeFantasia: "Loja Y", telefone: "11988887777", tipo: "loja" };
    const t1 = await m.entrar("um@loja.test");
    await m.chamar("POST", "/cadastro", dados, t1);
    const t2 = await m.entrar("dois@loja.test");
    const r2 = await m.chamar("POST", "/cadastro", dados, t2);
    assert.equal(r2.status, 201, "não revela que o CNPJ já tem cadastro");
    assert.equal((await m.chamar("GET", "/admin/cadastros", null, t1)).status, 403);
    const adm = await m.entrar("equipe@bradeco.test");
    const lista = (await m.chamar("GET", "/admin/cadastros?status=em_analise", null, adm)).corpo.cadastros;
    assert.equal(lista.length, 2);
    const dois = lista.find((c) => c.email === "dois@loja.test");
    assert.deepEqual(dois.alertas, ["cnpj_ja_cadastrado_por_outro_email"]);
    assert.equal((await m.chamar("POST", `/admin/cadastros/${dois.id}/decidir`, { decisao: "recusar" }, adm)).status, 400, "recusa pede motivo");
    const um = lista.find((c) => c.email === "um@loja.test");
    const ap = await m.chamar("POST", `/admin/cadastros/${um.id}/decidir`, { decisao: "aprovar" }, adm);
    assert.equal(ap.corpo.cadastro.status, "aprovado");
    assert.equal((await m.chamar("GET", "/cadastro", null, t1)).corpo.cadastro.status, "aprovado");
    assert.ok(m.email.enviados.some((e) => e.para === "um@loja.test" && /aprovado/i.test(e.assunto)));
  } finally {
    m.srv.close();
  }
});

test("Receita fora do ar não trava o cadastro", async () => {
  const m = montar({ receita: async () => null });
  try {
    const token = await m.entrar("c@d.test");
    const r = await m.chamar("POST", "/cadastro", { cnpj: "11222333000181", nomeFantasia: "Z Revenda", telefone: "1133334444", tipo: "revenda" }, token);
    assert.equal(r.status, 201);
  } finally {
    m.srv.close();
  }
});

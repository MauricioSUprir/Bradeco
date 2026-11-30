import express from "express";
import { randomUUID } from "node:crypto";
import { cnpjValido, limparCnpj } from "./cnpj.mjs";
import { exigirAdmin, exigirSessao } from "./auth.mjs";
import { limitarPorIp } from "./limite.mjs";

export const TIPOS = ["salao", "loja", "revenda", "distribuidor", "profissional"];
const texto = (v, max) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max);

/** o que o próprio cliente vê do cadastro dele (sem anotações internas) */
const visaoCliente = (c) => ({
  status: c.status,
  cnpj: c.cnpj,
  nomeFantasia: c.nomeFantasia,
  tipo: c.tipo,
  motivo: c.status === "recusado" ? c.motivo ?? "" : undefined,
  criadoEm: c.criadoEm,
});

export function rotasCadastros({ repo, email, config, agora, receita }) {
  const r = express.Router();
  const sessao = exigirSessao({ repo, agora });
  const admin = exigirAdmin({ config });
  const doEmail = async (endereco) => (await repo.listar("cadastros", (c) => c.email === endereco))[0];

  r.get("/cadastro", sessao, async (req, res) => {
    res.set("Cache-Control", "no-store");
    const c = await doEmail(req.sessao.email);
    res.json({ ok: true, cadastro: c ? visaoCliente(c) : null });
  });

  r.post("/cadastro", limitarPorIp({ max: 5, janelaMs: 3600_000, agora }), sessao, async (req, res) => {
    const cnpj = limparCnpj(req.body?.cnpj);
    if (!cnpjValido(cnpj)) return res.status(400).json({ erro: "CNPJ inválido. Confira os números.", campo: "cnpj" });
    const nomeFantasia = texto(req.body?.nomeFantasia, 120);
    if (nomeFantasia.length < 2) return res.status(400).json({ erro: "Informe o nome do seu negócio.", campo: "nomeFantasia" });
    const telefone = texto(req.body?.telefone, 20).replace(/\D/g, "");
    if (telefone.length < 10 || telefone.length > 11) return res.status(400).json({ erro: "Informe um telefone com DDD.", campo: "telefone" });
    const tipo = TIPOS.includes(req.body?.tipo) ? req.body.tipo : null;
    if (!tipo) return res.status(400).json({ erro: "Escolha o tipo do negócio.", campo: "tipo" });

    const existente = await doEmail(req.sessao.email);
    if (existente && existente.status !== "recusado") return res.json({ ok: true, cadastro: visaoCliente(existente) });

    // não revela se o CNPJ já tem cadastro de outro e-mail: marca para a equipe olhar
    const outros = await repo.listar("cadastros", (c) => c.cnpj === cnpj && c.email !== req.sessao.email);
    const consulta = await receita(cnpj).catch(() => null);
    const cadastro = {
      id: existente?.id ?? randomUUID(),
      email: req.sessao.email,
      cnpj,
      nomeFantasia,
      telefone,
      tipo,
      status: "em_analise",
      receita: consulta, // null = não deu para consultar; a equipe confere à mão
      alertas: [
        ...(outros.length ? ["cnpj_ja_cadastrado_por_outro_email"] : []),
        ...(consulta && !consulta.achou ? ["cnpj_nao_encontrado_na_receita"] : []),
        ...(consulta?.achou && !consulta.ativa ? ["cnpj_inativo_na_receita"] : []),
      ],
      criadoEm: agora(),
    };
    await repo.salvar("cadastros", cadastro.id, cadastro);
    res.status(201).json({ ok: true, cadastro: visaoCliente(cadastro) });
  });

  r.get("/admin/cadastros", sessao, admin, async (req, res) => {
    res.set("Cache-Control", "no-store");
    const status = String(req.query.status ?? "");
    const lista = await repo.listar("cadastros", (c) => !status || c.status === status);
    lista.sort((a, b) => b.criadoEm - a.criadoEm);
    res.json({ ok: true, cadastros: lista });
  });

  r.post("/admin/cadastros/:id/decidir", sessao, admin, async (req, res) => {
    const c = await repo.obter("cadastros", req.params.id);
    if (!c) return res.status(404).json({ erro: "Cadastro não encontrado." });
    const decisao = req.body?.decisao;
    if (!["aprovar", "recusar"].includes(decisao)) return res.status(400).json({ erro: "Decisão inválida." });
    const motivo = texto(req.body?.motivo, 300);
    if (decisao === "recusar" && !motivo) return res.status(400).json({ erro: "Explique o motivo da recusa." });
    c.status = decisao === "aprovar" ? "aprovado" : "recusado";
    c.motivo = decisao === "recusar" ? motivo : undefined;
    c.decididoPor = req.sessao.email;
    c.decididoEm = agora();
    await repo.salvar("cadastros", c.id, c);
    await email
      .enviar({
        para: c.email,
        assunto: c.status === "aprovado" ? "Cadastro aprovado na Cherry Beauty" : "Cadastro Cherry Beauty: precisamos de ajustes",
        texto:
          c.status === "aprovado"
            ? "Seu cadastro foi aprovado. Entre na loja com o seu e-mail para ver os preços de distribuidora e fazer pedidos."
            : `Não conseguimos aprovar seu cadastro agora. Motivo: ${motivo}. Responda este e-mail ou fale com a Cherry Beauty.`,
      })
      .catch(() => undefined);
    res.json({ ok: true, cadastro: c });
  });

  return r;
}

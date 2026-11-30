import express from "express";
import { rotasAuth } from "./auth.mjs";
import { rotasCadastros } from "./cadastros.mjs";
import { consultarReceita } from "./cnpj.mjs";
import { criarEmailConsole } from "./email.mjs";
import { criarRepositorioMemoria } from "./repositorio.mjs";

/**
 * Monta o app sem abrir porta, para os testes rodarem com dependências falsas.
 * `deps.config` traz as variáveis de ambiente já lidas.
 */
export function criarApp(deps = {}) {
  const config = deps.config ?? {};
  const repo = deps.repo ?? criarRepositorioMemoria();
  const email = deps.email ?? criarEmailConsole();
  const agora = deps.agora ?? (() => Date.now());
  const receita = deps.receita ?? ((cnpj) => consultarReceita(cnpj));
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));

  app.get("/saude", (_req, res) => {
    res.set("Cache-Control", "no-store");
    res.json({ ok: true, servico: "cherry-beauty", versao: config.versao ?? "dev" });
  });

  app.use(rotasAuth({ repo, email, config, agora }));
  app.use(rotasCadastros({ repo, email, config, agora, receita }));

  app.use((_req, res) => res.status(404).json({ erro: "Não encontrado." }));
  return app;
}

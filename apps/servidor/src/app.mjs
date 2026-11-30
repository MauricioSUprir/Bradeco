import express from "express";

/**
 * Monta o app sem abrir porta, para os testes rodarem com dependências falsas.
 * `deps.config` traz as variáveis de ambiente já lidas.
 */
export function criarApp(deps = {}) {
  const config = deps.config ?? {};
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));

  app.get("/saude", (_req, res) => {
    res.set("Cache-Control", "no-store");
    res.json({ ok: true, servico: "bradeco", versao: config.versao ?? "dev" });
  });

  app.use((_req, res) => res.status(404).json({ erro: "Não encontrado." }));
  return app;
}

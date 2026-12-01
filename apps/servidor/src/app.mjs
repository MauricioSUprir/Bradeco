import express from "express";
import { rotasAuth } from "./auth.mjs";
import { rotasCadastros } from "./cadastros.mjs";
import { consultarReceita } from "./cnpj.mjs";
import { criarEmailConsole } from "./email.mjs";
import { criarRepositorioMemoria } from "./repositorio.mjs";
import { rotasPedidos } from "./pedidos.mjs";
import { lerCatalogo } from "./catalogo.mjs";
import { lerRegras } from "./regras.mjs";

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
  // vendas: catálogo e regras do site; frete e pagamento só existem com as chaves
  const catalogo = deps.catalogo ?? lerCatalogo();
  const regras = deps.regras ?? lerRegras();
  const frete = deps.frete ?? null;
  const mercadoPago = deps.mercadoPago ?? null;
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", false);
  app.use(cors(config));
  app.use(express.json({ limit: "100kb" }));

  app.get("/saude", (_req, res) => {
    res.set("Cache-Control", "no-store");
    res.json({
      ok: true,
      servico: "cherry-beauty",
      versao: config.versao ?? "dev",
      vendas: Boolean(config.vendasProntas && frete && mercadoPago),
    });
  });

  app.use(rotasAuth({ repo, email, config, agora }));
  app.use(rotasCadastros({ repo, email, config, agora, receita }));
  app.use(rotasPedidos({ repo, email, config, agora, catalogo, regras, frete, mercadoPago }));

  // O site pergunta por preço manual e estoque ao vivo (herança do painel da
  // BeautyNow). Na Cherry o preço vem da regra custo × 2 e o estoque ao vivo do
  // Hub ainda não está ligado: respostas vazias, sem 404 no console.
  app.get("/catalogo/precos", (_req, res) => {
    res.set("Cache-Control", "public, max-age=300");
    res.json({ precos: {} });
  });
  // 204 = "sem retrato novo": o site mantém o estoque publicado (um retrato vazio zeraria tudo)
  app.get("/catalogo/estoque", (_req, res) => res.status(204).end());

  app.use((_req, res) => res.status(404).json({ erro: "Não encontrado." }));
  return app;
}

/**
 * CORS: o site (outro endereço) pode chamar o servidor; o resto da internet
 * não. SITE_URL pode ter mais de um endereço, separados por vírgula.
 */
function cors(config) {
  const permitidos = new Set(
    String(config.siteUrl ?? "")
      .split(",")
      .map((s) => s.trim().replace(/\/$/, ""))
      .filter(Boolean)
  );
  return (req, res, next) => {
    const origem = req.headers.origin;
    if (origem && permitidos.has(origem)) {
      res.set("Access-Control-Allow-Origin", origem);
      res.set("Vary", "Origin");
      res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      res.set("Access-Control-Max-Age", "600");
    }
    if (req.method === "OPTIONS") return res.status(204).end();
    next();
  };
}

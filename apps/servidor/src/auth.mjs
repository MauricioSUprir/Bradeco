import express from "express";
import { emailValido, gerarCodigo, gerarToken, hashToken, iguaisSeguro, normalizarEmail, tokenDoCabecalho } from "./seguranca.mjs";
import { limitarPorIp } from "./limite.mjs";

export const VALIDADE_CODIGO_MS = 10 * 60_000;
export const TENTATIVAS_POR_CODIGO = 5;
export const ENVIOS_POR_JANELA = 3;
export const VALIDADE_SESSAO_MS = 30 * 24 * 3600_000;

/** a cada 5 erros seguidos o e-mail fica bloqueado por mais tempo */
export function bloqueioPorFalhas(falhas) {
  if (falhas >= 20) return 6 * 3600_000;
  if (falhas >= 15) return 30 * 60_000;
  if (falhas >= 10) return 5 * 60_000;
  if (falhas >= 5) return 60_000;
  return 0;
}

export function ehAdminEmail(config, email) {
  return (config.adminEmails ?? []).map(normalizarEmail).includes(normalizarEmail(email));
}

/** middleware: exige sessão emitida por este servidor */
export function exigirSessao({ repo, agora }) {
  return async (req, res, next) => {
    const token = tokenDoCabecalho(req);
    const sessao = token ? await repo.obter("sessoes", hashToken(token)) : undefined;
    if (!sessao || sessao.expiraEm <= agora()) return res.status(401).json({ erro: "Entre de novo para continuar." });
    req.sessao = sessao;
    next();
  };
}

export function exigirAdmin({ config }) {
  return (req, res, next) =>
    ehAdminEmail(config, req.sessao?.email) ? next() : res.status(403).json({ erro: "Acesso restrito à equipe Cherry Beauty." });
}

export function rotasAuth({ repo, email, config, agora }) {
  const r = express.Router();
  const MSG_ENVIADO = "Se o e-mail estiver certo, o código chega em instantes.";

  async function bloqueadoAte(endereco) {
    const f = await repo.obter("falhas", endereco);
    if (!f) return 0;
    const fim = f.ultimaEm + bloqueioPorFalhas(f.total);
    return fim > agora() ? fim : 0;
  }

  r.post("/auth/codigo", limitarPorIp({ max: 5, janelaMs: 10 * 60_000, agora }), async (req, res) => {
    const endereco = normalizarEmail(req.body?.email);
    if (!emailValido(endereco)) return res.status(400).json({ erro: "Confira o e-mail." });
    if (await bloqueadoAte(endereco)) return res.status(429).json({ erro: "Muitas tentativas. Aguarde alguns minutos." });
    const anterior = await repo.obter("codigos", endereco);
    const envios = (anterior?.envios ?? []).filter((t) => agora() - t < VALIDADE_CODIGO_MS);
    if (envios.length >= ENVIOS_POR_JANELA) return res.status(429).json({ erro: "Muitos envios. Aguarde alguns minutos." });
    const codigo = gerarCodigo();
    await repo.salvar("codigos", endereco, {
      hash: hashToken(codigo),
      expiraEm: agora() + VALIDADE_CODIGO_MS,
      tentativas: 0,
      envios: [...envios, agora()],
    });
    await email.enviar({
      para: endereco,
      assunto: `Seu código de acesso Cherry Beauty: ${codigo}`,
      texto: `Use o código ${codigo} para entrar na Cherry Beauty. Ele vale por 10 minutos. Se não foi você, ignore este e-mail.`,
    });
    res.json({ ok: true, mensagem: MSG_ENVIADO });
  });

  r.post("/auth/entrar", limitarPorIp({ max: 20, janelaMs: 10 * 60_000, agora }), async (req, res) => {
    const endereco = normalizarEmail(req.body?.email);
    const codigo = String(req.body?.codigo ?? "").trim();
    if (await bloqueadoAte(endereco)) return res.status(429).json({ erro: "Muitas tentativas. Aguarde alguns minutos." });
    const registro = await repo.obter("codigos", endereco);
    if (!registro || registro.expiraEm <= agora()) return res.status(400).json({ erro: "Código expirado. Peça um novo." });
    if (!/^\d{6}$/.test(codigo) || !iguaisSeguro(hashToken(codigo), registro.hash)) {
      registro.tentativas += 1;
      if (registro.tentativas >= TENTATIVAS_POR_CODIGO) await repo.apagar("codigos", endereco);
      else await repo.salvar("codigos", endereco, registro);
      const f = (await repo.obter("falhas", endereco)) ?? { total: 0 };
      await repo.salvar("falhas", endereco, { total: f.total + 1, ultimaEm: agora() });
      return res.status(400).json({ erro: "Código incorreto." });
    }
    await repo.apagar("codigos", endereco);
    await repo.apagar("falhas", endereco);
    const token = gerarToken();
    await repo.salvar("sessoes", hashToken(token), { email: endereco, criadaEm: agora(), expiraEm: agora() + VALIDADE_SESSAO_MS });
    res.json({ ok: true, token, email: endereco, admin: ehAdminEmail(config, endereco) });
  });

  r.get("/auth/eu", exigirSessao({ repo, agora }), (req, res) => {
    res.set("Cache-Control", "no-store");
    res.json({ ok: true, email: req.sessao.email, admin: ehAdminEmail(config, req.sessao.email) });
  });

  r.post("/auth/sair", async (req, res) => {
    const token = tokenDoCabecalho(req);
    if (token) await repo.apagar("sessoes", hashToken(token));
    res.json({ ok: true });
  });

  return r;
}

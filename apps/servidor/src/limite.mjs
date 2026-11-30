/**
 * IP do visitante atrás do proxy do Render e limite de requisições por IP.
 *
 * O Render acrescenta o IP real ao FINAL do X-Forwarded-For; os valores antes
 * dele vêm do próprio visitante e podem ser inventados. Por isso vale o último.
 */
export function ipDoVisitante(req) {
  const cabecalho = String(req.headers?.["x-forwarded-for"] ?? "");
  const partes = cabecalho.split(",").map((s) => s.trim()).filter(Boolean);
  return partes.at(-1) || req.socket?.remoteAddress || "desconhecido";
}

/** janela deslizante simples em memória: até `max` chamadas a cada `janelaMs` por chave */
export function criarLimitador({ max, janelaMs, agora = () => Date.now() }) {
  const registros = new Map();
  return {
    permitir(chave) {
      const t = agora();
      const recentes = (registros.get(chave) ?? []).filter((x) => t - x < janelaMs);
      if (recentes.length >= max) {
        registros.set(chave, recentes);
        return { ok: false, tenteEmMs: janelaMs - (t - recentes[0]) };
      }
      recentes.push(t);
      registros.set(chave, recentes);
      return { ok: true };
    },
  };
}

/** middleware Express: 429 com Retry-After quando passa do limite */
export function limitarPorIp(opcoes) {
  const limitador = criarLimitador(opcoes);
  return (req, res, next) => {
    const r = limitador.permitir(ipDoVisitante(req));
    if (r.ok) return next();
    res.set("Retry-After", String(Math.ceil(r.tenteEmMs / 1000)));
    res.status(429).json({ erro: "Muitas tentativas. Aguarde um pouco e tente de novo." });
  };
}

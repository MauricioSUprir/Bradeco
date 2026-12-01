/**
 * Lê as variáveis de ambiente do servidor (no Render) num objeto só, para o
 * app receber tudo pronto e os testes passarem um objeto falso.
 * Nada de segredo tem valor padrão aqui.
 */
export function lerConfig(env = process.env) {
  return {
    porta: Number(env.PORT ?? 4100),
    versao: env.RENDER_GIT_COMMIT?.slice(0, 7),
    // quem aprova cadastros no painel: e-mails separados por vírgula
    adminEmails: (env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),

    // ===== vendas (docs/plano-vendas.md) =====
    // endereço do site (volta do Mercado Pago e CORS) e do próprio servidor (aviso de pagamento)
    siteUrl: (env.SITE_URL ?? "https://cherry-beauty.onrender.com").replace(/\/$/, ""),
    servidorUrlPublica: (env.SERVIDOR_URL_PUBLICA ?? env.RENDER_EXTERNAL_URL ?? "").replace(/\/$/, ""),
    mpAccessToken: env.MP_ACCESS_TOKEN || "",
    mpWebhookSecret: env.MP_WEBHOOK_SECRET || "",
    melhorEnvioToken: env.MELHOR_ENVIO_TOKEN || "",
    melhorEnvioSandbox: env.MELHOR_ENVIO_SANDBOX === "1",
    // o Melhor Envio pede um contato técnico no User-Agent
    melhorEnvioContato: env.MELHOR_ENVIO_CONTATO || "admbradeco@gmail.com",
    brevoApiKey: env.BREVO_API_KEY || "",
    emailRemetente: env.EMAIL_REMETENTE || "",
    // quem recebe o aviso de pedido pago (para emitir a nota e despachar)
    emailLoja: (env.EMAIL_LOJA || "admbradeco@gmail.com").trim(),
    databaseUrl: env.DATABASE_URL || "",
  };
}

/**
 * As compras só abrem com tudo de verdade ligado: pagamento, frete, banco
 * (pedido não pode morar só na memória) e o endereço público do servidor.
 */
export function vendasProntas(c) {
  return Boolean(c.mpAccessToken && c.melhorEnvioToken && c.databaseUrl && c.servidorUrlPublica && c.siteUrl);
}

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
  };
}

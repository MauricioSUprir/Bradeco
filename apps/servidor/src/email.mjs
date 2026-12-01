/**
 * Envio de e-mail. Em desenvolvimento só registra no console (sem mostrar o
 * conteúdo, que pode ter código de acesso ou dados do cliente); com a chave
 * do Brevo (BREVO_API_KEY), envia de verdade pela API transacional.
 */
export function criarEmailConsole() {
  const enviados = [];
  return {
    enviados,
    async enviar({ para, assunto, texto }) {
      enviados.push({ para, assunto, texto });
      console.log(`[email] "${assunto}" para ${mascarar(para)}`);
    },
  };
}

export function mascarar(email) {
  const [u, d] = String(email).split("@");
  return `${u.slice(0, 2)}***@${d ?? ""}`;
}

/** Brevo (e-mail transacional): código de acesso, pedido confirmado, aviso para a loja */
export function criarEmailBrevo({ apiKey, remetente, nomeRemetente = "Cherry", fetch = globalThis.fetch }) {
  return {
    async enviar({ para, assunto, texto }) {
      const resp = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": apiKey, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          sender: { name: nomeRemetente, email: remetente },
          to: [{ email: para }],
          subject: assunto,
          textContent: texto,
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!resp.ok) throw new Error(`Brevo respondeu ${resp.status}`);
    },
  };
}

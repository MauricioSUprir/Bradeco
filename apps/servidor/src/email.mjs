/**
 * Envio de e-mail. Em desenvolvimento só registra no console (sem mostrar o
 * código, que é segredo); o envio real (Brevo) entra quando a Cherry Beauty tiver
 * a conta dela, atrás desta mesma função.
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

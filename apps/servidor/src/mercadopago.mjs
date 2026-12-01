import { createHmac } from "node:crypto";
import { iguaisSeguro } from "./seguranca.mjs";

/**
 * Mercado Pago no modo Checkout Pro: a pessoa paga na tela do próprio Mercado
 * Pago (Pix ou cartão) e o site nunca toca em dado de cartão. O aviso de
 * pagamento (webhook) só serve de gatilho: o servidor sempre consulta o
 * pagamento na API antes de marcar o pedido como pago.
 */
const API = "https://api.mercadopago.com";

export function criarMercadoPago({ accessToken, fetch = globalThis.fetch }) {
  const cabecalhos = { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" };
  return {
    async criarPreferencia(corpo, chaveIdempotencia) {
      const resp = await fetch(`${API}/checkout/preferences`, {
        method: "POST",
        headers: { ...cabecalhos, "X-Idempotency-Key": chaveIdempotencia },
        body: JSON.stringify(corpo),
        signal: AbortSignal.timeout(20_000),
      });
      const dados = await resp.json().catch(() => ({}));
      if (!resp.ok || !dados.init_point) throw new Error(`Mercado Pago respondeu ${resp.status}`);
      return { id: dados.id, initPoint: dados.init_point };
    },
    async obterPagamento(id) {
      const resp = await fetch(`${API}/v1/payments/${encodeURIComponent(id)}`, {
        headers: cabecalhos,
        signal: AbortSignal.timeout(20_000),
      });
      if (!resp.ok) throw new Error(`Mercado Pago respondeu ${resp.status}`);
      return resp.json();
    },
  };
}

/**
 * Confere a assinatura do aviso (cabeçalho x-signature "ts=...,v1=..."):
 * HMAC-SHA256 do manifesto "id:<data.id>;request-id:<x-request-id>;ts:<ts>;"
 * com a chave secreta do webhook. Par sem valor sai do manifesto.
 */
export function assinaturaValida({ segredo, xSignature, xRequestId, dataId }) {
  if (!segredo || !xSignature) return false;
  const partes = Object.fromEntries(
    String(xSignature)
      .split(",")
      .map((p) => p.split("=").map((s) => s.trim()))
      .filter((p) => p.length === 2)
  );
  if (!partes.ts || !partes.v1) return false;
  const id = /^[a-z0-9]+$/i.test(String(dataId ?? "")) ? String(dataId).toLowerCase() : dataId;
  let manifesto = "";
  if (id) manifesto += `id:${id};`;
  if (xRequestId) manifesto += `request-id:${xRequestId};`;
  manifesto += `ts:${partes.ts};`;
  const esperado = createHmac("sha256", segredo).update(manifesto).digest("hex");
  return iguaisSeguro(esperado, partes.v1);
}

/**
 * Cotação de frete no Melhor Envio (Correios, Jadlog e outras), saindo de
 * Vinhedo/SP. Usa custom_price e custom_delivery_time, que já trazem as
 * taxas e descontos configurados na conta da loja (recomendação do Melhor
 * Envio). Prazo final = prazo da transportadora + dias para postar.
 */
export const CEP_ORIGEM = "13289010"; // Bradeco Distribuidora, Vinhedo/SP

const reaisParaCentavos = (v) => Math.round(Number(String(v).replace(",", ".")) * 100);

export function criarFreteMelhorEnvio({ token, sandbox = false, userAgent, cepOrigem = CEP_ORIGEM, diasPostagem = 1, fetch = globalThis.fetch }) {
  const base = sandbox ? "https://sandbox.melhorenvio.com.br" : "https://melhorenvio.com.br";
  return {
    async cotar({ cepDestino, itens }) {
      const corpo = {
        from: { postal_code: cepOrigem },
        to: { postal_code: cepDestino },
        products: itens.map(({ item, quantidade }) => ({
          id: item.sku,
          // o Hub manda [altura, largura, profundidade]
          height: Math.max(1, item.medidasCm[0]),
          width: Math.max(1, item.medidasCm[1]),
          length: Math.max(1, item.medidasCm[2]),
          weight: Math.max(0.01, item.pesoG / 1000),
          insurance_value: Number((item.precoCentavos / 100).toFixed(2)),
          quantity: quantidade,
        })),
        options: { receipt: false, own_hand: false },
      };
      const resp = await fetch(`${base}/api/v2/me/shipment/calculate`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "User-Agent": userAgent,
        },
        body: JSON.stringify(corpo),
        signal: AbortSignal.timeout(15_000),
      });
      if (!resp.ok) throw new Error(`Melhor Envio respondeu ${resp.status}`);
      const lista = await resp.json();
      return (Array.isArray(lista) ? lista : [])
        .filter((s) => !s.error && (s.custom_price ?? s.price) != null)
        .map((s) => ({
          id: String(s.id),
          nome: s.name,
          empresa: s.company?.name ?? "",
          valorCentavos: reaisParaCentavos(s.custom_price ?? s.price),
          prazoDias: Number(s.custom_delivery_time ?? s.delivery_time ?? 0) + diasPostagem,
        }))
        .sort((a, b) => a.valorCentavos - b.valorCentavos);
    },
  };
}

/** frete de teste: sempre as mesmas opções (usado nos testes) */
export function criarFreteFixo(opcoes) {
  return { async cotar() { return opcoes.map((o) => ({ ...o })); } };
}

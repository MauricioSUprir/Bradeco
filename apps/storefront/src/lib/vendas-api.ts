/**
 * Conversa do checkout com o servidor da Cherry (apps/servidor/src/pedidos.mjs).
 * O site manda só SKU, quantidade, CEP, endereço, frete escolhido e forma de
 * pagamento: preço, desconto, frete e total quem calcula é o servidor.
 */
import { SERVIDOR_URL } from "./servidor";

export interface OpcaoFreteServidor {
  id: string;
  nome: string;
  empresa: string;
  valorCentavos: number;
  prazoDias: number;
  gratis: boolean;
}

export interface ResumoPedido {
  subtotalCentavos: number;
  descontoPixCentavos: number;
  freteCentavos: number;
  totalCentavos: number;
  parcelasMax: number;
}

export interface SituacaoPedido {
  numero: string;
  status: "aguardando_pagamento" | "pago" | "divergente" | "falha_pagamento" | "estornado";
  forma: "pix" | "cartao";
  resumo: ResumoPedido;
  frete: { nome: string; prazoDias: number; gratis: boolean };
  itens: { titulo: string; quantidade: number; precoCentavos: number }[];
  primeiroNome: string;
}

type Resposta<T> = { ok: true; dados: T } | { ok: false; erro: string };

async function chamar<T>(caminho: string, init: RequestInit = {}): Promise<Resposta<T>> {
  try {
    const r = await fetch(`${SERVIDOR_URL}${caminho}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
      signal: AbortSignal.timeout(60_000),
    });
    const dados = (await r.json().catch(() => ({}))) as T & { erro?: string };
    if (!r.ok) return { ok: false, erro: dados.erro ?? "Não deu certo agora. Tente de novo em instantes." };
    return { ok: true, dados };
  } catch {
    return { ok: false, erro: "Sem conexão com a loja. Confira a internet e tente de novo." };
  }
}

export type ItemPedido = { sku: string; quantidade: number };

export function cotarFrete(itens: ItemPedido[], cep: string) {
  return chamar<{ subtotalCentavos: number; opcoes: OpcaoFreteServidor[] }>("/frete/cotar", {
    method: "POST",
    body: JSON.stringify({ itens, cep }),
  });
}

export function criarPedido(dados: {
  itens: ItemPedido[];
  cep: string;
  freteId: string;
  forma: "pix" | "cartao";
  cliente: { nome: string; email: string; cpf: string; telefone: string };
  endereco: { logradouro: string; numero: string; complemento: string; bairro: string; cidade: string; uf: string };
}) {
  return chamar<{ numero: string; token: string; initPoint: string; resumo: ResumoPedido }>("/pedidos", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export function conferirPedido(numero: string, token: string, pagamentoId?: string) {
  return chamar<SituacaoPedido>(`/pedidos/${encodeURIComponent(numero)}/conferir`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ pagamentoId: pagamentoId ?? "" }),
  });
}

export function situacaoDoPedido(numero: string, token: string) {
  return chamar<SituacaoPedido>(`/pedidos/${encodeURIComponent(numero)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

/** endereço pelo CEP (ViaCEP); falhou, a pessoa digita */
export async function enderecoPorCep(cep: string): Promise<{ logradouro: string; bairro: string; cidade: string; uf: string } | null> {
  try {
    const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: AbortSignal.timeout(8_000) });
    const d = (await r.json()) as { erro?: boolean; logradouro?: string; bairro?: string; localidade?: string; uf?: string };
    if (!r.ok || d.erro) return null;
    return { logradouro: d.logradouro ?? "", bairro: d.bairro ?? "", cidade: d.localidade ?? "", uf: d.uf ?? "" };
  } catch {
    return null;
  }
}

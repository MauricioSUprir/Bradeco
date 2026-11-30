/**
 * CNPJ: limpeza, dígitos verificadores e consulta à base pública da Receita.
 * Dígito certo não prova que a empresa existe (qualquer gerador da internet
 * acerta o dígito); a consulta responde se ela existe e está ativa.
 */

export function limparCnpj(valor) {
  return String(valor ?? "").replace(/\D/g, "");
}

export function cnpjValido(valor) {
  const d = limparCnpj(valor);
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false;
  const calc = (n) => {
    const pesos = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const soma = pesos.reduce((s, p, i) => s + Number(d[i]) * p, 0);
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  return calc(12) === Number(d[12]) && calc(13) === Number(d[13]);
}

const NAO_ACHOU = Object.freeze({ achou: false, ativa: false, razao: "", situacao: "", uf: "", cidade: "" });

/**
 * Devolve { achou, ativa, razao, situacao, uf, cidade } ou null quando não deu
 * para consultar (fontes fora do ar, limite de uso, rede). null NÃO reprova:
 * o cadastro segue para aprovação manual.
 */
export async function consultarReceita(cnpj, { fetch: buscar = globalThis.fetch, timeoutMs = 12_000 } = {}) {
  const d = limparCnpj(cnpj);
  const fontes = [
    {
      url: `https://publica.cnpj.ws/cnpj/${d}`,
      ler: (j) => ({
        razao: j.razao_social ?? "",
        situacao: j.estabelecimento?.situacao_cadastral ?? "",
        uf: j.estabelecimento?.estado?.sigla ?? "",
        cidade: j.estabelecimento?.cidade?.nome ?? "",
      }),
    },
    {
      url: `https://www.receitaws.com.br/v1/cnpj/${d}`,
      ler: (j) =>
        j.status === "ERROR" ? null : { razao: j.nome ?? "", situacao: j.situacao ?? "", uf: j.uf ?? "", cidade: j.municipio ?? "" },
    },
  ];
  for (const fonte of fontes) {
    try {
      const r = await buscar(fonte.url, { signal: AbortSignal.timeout(timeoutMs) });
      if (r.status === 404) return { ...NAO_ACHOU };
      if (!r.ok) continue; // 429 ou 5xx: tenta a próxima fonte
      const dados = fonte.ler(await r.json());
      if (!dados) return { ...NAO_ACHOU };
      return { achou: true, ativa: /ativa/i.test(dados.situacao), ...dados };
    } catch {
      // rede ou timeout: tenta a próxima
    }
  }
  return null;
}

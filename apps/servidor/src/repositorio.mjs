/**
 * Guarda de dados. Por enquanto em memória (testes e desenvolvimento); o
 * banco de verdade entra depois atrás desta mesma interface, sem mudar rotas.
 * Cada coleção é um Map id → registro; os registros são cópias (ninguém de
 * fora altera o que está guardado sem passar por salvar()).
 */
export function criarRepositorioMemoria() {
  const colecoes = new Map();
  const contadores = new Map();
  const col = (nome) => {
    if (!colecoes.has(nome)) colecoes.set(nome, new Map());
    return colecoes.get(nome);
  };
  const copia = (v) => (v === undefined ? undefined : structuredClone(v));
  return {
    async obter(nome, id) {
      return copia(col(nome).get(id));
    },
    async salvar(nome, id, valor) {
      col(nome).set(id, copia(valor));
    },
    async apagar(nome, id) {
      col(nome).delete(id);
    },
    async listar(nome, filtro = () => true) {
      return [...col(nome).values()].filter(filtro).map(copia);
    },
    /** próximo número de uma sequência (1, 2, 3...), sem repetir */
    async proximo(nome) {
      const n = (contadores.get(nome) ?? 0) + 1;
      contadores.set(nome, n);
      return n;
    },
  };
}

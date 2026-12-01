import pg from "pg";

/**
 * A mesma interface do repositório em memória, guardada no Postgres
 * (DATABASE_URL: Supabase, Render ou outro). Duas tabelas: registros
 * (coleção, id, valor em JSON) e contadores (números de pedido).
 * As tabelas são criadas na primeira vez que o servidor sobe.
 */
export async function criarRepositorioPg(url, { ssl = true } = {}) {
  const pool = new pg.Pool({ connectionString: url, ssl: ssl ? { rejectUnauthorized: false } : false, max: 5 });
  await pool.query(`
    create table if not exists registros (
      colecao text not null,
      id text not null,
      valor jsonb not null,
      atualizado_em timestamptz not null default now(),
      primary key (colecao, id)
    );
    create table if not exists contadores (
      nome text primary key,
      valor bigint not null
    );
  `);
  return {
    async obter(nome, id) {
      const r = await pool.query("select valor from registros where colecao = $1 and id = $2", [nome, String(id)]);
      return r.rows[0]?.valor;
    },
    async salvar(nome, id, valor) {
      await pool.query(
        `insert into registros (colecao, id, valor) values ($1, $2, $3)
         on conflict (colecao, id) do update set valor = excluded.valor, atualizado_em = now()`,
        [nome, String(id), JSON.stringify(valor)]
      );
    },
    async apagar(nome, id) {
      await pool.query("delete from registros where colecao = $1 and id = $2", [nome, String(id)]);
    },
    async listar(nome, filtro = () => true) {
      const r = await pool.query("select valor from registros where colecao = $1 order by atualizado_em desc", [nome]);
      return r.rows.map((x) => x.valor).filter(filtro);
    },
    async proximo(nome) {
      const r = await pool.query(
        `insert into contadores (nome, valor) values ($1, 1)
         on conflict (nome) do update set valor = contadores.valor + 1
         returning valor`,
        [nome]
      );
      return Number(r.rows[0].valor);
    },
    fechar: () => pool.end(),
  };
}

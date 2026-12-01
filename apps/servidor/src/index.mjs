import { criarApp } from "./app.mjs";
import { lerConfig, vendasProntas } from "./config.mjs";
import { criarEmailBrevo, criarEmailConsole } from "./email.mjs";
import { criarFreteMelhorEnvio } from "./frete.mjs";
import { criarMercadoPago } from "./mercadopago.mjs";
import { criarRepositorioMemoria } from "./repositorio.mjs";

const config = lerConfig();
config.vendasProntas = vendasProntas(config);

// banco: Postgres com DATABASE_URL; sem ele, memória (só para testar: some ao reiniciar)
const repo = config.databaseUrl
  ? await (await import("./repositorio-pg.mjs")).criarRepositorioPg(config.databaseUrl)
  : criarRepositorioMemoria();

const email =
  config.brevoApiKey && config.emailRemetente
    ? criarEmailBrevo({ apiKey: config.brevoApiKey, remetente: config.emailRemetente })
    : criarEmailConsole();

const frete = config.melhorEnvioToken
  ? criarFreteMelhorEnvio({
      token: config.melhorEnvioToken,
      sandbox: config.melhorEnvioSandbox,
      userAgent: `Cherry Beauty (${config.melhorEnvioContato})`,
    })
  : null;

const mercadoPago = config.mpAccessToken ? criarMercadoPago({ accessToken: config.mpAccessToken }) : null;

const app = criarApp({ config, repo, email, frete, mercadoPago });
app.listen(config.porta, () =>
  console.log(
    `[cherry-beauty] servidor na porta ${config.porta} · banco ${config.databaseUrl ? "postgres" : "memória"} · ` +
      `frete ${frete ? "sim" : "não"} · pagamento ${mercadoPago ? "sim" : "não"} · vendas ${config.vendasProntas ? "abertas" : "fechadas"}`
  )
);

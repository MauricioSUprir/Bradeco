import { criarApp } from "./app.mjs";
import { lerConfig } from "./config.mjs";

const config = lerConfig();
const app = criarApp({ config });
app.listen(config.porta, () => console.log(`[cherry-beauty] servidor na porta ${config.porta}`));

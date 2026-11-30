import { criarApp } from "./app.mjs";

const porta = Number(process.env.PORT ?? 4100);
const app = criarApp({ config: { versao: process.env.RENDER_GIT_COMMIT?.slice(0, 7) } });
app.listen(porta, () => console.log(`[bradeco] servidor na porta ${porta}`));

# CLAUDE.md — Cherry Beauty (loja de varejo)

Contexto permanente do projeto. Leia antes de qualquer tarefa.

## 1. O que é

Loja online de **varejo** (consumidor final) da marca **Cherry Beauty**: maquiagem, cabelo e skincare. Mote da marca: "Beleza do seu jeito".
- Quem vende é a **Bradeco Distribuidora** (Vinhedo/SP), razão social **C&F Comércio e Representações Ltda.**, **CNPJ 59.017.321/0001-41** (passado pela loja em 1º/12/2026): no rodapé, nos textos legais e no JSON-LD.
- O projeto nasceu em 30/11/2026 como a loja B2B da Bradeco e, no mesmo dia, virou a Cherry Beauty (varejo). Saiu do código da BeautyNow (repositório `teste`): a BeautyNow e a Be2Beauty agora são da agência, e **nada aqui mexe nelas**.
- O histórico do repositório antigo **não** foi trazido de propósito: ele tem dados de clientes em versões antigas.

## 2. Estrutura

| Pasta | O que é |
|---|---|
| `apps/storefront` | site em Next.js 15, exportado como estático |
| `apps/servidor` | servidor próprio (Node 22 + Express, testes em `node:test`): **vendas** (`pedidos.mjs`: cotação de frete no Melhor Envio, pedido com total calculado aqui, pagamento no Mercado Pago Checkout Pro, aviso de pagamento conferido na API, e-mails), login por código no e-mail e o cadastro de CNPJ do tempo do B2B (fora de uso no varejo). Banco: Postgres por `DATABASE_URL` (`repositorio-pg.mjs`) |

## 3. Regras de trabalho

- **Preço, total, frete, desconto e número do pedido são calculados fora do navegador.** O navegador nunca define valor.
- **Preço de venda = custo × 2,0** (decisão da loja, 30/11/2026). A regra mora só em `apps/storefront/scripts/preco-varejo.mjs`, com teste.
  - O catálogo publicado guarda **só o preço final**. O custo nunca entra no repositório (o `.gitignore` barra `custos*.json`).
  - Produto sem custo sai sem preço e sem estoque. Nunca herdar o preço de distribuidora (o "preço" que vem da API de loja do Hub).
  - Enquanto o custo não chega, o catálogo vem sem preço (`politicaPreco: "aguardando-custo"`): o site mostra "Preço em breve", não deixa comprar, e o feed do Google/Meta e os dados estruturados saem sem preço.
  - **Estado em 30/11/2026:** custos tirados do Hub (ferramenta de leitura) para as 1.614 variações com estoque e aplicados (1.610 com preço; provadores fora). É uma foto do dia: para atualizar, rodar de novo `aplicar-preco-varejo.mjs` com um `custos.json` novo.
- **Atualização automática pelo Hub, de 15 em 15 dias** (dias 1 e 16, 07:30; pedido do Mauricio em 04/12/2026): `.github/workflows/atualizar-catalogo.yml` pega o catálogo que o robô do BeautyNow baixou do Hub às 06:00 (repositório `teste`) e aplica `scripts/catalogo-do-hub.mjs`. Estoque, produtos e fotos vêm do Hub; o preço fica o que já estava. Produto novo entra sem preço até o custo ser importado à mão. Commit na `main` = o Render republica.
- **Identidade vem do servidor:** sessão emitida pelo servidor depois do código por e-mail. Nada de senha ou hash no código do site.
- Preços **sempre em centavos** (inteiro). Formatação só na borda de apresentação.
- Textos de interface em pt-BR, centralizados em `src/lib/copy/`.
- **Nada de segredo em código ou commit.** Variáveis ficam no Render, com `.env.example` atualizado. Credencial nunca passa pelo chat.
- Cada correção ou recurso novo leva o seu teste.
- Commits em português, no formato conventional: `feat(catalogo): ...`.
- Pagamento, fiscal (Bling/Hub) e checkout: escrever o plano e esperar aprovação antes de programar.

## 4. Decisões já tomadas

- Repositório **público**, com publicação no **Render**. Nunca entra no repositório: senha, chave, token, dado de cliente, backup, custo, número de venda e margem.
- **Identidade visual** (peça enviada pela loja em 30/11/2026):
  - Cores: vinho #8F1239 (principal), creme #FFF8F1 (fundo), rosa #F3DCE2 (apoio) e marrom #302426 (texto).
  - Cores das seções (fundo pastel, texto sempre no marrom): `SECOES` em `lib/catalogo/secoes.ts`.
  - Fontes do site: **Fraunces "macia"** (eixo SOFT no máximo, a mesma serifa arredondada do "herry" do logo) nos títulos e preços; **Figtree** no texto e nos botões. Arquivos em `src/app/fontes/` (OFL).
  - Logo: **só "Cherry", sem "Beauty"** (pedido da loja, 30/11/2026). Vetor traçado direto da peça (1º/12/2026) e conferido por sobreposição: `Logo.tsx` (cor por `currentColor`) e a cereja sozinha em `SimboloCereja.tsx` (ícones). Vale até chegarem os arquivos oficiais.
  - Linguagem visual (1º/12/2026): arco (topo redondo, como a cereja) e círculo; foto do produto sobre a cor da seção em "multiply". Foto sem fundo branco entra recortada: a lista sai de `node apps/storefront/scripts/fundo-das-fotos.mjs` (rodar de novo quando o catálogo mudar).
  - Contraste: o vinho passa como texto e como fundo de texto branco em todo lugar.
- **Seções da Cherry** (`lib/catalogo/secoes.ts`, com teste): o catálogo do Hub é aberto em Lábios, Olhos, Rosto, Pincéis e acessórios; no cabelo, Shampoo e condicionador, Tratamento, Finalização, Coloração. A regra é pelo nome do produto; a categoria do Hub continua sendo a primeira do produto (feed, loja 3D, trilha). "Encontre seu tom" (`lib/catalogo/tons.ts`, páginas `/tom/...`) agrupa Lábios por família de cor.
- **Nada da BeautyNow no ar:**
  - sem link para a loja deles;
  - sem as promessas comerciais deles (Pix com desconto, cupom BEMVINDO, brinde, parcelas, entrega no Rio, "15 anos");
  - sem as chaves de rastreio deles (PostHog, GA). As da Cherry Beauty entram por variável.
- **Loja em 3D** (`/loja-3d`) e **"ver no seu espaço"** (RA, na página do produto) ligados (`LOJA.loja3d`, pedido da loja em 30/11/2026). O caixa da loja 3D leva ao checkout do site (não há atendente de WhatsApp na Cherry).
- A loja 3D da Cherry é **própria, redonda** (pedido da loja: "não quadrada", diferente da BeautyNow):
  - salão circular de 12,5 m de raio, reto só na fachada e na parede do logo;
  - estantes acompanhando a curva, ilhas em anel e mesa redonda no centro, sob uma sanca de luz;
  - cereja gigante do logo para foto;
  - prédio vinho e piso rosado.

  As medidas ficam no topo de `components/loja3d/cena.ts` (`RAIO_SALAO`, `MEIA_FRENTE`, `MEIA_FUNDO`).
- **Fluxo de compra (1º/12/2026):** `/checkout` (CheckoutCherry) manda ao servidor só SKU, quantidade, CEP, endereço, frete escolhido e Pix/cartão; o servidor cota o frete de novo, calcula o total, cria o pedido (número `CB1001`...) e a preferência do Mercado Pago; a pessoa paga lá e volta para `/checkout/retorno`, que pede a conferência. Pedido só vira **pago** com o pagamento aprovado na API do Mercado Pago, em BRL e no valor exato; valor diferente vira **divergente** e avisa a loja. O e-mail para a loja traz CPF e endereço para a NF-e e a etiqueta.
- **Compras fechadas** até o pagamento de verdade existir (`NEXT_PUBLIC_VENDAS_ABERTAS`, `lib/vendas.ts`): dá para ver preço e montar a sacola, mas o checkout só avisa "as compras abrem em breve". Nada de pedido de demonstração, nada de frete simulado na página do produto e o feed do Google/Meta sai vazio.
- **Regras de venda (decididas em 1º/12/2026)** em `apps/storefront/src/lib/regras-venda.json`, lido pelo site e pelo servidor: **3% de desconto no Pix** (sobre os produtos), **até 3x sem juros** (parcela mínima R$ 30), **frete grátis acima de R$ 199**, sem boleto, sem retirada, sem pedido mínimo. O site só anuncia as condições com as compras abertas; antes disso a faixa do topo avisa "Vem aí".
- Ainda **a definir** com a loja: domínio (por enquanto o endereço do Render), pagamento (o rodapé esconde os meios até lá) e regras comerciais (frete, cupom, brinde).
- **Site oficial desde 1º/12/2026** (pedido da loja): sem modo prévia, entra no Google (robots.txt liberado, com o mapa do site). As compras seguem fechadas até o pagamento existir. No Render a variável `NEXT_PUBLIC_PREVIA=0` desliga a prévia (o comando de build do Render ainda chama `build:previa`; trocar para `build:site` no painel quando der). Com prévia (`NEXT_PUBLIC_PREVIA=1`), noindex e robots.txt fechado.

## 5. Como rodar

- Site oficial: `npm run build:site` (sai em `apps/storefront/out`). Prévia fora do Google: `npm run build:previa`.
- Fundo das fotos (depois de atualizar o catálogo): `node apps/storefront/scripts/fundo-das-fotos.mjs`.
- Fotos leves: antes de cada build (`prebuild:site`/`prebuild:previa`), `scripts/fotos-locais.mjs` baixa a foto principal de cada produto do Hub e grava cópias WebP de 400 e 800 px em `public/fotos/` (fora do git). Só roda no Render (ou com `FOTOS_LOCAIS=1`): o servidor de fotos do Hub é lento e manda não guardar em cache. Foto que faltar cai sozinha para a do Hub (`lib/scripts-cabeca.ts`).
- Velocidade (Lighthouse celular, no Render, 1º/12/2026): home 95, categoria 94–95, produto 93, checkout 99; acessibilidade 100 (categoria 96 antes do ajuste de contraste). Rodar de novo depois de mudança grande.
- Páginas leves: vitrine e grade mandam só o slug do produto (`CardPorSlug`, `GradeFiltrada slugs`); o catálogo já está no navegador. Prateleiras abaixo da dobra montam ao chegar perto da tela (`efeitos/Adiado.tsx`).
- Testes: `npm test` (site e servidor).
- Preço de varejo: `node apps/storefront/scripts/aplicar-preco-varejo.mjs caminho/custos.json`, com `{ "SKU": custo_em_reais }` tirado do Hub (arquivo fora do repositório). Sem argumento, tira todos os preços.
- Servidor: `npm start --workspace=@cherry-beauty/servidor`. No ar em https://cherry-servidor.onrender.com (serviço `cherry-servidor` do Render, plano grátis); aviso de pagamento em `/webhooks/mercadopago`. O app é montado em `src/app.mjs` sem abrir porta, para os testes injetarem dependências falsas.

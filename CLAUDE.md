# CLAUDE.md — Bradeco (loja B2B)

Contexto permanente do projeto. Leia antes de qualquer tarefa.

## 1. O que é

Loja online **B2B da Bradeco Distribuidora**, a distribuidora do grupo. Vende para salões, lojas e revendas, com CNPJ ou MEI.
- Preço e compra **só para cadastro aprovado**. Quem não tem cadastro vê o catálogo sem preço.
- Este projeto nasceu em 30/11/2026, separado do código da BeautyNow (repositório `teste`). A BeautyNow e a Be2Beauty agora são da agência; **nada aqui mexe nelas**.
- O histórico do repositório antigo **não** foi trazido de propósito: ele tem dados de clientes em versões antigas.

## 2. Estrutura

| Pasta | O que é |
|---|---|
| `apps/storefront` | site em Next.js 15, exportado como estático (`STATIC_EXPORT=1 npm run build`) |
| `apps/servidor` | servidor próprio da Bradeco (Node 22 + Express, em construção, com testes em `node:test`) |

## 3. Regras de trabalho

- **Preço, total, frete, desconto e número do pedido são calculados no servidor.** O navegador nunca define valor. A auditoria da BeautyNow mostrou o estrago quando isso fica no navegador.
- **Identidade vem do servidor:** sessão emitida pelo servidor depois do código por e-mail. Nada de senha ou hash no código do site.
- Preços **sempre em centavos** (inteiro). Formatação só na borda de apresentação.
- Textos de interface em pt-BR, centralizados em `src/lib/copy/`.
- **Nada de segredo em código ou commit.** Variáveis ficam no Render, com `.env.example` atualizado. Credencial nunca passa pelo chat.
- Cada correção ou recurso novo leva o seu teste.
- Commits em português, no formato conventional: `feat(catalogo): ...`.
- Pagamento, fiscal (Bling/Hub) e checkout: escrever o plano e esperar aprovação antes de programar.

## 4. Decisões já tomadas

- Repositório **público** (decisão da loja em 30/11/2026), com publicação no **Render**. Por isso a segurança fica toda no servidor, e nunca entra no repositório: senha, chave, token, dado de cliente, backup ou número de venda e margem.
- Domínio: **a definir** (por enquanto, o endereço do Render).
- Forma de pagamento e faturamento: **a definir** com a loja.
- **Visual:** 3 versões, com um seletor para comparar (`src/lib/visual.ts`, variável `NEXT_PUBLIC_VISUAL` no build):
  - V1: modelo da BeautyNow com as cores da Bradeco;
  - V2: identidade própria, seguindo o manual da marca (`docs/identidade/`);
  - V3: a partir de um JSON de identidade que a loja vai enviar (até lá, igual à V2).
- **Identidade (manual da marca):** preto #000000, laranja #FF761C, branco, off-white #F3F3F1. Unbounded nos títulos, Barlow no texto e nos botões, IBM Plex Mono nos dados técnicos (classe `dado-tecnico`). Mote: "Da marca à prateleira."
  - O laranja marca 2,7 de contraste no branco: botão laranja leva texto **preto**, e texto/borda em fundo claro usa o laranja fundo #B4540A. No preto, o laranja vivo pode ser texto.
  - O logo é recriado em vetor (`Logo.tsx` e `SimboloBradeco.tsx`) até chegarem os arquivos oficiais.
- **Nada da BeautyNow no ar:** sem link para a loja deles, sem as promessas comerciais deles (Pix com desconto, brinde, troca em 7 dias) e sem as chaves de rastreio deles (PostHog, GA). As da Bradeco entram por variável.
- **Marcas da Bradeco**, pelas vendas no Hub de set–nov/2026: Hidratei, Sallve, Rituária, Kokeshi, K.Pro, Barbours, Beleza Brasileira, Bioderma, Ricca, Nouê, Arvensis, Soffie, Topway, Moroccanoil, Denavita, Kess, Giverny, Dentalclean, Batiste, Cottonbaby. **Receita e margem não entram no repositório.**

## 5. Como rodar

- Site: `STATIC_EXPORT=1 npm run build` (sai em `apps/storefront/out`).
- Comparação dos visuais: `npm run build:visuais --workspace=@bradeco/site` (V2 na raiz, V1 em `/v1`, sai em `apps/storefront/dist-visuais`, fora da busca do Google) e depois `npm run test:visuais --workspace=@bradeco/site`.
- Servidor: `npm start --workspace=@bradeco/servidor` e testes com `npm test --workspace=@bradeco/servidor`. O app é montado em `src/app.mjs` sem abrir porta, para os testes injetarem dependências falsas.

# Plano para a Cherry Beauty começar a vender

**Situação:** aprovado pela loja em 1º/12/2026 ("faz tudo"), com as decisões abaixo. Pagamento e frete em construção no servidor; as compras só abrem depois das contas e chaves no Render e de um teste completo.

O site já está no ar, oficial e no Google (desde 1º/12/2026), com catálogo, identidade, loja 3D, "ver no seu espaço" e a regra de preço de varejo. Falta o caminho do dinheiro: pagar, entregar e emitir a nota.

## 1. Princípio que vale para tudo

O navegador nunca decide valor. O site manda só **o que** a pessoa quer (SKU e quantidade) e **para onde** (CEP). O servidor confere tudo de novo antes de cobrar: preço (pelo catálogo), estoque, frete, desconto e total.

## 2. Pagamento (proposta)

- **Mercado Pago, no modo em que a pessoa paga na tela do próprio Mercado Pago** (Checkout Pro). Aceita Pix, cartão e boleto, e o site nunca toca em dado de cartão.
- **Como funciona:**
  1. O servidor monta o pedido com o total calculado por ele e abre o pagamento no Mercado Pago.
  2. Quando o Mercado Pago avisa que pagou, o servidor **confere na API do Mercado Pago** antes de marcar o pedido como pago (o aviso sozinho não basta).
  3. Com o pagamento confirmado, sai o e-mail de confirmação para o cliente e para a loja.
- **A loja decide:**
  - [x] Pix com desconto? **Sim, 3%** (sobre os produtos).
  - [x] Cartão: **até 3x sem juros**, parcela mínima R$ 30.
  - [x] Boleto: **não**.
  - [x] Pedido mínimo: **não tem**.
- **A loja faz:**
  - Conta do Mercado Pago no CNPJ da Bradeco.
  - Colocar o Access Token de produção no Render, como variável `MP_ACCESS_TOKEN`. Nunca pelo chat.

## 3. Frete (proposta)

- **Cotação feita pelo servidor no Melhor Envio** (Correios PAC e SEDEX, Jadlog e outras), saindo do CEP de Vinhedo. Peso e medidas de cada produto já estão no catálogo.
- **Opções a decidir:**
  - [x] Retirada na Bradeco, em Vinhedo? **Não**.
  - [x] Frete grátis acima de algum valor? **Sim, acima de R$ 199**.
  - [x] Entrega própria (motoboy) em alguma região? **Não, por enquanto.**
- **A loja faz:**
  - Conta no Melhor Envio.
  - Token no Render (`MELHOR_ENVIO_TOKEN`).
  - Informar a caixa padrão (medidas e peso da embalagem).

## 4. Nota fiscal (proposta)

- O pedido pago entra automaticamente no ERP da Bradeco, e a NF-e de venda ao consumidor sai de lá, como a BeautyNow fazia com o Bling.
- **A loja confirma:**
  - [ ] Qual ERP emite a nota de varejo da Bradeco (Bling? o Hub?).
  - [x] O CNPJ emissor: **59.017.321/0001-41** (C&F Comércio e Representações Ltda.).
  - [ ] A natureza de operação para venda ao consumidor final.
- **A loja faz:** criar o acesso de API no ERP e colocar as chaves no Render.

## 5. Servidor, contas e e-mails

- **Servidor da loja no Render**, com banco de dados para contas e pedidos (Supabase ou Postgres do Render).
- **Conta no Brevo da Cherry Beauty**, para os e-mails do código de acesso e da confirmação de pedido. A chave da API vai no Render (`BREVO_API_KEY`).
- **Custos e estoque atualizados todo dia:** a chave da API do Hub no Render. Hoje os preços foram calculados uma vez, com os custos tirados do Hub em 30/11/2026.

## 6. Ordem sugerida

1. Aprovar este plano e responder as decisões acima.
2. Servidor no ar, com banco e e-mail (login por código).
3. Frete.
4. Pagamento: primeiro no modo de teste do Mercado Pago, depois em produção.
5. Nota fiscal.
6. Lançamento:
   - domínio próprio;
   - CNPJ da Bradeco no rodapé;
   - revisão jurídica dos textos legais;
   - ~~tirar o modo prévia~~ (feito em 1º/12/2026: o site já está no Google);
   - Google e Meta com as contas da Cherry.

## 7. Andamento (1º/12/2026)

**Pronto no código (com testes):**
- Servidor de vendas (`apps/servidor/src/pedidos.mjs`): cotação no Melhor Envio, pedido com total do servidor, Mercado Pago Checkout Pro (Pix só Pix, com 3%; cartão em até 3x), aviso de pagamento conferido na API e com assinatura, e-mail para a cliente e para a loja, banco Postgres.
- Checkout novo do site (`/checkout`) e página de volta do pagamento (`/checkout/retorno`), testados de ponta a ponta com Mercado Pago e Melhor Envio de mentira.

**Falta (com a loja):**
1. Conta do **Mercado Pago** no CNPJ da Bradeco:
   - copiar o Access Token de produção;
   - em Webhooks, cadastrar `https://<servidor>/webhooks/mercadopago` (evento Pagamentos) e copiar a chave secreta;
   - ligar o **parcelamento sem juros em até 3x** (custo de parcelamento assumido pelo vendedor).
2. Conta no **Melhor Envio**: gerar o token e cadastrar o endereço de Vinhedo como origem.
3. Conta no **Brevo**: chave da API e um e-mail remetente verificado (ex.: contato@domínio da loja).
4. **Banco** Postgres (Supabase grátis serve; não usar os projetos de outras lojas) e as variáveis do `.env.example` (seção Vendas) no servidor do Render.
   - O servidor já está no ar (1º/12/2026): **https://cherry-servidor.onrender.com** (serviço `cherry-servidor`, plano grátis, compras fechadas até as chaves).
   - Endereço do aviso de pagamento para o painel do Mercado Pago: **https://cherry-servidor.onrender.com/webhooks/mercadopago**.
   - Para vender, passar para o plano pago (Starter): o grátis dorme depois de 15 min parado e demora ~1 min para acordar.
5. Teste com usuários de teste do Mercado Pago; depois, no site, `NEXT_PUBLIC_SERVIDOR_URL` e `NEXT_PUBLIC_VENDAS_ABERTAS=1`.
6. Contador: o CNAE da Bradeco é atacadista (4646-0/01); conferir se precisa incluir o varejista (4772-5/00) para vender ao consumidor e emitir a nota.

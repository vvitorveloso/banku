# Banku — um agente financeiro com MCP

Banku é um chat financeiro em português, construído como projeto final do módulo 8 da trilha Bradesco "Agentes de IA do Zero à Prática" (DIO). Demonstração educacional de IA, MCP e APIs financeiras. **Todos os dados bancários são fictícios, provenientes da Plaid Sandbox.**

App publicado: https://banku-balance-banter.lovable.app/
Projeto Lovable: https://lovable.dev/projects/e4d6c595-c5af-4b5c-b702-c6dd2662d347

## Onde o cliente já está

O cliente já está no app do banco: o chat vive dentro do aplicativo do banco. Banku é a marca da interface (monograma B, verde profundo, branco e cinza claro).

## O que o assistente responde

O assistente é o Vitor e responde, em português brasileiro, apenas com base nos dados disponíveis:

- listar contas, tipos e moedas;
- mostrar saldo atual e disponível por conta;
- separar dinheiro disponível, dívidas e limites;
- listar transações por período e conta;
- mostrar as cinco transações mais recentes;
- resumir movimentações por categoria.

Não faz pagamentos, transferências, contratação de crédito nem nenhuma operação bancária de escrita.

## De onde vem cada dado

**Versão publicada (Etapa 1):** dados locais fictícios, declarados no próprio app como "Demonstração · Dados fictícios" (referência 10 dez 2026). Amostra de 4 contas e 10 transações, com os cálculos feitos sobre essa mesma amostra:

| Conta | Saldo | Disponível |
| --- | ---: | ---: |
| Plaid Checking | US$ 110,00 | US$ 100,00 |
| Plaid Saving | US$ 210,00 | US$ 200,00 |
| Plaid Credit Card | US$ 410,00 de dívida | Não informado |
| Plaid Business Credit Card | US$ 5.020,00 de dívida | US$ 4.980,00 de crédito |

O app avisa "Nenhuma API conectada" e marca as respostas como "Resposta simulada, sem consulta à Plaid". Nenhuma credencial é pedida ou guardada no navegador.

**Ensaio com o banco fictício (Plaid Sandbox):** antes de construir o app, consultamos os dados de teste com o MCP da Plaid. Item de teste no First Platypus Bank (`ins_109508`), usuário fictício `user_good`, produto `transactions`. São 14 contas e 50 transações entre 11/09/2026 e 10/12/2026, consultadas com `/accounts/get` e `/transactions/sync`. Na Plaid, valor positivo de transação é saída e negativo é entrada/reembolso.

14 contas (saldo atual / disponível, USD):

| Conta | Tipo | Saldo atual | Saldo disponível |
| --- | --- | ---: | ---: |
| Plaid Checking | depository / checking | US$ 110,00 | US$ 100,00 |
| Plaid Saving | depository / savings | US$ 210,00 | US$ 200,00 |
| Plaid CD | depository / cd | US$ 1.000,00 | — |
| Plaid Credit Card | credit / credit card | US$ 410,00 | — |
| Plaid Money Market | depository / money market | US$ 43.200,00 | US$ 43.200,00 |
| Plaid IRA | investment / ira | US$ 320,76 | — |
| Plaid 401k | investment / 401k | US$ 23.631,98 | — |
| Plaid Student Loan | loan / student | US$ 65.262,00 | — |
| Plaid Mortgage | loan / mortgage | US$ 56.302,06 | — |
| Plaid HSA | depository / hsa | US$ 6.009,00 | US$ 6.009,00 |
| Plaid Cash Management | depository / cash management | US$ 12.060,00 | US$ 12.060,00 |
| Plaid Auto Loan | loan / auto | US$ 23.211,33 | — |
| Plaid Home Equity Line of Credit | loan / home equity | US$ 13.500,50 | US$ 47.647,50 |
| Plaid Business Credit Card | credit / credit card | US$ 5.020,00 | US$ 4.980,00 |

Cinco transações mais recentes:

| Data | Descrição | Valor | Categoria | Conta |
| --- | --- | ---: | --- | --- |
| 10/12/2026 | Uber 063015 SF**POOL** | US$ 5,40 | Travel / Taxi | Plaid Checking |
| 10/12/2026 | CREDIT CARD 3333 PAYMENT *// | US$ 25,00 | Payment / Credit Card | Plaid Saving |
| 09/12/2026 | CD DEPOSIT .INITIAL. | US$ 1.000,00 | Transfer / Deposit | Plaid CD |
| 09/12/2026 | ACH Electronic CreditGUSTO PAY 123456 | US$ 5.850,00 | Transfer / Debit | Plaid Money Market |
| 08/12/2026 | United Airlines | US$ -500,00 | Travel / Airlines and Aviation Services | Plaid Checking |

Três padrões de gasto, em linguagem simples:

1. Comer fora é o gasto mais frequente: McDonald's (US$ 12,00) e Starbucks (US$ 4,33) aparecem todos os meses no Plaid Checking, sempre com os mesmos valores — gastos pequenos, mas que se repetem sem parar.
2. O cartão de crédito concentra os maiores valores: todo mês há US$ 500,00 em United Airlines, US$ 500,00 em Tectra Inc, US$ 500,00 na Madison Bicycle Shop e US$ 500,00 em KFC, além de um pagamento automático mensal de US$ 2.078,50. Poucos lançamentos grandes pesam muito mais do que os gastos do dia a dia.
3. O transporte por aplicativo é pequeno, mas constante: várias corridas de Uber por mês no Plaid Checking, sempre entre US$ 5,40 e US$ 6,33.

## Como configurar os servidores MCP

### Pluggy (documentação, sem chave)

No Codex (ou outra IA com suporte a MCP): Settings > MCP servers > Add server, tipo Streamable HTTP, URL `https://mcp.pluggy.ai/mcp`. Salvar, reiniciar e conferir com `/mcp`. Serve para consultar a documentação da Pluggy (o que é um Item, endpoints de transações etc.). Não acessa dados bancários.

### Plaid Sandbox (dados de teste)

1. Crie a conta em `dashboard.plaid.com` e copie o Client ID e o Secret do Sandbox em Developers > Keys. Nunca versione chaves, tokens ou senhas, nem os mostre em prints.
2. Instale o `uv` (ex.: `brew install uv` no Mac).
3. No `config.toml` do Codex:

```toml
[mcp_servers.plaid]
command = "uvx"
args = ["mcp-server-plaid", "--client-id", "SEU_CLIENT_ID", "--secret", "SEU_SECRET_SANDBOX"]
```

4. Salve, reinicie o Codex e confira com `/mcp` que o servidor `plaid` aparece ativo.
5. Crie o Item de teste (First Platypus Bank, `ins_109508`, produto `transactions`) e consulte contas/saldos e transações com o `access_token` retornado. Não exiba Client ID, secret ou access_token.

## Especificação enviada ao Lovable

O pedido enviado ao Lovable (páginas 25–28 do guia do módulo) foi:

> Crie uma aplicação web chamada Banku, com um chat para consultar contas, saldos e transações e entender gastos em linguagem simples. Será uma demonstração educacional de IA, MCP e APIs financeiras. Todos os registros bancários serão fictícios, provenientes da Plaid Sandbox. Banku é a marca da interface. A instituição e os dados de origem continuam identificados corretamente. O cliente já está no app do banco: o chat vive dentro do aplicativo do banco. Já consultamos a documentação Pluggy, configuramos o MCP Plaid, criamos um Item padrão com transactions e consultamos 14 contas e 50 transações entre 11/09/2026 e 10/12/2026. A Pluggy foi a fonte de documentação; a Plaid forneceu os dados de teste. Os MCPs locais não estarão automaticamente conectados à aplicação web. O frontend precisará de um backend próprio para a integração.
>
> Identidade e experiência. Nome: Banku. Assistente: Vitor. Idioma: português brasileiro. Estilo de banco digital simples e acolhedor, com verde profundo, branco e cinza claro. Usar monograma B, boa legibilidade, espaçamento confortável e layout responsivo. Criar um aplicativo com foco em conversa, não uma landing page. Manter a indicação "Demonstração · Dados fictícios". A interface deve funcionar em desktop e celular. SAUDAÇÃO INICIAL: "Olá! Sou o Vitor. O que você quer entender sobre suas finanças?" Sugestões clicáveis: Mostrar minhas contas; Consultar meus saldos; Ver minhas últimas transações; Quanto gastei com alimentação?; Resumir minhas movimentações. O chat deve ter campo de mensagem fixo, botão de envio, carregamento, erros compreensíveis e histórico. Enter envia; Shift+Enter quebra a linha. As sugestões devem enviar pedidos de verdade. As respostas podem incluir cartões, tabelas e gráficos simples dentro da conversa, com leitura adequada no celular.
>
> O que a interface deve fazer. 1. Listar contas, tipos e moedas. 2. Mostrar saldo atual e disponível por conta. 3. Separar dinheiro disponível, dívidas e limites. 4. Listar transações por período e conta. 5. Mostrar as cinco transações mais recentes. 6. Resumir movimentações por categoria. 7. Responder apenas com base em dados disponíveis. 8. Iniciar nova conversa e consultar o histórico. Não incluir pagamentos, transferências, contratação de crédito nem operações bancárias de escrita.
>
> Regras dos dados e das respostas. Preservar USD quando essa for a moeda recebida, com formatação "US$ 110,00". Não converter para reais sem conversão explicitamente implementada. Saldo devedor não é dinheiro disponível. Exibir campos ausentes como "Não informado". Na Plaid, valores positivos de transação são saídas e negativos são entradas. Separar transações pendentes das confirmadas nos totais. Não tratar toda transferência como consumo. Informar período e quantidade de registros analisados. Não inventar transações, categorias, recorrências ou conclusões. Datas e descrições devem vir dos registros. Não simular atualização em tempo real. Perguntas sem suporte devem receber uma explicação da limitação e sugestões válidas.
>
> Etapa 1: frontend demonstrável. Entregar primeiro uma interface funcional com dados locais fictícios, sem pedir credenciais. Identificar modo de demonstração e data de referência. Usar uma amostra pequena e coerente, com os cálculos feitos sobre essa mesma amostra. Contas de exemplo (saldo / disponível, USD): Plaid Checking 110,00 / 100,00; Plaid Saving 210,00 / 200,00; Plaid Credit Card 410,00 de dívida / Não informado; Plaid Business Credit Card 5.020,00 de dívida / 4.980,00 de crédito. As quatro contas são uma amostra. Não apresente uma base inventada como sendo as 14 contas e 50 transações do ensaio. Se houver respostas simuladas, deixe isso claro.
>
> Como ativar dados e IA depois (Etapa 2, NÃO implementar agora). Separar os dados locais da interface por uma camada de serviços substituível. Fluxo: usuário pergunta, backend interpreta a intenção, consulta a Plaid, calcula resultados, assistente explica, frontend apresenta. Consultas: POST /accounts/get (contas e saldos) e POST /transactions/get (transações por período, percorrendo todas as páginas). Único ambiente permitido: https://sandbox.plaid.com. Tratar PRODUCT_NOT_READY, autenticação inválida e indisponibilidade com mensagens claras e tentativas limitadas. Segredos apenas no backend (PLAID_CLIENT_ID, PLAID_SECRET, PLAID_ACCESS_TOKEN): não usar variáveis públicas, armazenamento do navegador nem mensagens do chat para guardar credenciais. Não solicitar credenciais neste prompt. Não implementar webhook nesta primeira versão. As consultas serão iniciadas pelo usuário. CRITÉRIO DE HONESTIDADE DO PRODUTO: a primeira entrega deve funcionar em modo demonstrativo. Uma interface bonita não deve indicar "Conectado" a uma API que ainda não foi integrada.
>
> INSTRUÇÃO FINAL: Comece pela Etapa 1. Ao entregar a prévia, explique objetivamente o que já funciona e o que falta para ativar a Etapa 2.

## O que foi ajustado depois

- Sinal das transações: a primeira prévia exibia saídas com sinal negativo e entradas com positivo; corrigido para a convenção da Plaid (saídas positivas, entradas negativas), confirmado na prévia e no site publicado.
- A Lovable deu ao projeto o nome interno "Banku Balance Banter"; a marca da interface continua Banku.
- O monograma da especificação era "M" (marca desfocada do guia); com o nome Banku, o monograma é "B".

## Melhoria escolhida

Perguntas novas por categoria, período e conta: o chat passa a aceitar perguntas como "quanto gastei com alimentação em novembro?" ou "quais foram as transações do cartão no último mês?", filtrando por categoria, período e conta. Outras evoluções possíveis: valores também em reais com conversão declarada; configuração dos servidores MCP como skill de agente; Etapa 2 com backend e chaves só no servidor.

## Etapa 2 (não implementada)

Backend próprio e seguro para a integração: o backend interpreta a intenção, consulta a Plaid (POST /accounts/get e POST /transactions/get, percorrendo todas as páginas, só https://sandbox.plaid.com), calcula os resultados e o assistente explica. Segredos só no backend (PLAID_CLIENT_ID, PLAID_SECRET, PLAID_ACCESS_TOKEN). Tratar PRODUCT_NOT_READY, autenticação inválida e indisponibilidade. A integração precisa receber o token com segurança ou criar um novo Item de Sandbox — o token do Item não é transferido automaticamente do Codex para o Lovable.

## Como rodar localmente

```bash
npm install
npm run dev
```

Stack: Vite + React 19 + TypeScript + TanStack Router, Tailwind CSS 4. Build: `npm run build`. Testes: `npm test` (Vitest).

## Projeto

Projeto final do módulo 8, "Levando o Banco para Onde o Cliente Já Está: Um Agente Financeiro com MCP", da trilha Bradesco — Agentes de IA do Zero à Prática (DIO). Expert: Bruno Vieira De Lima.

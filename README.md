# Banku Balance Banter

Crie uma aplicação web chamada Banku, com um chat para consultar contas, saldos e transações e entender gastos em linguagem simples. Será uma demonstração educacional de IA, MCP e APIs financeiras. Todos os registros bancários serão fictícios, provenientes da Plaid Sandbox. Banku é a marca da interface. A instituição e os dados de origem continuam identificados corretamente. O cliente já está no app do banco: o chat vive dentro do aplicativo do banco. Já consultamos a documentação Pluggy, configuramos o MCP Plaid, criamos um Item padrão com transactions e consultamos 14 contas e 50 transações entre 11/09/2026 e 10/12/2026. A Pluggy foi a fonte de documentação; a Plaid forneceu os dados de teste. Os MCPs locais não estarão automaticamente conectados à aplicação web. O frontend precisará de um backend próprio para a integração.

Identidade e experiência. Nome: Banku. Assistente: Vitor. Idioma: português brasileiro. Estilo de banco digital simples e acolhedor, com verde profundo, branco e cinza claro. Usar monograma B, boa legibilidade, espaçamento confortável e layout responsivo. Criar um aplicativo com foco em conversa, não uma landing page. Manter a indicação "Demonstração · Dados fictícios". A interface deve funcionar em desktop e celular. SAUDAÇÃO INICIAL: "Olá! Sou o Vitor. O que você quer entender sobre suas finanças?" Sugestões clicáveis: Mostrar minhas contas; Consultar meus saldos; Ver minhas últimas transações; Quanto gastei com alimentação?; Resumir minhas movimentações. O chat deve ter campo de mensagem fixo, botão de envio, carregamento, erros compreensíveis e histórico. Enter envia; Shift+Enter quebra a linha. As sugestões devem enviar pedidos de verdade. As respostas podem incluir cartões, tabelas e gráficos simples dentro da conversa, com leitura adequada no celular.

O que a interface deve fazer. 1. Listar contas, tipos e moedas. 2. Mostrar saldo atual e disponível por conta. 3. Separar dinheiro disponível, dívidas e limites. 4. Listar transações por período e conta. 5. Mostrar as cinco transações mais recentes. 6. Resumir movimentações por categoria. 7. Responder apenas com base em dados disponíveis. 8. Iniciar nova conversa e consultar o histórico. Não incluir pagamentos, transferências, contratação de crédito nem operações bancárias de escrita.

Regras dos dados e das respostas. Preservar USD quando essa for a moeda recebida, com formatação "US$ 110,00". Não converter para reais sem conversão explicitamente implementada. Saldo devedor não é dinheiro disponível. Exibir campos ausentes como "Não informado". Na Plaid, valores positivos de transação são saídas e negativos são entradas. Separar transações pendentes das confirmadas nos totais. Não tratar toda transferência como consumo. Informar período e quantidade de registros analisados. Não inventar transações, categorias, recorrências ou conclusões. Datas e descrições devem vir dos registros. Não simular atualização em tempo real. Perguntas sem suporte devem receber uma explicação da limitação e sugestões válidas.

Etapa 1: frontend demonstrável. Entregar primeiro uma interface funcional com dados locais fictícios, sem pedir credenciais. Identificar modo de demonstração e data de referência. Usar uma amostra pequena e coerente, com os cálculos feitos sobre essa mesma amostra. Contas de exemplo (saldo / disponível, USD): Plaid Checking 110,00 / 100,00; Plaid Saving 210,00 / 200,00; Plaid Credit Card 410,00 de dívida / Não informado; Plaid Business Credit Card 5.020,00 de dívida / 4.980,00 de crédito. As quatro contas são uma amostra. Não apresente uma base inventada como sendo as 14 contas e 50 transações do ensaio. Se houver respostas simuladas, deixe isso claro.

Como ativar dados e IA depois (Etapa 2, NÃO implementar agora). Separar os dados locais da interface por uma camada de serviços substituível. Fluxo: usuário pergunta, backend interpreta a intenção, consulta a Plaid, calcula resultados, assistente explica, frontend apresenta. Consultas: POST /accounts/get (contas e saldos) e POST /transactions/get (transações por período, percorrendo todas as páginas). Único ambiente permitido: https://sandbox.plaid.com. Tratar PRODUCT_NOT_READY, autenticação inválida e indisponibilidade com mensagens claras e tentativas limitadas. Segredos apenas no backend (PLAID_CLIENT_ID, PLAID_SECRET, PLAID_ACCESS_TOKEN): não usar variáveis públicas, armazenamento do navegador nem mensagens do chat para guardar credenciais. Não solicitar credenciais neste prompt. Não implementar webhook nesta primeira versão. As consultas serão iniciadas pelo usuário. CRITÉRIO DE HONESTIDADE DO PRODUTO: a primeira entrega deve funcionar em modo demonstrativo. Uma interface bonita não deve indicar "Conectado" a uma API que ainda não foi integrada.

INSTRUÇÃO FINAL: Comece pela Etapa 1. Ao entregar a prévia, explique objetivamente o que já funciona e o que falta para ativar a Etapa 2.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://banku-balance-banter.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e4d6c595-c5af-4b5c-b702-c6dd2662d347).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

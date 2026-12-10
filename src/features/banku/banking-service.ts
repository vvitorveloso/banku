import { accounts, transactions, referenceDate, sampleStart, type Account, type Transaction } from './demo-data';
export const money = (value: number | null) => value === null ? 'Não informado' : `US$ ${new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`;
export const transactionMoney = (amount: number) => `${amount < 0 ? '−' : ''}${money(Math.abs(amount))}`;
export const dateLabel = (date: string) => date.split('-').reverse().join('/');
export type Filters = { accountId: string; start: string; end: string };
export const defaultFilters: Filters = { accountId: 'all', start: sampleStart, end: referenceDate };
const round = (value: number) => Math.round(value * 100) / 100;
const sum = (rows: Transaction[]) => round(rows.reduce((total, row) => total + Math.abs(row.amount), 0));
export function calculate(rows: Transaction[]) {
  const confirmed = rows.filter(row => !row.pending);
  const consumption = confirmed.filter(row => row.amount > 0 && !row.transfer);
  const categories = [...new Set(consumption.map(row => row.category))].map(name => ({ name: name ?? 'Não informado', amount: sum(consumption.filter(row => row.category === name)) })).sort((a, b) => b.amount - a.amount);
  return { incoming: sum(confirmed.filter(row => row.amount < 0)), outgoing: sum(confirmed.filter(row => row.amount > 0)), spending: sum(consumption), transfers: sum(confirmed.filter(row => row.transfer && row.amount > 0)), pendingOutgoing: sum(rows.filter(row => row.pending && row.amount > 0)), pendingIncoming: sum(rows.filter(row => row.pending && row.amount < 0)), categories };
}
export function balanceTotals(rows: Account[]) {
  return { available: round(rows.filter(row => row.kind === 'cash').reduce((sum, row) => sum + (row.available ?? 0), 0)), debt: round(rows.filter(row => row.kind === 'credit').reduce((sum, row) => sum + row.current, 0)), credit: round(rows.filter(row => row.kind === 'credit').reduce((sum, row) => sum + (row.available ?? 0), 0)) };
}
export type Answer = { kind: 'accounts' | 'balances' | 'transactions' | 'summary' | 'food' | 'unsupported'; text: string; accounts: Account[]; transactions: Transaction[]; filters: Filters; analyzed: number; totals: ReturnType<typeof calculate> };
export interface BankingService { ask(question: string, filters: Filters): Promise<Answer> }
export function buildAnswer(question: string, selected: Filters = defaultFilters): Answer {
  const q = question.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let filters = { ...selected };
  const account = [...accounts].reverse().find(row => q.includes(row.name.toLowerCase()));
  if (account) filters.accountId = account.id;
  const explicitDates = [...q.matchAll(/(\d{2})\/(\d{2})\/(\d{4})/g)].map(match => `${match[3]}-${match[2]}-${match[1]}`);
  const firstDate = explicitDates[0];
  const secondDate = explicitDates[1];
  if (firstDate) filters = { ...filters, start: firstDate, end: secondDate ?? firstDate };
  else if (q.includes('hoje')) filters = { ...filters, start: referenceDate, end: referenceDate };
  else if (q.includes('ontem')) filters = { ...filters, start: '2026-12-09', end: '2026-12-09' };
  else {
    const months = [{ name: 'setembro', start: '2026-09-01', end: '2026-09-30' }, { name: 'outubro', start: '2026-10-01', end: '2026-10-31' }, { name: 'novembro', start: '2026-11-01', end: '2026-11-30' }, { name: 'dezembro', start: '2026-12-01', end: referenceDate }];
    const month = months.find(month => q.includes(month.name));
    if (month) filters = { ...filters, start: month.start, end: month.end };
  }
  const selectedAccounts = accounts.filter(row => filters.accountId === 'all' || row.id === filters.accountId);
  const rows = transactions.filter(row => (filters.accountId === 'all' || row.accountId === filters.accountId) && row.date >= filters.start && row.date <= filters.end).sort((a, b) => b.date.localeCompare(a.date));
  const base = { accounts: selectedAccounts, transactions: rows, filters, analyzed: rows.length, totals: calculate(rows) };
  const unsupported = (text: string): Answer => ({ ...base, kind: 'unsupported', text });
  if (filters.start > filters.end || [filters.start, filters.end].some(date => !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)) return unsupported('Esse período não é válido. Escolha uma data inicial anterior ou igual à final.');
  if (/(pagar|pagamento|transfira|transferir|contratar|emprestimo|investir|previsao|recorrente|tempo real|atualiz|conectar|senha|token|credencial|real brasileiro|converter|cotacao)/.test(q)) return unsupported('Nesta demonstração, posso apenas consultar a amostra local. Não faço operações bancárias, previsões, conversão de moedas nem atualizações da Plaid. Você pode consultar contas, saldos, transações ou um resumo de gastos. Não envie credenciais pelo chat.');
  if (/(saldo|disponivel|divida|limite)/.test(q)) return { ...base, kind: 'balances', text: 'Aqui estão os saldos da amostra. Separei o dinheiro disponível das dívidas e do crédito disponível.' };
  if (/(contas|conta corrente|poupanca|cartoes)/.test(q) && !/(transac|moviment|gastei|gasto|resum)/.test(q)) return { ...base, kind: 'accounts', text: `Estas são as ${selectedAccounts.length} contas selecionadas da nossa amostra local, identificadas como Plaid. Os valores estão em dólares americanos (USD).` };
  if (/(alimentacao|comida|restaurante|mercado)/.test(q)) {
    const food = rows.filter(row => row.category === 'Alimentação' && !row.transfer);
    const total = sum(food.filter(row => !row.pending && row.amount > 0));
    const pending = sum(food.filter(row => row.pending && row.amount > 0));
    return { ...base, kind: 'food', transactions: food, text: `Você gastou ${money(total)} em alimentação nas transações confirmadas. ${pending ? `Há mais ${money(pending)} em saídas pendentes, que não entram nesse total.` : 'Não há saídas pendentes de alimentação nesse período.'}` };
  }
  if (/(transac|ultimas|recentes|extrato)/.test(q)) return { ...base, kind: 'transactions', transactions: /(ultimas|recentes|cinco|\b5\b)/.test(q) ? rows.slice(0, 5) : rows, text: rows.length ? (/(ultimas|recentes|cinco|\b5\b)/.test(q) ? 'Estas são as cinco transações mais recentes disponíveis no período, incluindo as pendentes.' : 'Aqui estão as transações disponíveis para o período e a conta selecionados.') : 'Não há transações na amostra para esse período e essa conta.' };
  if (/(resum|moviment|categoria|gastei|gastos|entradas|saidas)/.test(q)) return { ...base, kind: 'summary', text: rows.length ? 'Este é o resumo das movimentações da amostra. Os gastos por categoria consideram apenas saídas confirmadas, sem transferências.' : 'Não há registros na amostra para resumir nesse período e nessa conta.' };
  return unsupported('Não tenho dados suficientes para responder a essa pergunta. Minhas respostas são simuladas a partir de 4 contas e 10 transações ilustrativas locais, não da base do ensaio anterior. Posso mostrar seus saldos, listar transações por período ou resumir gastos por categoria.');
}
// Replace this adapter with the app backend in Stage 2. No credentials or network calls here.
export const demoBankingService: BankingService = { async ask(question, filters) { return buildAnswer(question, filters); } };

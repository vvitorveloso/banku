import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from 'lucide-react';
import { balanceTotals, dateLabel, money, type Answer } from './banking-service';
import { accounts, type Account, type Transaction } from './demo-data';
export function AccountList({ rows, balances = true }: { rows: Account[]; balances?: boolean }) {
  return <div className="account-list">{rows.map(account => <article className="account-item" key={account.id}>
    <div className="account-name">{account.name}</div><div className="account-type">{account.type} · {account.currency}</div>
    {balances && <div className="account-values"><div><span>{account.kind === 'credit' ? 'Saldo devedor' : 'Saldo atual'}</span><strong>{money(account.current)}</strong></div><div><span>{account.kind === 'credit' ? 'Crédito disponível' : 'Dinheiro disponível'}</span><strong>{money(account.available)}</strong></div></div>}
  </article>)}</div>;
}
export function TransactionList({ rows }: { rows: Transaction[] }) {
  return rows.length ? <div className="transaction-list">{rows.map(row => <div className="transaction-row" key={row.id}>
    <div className="transaction-symbol">{row.transfer ? <ArrowLeftRight size={15} /> : row.amount < 0 ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}</div>
    <div><div className="transaction-description">{row.description}</div><div className="transaction-details">{dateLabel(row.date)} · {row.category ?? 'Não informado'}<br />{accounts.find(account => account.id === row.accountId)?.name ?? 'Não informado'}</div></div>
    <div className={`transaction-amount ${row.amount < 0 ? 'incoming' : ''}`}>{row.amount < 0 ? '+' : '−'} {money(Math.abs(row.amount))}<div className={row.pending ? 'pending-label' : 'transaction-details'}>{row.pending ? 'Pendente' : row.amount < 0 ? 'Entrada confirmada' : 'Saída confirmada'}</div></div>
  </div>)}</div> : <p className="empty-answer">Nenhuma transação disponível para esta consulta.</p>;
}
export function AnswerView({ answer }: { answer: Answer }) {
  const totals = answer.totals;
  const balances = balanceTotals(answer.accounts);
  return <><p className="answer-text">{answer.text}</p>
    {answer.kind === 'balances' && <div className="summary-totals"><div><span>Dinheiro disponível</span><strong>{money(balances.available)}</strong></div><div><span>Dívidas dos cartões</span><strong>{money(balances.debt)}</strong></div><div><span>Crédito disponível informado</span><strong>{money(balances.credit)}</strong></div></div>}
    {(answer.kind === 'accounts' || answer.kind === 'balances') && <div className={answer.kind === 'balances' ? 'mt-4' : ''}><AccountList rows={answer.accounts} /></div>}
    {(answer.kind === 'transactions' || answer.kind === 'food') && <TransactionList rows={answer.transactions} />}
    {answer.kind === 'summary' && <><div className="summary-totals"><div><span>Entradas confirmadas</span><strong className="incoming">{money(totals.incoming)}</strong></div><div><span>Saídas confirmadas</span><strong>{money(totals.outgoing)}</strong></div><div><span>Consumo confirmado</span><strong>{money(totals.spending)}</strong></div><div><span>Transferências de saída confirmadas</span><strong>{money(totals.transfers)}</strong></div><div><span>Saídas pendentes · fora dos totais</span><strong>{money(totals.pendingOutgoing)}</strong></div><div><span>Entradas pendentes · fora dos totais</span><strong>{money(totals.pendingIncoming)}</strong></div></div>
      {totals.categories.length > 0 && <><h3 className="category-heading">Gastos confirmados por categoria</h3>{totals.categories.map(category => <div className="category-row" key={category.name}><div><span>{category.name}</span><strong>{money(category.amount)}</strong></div><progress value={category.amount} max={totals.spending} aria-label={`${category.name}: ${money(category.amount)}`} /></div>)}</>}
    </>}
    <p className="answer-meta">{answer.kind === 'accounts' || answer.kind === 'balances' ? `${answer.accounts.length} contas da amostra · Saldos de referência: 10/12/2026` : `Período: ${dateLabel(answer.filters.start)} a ${dateLabel(answer.filters.end)} · ${answer.analyzed} registros analisados${answer.kind === 'transactions' ? ` · ${answer.transactions.length} exibidos` : ''}`}<br />Amostra ilustrativa local · USD · Resposta simulada, sem consulta à Plaid.</p>
  </>;
}

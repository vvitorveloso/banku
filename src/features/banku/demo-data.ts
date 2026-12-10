export const referenceDate = '2026-12-10';
export const sampleStart = '2026-09-11';
export type Account = { id: string; name: string; type: string; kind: 'cash' | 'credit'; currency: 'USD'; current: number; available: number | null; mask: string };
export type Transaction = { id: string; accountId: string; date: string; description: string; amount: number; currency: 'USD'; category: string | null; pending: boolean; transfer: boolean };
// Illustrative local fixtures, NOT the records retrieved in the previous Plaid trial.
export const accounts: Account[] = [
  { id: 'checking', name: 'Plaid Checking', type: 'Conta corrente', kind: 'cash', currency: 'USD', current: 110, available: 100, mask: '0000' },
  { id: 'saving', name: 'Plaid Saving', type: 'Poupança', kind: 'cash', currency: 'USD', current: 210, available: 200, mask: '1111' },
  { id: 'credit', name: 'Plaid Credit Card', type: 'Cartão de crédito', kind: 'credit', currency: 'USD', current: 410, available: null, mask: '3333' },
  { id: 'business', name: 'Plaid Business Credit Card', type: 'Cartão empresarial', kind: 'credit', currency: 'USD', current: 5020, available: 4980, mask: '4444' },
];
export const transactions: Transaction[] = [
  { id: 't1', accountId: 'checking', date: '2026-12-10', description: 'Café Central', amount: 15.5, currency: 'USD', category: 'Alimentação', pending: false, transfer: false },
  { id: 't2', accountId: 'checking', date: '2026-12-09', description: 'Mercado Riverside', amount: 42, currency: 'USD', category: 'Alimentação', pending: false, transfer: false },
  { id: 't3', accountId: 'checking', date: '2026-12-09', description: 'Restaurante Olive', amount: 12.9, currency: 'USD', category: 'Alimentação', pending: true, transfer: false },
  { id: 't4', accountId: 'checking', date: '2026-12-08', description: 'City Transit', amount: 18, currency: 'USD', category: 'Transporte', pending: false, transfer: false },
  { id: 't5', accountId: 'credit', date: '2026-12-07', description: 'Loja North', amount: 89.9, currency: 'USD', category: 'Compras', pending: false, transfer: false },
  { id: 't6', accountId: 'checking', date: '2026-12-05', description: 'Depósito ACME', amount: -1200, currency: 'USD', category: 'Renda', pending: false, transfer: false },
  { id: 't7', accountId: 'saving', date: '2026-11-28', description: 'Transferência entre contas', amount: 100, currency: 'USD', category: 'Transferências', pending: false, transfer: true },
  { id: 't8', accountId: 'checking', date: '2026-11-20', description: 'Energia Green', amount: 65, currency: 'USD', category: 'Moradia', pending: false, transfer: false },
  { id: 't9', accountId: 'checking', date: '2026-10-15', description: 'Restaurante Olive', amount: 27.9, currency: 'USD', category: 'Alimentação', pending: false, transfer: false },
  { id: 't10', accountId: 'credit', date: '2026-09-11', description: 'Estorno Loja North', amount: -25, currency: 'USD', category: null, pending: false, transfer: false },
];

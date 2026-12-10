import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, ArrowDownLeft, ChartNoAxesCombined, ChevronDown, CreditCard, History, Info, Landmark, ListFilter, Menu, MessageCircle, Plus, ShieldCheck, Sparkles, Utensils, Wallet, X, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AnswerView, AccountList, TransactionList } from '@/features/banku/answer-view';
import { balanceTotals, dateLabel, defaultFilters, demoBankingService, money, type Answer, type Filters } from '@/features/banku/banking-service';
import { accounts, transactions } from '@/features/banku/demo-data';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Banku — Converse com Vitor sobre suas finanças' },
    { name: 'description', content: 'Consulte contas, saldos e transações e entenda seus gastos com Vitor. Banku é uma demonstração educacional com dados locais fictícios.' },
    { property: 'og:title', content: 'Banku — Suas finanças, em uma boa conversa' },
    { property: 'og:description', content: 'Um assistente financeiro simples e acolhedor. Demonstração com quatro contas e dez transações ilustrativas, sem conexão com APIs.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Banku,
});

type Message = { id: string; role: 'user'; text: string } | { id: string; role: 'assistant'; answer: Answer };
type Conversation = { id: string; title: string; messages: Message[] };
const suggestions: { label: string; icon: LucideIcon }[] = [
  { label: 'Mostrar minhas contas', icon: Landmark },
  { label: 'Consultar meus saldos', icon: Wallet },
  { label: 'Ver minhas últimas transações', icon: ArrowDownLeft },
  { label: 'Quanto gastei com alimentação?', icon: Utensils },
  { label: 'Resumir minhas movimentações', icon: ChartNoAxesCombined },
];
const greeting = 'Olá! Sou o Vitor. O que você quer entender sobre suas finanças?';
function AssistantAvatar() { return <div className="assistant-avatar" aria-hidden="true"><Sparkles size={18} strokeWidth={1.6} /></div>; }
function Banku() {
  const [conversations, setConversations] = useState<Conversation[]>([{ id: 'initial', title: 'Nova conversa', messages: [] }]);
  const [activeId, setActiveId] = useState('initial');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<'history' | 'sample' | 'filters' | 'mobile' | null>(null);
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [draftFilters, setDraftFilters] = useState<Filters>(defaultFilters);
  const [lastRequest, setLastRequest] = useState<{ text: string; filters: Filters } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const current = conversations.find(conversation => conversation.id === activeId);
  const messages = current?.messages ?? [];
  const recent = conversations.filter(conversation => conversation.messages.length > 0);
  const totals = balanceTotals(accounts);

  useEffect(() => { const element = scrollRef.current; if (element) element.scrollTop = messages.length ? element.scrollHeight : 0; }, [messages, loading]);

  async function send(text: string, selected = filters, retry = false) {
    const question = text.trim();
    if (!question || loading) return;
    setLoading(true); setError(''); setInput(''); setLastRequest({ text: question, filters: selected });
    const conversationId = activeId;
    if (!retry) setConversations(previous => previous.map(conversation => conversation.id === conversationId ? { ...conversation, title: conversation.messages.length ? conversation.title : question, messages: [...conversation.messages, { id: crypto.randomUUID(), role: 'user', text: question }] } : conversation));
    try {
      // Brief local processing state; this is not a simulated API connection.
      await new Promise(resolve => setTimeout(resolve, 450));
      const answer = await demoBankingService.ask(question, selected);
      setConversations(previous => previous.map(conversation => conversation.id === conversationId ? { ...conversation, messages: [...conversation.messages, { id: crypto.randomUUID(), role: 'assistant', answer }] } : conversation));
    } catch {
      setError('Não consegui analisar a amostra agora. Tente enviar a consulta novamente.');
    } finally { setLoading(false); inputRef.current?.focus(); }
  }
  function newConversation() {
    if (loading) return;
    if (!messages.length) { setModal(null); inputRef.current?.focus(); return; }
    const id = crypto.randomUUID();
    setConversations(previous => [{ id, title: 'Nova conversa', messages: [] }, ...previous]);
    setActiveId(id); setInput(''); setError(''); setFilters(defaultFilters); setDraftFilters(defaultFilters); setModal(null);
  }
  function openConversation(id: string) { if (loading) return; setActiveId(id); setModal(null); setInput(''); setError(''); setFilters(defaultFilters); }
  const sidebarNavigation = <><div className="sidebar-nav"><Button variant="sidebarActive" onClick={() => setModal(null)}><MessageCircle size={17} />Conversar com Vitor</Button><Button variant="sidebar" onClick={newConversation} disabled={loading}><Plus size={17} />Nova conversa</Button><Button variant="sidebar" onClick={() => setModal('history')} disabled={loading}><History size={17} />Histórico</Button></div><div className="sidebar-label">CONVERSAS RECENTES</div><div className="sidebar-history">{recent.length ? recent.slice(0, 5).map(conversation => <Button variant="sidebar" className="max-w-full text-xs" key={conversation.id} onClick={() => openConversation(conversation.id)} disabled={loading}><MessageCircle size={14} /><span className="truncate">{conversation.title}</span></Button>) : <p className="sidebar-empty">Um novo olhar para suas finanças começa com uma conversa.</p>}</div></>;
  return <div className="banku-app">
    <aside className="sidebar" aria-label="Navegação principal">
      <div className="brand"><span className="brand-mark">B</span><span>banku</span></div><div className="brand-caption">Seu dinheiro. Mais claro.</div>
      {sidebarNavigation}
      <div className="sidebar-bottom"><div className="sidebar-source"><div className="sidebar-source-heading"><ShieldCheck size={16} />Ambiente de demonstração</div><p>Plaid Sandbox · Amostra local<br />Nenhuma API conectada</p></div><div className="profile"><div className="profile-avatar">VV</div><div><strong>Vitor Veloso</strong><span>Perfil de demonstração</span></div></div></div>
    </aside>
    <main className="main-panel">
      <header className="topbar"><div className="topbar-title"><Button className="mobile-menu" variant="ghost" size="icon" aria-label="Abrir menu" onClick={() => setModal('mobile')}><Menu size={19} /></Button><AssistantAvatar /><div><strong>Vitor <span className="text-muted-foreground font-normal">/ Banku</span></strong><p>Seu assistente financeiro</p></div></div><div className="topbar-meta"><span className="demo-badge"><span className="demo-dot" />Demonstração · Dados fictícios</span><span className="reference">Referência: 10 dez 2026</span></div></header>
      <section className="balance-band" aria-label="Visão geral dos saldos"><div className="balance-heading"><h2>Suas finanças, de relance</h2><span>4 contas de exemplo · USD</span></div><div className="balance-grid">{([{ label: 'Dinheiro disponível', amount: totals.available, icon: Wallet, tone: '' }, { label: 'Dívidas dos cartões', amount: totals.debt, icon: CreditCard, tone: 'debt' }, { label: 'Crédito disponível¹', amount: totals.credit, icon: Landmark, tone: 'credit' }]).map(item => <article className="balance-card" key={item.label}><div className={`balance-icon ${item.tone}`}><item.icon size={18} strokeWidth={1.6} /></div><div><p>{item.label}</p><strong>{money(item.amount)}</strong></div></article>)}</div></section>
      <div className="chat-scroll" ref={scrollRef}>
        {!messages.length ? <section className="welcome"><div className="welcome-symbol"><Sparkles size={28} strokeWidth={1.4} /></div><div className="welcome-eyebrow">UMA CONVERSA. MAIS CLAREZA.</div><h1>Olá! Sou o <span>Vitor.</span></h1><p className="welcome-subtitle">O que você quer entender sobre suas finanças?</p><div className="suggestions">{suggestions.map(suggestion => <Button variant="suggestion" key={suggestion.label} onClick={() => void send(suggestion.label)} disabled={loading}><suggestion.icon className="suggestion-icon" size={18} strokeWidth={1.6} /><span>{suggestion.label}</span><ArrowRight className="suggestion-arrow" size={15} /></Button>)}</div><div className="sample-note"><Info size={14} /><p>Um espaço para explorar, com dados fictícios e respostas simuladas.<br />Amostra local de 4 contas e 10 transações. Referência: 10/12/2026.</p></div></section> : <section className="conversation" aria-label="Conversa com Vitor"><div className="message assistant-message"><AssistantAvatar /><div className="assistant-content"><div className="assistant-label">Vitor <span className="simulated-label">Assistente demonstrativo</span></div><p className="answer-text">{greeting}</p></div></div>{messages.map(message => message.role === 'user' ? <div className="message user-message" key={message.id}><div className="user-bubble">{message.text}</div></div> : <div className="message assistant-message" key={message.id}><AssistantAvatar /><div className="assistant-content"><div className="assistant-label">Vitor <span className="simulated-label">Resposta simulada</span></div><AnswerView answer={message.answer} /></div></div>)}<div aria-live="polite">{loading && <div className="assistant-message"><AssistantAvatar /><div className="assistant-content"><div className="assistant-label">Analisando a amostra local</div><div className="loading-dots" aria-hidden="true"><span /><span /><span /></div></div></div>}</div></section>}
      </div>
      <footer className="composer-area"><div className="composer-inner">{error && <div role="alert" className="error-notice">{error} <Button variant="link" size="sm" onClick={() => lastRequest && void send(lastRequest.text, lastRequest.filters, true)}>Tentar novamente</Button></div>}<form className="composer" onSubmit={event => { event.preventDefault(); void send(input); }}><textarea ref={inputRef} aria-label="Mensagem para Vitor" placeholder="Pergunte ao Vitor sobre suas finanças..." rows={1} value={input} maxLength={2000} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send(input); } }} /><div className="composer-actions"><div className="composer-source"><ShieldCheck size={13} /><span>Apenas consultas · Dados locais</span><Button variant="ghost" size="sm" aria-label="Filtrar por conta e período" title="Filtrar por conta e período" onClick={() => { setDraftFilters(filters); setModal('filters'); }} disabled={loading}><ListFilter size={14} /><ChevronDown size={11} /></Button></div><Button type="submit" size="icon" title="Enviar mensagem" aria-label="Enviar mensagem" disabled={!input.trim() || loading}><ArrowUp size={18} /></Button></div></form><p className="composer-footer">¹ Crédito não é dinheiro em conta. Limite de um cartão não informado. <Button variant="link" className="h-auto p-0 text-[10px]" onClick={() => setModal('sample')}>Sobre os dados</Button></p></div></footer>
    </main>
    <Dialog open={modal !== null} onOpenChange={open => { if (!open) setModal(null); }}><DialogContent className="max-w-2xl w-[calc(100%-32px)] rounded-lg">
      <DialogHeader><DialogTitle>{modal === 'history' ? 'Seu histórico de conversas' : modal === 'sample' ? 'Sobre esta demonstração' : modal === 'filters' ? 'Consultar transações' : 'Banku'}</DialogTitle><DialogDescription>{modal === 'history' ? 'Conversas desta sessão. O histórico é apagado ao recarregar ou fechar a página.' : modal === 'sample' ? 'Demonstração educacional · Referência: 10/12/2026' : modal === 'filters' ? 'Escolha uma conta e o período para consultar a amostra local.' : 'Seu assistente financeiro · Dados fictícios'}</DialogDescription></DialogHeader>
      {modal === 'history' && <div className="dialog-scroll history-list">{recent.length ? recent.map(conversation => <Button variant="outline" className="justify-start h-auto py-4 whitespace-normal text-left" disabled={loading} key={conversation.id} onClick={() => openConversation(conversation.id)}><MessageCircle size={16} /><span>{conversation.title}<span className="block text-xs text-muted-foreground mt-1">{conversation.messages.filter(message => message.role === 'user').length} consultas</span></span><ArrowRight className="ml-auto shrink-0" size={16} /></Button>) : <p className="history-empty">Nenhuma conversa por aqui ainda.</p>}</div>}
      {modal === 'sample' && <div className="dialog-scroll"><p className="data-explanation">Banku é a marca da interface. Os nomes das contas identificam a Plaid. Esta versão usa 4 contas de exemplo e 10 transações ilustrativas criadas localmente, não os registros obtidos da Plaid Sandbox. Não representa as 14 contas e 50 transações do ensaio anterior.</p><p className="data-explanation">A Plaid forneceu os dados de teste do ensaio; a Pluggy foi fonte de documentação. Nenhuma API, IA ou MCP está conectado a esta versão. As respostas seguem regras locais e não são recomendações financeiras. Os saldos são exemplos independentes, não calculados pelas transações abaixo.</p><AccountList rows={accounts} /><h3 className="category-heading">As 10 transações da amostra</h3><TransactionList rows={transactions} /></div>}
      {modal === 'filters' && <form onSubmit={event => { event.preventDefault(); setFilters(draftFilters); setModal(null); void send('Ver transações do período e da conta selecionados', draftFilters); }}><div className="filter-panel"><label>Conta<select value={draftFilters.accountId} onChange={event => setDraftFilters(previous => ({ ...previous, accountId: event.target.value }))}><option value="all">Todas as contas</option>{accounts.map(account => <option key={account.id} value={account.id}>{account.name}</option>)}</select></label><label>Data inicial<input type="date" required max="2026-12-10" value={draftFilters.start} onChange={event => setDraftFilters(previous => ({ ...previous, start: event.target.value }))} /></label><label>Data final<input type="date" required min={draftFilters.start} max="2026-12-10" value={draftFilters.end} onChange={event => setDraftFilters(previous => ({ ...previous, end: event.target.value }))} /></label></div><p className="data-explanation">Amostra disponível: {dateLabel(defaultFilters.start)} a {dateLabel(defaultFilters.end)}. Datas fora dela podem não ter registros.</p><div className="filter-panel-footer"><Button variant="ghost" type="button" onClick={() => setDraftFilters(defaultFilters)}><X size={14} />Limpar filtros</Button><Button type="submit" disabled={loading}>Consultar<ArrowRight size={14} /></Button></div></form>}
      {modal === 'mobile' && <div className="history-list"><Button variant="outline" onClick={newConversation} disabled={loading}><Plus size={16} />Nova conversa</Button><Button variant="outline" onClick={() => setModal('history')}><History size={16} />Histórico</Button><Button variant="outline" onClick={() => setModal('sample')}><Info size={16} />Sobre os dados</Button><p className="data-explanation">Plaid Sandbox · Amostra local<br />Nenhuma API conectada</p></div>}
    </DialogContent></Dialog>
  </div>;
}

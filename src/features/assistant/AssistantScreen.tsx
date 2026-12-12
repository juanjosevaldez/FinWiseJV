import { useEffect, useMemo, useRef, useState } from 'react';
import { Send, Sparkles, Bot } from 'lucide-react';
import { useStore } from '../../app/store';
import { href } from '../../app/router';
import { Card, PageHeader, SeverityIcon, Disclaimer } from '../../components/ui';
import { buildInsights } from '../../lib/insights/insights';
import { answer, greetName, SUGGESTED_QUESTIONS, type Answer } from '../../lib/insights/assistant';

interface Msg { id: number; from: 'user' | 'bot'; text: string; link?: Answer['link'] }

export default function AssistantScreen() {
  const { data, currentMonth } = useStore();
  const insights = useMemo(() => buildInsights(data, currentMonth, 6), [data, currentMonth]);
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 0, from: 'bot', text: `${greetName(data.profile.name, 'Hi')}! I'm the FinWise assistant. I use simple rules and the data in this browser to explain your money — no AI service, nothing leaves this device. What would you like to know?` },
  ]);
  const [q, setQ] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [msgs]);

  const ask = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const a = answer(t.slice(0, 200), data, currentMonth);
    setMsgs((m) => [...m, { id: m.length, from: 'user', text: t }, { id: m.length + 1, from: 'bot', text: a.text, link: a.link }]);
    setQ('');
  };

  return (
    <div>
      <PageHeader title="Assistant" subtitle="Smart, rule-based recommendations from your data." />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr] [&>*]:min-w-0">
        <Card>
          <h2 className="section-title mb-3 flex items-center gap-2"><Sparkles size={18} className="text-brand-800 dark:text-brand-400" aria-hidden /> Recommendations for you</h2>
          <ul className="space-y-4">
            {insights.map((i) => (
              <li key={i.id} className="flex gap-3">
                <SeverityIcon severity={i.severity} />
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold">{i.title}</p>
                  <p className="muted text-sm">{i.body}</p>
                  {i.action && <a className="mt-1 inline-block text-sm font-semibold text-brand-800 dark:text-brand-400" href={href(i.action.route)}>{i.action.label} →</a>}
                </div>
              </li>
            ))}
            {!insights.length && <li className="muted text-[15px]">No recommendations right now.</li>}
          </ul>
        </Card>

        <Card className="flex flex-col !p-0">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-900 text-white dark:bg-brand-400 dark:text-night-950"><Bot size={20} aria-hidden /></span>
            <div>
              <h2 className="font-semibold">Ask FinWise</h2>
              <p className="caption">Figures calculated by FinWise · works offline</p>
            </div>
          </div>
          <div className="max-h-[26rem] min-h-[16rem] flex-1 space-y-3 overflow-y-auto px-4 py-4" role="log" aria-live="polite" aria-label="Conversation">
            {msgs.map((m) => (
              <div key={m.id} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[15px] ${m.from === 'user' ? 'rounded-br-md bg-brand-900 text-white dark:bg-brand-400 dark:text-night-950' : 'rounded-bl-md bg-slate-100 dark:bg-night-800'}`}>
                  <span className="sr-only">{m.from === 'user' ? 'You said:' : 'FinWise said:'}</span>
                  {m.text}
                  {m.link && <a href={href(m.link.route)} className="mt-1.5 block text-sm font-semibold text-brand-800 dark:text-brand-400">{m.link.label} →</a>}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="border-t border-slate-100 px-4 py-3 dark:border-white/5">
            <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
              {SUGGESTED_QUESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => ask(s)} className="min-h-[36px] shrink-0 rounded-full border border-slate-300 px-3 text-sm font-medium hover:bg-slate-50 dark:border-white/15 dark:hover:bg-night-800">{s}</button>
              ))}
            </div>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
              <input className="input flex-1" value={q} maxLength={200} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your money…" aria-label="Your question" />
              <button type="submit" className="btn-primary w-12 px-0" aria-label="Send" disabled={!q.trim()}><Send size={18} aria-hidden /></button>
            </form>
          </div>
        </Card>
      </div>
      <Disclaimer>The assistant gives general educational information based on the data you enter or the fictional demo. It does not give investment, legal or tax advice.</Disclaimer>
    </div>
  );
}

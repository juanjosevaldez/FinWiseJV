import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

interface ToastMsg { id: number; text: string; action?: { label: string; run: () => void } }
const Ctx = createContext<(text: string, action?: ToastMsg['action']) => void>(() => {});

/** Status messages announced via a polite live region (WCAG 4.1.3). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<ToastMsg | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const show = useCallback((text: string, action?: ToastMsg['action']) => {
    window.clearTimeout(timer.current);
    setMsg({ id: Date.now(), text, action });
    timer.current = window.setTimeout(() => setMsg(null), action ? 6000 : 3000);
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 lg:bottom-8">
        {msg && (
          <div key={msg.id} className="animate-sheet pointer-events-auto flex items-center gap-4 rounded-2xl bg-ink-900 px-4 py-3 text-[15px] text-white shadow-xl dark:bg-slate-100 dark:text-ink-900">
            <span>{msg.text}</span>
            {msg.action && (
              <button type="button" className="min-h-[36px] rounded-lg px-2 font-semibold text-brand-400 dark:text-brand-800" onClick={() => { msg.action!.run(); setMsg(null); }}>
                {msg.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}
export const useToast = () => useContext(Ctx);

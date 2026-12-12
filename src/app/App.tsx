import { lazy, Suspense, type ComponentType } from 'react';
import { Home, ReceiptText, PieChart, Target, MessageCircle, Calculator, GraduationCap, Settings, Moon, Sun } from 'lucide-react';
import { StoreProvider } from './store';
import { href, useRoute } from './router';
import { ThemeContext, useTheme } from './theme';
import { ToastProvider } from '../components/toast';
import { Logo } from '../components/Logo';
import { Footer } from '../components/Credits';

const HomeScreen = lazy(() => import('../features/home/HomeScreen'));
const TransactionsScreen = lazy(() => import('../features/transactions/TransactionsScreen'));
const BudgetScreen = lazy(() => import('../features/budget/BudgetScreen'));
const GoalsScreen = lazy(() => import('../features/goals/GoalsScreen'));
const AssistantScreen = lazy(() => import('../features/assistant/AssistantScreen'));
const ToolsScreen = lazy(() => import('../features/tools/ToolsScreen'));
const LearnScreen = lazy(() => import('../features/learn/LearnScreen'));
const ScoreScreen = lazy(() => import('../features/score/ScoreScreen'));
const SettingsScreen = lazy(() => import('../features/settings/SettingsScreen'));

const TABS = [
  { path: '/home', label: 'Home', icon: Home },
  { path: '/transactions', label: 'Transactions', icon: ReceiptText },
  { path: '/budget', label: 'Budget', icon: PieChart },
  { path: '/goals', label: 'Goals', icon: Target },
  { path: '/assistant', label: 'Assistant', icon: MessageCircle },
];
const MORE = [
  { path: '/tools', label: 'Tools', icon: Calculator },
  { path: '/learn', label: 'Learn', icon: GraduationCap },
  { path: '/settings', label: 'Settings', icon: Settings },
];

function resolve(path: string): { Screen: ComponentType<{ path: string }>; section: string } {
  const top = '/' + (path.split('/')[1] ?? 'home');
  const map: Record<string, ComponentType<{ path: string }>> = {
    '/home': HomeScreen, '/transactions': TransactionsScreen, '/budget': BudgetScreen, '/goals': GoalsScreen,
    '/assistant': AssistantScreen, '/tools': ToolsScreen, '/learn': LearnScreen, '/score': ScoreScreen, '/settings': SettingsScreen,
  };
  return map[top] ? { Screen: map[top]!, section: top } : { Screen: HomeScreen, section: '/home' };
}

function Shell() {
  const path = useRoute();
  const { Screen, section } = resolve(path);
  const [pref, setPref, isDark] = useTheme();
  const toggle = () => setPref(isDark ? 'light' : 'dark');

  return (
    <ThemeContext.Provider value={{ pref, setPref, isDark }}>
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-ink-900">
        Skip to content
      </a>
      <div className="lg:flex">
        {/* Sidebar — tablet/desktop */}
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-black/5 bg-white/60 px-4 py-6 dark:border-white/5 dark:bg-night-900/40 lg:flex">
          <a href={href('/home')} className="mb-8 flex items-center gap-3 px-2">
            <Logo size={36} />
            <span>
              <span className="block text-lg font-bold tracking-tight">FinWise</span>
              <span className="caption block">Your Money, Made Simple.</span>
            </span>
          </a>
          <nav aria-label="Main">
            <ul className="space-y-1">
              {[...TABS, ...MORE].map((t, i) => {
                const active = section === t.path || (t.path === '/tools' && section === '/score');
                const Icon = t.icon;
                return (
                  <li key={t.path} className={i === TABS.length ? 'mt-4 border-t border-black/5 pt-4 dark:border-white/10' : ''}>
                    <a href={href(t.path)} aria-current={active ? 'page' : undefined}
                      className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors ${active ? 'bg-brand-900 text-white dark:bg-brand-400 dark:text-night-950' : 'text-ink-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-night-800'}`}>
                      <Icon size={20} aria-hidden /> {t.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <button type="button" onClick={toggle} className="btn-ghost mt-auto justify-start">
            {isDark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />} {isDark ? 'Light mode' : 'Dark mode'}
          </button>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Top bar — mobile */}
          <header className="glass sticky top-0 z-30 border-b border-black/5 pt-[env(safe-area-inset-top)] dark:border-white/5 lg:hidden">
            <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
              <a href={href('/home')} className="flex items-center gap-2.5" aria-label="FinWise home">
                <Logo size={30} />
                <span className="text-[17px] font-bold tracking-tight">FinWise</span>
              </a>
              <div className="flex items-center gap-1">
                <a href={href('/learn')} className="grid h-11 w-11 place-items-center rounded-full text-ink-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-night-800" aria-label="Learn">
                  <GraduationCap size={21} aria-hidden />
                </a>
                <button type="button" onClick={toggle} className="grid h-11 w-11 place-items-center rounded-full text-ink-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-night-800" aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
                  {isDark ? <Sun size={21} aria-hidden /> : <Moon size={21} aria-hidden />}
                </button>
                <a href={href('/settings')} className="grid h-11 w-11 place-items-center rounded-full text-ink-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-night-800" aria-label="Settings">
                  <Settings size={21} aria-hidden />
                </a>
              </div>
            </div>
          </header>

          <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-5 outline-none sm:px-6 lg:max-w-5xl lg:px-10 lg:pb-12 lg:pt-10">
            <Suspense fallback={<div className="py-24 text-center caption" role="status">Loading…</div>}>
              <Screen path={path} />
            </Suspense>
            <Footer />
          </main>
        </div>
      </div>

      {/* Bottom tab bar — mobile */}
      <nav aria-label="Main" className="glass fixed inset-x-0 bottom-0 z-40 border-t border-black/5 pb-[env(safe-area-inset-bottom)] dark:border-white/10 lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {TABS.map((t) => {
            const active = section === t.path;
            const Icon = t.icon;
            return (
              <li key={t.path}>
                <a href={href(t.path)} aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${active ? 'text-brand-900 dark:text-brand-400' : 'text-ink-600 dark:text-slate-400'}`}>
                  <Icon size={22} strokeWidth={active ? 2.4 : 1.8} aria-hidden />
                  {t.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </ThemeContext.Provider>
  );
}

export function App() {
  return (
    <StoreProvider>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </StoreProvider>
  );
}

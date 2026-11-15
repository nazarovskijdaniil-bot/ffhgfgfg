import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Login } from './screens/Login';
import { Home } from './screens/Home';
import { HomeCards } from './screens/HomeCards';
import { Payments } from './screens/Payments';
import { Deposits } from './screens/Deposits';
import { Cashback } from './screens/Cashback';
import { Currency } from './screens/Currency';
import { Settings } from './screens/Settings';
import { Credits, Savings } from './screens/Credits';
import { Market } from './screens/Market';
import { More } from './screens/More';
import { Sidebar } from './components/Sidebar';
import { TabBar } from './components/TabBar';
import { CardSheet } from './components/CardSheet';
import { ToastHost } from './components/Toast';
import { RatesCard, JarWidget, DepositWidget, CashWidget } from './components/Widgets';
import {
  LayoutCtx,
  ToastCtx,
  useLocalBool,
  useToastHost,
  useWindowWidth,
  type Screen,
} from './state';
import { CARDS } from './data/mock';

const MOBILE_ONLY: Screen[] = ['cards', 'credits', 'savings', 'market', 'more'];
const DESKTOP_ONLY: Screen[] = ['home', 'payments', 'deposits', 'cashback', 'currency', 'settings'];

type Theme = 'light' | 'dark';

export default function App() {
  const vw = useWindowWidth();
  const narrow = vw < 1024;
  const [full, setFull] = useLocalBool('mono-full', false);
  const desktop = !narrow || full;
  const zoom = narrow && full ? Math.min(1, vw / 1200) : 1;
  const rail = desktop && vw >= 1180;

  const [session, setSession] = useLocalBool('mono-session', false);
  const [screen, setScreen] = useState<Screen>(() =>
    window.innerWidth < 1024 ? 'cards' : 'home',
  );
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [toasts, push] = useToastHost();
  const [tabDark, setTabDark] = useState(false);
  const [theme, setTheme] = useLocalBool('mono-dark-theme', true) as [boolean, (v: boolean) => void];

  useEffect(() => {
    const isDark = theme;
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.body.style.background = '#000';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.background = '#f2f3f7';
    }
  }, [theme]);

  useEffect(() => {
    if (session) {
      setTheme(true); // Switch to dark theme when logged in
    } else {
      setTheme(false); // Switch to light theme on login screen
    }
  }, [session, setTheme]);

  useEffect(() => {
    if (desktop && MOBILE_ONLY.includes(screen)) setScreen('home');
    if (!desktop && DESKTOP_ONLY.includes(screen)) setScreen('cards');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desktop]);

  const greeted = useRef(false);
  useEffect(() => {
    if (!session || greeted.current) return;
    greeted.current = true;
    const t1 = setTimeout(
      () => push('💸', 'Зараховано 42 500,00 ₴ · Зарплата, ТОВ «Ромашка»'),
      2500,
    );
    const t2 = setTimeout(() => push('🎁', 'Кешбэк 386,50 ₴ налито на картку'), 6500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [session, push]);

  const go = useCallback((s: Screen) => {
    setTabDark(false);
    setScreen(s);
  }, []);
  const logout = useCallback(() => {
    setSession(false);
    setScreen(window.innerWidth < 1024 ? 'cards' : 'home');
    greeted.current = false;
  }, [setSession]);

  const openCard = CARDS.find((c) => c.id === openCardId) ?? null;

  if (!session) {
    return (
      <div style={zoom !== 1 ? ({ zoom } as CSSProperties) : undefined}>
        <ToastCtx.Provider value={push}>
          <ToastHost toasts={toasts} />
          <Login onDone={() => setSession(true)} />
        </ToastCtx.Provider>
      </div>
    );
  }

  const mobileNode = (() => {
    switch (screen) {
      case 'credits':
        return <Credits />;
      case 'savings':
        return <Savings />;
      case 'market':
        return <Market />;
      case 'more':
        return <More full={full} setFull={setFull} onLogout={logout} />;
      default:
        return <HomeCards onOpenCard={setOpenCardId} onTheme={setTabDark} />;
    }
  })();

  const desktopNode = (() => {
    switch (screen) {
      case 'payments':
        return <Payments />;
      case 'deposits':
        return <Deposits />;
      case 'cashback':
        return <Cashback />;
      case 'currency':
        return <Currency />;
      case 'settings':
        return <Settings full={full} setFull={setFull} onLogout={logout} />;
      default:
        return <Home onOpenCard={setOpenCardId} go={go} />;
    }
  })();

  return (
    <div style={zoom !== 1 ? ({ zoom } as CSSProperties) : undefined}>
      <LayoutCtx.Provider value={{ desktop, narrow }}>
        <ToastCtx.Provider value={push}>
          {desktop ? (
            <div className="flex min-h-screen">
              <Sidebar screen={screen} go={go} full={full} setFull={setFull} narrow={narrow} />
              <main className="flex-1 min-w-0 overflow-y-auto no-scrollbar">
                <div className="mx-auto max-w-[1200px] px-4 py-6 flex gap-6 items-start">
                  <div className="flex-1 min-w-0">{desktopNode}</div>
                  {rail && (
                    <aside className="w-[320px] shrink-0 flex flex-col gap-3">
                      <RatesCard go={go} />
                      <JarWidget go={go} />
                      <DepositWidget />
                      <CashWidget />
                    </aside>
                  )}
                </div>
              </main>
            </div>
          ) : (
            <div className="min-h-screen">
              {mobileNode}
              <TabBar screen={screen} go={go} dark={tabDark} />
            </div>
          )}

          {openCard && <CardSheet card={openCard} onClose={() => setOpenCardId(null)} />}
          <ToastHost toasts={toasts} />
        </ToastCtx.Provider>
      </LayoutCtx.Provider>
    </div>
  );
}

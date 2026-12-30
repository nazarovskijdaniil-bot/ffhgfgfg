import {
  useCallback,
  useEffect,
  useState,
  type AnimationEvent,
  type CSSProperties,
} from 'react';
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
import { PersonalData } from './screens/PersonalData';
import { AppSettings } from './screens/AppSettings';
import { FopPanel } from './screens/FopPanel';
import { TransferToCard } from './screens/TransferToCard';
import { Sidebar } from './components/Sidebar';
import { TabBar } from './components/TabBar';
import { CardSheet } from './components/CardSheet';
import { RatesCard, JarWidget, DepositWidget, CashWidget } from './components/Widgets';
import {
  LayoutCtx,
  useLocalBool,
  useToastHost,
  useWindowWidth,
  ToastCtx,
  type Screen,
  type ThemeMode,
} from './state';
import { ToastHost } from './components/Toast';
import { useBank } from './bank';

const MOBILE_ONLY: Screen[] = [
  'cards',
  'credits',
  'savings',
  'market',
  'more',
  'personal',
  'appSettings',
  'fop',
  'transferCard',
];
const DESKTOP_ONLY: Screen[] = ['home', 'payments', 'deposits', 'cashback', 'currency', 'settings'];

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
  const [subPhase, setSubPhase] = useState<'enter' | 'open' | 'exit'>('enter');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('mono-theme-mode');
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    } catch {
      /* ignore */
    }
    return 'system';
  });
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );
  const dark = themeMode === 'system' ? systemDark : themeMode === 'dark';
  const { cards: bankCards } = useBank();
  const [toasts, pushToast] = useToastHost();

  useEffect(() => {
    try {
      localStorage.setItem('mono-theme-mode', themeMode);
    } catch {
      /* ignore */
    }
  }, [themeMode]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setSystemDark(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('light', !dark);
    root.classList.toggle('dark', dark);
    const bg = dark ? '#000' : '#f2f3f7';
    root.style.background = bg;
    document.body.style.background = bg;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#000000' : '#f2f3f7');
  }, [dark]);

  useEffect(() => {
    if (desktop && MOBILE_ONLY.includes(screen)) setScreen('home');
    if (!desktop && DESKTOP_ONLY.includes(screen)) setScreen('cards');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desktop]);

  const isSubScreen =
    screen === 'personal' || screen === 'appSettings' || screen === 'fop' || screen === 'transferCard';

  const [transferFromId, setTransferFromId] = useState<string | null>(null);
  const go = useCallback((s: Screen, fromCardId?: string) => {
    if (s === 'personal' || s === 'appSettings' || s === 'fop' || s === 'transferCard')
      setSubPhase('enter');
    if (s === 'transferCard') setTransferFromId(fromCardId ?? null);
    setScreen(s);
  }, []);

  const closeSub = useCallback(() => {
    setSubPhase((p) => (p === 'exit' ? p : 'exit'));
  }, []);

  const finishSubExit = useCallback(() => {
    setScreen('cards');
    setSubPhase('enter');
  }, []);

  useEffect(() => {
    if (!isSubScreen || subPhase === 'open') return;
    const ms = subPhase === 'enter' ? 380 : 340;
    const t = window.setTimeout(() => {
      if (subPhase === 'enter') setSubPhase('open');
      else finishSubExit();
    }, ms);
    return () => window.clearTimeout(t);
  }, [isSubScreen, subPhase, finishSubExit]);
  const onSubAnimationEnd = (e: AnimationEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (subPhase === 'enter') setSubPhase('open');
    else if (subPhase === 'exit') finishSubExit();
  };

  const logout = useCallback(() => {
    setSession(false);
    setScreen(window.innerWidth < 1024 ? 'cards' : 'home');
  }, [setSession]);

  const openCard = bankCards.find((c) => c.id === openCardId) ?? null;

  if (!session) {
    return <Login onDone={() => setSession(true)} />;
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
        return <HomeCards onOpenCard={setOpenCardId} go={go} dark={dark} />;
    }
  })();

  const subNode =
    screen === 'personal' ? (
      <PersonalData onBack={closeSub} />
    ) : screen === 'appSettings' ? (
      <AppSettings
        onBack={closeSub}
        themeMode={themeMode}
        onThemeMode={setThemeMode}
      />
    ) : screen === 'fop' ? (
      <FopPanel onBack={closeSub} />
    ) : screen === 'transferCard' ? (
      <TransferToCard onBack={closeSub} fromCardId={transferFromId} dark={dark} />
    ) : null;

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
        <ToastCtx.Provider value={pushToast}>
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
            {isSubScreen ? (
              <HomeCards onOpenCard={setOpenCardId} go={go} dark={dark} />
            ) : (
              mobileNode
            )}
            <TabBar screen={isSubScreen ? 'cards' : screen} go={go} dark={dark} />
            {isSubScreen && subNode && (
              <div
                onAnimationEnd={onSubAnimationEnd}
                className={`fixed inset-0 z-50 overflow-y-auto no-scrollbar bg-bg ${
                  subPhase === 'exit'
                    ? 'slide-out-right'
                    : subPhase === 'enter'
                      ? 'slide-in-right'
                      : ''
                }`}
              >
                {subNode}
              </div>
            )}
          </div>
        )}

        {openCard && <CardSheet card={openCard} onClose={() => setOpenCardId(null)} dark={dark} />}
        </ToastCtx.Provider>
      </LayoutCtx.Provider>
      <ToastHost toasts={toasts} />
    </div>
  );
}

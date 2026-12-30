import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type Screen =
  | 'cards'
  | 'credits'
  | 'savings'
  | 'market'
  | 'more'
  | 'personal'
  | 'appSettings'
  | 'fop'
  | 'transferCard'
  | 'home'
  | 'payments'
  | 'deposits'
  | 'cashback'
  | 'currency'
  | 'settings';

export type ThemeMode = 'light' | 'dark' | 'system';

/* ---------- Layout ---------- */

interface LayoutState {
  desktop: boolean;
  narrow: boolean;
}

export const LayoutCtx = createContext<LayoutState>({ desktop: false, narrow: true });
export const useLayout = () => useContext(LayoutCtx);

export function useWindowWidth(): number {
  const [w, setW] = useState(() => window.innerWidth);
  useEffect(() => {
    const f = () => setW(window.innerWidth);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  return w;
}

/* ---------- Toasts ---------- */

export interface Toast {
  id: number;
  emoji?: string;
  text: string;
}

export const ToastCtx = createContext<(emoji: string | undefined, text: string) => void>(
  () => {},
);
export const useToast = () => useContext(ToastCtx);

export function useToastHost(): [Toast[], (emoji: string | undefined, text: string) => void] {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = (emoji: string | undefined, text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-3), { id, emoji, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  };
  return [toasts, push];
}

/* ---------- Misc hooks ---------- */

export function useLocalBool(key: string, initial: boolean): [boolean, (v: boolean) => void] {
  const [v, setV] = useState<boolean>(() => {
    try {
      const s = localStorage.getItem(key);
      return s === null ? initial : s === '1';
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, v ? '1' : '0');
    } catch {
      /* ignore */
    }
  }, [key, v]);
  return [v, setV];
}

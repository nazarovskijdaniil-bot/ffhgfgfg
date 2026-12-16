import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { CARDS } from './data/mock';

/** Операція, створена через ФОП-панель. Сумісна з Tx із data/types. */
export interface BankOp {
  id: string;
  cardId: string;
  /** ISO-дата створення */
  date: string;
  emoji: string;
  merchant: string;
  category: string;
  /** зі знаком: мінус — списання */
  amount: number;
  /**BankOp ніколи не відхиляється */
  declined?: false;
  cashback?: number;
}

const BANK_KEY = 'mono-bank-v1';
const BAL_LIMIT = 1_000_000_000;
const OPS_LIMIT = 200;

interface BankState {
  balances: Record<string, number>;
  ops: BankOp[];
}

const EMPTY: BankState = { balances: {}, ops: [] };

const clampBal = (v: number) =>
  Number.isFinite(v) ? Math.max(-BAL_LIMIT, Math.min(BAL_LIMIT, Math.round(v * 100) / 100)) : 0;

function sanitize(raw: unknown): BankState {
  if (!raw || typeof raw !== 'object') return EMPTY;
  const r = raw as Partial<BankState>;
  const balances: Record<string, number> = {};
  if (r.balances && typeof r.balances === 'object') {
    const src = r.balances as Record<string, unknown>;
    for (const c of CARDS) {
      const v = src[c.id];
      if (typeof v === 'number' && Number.isFinite(v)) balances[c.id] = clampBal(v);
    }
  }
  const ops: BankOp[] = Array.isArray(r.ops)
    ? r.ops
        .filter(
          (o): o is BankOp =>
            !!o &&
            typeof o === 'object' &&
            typeof o.id === 'string' &&
            typeof o.cardId === 'string' &&
            typeof o.amount === 'number' &&
            Number.isFinite(o.amount),
        )
        .slice(0, OPS_LIMIT)
        .map((o) => ({
          id: o.id,
          cardId: o.cardId,
          date: typeof o.date === 'string' ? o.date : new Date().toISOString(),
          emoji: typeof o.emoji === 'string' && o.emoji ? o.emoji.slice(0, 4) : '🙂',
          merchant:
            typeof o.merchant === 'string' && o.merchant.trim()
              ? o.merchant.trim().slice(0, 60)
              : 'Операція',
          category: typeof o.category === 'string' && o.category ? o.category.slice(0, 40) : 'Інше',
          amount: o.amount,
        }))
    : [];
  return { balances, ops };
}

function load(): BankState {
  try {
    const raw = localStorage.getItem(BANK_KEY);
    if (!raw) return EMPTY;
    return sanitize(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

interface BankContextValue {
  balances: Record<string, number>;
  ops: BankOp[];
  /** баланс = (override ?? демо) + сума створених операцій */
  balanceOf: (cardId: string, fallback: number) => number;
  opsFor: (cardId: string) => BankOp[];
  /** задати абсолютний баланс (з урахуванням створених операцій) */
  setBalance: (cardId: string, value: number) => void;
  addOp: (op: Omit<BankOp, 'id' | 'date'> & { date?: string }) => void;
  removeOp: (id: string) => void;
  resetBank: () => void;
}

const BankCtx = createContext<BankContextValue>({
  balances: {},
  ops: [],
  balanceOf: (_id, fallback) => fallback,
  opsFor: () => [],
  setBalance: () => {},
  addOp: () => {},
  removeOp: () => {},
  resetBank: () => {},
});

export function BankProvider({ children }: { children: ReactNode }) {
  const [bank, setBank] = useState<BankState>(load);

  useEffect(() => {
    try {
      localStorage.setItem(BANK_KEY, JSON.stringify(bank));
    } catch {
      /* localStorage может быть переполнен или недоступен */
    }
  }, [bank]);

  const balanceOf = useCallback(
    (cardId: string, fallback: number) => {
      const base = bank.balances[cardId] ?? fallback;
      const sum = bank.ops
        .filter((o) => o.cardId === cardId)
        .reduce((acc, o) => acc + o.amount, 0);
      return clampBal(base + sum);
    },
    [bank],
  );

  const opsFor = useCallback(
    (cardId: string) => bank.ops.filter((o) => o.cardId === cardId),
    [bank.ops],
  );

  const setBalance = useCallback((cardId: string, value: number) => {
    setBank((s) => {
      const sum = s.ops
        .filter((o) => o.cardId === cardId)
        .reduce((acc, o) => acc + o.amount, 0);
      return { ...s, balances: { ...s.balances, [cardId]: clampBal(value - sum) } };
    });
  }, []);

  const addOp = useCallback((op: Omit<BankOp, 'id' | 'date'> & { date?: string }) => {
    setBank((s) => {
      const full: BankOp = {
        ...op,
        id: `op${Date.now()}${Math.floor(Math.random() * 10_000)}`,
        date: op.date ?? new Date().toISOString(),
      };
      return { ...s, ops: [full, ...s.ops].slice(0, OPS_LIMIT) };
    });
  }, []);

  const removeOp = useCallback((id: string) => {
    setBank((s) => ({ ...s, ops: s.ops.filter((o) => o.id !== id) }));
  }, []);

  const resetBank = useCallback(() => setBank(EMPTY), []);

  const value = useMemo(
    () => ({
      balances: bank.balances,
      ops: bank.ops,
      balanceOf,
      opsFor,
      setBalance,
      addOp,
      removeOp,
      resetBank,
    }),
    [bank, balanceOf, opsFor, setBalance, addOp, removeOp, resetBank],
  );

  return <BankCtx.Provider value={value}>{children}</BankCtx.Provider>;
}

export function useBank() {
  return useContext(BankCtx);
}

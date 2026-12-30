import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { CARDS, UA_MERCHANTS, CONTACTS } from './data/mock';
import type { Card, CardKind } from './data/types';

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
  /** BankOp ніколи не відхиляється */
  declined?: false;
  cashback?: number;
}

/** Користувацька картка, додана через ФОП-панель */
export interface CustomCard {
  id: string;
  name: string;
  kind: CardKind;
  currency: 'UAH' | 'USD' | 'EUR';
  number: string;
  full: string;
  exp: string;
  cvv: string;
}

/** Свій магазин, який додано під час створення операції */
export interface CustomMerchant {
  id: string;
  name: string;
  emoji: string;
  category: string;
  /** data-URL власного фото (як на аватарці), необов'язково */
  photo?: string;
  /** кадрування фото (частка від розміру стейджу), необов'язково */
  crop?: { x: number; y: number; size: number };
}

/** Контакт для «Переказ на картку»: редагується у ФОП-панелі */
export interface Contact {
  id: string;
  name: string;
  color: string;
  /** data-URL аватарки, необов'язково */
  photo?: string;
  crop?: { x: number; y: number; size: number };
}

const BANK_KEY = 'mono-bank-v1';
const BAL_LIMIT = 1_000_000_000;
const OPS_LIMIT = 200;
const CARDS_LIMIT = 12;
const MERCHANTS_LIMIT = 100;

interface BankState {
  /** абсолютні override балансів (без урахування ops) */
  balances: Record<string, number>;
  ops: BankOp[];
  /** id прихованих карток */
  hidden: string[];
  /** порядок усіх id карток (база + custom) */
  order: string[];
  custom: CustomCard[];
  merchants: CustomMerchant[];
  /** контакти для переказу на картку */
  contacts: Contact[];
}

const EMPTY: BankState = {
  balances: {},
  ops: [],
  hidden: [],
  order: [],
  custom: [],
  merchants: [],
  contacts: [],
};

const clampBal = (v: number) =>
  Number.isFinite(v) ? Math.max(-BAL_LIMIT, Math.min(BAL_LIMIT, Math.round(v * 100) / 100)) : 0;

const isCardId = (id: string, extra: CustomCard[]) =>
  CARDS.some((c) => c.id === id) || extra.some((c) => c.id === id);

function sanitize(raw: unknown): BankState {
  if (!raw || typeof raw !== 'object') return EMPTY;
  const r = raw as Partial<BankState>;
  const custom: CustomCard[] = Array.isArray(r.custom)
    ? r.custom
        .filter(
          (c): c is CustomCard =>
            !!c &&
            typeof c === 'object' &&
            typeof c.id === 'string' &&
            typeof c.name === 'string' &&
            typeof c.number === 'string',
        )
        .slice(0, CARDS_LIMIT)
        .map((c) => ({
          id: c.id,
          name: c.name.trim().slice(0, 30) || 'Моя картка',
          kind: c.kind ?? 'white',
          currency: c.currency ?? 'UAH',
          number: c.number,
          full: typeof c.full === 'string' ? c.full : '',
          exp: typeof c.exp === 'string' ? c.exp : '12/29',
          cvv: typeof c.cvv === 'string' ? c.cvv : '123',
        }))
    : [];
  const balances: Record<string, number> = {};
  if (r.balances && typeof r.balances === 'object') {
    const src = r.balances as Record<string, unknown>;
    for (const [id, v] of Object.entries(src)) {
      if (isCardId(id, custom) && typeof v === 'number' && Number.isFinite(v)) {
        balances[id] = clampBal(v);
      }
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
  const allIds = [...CARDS.map((c) => c.id), ...custom.map((c) => c.id)];
  const hidden = Array.isArray(r.hidden)
    ? [...new Set(r.hidden.filter((id): id is string => typeof id === 'string' && allIds.includes(id)))]
    : [];
  const order = Array.isArray(r.order)
    ? [...new Set(r.order.filter((id): id is string => typeof id === 'string' && allIds.includes(id)))]
    : [];
  const baseNames = new Set(UA_MERCHANTS.map((m) => m.name.toLowerCase()));
  const merchants: CustomMerchant[] = Array.isArray(r.merchants)
    ? r.merchants
        .filter(
          (m): m is CustomMerchant =>
            !!m &&
            typeof m === 'object' &&
            typeof m.name === 'string' &&
            m.name.trim().length > 0 &&
            !baseNames.has(m.name.trim().toLowerCase()),
        )
        .slice(0, MERCHANTS_LIMIT)
        .map((m, i) => ({
          id: typeof m.id === 'string' && m.id ? m.id : `m${i}`,
          name: m.name.trim().slice(0, 60),
          emoji: typeof m.emoji === 'string' && m.emoji ? m.emoji.slice(0, 4) : '🙂',
          category: typeof m.category === 'string' && m.category ? m.category.slice(0, 40) : 'Інше',
          photo: typeof m.photo === 'string' && m.photo.startsWith('data:image/') ? m.photo : undefined,
          crop:
            m.crop &&
            typeof m.crop === 'object' &&
            Number.isFinite(m.crop.x) &&
            Number.isFinite(m.crop.y) &&
            Number.isFinite(m.crop.size)
              ? m.crop
              : undefined,
        }))
    : [];
  return { balances, ops, hidden, order, custom, merchants, contacts: sanitizeContacts(r.contacts) };
}

/** Старий дефолтний список контактів (до переходу на «один контакт») — для міграції */
const LEGACY_CONTACT_NAMES = [
  'Альвіна',
  'Альфред М.',
  'Андрій М.',
  'Аня Обшага',
  'Братець',
  'Валерій Ш.',
  'Данило Р.',
  'Єгор Т.',
  'Ірина П.',
  'Катруся',
  'Марʼяна',
  'Олесь В.',
  'Тарас К.',
  'Юлія Д.',
];

/** контакти: валідація; якщо їх ще немає в сховищі — дефолтний список із mock */
function sanitizeContacts(raw: unknown): Contact[] {
  const fallback = () => CONTACTS.map((c, i) => ({ id: `ct${i + 1}`, name: c.name, color: c.color }));
  if (!Array.isArray(raw)) return fallback();
  const list = raw
    .filter(
      (c): c is Contact =>
        !!c &&
        typeof c === 'object' &&
        typeof (c as Contact).name === 'string' &&
        (c as Contact).name.trim().length > 0,
    )
    .slice(0, 60)
    .map((c, i) => ({
      id: typeof c.id === 'string' && c.id ? c.id : `ct${i + 1}`,
      name: c.name.trim().slice(0, 40),
      color: typeof c.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c.color) ? c.color : '#8a52d8',
      photo: typeof c.photo === 'string' && c.photo.startsWith('data:image/') ? c.photo : undefined,
      crop:
        c.crop &&
        typeof c.crop === 'object' &&
        Number.isFinite(c.crop.x) &&
        Number.isFinite(c.crop.y) &&
        Number.isFinite(c.crop.size)
          ? c.crop
          : undefined,
    }));
  if (list.length === 0) return fallback();
  // міграція: старі дефолтні 14 (без фото та змін) → новий дефолт (один контакт)
  const untouched =
    list.length === LEGACY_CONTACT_NAMES.length &&
    list.every((c, i) => c.name === LEGACY_CONTACT_NAMES[i] && !c.photo);
  return untouched ? fallback() : list;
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

/** Порядок усіх id: спочатку збережений order, потім нові в дефолтному порядку */
function orderedIds(s: Pick<BankState, 'order' | 'custom'>): string[] {
  const all = [...CARDS.map((c) => c.id), ...s.custom.map((c) => c.id)];
  const res: string[] = [];
  for (const id of s.order) if (all.includes(id) && !res.includes(id)) res.push(id);
  for (const id of all) if (!res.includes(id)) res.push(id);
  return res;
}

interface BankContextValue {
  /** усі картки (база + користувацькі) з урахуванням балансів */
  cards: Card[];
  /** усі картки у заданому порядку (включно з прихованими) */
  cardsOrdered: Card[];
  /** видимі картки в заданому порядку (без прихованих) */
  visibleCards: Card[];
  customIds: string[];
  /** свої магазини, додані під час операцій */
  merchants: CustomMerchant[];
  balances: Record<string, number>;
  ops: BankOp[];
  /** баланс = (override ?? демо) + сума створених операцій */
  balanceOf: (cardId: string, fallback: number) => number;
  opsFor: (cardId: string) => BankOp[];
  /** задати абсолютний баланс (з урахуванням створених операцій) */
  setBalance: (cardId: string, value: number) => void;
  addOp: (op: Omit<BankOp, 'id' | 'date'> & { date?: string }) => string;
  removeOp: (id: string) => void;
  /** додати свій магазин у список вибору */
  addMerchant: (m: {
    name: string;
    category: string;
    emoji?: string;
    photo?: string;
    crop?: { x: number; y: number; size: number };
  }) => void;
  /** видалити свій магазин зі списку */
  removeMerchant: (name: string) => void;
  /** зберегти фото свого магазину (data-URL) разом із кадруванням */
  setMerchantPhoto: (
    name: string,
    photo: string | null,
    crop?: { x: number; y: number; size: number } | null,
  ) => void;
  /** контакти для «Переказ на картку» */
  contacts: Contact[];
  /** додати контакт, повертає id */
  addContact: (name: string, color?: string) => string;
  /** оновити контакт (им'я/колір/фото) */
  updateContact: (
    id: string,
    patch: {
      name?: string;
      color?: string;
      photo?: string | null;
      crop?: { x: number; y: number; size: number } | null;
    },
  ) => void;
  /** видалити контакт */
  removeContact: (id: string) => void;
  /** показати/приховати картку (не дає сховати останню) */
  toggleCard: (cardId: string) => void;
  /** рух картки в порядку: -1 вліво/вгору, +1 вправо/вниз */
  moveCard: (cardId: string, dir: -1 | 1) => void;
  /** додати користувацьку картку, повертає id */
  addCard: (input: { name: string; kind: CardKind; currency: 'UAH' | 'USD' | 'EUR' }) => string;
  /** видалити користувацьку картку разом з її операціями */
  removeCard: (cardId: string) => void;
  resetBank: () => void;
}

const BankCtx = createContext<BankContextValue>({
  cards: CARDS,
  cardsOrdered: CARDS,
  visibleCards: CARDS,
  customIds: [],
  merchants: [],
  balances: {},
  ops: [],
  balanceOf: (_id, fallback) => fallback,
  opsFor: () => [],
  setBalance: () => {},
  addOp: () => '',
  removeOp: () => {},
  addMerchant: () => {},
  removeMerchant: () => {},
  setMerchantPhoto: () => {},
  contacts: CONTACTS.map((c, i) => ({ id: `ct${i + 1}`, name: c.name, color: c.color })),
  addContact: () => '',
  updateContact: () => {},
  removeContact: () => {},
  toggleCard: () => {},
  moveCard: () => {},
  addCard: () => '',
  removeCard: () => {},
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

  const cards = useMemo<Card[]>(
    () => [
      ...CARDS.map((c) => ({ ...c })),
      ...bank.custom.map((m) => ({
        id: m.id,
        kind: m.kind,
        name: m.name,
        number: m.number,
        balance: bank.balances[m.id] ?? 0,
        currency: m.currency,
        exp: m.exp,
        full: m.full,
        cvv: m.cvv,
        network: 'visa' as const,
      })),
    ],
    [bank.custom, bank.balances],
  );

  const cardsOrdered = useMemo(() => {
    const byId = new Map(cards.map((c) => [c.id, c]));
    return orderedIds(bank)
      .map((id) => byId.get(id))
      .filter((c): c is Card => !!c);
  }, [cards, bank.order, bank.custom]);

  const visibleCards = useMemo(
    () => cardsOrdered.filter((c) => !bank.hidden.includes(c.id)),
    [cardsOrdered, bank.hidden],
  );

  const customIds = useMemo(() => bank.custom.map((c) => c.id), [bank.custom]);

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
    const id = `op${Date.now()}${Math.floor(Math.random() * 10_000)}`;
    setBank((s) => {
      const full: BankOp = {
        ...op,
        id,
        date: op.date ?? new Date().toISOString(),
      };
      // системні назви (перекази/поповнення) не додаємо у «свої магазини»
      const isSystem =
        /^Переказ/.test(full.merchant) ||
        full.merchant === 'Поповнення картки' ||
        full.merchant === 'Операція ФОП';
      // свій магазин: якщо назви ще немає в популярних і в своїх — додаємо в список
      const name = full.merchant.trim();
      const known =
        isSystem ||
        UA_MERCHANTS.some((m) => m.name.toLowerCase() === name.toLowerCase()) ||
        s.merchants.some((m) => m.name.toLowerCase() === name.toLowerCase());
      const merchants =
        name && !known
          ? [
              {
                id: `m${Date.now()}${Math.floor(Math.random() * 10_000)}`,
                name: name.slice(0, 60),
                emoji: full.emoji,
                category: full.category,
              },
              ...s.merchants,
            ].slice(0, MERCHANTS_LIMIT)
          : s.merchants;
      return { ...s, ops: [full, ...s.ops].slice(0, OPS_LIMIT), merchants };
    });
    return id;
  }, []);

  const removeOp = useCallback((id: string) => {
    setBank((s) => ({ ...s, ops: s.ops.filter((o) => o.id !== id) }));
  }, []);

  const addMerchant = useCallback(
    (m: {
      name: string;
      category: string;
      emoji?: string;
      photo?: string;
      crop?: { x: number; y: number; size: number };
    }) => {
      const name = m.name.trim();
      if (!name) return;
      setBank((s) => {
        const known =
          UA_MERCHANTS.some((x) => x.name.toLowerCase() === name.toLowerCase()) ||
          s.merchants.some((x) => x.name.toLowerCase() === name.toLowerCase());
        if (known) return s;
        const full: CustomMerchant = {
          id: `m${Date.now()}${Math.floor(Math.random() * 10_000)}`,
          name: name.slice(0, 60),
          emoji: (m.emoji?.trim() || '🛍️').slice(0, 4),
          category: (m.category.trim() || 'Інше').slice(0, 40),
          photo: m.photo,
          crop: m.crop,
        };
        return { ...s, merchants: [full, ...s.merchants].slice(0, MERCHANTS_LIMIT) };
      });
    },
    [],
  );

  const removeMerchant = useCallback((name: string) => {
    setBank((s) => ({ ...s, merchants: s.merchants.filter((m) => m.name !== name) }));
  }, []);

  const setMerchantPhoto = useCallback(
    (name: string, photo: string | null, crop?: { x: number; y: number; size: number } | null) => {
      setBank((s) => ({
        ...s,
        merchants: s.merchants.map((m) =>
          m.name === name ? { ...m, photo: photo ?? undefined, crop: photo ? (crop ?? undefined) : undefined } : m,
        ),
      }));
    },
    [],
  );

  const toggleCard = useCallback((cardId: string) => {
    setBank((s) => {
      const ids = orderedIds(s);
      const hiding = !s.hidden.includes(cardId);
      const nextHidden = hiding
        ? [...s.hidden, cardId]
        : s.hidden.filter((id) => id !== cardId);
      // не даємо сховати останню видиму картку
      const visibleLeft = ids.filter((id) => !nextHidden.includes(id));
      if (visibleLeft.length === 0) return s;
      return { ...s, hidden: nextHidden };
    });
  }, []);

  const moveCard = useCallback((cardId: string, dir: -1 | 1) => {
    setBank((s) => {
      const ids = orderedIds(s);
      const i = ids.indexOf(cardId);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= ids.length) return s;
      const next = [...ids];
      [next[i], next[j]] = [next[j], next[i]];
      return { ...s, order: next };
    });
  }, []);

  const addCard = useCallback(
    (input: { name: string; kind: CardKind; currency: 'UAH' | 'USD' | 'EUR' }) => {
      const id = `card${Date.now()}`;
      const digits = Array.from({ length: 12 }, () => Math.floor(Math.random() * 10)).join('');
      const full = `5375 ${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8, 12)}`;
      const number = `5375 •• ${digits.slice(8, 12)}`;
      const exp = `${String(1 + Math.floor(Math.random() * 12)).padStart(2, '0')}/${
        27 + Math.floor(Math.random() * 4)
      }`;
      const cvv = String(100 + Math.floor(Math.random() * 900));
      setBank((s) => {
        const custom = [
          ...s.custom,
          {
            id,
            name: input.name.trim().slice(0, 30) || 'Моя картка',
            kind: input.kind,
            currency: input.currency,
            number,
            full,
            exp,
            cvv,
          },
        ];
        const order = [...orderedIds(s), id];
        return { ...s, custom, order };
      });
      return id;
    },
    [],
  );

  const removeCard = useCallback((cardId: string) => {
    setBank((s) => ({
      ...s,
      custom: s.custom.filter((c) => c.id !== cardId),
      order: s.order.filter((id) => id !== cardId),
      hidden: s.hidden.filter((id) => id !== cardId),
      balances: Object.fromEntries(Object.entries(s.balances).filter(([id]) => id !== cardId)),
      ops: s.ops.filter((o) => o.cardId !== cardId),
    }));
  }, []);

  const resetBank = useCallback(() => setBank(EMPTY), []);

  /** додати контакт (им'я + вільний колір) */
  const addContact = useCallback((name: string, color?: string) => {
    const id = `ct${Date.now()}${Math.floor(Math.random() * 1000)}`;
    setBank((s) => {
      const used = new Set(s.contacts.map((c) => c.color));
      const pick =
        color ??
        [...CONTACTS.map((c) => c.color), '#1fc8c6', '#f4c531'].find((cc) => !used.has(cc)) ??
        '#8a52d8';
      return {
        ...s,
        contacts: [
          ...s.contacts,
          { id, name: name.trim().slice(0, 40) || 'Контакт', color: pick },
        ],
      };
    });
    return id;
  }, []);

  /** оновити контакт: им'я, колір, фото */
  const updateContact = useCallback(
    (
      id: string,
      patch: {
        name?: string;
        color?: string;
        photo?: string | null;
        crop?: { x: number; y: number; size: number } | null;
      },
    ) => {
      setBank((s) => ({
        ...s,
        contacts: s.contacts.map((c) =>
          c.id === id
            ? {
                ...c,
                name: patch.name !== undefined ? (patch.name.trim().slice(0, 40) || c.name) : c.name,
                color: patch.color ?? c.color,
                photo:
                  patch.photo !== undefined
                    ? patch.photo ?? undefined
                    : c.photo,
                crop:
                  patch.crop !== undefined
                    ? patch.crop ?? undefined
                    : c.crop,
              }
            : c,
        ),
      }));
    },
    [],
  );

  const removeContact = useCallback((id: string) => {
    setBank((s) => ({ ...s, contacts: s.contacts.filter((c) => c.id !== id) }));
  }, []);

  const value = useMemo(
    () => ({
      cards,
      cardsOrdered,
      visibleCards,
      customIds,
      merchants: bank.merchants,
      contacts: bank.contacts,
      balances: bank.balances,
      ops: bank.ops,
      balanceOf,
      opsFor,
      setBalance,
      addOp,
      removeOp,
      addMerchant,
      removeMerchant,
      setMerchantPhoto,
      addContact,
      updateContact,
      removeContact,
      toggleCard,
      moveCard,
      addCard,
      removeCard,
      resetBank,
    }),
    [
      cards,
      cardsOrdered,
      visibleCards,
      customIds,
      bank.merchants,
      bank.balances,
      bank.ops,
      balanceOf,
      opsFor,
      setBalance,
      addOp,
      removeOp,
      addMerchant,
      removeMerchant,
      setMerchantPhoto,
      toggleCard,
      moveCard,
      addCard,
      removeCard,
      resetBank,
    ],
  );

  return <BankCtx.Provider value={value}>{children}</BankCtx.Provider>;
}

export function useBank() {
  return useContext(BankCtx);
}

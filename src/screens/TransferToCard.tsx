import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CONTACTS } from '../data/mock';
import type { Card, CardKind } from '../data/types';
import { useBank } from '../bank';
import { curSymbol, fmtDot } from '../lib/format';
import { Icon } from '../components/Icon';
import { MaskIcon } from '../components/MaskIcon';
import { Avatar } from '../components/Avatar';
import { toLocalInput, fromLocalInput, dateLabel } from '../components/DateRow';

/* ───────────────────────── дрібниці ───────────────────────── */

const buzz = (ms: number) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* ignore */
  }
};

const KIND_LABEL: Record<CardKind, string> = {
  black: 'Чорна',
  white: 'Біла',
  navy: 'Євро',
  kid: 'Дитяча',
  jar: 'Скарбничка',
  cashback: 'Кешбек',
  usd: 'Долар',
};

/** колір кружечка чипа «На мою …» — як у monobank */
const KIND_CIRCLE: Record<CardKind, string> = {
  black: '#0c0c0c',
  white: '#1fbf75',
  navy: '#8a3ffc',
  kid: '#3f8cff',
  jar: '#1e5c45',
  cashback: '#8a12ff',
  usd: '#0e7f8c',
};

/** назва картки в знахідному відмінку: «на вашу Чорну картку» */
const KIND_ACC: Record<CardKind, string> = {
  black: 'Чорну',
  white: 'Білу',
  navy: 'Євро',
  kid: 'Дитячу',
  jar: 'Скарбничку',
  cashback: 'Кешбек',
  usd: 'Долар',
};

interface Rates {
  usd: { buy: number; sell: number };
  eur: { buy: number; sell: number };
}
const FALLBACK_RATES: Rates = {
  usd: { buy: 45.43, sell: 45.83 },
  eur: { buy: 50.25, sell: 50.95 },
};

function loadRates(): Rates {
  try {
    const raw = localStorage.getItem('mono-rates-v1');
    if (raw) {
      const p = JSON.parse(raw) as Partial<Rates> | null;
      if (p?.usd && p?.eur) return { usd: p.usd, eur: p.eur };
    }
  } catch {
    /* ignore */
  }
  return FALLBACK_RATES;
}

/* ─────────────────────── визначення банку за BIN ─────────────────────── */

const BIN_KEY = 'mono-bin-v1';
const BIN_TTL = 7 * 24 * 3600_000;

type BinEntry = { bank: string; ts: number };

function loadBinCache(): Record<string, BinEntry> {
  try {
    const raw = localStorage.getItem(BIN_KEY);
    if (raw) return JSON.parse(raw) as Record<string, BinEntry>;
  } catch {
    /* ignore */
  }
  return {};
}

function saveBinCache(cache: Record<string, BinEntry>) {
  try {
    localStorage.setItem(BIN_KEY, JSON.stringify(cache));
  } catch {
    /* ignore */
  }
}

/** вигадані банки для фолбеку, коли API недоступне/вичерпало ліміт */
const BANK_FALLBACKS = [
  'Універсал Банк',
  'ПриватБанк',
  'Ощадбанк',
  'Райффайзен Банк',
  'ПУМБ',
  'А-Банк',
  'Кредобанк',
  'Таскомбанк',
];

/** популярні українські BIN: банк віддаємо одразу, без запиту */
const STATIC_BINS_6: Record<string, string> = {
  '414962': 'Універсал Банк',
  '414963': 'Універсал Банк',
  '537541': 'Універсал Банк',
};
const STATIC_BINS_4: Record<string, string> = {
  '5168': 'ПриватБанк',
  '5169': 'ПриватБанк',
  '4149': 'ПриватБанк',
  '5457': 'Універсал Банк',
  '4441': 'Універсал Банк',
  '4216': 'Ощадбанк',
  '4748': 'Райффайзен Банк',
  '5375': 'Універсал Банк',
};

const staticBankFor = (digits: string): string | null => {
  const d6 = digits.slice(0, 6);
  if (STATIC_BINS_6[d6]) return STATIC_BINS_6[d6];
  const d4 = digits.slice(0, 4);
  if (STATIC_BINS_4[d4]) return STATIC_BINS_4[d4];
  return null;
};

const bankByHash = (digits: string) => {
  let h = 0;
  for (let i = 0; i < digits.length; i++) h = (h * 31 + digits.charCodeAt(i)) >>> 0;
  return BANK_FALLBACKS[h % BANK_FALLBACKS.length];
};

/** банк за номером: спершу статична таблиця, потім кеш, потім binlist, далі фолбек */
function lookupBankSync(digits: string): string {
  const s = staticBankFor(digits);
  if (s) return s;
  const first8 = digits.slice(0, 8).padEnd(8, '0');
  const cache = loadBinCache();
  const hit = cache[first8];
  if (hit && Date.now() - hit.ts < BIN_TTL) return hit.bank;
  return bankByHash(first8);
}

/** binlist.net (для BIN, яких немає в статичній таблиці): перші 8 цифр → банк */
async function lookupBank(first8: string): Promise<string> {
  const cache = loadBinCache();
  const hit = cache[first8];
  if (hit && Date.now() - hit.ts < BIN_TTL) return hit.bank;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const r = await fetch(`https://lookup.binlist.net/${first8}`, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = (await r.json()) as { bank?: { name?: string } | null };
    const bank = (data.bank?.name || '').trim();
    if (bank) {
      cache[first8] = { bank, ts: Date.now() };
      saveBinCache(cache);
      return bank;
    }
    throw new Error('no bank');
  } catch {
    return bankByHash(first8);
  }
}

/* ─────────────────────── маски та парсинг ─────────────────────── */

/** «5457082544569556» → «5457 08** **** 9556» */
function maskCard(d: string): string {
  if (d.length < 4) return d;
  const first4 = d.slice(0, 4);
  const next2 = d.slice(4, 6);
  const last4 = d.length >= 8 ? d.slice(-4) : '';
  const mid = d.length >= 8 ? '****' : d.length > 6 ? '*'.repeat(Math.min(4, d.length - 6)) : '';
  return `${first4} ${next2}${'*'.repeat(Math.max(0, Math.min(2, d.length - 6)))}${mid ? ' ' + mid : ''}${last4 ? ' ' + last4 : ''}`;
}

/** 10 цифр (0…/380…) → телефон */
function asPhone(digits: string): string | null {
  const rest = digits.startsWith('380') ? digits.slice(3) : digits.startsWith('0') ? digits.slice(1) : digits;
  if (rest.length === 9 && (digits.startsWith('0') || digits.startsWith('380'))) {
    return `+380 •• ••• ${rest.slice(-4)}`;
  }
  return null;
}

/** введення: тільки цифри й кома, групи по 4 */
function formatCardInput(digits: string): string {
  const groups = [];
  for (let i = 0; i < digits.length; i += 4) groups.push(digits.slice(i, i + 4));
  return groups.join(' ');
}

/** «1250,5» → «1 250,5» */
function groupInt(int: string): string {
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
function displayRaw(raw: string): string {
  if (!raw) return '0';
  const [int, dec] = raw.split(',');
  const intFmt = groupInt(int || '0');
  return dec !== undefined ? `${intFmt},${dec}` : intFmt;
}

/* ─────────────────────── отримувач ─────────────────────── */

type Recipient =
  | { type: 'own'; card: Card }
  | { type: 'contact'; name: string; color: string }
  | { type: 'card'; digits: string; bank: string }
  | { type: 'phone'; digits: string };

/** кілочок-аватар «m» (своя картка) */
function MBadge({ color, size }: { color: string; size: number }) {
  return (
    <span
      className="rounded-full grid place-items-center shrink-0"
      style={{ width: size, height: size, background: color }}
    >
      <span
        className="bg-white grid place-items-center rounded-[26%]"
        style={{ width: size * 0.52, height: size * 0.52 }}
      >
        <span
          className="font-[700] leading-none"
          style={{ fontSize: size * 0.3, color, marginBottom: size * 0.02 }}
        >
          m
        </span>
      </span>
    </span>
  );
}

/** силует людини білим по кольоровому кружку + чорний бейдж «m» */
function PersonAvatar({ color, size }: { color: string; size: number }) {
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      <span
        className="rounded-full grid place-items-center overflow-hidden"
        style={{ width: size, height: size, background: color }}
      >
        <svg viewBox="0 0 24 24" style={{ width: size * 0.62, height: size * 0.62 }} fill="#fff">
          <circle cx="12" cy="8.2" r="3.4" />
          <path d="M12 13c-3.9 0-6.4 2-6.4 4.6V21h12.8v-3.4C18.4 15 15.9 13 12 13z" />
        </svg>
      </span>
      <span
        className="absolute rounded-full bg-[#0d0d0d] grid place-items-center"
        style={{
          width: size * 0.38,
          height: size * 0.38,
          right: -size * 0.02,
          bottom: -size * 0.02,
          border: '2px solid #101010',
        }}
      >
        <span className="text-white font-[700] leading-none" style={{ fontSize: size * 0.2 }}>
          m
        </span>
      </span>
    </span>
  );
}

/** міні-картка у кружку для екрана успіху */
function MiniCard({ color }: { color: string }) {
  return (
    <span className="w-[46px] h-[46px] rounded-full bg-[#efe9d2] grid place-items-center shrink-0">
      <svg width="26" height="18" viewBox="0 0 26 18">
        <rect x="0.5" y="0.5" width="25" height="17" rx="3.5" fill={color} stroke="rgba(0,0,0,0.08)" />
        <rect x="4" y="4.5" width="7" height="4.5" rx="1" fill="rgba(255,255,255,0.85)" />
        <rect x="4" y="11" width="14" height="2.4" rx="1.2" fill="rgba(255,255,255,0.5)" />
      </svg>
    </span>
  );
}

/* ─────────────────────── клавіатура-калькулятор ─────────────────────── */

const NUM_LETTERS: Record<string, string> = {
  '1': '',
  '2': 'АБВГҐ',
  '3': 'ДЕЄЖ',
  '4': 'ЗИІЇ',
  '5': 'ЙКЛМ',
  '6': 'НОПР',
  '7': 'СТУФ',
  '8': 'ХЦЧШ',
  '9': 'ЩЬЮЯ',
};

function CalcKeyboard({
  onDigit,
  onComma,
  onBack,
}: {
  onDigit: (d: string) => void;
  onComma: () => void;
  onBack: () => void;
}) {
  const key =
    'h-[57px] rounded-[10px] bg-[#48484c] active:bg-[#606064] flex flex-col items-center justify-center select-none';
  return (
    <div className="shrink-0 bg-[#262629] pt-1 pb-[calc(6px+var(--safe-bottom))] px-[6px] select-none">
      {/* оператори — декоративні */}
      <div className="grid grid-cols-6 h-[58px] items-center text-center">
        {['+', '−', '×', '÷', '%', '='].map((o) => (
          <span key={o} className="text-[26px] font-[300] text-white/90">
            {o}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-[7px] px-[2px]">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button
            key={d}
            onPointerDown={() => onDigit(d)}
            className={key}
          >
            <span className="text-[27px] leading-[30px] text-white">{d}</span>
            {NUM_LETTERS[d] && (
              <span className="text-[10px] leading-[11px] tracking-[0.08em] text-white/75">
                {NUM_LETTERS[d]}
              </span>
            )}
          </button>
        ))}
        <button onPointerDown={() => onComma()} className={key}>
          <span className="text-[27px] leading-[30px] text-white">,</span>
        </button>
        <button onPointerDown={() => onDigit('0')} className={key}>
          <span className="text-[27px] leading-[30px] text-white">0</span>
        </button>
        <button onPointerDown={() => onBack()} className={key}>
          <Icon name="backspace" size={24} className="text-white" />
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────── головний екран ─────────────────────── */

const HEADER_GRADIENT =
  'linear-gradient(180deg,#6b4dd8 0%,#4f52d8 26%,#3a5cda 52%,#2f66de 76%,#2b6ce6 100%)';

const FAV_KEY = 'mono-fav-contacts-v1';

function loadFavs(): string[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const arr = raw ? (JSON.parse(raw) as unknown) : null;
    if (Array.isArray(arr)) return arr.filter((x): x is string => typeof x === 'string');
  } catch {
    /* ignore */
  }
  return [];
}

export function TransferToCard({
  onBack,
  fromCardId,
}: {
  onBack: () => void;
  fromCardId: string | null;
}) {
  const { cardsOrdered, visibleCards, balanceOf, addOp, removeOp, customIds } = useBank();

  const sender = useMemo(
    () =>
      cardsOrdered.find((c) => c.id === fromCardId) ??
      visibleCards[0] ??
      cardsOrdered[0] ??
      null,
    [cardsOrdered, visibleCards, fromCardId],
  );

  const [step, setStep] = useState<'who' | 'amount' | 'done'>('who');
  const [recipient, setRecipient] = useState<Recipient | null>(null);
  const [q, setQ] = useState('');
  const [favs, setFavs] = useState<string[]>(() => loadFavs());
  const [cur, setCur] = useState<'UAH' | 'USD' | 'EUR'>('UAH');
  const [raw, setRaw] = useState('');
  const [date, setDate] = useState('');
  const [showDate, setShowDate] = useState(false);
  const [banner, setBanner] = useState(0); // 0 — немає, 1 — «Недостатньо», 2+ — «Досі недостатньо»
  const [sentAmount, setSentAmount] = useState(0); // у валюті відправника
  const [sentIds, setSentIds] = useState<string[]>([]);
  const [, setBankTick] = useState(0); // перемалювати, коли банк за BIN підтягнеться
  const bankCacheRef = useRef<Record<string, string>>({});

  const rates = useMemo(() => loadRates(), []);

  /* перший показ: валюта = валюта картки-відправника */
  useEffect(() => {
    if (sender) setCur((c) => (c === 'UAH' && sender.currency !== 'UAH' ? sender.currency : c));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sender?.id]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (step === 'amount') setStep('who');
      else onBack();
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [onBack, step]);

  /* ── курси: кількість одиниць валюти відправника за 1 одиницю `cur` ── */
  const uahPer = useCallback(
    (c: 'UAH' | 'USD' | 'EUR') => (c === 'UAH' ? 1 : c === 'USD' ? rates.usd.sell : rates.eur.sell),
    [rates],
  );
  const rateToSender = useCallback(
    (c: 'UAH' | 'USD' | 'EUR') => {
      if (!sender) return 1;
      return uahPer(c) / uahPer(sender.currency as 'UAH' | 'USD' | 'EUR');
    },
    [uahPer, sender],
  );

  const parsedAmount = useMemo(() => {
    if (!raw) return 0;
    const n = parseFloat(raw.replace(',', '.'));
    return Number.isFinite(n) ? n : 0;
  }, [raw]);

  const sendAmount = useMemo(() => {
    if (!sender) return 0;
    const r = rateToSender(cur);
    return Math.round(parsedAmount * r * 100) / 100;
  }, [parsedAmount, cur, rateToSender, sender]);

  /* ── пошук ── */
  const digits = useMemo(() => q.replace(/\D/g, ''), [q]);
  const phoneMask = useMemo(() => asPhone(digits), [digits]);
  const isCardQuery = digits.length >= 13 && !phoneMask;

  /* банк за BIN: статична таблиця одразу, binlist — лише для невідомих BIN */
  useEffect(() => {
    if (!isCardQuery) return;
    if (staticBankFor(digits)) return;
    const first8 = digits.slice(0, 8).padEnd(8, '0');
    if (bankCacheRef.current[first8]) return;
    let alive = true;
    lookupBank(first8).then((bank) => {
      if (!alive) return;
      bankCacheRef.current[first8] = bank;
      setBankTick((t) => t + 1);
    });
    return () => {
      alive = false;
    };
  }, [isCardQuery, digits]);

  const contactList = useMemo(() => {
    const ql = q.trim().toLowerCase();
    const filtered = ql
      ? CONTACTS.filter((c) => c.name.toLowerCase().includes(ql))
      : CONTACTS;
    const sorted = [...filtered].sort((a, b) => {
      const fa = favs.includes(a.name) ? 0 : 1;
      const fb = favs.includes(b.name) ? 0 : 1;
      return fa - fb;
    });
    return sorted;
  }, [q, favs]);

  const toggleFav = (name: string) => {
    buzz(8);
    setFavs((f) => {
      const next = f.includes(name) ? f.filter((x) => x !== name) : [...f, name];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const pickOwn = (c: Card) => {
    buzz(10);
    setRecipient({ type: 'own', card: c });
    setStep('amount');
  };
  const pickContact = (name: string, color: string) => {
    buzz(10);
    setRecipient({ type: 'contact', name, color });
    setStep('amount');
  };
  const pickCardNumber = (d: string, bank: string) => {
    buzz(10);
    setRecipient({ type: 'card', digits: d, bank });
    setStep('amount');
  };
  const pickPhone = (d: string) => {
    buzz(10);
    setRecipient({ type: 'phone', digits: d });
    setStep('amount');
  };

  /* ── клавіатура ── */
  const pressDigit = (d: string) => {
    setRaw((v) => {
      const [int, dec] = v.split(',');
      if (dec !== undefined) {
        if (dec.length >= 2) return v;
        return `${int},${dec}${d}`;
      }
      if (int.replace(/^0+/, '').length >= 9) return v;
      const nextInt = int === '0' ? d : int + d;
      return nextInt;
    });
  };
  const pressComma = () => {
    setRaw((v) => (v.includes(',') ? v : v === '' ? '0,' : `${v},`));
  };
  const pressBack = () => {
    setRaw((v) => v.slice(0, -1));
  };

  /* ── надсилання ── */
  const senderLabel = sender
    ? customIds.includes(sender.id)
      ? sender.name
      : KIND_LABEL[sender.kind]
    : '';
  /** номинатив для операций: «Переказ на картку «Біла»» */
  const recipientName =
    recipient?.type === 'own'
      ? customIds.includes(recipient.card.id)
        ? recipient.card.name
        : KIND_LABEL[recipient.card.kind]
      : '';
  /** знахідний відмінок для чипів/успіху: «на вашу Білу картку» */
  const recipientAcc =
    recipient?.type === 'own'
      ? customIds.includes(recipient.card.id)
        ? recipient.card.name
        : KIND_ACC[recipient.card.kind]
      : '';

  const doSend = () => {
    if (!sender || !recipient) return;
    if (sendAmount <= 0) return;
    const balance = balanceOf(sender.id, sender.balance);
    if (sendAmount > balance) {
      buzz(40);
      setBanner((b) => b + 1);
      return;
    }
    buzz(24);
    const dateIso = date || undefined;
    const ids: string[] = [];
    if (recipient.type === 'own') {
      const recvAmount =
        recipient.card.currency === sender.currency
          ? sendAmount
          : Math.round(
              ((sendAmount * uahPer(sender.currency as 'UAH' | 'USD' | 'EUR')) /
                uahPer(recipient.card.currency)) *
                100,
            ) / 100;
      ids.push(
        addOp({
          cardId: sender.id,
          emoji: '💸',
          merchant: `Переказ на картку «${recipientName}»`,
          category: 'Переказ',
          amount: -sendAmount,
          date: dateIso,
        }),
      );
      ids.push(
        addOp({
          cardId: recipient.card.id,
          emoji: '💰',
          merchant: `Переказ з картки «${senderLabel}»`,
          category: 'Переказ',
          amount: recvAmount,
          date: dateIso,
        }),
      );
    } else {
      const merchant =
        recipient.type === 'contact'
          ? `Переказ · ${recipient.name}`
          : recipient.type === 'card'
            ? `Переказ на картку ••${recipient.digits.slice(-4)}`
            : `Переказ на +380 •• ••• ${recipient.digits.slice(-4)}`;
      ids.push(
        addOp({
          cardId: sender.id,
          emoji: '💸',
          merchant,
          category: 'Переказ',
          amount: -sendAmount,
          date: dateIso,
        }),
      );
    }
    setSentIds(ids);
    setSentAmount(sendAmount);
    setBanner(0);
    setStep('done');
  };

  const cancelPayment = () => {
    buzz(14);
    for (const id of sentIds) removeOp(id);
    setSentIds([]);
    setBanner(0);
    setStep('amount');
  };

  if (!sender) {
    return (
      <div className="fixed inset-0 z-[90] bg-[#101010] fade-in">
        <div className="relative mx-auto h-[100dvh] w-full max-w-[430px] flex flex-col bg-[#101010]">
          <div className="px-4 pt-[calc(8px+var(--safe-top))]">
            <button
              onClick={onBack}
              aria-label="Назад"
              className="w-10 h-10 -ml-2 grid place-items-center text-white active:opacity-60 transition-opacity"
            >
              <Icon name="back" size={26} />
            </button>
          </div>
          <div className="flex-1 grid place-items-center text-[15px] text-white/50">
            Немає карток для переказу
          </div>
        </div>
      </div>
    );
  }

  /* ─────────── ЕКРАН 1: вибір отримувача ─────────── */
  if (step === 'who') {
    const ownChips = visibleCards.filter((c) => c.id !== sender.id);
    return (
      <div className="fixed inset-0 z-[90] bg-[#0b0b0b] fade-in">
        <div className="relative mx-auto h-[100dvh] w-full max-w-[430px] flex flex-col bg-[#0b0b0b] overflow-y-auto no-scrollbar">
          {/* градієнтна шапка */}
          <div style={{ background: HEADER_GRADIENT }} className="pb-6">
            <div className="px-4 pt-[calc(10px+var(--safe-top))] flex items-center">
              <button
                onClick={onBack}
                aria-label="Назад"
                className="w-11 h-11 -ml-2 grid place-items-center text-white active:opacity-60 transition-opacity"
              >
                <Icon name="back" size={28} />
              </button>
              <span className="flex-1" />
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-white"
                aria-hidden
              >
                <rect x="3" y="4" width="18" height="5" rx="1.5" />
                <path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9" />
                <path d="M10 13h4" />
              </svg>
            </div>
            <h1 className="px-6 mt-3 text-[34px] leading-[1.1] font-[700] text-white">
              Переказ на картку
            </h1>
            <div className="px-4 mt-5">
              <div className="flex items-center rounded-[16px] bg-white/[0.16] h-[54px] pl-5 pr-3">
                <input
                  autoFocus
                  inputMode="text"
                  value={formatCardInput(digits)}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Уведіть ім'я, номер картки або телефон"
                  className="flex-1 min-w-0 bg-transparent outline-none text-[16.5px] text-white placeholder:text-white/55"
                />
                <span className="w-10 h-10 grid place-items-center text-white shrink-0">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
                    <circle cx="12" cy="12" r="2.2" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {/* вміст під шапкою */}
          <div className="px-4 pt-4 pb-[calc(20px+var(--safe-bottom))]">
            {/* пошук за номером: Знайдено */}
            {(isCardQuery || phoneMask) && (
              <div className="rounded-[22px] bg-[#1d1d1f] px-4 pt-4 pb-4 fade-in">
                <div className="text-[22px] font-[700] text-white">Знайдено</div>
                {isCardQuery ? (
                  <button
                    onClick={() => pickCardNumber(digits, lookupBankSync(digits))}
                    className="mt-2 w-full flex items-center gap-4 text-left active:opacity-70 transition-opacity"
                  >
                    <PersonAvatar color="#4d9be8" size={56} />
                    <span className="min-w-0">
                      <span className="block text-[19px] font-[500] text-white truncate">
                        {maskCard(digits)}
                      </span>
                      <span className="mt-[2px] block text-[15.5px] text-[#8e8e93] truncate">
                        {lookupBankSync(digits)}
                      </span>
                    </span>
                  </button>
                ) : (
                  phoneMask && (
                    <button
                      onClick={() => pickPhone(digits)}
                      className="mt-2 w-full flex items-center gap-4 text-left active:opacity-70 transition-opacity"
                    >
                      <PersonAvatar color="#4d9be8" size={56} />
                      <span className="min-w-0">
                        <span className="block text-[19px] font-[500] text-white truncate">
                          {phoneMask}
                        </span>
                        <span className="mt-[2px] block text-[15.5px] text-[#8e8e93]">
                          Номер телефону
                        </span>
                      </span>
                    </button>
                  )
                )}
              </div>
            )}

            {/* звичайний режим: групові витрати + чипи + контакти */}
            {!isCardQuery && !phoneMask && (
              <>
                <button className="w-full h-[86px] rounded-[22px] bg-[#1d1d1f] flex items-center gap-4 px-4 text-left active:opacity-80 transition-opacity">
                  <span className="w-[54px] h-[54px] rounded-full bg-[#20c5b6] grid place-items-center shrink-0">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff" aria-hidden>
                      <circle cx="9" cy="9" r="2.6" />
                      <circle cx="15.5" cy="9.5" r="2.2" />
                      <path d="M9 12.6c-2.8 0-4.8 1.5-4.8 3.5V18h9.6v-1.9c0-2-2-3.5-4.8-3.5z" />
                      <path d="M15.5 12.9c-.6 0-1.2.1-1.7.3 1.3.7 2.2 1.8 2.2 3.3V18h3.8v-1.5c0-1.9-1.8-3.6-4.3-3.6z" />
                    </svg>
                  </span>
                  <span className="text-[19px] text-white">Групові витрати</span>
                </button>

                {ownChips.length > 0 && (
                  <>
                    <div className="mx-[-16px] mt-5 mb-5 h-px bg-white/10" />
                    <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4">
                      {ownChips.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => pickOwn(c)}
                          className="shrink-0 h-[86px] rounded-[22px] bg-[#1d1d1f] flex items-center gap-3.5 px-4 active:opacity-80 transition-opacity"
                        >
                          <MBadge color={KIND_CIRCLE[c.kind]} size={48} />
                          <span className="text-[19px] text-white whitespace-nowrap">
                            На мою{' '}
                            {customIds.includes(c.id) ? c.name : KIND_ACC[c.kind]}
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                )}

                <div className="mt-5 rounded-[22px] bg-[#1d1d1f] px-4 pt-4 pb-2">
                  <div className="text-[24px] font-[700] text-white">Контакти</div>
                  {contactList.length === 0 ? (
                    <div className="py-8 text-center text-[15px] text-white/40">
                      Нічого не знайдено
                    </div>
                  ) : (
                    contactList.map((c) => {
                      const fav = favs.includes(c.name);
                      return (
                        <div key={c.name} className="flex items-center h-[74px]">
                          <button
                            onClick={() => pickContact(c.name, c.color)}
                            className="flex-1 min-w-0 flex items-center gap-4 text-left active:opacity-70 transition-opacity"
                          >
                            <PersonAvatar color={c.color} size={52} />
                            <span className="text-[19px] text-white truncate">{c.name}</span>
                          </button>
                          <button
                            onClick={() => toggleFav(c.name)}
                            aria-label={fav ? 'Прибрати з обраних' : 'До обраних'}
                            className="w-11 h-11 grid place-items-center shrink-0 active:opacity-60 transition-opacity"
                          >
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill={fav ? '#ffd645' : 'none'}
                              stroke={fav ? '#ffd645' : 'rgba(255,255,255,0.75)'}
                              strokeWidth="1.7"
                              strokeLinejoin="round"
                              aria-hidden
                            >
                              <path d="M12 3.8l2.5 5.1 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8L12 3.8z" />
                            </svg>
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ─────────── ЕКРАН 2: сума ─────────── */
  if (step === 'amount') {
    const insufficient = sendAmount > balanceOf(sender.id, sender.balance);
    const sendDisabled = sendAmount <= 0;
    const sameCur = cur === sender.currency;
    const rc =
      recipient?.type === 'contact'
        ? recipient.color
        : recipient?.type === 'own'
          ? KIND_CIRCLE[recipient.card.kind]
          : '#4d9be8';
    return (
      <div className="fixed inset-0 z-[90] bg-[#111112] fade-in">
        <div className="relative mx-auto h-[100dvh] w-full max-w-[430px] flex flex-col bg-[#111112]">
          {/* банер «недостатньо коштів» */}
          {banner > 0 && (
            <div className="absolute inset-x-4 top-[calc(10px+var(--safe-top))] z-10">
              <div className="rounded-[16px] bg-[#e8442e] py-[15px] text-center text-[17px] font-[500] text-white fade-in">
                {banner === 1 ? 'Недостатньо коштів' : 'Досі недостатньо коштів'}
              </div>
            </div>
          )}

          <div className="px-4 pt-[calc(10px+var(--safe-top))]">
            <button
              onClick={() => setStep('who')}
              aria-label="Назад"
              className="w-11 h-11 -ml-2 grid place-items-center text-white active:opacity-60 transition-opacity"
            >
              <Icon name="back" size={28} />
            </button>
          </div>

          {/* отримувач */}
          <div className="px-6 mt-1 flex items-center gap-4">
            {recipient?.type === 'own' ? (
              <MBadge color={KIND_CIRCLE[recipient.card.kind]} size={56} />
            ) : recipient?.type === 'contact' ? (
              <PersonAvatar color={recipient.color} size={56} />
            ) : (
              <PersonAvatar color={rc} size={56} />
            )}
            <span className="min-w-0">
              {recipient?.type === 'own' && (
                <>
                  <span className="block text-[20px] font-[600] text-white truncate">
                    {recipientName}
                  </span>
                  <span className="mt-[2px] block text-[16px] text-[#8e8e93] truncate">
                    {recipient.card.number || 'картка'}
                  </span>
                </>
              )}
              {recipient?.type === 'contact' && (
                <span className="block text-[20px] font-[600] text-white truncate">
                  {recipient.name}
                </span>
              )}
              {recipient?.type === 'card' && (
                <>
                  <span className="block text-[20px] font-[600] text-white truncate">
                    {formatCardInput(recipient.digits)}
                  </span>
                  <span className="mt-[2px] block text-[16px] text-[#8e8e93] truncate">
                    {recipient.bank}
                  </span>
                </>
              )}
              {recipient?.type === 'phone' && (
                <>
                  <span className="block text-[20px] font-[600] text-white truncate">
                    {asPhone(recipient.digits)}
                  </span>
                  <span className="mt-[2px] block text-[16px] text-[#8e8e93]">Номер телефону</span>
                </>
              )}
            </span>
          </div>

          {/* курс + сума */}
          <div className="flex-1 flex flex-col items-center justify-center px-4">
            <button
              onClick={() => {
                buzz(8);
                setCur((c) => (c === 'UAH' ? 'USD' : c === 'USD' ? 'EUR' : 'UAH'));
              }}
              className="h-[46px] rounded-full bg-[#1f1f22] flex items-center gap-2 px-3 active:opacity-80 transition-opacity"
            >
              <span className="w-7 h-7 rounded-full bg-[#3a3a3e] grid place-items-center text-white text-[14px] font-[600]">
                {cur === 'UAH' ? '₴' : cur === 'USD' ? '$' : '€'}
              </span>
              {sameCur ? (
                <span className="text-[16px] text-white">
                  {cur === 'UAH' ? 'Гривня' : cur === 'USD' ? 'Долар' : 'Євро'}
                </span>
              ) : (
                <span className="text-[16px] text-white num">
                  {fmtDot(rateToSender(cur), '').trim()} {curSymbol(sender.currency)}
                </span>
              )}
              <Icon name="chevronDown" size={14} className="text-white/60" />
            </button>
            <div className="mt-6 flex items-start text-white font-[600] num leading-none">
              <span className="text-[64px]">{displayRaw(raw)}</span>
              {cur === 'UAH' ? (
                <MaskIcon name="hryvnia" size={44} className="ml-[6px] mt-[10px]" />
              ) : (
                <span className="text-[52px] ml-[6px] mt-[4px]">
                  {cur === 'USD' ? '$' : '€'}
                </span>
              )}
            </div>
            <div className="mt-5 text-[17px] text-white/50">Немає комісії</div>
          </div>

          {/* дата + надіслати */}
          <div className="px-4 pb-3 flex items-center gap-3">
            <button
              onClick={() => setShowDate((v) => !v)}
              aria-label="Дата переказу"
              className={`w-[76px] h-[64px] rounded-[20px] grid place-items-center shrink-0 active:opacity-80 transition-all ${
                date
                  ? 'text-white'
                  : 'bg-[#1d1d1f] text-white/55'
              }`}
              style={
                date
                  ? { background: 'linear-gradient(135deg,#8a12ff 0%,#4b3cff 55%,#00e0c6 100%)' }
                  : undefined
              }
            >
              <span className="relative">
                <Icon name="calendar" size={26} />
                {date && (
                  <span className="absolute -bottom-[7px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/35 px-1.5 text-[9px] leading-[13px] text-white">
                    {dateLabel(date)}
                  </span>
                )}
              </span>
            </button>
            <button
              onClick={doSend}
              disabled={sendDisabled}
              className={`flex-1 h-[64px] rounded-[24px] text-[20px] font-[600] transition-all active:opacity-80 ${
                sendDisabled
                  ? 'bg-[#2a2a2c] text-white/35'
                  : insufficient
                    ? 'bg-[#f5483d] text-white'
                    : 'bg-white text-[#101010]'
              }`}
            >
              Надіслати
            </button>
          </div>
          {showDate && (
            <div className="px-4 pb-3 flex items-center gap-2 fade-in">
              <input
                type="datetime-local"
                value={date ? toLocalInput(new Date(date)) : ''}
                onChange={(e) => {
                  if (!e.target.value) return;
                  setDate(fromLocalInput(e.target.value));
                }}
                className="flex-1 h-12 rounded-[16px] bg-white/10 px-4 outline-none text-[15.5px] text-white [color-scheme:dark]"
                style={{ colorScheme: 'dark' }}
              />
              <button
                onClick={() => {
                  setDate('');
                  setShowDate(false);
                }}
                className="h-12 rounded-[16px] bg-white/10 px-4 text-[14px] text-white/80 active:opacity-70 transition-opacity"
              >
                Зараз
              </button>
            </div>
          )}

          <CalcKeyboard onDigit={pressDigit} onComma={pressComma} onBack={pressBack} />
        </div>
      </div>
    );
  }

  /* ─────────── ЕКРАН 3: платіж надіслано ─────────── */
  const amtText = `${fmtDot(parsedAmount, '').trim()} ${curSymbol(cur)}`;
  const recipientLine =
    recipient?.type === 'own' ? (
      <>
        {'на вашу '}
        <b className="font-[600]">{recipientAcc}</b>
        {' картку'}
      </>
    ) : recipient?.type === 'contact' ? (
      <>
        {'для '}
        <b className="font-[600]">{recipient.name}</b>
      </>
    ) : recipient?.type === 'card' ? (
      <>
        {'на картку '}
        <b className="font-[600]">{maskCard(recipient.digits)}</b>
      </>
    ) : (
      <>
        {'на '}
        <b className="font-[600]">{asPhone(recipient?.digits ?? '') ?? 'номер'}</b>
      </>
    );
  const miniColor =
    recipient?.type === 'own'
      ? { black: '#14151f', white: '#e9e9ee', navy: '#2b1a4e', usd: '#12414d', kid: '#2a4894', jar: '#1e5c45', cashback: '#541d92' }[recipient.card.kind]
      : recipient?.type === 'contact'
        ? recipient.color
        : '#3a3a3e';

  return (
    <div className="fixed inset-0 z-[90] bg-[#0c0c0c] fade-in">
      <div className="relative mx-auto h-[100dvh] w-full max-w-[430px] flex flex-col bg-[#0c0c0c]">
        <div className="pt-[calc(16px+var(--safe-top))]" />
        <div className="flex-1 flex flex-col items-center px-6">
          <div className="mt-[6vh]">
            <Avatar size={190} textClassName="text-[64px]" fontClassName="font-semibold" />
          </div>
          <h1 className="mt-9 text-[34px] leading-[1.15] font-[600] text-white text-center">
            Платіж надіслано
          </h1>
          <div className="mt-8 flex items-center gap-4 max-w-full">
            <MiniCard color={miniColor} />
            <span className="text-[19px] text-white leading-[26px]">
              <b className="font-[700]">{amtText}</b> {recipientLine}
            </span>
          </div>
        </div>
        <div className="px-4 pb-[calc(22px+var(--safe-bottom))] flex flex-col items-center">
          <button
            onClick={cancelPayment}
            className="mb-4 text-[20px] font-[500] text-[#f5483d] active:opacity-60 transition-opacity"
          >
            Скасувати платіж
          </button>
          <button
            onClick={() => {
              buzz(14);
              onBack();
            }}
            className="w-full h-[64px] rounded-[24px] bg-[#f5483d] text-white text-[20px] font-[600] active:opacity-80 transition-opacity"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
}

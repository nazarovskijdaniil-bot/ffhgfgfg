import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { TXS, USER, MERCHANT_LOGO, MERCHANT_GLYPH } from '../data/mock';
import type { Card } from '../data/types';
import { curSymbol, fmtDot } from '../lib/format';
import { useToast, type Screen } from '../state';
import { useBank } from '../bank';
import { CardTile } from '../components/CardVisual';
import { Icon, type IconName } from '../components/Icon';
import { MaskIcon } from '../components/MaskIcon';
import { ProfileSheet } from '../components/ProfileSheet';
import { HomeHeader } from '../components/HomeHeader';

const ACT_IMGS: Record<string, string> = {
  transfer: 'img/mono/ic-act-transfer.webp',
  iban: 'img/mono/ic-act-iban.webp',
  euro: 'img/mono/ic-act-euro.webp',
  dollar: 'img/mono/ic-act-dollar.webp',
  other: 'img/mono/ic-act-other.webp',
};

/* ── категорії маркету: у світлій темі частина фото має тьмяний студійний фон,
   тому для них малюємо плоскі векторні іконки на світлій плитці ── */
const LIGHT_PHOTO_CATS = new Set(['cat-phone.webp', 'cat-laptops.webp']);
const LIGHT_SVG_CATS = new Set([
  'cat-appliances.webp',
  'cat-power.webp',
  'cat-sport.webp',
  'cat-tv.webp',
  'cat-tires.webp',
]);
const LIGHT_SVG_TILES = new Set(['ic-receipts.webp', 'ic-tariffs.webp']);

function LightArt({ img }: { img: string }) {
  if (img === 'cat-appliances.webp') {
    // пральна машина
    return (
      <svg width="42" height="42" viewBox="0 0 48 48" aria-hidden>
        <rect x="11" y="6" width="26" height="36" rx="5" fill="#e2e7f0" stroke="#c6cdd9" strokeWidth="1.6" />
        <path d="M11 15h26" stroke="#c6cdd9" strokeWidth="1.6" />
        <circle cx="17.5" cy="10.5" r="1.9" fill="#8b93a3" />
        <rect x="22" y="9" width="11" height="3.2" rx="1.6" fill="#aab2c2" />
        <circle cx="24" cy="28" r="9.6" fill="#c9d2e0" />
        <circle cx="24" cy="28" r="6.6" fill="#3f8cff" />
        <path d="M19 29.5c1.8-2 3.6-2 5 0s3.2 2 5 0" stroke="#fff" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (img === 'cat-power.webp') {
    // зарядна станція
    return (
      <svg width="42" height="42" viewBox="0 0 48 48" aria-hidden>
        <rect x="19" y="4" width="10" height="5" rx="2.5" fill="#8b93a3" />
        <rect x="13" y="8" width="22" height="34" rx="4.5" fill="#39404d" />
        <rect x="16" y="13" width="10" height="7" rx="1.6" fill="#1fc8c6" />
        <circle cx="30.5" cy="16.5" r="2.1" fill="#f4c531" />
        <rect x="16" y="24" width="16" height="3.4" rx="1.7" fill="#59616e" />
        <circle cx="19" cy="34" r="1.7" fill="#f4c531" />
        <circle cx="24" cy="34" r="1.7" fill="#d7dbe2" />
        <circle cx="29" cy="34" r="1.7" fill="#d7dbe2" />
      </svg>
    );
  }
  if (img === 'cat-sport.webp') {
    // бігова доріжка
    return (
      <svg width="42" height="42" viewBox="0 0 48 48" aria-hidden>
        <rect x="8" y="33" width="30" height="6" rx="3" fill="#39404d" />
        <rect x="10" y="31.4" width="26" height="2.2" rx="1.1" fill="#59616e" />
        <path d="M34 31V17a4 4 0 0 0-4-4h-6" stroke="#8b93a3" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <rect x="17" y="8" width="9" height="6" rx="2" fill="#3f8cff" />
        <circle cx="12" cy="36" r="3" fill="#59616e" />
        <circle cx="34.5" cy="36" r="3" fill="#59616e" />
      </svg>
    );
  }
  if (img === 'cat-tv.webp') {
    // телевізор
    return (
      <svg width="42" height="42" viewBox="0 0 48 48" aria-hidden>
        <rect x="6" y="9" width="36" height="23" rx="3" fill="#232a33" />
        <rect x="8.5" y="11.5" width="31" height="18" rx="1.6" fill="#3f8cff" />
        <circle cx="31" cy="17.5" r="2.6" fill="#ffe9a8" />
        <path d="M8.5 29.5l9.5-10 6 6.5 5.5-6.5 10 10z" fill="#2aa8a0" />
        <rect x="20" y="34" width="8" height="4.5" fill="#59616e" />
        <rect x="13" y="38.5" width="22" height="2.6" rx="1.3" fill="#8b93a3" />
      </svg>
    );
  }
  if (img === 'cat-tires.webp') {
    // шина + аптечка
    return (
      <svg width="42" height="42" viewBox="0 0 48 48" aria-hidden>
        <circle cx="21" cy="25" r="13.5" fill="#2b2f36" />
        <circle cx="21" cy="25" r="9" fill="#d7dbe2" />
        <circle cx="21" cy="25" r="3.2" fill="#8b93a3" />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle
            key={a}
            cx={21 + 6.2 * Math.cos((a * Math.PI) / 180)}
            cy={25 + 6.2 * Math.sin((a * Math.PI) / 180)}
            r="1.5"
            fill="#8b93a3"
          />
        ))}
        <rect x="30" y="29" width="13" height="11" rx="2.6" fill="#e8442e" />
        <path d="M36.5 31.8v5.4M33.8 34.5h5.4" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    );
  }
  if (img === 'ic-receipts.webp') {
    // виписки
    return (
      <svg width="22" height="24" viewBox="0 0 24 24" aria-hidden>
        <rect x="3.5" y="2" width="17" height="20" rx="4.5" fill="#f43f7f" />
        <path d="M7.5 8h9M7.5 12h9M7.5 16h5.5" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }
  if (img === 'ic-tariffs.webp') {
    // умови і тарифи
    return (
      <svg width="22" height="24" viewBox="0 0 24 24" aria-hidden>
        <rect x="3.5" y="2" width="17" height="20" rx="4.5" fill="#31c859" />
        <path d="M7.5 7.5h9M7.5 11.5h5" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
        <circle cx="15.5" cy="16" r="3.4" fill="#fff" />
        <circle cx="14.4" cy="15" r="0.95" fill="#31c859" />
        <circle cx="16.6" cy="17.1" r="0.95" fill="#31c859" />
        <path d="M14.2 17.3l2.6-2.6" stroke="#31c859" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  return null;
}

const CATEGORIES = [
  { img: 'cat-phone.webp', label: 'Смартфони та\nгаджети' },
  { img: 'cat-appliances.webp', label: 'Побутова\nтехніка' },
  { img: 'cat-power.webp', label: 'Електро-\nживлення' },
  { img: 'cat-sport.webp', label: 'Спорт та\nтренажери' },
  { img: 'cat-laptops.webp', label: "Ноутбуки та\nкомп'ютери" },
  { img: 'cat-tv.webp', label: 'ТВ, Аудіо та\nФото' },
  { img: 'cat-tires.webp', label: 'Шини та\nавтовари' },
];

const PRODUCTS = [
  {
    img: 'prod-iphone1.webp',
    name: 'Смартфон Apple iPhone 18 Pro 512 GB…',
    price: 90_999,
    per10: 9_100,
    colors: ['#4d222c', '#9aa9c5', '#d7d5da', '#2d2e33'],
  },
  {
    img: 'prod-iphone2.webp',
    name: 'Смартфон Apple iPhone 18 Pro Max 25…',
    price: 84_999,
    per10: 8_500,
    colors: ['#4d222c', '#9aa9c5', '#d7d5da', '#2d2e33'],
  },
  {
    img: 'prod-power-visible.webp',
    name: 'Зарядна станція EnerGen 2000, домашня…',
    price: 69_999,
    per10: 7_000,
    colors: ['#3d3d45', '#8d8f96', '#d2d2d6', '#25262b'],
    partial: true,
  },
];

interface Rates {
  usd: { buy: number; sell: number };
  eur: { buy: number; sell: number };
}

/** Резервні курси, якщо API недоступне і немає збереженого кеша */
const FALLBACK_RATES: Rates = {
  usd: { buy: 45.43, sell: 45.83 },
  eur: { buy: 50.25, sell: 50.95 },
};

const RATES_KEY = 'mono-rates-v1';
/** Свіжість успішно завантажених курсів */
const RATES_TTL = 5 * 60_000;
/** Мінімальний інтервал між спробами (у API ліміт ~1 запит/хв) */
const RATES_RETRY = 60_000;
let lastRatesAttempt = 0;

function loadRates(): { rates: Rates; ts: number } {
  try {
    const raw = localStorage.getItem(RATES_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Rates & { ts: number }> | null;
      const ok = (v: unknown): v is { buy: number; sell: number } =>
        !!v &&
        typeof (v as { buy?: unknown }).buy === 'number' &&
        typeof (v as { sell?: unknown }).sell === 'number';
      if (ok(p?.usd) && ok(p?.eur)) {
        return {
          rates: { usd: p.usd, eur: p.eur },
          ts: typeof p?.ts === 'number' ? p.ts : 0,
        };
      }
    }
  } catch {
    /* ignore */
  }
  return { rates: FALLBACK_RATES, ts: 0 };
}

function saveRates(next: Rates) {
  try {
    localStorage.setItem(RATES_KEY, JSON.stringify({ ...next, ts: Date.now() }));
  } catch {
    /* ignore */
  }
}

/** Загружает курсы; force — игнорировать TTL/лимит (для pull-to-refresh) */
function fetchRates(force = false): Promise<Rates | null> {
  const now = Date.now();
  if (!force && (now - loadRates().ts < RATES_TTL || now - lastRatesAttempt < RATES_RETRY)) {
    return Promise.resolve(null);
  }
  lastRatesAttempt = now;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  return fetch('https://api.monobank.ua/bank/currency', { signal: ctrl.signal })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then((data: unknown) => {
      if (!Array.isArray(data)) return null;
      const pick = (code: number): { buy: number; sell: number } | null => {
        const row = (data as Array<Record<string, unknown>>).find(
          (x) => x && x.currencyCodeA === code && x.currencyCodeB === 980,
        );
        const buy = row?.rateBuy;
        const sell = row?.rateSell;
        return typeof buy === 'number' && typeof sell === 'number' && buy > 0 && sell > 0
          ? { buy, sell }
          : null;
      };
      const usd = pick(840);
      const eur = pick(978);
      if (!usd && !eur) return null;
      const prev = loadRates().rates;
      const next: Rates = { usd: usd ?? prev.usd, eur: eur ?? prev.eur };
      saveRates(next);
      return next;
    })
    .catch(() => null)
    .finally(() => clearTimeout(timer));
}

function ratePair(r: { buy: number; sell: number }): string {
  return `${r.buy.toFixed(2)} / ${r.sell.toFixed(2)}`;
}

export function HomeCards({
  onOpenCard,
  go,
  dark,
}: {
  onOpenCard: (id: string) => void;
  go: (s: Screen, cardId?: string) => void;
  dark: boolean;
}) {
  const toast = useToast();
  const { visibleCards, balanceOf, opsFor } = useBank();
  const [sel, setSel] = useState(0);
  const [allOpen, setAllOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [rates, setRates] = useState<Rates>(() => loadRates().rates);

  // актуальні курси USD/EUR → UAH з публічного API monobank
  useEffect(() => {
    let alive = true;
    fetchRates().then((next) => {
      if (alive && next) setRates(next);
    });
    return () => {
      alive = false;
    };
  }, []);

  const ordered = useMemo(
    () => visibleCards.filter((c) => c.kind !== 'jar'),
    [visibleCards],
  );
  const safeSel = Math.min(sel, Math.max(0, ordered.length - 1));
  const baseCard = ordered[safeSel] ?? visibleCards[0] ?? null;
  const card: Card | null = baseCard
    ? { ...baseCard, balance: balanceOf(baseCard.id, baseCard.balance) }
    : null;
  const s = card ? curSymbol(card.currency) : '₴';
  const items = useMemo(
    () =>
      card
        ? [...opsFor(card.id), ...TXS.filter((t) => t.cardId === card.id)]
            .sort((a, b) => +new Date(b.date) - +new Date(a.date))
            .slice(0, 3)
        : [],
    [opsFor, card?.id],
  );

  useEffect(() => {
    if (sel > ordered.length - 1) setSel(Math.max(0, ordered.length - 1));
  }, [ordered.length, sel]);

  useEffect(() => {
    if (!allOpen) return;
    const f = (e: KeyboardEvent) => e.key === 'Escape' && setAllOpen(false);
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [allOpen]);

  const [swipeX, setSwipeX] = useState<number | null>(null);

  /* --- pull-to-refresh: ракета вилітає з-за панелі «Операції» і летить угору --- */
  const PTR_MAX = 132; // максимальна дистанція тягнення, px
  const PTR_THRESHOLD = 72; // поріг запуску оновлення
  const ROCKET_TRACK = 0.55; // ракета спускається слідом за шторкою на 55% її ходу
  const [pull, setPull] = useState(0);
  const [ptrPhase, setPtrPhase] = useState<'idle' | 'launching' | 'refreshing' | 'done'>('idle');
  const ptrStart = useRef<number | null>(null);
  const ptrStartX = useRef<number>(0);
  const ptrLast = useRef<number>(0);
  const pullRef = useRef(0);
  const phaseRef = useRef<'idle' | 'launching' | 'refreshing' | 'done'>('idle');
  const ptrMouse = useRef(false);
  const suppressClick = useRef(0); // timestamp до якого гасимо кліки після пулла
  const [panelSnap, setPanelSnap] = useState(false);
  /** тяга, зафіксована на момент відпускання (для старту польоту ракети) */
  const [pullFrozen, setPullFrozen] = useState(0);
  const rocketRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    pullRef.current = pull;
  }, [pull]);
  useEffect(() => {
    phaseRef.current = ptrPhase;
  }, [ptrPhase]);
  /** на запуску рахуємо, скільки ракеті летіти до самого верху екрана (по її фактичному положенню) */
  useLayoutEffect(() => {
    if (ptrPhase !== 'launching') return;
    const el = rocketRef.current;
    const img = el?.firstElementChild as HTMLElement | null;
    if (!el || !img) return;
    const top = img.getBoundingClientRect().top;
    const from = parseFloat(el.style.getPropertyValue('--rocket-from')) || 0;
    // полёт: подняться на (текущий top + запас 90px) относительно стартовой точки
    el.style.setProperty('--rocket-to', `${(from - top - 90).toFixed(1)}px`);
  }, [ptrPhase]);

  // вібрація (если поддерживается)
  const buzz = (pattern: number | number[]) => {
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch {
      /* ignore */
    }
  };

  /** запуск оновлення після успішного пулла */
  const startRefresh = () => {
    suppressClick.current = Date.now() + 600;
    buzz(24);
    setPtrPhase('launching');
    // ракета летить угору 650мс (rocket-launch до верху), потім спіннер + оновлення
    setTimeout(() => {
      setPtrPhase('refreshing');
      const minSpin = new Promise((r) => setTimeout(r, 700));
      Promise.all([fetchRates(true), minSpin]).then(([next]) => {
        if (next) setRates(next);
        setPtrPhase('done');
        setTimeout(() => {
          setPtrPhase('idle');
          setPullFrozen(0);
        }, 550);
      });
    }, 700);
  };

  const onPtrStart = (e: TouchEvent) => {
    ptrMouse.current = false;
    if (phaseRef.current !== 'idle') return;
    if (window.scrollY > 2) return;
    if (e.touches.length !== 1) return;
    ptrStart.current = e.touches[0].clientY;
    ptrStartX.current = e.touches[0].clientX;
    ptrLast.current = 0;
  };

  /** non-passive: preventDefault тримає жест за нами, поки тягнемо вниз з верху */
  const onPtrTouchMove = (e: TouchEvent) => {
    if (ptrStart.current === null || ptrMouse.current) return;
    const y = e.touches[0].clientY;
    const dy = y - (ptrStart.current ?? y);
    const dx = Math.abs(e.touches[0].clientX - (ptrStartX.current ?? 0));
    if (window.scrollY > 2) {
      ptrStart.current = null;
      ptrLast.current = 0;
      if (pullRef.current !== 0) setPull(0);
      return;
    }
    // горизонтальний жест (свайп каруселі) — не наш
    if (dx > dy + 8) {
      ptrStart.current = null;
      ptrLast.current = 0;
      if (pullRef.current !== 0) setPull(0);
      return;
    }
    if (dy <= 4) {
      // повернув шторку назад — тяга скасовується
      ptrLast.current = 0;
      if (pullRef.current !== 0) setPull(0);
      return;
    }
    // жест наш: блокуємо скрол/elastic, інакше браузер пошле touchcancel
    e.preventDefault();
    ptrLast.current = dy;
    const damped = Math.min(PTR_MAX, Math.max(0, (dy - 6) * 0.55));
    setPull(damped);
  };

  const onPtrEnd = () => {
    if (ptrStart.current === null) return;
    const wasMouse = ptrMouse.current;
    ptrStart.current = null;
    if (phaseRef.current !== 'idle') return;
    const rawDy = Math.max(0, ptrLast.current - 6);
    const p = Math.min(PTR_MAX, rawDy * 0.55);
    // 1) включаємо transition на поточній позиції (рендер із тягою)
    setPanelSnap(true);
    setPullFrozen(p);
    // 2) через кадр відпускаємо — панель пружно повертається, ракета вилітає
    setTimeout(() => {
      setPull(0);
      setTimeout(() => setPanelSnap(false), 480);
      if (p < PTR_THRESHOLD) {
        setTimeout(() => setPullFrozen(0), 480);
        return;
      }
      void wasMouse;
      startRefresh();
    }, 26);
  };

  /* --- мишка (десктоп-тест): тягнути вниз лівою кнопкою --- */
  const onMouseDown = (e: MouseEvent) => {
    if (e.button !== 0) return;
    if (phaseRef.current !== 'idle') return;
    const sc = document.scrollingElement;
    if (sc && sc.scrollTop > 2) return;
    ptrMouse.current = true;
    ptrStart.current = e.clientY;
    ptrLast.current = 0;
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!ptrMouse.current || ptrStart.current === null) return;
    const dy = e.clientY - ptrStart.current;
    if (dy <= 4) {
      // повернули шторку назад — тяга скасовується
      ptrLast.current = 0;
      if (pullRef.current !== 0) setPull(0);
      return;
    }
    ptrLast.current = dy;
    const damped = Math.min(PTR_MAX, Math.max(0, (dy - 6) * 0.55));
    setPull(damped);
  };

  /** гасимо клік, якщо щойно запустили оновлення пуллом */
  const onClickCapture = (e: MouseEvent) => {
    if (Date.now() < suppressClick.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  useEffect(() => {
    window.addEventListener('touchstart', onPtrStart, { passive: true });
    window.addEventListener('touchmove', onPtrTouchMove, { passive: false });
    window.addEventListener('touchend', onPtrEnd, { passive: true });
    window.addEventListener('touchcancel', onPtrEnd, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseup', onPtrEnd, { passive: true });
    window.addEventListener('click', onClickCapture, { capture: true });
    return () => {
      window.removeEventListener('touchstart', onPtrStart);
      window.removeEventListener('touchmove', onPtrTouchMove);
      window.removeEventListener('touchend', onPtrEnd);
      window.removeEventListener('touchcancel', onPtrEnd);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onPtrEnd);
      window.removeEventListener('click', onClickCapture, { capture: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!card) {
    // не може статись: ФОП-панель не дає сховати всі картки
    return null;
  }

  const balanceStr = hidden ? '••••' : fmtDot(card.balance, s);
  const balanceNum = hidden ? '••••' : fmtDot(card.balance, '').trim();

  const DARK_GRADIENTS: Record<string, string> = {
    white:
      'linear-gradient(180deg,#240f2f 0%,#281239 6%,#2e1646 10%,#331a53 14%,#381d60 18%,#362365 25%,#2d2763 35%,#232d62 45%,#1e264b 55%,#181c35 65%,#15151d 75%,#121212 88%)',
    black:
      'linear-gradient(180deg,#0b0d40 0%,#0d1047 3%,#0f144b 6%,#101a4e 8%,#111b50 10%,#121e52 12%,#132055 14%,#142458 16%,#16265a 18%,#18275e 20%,#14285b 24%,#132759 30%,#122658 34%,#112759 38%,#0f2556 42%,#0b2048 47%,#0f2149 51%,#0d2040 55%,#0f1f39 59%,#101b31 63%,#111a2b 67%,#101624 71%,#11141b 75%,#11141b 79%,#121318 81%,#121212 84%)',
    navy:
      'linear-gradient(180deg,#1d052d 0%,#2b0a39 6%,#360e43 10%,#441250 14%,#52175b 18%,#571a5f 25%,#541b5f 35%,#4e1b5b 45%,#3d1945 55%,#2d1632 65%,#1a121d 75%,#121212 88%)',
    cashback:
      'linear-gradient(180deg,#170748 0%,#240c58 6%,#321168 10%,#3c1778 14%,#4a1c88 18%,#541d92 25%,#581f94 35%,#5a1891 45%,#46196f 55%,#311648 65%,#1f1327 75%,#121212 88%)',
    usd: 'linear-gradient(180deg,#0a262c 0%,#0d333b 5%,#0f3e47 9%,#114852 13%,#13515c 17%,#155964 22%,#155e6a 27%,#146166 33%,#125f60 39%,#105a57 45%,#0e504e 51%,#0d4544 57%,#0c3a3a 63%,#0b302f 69%,#0c2827 75%,#0e2322 81%,#101e1d 87%,#121212 93%)',
    jar: 'linear-gradient(180deg,#1e5c45 0%,#17513f 40%,#0f3a2e 75%,#121212 88%)',
  };

  const LIGHT_GRADIENTS: Record<string, string> = {
    white:
      'linear-gradient(180deg,#4a255a 0%,#532c6d 4%,#59337e 7%,#613992 10%,#6a40a4 13%,#6548b2 18%,#5651b8 25%,#465bc2 32%,#7383d0 39%,#9fabde 46%,#ccd2ea 52%,#e5e8f1 58%,#ffffff 66%)',
    black:
      'linear-gradient(180deg,#171c70 0%,#181e72 3%,#1d2578 6%,#1d287a 8%,#1d2c7d 10%,#1f3080 12%,#203282 14%,#233685 16%,#233887 18%,#233d8a 20%,#253f8c 22%,#26418e 24%,#27428f 26%,#294692 28%,#2a4894 30%,#2b4b96 34%,#2e4e99 38%,#31519c 40%,#32529d 42%,#3a5b98 47%,#4666a3 49%,#5474b1 51%,#5d7cb5 53%,#6683bb 55%,#728cbf 57%,#7c94c4 59%,#859cc7 61%,#8ea4cd 63%,#99abcf 65%,#a4b4d5 67%,#adbcdb 69%,#b5c3dd 71%,#c0cbe1 73%,#cad2e5 75%,#d3daea 77%,#e0e2ee 79%,#e5e7f3 81%,#e5e8f1 84%,#f2f4f8 86%,#ffffff 89%)',
    navy:
      'linear-gradient(180deg,#290b45 0%,#3d1355 4%,#511d68 7%,#662579 10%,#7a2f8a 13%,#8a3998 18%,#9146a1 25%,#9550a5 32%,#af7dbf 39%,#c3a8d4 46%,#d7d2e8 52%,#e5e8f1 58%,#ffffff 66%)',
    cashback:
      'linear-gradient(180deg,#28116d 0%,#381684 4%,#461c97 7%,#5722ab 10%,#6827c1 13%,#772ccf 18%,#8235d3 25%,#8c39d6 32%,#a76ce2 39%,#bf9de7 46%,#d7ccee 52%,#e5e8f1 58%,#ffffff 66%)',
    usd: 'linear-gradient(180deg,#0e3a42 0%,#115059 4%,#156872 8%,#1b8189 12%,#27959b 16%,#3aa7aa 22%,#5fb8b8 30%,#8ecac7 38%,#b8dcd8 46%,#d9e9e5 54%,#eff3f0 60%,#ffffff 68%)',
    jar:
      'linear-gradient(180deg,#0f3a2e 0%,#1e5c45 12%,#2f8a6a 30%,#6bb89a 46%,#a8d8c4 58%,#d9eee5 68%,#ffffff 78%)',
  };

  const gradients = dark ? DARK_GRADIENTS : LIGHT_GRADIENTS;
  const [prevKind, setPrevKind] = useState(baseCard?.kind ?? 'white');

  useEffect(() => {
    if (!baseCard || prevKind === baseCard.kind) return;
    const t = setTimeout(() => setPrevKind(baseCard.kind), 380);
    return () => clearTimeout(t);
  }, [baseCard?.kind, prevKind]);

  const th = {
    page: dark ? '#121212' : '#ffffff',
    card: dark ? 'bg-[#272727]' : 'bg-[#f7f8fa] ring-1 ring-black/[0.03]',
    text: dark ? 'text-white' : 'text-[#16181d]',
    sub: dark ? 'text-[#aeaeae]' : 'text-[#8e9297]',
    tile: dark ? 'bg-[#343434]' : 'bg-[#eef0f5]',
    line: dark ? 'bg-white/20' : 'bg-black/10',
    chip: 'bg-black/20 text-white',
  };
  const bigFont = balanceStr.length > 11 ? 'text-[40px]' : 'text-[47px]';
  const hryvniaSize = balanceStr.length > 11 ? 29 : 34;
  const buyAction =
    card.currency === 'EUR'
      ? { key: 'euro', label: 'Купити\nєвро' }
      : card.currency === 'USD'
        ? { key: 'dollar', label: 'Купити\nдолари' }
        : null;
  const actions: { key: string; label: string }[] = [
    { key: 'transfer', label: 'Переказати\nна картку' },
    { key: 'iban', label: 'Платіж\nза IBAN' },
    ...(buyAction ? [buyAction] : []),
    { key: 'other', label: 'Інші\nплатежі' },
  ];

  return (
    <div
      className="relative min-h-screen flex flex-col"
      style={{ background: th.page }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[100dvh]"
        style={{ background: gradients[card.kind] }}
      />
      {prevKind !== card.kind && (
        <div
          key={prevKind}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[100dvh] gradient-fade-out"
          style={{ background: gradients[prevKind] }}
        />
      )}
      <div className="relative mx-auto w-full max-w-[430px] pb-[138.5px]">
        {/* спінер оновлення: виїжджає з-за верхнього краю, після завершення — ховається назад угору */}
        {(ptrPhase === 'refreshing' || ptrPhase === 'done') && (
          <div
            className={`pointer-events-none absolute left-1/2 top-[calc(96px+var(--safe-top))] z-[3] ${
              ptrPhase === 'done' ? 'spin-out' : 'spin-in'
            }`}
          >
            <img
              src="img/mono/pull-spin.png"
              alt=""
              draggable={false}
              className="w-[34px] h-[34px] object-contain animate-spin"
            />
          </div>
        )}
        <HomeHeader
          onProfile={() => setProfileOpen(true)}
          onTelegram={() => {}}
          onGift={() => {}}
          onCat={() => {}}
          onChart={() => setHidden((v) => !v)}
        />

        {/* Баланс */}
        <div className="mt-[118px] flex items-center justify-center gap-3 px-4">
          <button
            onClick={() => {}}
            aria-label="Поповнити"
            className="w-8 h-8 rounded-full grid place-items-center active:scale-95 transition-transform shrink-0"
          >
            <img
              src="img/mono/ic-add.webp"
              alt=""
              draggable={false}
              className="w-8 h-8 object-contain"
            />
          </button>
          <span className={`font-balance font-[700] text-white leading-none whitespace-nowrap ${bigFont}`}>
            {balanceNum}
            {s === '₴' ? (
              <MaskIcon name="hryvnia" size={hryvniaSize} className="ml-[12px]" />
            ) : (
              ` ${s}`
            )}
          </span>
        </div>

        {/* 3D-карусель */}
        <div
          className="relative mt-2 h-[192px] overflow-x-clip"
          onTouchStart={(e) => setSwipeX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (swipeX === null) return;
            const dx = e.changedTouches[0].clientX - swipeX;
            setSwipeX(null);
            if (Math.abs(dx) < 40) return;
            setSel((v) => Math.min(ordered.length - 1, Math.max(0, v + (dx < 0 ? 1 : -1))));
          }}
        >
          <div className="absolute inset-0 [perspective:430px]">
            {/* мягкая тень под активной карткой */}
            <div className="absolute left-1/2 top-[143px] h-[48px] w-[292px] -translate-x-1/2 rounded-[50%] bg-[#150d26]/50 blur-[16px]" />
            {ordered.map((c, i) => {
              const d = i - sel;
              if (Math.abs(d) > 1) return null;
              const t =
                d === 0
                  ? 'rotateX(47deg)'
                  : `translate3d(${d * 446}px, 40px, -260px) rotateY(${d > 0 ? 20 : -20}deg) rotateX(47deg)`;
              const eff: Card = { ...c, balance: balanceOf(c.id, c.balance) };
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    if (d !== 0) setSel(i);
                    else if (c.kind === 'jar') setAllOpen(true);
                    else onOpenCard(c.id);
                  }}
                  className={`absolute left-1/2 w-[314px] transition-all duration-300 ${
                    d === 0 ? 'top-[42px] z-[2] active:scale-[0.985]' : 'top-[42px] z-[1]'
                  }`}
                  style={{ marginLeft: '-157px', transform: t }}
                >
                  <div
                    style={{
                      width: 272,
                      margin: '0 auto',
                      transform: 'scale(1.154)',
                      transformOrigin: 'center center',
                    }}
                  >
                    <CardTile card={eff} plain={d !== 0} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Усі картки */}
        <div className="flex justify-center mt-3">
          <button
            onClick={() => setAllOpen(true)}
            className={`flex items-center gap-2 backdrop-blur rounded-full px-4 py-2 text-[15px] font-medium active:scale-[0.97] transition-transform ${th.chip}`}
          >
            <MaskIcon name="cards" size={18} />
            Усі картки
          </button>
        </div>

        {/* Быстрые действия — тёмные круги */}
        <div
          className={`mt-6 px-4 grid gap-3 ${actions.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}
        >
          {actions.map((a) => (
            <button
              key={a.key}
              onClick={() => {
                buzz(14);
                if (a.key === 'transfer') go('transferCard', card.id);
              }}
              className="flex flex-col items-center gap-3 active:scale-[0.95] transition-transform"
            >
              <img
                src={ACT_IMGS[a.key]}
                alt=""
                draggable={false}
                className="w-[62px] h-[62px] object-contain"
              />
              <span
                className={`text-[15px] leading-[1.25] font-normal text-center whitespace-pre-line opacity-80 ${
                  dark ? 'text-white/95' : 'text-[#16181d]'
                }`}
              >
                {a.label}
              </span>
            </button>
          ))}
        </div>

        {/* ── операции ── шторка тянется вниз, ракета выныривает из-за её верхней кромки */}
        <div className="relative mt-[13.3px]">
          {((pull > 0 && ptrPhase === 'idle') || ptrPhase === 'launching') && (
            <div
              ref={rocketRef}
              className={`pointer-events-none absolute left-1/2 -top-[18px] z-0 ${
                ptrPhase === 'launching' ? 'rocket-launch' : ''
              }`}
              style={
                {
                  width: 54,
                  height: 70,
                  // під час тяги ракета трохи спускається слідом за шторкою (55% її ходу),
                  // лишаючись притиснутою до верхньої кромки: низ схований за панеллю,
                  // видна лише частина трохи вище кромки — не поверх шторки.
                  // на запуску анімація стартує з цієї ж точки: рух строго вертикальний
                  ...(ptrPhase === 'launching'
                    ? ({ '--rocket-from': `${(pullFrozen * ROCKET_TRACK).toFixed(1)}px` } as CSSProperties)
                    : { transform: `translateX(-50%) translateY(${(pull * ROCKET_TRACK).toFixed(1)}px)` }),
                } as CSSProperties
              }
            >
              <img
                src="img/mono/pull-rocket.png"
                alt=""
                draggable={false}
                className="h-full w-full object-contain"
              />
            </div>
          )}
          <div
            className={`relative z-[1] mx-[18px] h-[272px] rounded-[27px] pt-[26px] overflow-hidden ${th.card}`}
          style={{
            // панель тягнеться вниз разом із пальцем; на відпусканні пружно повертається
            transform: `translateY(${pull}px)`,
            transition: panelSnap
              ? 'transform 430ms cubic-bezier(0.2, 0.9, 0.3, 1.08)'
              : 'none',
          }}
        >
          <div className="relative flex h-[21px] items-center justify-between px-[17px]">
            <span className={`text-[17px] font-bold leading-[20px] ${th.text}`}>
              Операції
            </span>
            <button
              onClick={() => {}}
              className={`absolute right-[15px] -top-[2px] h-[25px] flex items-center gap-[5.5px] rounded-full px-[16px] text-[13.2px] font-medium active:scale-95 transition-transform ${
                dark ? 'bg-[#32323a] text-[#b8b6f2]' : 'bg-[#e9ebf5] text-[#5b4bb5]'
              }`}
            >
              Усі
              <Icon name="chevron" size={8} />
            </button>
          </div>

          <div className="mt-[27px]">
            {items.length === 0 ? (
              <div className="h-[170px] grid place-items-center">
                <span className={`text-[16px] font-medium ${th.sub}`}>
                  Тут буде ваша виписка 🏄
                </span>
              </div>
            ) : (
              items.map((tx) => (
                <button
                  key={tx.id}
                  onClick={() => buzz(10)}
                  className="w-full h-[74px] flex items-start pl-[16px] pr-[17px] text-left active:opacity-70"
                >
                  <span
                    className={`w-[44px] h-[44px] rounded-full grid place-items-center shrink-0 overflow-hidden ${
                      MERCHANT_LOGO[tx.merchant]
                        ? `bg-white ${dark ? '' : 'ring-1 ring-black/[0.06]'}`
                        : MERCHANT_GLYPH[tx.merchant]
                          ? 'bg-black'
                          : dark
                            ? 'bg-white/10 text-white'
                            : 'bg-[#eef0f5] text-[#16181d]'
                    }`}
                  >
                    {MERCHANT_LOGO[tx.merchant] ? (
                      <img
                        src={MERCHANT_LOGO[tx.merchant]}
                        alt=""
                        draggable={false}
                        className="w-7 object-contain"
                      />
                    ) : MERCHANT_GLYPH[tx.merchant] ? (
                      <img
                        src={MERCHANT_GLYPH[tx.merchant]}
                        alt=""
                        draggable={false}
                        className="w-full h-full object-contain"
                      />
                    ) : tx.merchant === 'OpenAI' ? (
                      <Icon name="openai" size={27} />
                    ) : (
                      <span className="text-[21px]">{tx.emoji}</span>
                    )}
                  </span>

                  <span className="flex-1 min-w-0 ml-[17px] pr-[5px]">
                    <span
                      className={`block text-[16.5px] font-[600] leading-[21px] truncate ${
                        dark ? 'text-[#e2e2e2]' : 'text-[#16181d]'
                      }`}
                    >
                      {tx.merchant}
                    </span>
                    {tx.declined ? (
                      <span className="mt-[4px] flex items-center gap-[5.5px]">
                        <span className="w-[17px] h-[17px] rounded-full bg-[#fb5a60] text-white grid place-items-center shrink-0">
                          <svg width="9.5" height="9.5" viewBox="0 0 12 12" fill="none" aria-hidden>
                            <path
                              d="M2.5 2.5l7 7M9.5 2.5l-7 7"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                            />
                          </svg>
                        </span>
                        <span
                          className={`text-[14.2px] font-[400] leading-[18px] truncate ${
                            dark ? 'text-[#a0a0a0]' : 'text-[#8e9297]'
                          }`}
                        >
                          Недостатньо коштів…
                        </span>
                      </span>
                    ) : (
                      <span
                        className={`mt-[4px] block text-[15px] font-[400] leading-[18px] truncate ${
                          dark ? 'text-[#a0a0a0]' : 'text-[#8e9297]'
                        }`}
                      >
                        {tx.category}
                      </span>
                    )}
                  </span>

                  <span
                    className={`shrink-0 mt-[8px] text-[20px] font-[500] num ${
                      tx.declined
                        ? 'text-[#fb5a60]'
                        : tx.amount > 0
                          ? 'text-[#3ed071]'
                          : dark
                            ? 'text-[#e6e6e6]'
                            : 'text-[#16181d]'
                    }`}
                  >
                    {tx.amount < 0 ? '-' : '+'}
                    {fmtDot(Math.abs(tx.amount), '').trim()}
                    {s === '₴' ? (
                      <MaskIcon name="hryvnia" size={15.5} className="ml-[4px]" />
                    ) : (
                      ` ${s}`
                    )}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
        </div>

        {/* ── лимиты ── */}
        <div
          className="mx-[18px] mt-[18px] h-[70.3px] rounded-[22px] p-[2px]"
          style={{
            background: 'linear-gradient(90deg,#8a12ff 0%,#4b3cff 48%,#00e0c6 100%)',
          }}
        >
          <div className={`h-full rounded-[20px] grid grid-cols-2 items-center ${th.card}`}>
            <button
              onClick={() => {}}
              className="flex h-full items-center pl-[36.7px] pr-[6px] text-left active:opacity-70"
            >
              <Icon name="bank" size={26} className="text-[#a13dff] shrink-0 -translate-y-[2px]" />
              <span className={`ml-[11.5px] text-[14px] font-medium leading-[16px] whitespace-pre-line ${th.text}`}>
                {'Ліміти та\nобмеження'}
              </span>
            </button>
            <button
              onClick={() => {}}
              className="relative flex h-full items-center pl-[12.1px] pr-[6px] text-left active:opacity-70"
            >
              <span className={`absolute left-0 top-1/2 h-[37px] w-px -translate-y-1/2 ${th.line}`} />
              <Icon name="globe" size={26} className="text-[#00cbb0] shrink-0" />
              <span className={`ml-[9.1px] text-[14px] font-medium leading-[16px] whitespace-pre-line ${th.text}`}>
                {'Тим, хто за\nкордоном'}
              </span>
            </button>
          </div>
        </div>

        {/* ── корисне ── */}
        <div className={`mx-[18px] mt-[18.2px] rounded-[28px] px-[17.4px] pt-[17px] pb-[20px] ${th.card}`}>
          <h2 className={`pl-[1.5px] text-[18.9px] font-bold leading-[24px] ${th.text}`}>
            Корисне
          </h2>

          <div className={`mt-[17.9px] grid h-[70.3px] grid-cols-2 items-center rounded-[17px] ${th.tile}`}>
            <button
              onClick={() => {
                buzz(10);
                toast('💵', `Долар: ${ratePair(rates.usd)} ₴`);
              }}
              className="flex h-full min-w-0 items-center justify-center gap-[6px] text-left active:opacity-70 max-[340px]:gap-[4px]"
            >
              <img
                src="img/mono/flag-us.webp"
                alt=""
                draggable={false}
                className="h-[clamp(19px,5.12vw,22px)] w-auto shrink-0 max-[340px]:h-[18px]"
              />
              <span className="flex min-w-0 flex-col justify-center">
                <span className={`block text-[13.5px] leading-[13px] ${th.sub}`}>Долар</span>
                <span className={`block text-[clamp(13.3px,4.14vw,17.8px)] font-medium leading-[18px] num whitespace-nowrap max-[340px]:text-[12.5px] ${th.text}`}>
                  {ratePair(rates.usd)}
                </span>
              </span>
            </button>
            <button
              onClick={() => {
                buzz(10);
                toast('💶', `Євро: ${ratePair(rates.eur)} ₴`);
              }}
              className="flex h-full min-w-0 items-center justify-center gap-[6px] text-left active:opacity-70 max-[340px]:gap-[4px]"
            >
              <img
                src="img/mono/flag-eu.webp"
                alt=""
                draggable={false}
                className="h-[clamp(19px,5.12vw,22px)] w-auto shrink-0 max-[340px]:h-[18px]"
              />
              <span className="flex min-w-0 flex-col justify-center">
                <span className={`block text-[13.5px] leading-[13px] ${th.sub}`}>Євро</span>
                <span className={`block text-[clamp(13.3px,4.14vw,17.8px)] font-medium leading-[18px] num whitespace-nowrap max-[340px]:text-[12.5px] ${th.text}`}>
                  {ratePair(rates.eur)}
                </span>
              </span>
            </button>
          </div>

          {/* три высоких плитки */}
          <div className="mt-[18.15px] grid grid-cols-3 gap-[18.6px]">
            {(
              [
                { icon: 'headphones', color: '#4f9dff', label: 'Підтримка' },
                { icon: 'question', color: '#c45cff', label: 'Питання' },
                { icon: 'scanner', color: '#ff5a4f', label: 'Сканер' },
              ] as { icon: IconName; color: string; label: string }[]
            ).map((t) => (
              <button
                key={t.label}
                onClick={() => {}}
                className={`h-[124.6px] rounded-[17px] flex flex-col items-center pt-[21.2px] active:scale-[0.98] transition-transform ${th.tile}`}
              >
                <span style={{ color: t.color }}>
                  <Icon name={t.icon} size={30} />
                </span>
                <span className={`mt-[16px] text-[14px] font-medium leading-[17.7px] text-center ${th.text}`}>
                  {t.label}
                </span>
              </button>
            ))}
          </div>

          {/* две широкие плитки */}
          <div className="mt-[18.55px] grid grid-cols-2 gap-[18.6px]">
            {(
              [
                { img: 'ic-receipts.webp', label: 'Виписки та довідки' },
                { img: 'ic-tariffs.webp', label: 'Умови і тарифи' },
              ] as const
            ).map((t) => (
              <button
                key={t.label}
                onClick={() => {}}
                className={`h-[75.4px] rounded-[17px] flex flex-col items-center pt-[11.7px] active:scale-[0.98] transition-transform ${th.tile}`}
              >
                {dark || !LIGHT_SVG_TILES.has(t.img) ? (
                  <img
                    src={`img/mono/${t.img}`}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-[24px] w-auto object-contain"
                  />
                ) : (
                  <LightArt img={t.img} />
                )}
                <span className={`mt-[8px] text-[15px] font-medium leading-[18px] text-center ${th.text}`}>
                  {t.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── маркет ── */}
        <div className={`mx-[18px] mt-[20.6px] rounded-[28px] pt-[13.4px] pb-[17.4px] ${th.card}`}>
          <h2 className={`px-[18px] text-[16.5px] font-bold leading-[22px] flex items-center gap-[7px] ${th.text}`}>
            В маркеті від 10 платежів на все
            <span className="text-[19px] leading-none">😺</span>
          </h2>

          <div className="mt-[18.8px] px-[23px] grid grid-cols-4 gap-x-[33.9px]">
            {CATEGORIES.map((c) => (
              <button
                key={c.label}
                onClick={() => {}}
                className="w-[61.4px] flex flex-col items-center active:scale-[0.97] transition-transform"
              >
                {c.img ? (
                  !dark && LIGHT_SVG_CATS.has(c.img) ? (
                    <span className="h-[61.8px] w-[61.4px] rounded-[14px] bg-[#eef0f5] grid place-items-center overflow-hidden shrink-0">
                      <LightArt img={c.img} />
                    </span>
                  ) : (
                    <img
                      src={
                        !dark && LIGHT_PHOTO_CATS.has(c.img)
                          ? `img/mono/${c.img.replace('.webp', '-light.webp')}`
                          : `img/mono/${c.img}`
                      }
                      alt=""
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                      className="w-[61.4px] h-[61.8px] rounded-[14px] object-cover"
                    />
                  )
                ) : (
                  <span className={`h-[61.8px] w-[61.4px] rounded-[14px] ${th.tile}`} />
                )}
                <span className={`mt-[9.5px] relative -top-[0.3px] block w-[95.3px] h-[41.35px] shrink-0 text-[11.8px] font-medium leading-[16.5px] tracking-[-0.01em] text-center whitespace-pre-line ${th.text}`}>
                  {c.label}
                </span>
              </button>
            ))}
          </div>

          <h2 className={`px-[18px] mt-[7.1px] text-[16.5px] font-bold leading-[22px] flex items-center gap-[6px] ${th.text}`}>
            Найгарячіше на Маркеті
            <span className="text-[18px] leading-none">🔥</span>
          </h2>

          <div className="mt-[19.3px] pl-[17.4px] flex gap-[13.5px] overflow-x-auto no-scrollbar">
            {PRODUCTS.map((p) => (
              <button
                key={p.img}
                onClick={() => {}}
                className="w-[145.2px] shrink-0 text-left active:scale-[0.98] transition-transform"
              >
                <span className="relative block h-[123.3px] w-full overflow-hidden rounded-[13px] bg-white">
                  {p.partial ? (
                    <img
                      src={`img/mono/${p.img}`}
                      alt=""
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                      className="absolute left-0 top-0 h-full w-auto max-w-none"
                    />
                  ) : (
                    <img
                      src={`img/mono/${p.img}`}
                      alt=""
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  )}
                </span>

                <span className={`mt-[9.3px] block h-[32.7px] text-[12.2px] font-medium leading-[16.4px] ${th.text}`}>
                  {p.name}
                </span>

                <span className="mt-[10px] flex h-[17.6px] items-center gap-[4.8px]">
                  {p.colors.map((c, i) => (
                    <span
                      key={c + i}
                      className={
                        i === 0
                          ? 'w-[15.5px] h-[15.5px] rounded-full border-[2px] border-[#5d54ff] p-[1.5px]'
                          : 'w-[8px] h-[8px] rounded-full opacity-95'
                      }
                    >
                      <span
                        className="block w-full h-full rounded-full"
                        style={{ backgroundColor: c }}
                      />
                    </span>
                  ))}
                </span>

                <span className={`mt-[8.4px] block text-[17.8px] font-semibold leading-[21px] num ${th.text}`}>
                  {p.price.toLocaleString('uk-UA')} ₴
                </span>

                <span
                  className="mt-[5.4px] flex h-[52.6px] items-center justify-between rounded-[10px] pl-[8.7px] pr-[11px]"
                  style={{ background: 'linear-gradient(100deg,#444b5b 0%,#584c56 100%)' }}
                >
                  <span>
                    <span className="block text-[16.5px] font-semibold leading-[18px] text-white num">
                      {p.per10.toLocaleString('uk-UA')} ₴
                    </span>
                    <span className="block text-[14.5px] leading-[15px] text-white/90">
                      × 10 платежів
                    </span>
                  </span>
                  <Icon name="paw" size={26} className="text-white/95 shrink-0" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── все картки, полный экран ── */}
      {allOpen && (
        <div
          className="fixed inset-0 z-[60] flex flex-col fade-in"
          style={{
            background: 'linear-gradient(180deg,#281f3d 0%,#1b1528 55%,#141019 100%)',
            paddingTop: 'calc(18px + var(--safe-top))',
          }}
        >
          <button
            onClick={() => setAllOpen(false)}
            className="w-11 h-11 grid place-items-center text-white ml-3 active:scale-95 transition-transform"
          >
            <Icon name="x" size={30} />
          </button>
          <h1 className="text-[30px] font-bold text-white tracking-tight px-5 mt-3">
            Усі картки
          </h1>

          <div className="grid grid-cols-2 gap-3 px-4 mt-6 pb-40 overflow-y-auto no-scrollbar flex-1 content-start">
            {ordered.map((c) => {
              const eff: Card = { ...c, balance: balanceOf(c.id, c.balance) };
              return (
              <button
                key={c.id}
                onClick={() => {
                  setAllOpen(false);
                  setSel(ordered.indexOf(c));
                }}
                className="bg-white/10 rounded-[28px] p-4 flex flex-col items-start gap-3 active:scale-[0.97] transition-transform text-left"
              >
                <span className="w-full flex items-start justify-between">
                  <span className="w-[74px]">
                    <CardTile card={eff} small />
                  </span>
                  <span className="text-[15px] text-white/50 num mt-1">
                    {c.number ? `** ${c.number.split('•• ')[1] ?? ''}` : '••'}
                  </span>
                </span>
                <span className="text-[15px] text-white/75 leading-snug">{c.name}</span>
                <span
                  className={`text-[22px] font-bold num ${
                    eff.balance < 0 ? 'text-[#f5483d]' : 'text-white'
                  }`}
                >
                  {fmtDot(eff.balance, curSymbol(c.currency))}
                </span>
              </button>
              );
            })}
          </div>

          <div
            className="fixed bottom-0 inset-x-0 flex justify-center"
            style={{ paddingBottom: 'calc(30px + var(--safe-bottom))' }}
          >
            <button
              onClick={() => {}}
              className="h-[58px] rounded-full bg-white flex items-center gap-3 pl-2 pr-7 shadow-[0_14px_40px_rgba(0,0,0,0.45)] active:scale-[0.97] transition-transform"
            >
              <span className="w-[42px] h-[42px] rounded-full bg-[#111114] grid place-items-center text-white">
                <Icon name="plus" size={20} />
              </span>
              <span className="text-[16px] font-bold text-[#111114]">Відкрити картку</span>
            </button>
          </div>
        </div>
      )}

      <ProfileSheet
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        onPersonal={() => {
          setProfileOpen(false);
          go('personal');
        }}
        onSettings={() => {
          setProfileOpen(false);
          go('appSettings');
        }}
        onFop={() => {
          setProfileOpen(false);
          go('fop');
        }}
      />
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { CARDS, TXS, TG_BADGE } from '../data/mock';
import type { Card } from '../data/types';
import { curSymbol, fmtDot } from '../lib/format';
import { useToast } from '../state';
import { CardTile } from '../components/CardVisual';
import { TxList } from '../components/TxList';
import { Icon, type IconName } from '../components/Icon';

const ACT_ICONS: Record<string, IconName> = {
  transfer: 'fillCard',
  iban: 'fillDoc',
  euro: 'fillEuro',
  other: 'fillLayers',
};

export function HomeCards({
  onOpenCard,
  onTheme,
}: {
  onOpenCard: (id: string) => void;
  onTheme: (dark: boolean) => void;
}) {
  const toast = useToast();
  const [sel, setSel] = useState(0);
  const [allOpen, setAllOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  const card = CARDS[sel];
  const s = curSymbol(card.currency);
  const items = useMemo(() => TXS.filter((t) => t.cardId === card.id), [card.id]);

  // тема — системная (как в оригинале), меняется только градиент фона от карты
  const [sysDark, setSysDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const f = (e: MediaQueryListEvent) => setSysDark(e.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);

  useEffect(() => {
    onTheme(sysDark);
    return () => onTheme(false);
  }, [sysDark, onTheme]);

  useEffect(() => {
    if (!allOpen) return;
    const f = (e: KeyboardEvent) => e.key === 'Escape' && setAllOpen(false);
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [allOpen]);

  // свайп по карусели — переключение карт
  const [swipeX, setSwipeX] = useState<number | null>(null);

  const lightFace = card.kind === 'white';
  const GRADIENTS: Record<string, string> = {
    white: 'linear-gradient(180deg,#4a3a7e 0%,#5446b8 28%,#5952d2 52%,#4c62e6 100%)',
    black:
      'linear-gradient(180deg,#463361 0%,#3d2b56 40%,#2a2144 78%,#201933 100%)',
    navy: 'linear-gradient(180deg,#2c3a72 0%,#28407e 40%,#1f2f63 78%,#172242 100%)',
    cashback: 'linear-gradient(180deg,#453a25 0%,#3c3222 40%,#292215 78%,#1d1810 100%)',
    jar: 'linear-gradient(180deg,#1e5c45 0%,#17513f 40%,#0f3a2e 78%,#0a2a21 100%)',
  };
  const gradient = GRADIENTS[card.kind] ?? GRADIENTS.black;

  const balanceStr = hidden ? '••••' : fmtDot(card.balance, s);
  const bigFont = balanceStr.length > 11 ? 'text-[36px]' : 'text-[42px]';

  const actions: { key: string; label: string }[] =
    card.currency === 'EUR'
      ? [
          { key: 'transfer', label: 'Переказати\nна картку' },
          { key: 'iban', label: 'Платіж\nза IBAN' },
          { key: 'euro', label: 'Купити\nєвро' },
          { key: 'other', label: 'Інші\nплатежі' },
        ]
      : [
          { key: 'transfer', label: 'Переказати\nна картку' },
          { key: 'iban', label: 'Платіж\nза IBAN' },
          { key: 'other', label: 'Інші\nплатежі' },
        ];

  const last = (c: Card) => (c.number.includes('••') ? `** ${c.number.split('•• ')[1]}` : '••');

  return (
    <div
      className="min-h-screen flex flex-col transition-[background] duration-500"
      style={{ background: gradient }}
    >
      {/* Шапка — иконки без подложок */}
      <div
        className="px-4 flex items-center gap-4 text-white"
        style={{ paddingTop: 'calc(16px + env(safe-area-inset-top))' }}
      >
        <button
          onClick={() => toast('🙂', 'Профіль — демо')}
          className="w-10 h-10 rounded-full bg-white/15 grid place-items-center text-[16px] shrink-0"
        >
          🏋️
        </button>
        <button
          onClick={() => toast('✈️', 'Telegram-бот: нові повідомлення (демо)')}
          className="relative shrink-0 active:scale-95 transition-transform"
        >
          <Icon name="tgBubble" size={30} />
          <span className="absolute -top-1.5 -right-2 min-w-[20px] h-[20px] px-1 rounded-full bg-[#ff3b30] text-white text-[12px] font-semibold grid place-items-center border-2 border-white/10">
            {TG_BADGE}
          </span>
        </button>
        <div className="flex-1" />
        <button
          onClick={() => toast('🎁', 'Кешбэк нараховується щомісяця (демо)')}
          className="relative flex items-center gap-2 shrink-0 active:scale-95 transition-transform"
        >
          <span className="relative">
            <Icon name="gift" size={26} />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#ff3b30]" />
          </span>
          <span className="text-[19px] font-semibold num">3.60 ₴</span>
        </button>
        <span className="w-px h-7 bg-white/25 shrink-0" />
        <button
          onClick={() => toast('🐱', 'Мяу. Це демо')}
          className="shrink-0 active:scale-95 transition-transform"
        >
          <Icon name="cat" size={30} />
        </button>
        <button
          onClick={() => setHidden((v) => !v)}
          className="shrink-0 active:scale-95 transition-transform"
        >
          <Icon name="statsSq" size={30} />
        </button>
      </div>

      {/* Баланс */}
      <div className="mt-[75px] flex items-center justify-center gap-3 px-4">
        <button
          onClick={() => toast('🙂', 'Демо: поповнення недоступне')}
          className="w-8 h-8 rounded-full bg-white/25 grid place-items-center text-white active:scale-95 transition-transform shrink-0"
        >
          <Icon name="plus" size={14} />
        </button>
        <span className={`font-bold text-white tracking-tight leading-none num whitespace-nowrap ${bigFont}`}>
          {balanceStr}
        </span>
      </div>

      {/* 3D-карусель */}
      <div
        className="relative mt-2 h-[152px] overflow-x-clip"
        onTouchStart={(e) => setSwipeX(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (swipeX === null) return;
          const dx = e.changedTouches[0].clientX - swipeX;
          setSwipeX(null);
          if (Math.abs(dx) < 40) return;
          setSel((v) => (v + (dx < 0 ? 1 : -1) + CARDS.length) % CARDS.length);
        }}
      >
        <div className="absolute inset-0 [perspective:430px]">
          {/* мягкая тень под активной карткой */}
          <div className="absolute left-1/2 top-[112px] h-[46px] w-[250px] -translate-x-1/2 rounded-[50%] bg-[#150d26]/50 blur-[16px]" />
          {CARDS.map((c, i) => {
            const len = CARDS.length;
            let d = (i - sel + len) % len;
            if (d === len - 1) d = -1; // сосед слева через «круг»
            if (Math.abs(d) > 1) return null;
            const t =
              d === 0
                ? 'rotateX(58deg)'
                : `translate3d(${d * 386}px, 40px, -260px) rotateY(${d > 0 ? 20 : -20}deg) rotateX(58deg)`;
            return (
              <button
                key={c.id}
                onClick={() => {
                  if (d !== 0) setSel(i);
                  else if (c.kind === 'jar') setAllOpen(true);
                  else onOpenCard(c.id);
                }}
                className={`absolute left-1/2 w-[272px] transition-all duration-300 ${
                  d === 0 ? 'top-[30px] z-[2] active:scale-[0.985]' : 'top-[30px] z-[1]'
                }`}
                style={{ marginLeft: '-136px', transform: t }}
              >
                <CardTile card={c} plain={d !== 0} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Усі картки */}
      <div className="flex justify-center mt-3">
        <button
          onClick={() => setAllOpen(true)}
          className="flex items-center gap-2 bg-[#453d68]/70 backdrop-blur rounded-full px-4 py-2 text-white text-[14px] font-medium active:scale-[0.97] transition-transform"
        >
          <Icon name="tabCards" size={15} />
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
            onClick={() => toast('🙂', 'Демо: платіж недоступний')}
            className="flex flex-col items-center gap-3 active:scale-[0.95] transition-transform"
          >
            <span className="w-[56px] h-[56px] rounded-full bg-[#17161d] grid place-items-center text-[#dcd6f8]">
              <Icon name={ACT_ICONS[a.key]} size={24} />
            </span>
            <span
              className={`text-[14px] leading-[1.25] font-medium text-center whitespace-pre-line ${
                lightFace ? 'text-[#241d45]' : 'text-white/95'
              }`}
            >
              {a.label}
            </span>
          </button>
        ))}
      </div>

      {/* Панель операций */}
      <div
        className={`mt-4 flex-1 rounded-t-[30px] pt-5 pb-[calc(100px+env(safe-area-inset-bottom))] ${
          sysDark ? 'bg-[#232228]' : 'bg-[#fdfdfe]'
        }`}
      >
        <div className="flex items-center justify-between px-5 mb-1">
          <span
            className={`text-[23px] font-bold tracking-tight ${
              sysDark ? 'text-white' : 'text-[#14151a]'
            }`}
          >
            Операції
          </span>
          <button
            onClick={() => toast('🙂', 'Повна виписка — демо')}
            className={`flex items-center gap-1 rounded-full px-4 py-2 text-[15px] font-medium ${
              sysDark ? 'bg-white/10 text-white/85' : 'bg-[#e9e8f4] text-[#544cd0]'
            }`}
          >
            Усі
            <Icon name="chevron" size={14} />
          </button>
        </div>

        {items.length === 0 ? (
          <div
            className="h-[340px] grid place-items-center"
            style={{ paddingBottom: 'calc(40px + env(safe-area-inset-bottom))' }}
          >
            <span
              className={`text-[18px] font-semibold ${
                sysDark ? 'text-white/75' : 'text-[#8e9297]'
              }`}
            >
              Тут буде ваша виписка 🏄
            </span>
          </div>
        ) : (
          <TxList items={items} variant={sysDark ? 'darkPanel' : 'light'} />
        )}
      </div>

      {/* Усі картки — повний екран */}
      {allOpen && (
        <div
          className="fixed inset-0 z-[60] flex flex-col fade-in"
          style={{
            background: 'linear-gradient(180deg,#281f3d 0%,#1b1528 55%,#141019 100%)',
            paddingTop: 'calc(18px + env(safe-area-inset-top))',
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
            {CARDS.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setAllOpen(false);
                  const i = CARDS.indexOf(c);
                  if (i !== sel) setSel(i);
                  else if (c.kind !== 'jar') onOpenCard(c.id);
                }}
                className="bg-white/10 rounded-[28px] p-4 flex flex-col items-start gap-3 active:scale-[0.97] transition-transform text-left"
              >
                <span className="w-full flex items-start justify-between">
                  <span className="w-[74px]">
                    <CardTile card={c} small />
                  </span>
                  <span className="text-[15px] text-white/50 num mt-1">{last(c)}</span>
                </span>
                <span className="text-[15px] text-white/75 leading-snug">{c.name}</span>
                <span
                  className={`text-[22px] font-bold num ${
                    c.balance < 0 ? 'text-[#f5483d]' : 'text-white'
                  }`}
                >
                  {fmtDot(c.balance, curSymbol(c.currency))}
                </span>
              </button>
            ))}
          </div>

          <div
            className="fixed bottom-0 inset-x-0 flex justify-center"
            style={{ paddingBottom: 'calc(30px + env(safe-area-inset-bottom))' }}
          >
            <button
              onClick={() => toast('🙂', 'Демо: нову картку не відкриваємо — ти й так міліонер')}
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
    </div>
  );
}

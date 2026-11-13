import { useEffect, useRef, useState } from 'react';
import type { Card } from '../data/types';
import { curSymbol, fmt } from '../lib/format';
import { JAR_GOAL } from '../data/mock';
import { useLayout } from '../state';

/* ---------- art per card kind ---------- */

interface Art {
  bg: string; // базовий фон
  glow: string; // верхній шар (радіальні градієнти)
  fg: string;
  light: boolean; // світла картка → темний текст
}

const ART: Record<Card['kind'], Art> = {
  black: {
    bg: '#0b0a10',
    glow: [
      'radial-gradient(120% 90% at 12% 8%, rgba(134,100,255,0.62) 0%, rgba(124,92,255,0) 48%)',
      'radial-gradient(110% 80% at 88% 96%, rgba(94,40,160,0.62) 0%, rgba(84,32,148,0) 55%)',
      'linear-gradient(125deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 38%)',
    ].join(','),
    fg: '#ffffff',
    light: false,
  },
  white: {
    bg: 'linear-gradient(140deg,#f7f7fa 0%,#dedee6 55%,#bfbfc9 100%)',
    glow:
      'radial-gradient(110% 80% at 82% 12%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 50%)',
    fg: '#101013',
    light: true,
  },
  navy: {
    bg: '#0c1526',
    glow: [
      'radial-gradient(120% 90% at 10% 10%, rgba(64,120,255,0.45) 0%, rgba(64,120,255,0) 48%)',
      'radial-gradient(110% 90% at 90% 95%, rgba(20,60,130,0.6) 0%, rgba(20,60,130,0) 55%)',
      'linear-gradient(125deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 40%)',
    ].join(','),
    fg: '#ffffff',
    light: false,
  },
  kid: {
    bg: 'linear-gradient(140deg,#ffd85e 0%,#ffb43a 55%,#ff9426 100%)',
    glow: 'radial-gradient(100% 70% at 80% 10%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 55%)',
    fg: '#231500',
    light: true,
  },
  jar: {
    bg: 'linear-gradient(140deg,#3bdb77 0%,#17b459 55%,#0b8f45 100%)',
    glow: 'radial-gradient(100% 70% at 82% 12%, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 55%)',
    fg: '#03160b',
    light: true,
  },
  cashback: {
    bg: '#0e0d12',
    glow: [
      'radial-gradient(120% 90% at 10% 10%, rgba(255,214,10,0.28) 0%, rgba(255,214,10,0) 50%)',
      'radial-gradient(110% 80% at 88% 95%, rgba(255,158,44,0.3) 0%, rgba(255,158,44,0) 55%)',
      'linear-gradient(125deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 38%)',
    ].join(','),
    fg: '#ffffff',
    light: false,
  },
};

/* ---------- svg parts ---------- */

function Chip({ large }: { large?: boolean }) {
  const s = large ? 1.35 : 1;
  return (
    <svg
      width={34 * s}
      height={26 * s}
      viewBox="0 0 34 26"
      className="shrink-0"
      aria-hidden
    >
      <defs>
        <linearGradient id="chipg" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#eeda9b" />
          <stop offset="0.55" stopColor="#c39a34" />
          <stop offset="1" stopColor="#8a671b" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="33" height="25" rx="5" fill="url(#chipg)" />
      <rect x="0.5" y="0.5" width="33" height="25" rx="5" fill="none" stroke="rgba(0,0,0,0.3)" />
      <path
        d="M0 9h10M0 17h10M24 9h34M24 17h34M12 0v8M22 0v8M12 26v-8M22 26v-8"
        stroke="rgba(0,0,0,0.28)"
        strokeWidth="1"
        fill="none"
      />
      <rect x="12" y="8" width="10" height="10" rx="2.5" fill="none" stroke="rgba(0,0,0,0.3)" />
    </svg>
  );
}

function Contactless() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      opacity="0.65"
      aria-hidden
    >
      <path d="M5 8.5c2.2 2 2.2 5 0 7" />
      <path d="M10 6c3.4 3.4 3.4 8.6 0 12" />
      <path d="M15 3.5c4.7 4.7 4.7 12.3 0 17" />
    </svg>
  );
}

function NetworkMark({ light }: { light: boolean }) {
  return (
    <span
      className={`absolute right-[16px] bottom-[10px] italic font-black text-[26px] leading-none tracking-tight pointer-events-none ${
        light ? 'text-[#1a1f71]' : 'text-white'
      }`}
      aria-hidden
    >
      VISA
    </span>
  );
}

function Wordmark({ large, light }: { large?: boolean; light?: boolean }) {
  return (
    <span
      className={`font-extrabold tracking-tight leading-none select-none ${
        large ? 'text-[19px]' : 'text-[15px]'
      } ${light ? 'opacity-90' : ''}`}
    >
      mono<span className="opacity-55">bank</span>
    </span>
  );
}

function HolderName({ large }: { large?: boolean }) {
  return (
    <span
      className={`uppercase tracking-[0.18em] opacity-75 ${large ? 'text-[13px]' : 'text-[10.5px]'}`}
    >
      Dmytro N.
    </span>
  );
}

/* ---------- front ---------- */

export function CardVisual({
  card,
  large,
  className = '',
}: {
  card: Card;
  large?: boolean;
  className?: string;
}) {
  const a = ART[card.kind];
  const s = curSymbol(card.currency);
  const pad = large ? 'p-6' : 'p-[16px]';
  const numSize = large ? 'text-[19px]' : 'text-[14.5px]';

  if (card.kind === 'jar') {
    return (
      <div
        className={`relative w-full aspect-[1.586] rounded-[22px] ${pad} flex flex-col justify-between overflow-hidden select-none ${className}`}
        style={{ background: a.bg, color: a.fg }}
      >
        <div className="absolute inset-0" style={{ background: a.glow }} />
        <div className="relative flex items-start justify-between">
          <Wordmark large={large} />
          <span className={large ? 'text-[30px]' : 'text-[24px]'}>🍯</span>
        </div>
        <div className="relative">
          <div className={`${large ? 'text-[13px]' : 'text-[11px]'} font-semibold opacity-80`}>
            {card.name}
          </div>
          <div className={`${large ? 'text-[24px]' : 'text-[18px]'} font-bold tracking-tight mt-0.5 num`}>
            {fmt(card.balance, s)}
          </div>
          <div className="mt-2 h-[5px] rounded-full bg-black/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-white/85"
              style={{ width: `${(card.balance / JAR_GOAL) * 100}%` }}
            />
          </div>
          <div className="mt-1.5 text-[10.5px] font-medium opacity-70 num">
            {Math.round((card.balance / JAR_GOAL) * 100)}% цілі · {fmt(JAR_GOAL)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full aspect-[1.586] rounded-[22px] ${pad} flex flex-col justify-between overflow-hidden select-none ${className}`}
      style={{
        background: a.bg,
        color: a.fg,
        boxShadow: a.light
          ? '0 10px 30px rgba(0,0,0,0.35)'
          : '0 10px 30px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,255,255,0.09)',
      }}
    >
      <div className="absolute inset-0" style={{ background: a.glow }} />

      <div className="relative flex items-start justify-between">
        <Wordmark large={large} light={a.light} />
        <Contactless />
      </div>

      <div className="relative flex items-center justify-between pr-14">
        <Chip large={large} />
        {card.kind === 'kid' && (
          <span className={`${large ? 'text-[28px]' : 'text-[20px]'} -ml-6`}>🎈</span>
        )}
      </div>

      <div className="relative">
        <div className={`${numSize} font-semibold tracking-[0.14em] num whitespace-nowrap`}>
          {card.number.replace('••', '••••')}
        </div>
        <div className="mt-1.5 flex items-center justify-between pr-12">
          <HolderName large={large} />
          <span className="text-[10.5px] opacity-70 num">{card.exp}</span>
        </div>
      </div>

      <NetworkMark light={a.light} />
    </div>
  );
}

/* ---------- плоские карточки нового дизайна (3D-карусель, списки) ---------- */

const RIM: Partial<Record<Card['kind'], string>> = {
  black: 'rgba(226,74,64,0.9)',
  navy: 'rgba(226,74,64,0.9)',
  kid: 'rgba(255,158,44,0.9)',
};

export function CardTile({
  card,
  className = '',
  small,
}: {
  card: Card;
  className?: string;
  small?: boolean;
}) {
  const lightFace = card.kind === 'white';
  const rim = RIM[card.kind];
  if (small) {
    return (
      <div
        className={`w-full aspect-[1.586] rounded-[10px] px-2 pt-1.5 pb-1.5 flex flex-col justify-between select-none text-left ${className}`}
        style={{
          background: lightFace
            ? 'linear-gradient(165deg,#ffffff 0%,#eceef1 55%,#cfd2d8 100%)'
            : 'linear-gradient(165deg,#232329 0%,#101014 100%)',
          color: lightFace ? '#56565c' : 'rgba(255,255,255,0.9)',
          boxShadow: rim
            ? `0 6px 14px rgba(0,0,0,0.4), inset 0 -2px 0 ${rim}`
            : '0 6px 14px rgba(0,0,0,0.3)',
        }}
      >
        <span className="font-extrabold text-[9px] tracking-tight leading-none">
          mono<span className="opacity-60">bank</span>
        </span>
        <span className="flex items-center justify-between">
          {card.kind === 'cashback' ? (
            <span className="flex items-center gap-1">
              <span className="w-[5px] h-[5px] rounded-full bg-[#ffd60a]" />
              <span className="w-[9px] h-[5px] rounded-full bg-white/40" />
            </span>
          ) : (
            <span />
          )}
          <span
            className={`italic font-black text-[10px] leading-none tracking-tight ${
              lightFace ? 'text-[#eef0f3]' : 'text-white'
            }`}
            style={lightFace ? { textShadow: '0 1px 1px rgba(0,0,0,0.18)' } : undefined}
          >
            VISA
          </span>
        </span>
      </div>
    );
  }
  return (
    <div
      className={`w-full aspect-[1.586] rounded-[20px] px-[20px] pt-[16px] pb-[18px] flex flex-col select-none relative overflow-hidden text-left ${className}`}
      style={{
        background: lightFace
          ? 'linear-gradient(168deg,#ffffff 0%,#f4f5f7 42%,#d6d9de 78%,#c3c6cd 100%)'
          : 'linear-gradient(168deg,#26262c 0%,#151519 55%,#0c0c10 100%)',
        boxShadow: rim
          ? `0 18px 40px rgba(10,8,30,0.5), inset 0 -3px 0 ${rim}`
          : '0 18px 40px rgba(10,8,30,0.45)',
      }}
    >
      {/* вордмарк */}
      <div>
        <div
          className="font-extrabold text-[17px] tracking-tight leading-none"
          style={{ color: lightFace ? '#34343b' : 'rgba(255,255,255,0.92)' }}
        >
          mono
          <span style={{ color: lightFace ? '#9a9aa2' : 'rgba(255,255,255,0.5)' }}>bank</span>
        </div>
        <div
          className="text-[6px] tracking-[0.28em] uppercase mt-[3px] font-medium"
          style={{ color: lightFace ? 'rgba(52,52,59,0.4)' : 'rgba(255,255,255,0.28)' }}
        >
          Universal Bank
        </div>
      </div>

      {card.currency === 'EUR' && card.kind === 'navy' && (
        <span
          className="absolute top-[16px] right-[18px] text-[12px] font-semibold tracking-[0.22em]"
          style={{ color: 'rgba(255,255,255,0.6)' }}
        >
          EUR
        </span>
      )}

      {/* номер + VISA — тон в тон */}
      <div className="mt-auto">
        <div
          className="num font-semibold text-[16px] tracking-[0.2em] whitespace-nowrap text-white"
          style={{ textShadow: lightFace ? '0 1px 2px rgba(120,122,132,0.35)' : 'none' }}
        >
          {card.number ? card.number.replace(' •• ', ' **** **** ') : ''}
        </div>
        <div className="flex items-end justify-between mt-[5px]">
          {card.kind === 'cashback' ? (
            <span className="flex items-center gap-1.5 pb-[2px]">
              <span className="w-[10px] h-[10px] rounded-full bg-[#ffd60a]" />
              <span className="w-[18px] h-[10px] rounded-full bg-white/40" />
            </span>
          ) : (
            <span />
          )}
          <span
            className="italic font-black text-[20px] leading-none tracking-tight text-white"
            style={lightFace ? { textShadow: '0 1px 2px rgba(120,122,132,0.3)' } : undefined}
          >
            VISA
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- flip ---------- */

export function FlippableCard({ card }: { card: Card }) {
  const [flip, setFlip] = useState(false);
  const a = ART[card.kind];
  return (
    <div className="[perspective:1400px] cursor-pointer" onClick={() => setFlip((f) => !f)}>
      <div
        className="relative transition-transform duration-500 [transform-style:preserve-3d]"
        style={{ transform: flip ? 'rotateY(180deg)' : 'none' }}
      >
        <div className="[backface-visibility:hidden]">
          <CardVisual card={card} large />
          <div className="mt-2 text-center text-[11px] text-txt2">
            Торкнис, щоб побачити реквізити
          </div>
        </div>

        {/* рубашка */}
        <div
          className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-[22px] overflow-hidden flex flex-col"
          style={{ background: a.bg, color: a.fg }}
        >
          <div className="h-[46px] shrink-0 mt-6 bg-[#0a0a0c]" />
          <div className="flex-1 p-6 flex flex-col justify-end relative">
            <span
              className="absolute right-4 top-2 text-[64px] font-extrabold leading-none select-none"
              style={{ opacity: 0.08 }}
            >
              m
            </span>
            <div className="rounded-[8px] bg-[#dcdce2] px-4 py-2.5 flex items-center justify-end">
              <span className="text-[15px] italic font-semibold text-[#333] tracking-widest">
                {card.cvv}
              </span>
            </div>
            <div className="mt-2.5 flex justify-between text-[10.5px] uppercase tracking-[0.16em] opacity-60">
              <span>{card.full}</span>
              <span>{card.exp}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- carousel ---------- */

export function CardBalance({ card, hidden }: { card: Card; hidden: boolean }) {
  const s = curSymbol(card.currency);
  return (
    <div className="px-1 pt-2.5">
      <div className="text-[13px] text-txt2 truncate">{card.name}</div>
      <div className="text-[16px] font-semibold tracking-tight num">
        {hidden ? '••••••' : fmt(card.balance, s)}
      </div>
    </div>
  );
}

export function CardCarousel({
  cards,
  hidden,
  onOpen,
  onNew,
}: {
  cards: Card[];
  hidden: boolean;
  onOpen: (c: Card) => void;
  onNew: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { desktop } = useLayout();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const f = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        el.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    };
    el.addEventListener('wheel', f, { passive: false });
    return () => el.removeEventListener('wheel', f);
  }, []);
  return (
    <div
      ref={ref}
      className={`flex gap-3 overflow-x-auto no-scrollbar snap-x pb-1 ${
        desktop ? 'px-0' : '-mx-4 px-4 scroll-px-4'
      }`}
    >
      {cards.map((c) => (
        <button
          key={c.id}
          onClick={() => onOpen(c)}
          className="w-[232px] shrink-0 snap-start text-left active:scale-[0.98] transition-transform"
        >
          <CardVisual card={c} className="shadow-[0_10px_30px_rgba(0,0,0,0.55)]" />
          <CardBalance card={c} hidden={hidden} />
        </button>
      ))}
      <button
        onClick={onNew}
        className="w-[232px] shrink-0 snap-start aspect-[1.586] rounded-[22px] border-[1.5px] border-dashed border-line grid place-items-center text-txt2 hover:text-white hover:border-txt2 transition-colors"
      >
        <span className="flex items-center gap-2 text-[15px] font-medium">
          <span className="w-5 h-5 rounded-full border border-current grid place-items-center text-[14px] leading-none">
            +
          </span>
          Нова картка
        </span>
      </button>
    </div>
  );
}

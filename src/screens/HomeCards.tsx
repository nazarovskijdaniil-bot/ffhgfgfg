import { useEffect, useMemo, useState } from 'react';
import { CARDS, TXS, USER } from '../data/mock';
import type { Card } from '../data/types';
import { curSymbol, fmtDot } from '../lib/format';
import { useToast, type Screen } from '../state';
import { CardTile } from '../components/CardVisual';
import { Icon, type IconName } from '../components/Icon';
import { ProfileSheet } from '../components/ProfileSheet';

const CARD_ORDER = ['white', 'eur', 'cashback', 'black', 'jar'];

const ACT_IMGS: Record<string, string> = {
  transfer: 'img/mono/ic-act-transfer.webp',
  iban: 'img/mono/ic-act-iban.webp',
  euro: 'img/mono/ic-act-euro.webp',
  other: 'img/mono/ic-act-other.webp',
};

const CATEGORIES = [
  { img: 'cat-phone.png', label: 'РЎРјР°СЂС‚С„РѕРЅРё С‚Р°\nРіР°РґР¶РµС‚Рё' },
  { img: 'cat-appliances.png', label: 'РџРѕР±СѓС‚РѕРІР°\nС‚РµС…РЅС–РєР°' },
  { img: 'cat-power.png', label: 'Р•Р»РµРєС‚СЂРѕ-\nР¶РёРІР»РµРЅРЅСЏ' },
  { img: 'cat-sport.png', label: 'РЎРїРѕСЂС‚ С‚Р°\nС‚СЂРµРЅР°Р¶РµСЂРё' },
  { img: 'cat-laptops.png', label: "РќРѕСѓС‚Р±СѓРєРё С‚Р°\nРєРѕРјРї'СЋС‚РµСЂРё" },
  { img: 'cat-tv.png', label: 'РўР’, РђСѓРґС–Рѕ С‚Р°\nР¤РѕС‚Рѕ' },
  { img: 'cat-tires.png', label: 'РЁРёРЅРё С‚Р°\nР°РІС‚РѕРІР°СЂРё' },
];

const PRODUCTS = [
  {
    img: 'prod-iphone1.png',
    name: 'РЎРјР°СЂС‚С„РѕРЅ Apple iPhone 18 Pro 512 GBвЂ¦',
    price: 90_999,
    per10: 9_100,
    colors: ['#4d222c', '#9aa9c5', '#d7d5da', '#2d2e33'],
  },
  {
    img: 'prod-iphone2.png',
    name: 'РЎРјР°СЂС‚С„РѕРЅ Apple iPhone 18 Pro Max 25вЂ¦',
    price: 84_999,
    per10: 8_500,
    colors: ['#4d222c', '#9aa9c5', '#d7d5da', '#2d2e33'],
  },
  {
    img: 'prod-power-visible.png',
    name: 'Р—Р°СЂСЏРґРЅР° СЃС‚Р°РЅС†С–СЏ EnerGen 2000, РґРѕРјР°С€РЅСЏвЂ¦',
    price: 69_999,
    per10: 7_000,
    colors: ['#3d3d45', '#8d8f96', '#d2d2d6', '#25262b'],
    partial: true,
  },
];

export function HomeCards({
  onOpenCard,
  go,
  dark,
}: {
  onOpenCard: (id: string) => void;
  go: (s: Screen) => void;
  dark: boolean;
}) {
  const toast = useToast();
  const [sel, setSel] = useState(0);
  const [allOpen, setAllOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const ordered = useMemo(
    () =>
      CARD_ORDER.map((id) => CARDS.find((c) => c.id === id)).filter(Boolean) as Card[],
    [],
  );
  const card = ordered[sel];
  const s = curSymbol(card.currency);
  const items = useMemo(
    () => TXS.filter((t) => t.cardId === card.id).slice(0, 3),
    [card.id],
  );

  useEffect(() => {
    if (!allOpen) return;
    const f = (e: KeyboardEvent) => e.key === 'Escape' && setAllOpen(false);
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [allOpen]);

  const [swipeX, setSwipeX] = useState<number | null>(null);

  const balanceStr = hidden ? 'вЂўвЂўвЂўвЂў' : fmtDot(card.balance, s);

  const DARK_GRADIENTS: Record<string, string> = {
    white:
      'linear-gradient(180deg,#240f2f 0%,#281239 6%,#2e1646 10%,#331a53 14%,#381d60 18%,#362365 25%,#2d2763 35%,#232d62 45%,#1e264b 55%,#181c35 65%,#15151d 75%,#121212 88%)',
    black:
      'linear-gradient(180deg,#463361 0%,#3d2b56 40%,#2a2144 75%,#121212 88%)',
    navy:
      'linear-gradient(180deg,#1d052d 0%,#2b0a39 6%,#360e43 10%,#441250 14%,#52175b 18%,#571a5f 25%,#541b5f 35%,#4e1b5b 45%,#3d1945 55%,#2d1632 65%,#1a121d 75%,#121212 88%)',
    cashback:
      'linear-gradient(180deg,#170748 0%,#240c58 6%,#321168 10%,#3c1778 14%,#4a1c88 18%,#541d92 25%,#581f94 35%,#5a1891 45%,#46196f 55%,#311648 65%,#1f1327 75%,#121212 88%)',
    jar: 'linear-gradient(180deg,#1e5c45 0%,#17513f 40%,#0f3a2e 75%,#121212 88%)',
  };

  const LIGHT_GRADIENTS: Record<string, string> = {
    white:
      'linear-gradient(180deg,#4a255a 0%,#532c6d 4%,#59337e 7%,#613992 10%,#6a40a4 13%,#6548b2 18%,#5651b8 25%,#465bc2 32%,#7383d0 39%,#9fabde 46%,#ccd2ea 52%,#e5e8f1 58%,#ffffff 66%)',
    black:
      'linear-gradient(180deg,#2c2c34 0%,#3b3b48 12%,#5c5c6d 28%,#8b8b9b 44%,#c0c0c9 58%,#e8e8ec 68%,#ffffff 78%)',
    navy:
      'linear-gradient(180deg,#290b45 0%,#3d1355 4%,#511d68 7%,#662579 10%,#7a2f8a 13%,#8a3998 18%,#9146a1 25%,#9550a5 32%,#af7dbf 39%,#c3a8d4 46%,#d7d2e8 52%,#e5e8f1 58%,#ffffff 66%)',
    cashback:
      'linear-gradient(180deg,#28116d 0%,#381684 4%,#461c97 7%,#5722ab 10%,#6827c1 13%,#772ccf 18%,#8235d3 25%,#8c39d6 32%,#a76ce2 39%,#bf9de7 46%,#d7ccee 52%,#e5e8f1 58%,#ffffff 66%)',
    jar:
      'linear-gradient(180deg,#0f3a2e 0%,#1e5c45 12%,#2f8a6a 30%,#6bb89a 46%,#a8d8c4 58%,#d9eee5 68%,#ffffff 78%)',
  };

  const gradients = dark ? DARK_GRADIENTS : LIGHT_GRADIENTS;
  const [prevKind, setPrevKind] = useState(card.kind);

  useEffect(() => {
    if (prevKind === card.kind) return;
    const t = setTimeout(() => setPrevKind(card.kind), 380);
    return () => clearTimeout(t);
  }, [card.kind, prevKind]);

  const th = {
    page: dark ? '#121212' : '#ffffff',
    card: dark ? 'bg-[#272727]' : 'bg-[#f7f8fa] ring-1 ring-black/[0.03]',
    text: dark ? 'text-white' : 'text-[#16181d]',
    sub: dark ? 'text-[#aeaeae]' : 'text-[#8e9297]',
    tile: dark ? 'bg-[#343434]' : 'bg-[#eef0f5]',
    line: dark ? 'bg-white/20' : 'bg-black/10',
    chip: 'bg-black/20 text-white',
  };
  const bigFont = balanceStr.length > 11 ? 'text-[36px]' : 'text-[42px]';
  const actions: { key: string; label: string }[] =
    card.currency === 'EUR'
      ? [
          { key: 'transfer', label: 'РџРµСЂРµРєР°Р·Р°С‚Рё\nРЅР° РєР°СЂС‚РєСѓ' },
          { key: 'iban', label: 'РџР»Р°С‚С–Р¶\nР·Р° IBAN' },
          { key: 'euro', label: 'РљСѓРїРёС‚Рё\nС”РІСЂРѕ' },
          { key: 'other', label: 'Р†РЅС€С–\nРїР»Р°С‚РµР¶С–' },
        ]
      : [
          { key: 'transfer', label: 'РџРµСЂРµРєР°Р·Р°С‚Рё\nРЅР° РєР°СЂС‚РєСѓ' },
          { key: 'iban', label: 'РџР»Р°С‚С–Р¶\nР·Р° IBAN' },
          { key: 'other', label: 'Р†РЅС€С–\nРїР»Р°С‚РµР¶С–' },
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
        {/* РЁР°РїРєР° вЂ” РёРєРѕРЅРєРё Р±РµР· РїРѕРґР»РѕР¶РµРє */}
        <div
          className="px-4 flex items-center gap-4 text-white"
          style={{ paddingTop: 'calc(16px + var(--safe-top))' }}
        >
          <button
            onClick={() => setProfileOpen(true)}
            aria-label="РџСЂРѕС„С–Р»СЊ"
            className="w-[32px] h-[32px] rounded-full bg-gradient-to-br from-[#8a74ff] to-[#4c3b8f] grid place-items-center text-[11px] font-bold text-white shrink-0 active:scale-95 transition-transform"
          >
            {USER.initials}
          </button>
          <button
            onClick={() => toast('вњ€пёЏ', 'Telegram-Р±РѕС‚: РЅРѕРІС– РїРѕРІС–РґРѕРјР»РµРЅРЅСЏ (РґРµРјРѕ)')}
            className="shrink-0 active:scale-95 transition-transform"
          >
            <img
              src="img/mono/ic-tg.avif"
              alt=""
              draggable={false}
              className="w-[28px] h-[28px] object-contain"
            />
          </button>
          <div className="flex-1" />
          <button
            onClick={() => toast('рџЋЃ', 'РљРµС€Р±СЌРє РЅР°СЂР°С…РѕРІСѓС”С‚СЊСЃСЏ С‰РѕРјС–СЃСЏС†СЏ (РґРµРјРѕ)')}
            className="relative flex items-center gap-2 shrink-0 active:scale-95 transition-transform"
          >
            <img
              src="img/mono/ic-gift.webp"
              alt=""
              draggable={false}
              className="w-[26px] h-[26px] object-contain"
            />
            <span className="text-[19px] font-semibold num">3.60 в‚ґ</span>
          </button>
          <span className="w-px h-[22px] bg-white/25 shrink-0" />
          <button
            onClick={() => toast('рџђ±', 'РњСЏСѓ. Р¦Рµ РґРµРјРѕ')}
            className="shrink-0 active:scale-95 transition-transform"
          >
            <img
              src="img/mono/ic-cat.webp"
              alt=""
              draggable={false}
              className="w-[24px] h-[24px] object-contain"
            />
          </button>
          <button
            onClick={() => setHidden((v) => !v)}
            className="shrink-0 active:scale-95 transition-transform"
          >
            <img
              src="img/mono/ic-chart.webp"
              alt=""
              draggable={false}
              className="w-[24px] h-[24px] object-contain"
            />
          </button>
        </div>

        {/* Р‘Р°Р»Р°РЅСЃ */}
        <div className="mt-[75px] flex items-center justify-center gap-3 px-4">
          <button
            onClick={() => toast('рџ™‚', 'Р”РµРјРѕ: РїРѕРїРѕРІРЅРµРЅРЅСЏ РЅРµРґРѕСЃС‚СѓРїРЅРµ')}
            className="w-8 h-8 rounded-full bg-white/25 grid place-items-center text-white active:scale-95 transition-transform shrink-0"
          >
            <Icon name="plus" size={14} />
          </button>
          <span className={`font-bold text-white tracking-tight leading-none num whitespace-nowrap ${bigFont}`}>
            {balanceStr}
          </span>
        </div>

        {/* 3D-РєР°СЂСѓСЃРµР»СЊ */}
        <div
          className="relative mt-2 h-[152px] overflow-x-clip"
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
            {/* РјСЏРіРєР°СЏ С‚РµРЅСЊ РїРѕРґ Р°РєС‚РёРІРЅРѕР№ РєР°СЂС‚РєРѕР№ */}
            <div className="absolute left-1/2 top-[112px] h-[46px] w-[250px] -translate-x-1/2 rounded-[50%] bg-[#150d26]/50 blur-[16px]" />
            {ordered.map((c, i) => {
              const d = i - sel;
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

        {/* РЈСЃС– РєР°СЂС‚РєРё */}
        <div className="flex justify-center mt-3">
          <button
            onClick={() => setAllOpen(true)}
            className={`flex items-center gap-2 backdrop-blur rounded-full px-4 py-2 text-[14px] font-medium active:scale-[0.97] transition-transform ${th.chip}`}
          >
            <Icon name="tabCards" size={15} />
            РЈСЃС– РєР°СЂС‚РєРё
          </button>
        </div>

        {/* Р‘С‹СЃС‚СЂС‹Рµ РґРµР№СЃС‚РІРёСЏ вЂ” С‚С‘РјРЅС‹Рµ РєСЂСѓРіРё */}
        <div
          className={`mt-6 px-4 grid gap-3 ${actions.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}
        >
          {actions.map((a) => (
            <button
              key={a.key}
              onClick={() => toast('рџ™‚', 'Р”РµРјРѕ: РїР»Р°С‚С–Р¶ РЅРµРґРѕСЃС‚СѓРїРЅРёР№')}
              className="flex flex-col items-center gap-3 active:scale-[0.95] transition-transform"
            >
              <img
                src={ACT_IMGS[a.key]}
                alt=""
                draggable={false}
                className="w-[56px] h-[56px] object-contain"
              />
              <span
                className={`text-[14px] leading-[1.25] font-medium text-center whitespace-pre-line ${
                  dark ? 'text-white/95' : 'text-[#16181d]'
                }`}
              >
                {a.label}
              </span>
            </button>
          ))}
        </div>

        {/* в”Ђв”Ђ РѕРїРµСЂР°С†РёРё в”Ђв”Ђ */}
        <div className={`mx-[18px] mt-[13.3px] h-[272px] rounded-[27px] pt-[26px] overflow-hidden ${th.card}`}>
          <div className="relative flex h-[21px] items-center justify-between px-[17px]">
            <span className={`text-[15.5px] font-bold leading-[20px] ${th.text}`}>
              РћРїРµСЂР°С†С–С—
            </span>
            <button
              onClick={() => toast('рџ™‚', 'РџРѕРІРЅР° РІРёРїРёСЃРєР° вЂ” РґРµРјРѕ')}
              className={`absolute right-[15px] -top-[2px] h-[25px] flex items-center gap-[5.5px] rounded-full px-[16px] text-[13.2px] font-medium active:scale-95 transition-transform ${
                dark ? 'bg-[#32323a] text-[#b8b6f2]' : 'bg-[#e9ebf5] text-[#5b4bb5]'
              }`}
            >
              РЈСЃС–
              <Icon name="chevron" size={8} />
            </button>
          </div>

          <div className="mt-[27px]">
            {items.length === 0 ? (
              <div className="h-[170px] grid place-items-center">
                <span className={`text-[16px] font-medium ${th.sub}`}>
                  РўСѓС‚ Р±СѓРґРµ РІР°С€Р° РІРёРїРёСЃРєР° рџЏ„
                </span>
              </div>
            ) : (
              items.map((tx, i) => (
                <button
                  key={tx.id}
                  onClick={() =>
                    toast(
                      tx.declined ? 'вљ пёЏ' : tx.emoji,
                      tx.declined
                        ? `${tx.merchant} вЂ” РІС–РґС…РёР»РµРЅРѕ: РЅРµРґРѕСЃС‚Р°С‚РЅСЊРѕ РєРѕС€С‚С–РІ (РґРµРјРѕ)`
                        : `${tx.merchant} В· ${tx.category} вЂ” РґРµРјРѕ-РѕРїРµСЂР°С†С–СЏ`,
                    )
                  }
                  className="w-full h-[74px] flex items-start pl-[16px] pr-[17px] text-left active:opacity-70"
                >
                  <span
                    className={`w-[40px] h-[40px] rounded-full grid place-items-center shrink-0 ${
                      tx.merchant === 'OpenAI'
                        ? `bg-white text-[#101014] ${dark ? '' : 'ring-1 ring-black/[0.06]'}`
                        : dark
                          ? 'bg-white/10 text-white'
                          : 'bg-[#eef0f5] text-[#16181d]'
                    }`}
                  >
                    {tx.merchant === 'OpenAI' ? (
                      <Icon name="openai" size={24} />
                    ) : (
                      <span className="text-[19px]">{tx.emoji}</span>
                    )}
                  </span>

                  <span className="flex-1 min-w-0 ml-[17px]">
                    <span className={`block text-[15.5px] font-medium leading-[20px] truncate ${th.text}`}>
                      {tx.merchant}
                    </span>
                    {tx.declined ? (
                      <span className="mt-[4px] flex items-center gap-[5.5px]">
                        <span className="w-[15.5px] h-[15.5px] rounded-full bg-[#fb5a60] text-white grid place-items-center shrink-0">
                          <svg width="8.5" height="8.5" viewBox="0 0 12 12" fill="none" aria-hidden>
                            <path
                              d="M2.5 2.5l7 7M9.5 2.5l-7 7"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                            />
                          </svg>
                        </span>
                        <span className={`text-[13.7px] leading-[17px] truncate ${th.sub}`}>
                          РќРµРґРѕСЃС‚Р°С‚РЅСЊРѕ РєРѕС€С‚С–РІвЂ¦
                        </span>
                      </span>
                    ) : (
                      <span className={`mt-[4px] block text-[13px] leading-[17px] truncate ${th.sub}`}>
                        {tx.category}
                      </span>
                    )}
                  </span>

                  <span
                    className={`shrink-0 mt-[7.5px] text-[17px] font-medium num ${
                      tx.declined ? 'text-[#fb5a60]' : tx.amount > 0 ? 'text-[#3ed071]' : th.text
                    }`}
                  >
                    {tx.amount < 0 ? '-' : '+'}
                    {fmtDot(Math.abs(tx.amount), s)}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* в”Ђв”Ђ Р»РёРјРёС‚С‹ в”Ђв”Ђ */}
        <div
          className="mx-[18px] mt-[18px] h-[70.3px] rounded-[22px] p-[2px]"
          style={{
            background: 'linear-gradient(90deg,#8a12ff 0%,#4b3cff 48%,#00e0c6 100%)',
          }}
        >
          <div className={`h-full rounded-[20px] grid grid-cols-2 items-center ${th.card}`}>
            <button
              onClick={() => toast('рџЏ¦', 'Р›С–РјС–С‚Рё С‚Р° РѕР±РјРµР¶РµРЅРЅСЏ вЂ” РґРµРјРѕ')}
              className="flex h-full items-center pl-[36.7px] pr-[6px] text-left active:opacity-70"
            >
              <Icon name="bank" size={26} className="text-[#a13dff] shrink-0 -translate-y-[2px]" />
              <span className={`ml-[11.5px] text-[14px] font-medium leading-[16px] whitespace-pre-line ${th.text}`}>
                {'Р›С–РјС–С‚Рё С‚Р°\nРѕР±РјРµР¶РµРЅРЅСЏ'}
              </span>
            </button>
            <button
              onClick={() => toast('рџЊЌ', 'РўРёРј, С…С‚Рѕ Р·Р° РєРѕСЂРґРѕРЅРѕРј вЂ” РґРµРјРѕ')}
              className="relative flex h-full items-center pl-[12.1px] pr-[6px] text-left active:opacity-70"
            >
              <span className={`absolute left-0 top-1/2 h-[37px] w-px -translate-y-1/2 ${th.line}`} />
              <Icon name="globe" size={26} className="text-[#00cbb0] shrink-0" />
              <span className={`ml-[9.1px] text-[14px] font-medium leading-[16px] whitespace-pre-line ${th.text}`}>
                {'РўРёРј, С…С‚Рѕ Р·Р°\nРєРѕСЂРґРѕРЅРѕРј'}
              </span>
            </button>
          </div>
        </div>

        {/* в”Ђв”Ђ РєРѕСЂРёСЃРЅРµ в”Ђв”Ђ */}
        <div className={`mx-[18px] mt-[18.2px] rounded-[28px] px-[17.4px] pt-[17px] pb-[20px] ${th.card}`}>
          <h2 className={`pl-[1.5px] text-[18.9px] font-bold leading-[24px] ${th.text}`}>
            РљРѕСЂРёСЃРЅРµ
          </h2>

          <div className={`mt-[17.9px] grid h-[70.3px] grid-cols-2 items-center rounded-[17px] ${th.tile}`}>
            <button
              onClick={() => toast('рџ’µ', 'РљСѓСЂСЃРё РІР°Р»СЋС‚ вЂ” РґРµРјРѕ')}
              className="flex h-full min-w-0 items-center justify-center gap-[6px] text-left active:opacity-70 max-[340px]:gap-[4px]"
            >
              <img
                src="img/mono/flag-us.png"
                alt=""
                className="h-[clamp(28px,7.44vw,32px)] w-[clamp(28px,7.44vw,32px)] rounded-full shrink-0 max-[340px]:h-[26px] max-[340px]:w-[26px]"
              />
              <span className="flex min-w-0 flex-col justify-center">
                <span className={`block text-[13.5px] leading-[13px] ${th.sub}`}>Р”РѕР»Р°СЂ</span>
                <span className={`block text-[clamp(13.3px,4.14vw,17.8px)] font-medium leading-[18px] num whitespace-nowrap max-[340px]:text-[12.5px] ${th.text}`}>
                  45.43 / 45.83
                </span>
              </span>
            </button>
            <button
              onClick={() => toast('рџ’¶', 'РљСѓСЂСЃРё РІР°Р»СЋС‚ вЂ” РґРµРјРѕ')}
              className="flex h-full min-w-0 items-center justify-center gap-[6px] text-left active:opacity-70 max-[340px]:gap-[4px]"
            >
              <img
                src="img/mono/flag-eu.png"
                alt=""
                className="h-[clamp(28px,7.44vw,32px)] w-[clamp(28px,7.44vw,32px)] rounded-full shrink-0 max-[340px]:h-[26px] max-[340px]:w-[26px]"
              />
              <span className="flex min-w-0 flex-col justify-center">
                <span className={`block text-[13.5px] leading-[13px] ${th.sub}`}>Р„РІСЂРѕ</span>
                <span className={`block text-[clamp(13.3px,4.14vw,17.8px)] font-medium leading-[18px] num whitespace-nowrap max-[340px]:text-[12.5px] ${th.text}`}>
                  50.25 / 50.95
                </span>
              </span>
            </button>
          </div>

          {/* С‚СЂРё РІС‹СЃРѕРєРёС… РїР»РёС‚РєРё */}
          <div className="mt-[18.15px] grid grid-cols-3 gap-[18.6px]">
            {(
              [
                { icon: 'headphones', color: '#4f9dff', label: 'РџС–РґС‚СЂРёРјРєР°' },
                { icon: 'question', color: '#c45cff', label: 'РџРёС‚Р°РЅРЅСЏ' },
                { icon: 'scanner', color: '#ff5a4f', label: 'РЎРєР°РЅРµСЂ' },
              ] as { icon: IconName; color: string; label: string }[]
            ).map((t) => (
              <button
                key={t.label}
                onClick={() => toast('рџ™‚', `${t.label} вЂ” РґРµРјРѕ`)}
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

          {/* РґРІРµ С€РёСЂРѕРєРёРµ РїР»РёС‚РєРё */}
          <div className="mt-[18.55px] grid grid-cols-2 gap-[18.6px]">
            {(
              [
                { img: 'ic-receipts.png', label: 'Р’РёРїРёСЃРєРё С‚Р° РґРѕРІС–РґРєРё' },
                { img: 'ic-tariffs.png', label: 'РЈРјРѕРІРё С– С‚Р°СЂРёС„Рё' },
              ] as const
            ).map((t) => (
              <button
                key={t.label}
                onClick={() => toast('рџ“„', `${t.label} вЂ” РґРµРјРѕ`)}
                className={`h-[75.4px] rounded-[17px] flex flex-col items-center pt-[11.7px] active:scale-[0.98] transition-transform ${th.tile}`}
              >
                <img src={`img/mono/${t.img}`} alt="" className="h-[24px] w-auto object-contain" />
                <span className={`mt-[8px] text-[15px] font-medium leading-[18px] text-center ${th.text}`}>
                  {t.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* в”Ђв”Ђ РјР°СЂРєРµС‚ в”Ђв”Ђ */}
        <div className={`mx-[18px] mt-[20.6px] rounded-[28px] pt-[13.4px] pb-[17.4px] ${th.card}`}>
          <h2 className={`px-[18px] text-[16.5px] font-bold leading-[22px] flex items-center gap-[7px] ${th.text}`}>
            Р’ РјР°СЂРєРµС‚С– РІС–Рґ 10 РїР»Р°С‚РµР¶С–РІ РЅР° РІСЃРµ
            <span className="text-[19px] leading-none">рџє</span>
          </h2>

          <div className="mt-[18.8px] px-[23px] grid grid-cols-4 gap-x-[33.9px]">
            {CATEGORIES.map((c) => (
              <button
                key={c.label}
                onClick={() => toast('рџ›Ќ', `${c.label.replace('\n', ' ')} вЂ” РґРµРјРѕ`)}
                className="w-[61.4px] flex flex-col items-center active:scale-[0.97] transition-transform"
              >
                {c.img ? (
                  <img
                    src={`img/mono/${c.img}`}
                    alt=""
                    draggable={false}
                    className="w-[61.4px] h-[61.8px] rounded-[14px] object-cover"
                  />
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
            РќР°Р№РіР°СЂСЏС‡С–С€Рµ РЅР° РњР°СЂРєРµС‚С–
            <span className="text-[18px] leading-none">рџ”Ґ</span>
          </h2>

          <div className="mt-[19.3px] pl-[17.4px] flex gap-[13.5px] overflow-x-auto no-scrollbar">
            {PRODUCTS.map((p) => (
              <button
                key={p.img}
                onClick={() => toast('рџ›’', 'Р”РµРјРѕ-С‚РѕРІР°СЂ: РіСЂРѕС€С– РЅРµ СЃРїСЂР°РІР¶РЅС–, СЏРє С– С‚РѕРІР°СЂ')}
                className="w-[145.2px] shrink-0 text-left active:scale-[0.98] transition-transform"
              >
                <span className="relative block h-[123.3px] w-full overflow-hidden rounded-[13px] bg-white">
                  {p.partial ? (
                    <img
                      src={`img/mono/${p.img}`}
                      alt=""
                      draggable={false}
                      className="absolute left-0 top-0 h-full w-auto max-w-none"
                    />
                  ) : (
                    <img
                      src={`img/mono/${p.img}`}
                      alt=""
                      draggable={false}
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
                  {p.price.toLocaleString('uk-UA')} в‚ґ
                </span>

                <span
                  className="mt-[5.4px] flex h-[52.6px] items-center justify-between rounded-[10px] pl-[8.7px] pr-[11px]"
                  style={{ background: 'linear-gradient(100deg,#444b5b 0%,#584c56 100%)' }}
                >
                  <span>
                    <span className="block text-[16.5px] font-semibold leading-[18px] text-white num">
                      {p.per10.toLocaleString('uk-UA')} в‚ґ
                    </span>
                    <span className="block text-[14.5px] leading-[15px] text-white/90">
                      Г— 10 РїР»Р°С‚РµР¶С–РІ
                    </span>
                  </span>
                  <Icon name="paw" size={26} className="text-white/95 shrink-0" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* в”Ђв”Ђ РІСЃРµ РєР°СЂС‚РєРё, РїРѕР»РЅС‹Р№ СЌРєСЂР°РЅ в”Ђв”Ђ */}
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
            РЈСЃС– РєР°СЂС‚РєРё
          </h1>

          <div className="grid grid-cols-2 gap-3 px-4 mt-6 pb-40 overflow-y-auto no-scrollbar flex-1 content-start">
            {ordered.map((c) => (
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
                    <CardTile card={c} small />
                  </span>
                  <span className="text-[15px] text-white/50 num mt-1">
                    {c.number ? `** ${c.number.split('вЂўвЂў ')[1] ?? ''}` : 'вЂўвЂў'}
                  </span>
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
            style={{ paddingBottom: 'calc(30px + var(--safe-bottom))' }}
          >
            <button
              onClick={() => toast('рџ™‚', 'Р”РµРјРѕ: РЅРѕРІСѓ РєР°СЂС‚РєСѓ РЅРµ РІС–РґРєСЂРёРІР°С”РјРѕ вЂ” С‚Рё Р№ С‚Р°Рє РјС–Р»С–РѕРЅРµСЂ')}
              className="h-[58px] rounded-full bg-white flex items-center gap-3 pl-2 pr-7 shadow-[0_14px_40px_rgba(0,0,0,0.45)] active:scale-[0.97] transition-transform"
            >
              <span className="w-[42px] h-[42px] rounded-full bg-[#111114] grid place-items-center text-white">
                <Icon name="plus" size={20} />
              </span>
              <span className="text-[16px] font-bold text-[#111114]">Р’С–РґРєСЂРёС‚Рё РєР°СЂС‚РєСѓ</span>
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
      />
    </div>
  );
}

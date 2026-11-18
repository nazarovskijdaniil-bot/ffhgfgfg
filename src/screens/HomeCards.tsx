import { useEffect, useMemo, useState } from 'react';
import { CARDS, TXS } from '../data/mock';
import type { Card } from '../data/types';
import { curSymbol, fmtDot } from '../lib/format';
import { useToast } from '../state';
import { CardTile } from '../components/CardVisual';
import { Icon, type IconName } from '../components/Icon';

const CARD_ORDER = ['white', 'black', 'eur', 'cashback', 'jar'];

const ACTIONS: { key: string; label: string; icon: IconName }[] = [
  { key: 'transfer', label: 'Переказати\nна картку', icon: 'fillCard' },
  { key: 'iban', label: 'Платіж\nза IBAN', icon: 'fillDoc' },
  { key: 'other', label: 'Інші\nплатежі', icon: 'fillLayers' },
];

const CATEGORIES = [
  { img: 'cat-phone.png', label: 'Смартфони та\nгаджети' },
  { img: 'cat-appliances.png', label: 'Побутова\nтехніка' },
  { img: 'cat-power.png', label: 'Електро-\nживлення' },
  { img: 'cat-sport.png', label: 'Спорт та\nтренажери' },
  { img: 'cat-laptops.png', label: "Ноутбуки та\nкомп'ютери" },
  { img: 'cat-tv.png', label: 'ТВ, Аудіо та\nФото' },
  { img: 'cat-tires.png', label: 'Шини та\nавтовари' },
  { label: 'Усі', center: true },
];

const PRODUCTS = [
  {
    img: 'prod-iphone1.png',
    name: 'Смартфон Apple iPhone 18 Pro 512 GB…',
    price: 90_999,
    per10: 9_100,
    colors: ['#4d222c', '#9aa9c5', '#d7d5da', '#2d2e33'],
  },
  {
    img: 'prod-iphone2.png',
    name: 'Смартфон Apple iPhone 18 Pro Max 25…',
    price: 84_999,
    per10: 8_500,
    colors: ['#4d222c', '#9aa9c5', '#d7d5da', '#2d2e33'],
  },
  {
    img: 'prod-power-visible.png',
    name: 'Зарядна станція EnerGen 2000, домашня…',
    price: 69_999,
    per10: 7_000,
    colors: ['#3d3d45', '#8d8f96', '#d2d2d6', '#25262b'],
    partial: true,
  },
];

const PAGE_GRADIENT =
  'linear-gradient(180deg,#220e2a 0px,#2e1646 95px,#362365 235px,#292b64 375px,#222957 465px,#191d36 605px,#15151d 700px,#121212 750px)';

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

  const ordered = useMemo(
    () =>
      CARD_ORDER.map((id) => CARDS.find((c) => c.id === id)).filter(Boolean) as Card[],
    [],
  );
  const card = ordered[sel];
  const next = ordered[sel + 1];
  const s = curSymbol(card.currency);
  const items = useMemo(
    () => TXS.filter((t) => t.cardId === card.id).slice(0, 3),
    [card.id],
  );

  useEffect(() => {
    onTheme(true);
    return () => onTheme(false);
  }, [onTheme]);

  useEffect(() => {
    if (!allOpen) return;
    const f = (e: KeyboardEvent) => e.key === 'Escape' && setAllOpen(false);
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [allOpen]);

  const [swipeX, setSwipeX] = useState<number | null>(null);

  const balanceStr = hidden ? '••••' : fmtDot(card.balance, s);

  return (
    <div className="min-h-screen" style={{ background: PAGE_GRADIENT, backgroundColor: '#121212' }}>
      <div className="mx-auto w-full max-w-[430px] pb-[138.5px]">
        {/* ── шапка ── */}
        <div
          className="flex h-[39px] items-center px-[18px] text-white"
          style={{ paddingTop: 0, marginTop: 'max(60.5px, env(safe-area-inset-top))' }}
        >
          <button
            onClick={() => toast('🙂', 'Профіль — демо')}
            className="w-[39px] h-[39px] rounded-full overflow-hidden shrink-0 active:scale-95 transition-transform"
          >
            <img
              src="/img/mono/avatar.png"
              alt=""
              draggable={false}
              className="w-full h-full object-cover"
            />
          </button>

          <button
            onClick={() => toast('✈️', 'Telegram-бот: нові повідомлення (демо)')}
            className="relative ml-[20.5px] w-[28px] h-[28px] shrink-0 active:scale-95 transition-transform"
          >
            <Icon name="tgBubble" size={28} />
            <span className="absolute -top-[4.7px] right-[-5.6px] min-w-[17.7px] h-[17.7px] px-[3px] rounded-full bg-[#ff453a] text-white text-[10.5px] font-semibold grid place-items-center leading-none">
              16
            </span>
          </button>

          <div className="flex-1" />

          <button
            onClick={() => toast('🎁', 'Кешбэк нараховується щомісяця (демо)')}
            className="relative flex items-center gap-[13.5px] shrink-0 active:scale-95 transition-transform"
          >
            <span className="relative grid place-items-center w-[20px] h-[21px]">
              <Icon name="giftFill" size={20} />
              <span className="absolute -top-[6px] -right-[8px] w-[13px] h-[13px] rounded-full bg-[#ff453a]" />
            </span>
            <span className="text-[15.5px] font-semibold num tracking-[-0.01em] leading-none">
              3.60 €
            </span>
          </button>

          <span className="w-px h-[26.5px] bg-white/25 ml-[18.6px] mr-[23.7px] shrink-0" />

          <button
            onClick={() => toast('🐱', 'Мяу. Це демо')}
            className="shrink-0 active:scale-95 transition-transform"
          >
            <Icon name="cat" size={24} />
          </button>

          <button
            onClick={() => toast('📊', 'Аналітика витрат — демо')}
            className="ml-[30.2px] shrink-0 active:scale-95 transition-transform"
          >
            <Icon name="statsSq" size={22} />
          </button>
        </div>

        {/* ── баланс ── */}
        <div className="mt-[113px] flex items-center justify-center gap-[14.9px] px-4">
          <button
            onClick={() => toast('🙂', 'Демо: поповнення недоступне')}
            className="relative w-[34.4px] h-[34.4px] rounded-full bg-white/[0.15] grid place-items-center shrink-0 active:scale-95 transition-transform"
          >
            <span className="absolute inset-0 m-auto w-[17.5px] h-[17.5px] rounded-full bg-white/[0.16]" />
            <svg width="12" height="12" viewBox="0 0 12 12" className="relative" aria-hidden>
              <path d="M6 1.6v8.8M1.6 6h8.8" stroke="#54469a" strokeWidth="2.1" strokeLinecap="round" />
            </svg>
          </button>
          <button
            onClick={() => setHidden((v) => !v)}
            className={`font-bold text-white tracking-[-0.005em] leading-none whitespace-nowrap ${
              balanceStr.length > 9 ? 'text-[46px]' : 'text-[52.5px]'
            }`}
          >
            {balanceStr}
          </button>
        </div>

        {/* ── 3D-карусель ── */}
        <div
          className="relative mt-[41.7px] h-[131px] overflow-hidden"
          onTouchStart={(e) => setSwipeX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (swipeX === null) return;
            const dx = e.changedTouches[0].clientX - swipeX;
            setSwipeX(null);
            if (Math.abs(dx) < 40) return;
            setSel((v) => Math.min(ordered.length - 1, Math.max(0, v + (dx < 0 ? 1 : -1))));
          }}
        >
          <div className="absolute inset-0" style={{ perspective: '658px' }}>
            {/* следующая карта — только край справа */}
            {next && (
              <button
                onClick={() => setSel((v) => Math.min(ordered.length - 1, v + 1))}
                className="absolute left-1/2 top-[-7.4px] z-[1] w-[315.3px] -ml-[157.6px]"
                style={{
                  transform: 'translate3d(61px,62.6px,-54.2px) rotateX(45deg) rotateY(-30deg)',
                  transformStyle: 'preserve-3d',
                  clipPath: 'polygon(98.6% 0, 100% 0, 100% 100%, 88.1% 100%)',
                }}
                aria-label="Наступна картка"
              >
                <CardTile card={next} plain />
              </button>
            )}

            <div
              className="absolute left-1/2 top-[-7.4px] z-[2] w-[315.3px] -ml-[157.6px]"
              style={{
                transform: 'rotateX(64.4deg)',
                transformStyle: 'preserve-3d',
                transformOrigin: '50% 50%',
              }}
            >
              <button onClick={() => onOpenCard(card.id)} className="block w-full active:brightness-[0.98] transition-[filter]">
                <CardTile card={card} />
              </button>
              {/* торец карточки */}
              <div
                className="w-full h-[23.5px]"
                style={{
                  transformOrigin: 'top',
                  transform: 'rotateX(-90deg)',
                  background: 'linear-gradient(180deg,#c3c2d0 0%,#e9e8ee 55%,#efeef4 100%)',
                  borderRadius: '0 0 10px 10px',
                }}
              />
            </div>
          </div>
          {/* красный торец следующей карты (слайвер) */}
          <div
            className="absolute left-[395px] top-[121.9px] w-[35px] h-[7.1px]"
            style={{
              background: 'linear-gradient(180deg,#a3263a 0%,#fb4d54 100%)',
              borderRadius: '0 0 9px 0',
            }}
          />
        </div>

        {/* ── все карты ── */}
        <div className="flex justify-center mt-[30.5px]">
          <button
            onClick={() => setAllOpen(true)}
            className="h-[26.7px] flex items-center gap-[6.9px] rounded-full bg-black/40 px-[12.2px] text-white text-[13.5px] font-medium active:scale-[0.97] transition-transform"
          >
            <Icon name="tabCards" size={13} />
            Усі картки
          </button>
        </div>

        {/* ── быстрые действия ── */}
        <div className="mt-[28.5px] px-[16px] grid grid-cols-3">
          {ACTIONS.map((a) => (
            <button
              key={a.key}
              onClick={() => toast('🙂', 'Демо: платіж недоступний')}
              className="flex flex-col items-center active:scale-[0.95] transition-transform"
            >
              <span className="w-[60.5px] h-[60.5px] rounded-full bg-[#06060e] grid place-items-center text-[#d8c9ff]">
                <Icon name={a.icon} size={29} />
              </span>
              <span className="mt-[12.2px] text-[14px] leading-[17.7px] font-medium tracking-[-0.03em] text-center whitespace-pre-line text-[#e6e3f5]">
                {a.label}
              </span>
            </button>
          ))}
        </div>

        {/* ── операции ── */}
        <div className="mx-[18px] mt-[13.3px] h-[290px] rounded-[28px] bg-[#272727] pt-[27.9px] overflow-hidden">
          <div className="relative flex h-[22px] items-center justify-between px-[18.3px]">
            <span className="text-[16.5px] font-bold leading-[22px] text-white">
              Операції
            </span>
            <button
              onClick={() => toast('🙂', 'Повна виписка — демо')}
              className="absolute right-[16px] -top-[2.5px] h-[26.5px] flex items-center gap-[6px] rounded-full bg-[#32323a] px-[17px] text-[14px] font-medium text-[#b8b6f2] active:scale-95 transition-transform"
            >
              Усі
              <Icon name="chevron" size={9} />
            </button>
          </div>

          <div className="mt-[29.6px]">
            {items.length === 0 ? (
              <div className="h-[180px] grid place-items-center">
                <span className="text-[17px] font-medium text-white/60">
                  Тут буде ваша виписка 🏄
                </span>
              </div>
            ) : (
              items.map((tx, i) => (
                <button
                  key={tx.id}
                  onClick={() =>
                    toast(
                      tx.declined ? '⚠️' : tx.emoji,
                      tx.declined
                        ? `${tx.merchant} — відхилено: недостатньо коштів (демо)`
                        : `${tx.merchant} · ${tx.category} — демо-операція`,
                    )
                  }
                  className="w-full h-[79.5px] flex items-start pl-[17.4px] pr-[18.3px] text-left active:opacity-70"
                >
                  <span
                    className={`w-[43.3px] h-[43.3px] rounded-full grid place-items-center shrink-0 ${
                      tx.merchant === 'OpenAI'
                        ? 'bg-white text-[#101014]'
                        : 'bg-white/10 text-white'
                    }`}
                  >
                    {tx.merchant === 'OpenAI' ? (
                      <Icon name="openai" size={26} />
                    ) : (
                      <span className="text-[20px]">{tx.emoji}</span>
                    )}
                  </span>

                  <span className="flex-1 min-w-0 ml-[18.7px]">
                    <span className="block text-[16.5px] font-medium leading-[21px] text-white truncate">
                      {tx.merchant}
                    </span>
                    {tx.declined ? (
                      <span className="mt-[4.5px] flex items-center gap-[6.1px]">
                        <span className="w-[16.8px] h-[16.8px] rounded-full bg-[#fb5a60] text-white grid place-items-center shrink-0">
                          <svg width="9" height="9" viewBox="0 0 12 12" fill="none" aria-hidden>
                            <path
                              d="M2.5 2.5l7 7M9.5 2.5l-7 7"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                            />
                          </svg>
                        </span>
                        <span className="text-[14.7px] leading-[18px] text-[#aeaeae] truncate">
                          Недостатньо коштів…
                        </span>
                      </span>
                    ) : (
                      <span className="mt-[4.5px] block text-[14px] leading-[18px] text-[#aeaeae] truncate">
                        {tx.category}
                      </span>
                    )}
                  </span>

                  <span
                    className={`shrink-0 mt-[8px] text-[18.3px] font-medium num ${
                      tx.declined ? 'text-[#fb5a60]' : tx.amount > 0 ? 'text-[#3ed071]' : 'text-white'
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

        {/* ── лимиты ── */}
        <div
          className="mx-[18px] mt-[18px] h-[70.3px] rounded-[22px] p-[2px]"
          style={{
            background: 'linear-gradient(90deg,#8a12ff 0%,#4b3cff 48%,#00e0c6 100%)',
          }}
        >
          <div className="h-full rounded-[20px] bg-[#272727] grid grid-cols-2 items-center">
            <button
              onClick={() => toast('🏦', 'Ліміти та обмеження — демо')}
              className="flex h-full items-center pl-[36.7px] pr-[6px] text-left active:opacity-70"
            >
              <Icon name="bank" size={26} className="text-[#a13dff] shrink-0 -translate-y-[2px]" />
              <span className="ml-[11.5px] text-[14px] font-medium leading-[16px] text-white whitespace-pre-line">
                {'Ліміти та\nобмеження'}
              </span>
            </button>
            <button
              onClick={() => toast('🌍', 'Тим, хто за кордоном — демо')}
              className="relative flex h-full items-center pl-[12.1px] pr-[6px] text-left active:opacity-70"
            >
              <span className="absolute left-0 top-1/2 h-[37px] w-px -translate-y-1/2 bg-white/20" />
              <Icon name="globe" size={26} className="text-[#00cbb0] shrink-0" />
              <span className="ml-[9.1px] text-[14px] font-medium leading-[16px] text-white whitespace-pre-line">
                {'Тим, хто за\nкордоном'}
              </span>
            </button>
          </div>
        </div>

        {/* ── корисне ── */}
        <div className="mx-[18px] mt-[18.2px] rounded-[28px] bg-[#272727] px-[17.4px] pt-[17px] pb-[20px]">
          <h2 className="pl-[1.5px] text-[18.9px] font-bold leading-[24px] text-white">
            Корисне
          </h2>

          <div className="mt-[17.9px] grid h-[70.3px] grid-cols-2 items-center rounded-[17px] bg-[#343434]">
            <button
              onClick={() => toast('💵', 'Курси валют — демо')}
              className="flex h-full items-center pl-[50px] text-left active:opacity-70"
            >
              <img src="/img/mono/flag-us.png" alt="" className="w-[32px] h-[32px] rounded-full shrink-0" />
              <span className="ml-[13.3px] self-start mt-[16.4px]">
                <span className="block text-[13.5px] leading-[13px] text-[#a2a2a2]">Долар</span>
                <span className="block text-[17.8px] font-medium leading-[18px] text-white num whitespace-nowrap">
                  45.43 / 45.83
                </span>
              </span>
            </button>
            <button
              onClick={() => toast('💶', 'Курси валют — демо')}
              className="flex h-full items-center pl-[31px] text-left active:opacity-70"
            >
              <img src="/img/mono/flag-eu.png" alt="" className="w-[32px] h-[32px] rounded-full shrink-0" />
              <span className="ml-[13.3px] self-start mt-[16.4px]">
                <span className="block text-[13.5px] leading-[13px] text-[#a2a2a2]">Євро</span>
                <span className="block text-[17.8px] font-medium leading-[18px] text-white num whitespace-nowrap">
                  50.25 / 50.95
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
                onClick={() => toast('🙂', `${t.label} — демо`)}
                className="h-[124.6px] rounded-[17px] bg-[#343434] flex flex-col items-center pt-[21.2px] active:scale-[0.98] transition-transform"
              >
                <span style={{ color: t.color }}>
                  <Icon name={t.icon} size={30} />
                </span>
                <span className="mt-[16px] text-[14px] font-medium leading-[17.7px] text-white text-center">
                  {t.label}
                </span>
              </button>
            ))}
          </div>

          {/* две широкие плитки */}
          <div className="mt-[18.55px] grid grid-cols-2 gap-[18.6px]">
            {(
              [
                { img: 'ic-receipts.png', label: 'Виписки та довідки' },
                { img: 'ic-tariffs.png', label: 'Умови і тарифи' },
              ] as const
            ).map((t) => (
              <button
                key={t.label}
                onClick={() => toast('📄', `${t.label} — демо`)}
                className="h-[75.4px] rounded-[17px] bg-[#343434] flex flex-col items-center pt-[11.7px] active:scale-[0.98] transition-transform"
              >
                <img src={`/img/mono/${t.img}`} alt="" className="h-[24px] w-auto object-contain" />
                <span className="mt-[8px] text-[15px] font-medium leading-[18px] text-white text-center">
                  {t.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── маркет ── */}
        <div className="mx-[18px] mt-[20.6px] rounded-[28px] bg-[#272727] pt-[13.4px] pb-[17.4px]">
          <h2 className="px-[18px] text-[16.5px] font-bold leading-[22px] text-white flex items-center gap-[7px]">
            В маркеті від 10 платежів на все
            <span className="text-[19px] leading-none">😺</span>
          </h2>

          <div className="mt-[18.8px] px-[23px] grid grid-cols-4 gap-x-[33.9px]">
            {CATEGORIES.map((c) => (
              <button
                key={c.label}
                onClick={() => toast('🛍', `${c.label.replace('\n', ' ')} — демо`)}
                className="w-[61.4px] flex flex-col items-center active:scale-[0.97] transition-transform"
              >
                {c.img ? (
                  <img
                    src={`/img/mono/${c.img}`}
                    alt=""
                    draggable={false}
                    className="w-[61.4px] h-[61.8px] rounded-[14px] object-cover"
                  />
                ) : (
                  <span className="h-[61.8px] w-[61.4px] rounded-[14px] bg-[#343434]" />
                )}
                <span className="mt-[9.5px] relative -top-[0.3px] block w-[95.3px] h-[41.35px] shrink-0 text-[11.8px] font-medium leading-[16.5px] tracking-[-0.01em] text-white text-center whitespace-pre-line">
                  {c.label}
                </span>
              </button>
            ))}
          </div>

          <h2 className="px-[18px] mt-[7.1px] text-[16.5px] font-bold leading-[22px] text-white flex items-center gap-[6px]">
            Найгарячіше на Маркеті
            <span className="text-[18px] leading-none">🔥</span>
          </h2>

          <div className="mt-[19.3px] pl-[17.4px] flex gap-[13.5px] overflow-x-auto no-scrollbar">
            {PRODUCTS.map((p) => (
              <button
                key={p.img}
                onClick={() => toast('🛒', 'Демо-товар: гроші не справжні, як і товар')}
                className="w-[145.2px] shrink-0 text-left active:scale-[0.98] transition-transform"
              >
                <span className="relative block h-[123.3px] w-full overflow-hidden rounded-[13px] bg-white">
                  {p.partial ? (
                    <img
                      src={`/img/mono/${p.img}`}
                      alt=""
                      draggable={false}
                      className="absolute left-0 top-0 h-full w-auto max-w-none"
                    />
                  ) : (
                    <img
                      src={`/img/mono/${p.img}`}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  )}
                </span>

                <span className="mt-[9.3px] block h-[32.7px] text-[12.2px] font-medium leading-[16.4px] text-white">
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

                <span className="mt-[8.4px] block text-[17.8px] font-semibold leading-[21px] text-white num">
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
                    {c.number ? `** ${c.number.split('•• ')[1] ?? ''}` : '••'}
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

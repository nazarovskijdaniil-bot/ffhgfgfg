import { useEffect, useState } from 'react';
import type { Card } from '../data/types';
import { TXS, USER } from '../data/mock';
import { fmt, fmtDot, curSymbol } from '../lib/format';
import { useToast, useLayout } from '../state';
import { useBank } from '../bank';
import { Icon, type IconName } from './Icon';
import { FlippableCard } from './CardVisual';
import { sheetGradient } from './cardGradients';
import { TxList } from './TxList';

const LIMITS: Partial<Record<string, number>> = { black: 20_000, white: 5_000 };

export function CardSheet({
  card,
  onClose,
  dark = true,
}: {
  card: Card;
  onClose: () => void;
  dark?: boolean;
}) {
  const toast = useToast();
  const { desktop } = useLayout();
  const { opsFor } = useBank();
  const light = !desktop; // мобильный → полноэкранный тёмный индиго-экран
  const s = curSymbol(card.currency);
  const items = [...opsFor(card.id), ...TXS.filter((t) => t.cardId === card.id)].sort(
    (a, b) => +new Date(b.date) - +new Date(a.date),
  );
  const limit = LIMITS[card.id];

  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [onClose]);

  const copy = async (v: string, label: string) => {
    try {
      await navigator.clipboard.writeText(v);
      toast('📋', `${label} скопійовано ✓`);
    } catch {
      toast('📋', `${label}: ${v}`);
    }
  };

  /* ---------- мобильный полноэкранный вариант ---------- */
  if (light) {
    return <MobileCardDetail card={card} onClose={onClose} copy={copy} dark={dark} />;
  }

  /* ---------- десктопный вариант (тёмный bottom-sheet) ---------- */
  const ACT: { icon: IconName; label: string }[] = [
    { icon: 'plus', label: 'Поповнити' },
    { icon: 'send', label: 'Переказати' },
    { icon: 'qr', label: 'QR-код' },
    { icon: 'history', label: 'Виписка' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="sheet-up w-full sm:w-[560px] max-h-[92vh] sm:max-h-[86vh] overflow-y-auto no-scrollbar rounded-t-[26px] sm:rounded-[26px] bg-bg border border-line/60 pb-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-bg/90 backdrop-blur z-10 flex items-center gap-3 px-4 pt-4 pb-3">
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full grid place-items-center bg-surface text-txt2 hover:text-white"
          >
            <Icon name="back" size={20} />
          </button>
          <span className="font-semibold text-[17px] truncate">{card.name}</span>
          <span className="ml-auto text-[15px] font-semibold num">{fmt(card.balance, s)}</span>
        </div>

        <div className="px-4 flex flex-col gap-5">
          <FlippableCard card={card} />

          <div className="grid grid-cols-4 gap-2">
            {ACT.map((a) => (
              <button
                key={a.label}
                onClick={() => {}}
                className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-surface hover:bg-surface2 active:scale-[0.97] transition-all"
              >
                <Icon name={a.icon} size={22} />
                <span className="text-[11px] text-txt2">{a.label}</span>
              </button>
            ))}
          </div>

          {limit && (
            <div className="rounded-[22px] p-4 bg-surface">
              <div className="flex items-center justify-between text-[13px] text-txt2">
                <span>Кредитний ліміт</span>
                <span className="num">{fmt(limit)}</span>
              </div>
              <div className="mt-2.5 h-1.5 rounded-full overflow-hidden bg-surface2">
                <div className="h-full w-[16%] rounded-full bg-sun" />
              </div>
              <div className="mt-2 text-[12px] text-txt2 num">
                Використано {fmt(3200)} · доступно {fmt(limit - 3200)}
              </div>
            </div>
          )}

          {card.kind === 'jar' && (
            <div className="rounded-[22px] p-4 text-[13px] leading-relaxed bg-surface text-txt2">
              🍯 Скарбничка накопичує на відпустку. Мета — 25 000 ₴. Море чекає.
            </div>
          )}

          {card.kind !== 'jar' && (
            <div className="rounded-[22px] overflow-hidden bg-surface">
              <div className="px-4 pt-3.5 pb-1 text-[13px] text-txt2">Реквізити</div>
              {(
                [
                  ['Номер картки', card.full ?? ''],
                  ['Отримувач', USER.fullName.toUpperCase()],
                  ['Строк дії', card.exp ?? ''],
                  ['CVV', card.cvv ?? ''],
                ] as const
              ).map(([label, value]) => (
                <button
                  key={label}
                  onClick={() => copy(value, label)}
                  className="w-full flex items-center justify-between px-4 py-3 text-left border-t border-line/30 hover:bg-surface2/50"
                >
                  <span className="text-[13px] text-txt2">{label}</span>
                  <span className="flex items-center gap-2">
                    <span className="text-[15px] font-medium num tracking-wide text-white">
                      {value}
                    </span>
                    <Icon name="copy" size={16} className="text-txt2" />
                  </span>
                </button>
              ))}
            </div>
          )}

          <div>
            <div className="px-1 pb-2 text-[15px] font-semibold">Операції</div>
            <TxList variant="card" items={items} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= мобильный полноэкранный экран карты ================= */

function MobileCardDetail({
  card,
  onClose,
  copy,
  dark,
}: {
  card: Card;
  onClose: () => void;
  copy: (v: string, label: string) => void;
  dark: boolean;
}) {
  const { opsFor } = useBank();
  const [req, setReq] = useState(false);
  const items = [...opsFor(card.id), ...TXS.filter((t) => t.cardId === card.id)].sort(
    (a, b) => +new Date(b.date) - +new Date(a.date),
  );
  const limit = LIMITS[card.id];
  const s = curSymbol(card.currency);

  const g1: { icon: IconName; title: string; sub?: string }[] = [
    { icon: 'apple', title: 'Налаштування Apple Pay', sub: 'Обрати скін картки — у нас їх багато' },
    { icon: 'lock', title: 'Заблокувати картку', sub: 'Ви завжди зможете її розблокувати' },
  ];
  const g2: { icon: IconName; title: string; sub?: string }[] = [
    { icon: 'at', title: 'Підписки та сервіси', sub: 'Керування списаннями з картки' },
    { icon: 'cardPerson', title: 'Відкрити доступ до рахунку' },
  ];

  const Group = ({ rows }: { rows: typeof g1 }) => (
    <div className="bg-white/10 rounded-[26px] overflow-hidden divide-y divide-white/[0.06]">
      {rows.map((r) => (
        <button
          key={r.title}
          onClick={() => {}}
          className="w-full flex items-center gap-4 px-4 py-3.5 text-left active:bg-white/[0.06]"
        >
          <span className="text-white w-7 grid place-items-center shrink-0">
            <Icon name={r.icon} size={24} />
          </span>
          <span className="min-w-0">
            <span className="block text-[16px] font-semibold text-white leading-snug">
              {r.title}
            </span>
            {r.sub && (
              <span className="block text-[13px] text-white/50 mt-0.5 leading-snug">{r.sub}</span>
            )}
          </span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50">
      {/* фон = градієнт цієї картки (як на головній): з'являється плавно, карти «підйом» не стосується */}
      <div aria-hidden className="absolute inset-0 fade-in" style={{ background: sheetGradient(card.kind, dark) }} />

      <div
        className="absolute inset-0 overflow-y-auto no-scrollbar"
        style={{
          paddingTop: 'calc(14px + var(--safe-top))',
          paddingBottom: 'calc(32px + var(--safe-bottom))',
        }}
      >
        <div className="sheet-content-rise">
          <button
            onClick={onClose}
            className="w-11 h-11 grid place-items-center text-white ml-3 active:scale-95 transition-transform"
          >
            <Icon name="x" size={30} />
          </button>
        </div>

        <div className="px-4 mt-2">
          <div className="sheet-content-rise flex items-center justify-between px-1 pb-3">
            <span className="text-[17px] font-semibold text-white">{card.name}</span>
            <span className="text-[16px] font-semibold text-white num">
              {fmtDot(card.balance, s)}
            </span>
          </div>

          {/* карта нового образца: без номера, имя + VISA; «піднімається» з позиції каруселі */}
          <div className="card-rise" style={{ perspective: 1000 }}>
            <button
              onClick={() => setReq((v) => !v)}
              className="w-full aspect-[1.586] rounded-[24px] px-6 pt-6 pb-5 flex flex-col justify-between select-none active:scale-[0.99] transition-transform"
              style={{
                background: 'linear-gradient(165deg,#fdfdfe 0%,#eef0f3 55%,#dfe1e6 100%)',
                boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
              }}
            >
          <span className="text-left">
            <span className="block font-extrabold text-[26px] tracking-tight leading-none text-[#1d1d22]">
              mono<span className="opacity-60">bank</span>
            </span>
            <span className="block text-[9px] tracking-[0.3em] opacity-50 uppercase mt-1 text-[#1d1d22]">
              Universal Bank
            </span>
          </span>
          <span className="flex items-end justify-between gap-3">
            <span className="font-mono text-[17px] tracking-[0.22em] text-[#26262b] uppercase">
              {USER.fullName}
            </span>
            <span className="italic font-black text-[24px] leading-none tracking-tight text-[#1a1f71]">
              VISA
            </span>
          </span>
          </button>
          </div>

          {/* решта контенту доїжджає слідом із затримкою */}
          <div className="sheet-content-rise">
            <div className="text-center text-[14px] text-white/55 mt-3">
              {req ? 'Реквізити нижче ⬇' : 'Торкніться, щоб побачити реквізити'}
            </div>

        {req && card.kind !== 'jar' && (
          <div className="bg-white/10 rounded-[26px] overflow-hidden divide-y divide-white/[0.06] mt-4">
            {(
              [
                ['Номер картки', card.full ?? ''],
                ['Отримувач', USER.fullName.toUpperCase()],
                ['Строк дії', card.exp ?? ''],
                ['CVV', card.cvv ?? ''],
              ] as const
            ).map(([label, value]) => (
              <button
                key={label}
                onClick={() => copy(value, label)}
                className="w-full flex items-center justify-between px-4 py-3 text-left active:bg-white/[0.06]"
              >
                <span className="text-[14px] text-white/50">{label}</span>
                <span className="flex items-center gap-2">
                  <span className="text-[15px] font-medium num tracking-wide text-white">
                    {value}
                  </span>
                  <Icon name="copy" size={16} className="text-white/50" />
                </span>
              </button>
            ))}
          </div>
        )}

        {limit && (
          <div className="bg-white/10 rounded-[26px] p-4 mt-4">
            <div className="flex items-center justify-between text-[13px] text-white/50">
              <span>Кредитний ліміт</span>
              <span className="num">{fmt(limit)}</span>
            </div>
            <div className="mt-2.5 h-1.5 rounded-full overflow-hidden bg-white/15">
              <div className="h-full w-[16%] rounded-full bg-sun" />
            </div>
            <div className="mt-2 text-[12px] text-white/50 num">
              Використано {fmt(3200)} · доступно {fmt(limit - 3200)}
            </div>
          </div>
        )}

        <button
          onClick={() => {}}
          className="w-full bg-black/25 rounded-full px-5 py-3.5 flex items-center gap-4 text-left mt-5 active:bg-black/35"
        >
          <span className="text-white shrink-0">
            <Icon name="gear" size={24} />
          </span>
          <span>
            <span className="block text-[16px] font-semibold text-white">Налаштування оплат</span>
            <span className="block text-[13px] text-white/50">Додаткові перевірки</span>
          </span>
        </button>

        <div className="text-[21px] font-bold text-white tracking-tight px-1 mt-7 mb-2.5">
          {card.name}
        </div>
        <Group rows={g1} />
        <div className="h-3" />
        <Group rows={g2} />

        {card.kind === 'jar' && (
          <div className="bg-white/10 rounded-[26px] p-4 mt-4 text-[14px] text-white/70 leading-relaxed">
            🍯 Скарбничка накопичує на відпустку. Мета — 25 000 ₴. Море чекає.
          </div>
        )}

        <div className="text-[19px] font-bold text-white tracking-tight px-1 mt-8 mb-1">
          Операції
        </div>
        {items.length === 0 ? (
          <div className="h-[220px] grid place-items-center">
            <span className="text-[17px] font-semibold text-white/70">
              Тут буде ваша виписка 🏄
            </span>
          </div>
        ) : (
          <TxList variant="darkPanel" items={items} />
        )}
          </div>
        </div>
      </div>
    </div>
  );
}

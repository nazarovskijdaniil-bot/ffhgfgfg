import { useEffect, useMemo, useState } from 'react';
import { CARDS } from '../data/mock';
import type { Card } from '../data/types';
import { useBank } from '../bank';
import { curSymbol, fmtDot, timeHM, dayLabel } from '../lib/format';
import { Icon } from '../components/Icon';
import { MaskIcon } from '../components/MaskIcon';

type CardKind = Card['kind'];

const KIND_LABEL: Record<CardKind, string> = {
  black: 'Чорна',
  white: 'Біла',
  navy: 'Євро',
  kid: 'Дитяча',
  jar: 'Скарбничка',
  cashback: 'Кешбек',
};

const KIND_DOT: Record<CardKind, string> = {
  black: 'bg-[#101a4e]',
  white: 'bg-[#381d60]',
  navy: 'bg-[#52175b]',
  kid: 'bg-[#2a4894]',
  jar: 'bg-[#1e5c45]',
  cashback: 'bg-[#541d92]',
};

/** Швидкі операції: сума одразу зі знаком */
const QUICK: { key: string; label: string; emoji: string; merchant: string; category: string; amount: number }[] = [
  { key: 'coffee', label: 'Кава', emoji: '☕', merchant: 'Aroma Kava', category: 'Кафе', amount: -86 },
  { key: 'shop', label: 'Магазин', emoji: '🛒', merchant: 'Сільпо', category: 'Продукти', amount: -1247.3 },
  { key: 'taxi', label: 'Таксі', emoji: '🚕', merchant: 'Bolt', category: 'Таксі', amount: -214.5 },
  { key: 'salary', label: 'Зарплата', emoji: '💰', merchant: 'Зарплата, ТОВ «Ромашка»', category: 'Надходження', amount: 42500 },
  { key: 'gift', label: 'Переказ', emoji: '💌', merchant: 'Переказ від Ірина', category: 'Переказ', amount: 1500 },
  { key: 'topup', label: 'Поповнення', emoji: '⬆️', merchant: 'Поповнення картки', category: 'Поповнення', amount: 3000 },
];

/** парсер «1234,56» → number | null */
function parseAmount(raw: string, max: number): number | null {
  const v = raw.trim().replace(',', '.');
  if (!v || !/^\d+(\.\d{1,2})?$/.test(v)) return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0 || n > max) return null;
  return n;
}

function OpRow({
  op,
  symbol,
  onRemove,
}: {
  op: ReturnType<typeof useBank>['ops'][number];
  symbol: string;
  onRemove: () => void;
}) {
  return (
    <div className="w-full h-[58px] flex items-center pl-[16px] pr-[10px]">
      <span className="w-[40px] h-[40px] rounded-full bg-white/10 grid place-items-center text-[19px] shrink-0">
        {op.emoji}
      </span>
      <span className="flex-1 min-w-0 ml-[14px]">
        <span className="block text-[15px] font-[600] leading-[19px] truncate text-[#e2e2e2]">
          {op.merchant}
        </span>
        <span className="mt-[2px] block text-[13px] leading-[16px] truncate text-[#a0a0a0]">
          {op.category} · {dayLabel(op.date)} {timeHM(op.date)}
        </span>
      </span>
      <span
        className={`shrink-0 text-[16px] font-[500] num ${
          op.amount > 0 ? 'text-[#3ed071]' : 'text-[#e6e6e6]'
        }`}
      >
        {op.amount < 0 ? '-' : '+'}
        {fmtDot(Math.abs(op.amount), '').trim()}
        <span className="ml-[3px]">{symbol}</span>
      </span>
      <button
        onClick={onRemove}
        aria-label="Видалити операцію"
        className="ml-[8px] w-8 h-8 rounded-full grid place-items-center text-[#fb5a60] active:bg-white/10 transition-colors shrink-0"
      >
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}

export function FopPanel({ onBack }: { onBack: () => void }) {
  const { balanceOf, opsFor, setBalance, addOp, removeOp, resetBank } = useBank();
  const [selId, setSelId] = useState<string>('black');
  const [balEdit, setBalEdit] = useState(false);
  const [balAmount, setBalAmount] = useState('');
  const [opAmount, setOpAmount] = useState('');
  const [positive, setPositive] = useState(false);
  const [merchant, setMerchant] = useState('');
  const [flash, setFlash] = useState('');
  const [resetArmed, setResetArmed] = useState(false);

  const card = (CARDS.find((c) => c.id === selId) ?? CARDS[0]) as Card;
  const s = curSymbol(card.currency);
  const isUah = s === '₴';
  const value = balanceOf(card.id, card.balance);

  const parsedBal = parseAmount(balAmount, 999_999_999);
  const parsedOp = parseAmount(opAmount, 500_000);
  const cardOps = useMemo(() => opsFor(card.id), [opsFor, card.id]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(''), 1500);
    return () => clearTimeout(t);
  }, [flash]);

  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onBack();
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [onBack]);

  const applyBalance = () => {
    if (parsedBal === null) return;
    setBalance(card.id, parsedBal);
    setBalEdit(false);
    setBalAmount('');
    setFlash(`Баланс ${KIND_LABEL[card.kind].toLowerCase()} картки оновлено`);
  };

  const applyQuick = (q: (typeof QUICK)[number]) => {
    addOp({
      cardId: card.id,
      emoji: q.emoji,
      merchant: q.merchant,
      category: q.category,
      amount: q.amount,
    });
    setFlash(`${q.emoji} ${q.label}: ${q.amount > 0 ? '+' : ''}${q.amount} ${s}`);
  };

  const addCustom = () => {
    if (parsedOp === null) return;
    const amount = positive ? parsedOp : -parsedOp;
    addOp({
      cardId: card.id,
      emoji: positive ? '⬆️' : '🧾',
      merchant: merchant.trim() || (positive ? 'Поповнення картки' : 'Операція ФОП'),
      category: positive ? 'Поповнення' : 'Інше',
      amount,
    });
    setMerchant('');
    setOpAmount('');
    setFlash(`${amount > 0 ? '+' : ''}${fmtDot(amount, '').trim()} ${s} — операцію додано`);
  };

  const doResetAll = () => {
    if (!resetArmed) {
      setResetArmed(true);
      setTimeout(() => setResetArmed(false), 3000);
      return;
    }
    resetBank();
    setResetArmed(false);
    setBalEdit(false);
    setBalAmount('');
    setFlash('Демо-дані скинуто до початкових');
  };

  const clearCardOps = () => {
    for (const o of cardOps) removeOp(o.id);
    setFlash('Створені операції картки видалено, баланс відновлено');
  };

  return (
    <div className="fixed inset-0 z-[90] bg-[#101010] fade-in">
      <div className="relative mx-auto h-[100dvh] w-full max-w-[430px] overflow-y-auto no-scrollbar bg-[#101010] pb-[calc(24px+var(--safe-bottom))]">
        {/* хедер */}
        <div className="px-4 pt-[calc(8px+var(--safe-top))] flex items-center gap-3">
          <button
            onClick={onBack}
            aria-label="Назад"
            className="w-10 h-10 -ml-2 grid place-items-center text-white active:opacity-60 transition-opacity"
          >
            <Icon name="back" size={26} />
          </button>
          <span className="text-[19px] font-[500] text-white">ФОП-панель</span>
          <span className="flex-1" />
          <button
            onClick={doResetAll}
            className={`h-8 rounded-full px-[14px] text-[13px] font-[400] transition-colors ${
              resetArmed
                ? 'bg-[#fb5a60] text-white'
                : 'bg-white/10 text-[#fb5a60] active:opacity-70'
            }`}
          >
            {resetArmed ? 'Точно скинути?' : 'Скинути все'}
          </button>
        </div>

        {flash && (
          <div className="mx-4 mt-2 rounded-[14px] bg-[#173324] px-4 py-2.5 text-[14px] text-[#3ed071]">
            {flash}
          </div>
        )}

        {/* вибір картки */}
        <div className="mt-4 px-4 flex gap-2 overflow-x-auto no-scrollbar">
          {CARDS.map((c) => {
            const on = c.id === selId;
            return (
              <button
                key={c.id}
                onClick={() => {
                  setSelId(c.id);
                  setBalEdit(false);
                  setBalAmount('');
                }}
                className={`shrink-0 h-9 rounded-full px-[14px] flex items-center gap-2 text-[13.5px] font-[500] transition-all ${
                  on ? 'bg-white text-[#101010]' : 'bg-white/10 text-white/80 active:opacity-70'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${KIND_DOT[c.kind]}`} />
                {KIND_LABEL[c.kind]}
              </button>
            );
          })}
        </div>

        {/* поточний баланс */}
        <div className="mx-4 mt-4 rounded-[22px] bg-white/[0.07] px-5 pt-4 pb-[18px]">
          <div className="text-[13px] text-white/50">{card.name} · поточний баланс</div>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-[38px] font-[700] leading-none text-white num whitespace-nowrap">
              {fmtDot(value, '').trim()}
            </span>
            {isUah ? (
              <MaskIcon name="hryvnia" size={26} className="text-white" />
            ) : (
              <span className="text-[24px] font-[700] text-white">{s}</span>
            )}
          </div>

          {balEdit ? (
            <div className="mt-3">
              <div className="flex items-center rounded-[16px] bg-white/10 h-12 px-4">
                <input
                  inputMode="decimal"
                  autoFocus
                  placeholder="Новий баланс"
                  value={balAmount}
                  onChange={(e) => setBalAmount(e.target.value.replace(/[^\d.,]/g, ''))}
                  onKeyDown={(e) => e.key === 'Enter' && applyBalance()}
                  className="flex-1 bg-transparent outline-none text-[17px] text-white placeholder:text-white/35"
                />
                <span className="text-[17px] text-white/60 ml-2">{s}</span>
              </div>
              {balAmount.trim() !== '' && parsedBal === null && (
                <div className="mt-2 text-[12.5px] text-[#fb5a60]">
                  Введіть суму від 0.01 до 999 999 999
                </div>
              )}
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => {
                    setBalEdit(false);
                    setBalAmount('');
                  }}
                  className="h-11 flex-1 rounded-full bg-white/10 text-[15px] font-[500] text-white active:opacity-70 transition-opacity"
                >
                  Скасувати
                </button>
                <button
                  onClick={applyBalance}
                  disabled={parsedBal === null}
                  className="h-11 flex-1 rounded-full bg-[#f4ca19] text-[15px] font-[600] text-[#101010] active:opacity-80 transition-opacity disabled:opacity-35"
                >
                  Зберегти
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => {
                setBalEdit(true);
                setBalAmount('');
              }}
              className="mt-3 w-full h-11 rounded-full bg-white/10 text-[15px] font-[500] text-white active:opacity-70 transition-opacity"
            >
              Змінити баланс
            </button>
          )}
        </div>

        {/* швидкі операції */}
        <div className="mx-4 mt-4">
          <div className="text-[15px] font-[600] text-white">Швидкі операції</div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {QUICK.map((q) => (
              <button
                key={q.key}
                onClick={() => applyQuick(q)}
                className="h-[74px] rounded-[18px] bg-white/[0.07] flex flex-col items-center justify-center gap-1 active:scale-[0.97] transition-transform"
              >
                <span className="text-[20px]">{q.emoji}</span>
                <span className="text-[12.5px] text-white/75">{q.label}</span>
                <span className={`text-[11px] num ${q.amount > 0 ? 'text-[#3ed071]' : 'text-white/45'}`}>
                  {q.amount > 0 ? '+' : ''}
                  {q.amount} {s}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* власна операція */}
        <div className="mx-4 mt-4 rounded-[22px] bg-white/[0.07] px-5 pt-4 pb-[18px]">
          <div className="text-[15px] font-[600] text-white">Свої суми</div>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 flex items-center rounded-[16px] bg-white/10 h-12 px-4">
              <span className="text-[17px] text-white/60 mr-2 w-4">{positive ? '+' : '−'}</span>
              <input
                inputMode="decimal"
                placeholder="Сума"
                value={opAmount}
                onChange={(e) => setOpAmount(e.target.value.replace(/[^\d.,]/g, ''))}
                onKeyDown={(e) => e.key === 'Enter' && addCustom()}
                className="flex-1 bg-transparent outline-none text-[17px] text-white placeholder:text-white/35"
              />
            </div>
            <button
              onClick={() => setPositive((v) => !v)}
              aria-label="Знак суми"
              className={`w-12 h-12 rounded-[16px] grid place-items-center text-[18px] font-[600] transition-colors ${
                positive ? 'bg-[#173324] text-[#3ed071]' : 'bg-white/10 text-white/70'
              }`}
            >
              ±
            </button>
          </div>
          {opAmount.trim() !== '' && parsedOp === null && (
            <div className="mt-2 text-[12.5px] text-[#fb5a60]">
              Сума від 0.01 до 500 000
            </div>
          )}
          <input
            placeholder="Назва (наприклад «Кава з другом»)"
            value={merchant}
            onChange={(e) => setMerchant(e.target.value)}
            maxLength={60}
            className="mt-2 w-full h-12 rounded-[16px] bg-white/10 px-4 outline-none text-[16px] text-white placeholder:text-white/35"
          />
          <button
            onClick={addCustom}
            disabled={parsedOp === null}
            className="mt-3 w-full h-12 rounded-full bg-white text-[15px] font-[600] text-[#101010] active:opacity-80 transition-opacity disabled:opacity-35"
          >
            Додати операцію
          </button>
        </div>

        {/* останні створені операції */}
        <div className="mx-4 mt-4">
          <div className="flex items-center justify-between">
            <div className="text-[15px] font-[600] text-white">
              Операції картки ({cardOps.length})
            </div>
            {cardOps.length > 0 && (
              <button
                onClick={clearCardOps}
                className="text-[13px] text-white/50 active:text-white transition-colors"
              >
                Очистити картку
              </button>
            )}
          </div>
          {cardOps.length === 0 ? (
            <div className="mt-2 rounded-[22px] bg-white/[0.07] h-[92px] grid place-items-center text-[14px] text-white/45">
              Ще немає створених операцій
            </div>
          ) : (
            <div className="mt-2 rounded-[22px] bg-white/[0.07] overflow-hidden divide-y divide-white/[0.06]">
              {cardOps.map((o) => (
                <OpRow key={o.id} op={o} symbol={s} onRemove={() => removeOp(o.id)} />
              ))}
            </div>
          )}
        </div>

        <div className="mx-4 mt-4 text-[12px] leading-[16px] text-white/35">
          Демо-панель: зміни зберігаються локально на цьому пристрої. ФОП — вигаданий розділ для розваги.
        </div>
      </div>
    </div>
  );
}

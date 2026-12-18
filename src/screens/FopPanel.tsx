import { useEffect, useMemo, useState } from 'react';
import { UA_MERCHANTS } from '../data/mock';
import type { Card, CardKind } from '../data/types';
import { useBank } from '../bank';
import { curSymbol, fmtDot, timeHM, dayLabel } from '../lib/format';
import { Icon } from '../components/Icon';
import { MaskIcon } from '../components/MaskIcon';

type CardKind2 = CardKind;

const KIND_LABEL: Record<CardKind2, string> = {
  black: 'Чорна',
  white: 'Біла',
  navy: 'Євро',
  kid: 'Дитяча',
  jar: 'Скарбничка',
  cashback: 'Кешбек',
};

const KIND_DOT: Record<CardKind2, string> = {
  black: 'bg-[#101a4e]',
  white: 'bg-[#381d60]',
  navy: 'bg-[#52175b]',
  kid: 'bg-[#2a4894]',
  jar: 'bg-[#1e5c45]',
  cashback: 'bg-[#541d92]',
};

/** Швидкі операції: сума одразу зі знаком */
const QUICK: {
  key: string;
  label: string;
  emoji: string;
  merchant: string;
  category: string;
  amount: number;
}[] = [
  { key: 'coffee', label: 'Кава', emoji: '☕', merchant: 'Aroma Kava', category: 'Кафе', amount: -86 },
  { key: 'shop', label: 'Магазин', emoji: '🛒', merchant: 'Сільпо', category: 'Продукти', amount: -1247.3 },
  { key: 'taxi', label: 'Таксі', emoji: '🚕', merchant: 'Uklon', category: 'Таксі', amount: -214.5 },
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

const ADD_KINDS: CardKind2[] = ['black', 'white', 'navy', 'cashback'];
const ADD_CURRENCIES: { id: 'UAH' | 'USD' | 'EUR'; label: string }[] = [
  { id: 'UAH', label: '₴ Гривня' },
  { id: 'USD', label: '$ Долар' },
  { id: 'EUR', label: '€ Євро' },
];

export function FopPanel({ onBack }: { onBack: () => void }) {
  const {
    cardsOrdered,
    visibleCards,
    customIds,
    balanceOf,
    opsFor,
    setBalance,
    addOp,
    removeOp,
    toggleCard,
    moveCard,
    addCard,
    removeCard,
    resetBank,
  } = useBank();

  const [selId, setSelId] = useState<string>('black');
  const [balEdit, setBalEdit] = useState(false);
  const [balAmount, setBalAmount] = useState('');
  const [opAmount, setOpAmount] = useState('');
  const [opPositive, setOpPositive] = useState(false);
  const [opMerchant, setOpMerchant] = useState('');
  const [opEmoji, setOpEmoji] = useState('');
  const [opCategory, setOpCategory] = useState('Інше');
  const [flash, setFlash] = useState('');
  const [resetArmed, setResetArmed] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newKind, setNewKind] = useState<CardKind2>('white');
  const [newCurrency, setNewCurrency] = useState<'UAH' | 'USD' | 'EUR'>('UAH');

  const card = (cardsOrdered.find((c) => c.id === selId) ?? cardsOrdered[0]) as Card;
  const s = curSymbol(card.currency);
  const isUah = s === '₴';
  const value = balanceOf(card.id, card.balance);

  const parsedBal = parseAmount(balAmount, 999_999_999);
  const parsedOp = parseAmount(opAmount, 500_000);
  const cardOps = useMemo(() => opsFor(card.id), [opsFor, card.id]);
  const hiddenSet = useMemo(
    () =>
      new Set(
        cardsOrdered.filter((c) => !visibleCards.some((v) => v.id === c.id)).map((c) => c.id),
      ),
    [cardsOrdered, visibleCards],
  );
  const canAddMore = cardsOrdered.length < 12;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(''), 1800);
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
    setFlash('Баланс оновлено ✓');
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

  const pickMerchant = (m: (typeof UA_MERCHANTS)[number]) => {
    setOpMerchant(m.name);
    setOpEmoji(m.emoji);
    setOpCategory(m.category);
  };

  const addCustom = () => {
    if (parsedOp === null) return;
    const amount = opPositive ? parsedOp : -parsedOp;
    const emoji = (opEmoji.trim() || (opPositive ? '⬆️' : '🧾')).slice(0, 4);
    addOp({
      cardId: card.id,
      emoji,
      merchant: opMerchant.trim() || (opPositive ? 'Поповнення картки' : 'Операція ФОП'),
      category: opCategory || (opPositive ? 'Поповнення' : 'Інше'),
      amount,
    });
    setOpMerchant('');
    setOpEmoji('');
    setOpAmount('');
    setFlash(`${emoji} ${fmtDot(amount, '').trim()} ${s} — операцію додано`);
  };

  const createCard = () => {
    if (cardsOrdered.length >= 12) {
      setFlash('Максимум 12 карток');
      return;
    }
    const id = addCard({ name: newName, kind: newKind, currency: newCurrency });
    setSelId(id);
    setNewName('');
    setAddOpen(false);
    setFlash('Картку додано ✓');
  };

  const doResetAll = () => {
    if (!resetArmed) {
      setResetArmed(true);
      setTimeout(() => setResetArmed(false), 3000);
      return;
    }
    resetBank();
    setResetArmed(false);
    setSelId('black');
    setBalEdit(false);
    setBalAmount('');
    setAddOpen(false);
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
          {cardsOrdered.map((c) => {
            const on = c.id === selId;
            const hidden = hiddenSet.has(c.id);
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
                {customIds.includes(c.id) ? c.name : KIND_LABEL[c.kind]}
                {hidden && <span className="text-[11px] opacity-60">👁</span>}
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
              <span className="text-[17px] text-white/60 mr-2 w-4">{opPositive ? '+' : '−'}</span>
              <input
                inputMode="decimal"
                placeholder="Сума"
                value={opAmount}
                onChange={(e) => setOpAmount(e.target.value.replace(/[^\d.,]/g, ''))}
                className="flex-1 bg-transparent outline-none text-[17px] text-white placeholder:text-white/35"
              />
            </div>
            <button
              onClick={() => setOpPositive((v) => !v)}
              aria-label="Знак суми"
              className={`w-12 h-12 rounded-[16px] grid place-items-center text-[18px] font-[600] transition-colors ${
                opPositive ? 'bg-[#173324] text-[#3ed071]' : 'bg-white/10 text-white/70'
              }`}
            >
              ±
            </button>
          </div>
          {opAmount.trim() !== '' && parsedOp === null && (
            <div className="mt-2 text-[12.5px] text-[#fb5a60]">Сума від 0.01 до 500 000</div>
          )}

          {/* популярні магазини України */}
          <div className="mt-3 text-[12.5px] text-white/45">Популярні магазини</div>
          <div className="mt-1.5 flex gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            {UA_MERCHANTS.map((m) => (
              <button
                key={m.name}
                onClick={() => pickMerchant(m)}
                className={`shrink-0 h-8 rounded-full px-3 flex items-center gap-1.5 text-[13px] transition-all ${
                  opMerchant === m.name
                    ? 'bg-white text-[#101010] font-[600]'
                    : 'bg-white/10 text-white/75 active:opacity-70'
                }`}
              >
                <span>{m.emoji}</span>
                {m.name}
              </button>
            ))}
          </div>

          <input
            placeholder="Назва операції (своя)"
            value={opMerchant}
            onChange={(e) => setOpMerchant(e.target.value)}
            maxLength={60}
            className="mt-2 w-full h-12 rounded-[16px] bg-white/10 px-4 outline-none text-[16px] text-white placeholder:text-white/35"
          />
          <div className="mt-2 flex gap-2">
            <div className="w-[64px] shrink-0 flex items-center rounded-[16px] bg-white/10 h-12 px-3">
              <input
                placeholder="🙂"
                value={opEmoji}
                onChange={(e) => setOpEmoji(e.target.value)}
                maxLength={4}
                aria-label="Своє іконка"
                className="w-full bg-transparent outline-none text-[20px] text-center text-white placeholder:text-white/30"
              />
            </div>
            <div className="flex-1 flex items-center rounded-[16px] bg-white/10 h-12 px-4 text-[15px] text-white/60">
              Категорія: <span className="ml-1 text-white font-[500] truncate">{opCategory}</span>
            </div>
          </div>
          <div className="mt-2 flex gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            {['Інше', 'Кафе', 'Продукти', 'Техніка', 'Таксі', 'АЗС', 'Доставка', "Зв'язок", 'Комунальні', 'Кіно', 'Спорт', 'Косметика', 'Книги'].map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setOpCategory(cat)}
                  className={`shrink-0 h-8 rounded-full px-3 text-[13px] transition-all ${
                    opCategory === cat
                      ? 'bg-white text-[#101010] font-[600]'
                      : 'bg-white/10 text-white/75 active:opacity-70'
                  }`}
                >
                  {cat}
                </button>
              ),
            )}
          </div>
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

        {/* керування картками */}
        <div className="mx-4 mt-4">
          <div className="flex items-center justify-between">
            <div className="text-[15px] font-[600] text-white">
              Керування картками ({visibleCards.length}/{cardsOrdered.length})
            </div>
            <button
              onClick={() => setAddOpen((v) => !v)}
              disabled={!canAddMore && !addOpen}
              className="h-8 rounded-full px-[14px] text-[13px] font-[500] bg-white/10 text-[#3ed071] active:opacity-70 transition-opacity disabled:opacity-30"
            >
              {addOpen ? 'Скасувати' : '+ Картка'}
            </button>
          </div>

          {addOpen && (
            <div className="mt-2 rounded-[22px] bg-white/[0.07] px-5 pt-4 pb-[18px]">
              <input
                placeholder="Назва картки (наприклад «Бізнес»)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={30}
                className="w-full h-12 rounded-[16px] bg-white/10 px-4 outline-none text-[16px] text-white placeholder:text-white/35"
              />
              <div className="mt-2 flex gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                {ADD_KINDS.map((k) => (
                  <button
                    key={k}
                    onClick={() => setNewKind(k)}
                    className={`shrink-0 h-8 rounded-full px-3 flex items-center gap-1.5 text-[13px] transition-all ${
                      newKind === k
                        ? 'bg-white text-[#101010] font-[600]'
                        : 'bg-white/10 text-white/75 active:opacity-70'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${KIND_DOT[k]}`} />
                    {KIND_LABEL[k]}
                  </button>
                ))}
              </div>
              <div className="mt-1.5 flex gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                {ADD_CURRENCIES.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setNewCurrency(c.id)}
                    className={`shrink-0 h-8 rounded-full px-3 text-[13px] transition-all ${
                      newCurrency === c.id
                        ? 'bg-white text-[#101010] font-[600]'
                        : 'bg-white/10 text-white/75 active:opacity-70'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <button
                onClick={createCard}
                className="mt-3 w-full h-12 rounded-full bg-[#f4ca19] text-[15px] font-[600] text-[#101010] active:opacity-80 transition-opacity"
              >
                Додати картку
              </button>
            </div>
          )}

          <div className="mt-2 rounded-[22px] bg-white/[0.07] overflow-hidden divide-y divide-white/[0.06]">
            {cardsOrdered.map((c) => {
              const hidden = hiddenSet.has(c.id);
              return (
                <div key={c.id} className="w-full h-[64px] flex items-center pl-[16px] pr-[8px]">
                  <span className={`w-3 h-3 rounded-full ${KIND_DOT[c.kind]} shrink-0`} />
                  <span className="flex-1 min-w-0 ml-[12px]">
                    <span className={`flex items-center gap-2 text-[15px] font-[600] leading-[19px] ${hidden ? 'text-white/40' : 'text-[#e2e2e2]'}`}>
                      <span className="truncate">
                        {customIds.includes(c.id) ? c.name : KIND_LABEL[c.kind]}
                      </span>
                      {customIds.includes(c.id) && (
                        <span className="shrink-0 rounded-full bg-white/10 px-2 py-[1px] text-[11px] font-[400] text-white/60">
                          своя
                        </span>
                      )}
                    </span>
                    <span className="mt-[2px] block text-[13px] leading-[16px] text-[#a0a0a0] num">
                      {c.number || 'без номеру'}
                    </span>
                  </span>
                  <button
                    onClick={() => moveCard(c.id, -1)}
                    aria-label="Вище"
                    className="w-9 h-9 rounded-full grid place-items-center text-white/60 active:bg-white/10 transition-colors shrink-0"
                  >
                    <Icon name="back" size={15} className="-rotate-90" />
                  </button>
                  <button
                    onClick={() => moveCard(c.id, 1)}
                    aria-label="Нижче"
                    className="w-9 h-9 rounded-full grid place-items-center text-white/60 active:bg-white/10 transition-colors shrink-0"
                  >
                    <Icon name="back" size={15} className="rotate-90" />
                  </button>
                  <button
                    onClick={() => toggleCard(c.id)}
                    aria-label={hidden ? 'Показати картку' : 'Приховати картку'}
                    className={`w-9 h-9 rounded-full grid place-items-center active:bg-white/10 transition-colors shrink-0 ${
                      hidden ? 'text-white/30' : 'text-white/70'
                    }`}
                  >
                    <Icon name={hidden ? 'eyeOff' : 'eye'} size={17} />
                  </button>
                  {customIds.includes(c.id) && (
                    <button
                      onClick={() => removeCard(c.id)}
                      aria-label="Видалити картку"
                      className="w-9 h-9 rounded-full grid place-items-center text-[#fb5a60] active:bg-white/10 transition-colors shrink-0"
                    >
                      <Icon name="x" size={16} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-2 text-[12px] text-white/35">
            ↑↓ — порядок на головному екрані · 👁 — приховати/показати · ✕ — видалити свою картку
          </div>
        </div>

        <div className="mx-4 mt-4 text-[12px] leading-[16px] text-white/35">
          Демо-панель: зміни зберігаються локально на цьому пристрої. ФОП — вигаданий розділ для розваги.
        </div>
      </div>
    </div>
  );
}

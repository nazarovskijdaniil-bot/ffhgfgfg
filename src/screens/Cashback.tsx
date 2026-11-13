import { useState } from 'react';
import { CASH_CATS, CASHBACK_HISTORY, CASHBACK_LIMIT } from '../data/mock';
import { fmt } from '../lib/format';
import { useToast } from '../state';
import { Progress } from '../components/Widgets';

export function Cashback() {
  const toast = useToast();
  const [cats, setCats] = useState(CASH_CATS);
  const selected = cats.filter((c) => c.selected).length;

  const toggle = (name: string) => {
    setCats((prev) =>
      prev.map((c) => {
        if (c.name !== name) return c;
        if (!c.selected && selected >= 3) {
          toast('😬', 'Максимум 3 категорії');
          return c;
        }
        return { ...c, selected: !c.selected };
      }),
    );
  };

  return (
    <div className="screen-in px-4 pb-24">
      <h1 className="text-[26px] font-bold tracking-tight px-1">Кешбэк</h1>

      <div className="mt-5 bg-gradient-to-br from-[#7b61ff] to-[#4b3bbd] rounded-[24px] p-5">
        <div className="text-[13px] text-white/70">Налито за листопад</div>
        <div className="mt-1 text-[36px] font-bold tracking-tight">386,50 ₴</div>
        <div className="mt-4">
          <Progress v={(386.5 / CASHBACK_LIMIT) * 100} color="bg-white" />
          <div className="mt-2 text-[12px] text-white/70">
            {Math.round((386.5 / CASHBACK_LIMIT) * 100)}% від ліміту {fmt(CASHBACK_LIMIT)}
          </div>
        </div>
      </div>

      <div className="mt-6 px-1 pb-3 flex items-baseline justify-between">
        <span className="text-[17px] font-semibold">Мої категорії</span>
        <span className="text-[13px] text-txt2">{selected} з 3</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {cats.map((c) => (
          <button
            key={c.name}
            onClick={() => toggle(c.name)}
            className={`flex items-center gap-2.5 rounded-[18px] px-3.5 py-3 text-left transition-all active:scale-[0.97] ${
              c.selected ? 'bg-surface ring-1 ring-white/70' : 'bg-surface text-txt2'
            }`}
          >
            <span className="text-[20px]">{c.emoji}</span>
            <span className="text-[13px] leading-tight flex-1">{c.name}</span>
            {c.selected && <span className="text-good text-[16px]">✓</span>}
          </button>
        ))}
      </div>

      <div className="mt-6 px-1 pb-3 text-[17px] font-semibold">Історія</div>
      <div className="bg-surface rounded-[24px] overflow-hidden">
        {CASHBACK_HISTORY.map((h) => (
          <div
            key={h.month}
            className="flex items-center justify-between px-4 py-3.5 border-b border-line/40 last:border-0"
          >
            <span className="text-[15px]">{h.month}</span>
            <span className="text-[15px] font-semibold text-good">+{fmt(h.amount)}</span>
          </div>
        ))}
      </div>

      <p className="mt-4 px-1 text-[12px] text-txt2 leading-relaxed">
        Кешбэк наливається 20-го числа. Ліміт — {fmt(CASHBACK_LIMIT)} на місяць.
      </p>
    </div>
  );
}

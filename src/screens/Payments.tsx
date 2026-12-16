import { useState } from 'react';
import { SERVICES, TXS } from '../data/mock';
import { useBank } from '../bank';
import { useLayout, useToast } from '../state';
import { TxList } from '../components/TxList';
import { Icon } from '../components/Icon';

const RECENT = [
  { emoji: '📱', name: 'Київстар', amount: -300, when: '28 жов' },
  { emoji: '💡', name: 'Київенерго', amount: -1845.22, when: '26 жов' },
  { emoji: '🌐', name: 'Інтернет Volia', amount: -250, when: '21 жов' },
];

export function Payments() {
  const toast = useToast();
  const { desktop } = useLayout();
  const [q, setQ] = useState('');
  const list = SERVICES.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="screen-in px-4 pb-24">
      <h1 className="text-[26px] font-bold tracking-tight px-1">Платежі</h1>

      <div className="mt-4 flex items-center gap-2 bg-surface rounded-2xl px-4 h-12 focus-within:ring-1 focus-within:ring-white/40 transition-shadow">
        <Icon name="search" size={18} className="text-txt2" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Пошук послуг"
          className="flex-1 bg-transparent outline-none placeholder:text-txt2/70"
        />
      </div>

      <div
        className="mt-5 grid gap-3"
        style={{ gridTemplateColumns: `repeat(${desktop ? 4 : 3}, minmax(0,1fr))` }}
      >
        {list.map((s) => (
          <button
            key={s.name}
            onClick={() => toast(s.emoji, `«${s.name}» — демо-платіж 🙂`)}
            className="bg-surface hover:bg-surface2 hover:-translate-y-0.5 rounded-[20px] py-4 px-2 flex flex-col items-center gap-2 active:scale-[0.97] transition-all"
          >
            <span className="w-12 h-12 rounded-full bg-surface2 grid place-items-center text-[22px]">
              {s.emoji}
            </span>
            <span className="text-[12px] text-center leading-tight">{s.name}</span>
          </button>
        ))}
        {list.length === 0 && (
          <div className="col-span-full text-center text-txt2 text-[14px] py-8">
            Нічого не знайдено
          </div>
        )}
      </div>

      <div className="mt-7">
        <div className="px-1 pb-3 text-[17px] font-semibold">Останні платежі</div>
        <div className="bg-surface rounded-[24px] overflow-hidden">
          {RECENT.map((r) => (
            <button
              key={r.name}
              onClick={() => toast(r.emoji, `«${r.name}» — демо-платіж 🙂`)}
              className="w-full flex items-center gap-3.5 px-4 py-3.5 hover:bg-surface2/50 text-left"
            >
              <span className="w-11 h-11 rounded-full bg-surface2 grid place-items-center text-[20px]">
                {r.emoji}
              </span>
              <span className="flex-1">
                <span className="block text-[15px] font-medium">{r.name}</span>
                <span className="block text-[13px] text-txt2">{r.when}</span>
              </span>
              <span className="text-[15px] font-semibold">
                {r.amount.toLocaleString('uk-UA')} ₴
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RecentAll() {
  const { ops } = useBank();
  return <TxList items={[...ops, ...TXS].slice(0, 3)} />;
}

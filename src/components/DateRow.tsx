import { useState } from 'react';
import { Icon } from './Icon';
import { timeHM, dayLabel } from '../lib/format';

/* --- дата операції: '' = зараз --- */
const pad2 = (n: number) => String(n).padStart(2, '0');

export const toLocalInput = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;

export const fromLocalInput = (v: string) => new Date(v).toISOString();

export const dateLabel = (v: string) =>
  v ? `${dayLabel(new Date(v).toISOString())} ${timeHM(new Date(v).toISOString())}` : 'Зараз';

/** Рядок вибору дати операції: зараз або довільна дата/час */
export function DateRow({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="mt-2 w-full h-12 rounded-[16px] bg-white/10 flex items-center gap-3 px-4 text-left active:opacity-80 transition-opacity"
      >
        <Icon name="calendar" size={18} className="text-white/55 shrink-0" />
        <span className={`flex-1 text-[15.5px] ${value ? 'text-white font-[500]' : 'text-white/60'}`}>
          Дата: {dateLabel(value)}
        </span>
        {value && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
              setOpen(false);
            }}
            className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-[12px] text-white/70 active:opacity-70"
          >
            Зараз
          </span>
        )}
        <Icon name={open ? 'chevronDown' : 'chevron'} size={14} className="text-white/35 shrink-0" />
      </button>
      {open && (
        <input
          type="datetime-local"
          value={value ? toLocalInput(new Date(value)) : ''}
          onChange={(e) => {
            if (!e.target.value) return;
            onChange(fromLocalInput(e.target.value));
          }}
          className="mt-2 w-full h-12 rounded-[16px] bg-white/10 px-4 outline-none text-[15.5px] text-white [color-scheme:dark]"
          style={{ colorScheme: 'dark' }}
        />
      )}
    </div>
  );
}

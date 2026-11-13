import { useState } from 'react';
import { RATES } from '../data/mock';
import { fmt } from '../lib/format';
import { useToast } from '../state';

export function Currency() {
  const toast = useToast();
  const [uah, setUah] = useState('1000');
  const amount = parseFloat(uah.replace(',', '.')) || 0;

  return (
    <div className="screen-in px-4 pb-24">
      <h1 className="text-[26px] font-bold tracking-tight px-1">Валюта</h1>

      <div className="mt-5 grid sm:grid-cols-2 gap-3">
        {(['USD', 'EUR'] as const).map((c) => (
          <div key={c} className="bg-surface rounded-[24px] p-5">
            <div className="flex items-center gap-3">
              <span className="w-12 h-12 rounded-full bg-surface2 grid place-items-center text-[20px] font-semibold">
                {c === 'USD' ? '$' : '€'}
              </span>
              <div>
                <div className="text-[16px] font-semibold">{c}/UAH</div>
                <div className="text-[12px] text-txt2">НБУ {RATES[c].nbu.toFixed(2)}</div>
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <div className="flex-1">
                <div className="text-[12px] text-txt2">Купівля</div>
                <div className="text-[20px] font-bold">{RATES[c].buy.toFixed(2)}</div>
              </div>
              <div className="flex-1">
                <div className="text-[12px] text-txt2">Продаж</div>
                <div className="text-[20px] font-bold">{RATES[c].sell.toFixed(2)}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 bg-surface rounded-[24px] p-5">
        <div className="text-[15px] font-semibold mb-3">Конвертер</div>
        <div className="flex items-center gap-2 bg-surface2 rounded-2xl px-4 h-14">
          <input
            value={uah}
            inputMode="decimal"
            onChange={(e) => setUah(e.target.value.replace(/[^\d.,]/g, '').slice(0, 12))}
            className="flex-1 bg-transparent outline-none text-[18px] font-semibold"
          />
          <span className="text-txt2 text-[15px]">₴ UAH</span>
        </div>
        <div className="mt-3 flex flex-col gap-2">
          <div className="flex items-center justify-between rounded-2xl bg-bg px-4 h-12">
            <span className="text-[18px] font-semibold">
              {(amount / RATES.USD.sell).toFixed(2)}
            </span>
            <span className="text-txt2 text-[15px]">$ USD</span>
          </div>
          <div className="flex items-center justify-between rounded-2xl bg-bg px-4 h-12">
            <span className="text-[18px] font-semibold">
              {(amount / RATES.EUR.sell).toFixed(2)}
            </span>
            <span className="text-txt2 text-[15px]">€ EUR</span>
          </div>
        </div>
        <button
          onClick={() => toast('💱', 'Демо: обмін валюти недоступний')}
          className="mt-4 w-full h-12 rounded-full bg-white text-black text-[15px] font-semibold active:scale-[0.98] transition-transform"
        >
          Обміняти
        </button>
      </div>

      <p className="mt-4 px-1 text-[12px] text-txt2">
        Курси вигадані. Як і {fmt(amount)} на балансі 😏
      </p>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { USER } from '../data/mock';

export function Login({ onDone }: { onDone: () => void }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    if (pin.length !== 4) return;
    const t = setTimeout(() => {
      // демо: підійде будь-який ПІН
      onDone();
    }, 260);
    return () => clearTimeout(t);
  }, [pin, onDone]);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Доброго ранку' : hour < 18 ? 'Доброго дня' : 'Доброго вечора';

  const press = (d: string) => {
    if (pin.length >= 4) return;
    setPin((p) => p + d);
  };

  return (
    <div className="min-h-screen bg-[#f7f7f9] flex flex-col px-6 pt-[max(56px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))]">
      <div className="flex-1 flex flex-col items-center justify-center max-w-[380px] w-full mx-auto">
        <div className="w-[96px] h-[96px] rounded-full bg-[#dfe3e8] overflow-hidden ring-4 ring-white shadow-[0_8px_24px_rgba(0,0,0,0.12)] grid place-items-center text-[34px]">
          🏋️
        </div>

        <h1 className="mt-6 text-[23px] font-bold text-[#16181d] text-center tracking-tight">
          {greet}, Д. Н.!
        </h1>
        <p className="mt-1.5 text-[15px] text-[#8e9297]">Уведіть ПІН-код</p>

        <div className={`mt-6 flex gap-4 ${error ? 'animate-[shake_0.4s]' : ''}`}>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`w-[14px] h-[14px] rounded-full transition-all ${
                error ? 'bg-[#ff3b30]' : pin.length > i ? 'bg-[#16181d] scale-110' : 'bg-[#e2e3e7]'
              }`}
            />
          ))}
        </div>

        <div className="mt-12 grid grid-cols-3 gap-x-6 gap-y-3 w-full max-w-[320px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              onClick={() => press(d)}
              className="w-[80px] h-[80px] rounded-full bg-[#f0f0f2] active:bg-[#e2e3e7] text-[30px] font-medium text-[#16181d] transition-colors justify-self-center"
            >
              {d}
            </button>
          ))}
          <span />
          <button
            onClick={() => press('0')}
            className="w-[80px] h-[80px] rounded-full bg-[#f0f0f2] active:bg-[#e2e3e7] text-[30px] font-medium text-[#16181d] transition-colors justify-self-center"
          >
            0
          </button>
          <button
            onClick={() => setPin((p) => p.slice(0, -1))}
            aria-label="Видалити"
            className="w-[80px] h-[80px] rounded-full grid place-items-center justify-self-center text-[#16181d] active:bg-[#e2e3e7]"
          >
            <svg width="34" height="26" viewBox="0 0 34 26" fill="currentColor" aria-hidden>
              <path d="M10.5 1h19A4.5 4.5 0 0 1 34 5.5v15a4.5 4.5 0 0 1-4.5 4.5h-19a3 3 0 0 1-2.3-1.1L0 13l8.2-10.9A3 3 0 0 1 10.5 1z" />
              <path
                d="M15.5 8.5l9 9M24.5 8.5l-9 9"
                stroke="#f7f7f9"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <button className="self-center text-[16px] text-[#16181d] py-3">Забули ПІН-код?</button>
      <p className="text-center text-[11px] text-[#b6b8bd] mt-1">Демо-копія для розваги</p>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { USER } from '../data/mock';
import { useProfile, initialsOf } from '../profile';

export function Login({ onDone }: { onDone: () => void }) {
  const { profile } = useProfile();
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
    <div className="pin-screen bg-bg flex flex-col px-6 pt-[max(20px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))]">
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center max-w-[380px] w-full mx-auto">
        <div className="pin-avatar rounded-full bg-surface2 overflow-hidden ring-4 ring-surface shadow-[0_8px_24px_rgba(0,0,0,0.12)] grid place-items-center">
          🏋️
        </div>

        <h1 className="pin-title font-bold text-txt text-center tracking-tight">
          {greet}, {initialsOf(profile.name, USER.initials).split('').join('. ')}!
        </h1>
        <p className="mt-1.5 text-[15px] text-txt2">Уведіть ПІН-код</p>

        <div className={`pin-dots flex gap-4 ${error ? 'animate-[shake_0.4s]' : ''}`}>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`w-[14px] h-[14px] rounded-full transition-all ${
                error ? 'bg-[#ff3b30]' : pin.length > i ? 'bg-txt scale-110' : 'bg-line'
              }`}
            />
          ))}
        </div>

        <div className="pin-pad grid grid-cols-3 gap-x-6 w-full max-w-[320px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              onClick={() => press(d)}
              className="pin-key rounded-full bg-surface active:bg-surface2 font-medium text-txt transition-colors justify-self-center"
            >
              {d}
            </button>
          ))}
          <span />
          <button
            onClick={() => press('0')}
            className="pin-key rounded-full bg-surface active:bg-surface2 font-medium text-txt transition-colors justify-self-center"
          >
            0
          </button>
          <button
            onClick={() => setPin((p) => p.slice(0, -1))}
            aria-label="Видалити"
            className="pin-key rounded-full grid place-items-center justify-self-center text-bg bg-txt active:opacity-80 transition-opacity"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
        </div>
      </div>

      <button className="pin-forgot self-center text-[15px] text-txt py-2">Забули ПІН-код?</button>
      <p className="pin-demo text-center text-[11px] text-txt2 opacity-70 mt-0.5">Демо-копія для розваги</p>
    </div>
  );
}

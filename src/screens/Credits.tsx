import { DEPOSITS, JAR_GOAL, MARKET_PRODUCTS } from '../data/mock';
import { fmtDot } from '../lib/format';
import { useToast } from '../state';
import { useBank } from '../bank';
import { Icon } from '../components/Icon';

function Title({ children }: { children: string }) {
  return (
    <h1
      className="text-[26px] font-bold text-[#16181d] tracking-tight px-5"
      style={{ paddingTop: 'calc(16px + env(safe-area-inset-top))' }}
    >
      {children}
    </h1>
  );
}

export function Credits() {
  const toast = useToast();
  return (
    <div className="min-h-screen bg-[#f2f3f7] pb-[calc(110px+env(safe-area-inset-bottom))]">
      <Title>Кредити</Title>

      <div className="mx-4 mt-4 rounded-[24px] p-5 bg-gradient-to-br from-[#5b4bb5] to-[#7c5cff] text-white shadow-[0_14px_30px_rgba(90,70,200,0.35)]">
        <div className="text-[13px] text-white/70">Кредитне поле чисте ✨</div>
        <div className="mt-1 text-[26px] font-bold tracking-tight">До 100 000 ₴</div>
        <div className="mt-1 text-[13px] text-white/80">від 0,01 % на день · до 62 днів</div>
        <button
          onClick={() => toast('🤑', 'Демо: кредит не видаємо — ти й так міліонер')}
          className="mt-4 w-full h-12 rounded-full bg-white text-[#5b4bb5] text-[15px] font-semibold active:scale-[0.98] transition-transform"
        >
          Взяти кредит
        </button>
      </div>

      <div className="px-5 mt-6 mb-2 text-[17px] font-bold text-[#16181d]">
        Платежі частинами
      </div>
      <div className="mx-4 bg-white rounded-[22px] overflow-hidden">
        {MARKET_PRODUCTS.slice(0, 3).map((p, i) => (
          <button
            key={p.name}
            onClick={() => toast('🐾', 'Демо: розстрочка')}
            className={`w-full flex items-center gap-3.5 px-4 py-3.5 text-left active:bg-[#f4f4f8] ${
              i > 0 ? 'border-t border-[#f0f0f4]' : ''
            }`}
          >
            <span className="w-11 h-11 rounded-full bg-[#f0f1f5] grid place-items-center text-[20px]">
              {p.emoji}
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[14px] font-semibold text-[#16181d] truncate">
                {p.name}
              </span>
              <span className="block text-[13px] text-[#8e9297] mt-0.5 num">
                залишилось {10 - i * 2 - 2} платежів по {fmtDot(p.per10)}
              </span>
            </span>
            <Icon name="chevron" size={16} className="text-[#c3c6cd]" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function Savings() {
  const toast = useToast();
  const { balanceOf } = useBank();
  const jarBalance = balanceOf('jar', 8450);
  const d = DEPOSITS[0];
  return (
    <div className="min-h-screen bg-[#f2f3f7] pb-[calc(110px+env(safe-area-inset-bottom))]">
      <Title>Накопичення</Title>

      <div className="mx-4 mt-4 bg-white rounded-[22px] p-4">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-full bg-[#eaf8ef] grid place-items-center text-[22px]">
            🍯
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-semibold text-[#16181d] truncate">
              Скарбничка «Відпустка»
            </div>
            <div className="text-[20px] font-bold text-[#16181d] mt-0.5 num">
              {fmtDot(jarBalance)}
            </div>
          </div>
        </div>
        <div className="mt-3 h-1.5 rounded-full bg-[#eceef2] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#34c759]"
            style={{ width: `${(jarBalance / JAR_GOAL) * 100}%` }}
          />
        </div>
        <div className="mt-2 text-[12px] text-[#8e9297] num">
          {Math.round((jarBalance / JAR_GOAL) * 100)}% цілі — {fmtDot(JAR_GOAL)}
        </div>
        <button
          onClick={() => toast('🍯', 'Демо: поповнення скарбнички')}
          className="mt-3 w-full h-11 rounded-full bg-[#f0f1f5] text-[#16181d] text-[14px] font-semibold active:scale-[0.98] transition-transform"
        >
          Поповнити
        </button>
      </div>

      <div className="mx-4 mt-3 bg-white rounded-[22px] p-4">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-full bg-[#fff4e5] grid place-items-center text-[22px]">
            📈
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-semibold text-[#16181d] truncate">{d.name}</div>
            <div className="text-[20px] font-bold text-[#16181d] mt-0.5 num">
              {fmtDot(d.amount)}
            </div>
          </div>
          <span className="text-[13px] font-bold text-[#34c759]">+{d.rate}%</span>
        </div>
        <div className="mt-3 h-1.5 rounded-full bg-[#eceef2] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#ffd60a]"
            style={{ width: `${(d.monthsPassed / d.termMonths) * 100}%` }}
          />
        </div>
        <div className="mt-2 text-[12px] text-[#8e9297] num">
          Нараховано {fmtDot(d.earned)} · строк {d.termMonths} міс
        </div>
      </div>

      <button
        onClick={() => toast('🙂', 'Демо: нове накопичення')}
        className="mx-4 mt-3 w-[calc(100%-32px)] h-14 rounded-[22px] border-[1.5px] border-dashed border-[#c9ccd4] text-[#8e9297] text-[14px] font-medium active:bg-white"
      >
        + Створити накопичення
      </button>
    </div>
  );
}

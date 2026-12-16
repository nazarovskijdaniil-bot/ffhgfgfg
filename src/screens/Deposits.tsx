import { DEPOSITS, JAR_GOAL } from '../data/mock';
import { fmt } from '../lib/format';
import { useToast } from '../state';
import { useBank } from '../bank';
import { Progress } from '../components/Widgets';

export function Deposits() {
  const toast = useToast();
  const { balanceOf } = useBank();
  const d = DEPOSITS[0];
  const jarBalance = balanceOf('jar', 8450);

  return (
    <div className="screen-in px-4 pb-24">
      <h1 className="text-[26px] font-bold tracking-tight px-1">Депозити</h1>

      <div className="mt-5 bg-surface rounded-[24px] p-5">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-full bg-surface2 grid place-items-center text-[22px]">
            📈
          </span>
          <div>
            <div className="text-[16px] font-semibold">{d.name}</div>
            <div className="text-[13px] text-txt2">
              відкрито {d.opened} · {d.termMonths} міс
            </div>
          </div>
        </div>

        <div className="mt-4 text-[30px] font-bold tracking-tight">{fmt(d.amount)}</div>
        <div className="text-[13px] text-good font-semibold">
          +{d.rate}% річних · нараховано {fmt(d.earned)}
        </div>

        <div className="mt-4">
          <Progress v={(d.monthsPassed / d.termMonths) * 100} color="bg-sun" />
          <div className="mt-2 text-[12px] text-txt2">
            {d.monthsPassed === d.termMonths ? 'Строк вийшов — час забирати 🤑' : 'Строк діє'}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={() => toast('🤑', 'Демо: поповнення депозиту')}
            className="h-12 rounded-full bg-white text-black text-[15px] font-semibold active:scale-[0.98] transition-transform"
          >
            Поповнити
          </button>
          <button
            onClick={() => toast('🙂', 'Демо: зняття недоступне')}
            className="h-12 rounded-full bg-surface2 text-[15px] font-semibold active:scale-[0.98] transition-transform"
          >
            Зняти
          </button>
        </div>
      </div>

      <div className="mt-4 bg-surface rounded-[24px] p-5">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-full bg-surface2 grid place-items-center text-[22px]">
            🍯
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-[16px] font-semibold truncate">Скарбничка «Відпустка»</div>
            <div className="text-[13px] text-txt2">копієчка до моря летить</div>
          </div>
        </div>
        <div className="mt-4 text-[30px] font-bold tracking-tight">{fmt(jarBalance)}</div>
        <div className="mt-3">
          <Progress v={(jarBalance / JAR_GOAL) * 100} />
          <div className="mt-2 text-[12px] text-txt2">
            {Math.round((jarBalance / JAR_GOAL) * 100)}% від цілі {fmt(JAR_GOAL)}
          </div>
        </div>
        <button
          onClick={() => toast('🍯', 'Демо: поповнення скарбнички')}
          className="mt-4 w-full h-12 rounded-full bg-surface2 text-[15px] font-semibold active:scale-[0.98] transition-transform"
        >
          Поповнити скарбничку
        </button>
      </div>

      <button
        onClick={() => toast('🙂', 'Демо: відкриття нового депозиту')}
        className="mt-4 w-full h-16 rounded-[24px] border-2 border-dashed border-line text-txt2 hover:text-white hover:border-txt2 text-[15px] font-medium transition-colors"
      >
        + Відкрити новий депозит
      </button>
    </div>
  );
}

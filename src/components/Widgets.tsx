import { DEPOSITS, JAR_GOAL, CASHBACK_LIMIT, RATES } from '../data/mock';
import { fmt } from '../lib/format';
import { useToast, type Screen } from '../state';
import { useBank } from '../bank';
import { Icon } from './Icon';

export function Progress({ v, color = 'bg-good' }: { v: number; color?: string }) {
  return (
    <div className="h-1.5 rounded-full bg-surface2 overflow-hidden">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, v)}%` }} />
    </div>
  );
}

function Panel({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-surface rounded-[24px] p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[13px] text-txt2">{title}</span>
        {action}
      </div>
      {children}
    </div>
  );
}

export function RatesCard({ go }: { go?: (s: Screen) => void }) {
  return (
    <Panel
      title="Курси валют"
      action={
        go && (
          <button onClick={() => go('currency')} className="text-[13px] text-txt2 hover:text-white">
            Ще →
          </button>
        )
      }
    >
      <div className="flex flex-col gap-3">
        {(['USD', 'EUR'] as const).map((c) => (
          <div key={c} className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-surface2 grid place-items-center text-[14px] font-semibold">
              {c === 'USD' ? '$' : '€'}
            </span>
            <span className="flex-1">
              <span className="block text-[15px] font-medium">{c}/UAH</span>
              <span className="block text-[12px] text-txt2">НБУ {RATES[c].nbu.toFixed(2)}</span>
            </span>
            <span className="text-right">
              <span className="block text-[14px] font-semibold">{RATES[c].buy.toFixed(2)}</span>
              <span className="block text-[12px] text-txt2">продаж {RATES[c].sell.toFixed(2)}</span>
            </span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function JarWidget({ go }: { go?: (s: Screen) => void }) {
  const toast = useToast();
  const { balanceOf } = useBank();
  const jar = { name: 'Скарбничка «Відпустка»', amount: balanceOf('jar', 8450) };
  return (
    <Panel
      title="Скарбничка"
      action={
        <button
          onClick={() => toast('🍯', 'Демо: поповнення скарбнички')}
          className="text-[13px] text-txt2 hover:text-white"
        >
          Поповнити
        </button>
      }
    >
      <button onClick={() => go?.('deposits')} className="w-full text-left">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-surface2 grid place-items-center text-[18px]">
            🍯
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-[14px] font-medium truncate">{jar.name}</span>
            <span className="block text-[15px] font-semibold">{fmt(jar.amount)}</span>
          </span>
          <Icon name="chevron" size={18} className="text-txt2" />
        </div>
        <div className="mt-3">
          <Progress v={(jar.amount / JAR_GOAL) * 100} />
          <div className="mt-1.5 text-[12px] text-txt2">
            {Math.round((jar.amount / JAR_GOAL) * 100)}% від {fmt(JAR_GOAL)}
          </div>
        </div>
      </button>
    </Panel>
  );
}

export function DepositWidget() {
  const d = DEPOSITS[0];
  return (
    <Panel title="Депозит">
      <div className="flex items-center gap-3">
        <span className="w-10 h-10 rounded-full bg-surface2 grid place-items-center text-[18px]">
          📈
        </span>
        <span className="flex-1">
          <span className="block text-[14px] font-medium">{d.name}</span>
          <span className="block text-[15px] font-semibold">{fmt(d.amount)}</span>
        </span>
        <span className="text-[12px] text-good font-semibold">+{d.rate}%</span>
      </div>
      <div className="mt-3">
        <Progress v={(d.monthsPassed / d.termMonths) * 100} color="bg-sun" />
        <div className="mt-1.5 text-[12px] text-txt2">
          Нараховано {fmt(d.earned)} · {d.termMonths} міс
        </div>
      </div>
    </Panel>
  );
}

export function CashWidget() {
  return (
    <Panel title="Кешбэк за листопад">
      <div className="text-[22px] font-bold tracking-tight">386,50 ₴</div>
      <div className="mt-3">
        <Progress v={(386.5 / CASHBACK_LIMIT) * 100} color="bg-[#7b61ff]" />
        <div className="mt-1.5 text-[12px] text-txt2">
          {Math.round((386.5 / CASHBACK_LIMIT) * 100)}% від місячного ліміту{' '}
          {fmt(CASHBACK_LIMIT)}
        </div>
      </div>
    </Panel>
  );
}

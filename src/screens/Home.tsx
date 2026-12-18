import { useEffect, useState } from 'react';
import { RATES, TXS, USER, DEPOSITS } from '../data/mock';
import { useBank } from '../bank';

import { curSymbol, fmt } from '../lib/format';
import { useLayout, useToast, type Screen } from '../state';
import { useProfile } from '../profile';
import { CardCarousel } from '../components/CardVisual';
import { Avatar } from '../components/Avatar';
import { TxList } from '../components/TxList';
import { Icon, type IconName } from '../components/Icon';
import { RatesCard, JarWidget, DepositWidget, CashWidget } from '../components/Widgets';

function SkeletonHome() {
  return (
    <div className="px-4 pb-24 pt-1">
      <div className="flex items-center gap-3">
        <div className="skeleton w-10 h-10 rounded-full" />
        <div className="flex flex-col gap-2">
          <div className="skeleton w-36 h-4 rounded-full" />
          <div className="skeleton w-24 h-3 rounded-full" />
        </div>
      </div>
      <div className="skeleton w-56 h-9 rounded-xl mt-7" />
      <div className="mt-5 flex gap-5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <div className="skeleton w-[58px] h-[58px] rounded-full" />
            <div className="skeleton w-14 h-3 rounded-full" />
          </div>
        ))}
      </div>
      <div className="mt-7 flex gap-3 overflow-hidden">
        <div className="skeleton w-[232px] h-[146px] rounded-[22px] shrink-0" />
        <div className="skeleton w-[232px] h-[146px] rounded-[22px] shrink-0" />
      </div>
      <div className="mt-7 bg-surface rounded-[24px] overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-3.5 px-4 py-3">
            <div className="skeleton w-11 h-11 rounded-full" />
            <div className="flex-1 flex flex-col gap-2">
              <div className="skeleton w-40 h-4 rounded-full" />
              <div className="skeleton w-24 h-3 rounded-full" />
            </div>
            <div className="skeleton w-20 h-4 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Home({
  onOpenCard,
  go,
}: {
  onOpenCard: (id: string) => void;
  go: (s: Screen) => void;
}) {
  const toast = useToast();
  const { desktop } = useLayout();
  const { profile } = useProfile();
  const { cards, visibleCards, balanceOf, ops } = useBank();
  const [hidden, setHidden] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 650);
    return () => clearTimeout(t);
  }, []);

  const total =
    cards.reduce(
      (s, c) => s + (c.currency === 'USD' ? balanceOf(c.id, c.balance) * RATES.USD.nbu : balanceOf(c.id, c.balance)),
      0,
    ) || 0;
  const jarBalance = balanceOf('jar', 8450);
  const uah = curSymbol('UAH');

  if (!ready) return <SkeletonHome />;

  const ACTS: { icon: IconName; label: string }[] = [
    { icon: 'plus', label: 'Поповнити' },
    { icon: 'send', label: 'Переказ' },
    { icon: 'qr', label: 'QR-код' },
    { icon: 'copy', label: 'Реквізити' },
    { icon: 'history', label: 'Виписка' },
  ];

  return (
    <div className={`screen-in px-4 ${desktop ? 'lg:px-0' : ''} pb-24`}>
      {/* Привітання */}
      <div className="flex items-center gap-3 pt-1">
        {desktop && (
          <Avatar
            size={40}
            textClassName="text-[13px]"
            className="shadow-[0_4px_14px_rgba(123,97,255,0.4)]"
          />
        )}
        <div className="flex-1">
          <div className="text-[15px] font-semibold leading-tight">
            Привіт, {profile.name.trim().split(/\s+/)[0] || USER.name} 👋
          </div>
          <div className="text-[12px] text-txt2">Особистий рахунок</div>
        </div>
        <button
          onClick={() => toast('🔔', 'Нових повідомлень немає')}
          className="w-10 h-10 rounded-full bg-surface grid place-items-center text-txt2 hover:text-white transition-colors"
        >
          <Icon name="bell" size={20} />
        </button>
      </div>

      {/* Загальний баланс */}
      <div className="mt-6 flex items-start justify-between">
        <div>
          <div className="text-[13px] text-txt2">Загальний баланс</div>
          <div className="text-[34px] font-bold tracking-tight leading-tight num">
            {hidden ? '•• ••• ₴' : fmt(total, uah)}
          </div>
          <button
            onClick={() => go('deposits')}
            className="mt-1 text-[12px] text-txt2 hover:text-white transition-colors"
          >
            ще {fmt(DEPOSITS[0].amount + jarBalance)} на депозиті та в скарбничці →
          </button>
        </div>
        <button
          onClick={() => setHidden((h) => !h)}
          className="w-10 h-10 rounded-full bg-surface grid place-items-center text-txt2 hover:text-white mt-1.5 transition-colors"
        >
          <Icon name={hidden ? 'eyeOff' : 'eye'} size={20} />
        </button>
      </div>

      {/* Кругові швидкі дії */}
      <div className="mt-5 flex gap-5 overflow-x-auto no-scrollbar -mx-4 px-4">
        {ACTS.map((a) => (
          <button
            key={a.label}
            onClick={() => toast('🙂', `Демо: «${a.label}» недоступно`)}
            className="shrink-0 flex flex-col items-center gap-2 active:scale-[0.94] transition-transform"
          >
            <span className="w-[58px] h-[58px] rounded-full bg-surface grid place-items-center hover:bg-surface2 transition-colors">
              <Icon name={a.icon} size={22} />
            </span>
            <span className="text-[11px] text-txt2">{a.label}</span>
          </button>
        ))}
      </div>

      {/* Карточки */}
      <div className="mt-6 -mx-4">
        <CardCarousel
          cards={visibleCards.filter((c) => c.kind !== 'jar')}
          hidden={hidden}
          onOpen={(c) => onOpenCard(c.id)}
          onNew={() => toast('🙂', 'Демо: нова картка недоступна')}
        />
      </div>

      {/* Транзакции */}
      <div className="mt-7">
        <div className="flex items-center justify-between px-1 mb-3">
          <span className="text-[17px] font-semibold">Останні операції</span>
          <button
            onClick={() => setShowAll((v) => !v)}
            className="text-[13px] text-txt2 hover:text-white transition-colors"
          >
            {showAll ? 'Згорнути' : 'Усі операції'}
          </button>
        </div>
        <TxList items={showAll ? [...ops, ...TXS] : [...ops, ...TXS].slice(0, 8)} />
      </div>

      {/* Виджеты (мобильные) */}
      {!desktop && (
        <div className="mt-6 flex flex-col gap-3">
          <RatesCard go={go} />
          <JarWidget go={go} />
          <DepositWidget />
          <CashWidget />
        </div>
      )}
    </div>
  );
}

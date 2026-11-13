import { Icon, type IconName } from './Icon';
import type { Screen } from '../state';

const TABS: { id: Screen; icon: IconName; label: string }[] = [
  { id: 'cards', icon: 'tabCards', label: 'Картки' },
  { id: 'credits', icon: 'tabPie', label: 'Кредити' },
  { id: 'savings', icon: 'tabJar', label: 'Накопичення' },
  { id: 'more', icon: 'dots', label: 'Ще' },
];

export function TabBar({
  screen,
  go,
  dark,
}: {
  screen: Screen;
  go: (s: Screen) => void;
  dark?: boolean;
}) {
  const pill = dark
    ? 'bg-[#33333a] shadow-[0_12px_32px_rgba(0,0,0,0.5)]'
    : 'bg-white shadow-[0_12px_32px_rgba(25,25,60,0.22)]';
  const on = 'text-[#f5483d]';
  const off = dark ? 'text-[#9d9fa8]' : 'text-[#8e8e93]';
  const labelOff = dark ? 'text-[#c4c6cd]' : 'text-[#6d6d72]';

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 px-3 pb-[calc(10px+env(safe-area-inset-bottom))] flex items-end justify-center gap-2 pointer-events-none">
      <div className={`pointer-events-auto flex items-end gap-0.5 rounded-[30px] px-1.5 pt-1.5 pb-1 ${pill}`}>
        {TABS.map((t) => {
          const active = screen === t.id;
          return (
            <button
              key={t.id}
              onClick={() => go(t.id)}
              className={`w-[64px] flex flex-col items-center gap-0.5 py-1 rounded-[24px] transition-colors ${
                active ? on : off
              }`}
            >
              <Icon name={t.icon} size={24} />
              <span
                className={`text-[10px] font-medium leading-none ${
                  active ? '' : labelOff
                }`}
              >
                {t.label}
              </span>
            </button>
          );
        })}
      </div>
      <button
        onClick={() => go('market')}
        className={`pointer-events-auto w-[64px] flex flex-col items-center gap-0.5 py-2 rounded-[30px] transition-colors ${pill} ${
          screen === 'market' ? on : off
        }`}
      >
        <Icon name="tabBag" size={24} />
        <span
          className={`text-[10px] font-medium leading-none ${
            screen === 'market' ? '' : labelOff
          }`}
        >
          Маркет
        </span>
      </button>
    </div>
  );
}

import { Icon, type IconName } from './Icon';
import type { Screen } from '../state';

const TABS: { id: Screen; icon: IconName; iconActive?: IconName; label: string }[] = [
  { id: 'cards', icon: 'tabCards', iconActive: 'tabCardsFill', label: 'Картки' },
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
  void dark;
  return (
    <div
      className="fixed bottom-0 inset-x-0 z-40 pointer-events-none"
      style={{ paddingBottom: 'max(36px, var(--safe-bottom))' }}
    >
      <div className="mx-auto w-[calc(100%_-_46px)] max-w-[384px] flex justify-center items-end gap-[8.7px]">
        <div className="pointer-events-auto flex-1 min-w-0 h-[66px] rounded-full bg-[#292929] shadow-[0_18px_40px_rgba(0,0,0,0.45)] flex pl-[11.4px]">
          {TABS.map((t) => {
            const active = screen === t.id;
            return (
              <button
                key={t.id}
                onClick={() => go(t.id)}
                className={`flex-1 min-w-0 h-full flex flex-col items-center pt-[13px] transition-colors ${
                  active ? 'text-[#fb4d54]' : 'text-[#9b9b9b]'
                }`}
              >
                <Icon name={active && t.iconActive ? t.iconActive : t.icon} size={23} />
                <span
                  className={`mt-[4.4px] text-[10.7px] font-medium leading-[14px] tracking-[-0.01em] whitespace-nowrap ${
                    active ? 'text-[#fb4d54]' : 'text-[#8a8a8a]'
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
          className={`pointer-events-auto w-[66.1px] h-[66px] shrink-0 rounded-full bg-[#292929] shadow-[0_18px_40px_rgba(0,0,0,0.45)] flex flex-col items-center pt-[15px] transition-colors ${
            screen === 'market' ? 'text-[#fb4d54]' : 'text-[#9b9b9b]'
          }`}
        >
          <Icon name="tabBag" size={20} />
          <span
            className={`mt-[4.4px] text-[10.7px] font-medium leading-[14px] tracking-[-0.01em] whitespace-nowrap ${
              screen === 'market' ? 'text-[#fb4d54]' : 'text-[#8a8a8a]'
            }`}
          >
            Маркет
          </span>
        </button>
      </div>
    </div>
  );
}

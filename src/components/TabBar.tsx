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
      style={{ paddingBottom: 'max(39px, env(safe-area-inset-bottom))' }}
    >
      <div className="flex justify-center items-end gap-[9.3px]">
        <div className="pointer-events-auto w-[308.1px] h-[70.2px] rounded-full bg-[#292929] shadow-[0_18px_40px_rgba(0,0,0,0.45)] flex pl-[12.1px]">
          {TABS.map((t) => {
            const active = screen === t.id;
            return (
              <button
                key={t.id}
                onClick={() => go(t.id)}
                className={`w-[72.2px] shrink-0 h-full flex flex-col items-center pt-[14px] transition-colors ${
                  active ? 'text-[#fb4d54]' : 'text-[#9b9b9b]'
                }`}
              >
                <Icon name={active && t.iconActive ? t.iconActive : t.icon} size={25} />
                <span
                  className={`mt-[4.7px] text-[11.4px] font-medium leading-[15px] tracking-[-0.01em] ${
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
          className={`pointer-events-auto w-[70.3px] h-[70.2px] rounded-full bg-[#292929] shadow-[0_18px_40px_rgba(0,0,0,0.45)] flex flex-col items-center pt-[16px] transition-colors ${
            screen === 'market' ? 'text-[#fb4d54]' : 'text-[#9b9b9b]'
          }`}
        >
          <Icon name="tabBag" size={21} />
          <span
            className={`mt-[4.7px] text-[11.4px] font-medium leading-[15px] tracking-[-0.01em] ${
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

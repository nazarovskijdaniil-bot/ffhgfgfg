import { Icon, type IconName } from './Icon';
import { useToast } from '../state';
import type { Screen } from '../state';
import { USER } from '../data/mock';
import { useProfile } from '../profile';
import { Avatar } from './Avatar';

const NAV: { id: Screen; icon: IconName; label: string }[] = [
  { id: 'home', icon: 'home', label: 'Головна' },
  { id: 'payments', icon: 'grid', label: 'Платежі' },
  { id: 'deposits', icon: 'wallet', label: 'Депозити' },
  { id: 'cashback', icon: 'gift', label: 'Кешбэк' },
  { id: 'currency', icon: 'dollar', label: 'Валюта' },
  { id: 'settings', icon: 'gear', label: 'Налаштування' },
];

export function Sidebar({
  screen,
  go,
  full,
  setFull,
  narrow,
}: {
  screen: Screen;
  go: (s: Screen) => void;
  full: boolean;
  setFull: (v: boolean) => void;
  narrow: boolean;
}) {
  const toast = useToast();
  const { profile } = useProfile();
  return (
    <nav className="w-64 shrink-0 sticky top-0 h-screen overflow-y-auto no-scrollbar border-r border-line/50 px-3 py-5 flex flex-col gap-1">
      <div className="flex items-center gap-2.5 px-2 mb-6">
        <span className="w-9 h-9 rounded-[10px] bg-white text-black grid place-items-center font-extrabold text-xl leading-none select-none">
          m
        </span>
        <span className="font-bold text-[19px] tracking-tight">
          mono<span className="text-txt2">bank</span>
        </span>
      </div>

      {NAV.map((n) => {
        const active = screen === n.id;
        return (
          <button
            key={n.id}
            onClick={() => go(n.id)}
            className={`flex items-center gap-3.5 px-3 py-2.5 rounded-2xl text-[15px] font-medium transition-colors ${
              active ? 'bg-surface text-white' : 'text-txt2 hover:text-white hover:bg-surface/60'
            }`}
          >
            <Icon name={n.icon} size={22} />
            {n.label}
          </button>
        );
      })}

      <div className="mt-auto flex flex-col gap-3">
        {narrow && (
          <button
            onClick={() => setFull(false)}
            className="mx-2 text-[12px] text-txt2 underline underline-offset-2 hover:text-white"
          >
            ⟵ Мобільна версія
          </button>
        )}

        <button
          onClick={() => toast('🤝', 'Демо: запросити друга не вийде — друг уже знає')}
          className="mx-1 rounded-3xl p-4 text-left bg-gradient-to-br from-[#7b61ff] to-[#4b3bbd] active:scale-[0.98] transition-transform"
        >
          <div className="text-[15px] font-semibold">Запросити друга</div>
          <div className="text-[12px] text-white/70 mt-0.5">Отримай до 500 ₴</div>
        </button>

        <button
          onClick={() => go('settings')}
          className="flex items-center gap-3 px-2 py-2 rounded-2xl hover:bg-surface/60"
        >
          <Avatar size={36} textClassName="text-[13px]" />
          <span className="text-left">
            <span className="block text-[14px] font-medium leading-tight">{USER.fullName}</span>
            <span className="block text-[12px] text-txt2">{profile.phone}</span>
          </span>
        </button>
      </div>
    </nav>
  );
}

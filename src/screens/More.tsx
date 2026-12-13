import { useState } from 'react';
import { useProfile } from '../profile';
import { Avatar } from '../components/Avatar';
import { useToast } from '../state';
import { Icon, type IconName } from '../components/Icon';

function Switch({ on, onChange, disabled }: { on: boolean; onChange?: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onChange?.();
      }}
      className={`w-[46px] h-[28px] rounded-full p-[3px] transition-colors shrink-0 ${
        on ? 'bg-[#34c759]' : 'bg-[#e2e3e7]'
      } ${disabled ? 'opacity-40' : ''}`}
    >
      <span
        className={`block w-[22px] h-[22px] rounded-full bg-white shadow transition-transform ${
          on ? 'translate-x-[18px]' : ''
        }`}
      />
    </button>
  );
}

function Row({
  icon,
  emoji,
  label,
  sub,
  right,
  onClick,
}: {
  icon?: IconName;
  emoji?: string;
  label: string;
  sub?: string;
  right?: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`w-full flex items-center gap-3.5 px-4 py-3 text-left ${
        onClick ? 'cursor-pointer active:bg-[#f4f4f8]' : ''
      }`}
    >
      {emoji ? (
        <span className="w-9 h-9 rounded-[10px] bg-[#f0f1f5] grid place-items-center text-[18px] shrink-0">
          {emoji}
        </span>
      ) : (
        icon && (
          <span className="w-9 h-9 rounded-[10px] bg-[#f0f1f5] grid place-items-center text-[#6b6f77] shrink-0">
            <Icon name={icon} size={18} />
          </span>
        )
      )}
      <span className="flex-1 min-w-0">
        <span className="block text-[15px] font-medium text-[#16181d]">{label}</span>
        {sub && <span className="block text-[12px] text-[#8e9297] mt-0.5">{sub}</span>}
      </span>
      {right ?? <Icon name="chevron" size={16} className="text-[#c3c6cd]" />}
    </div>
  );
}

export function More({
  full,
  setFull,
  onLogout,
}: {
  full: boolean;
  setFull: (v: boolean) => void;
  onLogout: () => void;
}) {
  const toast = useToast();
  const { profile } = useProfile();
  const [push, setPush] = useState(true);
  const demo = () => toast('🙂', 'Демо: розділ недоступний');

  return (
    <div className="min-h-screen bg-[#f2f3f7] pb-[calc(110px+env(safe-area-inset-bottom))]">
      <h1
        className="text-[26px] font-bold text-[#16181d] tracking-tight px-5"
        style={{ paddingTop: 'calc(16px + env(safe-area-inset-top))' }}
      >
        Ще
      </h1>

      <div className="mx-4 mt-4 bg-white rounded-[22px] p-4 flex items-center gap-4">
        <Avatar size={54} textClassName="text-[24px]" />
        <div>
          <div className="text-[17px] font-bold text-[#16181d]">Д. Н.</div>
          <div className="text-[13px] text-[#8e9297]">{profile.phone}</div>
        </div>
      </div>

      <div className="mx-4 mt-3 bg-white rounded-[22px] overflow-hidden">
        <Row
          emoji="🖥"
          label="Повна версія сайту"
          sub="Десктопний вигляд, як на вебі"
          onClick={() => setFull(!full)}
          right={<Switch on={full} onChange={() => setFull(!full)} />}
        />
        <div className="h-px bg-[#f0f0f4] ml-[60px]" />
        <Row emoji="🔔" label="Push-повідомлення" right={<Switch on={push} onChange={() => setPush(!push)} />} />
        <div className="h-px bg-[#f0f0f4] ml-[60px]" />
        <Row emoji="🌙" label="Темна тема" sub="Лише у повній версії" right={<Switch on disabled />} />
      </div>

      <div className="mx-4 mt-3 bg-white rounded-[22px] overflow-hidden">
        <Row icon="lock" label="Безпека" onClick={demo} />
        <div className="h-px bg-[#f0f0f4] ml-[60px]" />
        <Row icon="card" label="Мої картки" onClick={demo} />
        <div className="h-px bg-[#f0f0f4] ml-[60px]" />
        <Row icon="history" label="Виписки та довідки" onClick={demo} />
        <div className="h-px bg-[#f0f0f4] ml-[60px]" />
        <Row icon="star" label="Умови і тарифи" onClick={demo} />
      </div>

      <div className="mx-4 mt-3 bg-white rounded-[22px] overflow-hidden">
        <Row
          icon="star"
          label="Про застосунок"
          sub="mono-clone v0.2.0 · фан-копія для розваги"
          right={<span className="text-[13px]">🃏</span>}
        />
      </div>

      <button
        onClick={onLogout}
        className="mx-4 mt-3 w-[calc(100%-32px)] h-12 rounded-[22px] bg-white text-[#ff3b30] text-[15px] font-semibold active:bg-[#fff2f1]"
      >
        Вийти
      </button>
    </div>
  );
}

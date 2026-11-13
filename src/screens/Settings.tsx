import { useState } from 'react';
import { USER } from '../data/mock';
import { useToast } from '../state';
import { Icon, type IconName } from '../components/Icon';

function Switch({
  on,
  onChange,
  disabled,
}: {
  on: boolean;
  onChange?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={disabled ? undefined : onChange}
      className={`w-[46px] h-[28px] rounded-full p-[3px] transition-colors shrink-0 ${
        on ? 'bg-good' : 'bg-surface2'
      } ${disabled ? 'opacity-40' : ''}`}
    >
      <span
        className={`block w-[22px] h-[22px] rounded-full bg-white transition-transform ${
          on ? 'translate-x-[18px]' : ''
        }`}
      />
    </button>
  );
}

function Row({
  icon,
  label,
  sub,
  right,
  onClick,
}: {
  icon: IconName;
  label: string;
  sub?: string;
  right?: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`w-full flex items-center gap-3.5 px-4 py-3.5 text-left hover:bg-surface2/40 ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <span className="w-9 h-9 rounded-full bg-surface2 grid place-items-center text-txt2 shrink-0">
        <Icon name={icon} size={18} />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-[15px] font-medium">{label}</span>
        {sub && <span className="block text-[12px] text-txt2 mt-0.5">{sub}</span>}
      </span>
      {right ?? <Icon name="chevron" size={18} className="text-txt2" />}
    </div>
  );
}

export function Settings({
  full,
  setFull,
  onLogout,
}: {
  full: boolean;
  setFull: (v: boolean) => void;
  onLogout: () => void;
}) {
  const toast = useToast();
  const [push, setPush] = useState(true);
  const demo = () => toast('🙂', 'Демо: розділ недоступний');

  return (
    <div className="screen-in px-4 pb-24 max-w-2xl">
      <h1 className="text-[26px] font-bold tracking-tight px-1">Налаштування</h1>

      <div className="mt-5 bg-surface rounded-[24px] p-4 flex items-center gap-4">
        <span className="w-14 h-14 rounded-full bg-gradient-to-br from-[#7b61ff] to-[#4b3bbd] grid place-items-center text-[18px] font-semibold">
          {USER.initials}
        </span>
        <div>
          <div className="text-[17px] font-semibold">{USER.fullName}</div>
          <div className="text-[13px] text-txt2">{USER.phone}</div>
        </div>
      </div>

      <div className="mt-4 bg-surface rounded-[24px] overflow-hidden">
        <Row
          icon="grid"
          label="Повна версія сайту"
          sub="Десктопний вигляд навіть на телефоні"
          right={<Switch on={full} onChange={() => setFull(!full)} />}
        />
        <Row
          icon="bell"
          label="Push-повідомлення"
          right={<Switch on={push} onChange={() => setPush(!push)} />}
        />
        <Row
          icon="star"
          label="Темна тема"
          sub="Тільки стильна. Інших немає"
          right={<Switch on disabled />}
        />
      </div>

      <div className="mt-4 bg-surface rounded-[24px] overflow-hidden">
        <Row icon="lock" label="Безпека" sub="Face ID, пароль, пристрої" onClick={demo} />
        <Row icon="card" label="Мої картки" onClick={demo} />
        <Row icon="refresh" label="Виписка та довідки" onClick={demo} />
        <Row icon="user" label="Особисті дані" onClick={demo} />
      </div>

      <div className="mt-4 bg-surface rounded-[24px] overflow-hidden">
        <Row
          icon="star"
          label="Про застосунок"
          sub="mono-clone v0.1.0 · fan-made demo"
          right={<span className="text-[13px] text-txt2">🃏</span>}
        />
      </div>

      <button
        onClick={onLogout}
        className="mt-4 w-full h-12 rounded-full bg-surface text-bad text-[15px] font-semibold hover:bg-surface2 transition-colors"
      >
        Вийти
      </button>
    </div>
  );
}

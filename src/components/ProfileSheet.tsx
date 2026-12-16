import { useEffect } from 'react';
import { useProfile } from '../profile';
import { Icon, type IconName } from './Icon';
import { Avatar } from './Avatar';

function SheetRow({
  icon,
  label,
  onClick,
}: {
  icon: IconName;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full h-[81px] flex items-center pl-[17px] pr-[17px] text-left active:opacity-60 transition-opacity"
    >
      <span className="w-[44px] h-[44px] rounded-full profile-icon grid place-items-center shrink-0">
        <Icon name={icon} size={22} />
      </span>
      <span className="flex-1 min-w-0 ml-[17px] text-[19px] font-[400] truncate">{label}</span>
    </button>
  );
}

export function ProfileSheet({
  open,
  onClose,
  onPersonal,
  onSettings,
  onFop,
}: {
  open: boolean;
  onClose: () => void;
  onPersonal: () => void;
  onSettings: () => void;
  onFop: () => void;
}) {
  const { profile } = useProfile();
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex flex-col justify-end fade-in">
      <button
        aria-label="Закрити профіль"
        onClick={onClose}
        className="absolute inset-0 bg-black/45"
      />

      <div className="relative sheet-up min-h-[49vh] max-h-[82vh] overflow-y-auto no-scrollbar rounded-t-[30px] profile-sheet pt-2 pb-[calc(20px+var(--safe-bottom))] shadow-[0_-20px_50px_rgba(0,0,0,0.45)]">
        <div className="mx-[18px] profile-card rounded-[12px] overflow-hidden">
          <SheetRow
            icon="fillDoc"
            label="Особисті дані та документи"
            onClick={onPersonal}
          />
          <div className="ml-[78px] h-px profile-divider" />
          <SheetRow
            icon="gear"
            label="Налаштування застосунку"
            onClick={onSettings}
          />
        </div>

        <div className="mx-[18px] mt-[15px] profile-card rounded-[12px] overflow-hidden">
          <button
            onClick={onClose}
            className="w-full h-[81px] flex items-center pl-[17px] pr-[17px] text-left active:opacity-60 transition-opacity"
          >
            <Avatar size={44} textClassName="text-[14px]" fontClassName="font-semibold" />
            <span className="flex-1 min-w-0 ml-[17px]">
              <span className="block text-[19px] font-[400] truncate">{profile.name}</span>
              <span className="mt-[3px] block text-[17px] font-[300] profile-sub truncate">
                Особисті картки
              </span>
            </span>
            <Icon name="qr" size={28} className="text-[#7cb1a3] shrink-0" />
          </button>

          <div className="ml-[78px] h-px profile-divider" />

          <div
            role="button"
            tabIndex={0}
            onClick={onFop}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onFop();
            }}
            className="w-full h-[81px] flex items-center pl-[17px] pr-[17px] text-left cursor-pointer active:opacity-60 transition-opacity"
          >
            <span className="w-[44px] h-[44px] grid place-items-center shrink-0">
              <Icon name="bank" size={20} className="profile-fop-icon" />
            </span>
            <span className="flex-1 ml-[17px] text-[19px] font-[400]">ФОП</span>
            <span className="profile-fop-btn h-9 rounded-full px-[12px] text-[14px] font-[400] inline-flex items-center pointer-events-none">
              Детальніше
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

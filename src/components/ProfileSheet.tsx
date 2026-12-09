import { useEffect } from 'react';
import { USER } from '../data/mock';
import { useToast } from '../state';
import { Icon, type IconName } from './Icon';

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
      className="w-full h-[62px] flex items-center gap-3.5 px-1 text-left active:opacity-60 transition-opacity"
    >
      <span className="w-10 h-10 rounded-full bg-bg grid place-items-center text-txt shrink-0">
        <Icon name={icon} size={21} />
      </span>
      <span className="flex-1 min-w-0 text-[15.5px] font-medium truncate">{label}</span>
      <Icon name="chevron" size={10} className="text-txt2 shrink-0" />
    </button>
  );
}

export function ProfileSheet({
  open,
  onClose,
  onPersonal,
  onSettings,
}: {
  open: boolean;
  onClose: () => void;
  onPersonal: () => void;
  onSettings: () => void;
}) {
  const toast = useToast();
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

      <div className="relative sheet-up min-h-[50vh] max-h-[82vh] overflow-y-auto no-scrollbar rounded-t-[30px] bg-surface text-txt px-4 pt-2.5 pb-[calc(20px+var(--safe-bottom))] shadow-[0_-20px_50px_rgba(0,0,0,0.35)]">
        <div className="mx-auto h-[5px] w-9 rounded-full bg-line" />

        <div className="mt-2">
          <SheetRow
            icon="fillDoc"
            label="Особисті дані та документи"
            onClick={onPersonal}
          />
          <SheetRow
            icon="gear"
            label="Налаштування застосунку"
            onClick={onSettings}
          />
        </div>

        <div className="border-t border-line" />

        <button
          onClick={onClose}
          className="w-full flex items-center gap-3.5 py-3.5 px-1 text-left active:opacity-60 transition-opacity"
        >
          <span className="w-11 h-11 rounded-full bg-gradient-to-br from-[#8a74ff] to-[#4c3b8f] grid place-items-center text-white text-[14px] font-bold shrink-0">
            {USER.initials}
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold truncate">
              {USER.profileName}
            </span>
            <span className="mt-0.5 block text-[13px] text-txt2">
              Особисті картки
            </span>
          </span>
          <Icon name="chevron" size={10} className="text-txt2 shrink-0" />
        </button>

        <div className="border-t border-line" />

        <div className="flex items-center gap-3.5 py-3.5 px-1">
          <span className="w-11 h-11 rounded-full bg-bg grid place-items-center text-txt shrink-0">
            <Icon name="bank" size={22} />
          </span>
          <span className="flex-1 text-[16px] font-semibold">ФОП</span>
          <button
            onClick={() => toast('🏦', 'ФОП — демо')}
            className="h-9 rounded-full bg-bg px-4 text-[14px] font-medium text-txt active:scale-95 transition-transform"
          >
            Детальніше
          </button>
        </div>
      </div>
    </div>
  );
}

import { USER } from '../data/mock';
import { Icon } from '../components/Icon';
import { useToast } from '../state';

function Field({
  label,
  value,
  onClick,
}: {
  label: string;
  value: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full py-3.5 border-b border-line last:border-b-0 text-left active:opacity-60 transition-opacity"
    >
      <span className="block text-[13px] leading-[16px] text-txt2">{label}</span>
      <span className="mt-1 block text-[17px] font-medium leading-[22px] text-txt truncate">
        {value}
      </span>
    </button>
  );
}

export function PersonalData({ onBack }: { onBack: () => void }) {
  const toast = useToast();

  return (
    <div className="min-h-screen bg-bg text-txt pb-[calc(32px+var(--safe-bottom))]">
      <div className="px-4 pt-[calc(8px+var(--safe-top))]">
        <button
          onClick={onBack}
          aria-label="Назад"
          className="w-10 h-10 -ml-2 grid place-items-center active:opacity-60 transition-opacity"
        >
          <Icon name="back" size={26} />
        </button>
      </div>

      <h1 className="px-4 text-[26px] font-bold tracking-tight leading-[31px]">
        Особисті дані та документи
      </h1>

      <div className="mx-4 mt-5 rounded-[24px] bg-surface px-4 py-5 flex flex-col items-center">
        <span className="w-[92px] h-[92px] rounded-full bg-gradient-to-br from-[#8a74ff] to-[#4c3b8f] grid place-items-center text-white text-[28px] font-bold">
          {USER.initials}
        </span>
        <button
          onClick={() => toast('📸', 'Демо: фото не завантажуємо')}
          className="mt-3 text-[14px] font-medium text-txt active:opacity-60 transition-opacity"
        >
          Поставити нове фото
        </button>
      </div>

      <div className="mx-4 mt-3 rounded-[24px] bg-surface px-4">
        <Field
          label="Як до Вас звертатися?"
          value={USER.profileName}
          onClick={() => toast('🙂', 'Демо: ім’я змінюється в налаштуваннях')}
        />
        <Field
          label="Телефон"
          value={USER.phone}
          onClick={() => toast('📱', 'Демо: номер змінюється в налаштуваннях')}
        />
        <Field
          label="Ваша ел. пошта"
          value={USER.email}
          onClick={() => toast('✉️', 'Демо: пошта змінюється в налаштуваннях')}
        />

        <button
          onClick={() => toast('📄', 'Демо: документи недоступні')}
          className="w-full py-3.5 flex items-center gap-3 border-t border-line text-left active:opacity-60 transition-opacity"
        >
          <span className="w-10 h-10 rounded-full bg-bg grid place-items-center text-txt shrink-0">
            <Icon name="fillDoc" size={20} />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-[15px] font-medium leading-[19px]">Документи</span>
            <span className="mt-1 block text-[13px] leading-[17px] text-txt2">
              Чи належите Ви до переліку пільговиків?
            </span>
          </span>
          <Icon name="chevron" size={10} className="text-txt2 shrink-0" />
        </button>

        <button
          onClick={() => toast('👤', 'Демо: персональні дані')}
          className="w-full py-3.5 flex items-center border-t border-line text-left active:opacity-60 transition-opacity"
        >
          <span className="flex-1 text-[15px] font-medium">Персональні дані</span>
          <Icon name="chevron" size={10} className="text-txt2 shrink-0" />
        </button>
      </div>
    </div>
  );
}

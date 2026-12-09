import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { useToast, type ThemeMode } from '../state';

type RowType = 'toggle' | 'arrow' | 'theme' | 'language';

interface Row {
  id: string;
  title: string;
  subtitle?: string;
  type: RowType;
}

const ROWS: Row[] = [
  {
    id: 'faceId',
    title: 'Використовувати Face ID',
    subtitle: 'для входу в застосунок',
    type: 'toggle',
  },
  {
    id: 'apple',
    title: 'Вхід за допомогою Apple',
    subtitle: 'Підтвердіть без номера телефону',
    type: 'toggle',
  },
  {
    id: 'google',
    title: 'Вхід через Google',
    subtitle: 'Підтвердіть без номера телефону',
    type: 'toggle',
  },
  {
    id: 'round',
    title: 'Округлювати копійки',
    subtitle: 'Суми у форматі 00.00',
    type: 'toggle',
  },
  {
    id: 'cat',
    title: 'Отримувати огляд на кота',
    subtitle: 'Та інші нагороди від користування карткою',
    type: 'toggle',
  },
  {
    id: 'calc',
    title: 'Показувати калькулятор',
    subtitle: 'На екрані введення суми',
    type: 'toggle',
  },
  {
    id: 'incognito',
    title: 'Режим інкогніто',
    subtitle: 'Баланс буде приховано',
    type: 'toggle',
  },
  {
    id: 'contacts',
    title: 'Показувати в контактах',
    subtitle: 'у інших користувачів',
    type: 'toggle',
  },
  {
    id: 'recovery',
    title: 'Заборона відновлення ID',
    subtitle:
      'Якщо ви забудете пароль, відновити доступ до акаунту можна буде лише після звернення у підтримку або проходження відеоверифікації',
    type: 'toggle',
  },
  {
    id: 'blocked',
    title: 'Заблоковані користувачі',
    type: 'arrow',
  },
  {
    id: 'theme',
    title: 'Тема застосунку',
    type: 'theme',
  },
  {
    id: 'language',
    title: 'Мова інтерфейсу',
    type: 'language',
  },
];

const DEFAULT_FLAGS: Record<string, boolean> = {
  faceId: true,
  apple: true,
  google: false,
  round: true,
  cat: true,
  calc: true,
  incognito: false,
  contacts: true,
  recovery: false,
};

const THEMES: { id: ThemeMode; label: string }[] = [
  { id: 'light', label: 'Світла' },
  { id: 'dark', label: 'Темна' },
  { id: 'system', label: 'Як у системі' },
];

function themeLabel(mode: ThemeMode) {
  return THEMES.find((t) => t.id === mode)?.label ?? 'Як у системі';
}

function Toggle({ on }: { on: boolean }) {
  return (
    <span
      className={`relative h-[31px] w-[51px] rounded-full shrink-0 transition-colors ${
        on ? 'bg-[#30d158]' : 'bg-line'
      }`}
    >
      <span
        className={`absolute top-[2px] left-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.25)] transition-transform ${
          on ? 'translate-x-[20px]' : ''
        }`}
      />
    </span>
  );
}

function ThemeSheet({
  value,
  onPick,
  onClose,
}: {
  value: ThemeMode;
  onPick: (mode: ThemeMode) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[80] flex flex-col justify-end fade-in">
      <button
        aria-label="Закрити"
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />
      <div className="relative sheet-up min-h-[31vh] rounded-t-[28px] bg-surface text-txt px-5 pt-5 pb-[calc(18px+var(--safe-bottom))] shadow-[0_-20px_50px_rgba(0,0,0,0.35)]">
        <div className="text-[18px] font-bold tracking-tight">Тема застосунку</div>
        <div className="mt-1">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => onPick(t.id)}
              className="w-full h-[52px] flex items-center justify-between text-[16px] active:opacity-60 transition-opacity"
            >
              <span>{t.label}</span>
              {value === t.id && <Icon name="check" size={20} className="text-good" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AppSettings({
  onBack,
  themeMode,
  onThemeMode,
}: {
  onBack: () => void;
  themeMode: ThemeMode;
  onThemeMode: (mode: ThemeMode) => void;
}) {
  const toast = useToast();
  const [flags, setFlags] = useState(DEFAULT_FLAGS);
  const [themeOpen, setThemeOpen] = useState(false);

  useEffect(() => {
    if (!themeOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [themeOpen]);

  const toggle = (id: string) => setFlags((f) => ({ ...f, [id]: !f[id] }));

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
        Налаштування застосунку
      </h1>

      <div className="mx-4 mt-4 rounded-[24px] bg-surface px-4">
        {ROWS.map((row, i) => {
          const on = flags[row.id] ?? false;
          const isTheme = row.type === 'theme';
          const isLanguage = row.type === 'language';
          const value = isTheme
            ? themeLabel(themeMode)
            : isLanguage
              ? 'Українська'
              : undefined;

          return (
            <div key={row.id} className={i === 0 ? '' : 'border-t border-line'}>
              <button
                onClick={() => {
                  if (row.type === 'toggle') toggle(row.id);
                  else if (isTheme) setThemeOpen(true);
                  else toast('🙂', `${row.title} — демо`);
                }}
                className="w-full flex items-center gap-3 py-[16px] text-left active:opacity-60 transition-opacity"
              >
                <span className="flex-1 min-w-0">
                  <span className="block text-[15.5px] font-medium leading-[20px]">
                    {row.title}
                  </span>
                  {(row.subtitle || value) && (
                    <span className="mt-[3px] block text-[13.5px] leading-[17px] text-txt2">
                      {row.subtitle ?? value}
                    </span>
                  )}
                </span>
                {row.type === 'toggle' ? (
                  <Toggle on={on} />
                ) : (
                  <Icon name="chevron" size={10} className="text-txt2 shrink-0" />
                )}
              </button>
            </div>
          );
        })}
      </div>

      {themeOpen && (
        <ThemeSheet
          value={themeMode}
          onPick={(mode) => {
            onThemeMode(mode);
            setThemeOpen(false);
          }}
          onClose={() => setThemeOpen(false)}
        />
      )}
    </div>
  );
}

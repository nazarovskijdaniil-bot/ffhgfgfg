import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { USER } from '../data/mock';
import { useProfile, type AvatarCrop } from '../profile';
import { Icon } from '../components/Icon';
import { Avatar } from '../components/Avatar';
import { PhotoCropSheet } from '../components/PhotoCropSheet';

function Field({
  label,
  value,
  onClick,
  editable,
}: {
  label: string;
  value: string;
  onClick: () => void;
  editable?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full py-3.5 border-b border-line last:border-b-0 text-left active:opacity-60 transition-opacity flex items-center gap-3"
    >
      <span className="flex-1 min-w-0">
        <span className="block text-[13px] leading-[16px] text-txt2">{label}</span>
        <span className="mt-1 block text-[17px] font-medium leading-[22px] text-txt truncate">
          {value}
        </span>
      </span>
      {editable && <Icon name="chevron" size={10} className="text-txt2 shrink-0" />}
    </button>
  );
}

/** Уменьшаем фото перед сохранением, чтобы оно гарантированно влезло в localStorage. */
function photoFromFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const max = 1000;
        const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('canvas');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      } catch (e) {
        reject(e);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('image'));
    };
    img.src = url;
  });
}

type EditField = { key: 'phone' | 'email'; title: string; label: string; value: string };

function EditSheet({
  field,
  onClose,
  onSave,
}: {
  field: EditField;
  onClose: () => void;
  onSave: (value: string) => void;
}) {
  const [value, setValue] = useState(field.value);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const digits = value.replace(/\D/g, '');
  const valid =
    field.key === 'phone'
      ? /^[+\d\s()-]+$/.test(value.trim()) && digits.length >= 9 && digits.length <= 15
      : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value.trim());

  const save = () => {
    if (!valid) return;
    onSave(value.trim());
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={field.title}
      className="fixed inset-0 z-[85] flex flex-col justify-end fade-in"
    >
      <button aria-label="Закрити" onClick={onClose} className="absolute inset-0 bg-black/50" />
      <div className="relative sheet-up rounded-t-[30px] bg-surface text-txt px-5 pt-5 pb-[calc(18px+var(--safe-bottom))] shadow-[0_-20px_50px_rgba(0,0,0,0.45)]">
        <div className="text-[20px] font-bold tracking-tight">{field.title}</div>
        <div className="mt-4 text-[13px] text-txt2">{field.label}</div>
        <input
          autoFocus
          type={field.key === 'phone' ? 'tel' : 'email'}
          inputMode={field.key === 'phone' ? 'tel' : 'email'}
          autoComplete={field.key === 'phone' ? 'tel' : 'email'}
          maxLength={field.key === 'phone' ? 25 : 80}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save();
          }}
          placeholder={field.key === 'phone' ? '+380 67 123 45 67' : 'name@example.com'}
          className="mt-1.5 h-12 w-full rounded-2xl bg-bg px-4 text-[16px] text-txt outline-none ring-1 ring-line focus:ring-txt2"
        />
        {value.trim().length > 0 && !valid && (
          <div className="mt-2 text-[12.5px] text-bad">
            {field.key === 'phone' ? 'Введіть коректний номер' : 'Введіть коректну ел. пошту'}
          </div>
        )}
        <div className="mt-2 text-[12px] leading-[16px] text-txt2">
          Дані зберігаються локально на цьому пристрої.
        </div>
        <div className="mt-4 flex gap-3">
          <button
            onClick={onClose}
            className="h-12 flex-1 rounded-full bg-bg text-[15px] font-medium text-txt active:scale-[0.98] transition-transform"
          >
            Скасувати
          </button>
          <button
            onClick={save}
            disabled={!valid}
            className="h-12 flex-1 rounded-full bg-txt text-[15px] font-semibold text-bg active:scale-[0.98] transition-transform disabled:opacity-40"
          >
            Зберегти
          </button>
        </div>
      </div>
    </div>
  );
}

export function PersonalData({ onBack }: { onBack: () => void }) {
  const { profile, updateProfile } = useProfile();
  const [edit, setEdit] = useState<EditField | null>(null);
  const [photoEditor, setPhotoEditor] = useState<{ src: string; crop?: AvatarCrop } | null>(null);
  const [photoError, setPhotoError] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const openFilePicker = () => fileRef.current?.click();

  const openPhotoEditor = () => {
    if (profile.photo) {
      setPhotoEditor({ src: profile.photo, crop: profile.crop });
    } else if (profile.avatar) {
      setPhotoEditor({ src: profile.avatar, crop: profile.crop });
    } else {
      openFilePicker();
    }
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError(false);
    try {
      const src = await photoFromFile(file);
      setPhotoEditor({ src });
    } catch {
      setPhotoError(true);
    }
  };

  const removePhoto = () => {
    updateProfile({ photo: undefined, crop: undefined, avatar: undefined });
  };

  return (
    <div className="min-h-screen bg-bg text-txt pb-[calc(32px+var(--safe-bottom))]">
      <div className="mx-auto w-full max-w-[430px]">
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
        <div className="relative">
          <button
            onClick={openPhotoEditor}
            aria-label="Змінити фото"
            className="block rounded-full active:scale-[0.98] transition-transform"
          >
            <Avatar size={92} textClassName="text-[28px]" />
          </button>
          <button
            onClick={openFilePicker}
            aria-label="Завантажити фото"
            className="absolute -right-1 -bottom-1 w-8 h-8 rounded-full bg-bg ring-2 ring-surface grid place-items-center text-[15px] active:scale-95 transition-transform"
          >
            📷
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
          <button
            onClick={openFilePicker}
            className="text-[14px] font-medium text-txt active:opacity-60 transition-opacity"
          >
            Поставити нове фото
          </button>
          {(profile.photo || profile.avatar) && (
            <button
              onClick={openPhotoEditor}
              className="text-[14px] font-medium text-txt active:opacity-60 transition-opacity"
            >
              Налаштувати кадр
            </button>
          )}
          {profile.avatar && (
            <button
              onClick={removePhoto}
              className="text-[14px] font-medium text-bad active:opacity-60 transition-opacity"
            >
              Прибрати
            </button>
          )}
        </div>

        {photoError && (
          <div className="mt-2 text-[12px] text-bad">
            Не вдалося відкрити фото. Спробуйте інший файл.
          </div>
        )}
        <div className="mt-2 text-[12px] text-txt2">Фото зберігається локально</div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={onFile}
          className="hidden"
          aria-hidden
        />
      </div>

      <div className="mx-4 mt-3 mb-1.5 px-1 text-[12px] leading-[16px] text-txt2">
        Натисніть на телефон або пошту, щоб змінити. Дані зберігаються локально.
      </div>

      <div className="mx-4 rounded-[24px] bg-surface px-4">
        <Field
          label="Як до Вас звертатися?"
          value={USER.profileName}
          onClick={() => {}}
        />
        <Field
          label="Телефон"
          value={profile.phone}
          editable
          onClick={() =>
            setEdit({ key: 'phone', title: 'Змінити телефон', label: 'Телефон', value: profile.phone })
          }
        />
        <Field
          label="Ваша ел. пошта"
          value={profile.email}
          editable
          onClick={() =>
            setEdit({
              key: 'email',
              title: 'Змінити ел. пошту',
              label: 'Ваша ел. пошта',
              value: profile.email,
            })
          }
        />

        <button
          onClick={() => {}}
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
          onClick={() => {}}
          className="w-full py-3.5 flex items-center border-t border-line text-left active:opacity-60 transition-opacity"
        >
          <span className="flex-1 text-[15px] font-medium">Персональні дані</span>
          <Icon name="chevron" size={10} className="text-txt2 shrink-0" />
        </button>
      </div>

      </div>

      {edit && (
        <EditSheet
          field={edit}
          onClose={() => setEdit(null)}
          onSave={(value) => {
            updateProfile({ [edit.key]: value });
            setEdit(null);
          }}
        />
      )}

      {photoEditor && (
        <PhotoCropSheet
          src={photoEditor.src}
          initialCrop={photoEditor.crop}
          onCancel={() => setPhotoEditor(null)}
          onSave={({ avatar, crop }) => {
            updateProfile({ avatar, photo: photoEditor.src, crop });
            setPhotoEditor(null);
          }}
        />
      )}
    </div>
  );
}

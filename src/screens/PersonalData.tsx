import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useProfile, type AvatarCrop } from '../profile';
import { Icon, type IconName } from '../components/Icon';
import { Avatar } from '../components/Avatar';
import { PhotoCropSheet } from '../components/PhotoCropSheet';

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

function InfoRow({
  tone,
  icon,
  label,
  value,
  title,
  subtitle,
  onClick,
}: {
  tone: string;
  icon: IconName;
  label?: string;
  value?: string;
  title?: string;
  subtitle?: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full h-[70.5px] flex items-center pl-[17px] pr-[18px] text-left active:opacity-60 transition-opacity"
    >
      <span
        className="w-[45px] h-[45px] rounded-full grid place-items-center shrink-0 -translate-y-[4px]"
        style={{ background: tone }}
      >
        <Icon name={icon} size={26} className="text-white" />
      </span>
      <span className="flex-1 min-w-0 ml-[16px]">
        {label && (
          <span className="block text-[16.5px] font-[400] leading-[19px] profile-sub truncate">
            {label}
          </span>
        )}
        {value && (
          <span
            className={`block text-[21px] font-[500] leading-[25px] truncate ${
              label ? 'mt-[1px]' : ''
            }`}
          >
            {value}
          </span>
        )}
        {title && (
          <span className="block text-[19px] font-[500] leading-[23px] truncate">{title}</span>
        )}
        {subtitle && (
          <span className="mt-[1px] block text-[16.5px] font-[400] leading-[19px] profile-sub truncate">
            {subtitle}
          </span>
        )}
      </span>
    </button>
  );
}

type EditField = { key: 'name' | 'phone' | 'email'; title: string; label: string; value: string };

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
  // Наскільки екранна клавіатура перекриває fixed-шарку: підіймаємо шіт на цю висоту.
  const [kb, setKb] = useState(0);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    // Висота layout-вʼю без клавіатури. Нижній край видимої області в
    // координатах layout-вʼю: vv.offsetTop + vv.height. Різниця з базою —
    // це й висота клавіатури, що перекрила fixed-шарку.
    let base = Math.max(window.innerHeight, document.documentElement.clientHeight);
    const update = () => {
      const visibleBottom = Math.round(vv.height + vv.offsetTop);
      if (visibleBottom > base) base = visibleBottom; // клавіатура закрилась або поворот екрана
      const overlap = base - visibleBottom;
      setKb(overlap > 0 ? overlap : 0);
    };
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    update();
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, []);

  const isName = field.key === 'name';
  const isPhone = field.key === 'phone';

  const digits = value.replace(/\D/g, '');
  const valid = isName
    ? value.trim().length > 0
    : isPhone
      ? /^[+\d\s()-]+$/.test(value.trim()) && digits.length >= 9 && digits.length <= 15
      : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value.trim());

  const save = () => {
    if (!valid) return;
    onSave(isName ? value.replace(/\s+/g, ' ').trim() : value.trim());
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={field.title}
      className="fixed inset-0 z-[85] flex flex-col justify-end fade-in transition-transform duration-200"
      style={{ transform: kb > 0 ? `translateY(-${kb}px)` : undefined }}
    >
      <button aria-label="Закрити" onClick={onClose} className="absolute inset-0 bg-black/50" />
      <div
        className="relative sheet-up rounded-t-[30px] bg-surface text-txt px-5 pt-5 pb-[calc(18px+var(--safe-bottom))] shadow-[0_-20px_50px_rgba(0,0,0,0.45)]"
        style={{ paddingBottom: kb > 0 ? 18 : undefined }}
      >
        <div className="text-[20px] font-bold tracking-tight">{field.title}</div>
        <div className="mt-4 text-[13px] text-txt2">{field.label}</div>
        <input
          autoFocus
          type={isPhone ? 'tel' : isName ? 'text' : 'email'}
          inputMode={isPhone ? 'tel' : isName ? 'text' : 'email'}
          autoComplete={isName ? 'name' : isPhone ? 'tel' : 'email'}
          maxLength={isPhone ? 25 : isName ? 60 : 80}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save();
          }}
          placeholder={
            isPhone ? '+380 67 123 45 67' : isName ? 'Дмитро Новак' : 'name@example.com'
          }
          className="mt-1.5 h-12 w-full rounded-2xl bg-bg px-4 text-[16px] text-txt outline-none ring-1 ring-line focus:ring-txt2"
        />
        {value.trim().length > 0 && !valid && (
          <div className="mt-2 text-[12.5px] text-bad">
            {isPhone ? 'Введіть коректний номер' : isName ? "Введіть ім'я" : 'Введіть коректну ел. пошту'}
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

  return (
    <div className="min-h-screen profile-sheet pb-[calc(32px+var(--safe-bottom))]">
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

        <h1 className="px-[18px] mt-[12px] text-[28px] font-[500] leading-[32px] tracking-[-0.04em]">
          Особисті дані та документи
        </h1>

        <div className="mx-[18px] mt-[25px] profile-card rounded-[16px] flex flex-col items-center pt-[23px] pb-[27px]">
          <button
            onClick={openPhotoEditor}
            aria-label="Змінити фото"
            className="block rounded-full active:scale-[0.98] transition-transform"
          >
            <Avatar size={80} textClassName="text-[24px]" />
          </button>

          <button
            onClick={openFilePicker}
            className="mt-[18px] text-[16px] font-[500] leading-[21px] text-[#fb4d54] active:opacity-60 transition-opacity"
          >
            Поставити нове фото
          </button>

          {photoError && (
            <div className="mt-2 text-[12px] text-bad">
              Не вдалося відкрити фото. Спробуйте інший файл.
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={onFile}
            className="hidden"
            aria-hidden
          />
        </div>

        <div className="mx-[18px] mt-[19px] profile-card rounded-[16px] overflow-hidden">
          <InfoRow
            tone="#f6840e"
            icon="smileFill"
            label="Як до Вас звертатися?"
            value={profile.name}
            onClick={() =>
              setEdit({
                key: 'name',
                title: 'Як до Вас звертатися?',
                label: "Ім'я та прізвище",
                value: profile.name,
              })
            }
          />
          <InfoRow
            tone="#3fb9ff"
            icon="phoneFill"
            label="Телефон"
            value={profile.phone}
            onClick={() =>
              setEdit({ key: 'phone', title: 'Змінити телефон', label: 'Телефон', value: profile.phone })
            }
          />
          <InfoRow
            tone="#7638ff"
            icon="mailFill"
            label="Ваша ел. пошта"
            value={profile.email}
            onClick={() =>
              setEdit({
                key: 'email',
                title: 'Змінити ел. пошту',
                label: 'Ваша ел. пошта',
                value: profile.email,
              })
            }
          />
          <InfoRow
            tone="#3eb67b"
            icon="docFill"
            title="Документи"
            subtitle="Натисніть нові або перегляньте наявні"
            onClick={() => {}}
          />
          <InfoRow
            tone="#df2b9f"
            icon="personFill"
            title="Персональні дані"
            onClick={() => {}}
          />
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

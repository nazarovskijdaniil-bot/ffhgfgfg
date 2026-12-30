import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { UA_MERCHANTS, MERCHANT_LOGO, MERCHANT_GLYPH } from '../data/mock';
import { PhotoCropSheet } from '../components/PhotoCropSheet';
import { DateRow, dateLabel } from '../components/DateRow';
import type { Card, CardKind } from '../data/types';
import { useBank, type CustomMerchant } from '../bank';
import { curSymbol, fmtDot, timeHM, dayLabel } from '../lib/format';
import { Icon } from '../components/Icon';
import { MaskIcon } from '../components/MaskIcon';

type CardKind2 = CardKind;

/** Зменшуємо фото магазину перед збереженням, щоб гарантовано влізло в localStorage. */
function merchantPhotoFromFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const max = 400;
        const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('canvas');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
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

interface MerchantOption {
  name: string;
  emoji: string;
  category: string;
  logo?: string;
  glyph?: string;
  photo?: string;
  own?: boolean;
}

const KIND_LABEL: Record<CardKind2, string> = {
  black: 'Чорна',
  white: 'Біла',
  navy: 'Євро',
  kid: 'Дитяча',
  jar: 'Скарбничка',
  cashback: 'Кешбек',
  usd: 'Долар',
};

const KIND_DOT: Record<CardKind2, string> = {
  black: 'bg-[#101a4e]',
  white: 'bg-[#381d60]',
  navy: 'bg-[#52175b]',
  kid: 'bg-[#2a4894]',
  jar: 'bg-[#1e5c45]',
  cashback: 'bg-[#541d92]',
  usd: 'bg-[#13515c]',
};

/** парсер «1234,56» → number | null */
function parseAmount(raw: string, max: number): number | null {
  const v = raw.trim().replace(',', '.');
  if (!v || !/^\d+(\.\d{1,2})?$/.test(v)) return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0 || n > max) return null;
  return n;
}

/** Рядок вибору дати операції тепер у components/DateRow */

function OpRow({
  op,
  symbol,
  onRemove,
}: {
  op: ReturnType<typeof useBank>['ops'][number];
  symbol: string;
  onRemove: () => void;
}) {
  const logo = MERCHANT_LOGO[op.merchant];
  const glyph = MERCHANT_GLYPH[op.merchant];
  return (
    <div className="w-full h-[58px] flex items-center pl-[16px] pr-[10px]">
      <span
        className="w-[40px] h-[40px] rounded-full grid place-items-center text-[19px] shrink-0 overflow-hidden"
        style={{ background: glyph && !logo ? '#000000' : logo ? '#ffffff' : 'rgba(255,255,255,0.1)' }}
      >
        {logo ? (
          <img src={logo} alt="" draggable={false} className="w-6 object-contain" />
        ) : glyph ? (
          <img src={glyph} alt="" draggable={false} className="w-10 h-10 object-contain" />
        ) : (
          op.emoji
        )}
      </span>
      <span className="flex-1 min-w-0 ml-[14px]">
        <span className="block text-[15px] font-[600] leading-[19px] truncate text-[#e2e2e2]">
          {op.merchant}
        </span>
        <span className="mt-[2px] block text-[13px] leading-[16px] truncate text-[#a0a0a0]">
          {op.category} · {dayLabel(op.date)} {timeHM(op.date)}
        </span>
      </span>
      <span
        className={`shrink-0 text-[16px] font-[500] num ${
          op.amount > 0 ? 'text-[#3ed071]' : 'text-[#e6e6e6]'
        }`}
      >
        {op.amount < 0 ? '-' : '+'}
        {fmtDot(Math.abs(op.amount), '').trim()}
        <span className="ml-[3px]">{symbol}</span>
      </span>
      <button
        onClick={onRemove}
        aria-label="Видалити операцію"
        className="ml-[8px] w-8 h-8 rounded-full grid place-items-center text-[#fb5a60] active:bg-white/10 transition-colors shrink-0"
      >
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}

const ADD_KINDS: CardKind2[] = ['black', 'white', 'navy', 'usd'];
const ADD_CURRENCIES: { id: 'UAH' | 'USD' | 'EUR'; label: string }[] = [
  { id: 'UAH', label: '₴ Гривня' },
  { id: 'USD', label: '$ Долар' },
  { id: 'EUR', label: '€ Євро' },
];

/** палітра кольорів аватарок контактів */
const CONTACT_COLORS = [
  '#a03ee6',
  '#d8a648',
  '#3f6fd8',
  '#4a54c8',
  '#8a52d8',
  '#3b4fd0',
  '#c85a9e',
  '#4d9be8',
  '#b04ee0',
  '#e0789a',
  '#6a52d8',
  '#38a89d',
  '#5a68d8',
  '#d8527e',
  '#1fc8c6',
  '#f4c531',
];

const CATEGORIES = [
  'Інше',
  'Кафе',
  'Продукти',
  'Техніка',
  'Таксі',
  'АЗС',
  'Доставка',
  "Зв'язок",
  'Комунальні',
  'Кіно',
  'Спорт',
  'Косметика',
  'Книги',
];

function MerchantCircle({ m, size }: { m: MerchantOption; size: number }) {
  const round = size <= 40;
  if (m.photo) {
    return (
      <span
        className="shrink-0 overflow-hidden"
        style={{
          width: size,
          height: size,
          borderRadius: round ? '50%' : size * 0.28,
        }}
      >
        <img
          src={m.photo}
          alt=""
          draggable={false}
          className="w-full h-full object-cover"
        />
      </span>
    );
  }
  if (m.logo || m.glyph) {
    const src = m.logo || m.glyph;
    const isGlyph = !!m.glyph && !m.logo;
    return (
      <span
        className="rounded-full grid place-items-center shrink-0 overflow-hidden"
        style={{ width: size, height: size, background: isGlyph ? '#000000' : '#ffffff' }}
      >
        <img
          src={src}
          alt=""
          draggable={false}
          className="object-contain"
          style={{ width: isGlyph ? size : size * 0.62 }}
        />
      </span>
    );
  }
  return (
    <span
      className="rounded-full grid place-items-center shrink-0"
      style={{ width: size, height: size, background: 'rgba(255,255,255,0.1)' }}
    >
      <span style={{ fontSize: size * 0.5 }}>{m.emoji}</span>
    </span>
  );
}

function MerchantPicker({
  selected,
  custom,
  onPick,
  onAddOwn,
  onRemoveOwn,
  onSetPhoto,
  onClose,
}: {
  selected: string;
  custom: CustomMerchant[];
  onPick: (m: MerchantOption) => void;
  onAddOwn: (m: {
    name: string;
    category: string;
    photo?: string;
    crop?: { x: number; y: number; size: number };
  }) => void;
  onRemoveOwn: (name: string) => void;
  onSetPhoto: (name: string, photo: string | null, crop?: { x: number; y: number; size: number } | null) => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [addName, setAddName] = useState('');
  const [addCat, setAddCat] = useState('Інше');
  const [addPhoto, setAddPhoto] = useState<string | null>(null);
  const [addPhotoCrop, setAddPhotoCrop] = useState<{ x: number; y: number; size: number } | null>(null);
  const [addPhotoErr, setAddPhotoErr] = useState(false);
  const addFileRef = useRef<HTMLInputElement>(null);
  const [addCrop, setAddCrop] = useState<{
    src: string;
    initial: { x: number; y: number; size: number } | null;
    target: string | null;
  } | null>(null);
  const [photoFor, setPhotoFor] = useState<string | null>(null);
  const rowFileRef = useRef<HTMLInputElement>(null);
  const [rowPhotoErr, setRowPhotoErr] = useState(false);

  const onRowPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const name = photoFor;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!name || !file) return;
    setRowPhotoErr(false);
    try {
      const src = await merchantPhotoFromFile(file);
      const cur = custom.find((m) => m.name === name);
      const initial = cur?.crop ?? null;
      setAddCrop({ src, initial, target: name });
    } catch {
      setRowPhotoErr(true);
    }
    setPhotoFor(null);
  };

  useEffect(() => {
    if (photoFor) rowFileRef.current?.click();
  }, [photoFor]);

  const submitOwn = () => {
    if (!addName.trim()) return;
    onAddOwn({ name: addName, category: addCat, photo: addPhoto ?? undefined, crop: addPhotoCrop ?? undefined });
    setAddName('');
    setAddCat('Інше');
    setAddPhoto(null);
    setAddPhotoCrop(null);
    setAddPhotoErr(false);
    setShowAdd(false);
  };

  const finishCrop = (result: { avatar: string; crop: { x: number; y: number; size: number } }) => {
    if (addCrop?.target) {
      onSetPhoto(addCrop.target, result.avatar, result.crop);
    } else {
      setAddPhoto(result.avatar);
      setAddPhotoCrop(result.crop);
    }
    setAddCrop(null);
  };

  const onAddPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAddPhotoErr(false);
    try {
      const src = await merchantPhotoFromFile(file);
      setAddCrop({ src, initial: null, target: null });
    } catch {
      setAddPhotoErr(true);
    }
  };

  const list = useMemo<MerchantOption[]>(() => {
    const base = UA_MERCHANTS.map((m) => ({
      name: m.name,
      emoji: m.emoji,
      category: m.category,
      logo: MERCHANT_LOGO[m.name],
      glyph: MERCHANT_GLYPH[m.name],
      own: false,
    }));
    const own = custom.map<MerchantOption>((m) => ({
      name: m.name,
      emoji: m.emoji,
      category: m.category,
      photo: m.photo,
      own: true,
    }));
    const all = [...own, ...base];
    const ql = q.trim().toLowerCase();
    if (!ql) return all;
    return all.filter(
      (m) => m.name.toLowerCase().includes(ql) || m.category.toLowerCase().includes(ql),
    );
  }, [q, custom]);

  return (
    <div className="fixed inset-0 z-[95] bg-[#101010] fade-in">
      <div className="relative mx-auto h-[100dvh] w-full max-w-[430px] flex flex-col bg-[#101010]">
        {/* хедер */}
        <div className="px-4 pt-[calc(8px+var(--safe-top))] pb-3 flex items-center gap-3">
          <button
            onClick={onClose}
            aria-label="Назад"
            className="w-10 h-10 -ml-2 grid place-items-center text-white active:opacity-60 transition-opacity"
          >
            <Icon name="back" size={26} />
          </button>
          <span className="text-[19px] font-[500] text-white">Обрати магазин</span>
        </div>

        {/* пошук */}
        <div className="px-4 pb-3">
          <div className="flex items-center rounded-[16px] bg-white/10 h-12 px-4">
            <Icon name="search" size={18} className="text-white/45 mr-2.5 shrink-0" />
            <input
              autoFocus
              placeholder="Пошук магазину або категорії"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="flex-1 bg-transparent outline-none text-[16px] text-white placeholder:text-white/35"
            />
            {q && (
              <button
                onClick={() => setQ('')}
                aria-label="Очистити пошук"
                className="w-6 h-6 grid place-items-center text-white/50 active:text-white transition-colors"
              >
                <Icon name="x" size={14} />
              </button>
            )}
          </div>
        </div>

        {/* свій магазин */}
        <div className="px-4 pb-3">
          {showAdd ? (
            <div className="rounded-[22px] bg-white/[0.07] px-4 pt-3 pb-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => addFileRef.current?.click()}
                  aria-label="Завантажити фото магазину"
                  className="relative w-[56px] h-[56px] shrink-0 rounded-[16px] overflow-hidden bg-white/10 grid place-items-center active:opacity-70 transition-opacity"
                >
                  {addPhoto ? (
                    <img src={addPhoto} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <Icon name="cameraFill" size={22} className="text-white/60" />
                      <span className="absolute bottom-[3px] right-[3px] w-[18px] h-[18px] rounded-full bg-[#f4ca19] grid place-items-center">
                        <Icon name="plus" size={11} className="text-[#101010]" />
                      </span>
                    </>
                  )}
                </button>
                <input
                  placeholder="Назва магазину (наприклад «Кава біля дому»)"
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  maxLength={60}
                  autoFocus
                  className="flex-1 min-w-0 h-12 rounded-[16px] bg-white/10 px-4 outline-none text-[16px] text-white placeholder:text-white/35"
                />
              </div>
              {addPhoto && (
                <button
                  onClick={() => setAddPhoto(null)}
                  className="mt-1.5 text-[12.5px] text-[#fb5a60] active:opacity-70"
                >
                  Убрати фото
                </button>
              )}
              {addPhotoErr && (
                <div className="mt-1.5 text-[12.5px] text-[#fb5a60]">
                  Не вдалося відкрити фото. Спробуйте інший файл.
                </div>
              )}
              <input
                ref={addFileRef}
                type="file"
                accept="image/*"
                onChange={onAddPhoto}
                className="hidden"
                aria-hidden
              />
              <div className="mt-2 flex gap-1.5 overflow-x-auto no-scrollbar px-1 -mx-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setAddCat(cat)}
                      className={`shrink-0 h-8 rounded-full px-3 text-[13px] transition-all ${
                        addCat === cat
                          ? 'bg-white text-[#101010] font-[600]'
                          : 'bg-white/10 text-white/75 active:opacity-70'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => {
                    setShowAdd(false);
                    setAddPhoto(null);
                    setAddPhotoErr(false);
                  }}
                  className="h-11 flex-1 rounded-full bg-white/10 text-[15px] font-[500] text-white active:opacity-70 transition-opacity"
                >
                  Скасувати
                </button>
                <button
                  onClick={submitOwn}
                  disabled={!addName.trim()}
                  className="h-11 flex-1 rounded-full bg-[#f4ca19] text-[15px] font-[600] text-[#101010] active:opacity-80 transition-opacity disabled:opacity-35"
                >
                  Додати
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAdd(true)}
              className="w-full h-11 rounded-full bg-white/10 text-[14px] font-[500] text-[#3ed071] flex items-center justify-center gap-2 active:opacity-70 transition-opacity"
            >
              <Icon name="plus" size={16} />
              Свій магазин
            </button>
          )}
        </div>

        {/* список */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-2 pb-[calc(16px+var(--safe-bottom))]">
          {list.length === 0 ? (
            <div className="mt-16 text-center text-[15px] text-white/40">
              Нічого не знайдено 🤷
            </div>
          ) : (
            <div className="rounded-[22px] bg-white/[0.07] overflow-hidden divide-y divide-white/[0.06]">
              {list.map((m) => {
                const on = m.name === selected;
                return (
                  <div key={`${m.own ? 'own' : 'ua'}-${m.name}`} className="relative">
                    <button
                      onClick={() => onPick(m)}
                      className={`w-full h-[60px] flex items-center pl-[16px] ${
                        m.own ? 'pr-[88px]' : 'pr-[14px]'
                      } text-left active:bg-white/[0.06] transition-colors`}
                    >
                      <MerchantCircle m={m} size={40} />
                      <span className="flex-1 min-w-0 ml-[14px]">
                        <span
                          className={`flex items-center gap-2 text-[15.5px] font-[600] leading-[20px] ${
                            on ? 'text-[#3ed071]' : 'text-[#e2e2e2]'
                          }`}
                        >
                          <span className="truncate">{m.name}</span>
                          {m.own && (
                            <span className="shrink-0 rounded-full bg-white/10 px-2 py-[1px] text-[11px] font-[400] text-white/60">
                              своя
                            </span>
                          )}
                        </span>
                        <span className="mt-[2px] block text-[13px] leading-[16px] text-[#a0a0a0]">
                          {m.category}
                        </span>
                      </span>
                      {on && (
                        <Icon
                          name="check"
                          size={20}
                          className="text-[#3ed071] shrink-0 ml-2"
                        />
                      )}
                    </button>
                    {m.own && (
                      <span className="absolute right-[8px] top-1/2 -translate-y-1/2 flex items-center">
                        <button
                          onClick={() => setPhotoFor(m.name)}
                          aria-label="Змінити фото"
                          className="w-8 h-8 rounded-full grid place-items-center text-white/60 active:bg-white/10 transition-colors"
                        >
                          <Icon name="cameraFill" size={16} />
                        </button>
                        <button
                          onClick={() => onRemoveOwn(m.name)}
                          aria-label="Видалити свій магазин"
                          className="w-8 h-8 rounded-full grid place-items-center text-[#fb5a60] active:bg-white/10 transition-colors"
                        >
                          <Icon name="x" size={15} />
                        </button>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          <div className="mt-3 px-4 text-[12px] leading-[16px] text-white/35">
            Свої магазини додаються сюди автоматично, коли ти створюєш операцію з новою назвою.
            Фото можна поставити кнопкою-камерою.
          </div>
          {rowPhotoErr && (
            <div className="mt-2 px-4 text-[12.5px] text-[#fb5a60]">
              Не вдалося відкрити фото. Спробуйте інший файл.
            </div>
          )}
        </div>
        <input
          ref={rowFileRef}
          type="file"
          accept="image/*"
          onChange={onRowPhoto}
          className="hidden"
          aria-hidden
        />
        {addCrop && (
          <PhotoCropSheet
            src={addCrop.src}
            initialCrop={addCrop.initial ?? undefined}
            onCancel={() => setAddCrop(null)}
            onSave={finishCrop}
          />
        )}
      </div>
    </div>
  );
}

export function FopPanel({ onBack }: { onBack: () => void }) {
  const {
    cardsOrdered,
    visibleCards,
    customIds,
    balanceOf,
    opsFor,
    setBalance,
    addOp,
    removeOp,
    addMerchant,
    merchants,
    removeMerchant,
    setMerchantPhoto,
    contacts,
    addContact,
    updateContact,
    removeContact,
    toggleCard,
    moveCard,
    addCard,
    removeCard,
    resetBank,
  } = useBank();

  const [selId, setSelId] = useState<string>('black');
  const [balEdit, setBalEdit] = useState(false);
  const [balAmount, setBalAmount] = useState('');
  const [opAmount, setOpAmount] = useState('');
  const [opPositive, setOpPositive] = useState(false);
  const [opMerchant, setOpMerchant] = useState('');
  const [opCategory, setOpCategory] = useState('Інше');
  const [opDate, setOpDate] = useState('');
  const [trTo, setTrTo] = useState('');
  const [trOpen, setTrOpen] = useState(false);
  const [trAmount, setTrAmount] = useState('');
  const [trDate, setTrDate] = useState('');
  const [topAmount, setTopAmount] = useState('');
  const [topFrom, setTopFrom] = useState('');
  const [topDate, setTopDate] = useState('');
  const [topOpen, setTopOpen] = useState(false);
  const [pickOpen, setPickOpen] = useState(false);
  const [flash, setFlash] = useState('');
  /** велике «Готово» після грошової операції (знизу, ~1/3 екрана) */
  const [doneMsg, setDoneMsg] = useState<string | null>(null);
  const [doneKey, setDoneKey] = useState(0);
  const [resetArmed, setResetArmed] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newKind, setNewKind] = useState<CardKind2>('white');
  const [newCurrency, setNewCurrency] = useState<'UAH' | 'USD' | 'EUR'>('UAH');
  /* ── вкладка «Контакти»: редагування имён/аватарок (спочатку згорнута) ── */
  const [contactsOpen, setContactsOpen] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [contactCrop, setContactCrop] = useState<{
    src: string;
    initial: { x: number; y: number; size: number } | null;
    id: string;
  } | null>(null);
  const [contactPhotoFor, setContactPhotoFor] = useState<string | null>(null);
  const contactFileRef = useRef<HTMLInputElement>(null);

  const onContactPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const id = contactPhotoFor;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!id || !file) return;
    try {
      const src = await merchantPhotoFromFile(file);
      const cur = contacts.find((c) => c.id === id);
      setContactCrop({ src, initial: cur?.crop ?? null, id });
    } catch {
      setFlash('Не вдалося відкрити фото. Спробуйте інший файл.');
    }
    setContactPhotoFor(null);
  };

  useEffect(() => {
    if (contactPhotoFor) contactFileRef.current?.click();
  }, [contactPhotoFor]);

  const card = (cardsOrdered.find((c) => c.id === selId) ?? cardsOrdered[0]) as Card;
  const s = curSymbol(card.currency);
  const isUah = s === '₴';
  const value = balanceOf(card.id, card.balance);

  const parsedBal = parseAmount(balAmount, 999_999_999);
  const parsedOp = parseAmount(opAmount, 500_000);
  const cardOps = useMemo(() => opsFor(card.id), [opsFor, card.id]);
  const hiddenSet = useMemo(
    () =>
      new Set(
        cardsOrdered.filter((c) => !visibleCards.some((v) => v.id === c.id)).map((c) => c.id),
      ),
    [cardsOrdered, visibleCards],
  );
  const canAddMore = cardsOrdered.length < 12;

  /** людська назва картки (свої — як є, системні — за типом) */
  const cardName = customIds.includes(card.id) ? card.name : KIND_LABEL[card.kind];
  /** можливі отримувачі переказу: всі картки, крім обраної вгорі */
  const others = useMemo(
    () => cardsOrdered.filter((c) => c.id !== card.id),
    [cardsOrdered, card.id],
  );

  // отримувач переказу завжди валідний: скидається, якщо зник або збігається з відправником
  useEffect(() => {
    if (trTo === card.id || !cardsOrdered.some((c) => c.id === trTo)) {
      const first = cardsOrdered.find((c) => c.id !== card.id);
      setTrTo(first ? first.id : '');
    }
  }, [card.id, cardsOrdered, trTo]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(''), 1800);
    return () => clearTimeout(t);
  }, [flash]);

  const showDone = (sub: string) => {
    setDoneMsg(sub);
    setDoneKey((k) => k + 1);
  };
  useEffect(() => {
    if (!doneMsg) return;
    const t = setTimeout(() => setDoneMsg(null), 2000);
    return () => clearTimeout(t);
  }, [doneKey]);

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (pickOpen) setPickOpen(false);
      else onBack();
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [onBack, pickOpen]);

  const applyBalance = () => {
    if (parsedBal === null) return;
    setBalance(card.id, parsedBal);
    setBalEdit(false);
    setBalAmount('');
    showDone(`Баланс «${cardName}»: ${fmtDot(parsedBal, '').trim()} ${s}`);
  };

  const doTransfer = () => {
    const target = cardsOrdered.find((c) => c.id === trTo);
    if (!target) {
      setFlash('Оберіть картку отримувача');
      return;
    }
    if (target.id === card.id) {
      setFlash('Оберіть іншу картку отримувача');
      return;
    }
    const a = parseAmount(trAmount, 999_999_999);
    if (a === null) {
      setFlash('Введіть суму переказу від 0.01');
      return;
    }
    const date = trDate || undefined;
    addOp({
      cardId: card.id,
      emoji: '💸',
      merchant: `Переказ на картку «${customIds.includes(target.id) ? target.name : KIND_LABEL[target.kind]}»`,
      category: 'Переказ',
      amount: -a,
      date,
    });
    addOp({
      cardId: target.id,
      emoji: '💰',
      merchant: `Переказ з картки «${cardName}»`,
      category: 'Переказ',
      amount: a,
      date,
    });
    const targetName = customIds.includes(target.id) ? target.name : KIND_LABEL[target.kind];
    setTrAmount('');
    setTrDate('');
    showDone(
      `Переказ ${fmtDot(a, '').trim()} ${s} → «${targetName}»${date ? ` · ${dateLabel(date)}` : ''}`,
    );
  };

  const doTopUp = () => {
    const a = parseAmount(topAmount, 999_999_999);
    if (a === null) {
      setFlash('Введіть суму поповнення від 0.01');
      return;
    }
    const date = topDate || undefined;
    addOp({
      cardId: card.id,
      emoji: '⬆️',
      merchant: topFrom.trim().slice(0, 60) || 'Поповнення картки',
      category: 'Поповнення',
      amount: a,
      date,
    });
    setTopAmount('');
    setTopFrom('');
    setTopDate('');
    showDone(
      `Поповнення +${fmtDot(a, '').trim()} ${s} → «${cardName}»${date ? ` · ${dateLabel(date)}` : ''}`,
    );
  };

  const pickMerchant = (m: MerchantOption) => {
    setOpMerchant(m.name);
    setOpCategory(m.category);
    setPickOpen(false);
    setFlash(`${m.emoji} ${m.name} обрано`);
  };

  const removeOwnMerchant = (name: string) => {
    removeMerchant(name);
    if (opMerchant === name) {
      setOpMerchant('');
      setOpCategory('Інше');
    }
    setFlash(`«${name}» видалено зі своїх магазинів`);
  };

  const addCustom = () => {
    if (parsedOp === null) return;
    const amount = opPositive ? parsedOp : -parsedOp;
    const name = opMerchant.trim();
    const own = merchants.find((m) => m.name === name);
    const ua = UA_MERCHANTS.find((m) => m.name === name);
    const emoji = (own?.emoji || ua?.emoji || (opPositive ? '⬆️' : '🧾')).slice(0, 4);
    addOp({
      cardId: card.id,
      emoji,
      merchant: name || (opPositive ? 'Поповнення картки' : 'Операція ФОП'),
      category: opCategory || (opPositive ? 'Поповнення' : 'Інше'),
      amount,
      date: opDate || undefined,
    });
    setOpMerchant('');
    setOpAmount('');
    setOpDate('');
    showDone(
      `${amount > 0 ? '+' : '−'}${fmtDot(Math.abs(amount), '').trim()} ${s} · ${name || (opPositive ? 'Поповнення картки' : 'Операція ФОП')}${opDate ? ` · ${dateLabel(opDate)}` : ''}`,
    );
  };

  const createCard = () => {
    if (cardsOrdered.length >= 12) {
      setFlash('Максимум 12 карток');
      return;
    }
    const id = addCard({ name: newName, kind: newKind, currency: newCurrency });
    setSelId(id);
    setNewName('');
    setAddOpen(false);
    setFlash('Картку додано ✓');
  };

  const doResetAll = () => {
    if (!resetArmed) {
      setResetArmed(true);
      setTimeout(() => setResetArmed(false), 3000);
      return;
    }
    resetBank();
    setResetArmed(false);
    setSelId('black');
    setBalEdit(false);
    setBalAmount('');
    setAddOpen(false);
    setFlash('Демо-дані скинуто до початкових');
  };

  const clearCardOps = () => {
    for (const o of cardOps) removeOp(o.id);
    setFlash('Створені операції картки видалено, баланс відновлено');
  };

  return (
    <div className="fixed inset-0 z-[90] bg-[#101010] fade-in">
      <div className="relative mx-auto h-[100dvh] w-full max-w-[430px] overflow-y-auto no-scrollbar bg-[#101010] pb-[calc(24px+var(--safe-bottom))]">
        {/* хедер */}
        <div className="px-4 pt-[calc(8px+var(--safe-top))] flex items-center gap-3">
          <button
            onClick={onBack}
            aria-label="Назад"
            className="w-10 h-10 -ml-2 grid place-items-center text-white active:opacity-60 transition-opacity"
          >
            <Icon name="back" size={26} />
          </button>
          <span className="text-[19px] font-[500] text-white">ФОП-панель</span>
          <span className="flex-1" />
          <button
            onClick={doResetAll}
            className={`h-8 rounded-full px-[14px] text-[13px] font-[400] transition-colors ${
              resetArmed
                ? 'bg-[#fb5a60] text-white'
                : 'bg-white/10 text-[#fb5a60] active:opacity-70'
            }`}
          >
            {resetArmed ? 'Точно скинути?' : 'Скинути все'}
          </button>
        </div>

        {flash && (
          <div className="mx-4 mt-2 rounded-[14px] bg-[#173324] px-4 py-2.5 text-[14px] text-[#3ed071]">
            {flash}
          </div>
        )}

        {/* вибір картки */}
        <div className="mt-4 px-4 flex gap-2 overflow-x-auto no-scrollbar">
          {cardsOrdered.map((c) => {
            const on = c.id === selId;
            const hidden = hiddenSet.has(c.id);
            return (
              <button
                key={c.id}
                onClick={() => {
                  setSelId(c.id);
                  setBalEdit(false);
                  setBalAmount('');
                }}
                className={`shrink-0 h-9 rounded-full px-[14px] flex items-center gap-2 text-[13.5px] font-[500] transition-all ${
                  on ? 'bg-white text-[#101010]' : 'bg-white/10 text-white/80 active:opacity-70'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${KIND_DOT[c.kind]}`} />
                {customIds.includes(c.id) ? c.name : KIND_LABEL[c.kind]}
                {hidden && <Icon name="eyeOff" size={12} className="opacity-60 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* поточний баланс */}
        <div className="mx-4 mt-4 rounded-[22px] bg-white/[0.07] px-5 pt-4 pb-[18px]">
          <div className="text-[13px] text-white/50">{card.name} · поточний баланс</div>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-[38px] font-[700] leading-none text-white num whitespace-nowrap">
              {fmtDot(value, '').trim()}
            </span>
            {isUah ? (
              <MaskIcon name="hryvnia" size={26} className="text-white" />
            ) : (
              <span className="text-[24px] font-[700] text-white">{s}</span>
            )}
          </div>

          {balEdit ? (
            <div className="mt-3">
              <div className="flex items-center rounded-[16px] bg-white/10 h-12 px-4">
                <input
                  inputMode="decimal"
                  autoFocus
                  placeholder="Новий баланс"
                  value={balAmount}
                  onChange={(e) => setBalAmount(e.target.value.replace(/[^\d.,]/g, ''))}
                  onKeyDown={(e) => e.key === 'Enter' && applyBalance()}
                  className="flex-1 bg-transparent outline-none text-[17px] text-white placeholder:text-white/35"
                />
                <span className="text-[17px] text-white/60 ml-2">{s}</span>
              </div>
              {balAmount.trim() !== '' && parsedBal === null && (
                <div className="mt-2 text-[12.5px] text-[#fb5a60]">
                  Введіть суму від 0.01 до 999 999 999
                </div>
              )}
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => {
                    setBalEdit(false);
                    setBalAmount('');
                  }}
                  className="h-11 flex-1 rounded-full bg-white/10 text-[15px] font-[500] text-white active:opacity-70 transition-opacity"
                >
                  Скасувати
                </button>
                <button
                  onClick={applyBalance}
                  disabled={parsedBal === null}
                  className="h-11 flex-1 rounded-full bg-[#f4ca19] text-[15px] font-[600] text-[#101010] active:opacity-80 transition-opacity disabled:opacity-35"
                >
                  Зберегти
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => {
                setBalEdit(true);
                setBalAmount('');
              }}
              className="mt-3 w-full h-11 rounded-full bg-white/10 text-[15px] font-[500] text-white active:opacity-70 transition-opacity"
            >
              Змінити баланс
            </button>
          )}
        </div>

        {/* власна операція */}
        <div className="mx-4 mt-4 rounded-[22px] bg-white/[0.07] px-5 pt-4 pb-[18px]">
          <div className="text-[15px] font-[600] text-white">Власна операція</div>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 flex items-center rounded-[16px] bg-white/10 h-12 px-4">
              <input
                inputMode="decimal"
                placeholder="Сума"
                value={opAmount}
                onChange={(e) => setOpAmount(e.target.value.replace(/[^\d.,]/g, ''))}
                className="flex-1 bg-transparent outline-none text-[17px] text-white placeholder:text-white/35"
              />
              <span className="text-[15px] text-white/45 ml-2">{s}</span>
            </div>
            <button
              onClick={() => setOpPositive((v) => !v)}
              aria-label="Змінити знак суми"
              className={`w-12 h-12 rounded-[16px] grid place-items-center text-[20px] font-[600] leading-none transition-colors ${
                opPositive ? 'bg-[#173324] text-[#3ed071]' : 'bg-white/10 text-white/70'
              }`}
            >
              {opPositive ? '+' : '−'}
            </button>
          </div>
          {opAmount.trim() !== '' && parsedOp === null && (
            <div className="mt-2 text-[12.5px] text-[#fb5a60]">Сума від 0.01 до 500 000</div>
          )}

          {/* вибір магазину — відкриває повноекранний список */}
          <div className="mt-3 text-[12.5px] text-white/45">Магазин або сервіс</div>
          {(() => {
            const own = merchants.find((m) => m.name === opMerchant);
            const ua = UA_MERCHANTS.find((m) => m.name === opMerchant);
            const cur: MerchantOption | null = own
              ? { name: own.name, emoji: own.emoji, category: own.category, photo: own.photo, own: true }
              : ua
                ? {
                    name: ua.name,
                    emoji: ua.emoji,
                    category: ua.category,
                    logo: MERCHANT_LOGO[ua.name],
                    glyph: MERCHANT_GLYPH[ua.name],
                  }
                : null;
            return (
              <button
                onClick={() => setPickOpen(true)}
                className="mt-1.5 w-full h-[52px] rounded-[16px] bg-white/10 flex items-center gap-3 pl-3 pr-3 text-left active:opacity-80 transition-opacity"
              >
                {cur ? (
                  <>
                    <MerchantCircle m={cur} size={34} />
                    <span className="flex-1 min-w-0 text-[16px] text-white font-[500] truncate">
                      {cur.name}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="w-[34px] h-[34px] rounded-full bg-white/10 grid place-items-center text-[17px] shrink-0">
                      🏪
                    </span>
                    <span className="flex-1 text-[16px] text-white/45">
                      Обрати магазин або сервіс
                    </span>
                  </>
                )}
                <Icon name="chevron" size={18} className="text-white/35 shrink-0" />
              </button>
            );
          })()}

          <input
            placeholder="Назва операції"
            value={opMerchant}
            onChange={(e) => setOpMerchant(e.target.value)}
            maxLength={60}
            className="mt-2 w-full h-12 rounded-[16px] bg-white/10 px-4 outline-none text-[16px] text-white placeholder:text-white/35"
          />
          <div className="mt-2 flex gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setOpCategory(cat)}
                className={`shrink-0 h-8 rounded-full px-3 text-[13px] transition-all ${
                  opCategory === cat
                    ? 'bg-white text-[#101010] font-[600]'
                    : 'bg-white/10 text-white/75 active:opacity-70'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <DateRow value={opDate} onChange={setOpDate} />
          <button
            onClick={addCustom}
            disabled={parsedOp === null}
            className="mt-3 w-full h-12 rounded-full bg-white text-[15px] font-[600] text-[#101010] active:opacity-80 transition-opacity disabled:opacity-35"
          >
            Додати операцію
          </button>
        </div>

        {/* переказ між власними картками — згорнуто за замовчуванням */}
        <div className="mx-4 mt-4 rounded-[22px] bg-white/[0.07] px-5 pt-4 pb-[18px]">
          <button
            onClick={() => setTrOpen((v) => !v)}
            aria-expanded={trOpen}
            className="w-full flex items-center gap-2 text-left active:opacity-70 transition-opacity"
          >
            <Icon name="arrowsH" size={16} className="text-white/55" />
            <span className="flex-1 text-[15px] font-[600] text-white">Переказ між картками</span>
            <Icon name={trOpen ? 'chevronDown' : 'chevron'} size={14} className="text-white/35" />
          </button>
          {trOpen && (
            <>
              <div className="mt-3 text-[12.5px] text-white/45">
                З картки:{' '}
                <span className="font-[500] text-white">{cardName}</span>
              </div>
              <div className="mt-2 text-[12.5px] text-white/45">Картка отримувача</div>
              <div className="mt-1.5 flex gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                {others.map((c) => {
                  const on = trTo === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setTrTo(c.id)}
                      className={`shrink-0 h-8 rounded-full px-3 flex items-center gap-1.5 text-[13px] transition-all ${
                        on
                          ? 'bg-white text-[#101010] font-[600]'
                          : 'bg-white/10 text-white/75 active:opacity-70'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${KIND_DOT[c.kind]}`} />
                      {customIds.includes(c.id) ? c.name : KIND_LABEL[c.kind]}
                      <span className="opacity-55">
                        {curSymbol(c.currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
              {others.length === 0 && (
                <div className="mt-2 text-[12.5px] text-white/40">Інших карток немає</div>
              )}
              <div className="mt-2 flex items-center rounded-[16px] bg-white/10 h-12 px-4">
                <input
                  inputMode="decimal"
                  placeholder="Сума переказу"
                  value={trAmount}
                  onChange={(e) => setTrAmount(e.target.value.replace(/[^\d.,]/g, ''))}
                  className="flex-1 bg-transparent outline-none text-[17px] text-white placeholder:text-white/35"
                />
                <span className="text-[15px] text-white/45 ml-2">{s}</span>
              </div>
              {trAmount.trim() !== '' && parseAmount(trAmount, 999_999_999) === null && (
                <div className="mt-2 text-[12.5px] text-[#fb5a60]">Сума від 0.01 до 999 999 999</div>
              )}
              <DateRow value={trDate} onChange={setTrDate} />
              <button
                onClick={doTransfer}
                disabled={others.length === 0}
                className="mt-3 w-full h-12 rounded-full bg-white text-[15px] font-[600] text-[#101010] active:opacity-80 transition-opacity disabled:opacity-35"
              >
                Переказати
              </button>
            </>
          )}
        </div>

        {/* поповнення — згорнуто за замовчуванням */}
        <div className="mx-4 mt-4 rounded-[22px] bg-white/[0.07] px-5 pt-4 pb-[18px]">
          <button
            onClick={() => setTopOpen((v) => !v)}
            aria-expanded={topOpen}
            className="w-full flex items-center gap-2 text-left active:opacity-70 transition-opacity"
          >
            <Icon name="plus" size={16} className="text-[#3ed071]" />
            <span className="flex-1 text-[15px] font-[600] text-white">Поповнення</span>
            <Icon name={topOpen ? 'chevronDown' : 'chevron'} size={14} className="text-white/35" />
          </button>
          {topOpen && (
            <>
              <div className="mt-3 text-[12.5px] text-white/45">
                На картку:{' '}
                <span className="font-[500] text-white">{cardName}</span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex-1 flex items-center rounded-[16px] bg-white/10 h-12 px-4">
                  <input
                    inputMode="decimal"
                    placeholder="Сума поповнення"
                    value={topAmount}
                    onChange={(e) => setTopAmount(e.target.value.replace(/[^\d.,]/g, ''))}
                    className="flex-1 bg-transparent outline-none text-[17px] text-white placeholder:text-white/35"
                  />
                  <span className="text-[15px] text-white/45 ml-2">{s}</span>
                </div>
              </div>
              {topAmount.trim() !== '' && parseAmount(topAmount, 999_999_999) === null && (
                <div className="mt-2 text-[12.5px] text-[#fb5a60]">Сума від 0.01 до 999 999 999</div>
              )}
              <input
                placeholder="Від кого (необов'язково)"
                value={topFrom}
                onChange={(e) => setTopFrom(e.target.value)}
                maxLength={60}
                className="mt-2 w-full h-12 rounded-[16px] bg-white/10 px-4 outline-none text-[16px] text-white placeholder:text-white/35"
              />
              <DateRow value={topDate} onChange={setTopDate} />
              <button
                onClick={doTopUp}
                className="mt-3 w-full h-12 rounded-full bg-white text-[15px] font-[600] text-[#101010] active:opacity-80 transition-opacity"
              >
                Поповнити
              </button>
            </>
          )}
        </div>

        {/* останні створені операції */}
        <div className="mx-4 mt-4">
          <div className="flex items-center justify-between">
            <div className="text-[15px] font-[600] text-white">
              Операції картки ({cardOps.length})
            </div>
            {cardOps.length > 0 && (
              <button
                onClick={clearCardOps}
                className="text-[13px] text-[#fb5a60]/80 active:text-[#fb5a60] transition-colors"
              >
                Очистити картку
              </button>
            )}
          </div>
          {cardOps.length === 0 ? (
            <div className="mt-2 rounded-[22px] bg-white/[0.07] h-[92px] grid place-items-center text-[14px] text-white/45">
              Ще немає створених операцій
            </div>
          ) : (
            <div className="mt-2 rounded-[22px] bg-white/[0.07] overflow-hidden divide-y divide-white/[0.06]">
              {cardOps.map((o) => (
                <OpRow key={o.id} op={o} symbol={s} onRemove={() => removeOp(o.id)} />
              ))}
            </div>
          )}
        </div>

        {/* керування картками */}
        <div className="mx-4 mt-4">
          <div className="flex items-center justify-between">
            <div className="text-[15px] font-[600] text-white">
              Керування картками ({visibleCards.length}/{cardsOrdered.length})
            </div>
            <button
              onClick={() => setAddOpen((v) => !v)}
              disabled={!canAddMore && !addOpen}
              className="h-8 rounded-full px-[14px] text-[13px] font-[500] bg-white/10 text-[#3ed071] active:opacity-70 transition-opacity disabled:opacity-30"
            >
              {addOpen ? 'Скасувати' : '+ Картка'}
            </button>
          </div>

          {addOpen && (
            <div className="mt-2 rounded-[22px] bg-white/[0.07] px-5 pt-4 pb-[18px]">
              <input
                placeholder="Назва картки (наприклад «Бізнес»)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={30}
                className="w-full h-12 rounded-[16px] bg-white/10 px-4 outline-none text-[16px] text-white placeholder:text-white/35"
              />
              <div className="mt-2 flex gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                {ADD_KINDS.map((k) => (
                  <button
                    key={k}
                    onClick={() => setNewKind(k)}
                    className={`shrink-0 h-8 rounded-full px-3 flex items-center gap-1.5 text-[13px] transition-all ${
                      newKind === k
                        ? 'bg-white text-[#101010] font-[600]'
                        : 'bg-white/10 text-white/75 active:opacity-70'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${KIND_DOT[k]}`} />
                    {KIND_LABEL[k]}
                  </button>
                ))}
              </div>
              <div className="mt-1.5 flex gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                {ADD_CURRENCIES.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setNewCurrency(c.id)}
                    className={`shrink-0 h-8 rounded-full px-3 text-[13px] transition-all ${
                      newCurrency === c.id
                        ? 'bg-white text-[#101010] font-[600]'
                        : 'bg-white/10 text-white/75 active:opacity-70'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <button
                onClick={createCard}
                className="mt-3 w-full h-12 rounded-full bg-[#f4ca19] text-[15px] font-[600] text-[#101010] active:opacity-80 transition-opacity"
              >
                Додати картку
              </button>
            </div>
          )}

          <div className="mt-2 rounded-[22px] bg-white/[0.07] overflow-hidden divide-y divide-white/[0.06]">
            {cardsOrdered.map((c) => {
              const hidden = hiddenSet.has(c.id);
              return (
                <div key={c.id} className="w-full h-[64px] flex items-center pl-[16px] pr-[8px]">
                  <span className={`w-3 h-3 rounded-full ${KIND_DOT[c.kind]} shrink-0`} />
                  <span className="flex-1 min-w-0 ml-[12px]">
                    <span className={`flex items-center gap-2 text-[15px] font-[600] leading-[19px] ${hidden ? 'text-white/40' : 'text-[#e2e2e2]'}`}>
                      <span className="truncate">
                        {customIds.includes(c.id) ? c.name : KIND_LABEL[c.kind]}
                      </span>
                      {customIds.includes(c.id) && (
                        <span className="shrink-0 rounded-full bg-white/10 px-2 py-[1px] text-[11px] font-[400] text-white/60">
                          своя
                        </span>
                      )}
                    </span>
                    <span className="mt-[2px] block text-[13px] leading-[16px] text-[#a0a0a0] num">
                      {c.number || 'без номеру'}
                    </span>
                  </span>
                  <button
                    onClick={() => moveCard(c.id, -1)}
                    aria-label="Вище"
                    className="w-9 h-9 rounded-full grid place-items-center text-white/60 active:bg-white/10 transition-colors shrink-0"
                  >
                    <Icon name="chevronUp" size={15} />
                  </button>
                  <button
                    onClick={() => moveCard(c.id, 1)}
                    aria-label="Нижче"
                    className="w-9 h-9 rounded-full grid place-items-center text-white/60 active:bg-white/10 transition-colors shrink-0"
                  >
                    <Icon name="chevronDown" size={15} />
                  </button>
                  <button
                    onClick={() => toggleCard(c.id)}
                    aria-label={hidden ? 'Показати картку' : 'Приховати картку'}
                    className={`w-9 h-9 rounded-full grid place-items-center active:bg-white/10 transition-colors shrink-0 ${
                      hidden ? 'text-white/30' : 'text-white/70'
                    }`}
                  >
                    <Icon name={hidden ? 'eyeOff' : 'eye'} size={17} />
                  </button>
                  {customIds.includes(c.id) && (
                    <button
                      onClick={() => removeCard(c.id)}
                      aria-label="Видалити картку"
                      className="w-9 h-9 rounded-full grid place-items-center text-[#fb5a60] active:bg-white/10 transition-colors shrink-0"
                    >
                      <Icon name="x" size={16} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── вкладка «Контакти»: редагування имён та аватарок ── */}
        <div className="mx-4 mt-4">
          <button
            onClick={() => setContactsOpen((v) => !v)}
            aria-expanded={contactsOpen}
            className="w-full flex items-center gap-2 text-left active:opacity-70 transition-opacity"
          >
            <Icon name="user" size={16} className="text-white/55" />
            <span className="flex-1 text-[15px] font-[600] text-white">
              Контакти ({contacts.length})
            </span>
            <Icon name={contactsOpen ? 'chevronDown' : 'chevron'} size={14} className="text-white/35" />
          </button>

          {contactsOpen && (
            <>
              <div className="mt-2 rounded-[22px] bg-white/[0.07] overflow-hidden divide-y divide-white/[0.06]">
                {contacts.map((c) => (
                  <div key={c.id} className="px-[14px] py-[12px]">
                    <div className="flex items-center gap-[12px]">
                      <button
                        onClick={() => setContactPhotoFor(c.id)}
                        aria-label="Змінити аватар"
                        className="relative shrink-0 active:opacity-70 transition-opacity"
                      >
                        <span
                          className="rounded-full grid place-items-center overflow-hidden"
                          style={{ width: 44, height: 44, background: c.color }}
                        >
                          {c.photo ? (
                            <img src={c.photo} alt="" draggable={false} className="w-full h-full object-cover" />
                          ) : (
                            <svg viewBox="0 0 24 24" style={{ width: 27, height: 27 }} fill="#fff">
                              <circle cx="12" cy="8.2" r="3.4" />
                              <path d="M12 13c-3.9 0-6.4 2-6.4 4.6V21h12.8v-3.4C18.4 15 15.9 13 12 13z" />
                            </svg>
                          )}
                        </span>
                        <span className="absolute rounded-full bg-[#0b0b0b] grid place-items-center" style={{ width: 17, height: 17, right: -1, bottom: -1, border: '2.5px solid #161616' }}>
                          <span className="text-white font-[700] leading-none" style={{ fontSize: 8.5 }}>m</span>
                        </span>
                      </button>
                      <input
                        value={c.name}
                        onChange={(e) => updateContact(c.id, { name: e.target.value })}
                        maxLength={40}
                        placeholder="Им'я"
                        className="flex-1 min-w-0 h-10 rounded-[12px] bg-white/10 px-3 outline-none text-[15px] text-white placeholder:text-white/35"
                      />
                      <button
                        onClick={() => setContactPhotoFor(c.id)}
                        aria-label="Фото аватарки"
                        className="w-9 h-9 rounded-full grid place-items-center text-white/60 active:bg-white/10 transition-colors shrink-0"
                      >
                        <Icon name="cameraFill" size={17} />
                      </button>
                      {c.photo && (
                        <button
                          onClick={() => updateContact(c.id, { photo: null, crop: null })}
                          aria-label="Убрати фото"
                          className="w-9 h-9 rounded-full grid place-items-center text-[#fb5a60] active:bg-white/10 transition-colors shrink-0"
                        >
                          <Icon name="imageFill" size={17} />
                        </button>
                      )}
                      <button
                        onClick={() => removeContact(c.id)}
                        aria-label="Видалити контакт"
                        className="w-9 h-9 rounded-full grid place-items-center text-[#fb5a60] active:bg-white/10 transition-colors shrink-0"
                      >
                        <Icon name="x" size={15} />
                      </button>
                    </div>
                    <div className="mt-[9px] flex items-center gap-[7px] overflow-x-auto no-scrollbar pb-[2px]">
                      {CONTACT_COLORS.map((col) => (
                        <button
                          key={col}
                          onClick={() => updateContact(c.id, { color: col })}
                          aria-label={`Колір ${col}`}
                          className={`shrink-0 w-[26px] h-[26px] rounded-full grid place-items-center transition-all ${
                            c.color === col ? 'ring-2 ring-white/80 scale-105' : 'opacity-80 active:opacity-100'
                          }`}
                          style={{ background: col }}
                        >
                          {c.color === col && <Icon name="check" size={13} className="text-white" />}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* новий контакт */}
              <div className="mt-2 rounded-[22px] bg-white/[0.07] px-[14px] pt-3 pb-4">
                <div className="text-[13px] text-white/45">Новий контакт</div>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                    maxLength={40}
                    placeholder="Им'я контакту"
                    className="flex-1 min-w-0 h-11 rounded-[14px] bg-white/10 px-3 outline-none text-[15px] text-white placeholder:text-white/35"
                  />
                  <button
                    onClick={() => {
                      addContact(newContactName);
                      setNewContactName('');
                      setFlash('Контакт додано ✓');
                    }}
                    disabled={!newContactName.trim()}
                    className="h-11 rounded-full bg-[#f4ca19] px-5 text-[14px] font-[600] text-[#101010] active:opacity-80 transition-opacity disabled:opacity-35 shrink-0"
                  >
                    Додати
                  </button>
                </div>
              </div>

              <div className="mt-2 px-1 text-[12px] leading-[16px] text-white/35">
                Ім'я та колір зберігаються автоматично. Тапни по аватарці або камері, щоб
                поставити фото (з кадруванням). Ці контакти показуються в екрані «Переказ на
                картку».
              </div>

              <input
                ref={contactFileRef}
                type="file"
                accept="image/*"
                onChange={onContactPhoto}
                className="hidden"
                aria-hidden
              />
              {contactCrop && (
                <PhotoCropSheet
                  src={contactCrop.src}
                  initialCrop={contactCrop.initial ?? undefined}
                  onCancel={() => setContactCrop(null)}
                  onSave={(result: { avatar: string; crop: { x: number; y: number; size: number } }) => {
                    updateContact(contactCrop.id, { photo: result.avatar, crop: result.crop });
                    setContactCrop(null);
                    setFlash('Аватарку оновлено ✓');
                  }}
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* «Готово» після грошової операції: знизу, ~1/3 висоти екрана, по центру */}
      {doneMsg && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[120] flex justify-center">
          <div
            key={doneKey}
            className="done-pop mx-4 mb-[calc(18px+var(--safe-bottom))] w-full max-w-[382px] rounded-[30px] bg-[#161616] ring-1 ring-white/10 shadow-[0_24px_70px_rgba(0,0,0,0.55)] px-6 pt-9 pb-8 flex flex-col items-center text-center"
          >
            <span className="w-[72px] h-[72px] rounded-full bg-[#3ed071] grid place-items-center">
              <Icon name="check" size={34} className="text-[#0e0e0e]" />
            </span>
            <div className="mt-4 text-[20px] font-[600] text-white">Готово</div>
            <div className="mt-1.5 text-[15px] leading-[20px] text-white/55 break-words">
              {doneMsg}
            </div>
          </div>
        </div>
      )}

      {pickOpen && (
        <MerchantPicker
          selected={opMerchant}
          custom={merchants}
          onPick={pickMerchant}
          onAddOwn={addMerchant}
          onRemoveOwn={removeOwnMerchant}
          onSetPhoto={setMerchantPhoto}
          onClose={() => setPickOpen(false)}
        />
      )}
    </div>
  );
}

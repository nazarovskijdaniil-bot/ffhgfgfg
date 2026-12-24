import { useMemo } from 'react';
import type { Tx } from '../data/types';
import { MERCHANT_LOGO, MERCHANT_GLYPH } from '../data/mock';
import { dayLabel, fmtSigned, timeHM } from '../lib/format';
import { useToast } from '../state';
import { Icon, type IconName } from './Icon';
import { MaskIcon } from './MaskIcon';

const CAT_COLOR: Record<string, string> = {
  Продукти: '#30d158',
  Кафе: '#ff9f0a',
  АЗС: '#ffd60a',
  Таксі: '#bf5af2',
  Доставка: '#0a84ff',
  Техніка: '#64d2ff',
  "Зв'язок": '#0a84ff',
  Аптека: '#ff375f',
  Кіно: '#ff9f0a',
  Підписки: '#5e5ce6',
  Комунальні: '#0a84ff',
  Спорт: '#30d158',
  Житло: '#8e8e93',
  Переказ: '#30d158',
  Надходження: '#30d158',
  Кешбэк: '#ffd60a',
  Поповнення: '#30d158',
  Ігри: '#bf5af2',
  Покупки: '#64d2ff',
  Інтернет: '#0a84ff',
  Косметика: '#ff375f',
  Книги: '#64d2ff',
};

function catColor(cat: string): string {
  for (const k of Object.keys(CAT_COLOR)) if (cat.startsWith(k)) return CAT_COLOR[k];
  return '#48484a';
}

export type TxVariant = 'card' | 'light' | 'darkPanel';

/** Настоящие логотипы мерчантов (цвет для светлой панели / тёмной) */
const BRAND: Record<string, { icon: IconName; light: string; dark: string }> = {
  OpenAI: { icon: 'openai', light: '#0f0f13', dark: '#ffffff' },
  'YouTube Premium': { icon: 'youtube', light: '#f00505', dark: '#ff453a' },
  'PlayStation Store': { icon: 'playstation', light: '#0070d1', dark: '#4da3ff' },
  Amazon: { icon: 'amazon', light: '#16181d', dark: '#ffffff' },
  МакДональдс: { icon: 'mcdonalds', light: '#c08a00', dark: '#ffc72c' },
  Starbucks: { icon: 'starbucks', light: '#006241', dark: '#30d158' },
  Uber: { icon: 'uber', light: '#16181d', dark: '#ffffff' },
};

export function TxItem({ tx, variant }: { tx: Tx; variant: TxVariant }) {
  const toast = useToast();
  const color = catColor(tx.category);
  const nameC = variant === 'light' ? 'text-[#16181d]' : 'text-white';
  const subC =
    variant === 'light'
      ? 'text-[#8e9297]'
      : variant === 'darkPanel'
        ? 'text-white/45'
        : 'text-txt2';
  const negC = variant === 'light' ? 'text-[#16181d]' : 'text-white';
  const big = variant !== 'card'; // мобильные варианты — крупная типографика из референса

  return (
    <button
      onClick={() =>
        toast(
          tx.declined ? '⚠️' : tx.emoji,
          tx.declined
            ? `${tx.merchant} — відхилено: недостатньо коштів (демо)`
            : `${tx.merchant} · ${tx.category} — демо-операція`,
        )
      }
      className={`w-full flex items-center gap-3.5 px-5 py-3 text-left transition-colors ${
        variant === 'card'
          ? 'hover:bg-surface2/50 active:bg-surface2'
          : 'active:opacity-70'
      }`}
    >
      <span
        className={`${big ? 'w-12 h-12' : 'w-11 h-11'} rounded-full grid place-items-center shrink-0 overflow-hidden`}
        style={
          MERCHANT_LOGO[tx.merchant]
            ? { background: '#ffffff', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06)' }
            : MERCHANT_GLYPH[tx.merchant]
              ? { background: '#000000' }
              : variant === 'card'
                ? { backgroundColor: `${color}24`, boxShadow: `inset 0 0 0 1px ${color}33` }
                : { backgroundColor: `${color}1f` }
        }
      >
        {(() => {
          const logo = MERCHANT_LOGO[tx.merchant];
          if (logo)
            return (
              <img
                src={logo}
                alt=""
                draggable={false}
                className={big ? 'w-8 object-contain' : 'w-7 object-contain'}
              />
            );
          const glyph = MERCHANT_GLYPH[tx.merchant];
          if (glyph)
            return (
              <img
                src={glyph}
                alt=""
                draggable={false}
                className="w-full h-full object-contain"
              />
            );
          const brand = BRAND[tx.merchant];
          if (brand)
            return (
              <span style={{ color: variant === 'light' ? brand.light : brand.dark }}>
                <Icon name={brand.icon} size={big ? 26 : 22} />
              </span>
            );
          return <span className={big ? 'text-[22px]' : 'text-[20px]'}>{tx.emoji}</span>;
        })()}
      </span>
      <span className="flex-1 min-w-0">
        <span
          className={`block ${big ? 'text-[19px] font-bold' : 'text-[16px] font-semibold'} leading-tight truncate ${nameC}`}
        >
          {tx.merchant}
        </span>
        {tx.declined ? (
          <span className="flex items-center gap-2 mt-1">
            <span className="w-[20px] h-[20px] rounded-full bg-[#f5483d] text-white grid place-items-center text-[11px] font-bold leading-none shrink-0">
              ✕
            </span>
            <span className={`text-[15px] ${subC}`}>Недостатньо коштів…</span>
          </span>
        ) : (
          <span className={`block text-[14px] mt-0.5 ${subC}`}>
            {tx.category} · {timeHM(tx.date)}
          </span>
        )}
      </span>
      <span className="text-right shrink-0">
        <span
          className={`block ${big ? 'text-[18px]' : 'text-[16px]'} font-semibold num ${
            tx.declined ? 'text-[#f5483d]' : tx.amount > 0 ? 'text-[#2dbd55]' : negC
          }`}
        >
          {fmtSigned(tx.amount, '', true).trim()}
          <MaskIcon name="hryvnia" size={big ? 14.5 : 12.5} className="ml-[4px]" />
        </span>
        {tx.cashback ? (
          <span className="block text-[12px] mt-0.5 num text-[#2dbd55]/90">
            + кешбэк {fmtSigned(tx.cashback, '', true).replace('+', '').trim()}
            <MaskIcon name="hryvnia" size={10} className="ml-[2px]" />
          </span>
        ) : null}
      </span>
    </button>
  );
}

export function TxList({
  items,
  variant = 'card',
}: {
  items: Tx[];
  variant?: TxVariant;
}) {
  const groups = useMemo(() => {
    const m = new Map<string, Tx[]>();
    for (const t of items) {
      const k = dayLabel(t.date);
      const arr = m.get(k);
      if (arr) arr.push(t);
      else m.set(k, [t]);
    }
    return [...m.entries()];
  }, [items]);

  const headerC =
    variant === 'light'
      ? 'text-[#a2a6ae]'
      : variant === 'darkPanel'
        ? 'text-white/35'
        : 'text-txt2';

  return (
    <div className={variant === 'card' ? 'bg-surface rounded-[24px] overflow-hidden' : ''}>
      {groups.map(([label, list]) => (
        <div key={label}>
          <div
            className={`px-5 pt-3 pb-1 text-[13px] font-medium ${headerC} ${
              variant === 'card' ? 'sticky top-0 bg-surface/95 backdrop-blur z-10' : ''
            }`}
          >
            {label}
          </div>
          {list.map((t) => (
            <TxItem key={t.id} tx={t} variant={variant} />
          ))}
        </div>
      ))}
    </div>
  );
}

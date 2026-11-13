export function fmt(v: number, cur = '₴'): string {
  const s = Math.abs(v).toLocaleString('uk-UA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${s} ${cur}`;
}

/* формат как в мобильном приложении monobank: группы через пробел, дробь через точку */
export function fmtDot(v: number, cur = '₴'): string {
  return fmt(v, cur).replace(',', '.');
}

export function fmtSigned(v: number, cur = '₴', dot = false): string {
  return `${v < 0 ? '−' : '+'}${dot ? fmtDot(v, cur) : fmt(v, cur)}`;
}

export function curSymbol(c: string): string {
  return c === 'USD' ? '$' : c === 'EUR' ? '€' : '₴';
}

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export function dayLabel(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (sameDay(d, now)) return 'Сьогодні';
  if (sameDay(d, y)) return 'Вчора';
  return d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' });
}

export function timeHM(iso: string): string {
  return new Date(iso).toLocaleTimeString('uk-UA', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

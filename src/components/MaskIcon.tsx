import type { CSSProperties } from 'react';

export type MaskIconName = 'cards' | 'pie' | 'jar' | 'grid' | 'market' | 'hryvnia';

const ICONS: Record<MaskIconName, { src: string; ratio: number }> = {
  cards: { src: 'img/mono/tab-cards.webp', ratio: 1 },
  pie: { src: 'img/mono/tab-pie.webp', ratio: 1 },
  jar: { src: 'img/mono/tab-jar.webp', ratio: 1 },
  grid: { src: 'img/mono/tab-grid.webp', ratio: 1 },
  market: { src: 'img/mono/tab-market.webp', ratio: 1 },
  // висота / ширина: білий знак гривні (трохи ширший, висота без змін)
  hryvnia: { src: 'img/mono/hryvnia-white-wide.webp', ratio: 96 / 90 },
};

/**
 * Іконки-маски: форма береться з оптимізованого WebP, а колір — з currentColor.
 * Так іконки автоматично підходять під світлу/темну тему та активний стан.
 */
export function MaskIcon({
  name,
  size = 24,
  className = '',
  style,
}: {
  name: MaskIconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const { src, ratio } = ICONS[name];
  const mask = `url("${src}")`;
  const width = name === 'hryvnia' ? Math.round((size / ratio) * 100) / 100 : size;

  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 ${className}`}
      style={{
        width,
        height: size,
        backgroundColor: 'currentColor',
        WebkitMaskImage: mask,
        maskImage: mask,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
        ...style,
      }}
    />
  );
}

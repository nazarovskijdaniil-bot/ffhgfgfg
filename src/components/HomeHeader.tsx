import { Avatar } from './Avatar';

export function HomeHeader({
  onProfile,
  onTelegram,
  onGift,
  onCat,
  onChart,
  className = '',
}: {
  onProfile: () => void;
  onTelegram?: () => void;
  onGift?: () => void;
  onCat?: () => void;
  onChart?: () => void;
  className?: string;
}) {
  return (
    <div
      className={`px-4 flex items-center gap-4 text-white ${className}`}
      style={{ paddingTop: 'calc(16px + var(--safe-top))' }}
    >
      <button
        onClick={onProfile}
        aria-label="Профіль"
        className="relative top-[3px] w-[32px] h-[32px] rounded-full shrink-0 overflow-hidden active:scale-95 transition-transform"
      >
        <Avatar size={32} />
      </button>
      <button
        onClick={onTelegram}
        className="shrink-0 active:scale-95 transition-transform"
      >
        <img
          src="img/mono/ic-tg.avif"
          alt=""
          draggable={false}
          className="w-[30px] h-[30px] object-contain"
        />
      </button>
      <div className="flex-1" />
      <button
        onClick={onGift}
        className="relative flex items-center gap-2 shrink-0 active:scale-95 transition-transform"
      >
        <img
          src="img/mono/ic-gift.webp"
          alt=""
          draggable={false}
          className="w-[28px] h-[28px] object-contain"
        />
        <span className="text-[19px] font-medium num opacity-85">3.60 ₴</span>
      </button>
      <span className="home-header-divider w-px h-[22px] bg-white/25 shrink-0" />
      <button onClick={onCat} className="shrink-0 active:scale-95 transition-transform">
        <img
          src="img/mono/ic-cat.webp"
          alt=""
          draggable={false}
          className="w-[26px] h-[26px] object-contain"
        />
      </button>
      <button onClick={onChart} className="shrink-0 active:scale-95 transition-transform">
        <img
          src="img/mono/ic-chart.webp"
          alt=""
          draggable={false}
          className="w-[26px] h-[26px] object-contain"
        />
      </button>
    </div>
  );
}

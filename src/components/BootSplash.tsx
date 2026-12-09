import { useEffect, useState } from 'react';

/** Стартовий екран як у застосунку: чорний фон і біла «m» по центру. */
export function BootSplash() {
  const [hide, setHide] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setHide(true), 850);
    const t2 = setTimeout(() => setGone(true), 1200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[1000] bg-black grid place-items-center transition-opacity duration-300 ${
        hide ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <span className="font-head text-white text-[80px] font-bold leading-none -translate-y-[1px] select-none">
        m
      </span>
    </div>
  );
}

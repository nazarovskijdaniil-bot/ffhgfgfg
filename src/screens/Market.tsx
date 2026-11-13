import { MARKET_CATS, MARKET_PRODUCTS } from '../data/mock';
import { fmtDot } from '../lib/format';
import { useToast } from '../state';
import { Icon } from '../components/Icon';

export function Market() {
  const toast = useToast();
  return (
    <div className="min-h-screen bg-[#f2f3f7] pb-[calc(110px+env(safe-area-inset-bottom))]">
      <h1
        className="text-[26px] font-bold text-[#16181d] tracking-tight px-5"
        style={{ paddingTop: 'calc(16px + env(safe-area-inset-top))' }}
      >
        Маркет
      </h1>

      <div className="mx-4 mt-4 flex items-center gap-2 bg-white rounded-2xl px-4 h-11">
        <Icon name="search" size={17} className="text-[#b9bcc4]" />
        <input
          placeholder="Пошук товарів"
          className="flex-1 bg-transparent outline-none text-[15px] placeholder:text-[#b9bcc4]"
        />
      </div>

      <div className="mx-4 mt-4 grid grid-cols-4 gap-2">
        {MARKET_CATS.map((c) => (
          <button
            key={c.name}
            onClick={() => toast(c.emoji, `«${c.name}» — демо-категорія`)}
            className="bg-white rounded-[18px] py-3 flex flex-col items-center gap-1.5 active:scale-[0.96] transition-transform"
          >
            <span className="text-[24px]">{c.emoji}</span>
            <span className="text-[10px] text-[#6b6f77] text-center leading-tight px-0.5">
              {c.name}
            </span>
          </button>
        ))}
      </div>

      <div className="px-5 mt-6 mb-2 text-[17px] font-bold text-[#16181d]">
        Найгарячіше 🔥
      </div>
      <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 pb-2 scroll-px-4 -mx-4 px-4">
        {MARKET_PRODUCTS.map((p) => (
          <button
            key={p.name}
            onClick={() => toast(p.emoji, 'Демо-товар: гроші не справжні, як і товар')}
            className="w-[150px] shrink-0 bg-white rounded-[20px] p-3 text-left active:scale-[0.97] transition-transform"
          >
            <span className="block w-full aspect-square rounded-[14px] bg-[#f0f1f5] grid place-items-center text-[44px]">
              {p.emoji}
            </span>
            <span className="block mt-2 text-[13px] font-medium text-[#16181d] leading-snug line-clamp-2">
              {p.name}
            </span>
            <span className="block mt-1.5 text-[17px] font-bold text-[#16181d] num">
              {fmtDot(p.price)}
            </span>
            <span className="mt-1.5 block rounded-[10px] bg-[#fdecf1] px-2 py-1.5 text-[11px] font-semibold text-[#16181d] num">
              {fmtDot(p.per10)}
              <span className="block text-[10px] font-normal text-[#8e9297]">
                × 10 платежів 🐾
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

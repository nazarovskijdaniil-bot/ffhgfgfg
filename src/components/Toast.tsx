import type { Toast } from '../state';

export function ToastHost({ toasts }: { toasts: Toast[] }) {
  return (
    <div
      className="fixed inset-x-0 z-[100] flex flex-col items-center gap-2 px-3 pointer-events-none"
      style={{ top: 'calc(10px + env(safe-area-inset-top))' }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast-in w-full max-w-sm flex items-center gap-3 bg-[#1f1f22] border border-line rounded-2xl px-4 py-3 shadow-2xl"
        >
          {t.emoji && <span className="text-[20px] leading-none">{t.emoji}</span>}
          <span className="text-[14px] leading-snug">{t.text}</span>
        </div>
      ))}
    </div>
  );
}

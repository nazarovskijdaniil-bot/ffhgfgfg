import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { AvatarCrop } from '../profile';
import { Icon } from './Icon';

const VIEW = 280;
const MAX_ZOOM = 3;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function PhotoCropSheet({
  src,
  initialCrop,
  onCancel,
  onSave,
}: {
  src: string;
  initialCrop?: AvatarCrop;
  onCancel: () => void;
  onSave: (result: { avatar: string; crop: AvatarCrop }) => void;
}) {
  const [meta, setMeta] = useState<{ w: number; h: number; img: HTMLImageElement } | null>(null);
  const [zoom, setZoom] = useState(initialCrop?.zoom ?? 1);
  const [x, setX] = useState(initialCrop?.x ?? 0);
  const [y, setY] = useState(initialCrop?.y ?? 0);
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      setMeta({ w: img.naturalWidth, h: img.naturalHeight, img });
    };
    img.onerror = () => {
      if (!cancelled) setMeta(null);
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  const baseScale = meta ? Math.max(VIEW / meta.w, VIEW / meta.h) : 1;
  const dispW = meta ? meta.w * baseScale : VIEW;
  const dispH = meta ? meta.h * baseScale : VIEW;

  const bounds = (z: number) => {
    if (!meta) return { x: 0, y: 0 };
    return {
      x: Math.max(0, (meta.w * baseScale * z - VIEW) / 2),
      y: Math.max(0, (meta.h * baseScale * z - VIEW) / 2),
    };
  };

  useEffect(() => {
    if (!meta) return;
    const b = bounds(zoom);
    setX((v) => clamp(v, -b.x, b.x));
    setY((v) => clamp(v, -b.y, b.y));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta]);

  const onZoom = (z: number) => {
    setZoom(z);
    const b = bounds(z);
    setX((v) => clamp(v, -b.x, b.x));
    setY((v) => clamp(v, -b.y, b.y));
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!meta) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    drag.current = { px: e.clientX, py: e.clientY, x, y };
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !meta) return;
    const b = bounds(zoom);
    setX(clamp(d.x + (e.clientX - d.px), -b.x, b.x));
    setY(clamp(d.y + (e.clientY - d.py), -b.y, b.y));
  };

  const onUp = () => {
    drag.current = null;
  };

  const save = () => {
    if (!meta) return;
    const S = 320;
    const canvas = document.createElement('canvas');
    canvas.width = S;
    canvas.height = S;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const k = S / VIEW;
    const s = baseScale * zoom * k;
    const dw = meta.w * s;
    const dh = meta.h * s;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, S, S);
    ctx.drawImage(meta.img, S / 2 + x * k - dw / 2, S / 2 + y * k - dh / 2, dw, dh);
    onSave({ avatar: canvas.toDataURL('image/jpeg', 0.9), crop: { zoom, x, y } });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Фото профілю"
      className="fixed inset-0 z-[90] flex flex-col justify-end fade-in"
    >
      <button aria-label="Закрити" onClick={onCancel} className="absolute inset-0 bg-black/55" />

      <div className="relative sheet-up rounded-t-[30px] bg-surface text-txt px-5 pt-2.5 pb-[calc(18px+var(--safe-bottom))] shadow-[0_-20px_50px_rgba(0,0,0,0.45)]">
        <div className="mx-auto h-[5px] w-9 rounded-full bg-line" />

        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <div className="text-[20px] font-bold tracking-tight">Фото профілю</div>
            <div className="mt-1 text-[13px] leading-[18px] text-txt2">
              Перетягніть фото та налаштуйте масштаб
            </div>
          </div>
          <button
            onClick={onCancel}
            aria-label="Скасувати"
            className="w-10 h-10 -mr-2 -mt-1 grid place-items-center text-txt2 active:opacity-60 transition-opacity"
          >
            <Icon name="x" size={24} />
          </button>
        </div>

        <div className="mt-5 flex justify-center">
          <div
            className="relative overflow-hidden rounded-full bg-bg ring-1 ring-white/15 cursor-grab active:cursor-grabbing select-none"
            style={{ width: VIEW, height: VIEW, touchAction: 'none' }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            {meta ? (
              <img
                src={src}
                alt=""
                draggable={false}
                className="absolute left-1/2 top-1/2 max-w-none"
                style={{
                  width: dispW,
                  height: dispH,
                  transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
              />
            ) : (
              <span className="absolute inset-0 grid place-items-center text-[13px] text-txt2">
                Завантаження…
              </span>
            )}
            <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-white/25" />
          </div>
        </div>

        <div className="mt-3 text-center text-[12px] text-txt2">
          Так фото буде виглядати в колі
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-[13px]">
            <span className="text-txt2">Масштаб</span>
            <span className="num">{Math.round(zoom * 100)}%</span>
          </div>
          <input
            type="range"
            min={1}
            max={MAX_ZOOM}
            step={0.01}
            value={zoom}
            onChange={(e) => onZoom(Number(e.target.value))}
            aria-label="Масштаб фото"
            className="mt-2 w-full accent-[#fb4d54]"
          />
        </div>

        <div className="mt-5 flex gap-3">
          <button
            onClick={onCancel}
            className="h-12 flex-1 rounded-full bg-bg text-[15px] font-medium text-txt active:scale-[0.98] transition-transform"
          >
            Скасувати
          </button>
          <button
            onClick={save}
            disabled={!meta}
            className="h-12 flex-1 rounded-full bg-txt text-[15px] font-semibold text-bg active:scale-[0.98] transition-transform disabled:opacity-40"
          >
            Зберегти
          </button>
        </div>
      </div>
    </div>
  );
}

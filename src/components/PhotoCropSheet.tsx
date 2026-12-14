import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { AvatarCrop } from '../profile';

const MARGIN = 15;
const MIN_SIZE = 120;
const FOOTER_SPACE = 82;
const MAX_OUTPUT = 320;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

type CropPx = { x: number; y: number; size: number };
type Stage = { w: number; h: number };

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
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [crop, setCrop] = useState<CropPx | null>(null);
  const cropRef = useRef<CropPx | null>(null);
  const [loaded, setLoaded] = useState(false);

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef<{ id: number; px: number; py: number; x: number; y: number } | null>(null);
  const pinch = useRef<{ dist: number; size: number; cx: number; cy: number } | null>(null);
  const corner = useRef<{
    c: 'tl' | 'tr' | 'bl' | 'br';
    ax: number;
    ay: number;
  } | null>(null);

  useEffect(() => {
    cropRef.current = crop;
  }, [crop]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setStage({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const maxSize = (s: Stage) =>
    Math.max(40, Math.min(s.w - MARGIN * 2, s.h - FOOTER_SPACE - MARGIN));
  const minSize = (s: Stage) => Math.min(MIN_SIZE, maxSize(s));

  const clampCrop = (c: CropPx, s: Stage): CropPx => {
    const size = clamp(c.size, minSize(s), maxSize(s));
    return {
      size,
      x: clamp(c.x, MARGIN, s.w - MARGIN - size),
      y: clamp(c.y, MARGIN, s.h - FOOTER_SPACE - size),
    };
  };

  // Початковий квадрат: як на референсі — майже на всю ширину, у верхній частині.
  useEffect(() => {
    if (!stage || cropRef.current) return;
    const max = maxSize(stage);
    const min = minSize(stage);
    const ic = initialCrop;
    if (ic && Number.isFinite(ic.size) && ic.size > 0) {
      const size = clamp(ic.size * stage.w, min, max);
      setCrop(
        clampCrop(
          {
            size,
            x: ic.x * stage.w,
            y: ic.y * stage.h,
          },
          stage,
        ),
      );
    } else {
      const size = clamp(stage.h * 0.43, min, max);
      setCrop({
        size,
        x: (stage.w - size) / 2,
        y: clamp(stage.h * 0.267, MARGIN, stage.h - FOOTER_SPACE - size),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  useEffect(() => {
    if (!stage) return;
    setCrop((c) => (c ? clampCrop(c, stage) : c));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage?.w, stage?.h]);

  useEffect(() => {
    setLoaded(false);
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, [src]);

  const resetGesture = () => {
    drag.current = null;
    pinch.current = null;
    corner.current = null;
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!stage) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const c = cropRef.current;
    if (!c) return;

    if (pointers.current.size === 2) {
      const pts = [...pointers.current.values()].slice(0, 2);
      pinch.current = {
        dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
        size: c.size,
        cx: c.x + c.size / 2,
        cy: c.y + c.size / 2,
      };
      drag.current = null;
      corner.current = null;
      return;
    }

    if (pointers.current.size === 1) {
      const rect = stageRef.current?.getBoundingClientRect();
      if (rect) {
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const corners = [
          { c: 'tl' as const, cx: c.x, cy: c.y, ax: c.x + c.size, ay: c.y + c.size },
          { c: 'tr' as const, cx: c.x + c.size, cy: c.y, ax: c.x, ay: c.y + c.size },
          { c: 'bl' as const, cx: c.x, cy: c.y + c.size, ax: c.x + c.size, ay: c.y },
          { c: 'br' as const, cx: c.x + c.size, cy: c.y + c.size, ax: c.x, ay: c.y },
        ];
        const near = corners.find((z) => Math.hypot(px - z.cx, py - z.cy) < 42);
        if (near) {
          corner.current = { c: near.c, ax: near.ax, ay: near.ay };
          pinch.current = null;
          drag.current = null;
          return;
        }
      }
      drag.current = { id: e.pointerId, px: e.clientX, py: e.clientY, x: c.x, y: c.y };
      pinch.current = null;
      corner.current = null;
    }
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!stage || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const c = cropRef.current;
    if (!c) return;

    if (pinch.current && pointers.current.size >= 2) {
      const pts = [...pointers.current.values()].slice(0, 2);
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinch.current.dist <= 0) return;
      const size = clamp(
        pinch.current.size * (dist / pinch.current.dist),
        minSize(stage),
        maxSize(stage),
      );
      setCrop(
        clampCrop(
          {
            size,
            x: pinch.current.cx - size / 2,
            y: pinch.current.cy - size / 2,
          },
          stage,
        ),
      );
      return;
    }

    if (corner.current) {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return;
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const { c: which, ax, ay } = corner.current;
      let size = 0;
      if (which === 'br') size = Math.max(px - ax, py - ay);
      else if (which === 'tl') size = Math.max(ax - px, ay - py);
      else if (which === 'tr') size = Math.max(px - ax, ay - py);
      else size = Math.max(ax - px, py - ay);
      size = clamp(size, minSize(stage), maxSize(stage));
      let x = c.x;
      let y = c.y;
      if (which === 'tl') {
        x = ax - size;
        y = ay - size;
      } else if (which === 'tr') {
        x = ax;
        y = ay - size;
      } else if (which === 'bl') {
        x = ax - size;
        y = ay;
      } else {
        x = ax;
        y = ay;
      }
      setCrop(clampCrop({ size, x, y }, stage));
      return;
    }

    if (drag.current && drag.current.id === e.pointerId) {
      const d = drag.current;
      setCrop({
        size: c.size,
        x: clamp(d.x + (e.clientX - d.px), MARGIN, stage.w - MARGIN - c.size),
        y: clamp(d.y + (e.clientY - d.py), MARGIN, stage.h - FOOTER_SPACE - c.size),
      });
    }
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) {
      resetGesture();
      return;
    }
    if (pointers.current.size === 1) {
      const [id, p] = [...pointers.current.entries()][0];
      const c = cropRef.current;
      if (c) drag.current = { id, px: p.x, py: p.y, x: c.x, y: c.y };
      pinch.current = null;
      corner.current = null;
    }
  };

  const resizeBy = (delta: number) => {
    if (!stage) return;
    const c = cropRef.current;
    if (!c) return;
    const size = clamp(c.size + delta, minSize(stage), maxSize(stage));
    const cx = c.x + c.size / 2;
    const cy = c.y + c.size / 2;
    setCrop(
      clampCrop(
        {
          size,
          x: cx - size / 2,
          y: cy - size / 2,
        },
        stage,
      ),
    );
  };

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !stage) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      resizeBy(e.deltaY > 0 ? -22 : 22);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage?.w, stage?.h]);

  const save = () => {
    if (!stage || !crop || !loaded || !imgRef.current) return;
    const img = imgRef.current;
    if (!img.naturalWidth || !img.naturalHeight) return;
    const scale = Math.max(stage.w / img.naturalWidth, stage.h / img.naturalHeight);
    const dispW = img.naturalWidth * scale;
    const dispH = img.naturalHeight * scale;
    const ox = (stage.w - dispW) / 2;
    const oy = (stage.h - dispH) / 2;
    const ss = crop.size / scale;
    const sx = (crop.x - ox) / scale;
    const sy = (crop.y - oy) / scale;
    const canvas = document.createElement('canvas');
    canvas.width = MAX_OUTPUT;
    canvas.height = MAX_OUTPUT;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, MAX_OUTPUT, MAX_OUTPUT);
    ctx.drawImage(img, sx, sy, ss, ss, 0, 0, MAX_OUTPUT, MAX_OUTPUT);
    onSave({
      avatar: canvas.toDataURL('image/jpeg', 0.9),
      crop: { x: crop.x / stage.w, y: crop.y / stage.h, size: crop.size / stage.w },
    });
  };

  return (
    <div className="fixed inset-0 z-[90] bg-[#101010] fade-in">
      <div
        ref={stageRef}
        className="relative mx-auto h-[100dvh] w-full max-w-[430px] overflow-hidden select-none bg-[#101010]"
      >
        <img
          ref={imgRef}
          src={src}
          alt=""
          draggable={false}
          onLoad={() => setLoaded(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {crop && (
          <>
            {/* Затемнення поза квадратом */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 bg-[#101010]"
              style={{ height: crop.y }}
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-[#101010]"
              style={{ top: crop.y + crop.size }}
            />
            <div
              className="pointer-events-none absolute left-0 bg-[#101010]"
              style={{ top: crop.y, width: crop.x, height: crop.size }}
            />
            <div
              className="pointer-events-none absolute right-0 bg-[#101010]"
              style={{ top: crop.y, left: crop.x + crop.size, height: crop.size }}
            />

            {/* Квадрат кадрування + коло аватара */}
            <div
              className="absolute cursor-move border-[1.5px] border-white"
              style={{
                left: crop.x,
                top: crop.y,
                width: crop.size,
                height: crop.size,
                touchAction: 'none',
              }}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            >
              <div className="pointer-events-none absolute inset-0 rounded-full border-[1.5px] border-dashed border-white/80" />
            </div>
          </>
        )}

        {/* Нижні кнопки як в оригіналі */}
        <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between px-[11px] pb-[calc(10px+var(--safe-bottom))] pt-4">
          <button
            onClick={onCancel}
            className="text-[20px] font-[500] leading-[26px] text-[#1c9dff] active:opacity-60 transition-opacity"
          >
            Скасувати
          </button>
          <button
            onClick={save}
            disabled={!loaded || !crop}
            className="text-[20px] font-[500] leading-[26px] text-[#f4ca19] active:opacity-60 transition-opacity disabled:opacity-40"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
}

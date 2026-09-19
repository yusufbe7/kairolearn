"use client";

import { useCallback, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Sichqoncha ortidan egiladigan 3D konteyner.
 *
 * Nega kutubxona emas: bizga faqat ikki burchak va ikki koordinata kerak.
 * Ularni React state ga yozsak har harakatda qayta render bo'ladi — buning
 * o'rniga qiymatlar to'g'ridan-to'g'ri CSS o'zgaruvchisiga yoziladi va
 * brauzer kadrida (rAF) bir marta qo'llanadi.
 *
 * Teginishli qurilmalarda va `prefers-reduced-motion` yoqilganda o'chadi.
 */
export function Tilt({
  children,
  className,
  max = 7,
  lift = 16,
  as: Tag = "div",
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  /** Maksimal egilish burchagi (daraja). */
  max?: number;
  /** Kursor ustida kartani necha piksel oldinga chiqarish. */
  lift?: number;
  as?: any;
  [key: string]: any;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const apply = useCallback(
    (rx: number, ry: number, tz: number, mx: string, my: string) => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        el.style.setProperty("--rx", `${rx}deg`);
        el.style.setProperty("--ry", `${ry}deg`);
        el.style.setProperty("--tz", `${tz}px`);
        el.style.setProperty("--mx", mx);
        el.style.setProperty("--my", my);
      });
    },
    [],
  );

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    // -0.5 … 0.5 oralig'idagi normal koordinatalar
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.dataset.tracking = "true";
    apply(
      -py * max * 2,
      px * max * 2,
      lift,
      `${(px + 0.5) * 100}%`,
      `${(py + 0.5) * 100}%`,
    );
  }

  function onLeave() {
    const el = ref.current;
    if (!el) return;
    el.dataset.tracking = "false";
    apply(0, 0, 0, "50%", "50%");
  }

  return (
    <Tag
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("tilt", className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}

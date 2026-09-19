"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Progress "orb" — markazda foiz, atrofida ikkita 3D orbitada aylanuvchi halqa.
 *
 * Halqalar oddiy div lar: `rotateX` bilan yotqizilgani uchun ellips ko'rinadi
 * va aylanganda sahnada haqiqiy chuqurlik hissi beradi. SVG donut esa aniq
 * qiymatni ko'rsatadi — dekoratsiya bilan ma'lumot aralashib ketmaydi.
 */
export function OrbProgress({
  value,
  size = 168,
  label = "bajarildi",
  className,
}: {
  value: number;
  size?: number;
  label?: string;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));

  // Mount dan keyin to'ldiramiz — shunda chiziq nolgacha "o'sib" chiqadi.
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setShown(pct), 120);
    return () => clearTimeout(t);
  }, [pct]);

  const r = 46;
  const circ = 2 * Math.PI * r;

  return (
    <div
      className={cn("relative grid place-items-center", className)}
      style={{ width: size, height: size, perspective: "620px" }}
    >
      {/* Ostidagi yumshoq nur — orb "yonayotgandek" ko'rinadi */}
      <div
        className="absolute inset-3 rounded-full opacity-70 blur-2xl"
        style={{
          background:
            "radial-gradient(circle, rgba(147,171,255,.30), transparent 68%)",
        }}
      />

      {/* Ikki orbita: bir-biriga qarama-qarshi tomonga aylanadi */}
      <div className="orbit-a absolute inset-0 rounded-full border border-brand/25" />
      <div className="orbit-b absolute inset-[14%] rounded-full border border-violet/25" />

      <svg
        viewBox="0 0 120 120"
        className="relative -rotate-90"
        style={{ width: size, height: size }}
      >
        <defs>
          <linearGradient id="orb-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#93ABFF" />
            <stop offset="100%" stopColor="#B69CFF" />
          </linearGradient>
        </defs>
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,.07)"
          strokeWidth="9"
        />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="url(#orb-grad)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ - (circ * shown) / 100}
          style={{
            transition: "stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1)",
            filter: "drop-shadow(0 0 7px rgba(147,171,255,.5))",
          }}
        />
      </svg>

      <div className="absolute grid place-items-center text-center">
        <span className="text-[30px] font-semibold leading-none tracking-[-.03em]">
          {pct}
          <span className="text-base text-dim">%</span>
        </span>
        <span className="mt-1.5 text-[11px] text-dim">{label}</span>
      </div>
    </div>
  );
}

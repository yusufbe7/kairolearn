"use client";

import { useEffect, useState } from "react";

export type Bar = { label: string; value: number; hint?: string };

/**
 * Izometrik ustunli diagramma.
 *
 * Har bir ustun uchta yuzadan yig'iladi: old, ustki va yon. Ustki va yon
 * yuzalar `skew` bilan yasaladi — bu WebGL siz, bitta div da haqiqiy hajm
 * beradi va mobil qurilmani ham qiynamaydi.
 */
export function Bars3D({
  data,
  height = 168,
  unit = "daq",
}: {
  data: Bar[];
  height?: number;
  unit?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);

  // Mount dan keyin ustunlar pastdan ko'tariladi.
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setGrown(true), 80);
    return () => clearTimeout(t);
  }, []);

  const depth = 9;

  return (
    <div className="flex items-end gap-2.5" style={{ height: height + 34 }}>
      {data.map((d, i) => {
        const h = grown ? Math.max((d.value / max) * height, d.value ? 6 : 2) : 0;
        const on = d.value > 0;
        return (
          <div key={d.label} className="group flex flex-1 flex-col items-center">
            <span className="mb-2 text-[10.5px] text-dim opacity-0 transition-opacity group-hover:opacity-100">
              {d.value}
              {unit}
            </span>

            <div
              className="relative w-full"
              style={{ height, display: "flex", alignItems: "flex-end" }}
            >
              <div
                className="relative w-full"
                style={{
                  height: h,
                  transition: `height .9s cubic-bezier(.2,.8,.2,1) ${i * 60}ms`,
                }}
              >
                {/* Old yuza */}
                <div
                  className="absolute inset-0 rounded-[3px]"
                  style={{
                    background: on
                      ? "linear-gradient(180deg, #A8BBFF, #6E86D8 55%, #47569A)"
                      : "linear-gradient(180deg, rgba(255,255,255,.10), rgba(255,255,255,.04))",
                    boxShadow: on
                      ? "0 0 18px -4px rgba(147,171,255,.55)"
                      : "none",
                  }}
                />
                {/* Ustki yuza */}
                <div
                  className="absolute left-0 w-full"
                  style={{
                    height: depth,
                    top: -depth,
                    transform: `skewX(-45deg) translateX(${depth / 2}px)`,
                    background: on
                      ? "linear-gradient(90deg, #C8D5FF, #9FB3FF)"
                      : "rgba(255,255,255,.14)",
                  }}
                />
                {/* Yon yuza */}
                <div
                  className="absolute top-0 h-full"
                  style={{
                    width: depth,
                    right: -depth,
                    transform: `skewY(-45deg) translateY(${-depth / 2}px)`,
                    background: on
                      ? "linear-gradient(180deg, #56659F, #2E3760)"
                      : "rgba(255,255,255,.05)",
                  }}
                />
              </div>
            </div>

            <span className="mt-3 text-[11px] text-dim">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}

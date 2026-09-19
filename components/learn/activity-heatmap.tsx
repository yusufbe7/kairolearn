"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ACTIVITY } from "@/data/learner";
import { cn } from "@/lib/utils";

const LEVEL_CLASS = [
  "bg-white/[0.045]",
  "bg-brand/20",
  "bg-brand/35",
  "bg-brand/55",
  "bg-brand/80",
];

const DAYS = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

/**
 * GitHub uslubidagi faollik xaritasi.
 *
 * Har bir ustun — bitta hafta, har bir katak — bitta kun.
 * Rang qanchalik to'q bo'lsa, o'sha kuni shuncha ko'p o'qilgan.
 */
export function ActivityHeatmap() {
  const activeDays = ACTIVITY.flat().filter((v) => v > 0).length;

  return (
    <div className="surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="h2">Activity</div>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Oxirgi 26 haftada {activeDays} kun o'qildi.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-dim">
          Kam
          {LEVEL_CLASS.map((cls, i) => (
            <span
              key={i}
              className={cn("h-[10px] w-[10px] rounded-[3px]", cls)}
            />
          ))}
          Ko'p
        </div>
      </div>

      <div className="thin-scroll mt-5 flex gap-2 overflow-x-auto pb-1">
        <div className="flex shrink-0 flex-col gap-[3px] pt-[1px] text-[10px] text-dim">
          {DAYS.map((day, i) => (
            <span key={day} className="flex h-[12px] items-center">
              {i % 2 === 1 ? day : ""}
            </span>
          ))}
        </div>

        <div className="flex gap-[3px]">
          {ACTIVITY.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((level, di) => (
                <Tooltip key={di}>
                  <TooltipTrigger asChild>
                    <span
                      className={cn(
                        "h-[12px] w-[12px] rounded-[3px] transition-transform hover:scale-125",
                        LEVEL_CLASS[level],
                      )}
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    {level === 0
                      ? "O'qilmagan kun"
                      : `${level * 30} daqiqa atrofida`}
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { CircleCheck, CircleDashed, Lock, RotateCcw } from "lucide-react";
import type { Difficulty, Status } from "@/types/learn";
import { DIFFICULTY_LABEL, STATUS_LABEL } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<Status, string> = {
  completed: "border-success/25 bg-success/[0.08] text-success",
  "in-progress": "border-brand/30 bg-brand/[0.1] text-brand",
  review: "border-warning/25 bg-warning/[0.08] text-warning",
  locked: "border-border bg-white/[0.03] text-dim",
};

const STATUS_ICON: Record<Status, typeof CircleCheck> = {
  completed: CircleCheck,
  "in-progress": CircleDashed,
  review: RotateCcw,
  locked: Lock,
};

export function StatusBadge({
  status,
  className,
}: {
  status: Status;
  className?: string;
}) {
  const Icon = STATUS_ICON[status];
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1.5 rounded-[7px] border px-2 text-[11.5px] font-medium",
        STATUS_STYLE[status],
        className,
      )}
    >
      <Icon size={12} strokeWidth={2} />
      {STATUS_LABEL[status]}
    </span>
  );
}

/** Qiyinlik faqat matn bilan ko'rsatiladi — ranglar progress uchun saqlanadi. */
export function DifficultyBadge({
  level,
  className,
}: {
  level: Difficulty;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center rounded-[7px] border border-border px-2 text-[11.5px] text-muted-foreground",
        className,
      )}
    >
      {DIFFICULTY_LABEL[level]}
    </span>
  );
}

export function MetaPill({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[12px] text-dim",
        className,
      )}
    >
      {children}
    </span>
  );
}

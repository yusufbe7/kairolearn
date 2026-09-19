import { cn } from "@/lib/utils";
import { ProgressBar } from "./progress-bar";

/**
 * Statistik karta — Overview va Progress sahifalarida ishlatiladi.
 * Rang qo'shilmaydi: e'tibor raqam va tipografiyada.
 */
export function StatCard({
  label,
  value,
  hint,
  progress,
  className,
}: {
  label: string;
  value: string | number;
  hint?: string;
  progress?: number;
  className?: string;
}) {
  return (
    <div className={cn("surface surface-lift p-4", className)}>
      <div className="text-[12.5px] text-muted-foreground">{label}</div>
      <div className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.02em]">
        {value}
      </div>
      {progress !== undefined && (
        <ProgressBar value={progress} className="mt-3" />
      )}
      {hint && <div className="mt-1.5 text-[11.5px] text-dim">{hint}</div>}
    </div>
  );
}

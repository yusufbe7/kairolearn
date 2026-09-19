import { cn } from "@/lib/utils";

/**
 * Yagona progress indikatori.
 *
 * Butun ilovada faqat shu komponent ishlatiladi — shuning uchun progress
 * ko'rinishini o'zgartirish uchun bitta joyni tahrirlash kifoya.
 */
export function ProgressBar({
  value,
  className,
  tone = "brand",
}: {
  value: number;
  className?: string;
  tone?: "brand" | "muted" | "violet";
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const fill =
    tone === "brand"
      ? "bg-brand"
      : tone === "violet"
        ? "bg-violet"
        : "bg-white/25";

  return (
    <div
      className={cn(
        "h-1 w-full overflow-hidden rounded-full bg-white/[0.07]",
        className,
      )}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700 ease-out",
          fill,
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

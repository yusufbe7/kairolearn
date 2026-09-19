import type { Difficulty, ProjectState, Status } from "@/types/learn";

/**
 * Formatlash yordamchilari.
 *
 * Barcha matn ko'rinishlari shu yerda — shuning uchun butun ilovada
 * vaqt, holat va daraja bir xil yoziladi.
 */

/** Daqiqani qisqa ko'rinishga aylantiradi: 135 → "2h 15m". */
export function formatMinutes(total: number) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (!hours) return `${minutes}m`;
  if (!minutes) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

/** Grafiklar uchun yanada qisqa ko'rinish: 135 → "2.3h", 45 → "45m". */
export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes}m`;
  return `${(minutes / 60).toFixed(1)}h`;
}

/**
 * Kun vaqtiga qarab salomlashish.
 * Soatni parametr sifatida qabul qiladi — shunda testda ham, serverda ham
 * bir xil natija chiqadi.
 */
export function greeting(hour = new Date().getHours()) {
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export const STATUS_LABEL: Record<Status, string> = {
  completed: "Completed",
  "in-progress": "In progress",
  locked: "Locked",
  review: "Review",
};

/** Status ranglari bitta joyda turadi — UI hamma sahifada bir xil ko'rinadi. */
export const STATUS_TONE: Record<Status, string> = {
  completed: "border-success/25 bg-success/10 text-success",
  "in-progress": "border-brand/30 bg-brand/10 text-brand",
  locked: "border-border bg-white/[0.03] text-dim",
  review: "border-warning/25 bg-warning/10 text-warning",
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const PROJECT_STATE_LABEL: Record<ProjectState, string> = {
  planning: "Planning",
  building: "Building",
  testing: "Testing",
  deployed: "Deployed",
  completed: "Completed",
};

export const PROJECT_STATE_TONE: Record<ProjectState, string> = {
  planning: "border-border bg-white/[0.03] text-muted-foreground",
  building: "border-brand/30 bg-brand/10 text-brand",
  testing: "border-warning/25 bg-warning/10 text-warning",
  deployed: "border-violet/30 bg-violet/10 text-violet",
  completed: "border-success/25 bg-success/10 text-success",
};

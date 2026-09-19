import type { Achievement, DailyTask } from "@/types/learn";

/** Profil va umumiy statistika — sidebar va Overview shu yerdan oziqlanadi. */
export const LEARNER = {
  name: "Muhammad",
  fullName: "Muhammad Yusuf",
  email: "muhammad@kairohub.pro",
  path: "Full-Stack + AI Engineer",
  level: "Junior Developer",
  nextLevel: "Mid-level Developer",
  progress: 37,
  streak: 12,
  longestStreak: 21,
  learningMinutes: 42 * 60 + 18,
  projectsCompleted: 6,
  lessonsCompleted: 184,
  challengesSolved: 97,
  skillsMastered: 11,
  xp: 8420,
  xpToNextLevel: 12000,
};

export const DAILY_FOCUS = {
  topic: "TypeScript Generics",
  minutes: 45,
  why: "Generics — keyingi bo'lim (Advanced Types) uchun zarur asos.",
  tasks: [
    { id: "read", label: "Darsni o'qish", done: true },
    { id: "challenge", label: "Kod challenge'ini yechish", done: false },
    { id: "notes", label: "Qisqa konspekt yozish", done: false },
    { id: "build", label: "Mini misol qurish", done: false },
  ] satisfies DailyTask[],
};

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-project", name: "First Project", description: "Birinchi loyihani yakunladingiz.", unlocked: true },
  { id: "streak-7", name: "7 Day Streak", description: "Bir hafta uzluksiz o'qish.", unlocked: true },
  { id: "challenges-100", name: "100 Challenges", description: "Yuzta kod masalasini yechish.", unlocked: false },
  { id: "first-deploy", name: "First Deployment", description: "Loyihani ishlab chiqarishga chiqarish.", unlocked: true },
  { id: "first-api", name: "First API", description: "O'z API'ingizni yozib, ishga tushirish.", unlocked: true },
  { id: "first-saas", name: "First SaaS", description: "To'lovli mahsulot qurish.", unlocked: false },
  { id: "production-ready", name: "Production Ready", description: "Monitoring va CI/CD bilan to'liq deploy.", unlocked: false },
];

/** Haftalik o'qish vaqti (daqiqalarda). */
export const WEEKLY_MINUTES = [
  { day: "Du", minutes: 80 },
  { day: "Se", minutes: 130 },
  { day: "Ch", minutes: 45 },
  { day: "Pa", minutes: 95 },
  { day: "Ju", minutes: 150 },
  { day: "Sh", minutes: 60 },
  { day: "Ya", minutes: 110 },
];

/** Oxirgi 12 haftadagi o'qilgan darslar soni. */
export const MONTHLY_LESSONS = [
  { week: "H1", lessons: 9 },
  { week: "H2", lessons: 12 },
  { week: "H3", lessons: 7 },
  { week: "H4", lessons: 14 },
  { week: "H5", lessons: 11 },
  { week: "H6", lessons: 16 },
  { week: "H7", lessons: 6 },
  { week: "H8", lessons: 13 },
  { week: "H9", lessons: 15 },
  { week: "H10", lessons: 10 },
  { week: "H11", lessons: 18 },
  { week: "H12", lessons: 17 },
];

/**
 * Faollik xaritasi (GitHub uslubida).
 *
 * 26 hafta x 7 kun. Qiymatlar 0–4 oraliqda: 0 — hech nima, 4 — ko'p o'qilgan kun.
 * Haqiqiy backend ulanganda shu massiv o'rniga real sessiyalar keladi.
 */
export const ACTIVITY: number[][] = buildActivity();

function buildActivity() {
  const weeks: number[][] = [];
  // Takrorlanadigan, lekin tasodifiy ko'rinadigan naqsh — har safar bir xil chiqadi,
  // shuning uchun server va klient renderlari mos keladi (hydration xatosi bo'lmaydi).
  let seed = 7;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let w = 0; w < 26; w++) {
    const week: number[] = [];
    for (let d = 0; d < 7; d++) {
      const r = next();
      // Oxirgi haftalarda faollik yuqoriroq — o'sish hissini beradi.
      const bias = w / 26;
      const value = r < 0.22 - bias * 0.12 ? 0 : Math.min(4, 1 + Math.floor(r * 3 + bias * 1.6));
      week.push(value);
    }
    weeks.push(week);
  }
  return weeks;
}

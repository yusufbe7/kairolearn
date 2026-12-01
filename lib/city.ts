import type { Course } from "@/types/learn";
import { SKILL_CATEGORIES } from "@/data/roadmap";
import { courseProgress, flatLessons } from "@/lib/course-utils";

/**
 * Backend shahri: tumanlar, binolar va ochilish qoidalari.
 *
 * Bu fayl client'da ham ishlatiladi, shuning uchun faqat kichik ma'lumot
 * (`data/roadmap` va kurs tuzilmasi) bilan ishlaydi.
 */

export type BuildingStyle = "tower" | "block" | "factory" | "dome" | "antenna" | "fortress";

export interface District {
  id: string;
  name: string;
  tagline: string;
  color: string;
  /** Orol markazi va o'lchami (x, z). */
  center: [number, number];
  size: [number, number];
}

export interface Building {
  slug: string;
  name: string;
  district: string;
  position: [number, number];
  height: number;
  style: BuildingStyle;
}

export const DISTRICTS: District[] = [
  { id: "backend", name: "Backend District", tagline: "Serverlar va API'lar ishlaydigan hudud", color: "#4fc3ff", center: [-10, -6], size: [13, 10] },
  { id: "database", name: "Database District", tagline: "Ma'lumotlar bazasi laboratoriyalari", color: "#a77bff", center: [9.5, -7], size: [10, 8] },
  { id: "engineering", name: "Software Engineering", tagline: "Xavfsizlik, testlar va arxitektura", color: "#ffb454", center: [-10, 8], size: [13, 8] },
  { id: "devops", name: "DevOps District", tagline: "Konteynerlar, pipeline'lar va broker'lar", color: "#3ee6b0", center: [9.5, 8], size: [10, 8] },
  { id: "frontend", name: "Frontend District", tagline: "Interfeyslar studiyasi", color: "#ff6fb5", center: [0, 17], size: [8, 6] },
];

export const BUILDINGS: Building[] = [
  { slug: "node-typescript", name: "Node.js Station", district: "backend", position: [-14, -9], height: 3.2, style: "antenna" },
  { slug: "rest-api-design", name: "REST Gateway", district: "backend", position: [-9.5, -9.5], height: 2.4, style: "block" },
  { slug: "nestjs", name: "NestJS Factory", district: "backend", position: [-6, -5], height: 4.6, style: "factory" },
  { slug: "realtime-integrations", name: "Realtime Tower", district: "backend", position: [-13, -3], height: 5.2, style: "tower" },
  { slug: "postgresql-orm", name: "Postgres Center", district: "database", position: [7, -8.5], height: 5, style: "tower" },
  { slug: "mongodb-redis", name: "Redis Vault", district: "database", position: [12, -5.5], height: 2.6, style: "dome" },
  { slug: "backend-security", name: "Security Fortress", district: "engineering", position: [-14, 6.5], height: 3, style: "fortress" },
  { slug: "testing-quality", name: "Test Lab", district: "engineering", position: [-9.5, 10], height: 2.4, style: "dome" },
  { slug: "production-engineering", name: "Architecture HQ", district: "engineering", position: [-5.5, 6.5], height: 5.6, style: "tower" },
  { slug: "docker-cicd-observability", name: "DevOps Base", district: "devops", position: [7, 6], height: 3, style: "factory" },
  { slug: "microservices-messaging", name: "Kafka Port", district: "devops", position: [12, 10], height: 3.6, style: "antenna" },
  { slug: "vue-nuxt", name: "Vue Studio", district: "frontend", position: [0, 17], height: 2.8, style: "block" },
];

export const BOSS = { slug: "boss", name: "Core Tower", position: [0, 0] as [number, number], height: 6 };

/** Bino ochilishi uchun har bir oldingi kurs kamida shuncha foiz tugatilgan bo'lishi kerak. */
export const UNLOCK_PERCENT = 50;
/** Boss jangi barcha missiyalarning shuncha foizi tugagach ochiladi. */
export const BOSS_UNLOCK_PERCENT = 60;

/** Kurs → oldindan o'tilishi kerak bo'lgan kurslar (yo'l xaritasidan olinadi). */
export function prerequisitesOf(slug: string): string[] {
  const skills = SKILL_CATEGORIES.flatMap((c) => c.skills);
  const skill = skills.find((s) => s.courseSlug === slug);
  if (!skill) return [];
  return skill.prerequisites
    .map((id) => skills.find((s) => s.id === id)?.courseSlug)
    .filter((x): x is string => Boolean(x));
}

export function isBuildingUnlocked(slug: string, courses: Course[], completed: string[]) {
  return prerequisitesOf(slug).every((p) => {
    const course = courses.find((c) => c.slug === p);
    return !course || courseProgress(course, completed) >= UNLOCK_PERCENT;
  });
}

/** Bino ichida missiyalar ketma-ket ochiladi: oldingisi tugagach keyingisi. */
export function isMissionUnlocked(course: Course, lessonId: string, completed: string[]) {
  const lessons = flatLessons(course);
  const index = lessons.findIndex((l) => l.id === lessonId);
  return index <= 0 || completed.includes(`${course.slug}/${lessons[index - 1].id}`);
}

export function overallPercent(courses: Course[], completed: string[]) {
  const ids = courses.flatMap((c) => flatLessons(c).map((l) => `${c.slug}/${l.id}`));
  const done = ids.filter((id) => completed.includes(id)).length;
  return Math.round((done / Math.max(ids.length, 1)) * 100);
}

export const RANKS = [
  { name: "Stajyor", xp: 0 },
  { name: "Junior", xp: 1500 },
  { name: "Middle", xp: 6000 },
  { name: "Senior", xp: 12000 },
  { name: "Lead", xp: 18000 },
];

export function rankOf(xp: number) {
  let index = 0;
  RANKS.forEach((r, i) => { if (xp >= r.xp) index = i; });
  const next = RANKS[index + 1];
  const percent = next ? Math.round(((xp - RANKS[index].xp) / (next.xp - RANKS[index].xp)) * 100) : 100;
  return { ...RANKS[index], level: index + 1, next, percent };
}

export const AVATAR_COLORS = ["#4fc3ff", "#a77bff", "#3ee6b0", "#ffb454", "#ff6fb5", "#ff6b6b"];

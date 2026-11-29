import type { Course, CourseSection, Difficulty, Lesson, Status } from "@/types/learn";
import { TRACK_COURSES } from "./track";
import { flatLessons } from "@/lib/course-utils";

export { flatLessons };

/**
 * Kurslar ro'yxati.
 *
 * Asosiy kontent — `data/track/` dagi Repoly Backend yo'li (12 kurs).
 * Python kursi hali faqat tuzilma sifatida turadi: uning darslari uchun
 * `data/lessons.ts` dagi vaqtinchalik mazmun ko'rsatiladi.
 *
 * Bu fayl faqat server komponentlarda import qilinadi.
 */
type LessonSeed = [title: string, minutes: number, status: Status, kind: "theory" | "practice"];

function buildSection(index: number, title: string, seeds: LessonSeed[], difficulty: Difficulty): CourseSection {
  const lessons: Lesson[] = seeds.map(([lessonTitle, minutes, status, kind], i) => ({
    // Id bo'lim va dars raqamidan yasaladi: "04-03" — URL da ham shu ishlatiladi.
    id: `${String(index).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`,
    title: lessonTitle,
    minutes,
    status,
    difficulty,
    kind,
  }));
  return { index, title, lessons };
}

export const COURSES: Course[] = [
  ...TRACK_COURSES,
  {
    slug: "python-for-ai",
    title: "Python for AI Engineering",
    subtitle: "AI ekotizimida ishlash uchun yetarli va toza Python.",
    difficulty: "beginner",
    progress: 0,
    hours: 20,
    lessonCount: 3,
    projectCount: 2,
    tags: ["Python", "AI", "Tooling"],
    sections: [
      buildSection(1, "Language essentials", [
        ["Syntax you actually need", 12, "in-progress", "theory"],
        ["Virtual environments", 9, "in-progress", "practice"],
        ["Working with data structures", 14, "in-progress", "practice"],
      ], "beginner"),
    ],
  },
];

export function findCourse(slug: string) {
  return COURSES.find((c) => c.slug === slug);
}

import type { Course, Lesson } from "@/types/learn";

/**
 * Kurs tuzilmasi bilan ishlaydigan yordamchilar.
 *
 * Ular `data/` ni import qilmaydi, shuning uchun client komponentlarda
 * xavfsiz ishlatiladi: dars matnlari brauzer bundle'iga tushmaydi.
 */

/** Kursdagi barcha darslarni bitta tekis ro'yxatga yig'adi. */
export function flatLessons(course: Course): Lesson[] {
  return course.sections.flatMap((s) => s.lessons);
}

/** Python yo'li alohida; JavaScript va TypeScript tanlaganlar Backend yo'lini ko'radi. */
export const PYTHON_COURSES = ["python-for-ai"];

export function coursesForLanguage(courses: Course[], language: string): Course[] {
  return language === "python"
    ? courses.filter((c) => PYTHON_COURSES.includes(c.slug))
    : courses.filter((c) => !PYTHON_COURSES.includes(c.slug));
}

/** O'quvchining shu kursdagi haqiqiy progressi (0–100). */
export function courseProgress(course: Course, completed: string[]): number {
  const lessons = flatLessons(course);
  const done = lessons.filter((l) => completed.includes(`${course.slug}/${l.id}`)).length;
  return Math.round((done / Math.max(lessons.length, 1)) * 100);
}

/** Admin panelda yopilgan kurslar shu localStorage kalitida saqlanadi. */
export const COURSE_VISIBILITY_KEY = "repoly-admin-courses";

export function readCourseVisibility(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(COURSE_VISIBILITY_KEY) || "{}");
  } catch {
    return {};
  }
}

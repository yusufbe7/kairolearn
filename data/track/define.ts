import type { Course, Difficulty, LessonContent } from "@/types/learn";

/**
 * Repoly Backend yo'lining kurslarini yozish uchun yordamchi.
 *
 * Har bir kurs faylida dars mazmuni va kurs tuzilmasi bitta joyda yoziladi:
 * sarlavha, daqiqa va mazmun takrorlanmaydi. `defineCourse` shulardan
 * sayt kutadigan ikkita narsani yasaydi: `Course` (ro'yxat va navigatsiya uchun)
 * va `LessonContent[]` (dars sahifasi uchun). Id, oldingi/keyingi dars
 * va darslar soni avtomatik hisoblanadi, shuning uchun ular hech qachon
 * bir-biridan ajrab qolmaydi.
 */

export type LessonDraft = Omit<
  LessonContent,
  "courseSlug" | "lessonId" | "difficulty" | "prev" | "next"
> & {
  kind: "theory" | "practice";
  difficulty?: Difficulty;
};

export interface SectionDraft {
  title: string;
  difficulty: Difficulty;
  lessons: LessonDraft[];
}

export interface CourseDraft {
  slug: string;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  /** O'qish + amaliyot + kichik loyiha bilan birga real o'rganish soati. */
  hours: number;
  projectCount: number;
  tags: string[];
  /** Darsda o'z manbalari bo'lmasa, shu ro'yxat ko'rsatiladi. */
  resources: { label: string; url: string }[];
  sections: SectionDraft[];
}

export interface DefinedCourse {
  course: Course;
  lessons: LessonContent[];
}

const pad = (n: number) => String(n).padStart(2, "0");

export function defineCourse(draft: CourseDraft): DefinedCourse {
  const flat: { id: string; draft: LessonDraft; difficulty: Difficulty }[] = [];

  const sections = draft.sections.map((section, si) => ({
    index: si + 1,
    title: section.title,
    lessons: section.lessons.map((lesson, li) => {
      const id = `${pad(si + 1)}-${pad(li + 1)}`;
      const difficulty = lesson.difficulty ?? section.difficulty;
      flat.push({ id, draft: lesson, difficulty });
      return {
        id,
        title: lesson.title,
        minutes: lesson.minutes,
        // Haqiqiy holat (tugatilgan yoki yo'q) o'quvchi progressidan olinadi.
        status: "in-progress" as const,
        difficulty,
        kind: lesson.kind,
      };
    }),
  }));

  const lessons: LessonContent[] = flat.map(({ id, draft: d, difficulty }, i) => {
    const { kind: _kind, difficulty: _d, ...content } = d;
    const prev = flat[i - 1];
    const next = flat[i + 1];
    return {
      ...content,
      courseSlug: draft.slug,
      lessonId: id,
      difficulty,
      resources: d.resources ?? draft.resources,
      prev: prev ? { id: prev.id, title: prev.draft.title } : undefined,
      next: next ? { id: next.id, title: next.draft.title } : undefined,
    };
  });

  const course: Course = {
    slug: draft.slug,
    title: draft.title,
    subtitle: draft.subtitle,
    difficulty: draft.difficulty,
    progress: 0,
    hours: draft.hours,
    lessonCount: lessons.length,
    projectCount: draft.projectCount,
    tags: draft.tags,
    sections,
  };

  return { course, lessons };
}

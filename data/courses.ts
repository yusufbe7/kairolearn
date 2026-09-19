import type { Course, CourseSection, Difficulty, Lesson, Status } from "@/types/learn";

/**
 * Kurslar ma'lumoti.
 *
 * 42 ta darsni qo'lda yozish o'rniga kichik yordamchi funksiya ishlatamiz:
 * har bir dars qatori `[sarlavha, daqiqa, holat, tur]` ko'rinishida beriladi.
 * Shu tufayli dastur o'qilganda kurs tuzilmasi bir qarashda ko'rinadi.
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

const TYPESCRIPT_SECTIONS: CourseSection[] = [
  buildSection(1, "TypeScript Fundamentals", [
    ["Why types exist at all", 8, "completed", "theory"],
    ["Setting up tsc and tsconfig", 12, "completed", "practice"],
    ["Type inference in practice", 10, "completed", "theory"],
    ["Compiler strictness levels", 9, "completed", "theory"],
  ], "beginner"),
  buildSection(2, "Types", [
    ["Primitives and literal types", 9, "completed", "theory"],
    ["Arrays, tuples and readonly", 11, "completed", "practice"],
    ["Union and intersection types", 13, "completed", "theory"],
    ["Narrowing and type guards", 15, "completed", "practice"],
    ["unknown vs any vs never", 10, "completed", "theory"],
  ], "beginner"),
  buildSection(3, "Interfaces", [
    ["Interfaces vs type aliases", 11, "completed", "theory"],
    ["Optional and index signatures", 10, "completed", "practice"],
    ["Extending and composing shapes", 12, "completed", "theory"],
    ["Declaration merging", 8, "completed", "theory"],
  ], "intermediate"),
  buildSection(4, "Generics", [
    ["Understanding generics", 18, "in-progress", "theory"],
    ["Generic constraints", 14, "locked", "practice"],
    ["Default type parameters", 9, "locked", "theory"],
    ["Generic functions and classes", 16, "locked", "practice"],
    ["When generics are the wrong tool", 8, "locked", "theory"],
  ], "intermediate"),
  buildSection(5, "Advanced Types", [
    ["Conditional types", 16, "locked", "theory"],
    ["Mapped types", 14, "locked", "practice"],
    ["Template literal types", 12, "locked", "theory"],
    ["infer and type extraction", 15, "locked", "practice"],
    ["Building your own utility types", 18, "locked", "practice"],
  ], "advanced"),
  buildSection(6, "Functions", [
    ["Typing parameters and returns", 10, "locked", "theory"],
    ["Overloads", 13, "locked", "practice"],
    ["this typing and context", 9, "locked", "theory"],
    ["Higher-order function types", 14, "locked", "practice"],
  ], "intermediate"),
  buildSection(7, "Classes", [
    ["Class members and visibility", 11, "locked", "theory"],
    ["Abstract classes and interfaces", 12, "locked", "theory"],
    ["Generic classes", 13, "locked", "practice"],
    ["Decorators in short", 9, "locked", "theory"],
  ], "intermediate"),
  buildSection(8, "Async TypeScript", [
    ["Typing promises", 11, "locked", "theory"],
    ["Async error handling", 13, "locked", "practice"],
    ["Result types instead of throwing", 15, "locked", "practice"],
    ["Cancellation and timeouts", 12, "locked", "practice"],
  ], "advanced"),
  buildSection(9, "API Development", [
    ["Typing fetch responses safely", 16, "locked", "practice"],
    ["Runtime validation with schemas", 18, "locked", "practice"],
    ["Sharing types between client and server", 14, "locked", "theory"],
    ["Typed error responses", 12, "locked", "practice"],
  ], "advanced"),
  buildSection(10, "Production Patterns", [
    ["Organising types in a large app", 13, "locked", "theory"],
    ["Avoiding type gymnastics", 10, "locked", "theory"],
    ["Migrating JavaScript to TypeScript", 17, "locked", "practice"],
    ["Type-safe design review checklist", 11, "locked", "theory"],
  ], "advanced"),
];

export const COURSES: Course[] = [
  {
    slug: "master-typescript",
    title: "Master TypeScript",
    subtitle: "Turlar tizimini ishonch bilan ishlatib, xatolarni ishga tushirishdan oldin ushlang.",
    difficulty: "intermediate",
    progress: 64,
    hours: 18,
    lessonCount: TYPESCRIPT_SECTIONS.reduce((total, s) => total + s.lessons.length, 0),
    projectCount: 3,
    tags: ["TypeScript", "Types", "Generics"],
    sections: TYPESCRIPT_SECTIONS,
  },
  {
    slug: "javascript-deep-dive",
    title: "JavaScript Deep Dive",
    subtitle: "Closure, event loop va prototip — tilni ichidan tushunish.",
    difficulty: "intermediate",
    progress: 100,
    hours: 32,
    lessonCount: 56,
    projectCount: 4,
    tags: ["JavaScript", "Async", "Engine"],
    sections: [
      buildSection(1, "Execution model", [
        ["Call stack and memory", 12, "completed", "theory"],
        ["Scope and closures", 16, "completed", "practice"],
        ["The event loop", 15, "completed", "theory"],
      ], "intermediate"),
      buildSection(2, "Objects and prototypes", [
        ["Prototype chain", 14, "completed", "theory"],
        ["this binding rules", 12, "completed", "practice"],
      ], "intermediate"),
    ],
  },
  {
    slug: "react-in-depth",
    title: "React In Depth",
    subtitle: "State modeli, render mantiqi va qayta ishlatiladigan komponentlar.",
    difficulty: "intermediate",
    progress: 78,
    hours: 28,
    lessonCount: 48,
    projectCount: 4,
    tags: ["React", "Hooks", "State"],
    sections: [
      buildSection(1, "Thinking in components", [
        ["Component boundaries", 11, "completed", "theory"],
        ["Props and composition", 13, "completed", "practice"],
      ], "beginner"),
      buildSection(2, "State and effects", [
        ["State as a model, not storage", 15, "completed", "theory"],
        ["When you do not need an effect", 14, "in-progress", "theory"],
        ["Custom hooks", 16, "locked", "practice"],
      ], "intermediate"),
    ],
  },
  {
    slug: "nextjs-production",
    title: "Next.js for Production",
    subtitle: "App Router, server komponentlar va keshlash — haqiqiy deploy uchun.",
    difficulty: "advanced",
    progress: 42,
    hours: 22,
    lessonCount: 38,
    projectCount: 3,
    tags: ["Next.js", "RSC", "Caching"],
    sections: [
      buildSection(1, "App Router model", [
        ["Server vs client components", 15, "completed", "theory"],
        ["Layouts and streaming", 14, "in-progress", "practice"],
        ["Route handlers", 12, "locked", "practice"],
      ], "advanced"),
    ],
  },
  {
    slug: "node-foundations",
    title: "Node.js Foundations",
    subtitle: "Server muhiti, modullar, oqimlar va xatolarni boshqarish.",
    difficulty: "intermediate",
    progress: 35,
    hours: 20,
    lessonCount: 34,
    projectCount: 2,
    tags: ["Node.js", "Backend", "Streams"],
    sections: [
      buildSection(1, "Runtime basics", [
        ["Modules and resolution", 12, "completed", "theory"],
        ["Working with the file system", 13, "in-progress", "practice"],
        ["Streams and backpressure", 16, "locked", "theory"],
      ], "intermediate"),
    ],
  },
  {
    slug: "python-for-ai",
    title: "Python for AI Engineering",
    subtitle: "AI ekotizimida ishlash uchun yetarli va toza Python.",
    difficulty: "beginner",
    progress: 20,
    hours: 20,
    lessonCount: 30,
    projectCount: 2,
    tags: ["Python", "AI", "Tooling"],
    sections: [
      buildSection(1, "Language essentials", [
        ["Syntax you actually need", 12, "completed", "theory"],
        ["Virtual environments", 9, "in-progress", "practice"],
        ["Working with data structures", 14, "locked", "practice"],
      ], "beginner"),
    ],
  },
];

export function findCourse(slug: string) {
  return COURSES.find((c) => c.slug === slug);
}

/** Kursdagi barcha darslarni bitta tekis ro'yxatga yig'adi (oldingi/keyingi dars uchun). */
export function flatLessons(course: Course): Lesson[] {
  return course.sections.flatMap((s) => s.lessons);
}

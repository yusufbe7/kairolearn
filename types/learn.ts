/**
 * Butun ilova ishlatadigan turlar (types).
 *
 * Har bir type bitta narsani tasvirlaydi va hech qanday UI bilan bog'liq emas —
 * shuning uchun keyinchalik mock data o'rniga haqiqiy backend qo'yilsa,
 * faqat `data/` papkasi o'zgaradi, komponentlar esa o'zgarishsiz qoladi.
 */

/** Har bir o'quv birligi shu to'rt holatdan birida bo'ladi. */
export type Status = "completed" | "in-progress" | "locked" | "review";

export type Difficulty = "beginner" | "intermediate" | "advanced";

/** Yo'l xaritasidagi bitta ko'nikma (masalan "TypeScript" yoki "Docker"). */
export interface Skill {
  id: string;
  name: string;
  status: Status;
  /** 0–100 */
  progress: number;
  hours: number;
  /** Shu ko'nikmadan oldin o'rganilishi kerak bo'lgan ko'nikmalar id lari. */
  prerequisites: string[];
  summary: string;
  /** Shu ko'nikma yopib beradigan amaliy natijalar. */
  outcomes: string[];
  courseSlug?: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  skills: Skill[];
}

/** Bosh sahifadagi qisqa yo'l xaritasi uchun bitta bosqich. */
export interface JourneyStage {
  index: number;
  name: string;
  status: Status;
  progress: number;
  hours: number;
  skills: string[];
  projects: number;
}

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  status: Status;
  difficulty: Difficulty;
  kind: "theory" | "practice";
}

export interface CourseSection {
  index: number;
  title: string;
  lessons: Lesson[];
}

export interface Course {
  slug: string;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  /** 0–100 */
  progress: number;
  hours: number;
  lessonCount: number;
  projectCount: number;
  tags: string[];
  sections: CourseSection[];
}

/** Dars sahifasidagi kod bloki. */
export interface CodeSample {
  label: string;
  language: string;
  code: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

/** Bitta darsning to'liq mazmuni. */
export interface LessonContent {
  courseSlug: string;
  lessonId: string;
  title: string;
  minutes: number;
  difficulty: Difficulty;
  /** Qisqa, bir jumlalik "nima uchun bu muhim". */
  hook: string;
  /** Nazariy qismlar — har biri sarlavha + paragraflar. */
  theory: { heading: string; body: string[] }[];
  samples: CodeSample[];
  keyConcepts: { term: string; meaning: string }[];
  mistakes: { wrong: string; why: string }[];
  realWorld: string[];
  challenge: {
    prompt: string;
    starter: string;
    solution: string;
    tests: TestCase[];
  };
  quiz: QuizQuestion[];
  /** Darsdan keyin o'qish uchun rasmiy manbalar. */
  resources?: { label: string; url: string }[];
  prev?: { id: string; title: string };
  next?: { id: string; title: string };
}

/** Kod muharririda ishlaydigan bitta test. */
export interface TestCase {
  /** Foydalanuvchiga ko'rsatiladigan chaqiruv, masalan `sum(2, 3)`. */
  call: string;
  expected: unknown;
}

export interface Challenge {
  id: string;
  title: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  solved: boolean;
  prompt: string;
  examples: { input: string; output: string }[];
  constraints: string[];
  starter: string;
  solution: string;
  hints: string[];
  tests: TestCase[];
  /** Testda chaqiriladigan funksiya nomi. */
  functionName: string;
}

export type ProjectState = "planning" | "building" | "testing" | "deployed" | "completed";

export interface Project {
  slug: string;
  name: string;
  summary: string;
  state: ProjectState;
  progress: number;
  difficulty: Difficulty;
  stack: string[];
  skills: string[];
  features: { label: string; done: boolean }[];
}

export type NoteKind = "note" | "bookmark" | "snippet" | "concept" | "cheatsheet" | "mistake" | "solution";

export interface Note {
  id: string;
  title: string;
  kind: NoteKind;
  tags: string[];
  updated: string;
  /** Qisqa tushuntirish (markdown emas — oddiy paragraflar). */
  body: string[];
  snippet?: CodeSample;
  related: string[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
}

/** Bugungi fokus sessiyasi. */
export interface DailyTask {
  id: string;
  label: string;
  done: boolean;
}

/* ---------- O'yinlar ---------- */

/** Bosqichlarni to'g'ri tartibda bosish. `steps` to'g'ri tartibda yoziladi. */
export interface SequenceGame {
  type: "sequence";
  title: string;
  prompt: string;
  steps: string[];
  explanation: string;
}

/** Har bir kartani to'g'ri guruhga ajratish. `bucket` — buckets massividagi indeks. */
export interface SortGame {
  type: "sort";
  title: string;
  prompt: string;
  buckets: string[];
  cards: { text: string; bucket: number; why: string }[];
}

/** Kod ichidan xatoli qatorni topish. `bug` — 0 dan boshlanuvchi qator indeksi. */
export interface BugGame {
  type: "bug";
  title: string;
  prompt: string;
  rounds: { code: string[]; bug: number; why: string }[];
}

export type LessonGame = SequenceGame | SortGame | BugGame;

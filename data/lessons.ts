import type { LessonContent } from "@/types/learn";
import { findCourse, flatLessons } from "./courses";
import { TRACK_LESSONS } from "./track";

/**
 * Darslar mazmuni.
 *
 * Repoly Backend yo'lining barcha darslari `data/track/` da to'liq yozilgan.
 * Hali yozilmagan darslar (Python kursi) uchun `fallbackLesson()` bir xil
 * tuzilmadagi vaqtinchalik mazmun qaytaradi, shunda har bir havola ishlaydi.
 */
const LESSON_CONTENT: LessonContent[] = TRACK_LESSONS;

/** Har bir kurs darsi uchun mavzuga mos, amaliy mazmun yaratiladi. */
function fallbackLesson(
  courseSlug: string,
  lessonId: string,
): LessonContent | undefined {
  const course = findCourse(courseSlug);
  if (!course) return;
  const lessons = flatLessons(course);
  const index = lessons.findIndex((l) => l.id === lessonId);
  if (index < 0) return;
  const lesson = lessons[index];
  const lang = courseSlug.includes("python")
    ? "python"
    : courseSlug.includes("typescript")
      ? "typescript"
      : "javascript";
  const topic = lesson.title;
  const examples: Record<string, string> = {
    python: `def practice(value):\n    # ${topic}: kichik, tekshiriladigan funksiya\n    return value\n\nprint(practice("Repoly"))`,
    typescript: `type Result<T> = { data: T; ok: boolean };\n\nfunction practice<T>(value: T): Result<T> {\n  return { data: value, ok: true };\n}\n\nconsole.log(practice("${topic}"));`,
    javascript: `function practice(value) {\n  // ${topic}: kirishni tekshirib, aniq natija qaytaring\n  if (value == null) throw new Error("Qiymat kerak");\n  return { value, learned: true };\n}\n\nconsole.log(practice("${topic}"));`,
  };
  return {
    courseSlug,
    lessonId,
    title: topic,
    minutes: lesson.minutes,
    difficulty: lesson.difficulty,
    hook: `${topic} — ${course.title} yo'lidagi muhim amaliy ko'nikma. Bu darsdan keyin tushunchani kodda mustaqil qo'llay olasiz.`,
    theory: [
      {
        heading: "Avval muammoni tushunamiz",
        body: [
          `Dasturlashda **${topic}** kodni aniq, ishonchli va keyinchalik o'zgartirish oson bo'lishiga yordam beradi. Faqat sintaksisni yodlash emas, qachon va nima uchun ishlatilishini tushunish muhim.`,
          `Dars davomida kichik misoldan boshlaymiz, natijani kuzatamiz va xatoli holatni ham tekshiramiz. Shu usul real loyihadagi debugging jarayoniga yaqin.`,
        ],
      },
      {
        heading: "Qanday ishlaydi",
        body: [
          `Kod yuqoridan pastga bajarilishini, kiruvchi qiymat qanday o'zgarishini va natija qayerga qaytishini kuzating. **Bitta vazifa — bitta aniq funksiya** tamoyili murakkablikni kamaytiradi.`,
          `Har bir o'zgaruvchiga ma'noli nom bering. Natijani taxmin qilishdan oldin input, jarayon va outputni yozib chiqing.`,
        ],
      },
      {
        heading: "Production yondashuvi",
        body: [
          `Real loyihada ${topic} uchun faqat muvaffaqiyatli holat yetarli emas. Bo'sh qiymat, noto'g'ri tur va kutilmagan xatoni ham boshqaring.`,
          `Kodni kichik testlar bilan tekshirish regressiyani oldini oladi. Keyingi o'zgarishdan so'ng ham eski xulq saqlanishi kerak.`,
        ],
      },
    ],
    samples: [
      {
        label: `${topic} — ishlaydigan namuna`,
        language: lang,
        code: examples[lang],
      },
    ],
    keyConcepts: [
      {
        term: "Input",
        meaning: "Funksiya yoki modul qabul qiladigan ma'lumot.",
      },
      {
        term: "Transform",
        meaning: "Kirish qiymatini qoidalar asosida o'zgartirish jarayoni.",
      },
      { term: "Output", meaning: "Tekshirish mumkin bo'lgan aniq natija." },
      {
        term: "Edge case",
        meaning: "Oddiy oqimdan tashqaridagi bo'sh yoki noto'g'ri holat.",
      },
    ],
    mistakes: [
      {
        wrong: "Natijani tekshirmasdan keyingi kodga o'tish",
        why: "Xato qayerda paydo bo'lganini topish qiyinlashadi. Har kichik qadamdan keyin natijani tekshiring.",
      },
      {
        wrong: "Barcha mantiqni bitta katta funksiyaga yozish",
        why: "Kod test qilish va qayta ishlatish uchun noqulay bo'ladi. Mas'uliyatlarni ajrating.",
      },
    ],
    realWorld: [
      `${topic} API ma'lumotlarini qabul qilish va UI ga tayyorlashda ishlatiladi.`,
      `Bu tamoyil forma validatsiyasi, server logikasi va testlarda uchraydi.`,
    ],
    challenge: {
      prompt: `practice funksiyasini yozing: berilgan qiymatni { value, learned: true } ko'rinishida qaytarsin. null qiymatda xato chiqarsin.`,
      starter: `function practice(value) {\n  // Yechimingiz\n}`,
      solution: `function practice(value) {\n  if (value == null) throw new Error("Qiymat kerak");\n  return { value, learned: true };\n}`,
      tests: [
        {
          call: `practice("Repoly")`,
          expected: { value: "Repoly", learned: true },
        },
        { call: `practice(7)`, expected: { value: 7, learned: true } },
      ],
    },
    quiz: [
      {
        question: `${topic} ni o'rganishda eng to'g'ri yondashuv qaysi?`,
        options: [
          "Faqat sintaksisni yodlash",
          "Input va outputni test bilan tekshirish",
          "Xatolarni yashirish",
          "Barcha kodni bitta funksiyaga yozish",
        ],
        answerIndex: 1,
        explanation:
          "Kichik, tekshiriladigan qadamlar tushunchani mustahkamlaydi va xatoni tez topadi.",
      },
    ],
    prev:
      index > 0
        ? { id: lessons[index - 1].id, title: lessons[index - 1].title }
        : undefined,
    next:
      index < lessons.length - 1
        ? { id: lessons[index + 1].id, title: lessons[index + 1].title }
        : undefined,
  };
}

export function findLesson(
  courseSlug: string,
  lessonId: string,
): LessonContent | undefined {
  const written = LESSON_CONTENT.find(
    (l) => l.courseSlug === courseSlug && l.lessonId === lessonId,
  );
  return written ?? fallbackLesson(courseSlug, lessonId);
}

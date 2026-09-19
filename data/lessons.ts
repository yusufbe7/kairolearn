import type { LessonContent } from "@/types/learn";
import { findCourse, flatLessons } from "./courses";

/**
 * Darslar mazmuni.
 *
 * Hozircha bitta dars to'liq yozilgan ("Understanding Generics") — u
 * dars sahifasi qanday ko'rinishini to'liq ko'rsatadi. Qolgan darslar uchun
 * `fallbackLesson()` bir xil tuzilmadagi vaqtinchalik mazmun qaytaradi,
 * shunda har bir dars havolasi ishlaydi va sahifa hech qachon bo'sh chiqmaydi.
 */
const GENERICS: LessonContent = {
  courseSlug: "master-typescript",
  lessonId: "04-01",
  title: "Understanding Generics",
  minutes: 18,
  difficulty: "intermediate",
  hook: "Generics — bu kodni takrorlamasdan turlar xavfsizligini saqlashning yagona yo'li.",
  theory: [
    {
      heading: "Muammo: bir xil funksiya, har xil tur",
      body: [
        "Tasavvur qiling, massivning birinchi elementini qaytaradigan funksiya yozyapsiz. Agar uni `number[]` uchun yozsangiz, `string[]` uchun yana bir marta yozishga to'g'ri keladi. Ikkalasini `any[]` bilan birlashtirsangiz, TypeScript sizni himoya qilishni to'xtatadi.",
        "Generics aynan shu ikki yomon variant o'rtasidagi uchinchi yo'l: funksiya turini chaqiruv paytida aniqlanadigan **parametr** sifatida qabul qiladi.",
      ],
    },
    {
      heading: "Type parametr — bu oddiy o'zgaruvchi",
      body: [
        "`<T>` yozuvidagi `T` sehrli emas. U xuddi funksiya argumenti kabi o'zgaruvchi, faqat qiymat emas, **tur** saqlaydi. Chaqiruvda TypeScript uni argumentdan o'zi topadi.",
        "Shuning uchun generic funksiyani o'qiyotganda o'zingizga bitta savol bering: bu turni kim beradi? Agar javob \"chaqiruvchi\" bo'lsa — generic to'g'ri tanlov.",
      ],
    },
    {
      heading: "Constraint: T ni cheklash",
      body: [
        "Ba'zan `T` mutlaqo har qanday tur bo'lishi mumkin emas — masalan, uning `length` xossasi bo'lishi shart. `extends` kalit so'zi shu shartni qo'yadi va funksiya ichida xossaga xavfsiz murojaat qilish imkonini beradi.",
        "Constraint qo'shish generic ni **torroq**, lekin ancha foydaliroq qiladi. Yaxshi qoida: constraint siz ishlatadigan minimal shakl bo'lsin, undan kattaroq emas.",
      ],
    },
  ],
  samples: [
    {
      label: "Generics siz — takrorlanish",
      language: "typescript",
      code: `function firstNumber(items: number[]): number | undefined {
  return items[0];
}

function firstString(items: string[]): string | undefined {
  return items[0];
}

// Har yangi tur uchun yana bitta funksiya. Bu uzoqqa bormaydi.`,
    },
    {
      label: "Generics bilan — bitta funksiya",
      language: "typescript",
      code: `function first<T>(items: T[]): T | undefined {
  return items[0];
}

const a = first([1, 2, 3]);        // number | undefined
const b = first(["ts", "js"]);     // string | undefined
const c = first<boolean>([true]);  // turini aniq berish ham mumkin`,
    },
    {
      label: "Constraint bilan",
      language: "typescript",
      code: `// T faqat length ga ega bo'lgan turlar bilan cheklanadi.
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

longest("typescript", "js");   // string
longest([1, 2, 3], [1]);       // number[]
// longest(10, 20);            // Xato: number da length yo'q`,
    },
  ],
  keyConcepts: [
    {
      term: "Type parameter",
      meaning: "Turni saqlaydigan o'zgaruvchi. Odatda T, U, K deb nomlanadi.",
    },
    {
      term: "Inference",
      meaning:
        "TypeScript turni argumentdan o'zi aniqlaydi — ko'p hollarda <T> yozish shart emas.",
    },
    {
      term: "Constraint",
      meaning:
        "`extends` orqali T qanday shaklga ega bo'lishi kerakligini bildirish.",
    },
    {
      term: "Default type",
      meaning:
        "`<T = string>` — chaqiruvchi tur bermasa ishlatiladigan zaxira tur.",
    },
  ],
  mistakes: [
    {
      wrong: "function first<T>(items: any[]): T",
      why: "Kirish `any` bo'lsa, T hech narsadan aniqlanmaydi — natija amalda majburiy type assertion bo'lib qoladi.",
    },
    {
      wrong: "function log<T>(value: T) { console.log(value); }",
      why: "T hech qayerda ishlatilmayapti. Bitta joyda uchraydigan type parametr — ortiqcha; `unknown` yetarli.",
    },
    {
      wrong: "function get<T extends any>(key: string): T",
      why: "Chaqiruvchi xohlagan turni yozib yuboradi va kompilyator uni tekshirmaydi. Bu xavfsizlik emas, xavfsizlik illyuziyasi.",
    },
  ],
  realWorld: [
    "API qatlami: `fetchJson<User>('/api/users/1')` — javob turini bitta joyda belgilab, butun ilovada ishlatish.",
    "React hooklar: `useState<Post[]>([])` — state turini oldindan aniqlab, keyingi barcha yangilanishlarni tekshirtirish.",
    "Kesh yoki repository: `class Repo<T>` — bitta implementatsiya bilan User, Post va Comment uchun ishlash.",
  ],
  challenge: {
    prompt:
      "`pluck` funksiyasini yozing: obyektlar massivi va kalit nomini olib, shu kalitdagi qiymatlar massivini qaytarsin. Masalan `pluck([{id: 1}, {id: 2}], 'id')` → `[1, 2]`.",
    starter: `function pluck(items, key) {
  // Shu yerga yozing
}`,
    solution: `function pluck(items, key) {
  return items.map((item) => item[key]);
}

// TypeScript versiyasi:
// function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
//   return items.map((item) => item[key]);
// }`,
    tests: [
      { call: `pluck([{ id: 1 }, { id: 2 }], "id")`, expected: [1, 2] },
      {
        call: `pluck([{ name: "ts" }, { name: "js" }], "name")`,
        expected: ["ts", "js"],
      },
      { call: `pluck([], "id")`, expected: [] },
    ],
  },
  quiz: [
    {
      question:
        "`function first<T>(items: T[]): T | undefined` chaqirilganda T ni kim aniqlaydi?",
      options: [
        "Funksiyaning o'zi",
        "Chaqiruv paytidagi argument",
        "tsconfig fayli",
        "Ishga tushirish paytida brauzer",
      ],
      answerIndex: 1,
      explanation:
        "T chaqiruv paytida argumentdan aniqlanadi (inference). Kerak bo'lsa qo'lda ham berish mumkin.",
    },
    {
      question: "`<T extends { length: number }>` nima qiladi?",
      options: [
        "T ni faqat massiv bilan cheklaydi",
        "T ga length xossasini qo'shadi",
        "T da length bo'lishini talab qiladi",
        "T ni string ga aylantiradi",
      ],
      answerIndex: 2,
      explanation:
        "extends — bu constraint: T shu shaklga mos kelishi shart, aks holda kompilyator xato beradi.",
    },
    {
      question: "Qachon generic ishlatmaslik kerak?",
      options: [
        "Type parametr faqat bitta joyda uchraganda",
        "Funksiya massiv qaytarganda",
        "Kod TypeScript da yozilganda",
        "Funksiya ikkita argument olganda",
      ],
      answerIndex: 0,
      explanation:
        "Type parametr kamida ikki joyda bog'lanishi kerak. Aks holda u hech narsani bog'lamaydi — `unknown` aniqroq.",
    },
  ],
  prev: { id: "03-04", title: "Declaration merging" },
  next: { id: "04-02", title: "Generic constraints" },
};

const LESSON_CONTENT: LessonContent[] = [GENERICS];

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
    python: `def practice(value):\n    # ${topic}: kichik, tekshiriladigan funksiya\n    return value\n\nprint(practice("Kairo"))`,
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
          call: `practice("Kairo")`,
          expected: { value: "Kairo", learned: true },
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

/** Bosh sahifadagi "Continue learning" kartasi shu darsni ko'rsatadi. */
export const CURRENT_LESSON = GENERICS;

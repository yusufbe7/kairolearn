/**
 * Repoly AI — mock mentor.
 *
 * Backend hali yo'q, shuning uchun javoblar shu yerda yozilgan. Muhimi —
 * javob tuzilmasi: oddiy tushuntirish → texnik tushuntirish → kod →
 * hayotiy misol → amaliy topshiriq. Haqiqiy model ulanganda ham
 * shu tuzilma saqlanadi, faqat matn manbasi o'zgaradi.
 */
export interface MentorBlock {
  heading: string;
  body?: string;
  code?: string;
}

export interface MentorAnswer {
  intro: string;
  blocks: MentorBlock[];
}

export const MENTOR_ACTIONS = [
  "Tushuntirib ber",
  "Kodimni ko'rib chiq",
  "Savol tuzib ber",
  "Ishora ber",
  "O'quv reja tuz",
  "Zaif joylarimni top",
  "Test qil",
  "Xatoni tushuntir",
  "Loyiha taklif qil",
];

const CLOSURES: MentorAnswer = {
  intro:
    "Closure — funksiya o'zi yaratilgan joydagi o'zgaruvchilarni \"eslab qolishi\".",
  blocks: [
    {
      heading: "Oddiy tilda",
      body: "Funksiya ichida yana bir funksiya yozsangiz, ichkaridagi funksiya tashqaridagi o'zgaruvchilarga kira oladi. Tashqi funksiya tugab bo'lgandan keyin ham bu bog'lanish yo'qolmaydi. Xuddi ichki funksiya o'zi bilan kichik sumka olib yurgandek.",
    },
    {
      heading: "Texnik tushuntirish",
      body: "Funksiya yaratilganda unga [[Environment]] ichki xossasi orqali leksik muhitga havola biriktiriladi. Tashqi funksiya qaytgandan keyin ham shu muhitga havola bo'lgani uchun u xotirada saqlanib qoladi — garbage collector uni tozalamaydi.",
    },
    {
      heading: "Kod misoli",
      code: `function counter() {
  let count = 0;            // shu o'zgaruvchi "sumka" ichida qoladi
  return function () {
    count += 1;
    return count;
  };
}

const next = counter();
next(); // 1
next(); // 2 — count yo'qolmadi`,
    },
    {
      heading: "Hayotiy misol",
      body: 'Debounce, memoize, rate limiter — hammasi closure ustiga qurilgan. Har birida "funksiya chaqiruvlar orasida nimanidir eslab qolishi" kerak: taymer id, kesh, oxirgi vaqt.',
    },
    {
      heading: "Amaliy topshiriq",
      body: "`once(fn)` funksiyasini yozing: berilgan funksiyani faqat bir marta ishlatsin, keyingi chaqiruvlarda esa birinchi natijani qaytarsin. Closure siz bu masalani yechib bo'lmaydi.",
    },
  ],
};

const GENERICS: MentorAnswer = {
  intro: "Generics — turni funksiyaga argument kabi uzatish usuli.",
  blocks: [
    {
      heading: "Oddiy tilda",
      body: "Ba'zi funksiyalar har qanday tur bilan ishlaydi, lekin kirish va chiqish turi bir xil bo'lishi kerak. Generics aynan shu bog'lanishni saqlaydi: \"nima kirsa, shu chiqadi\".",
    },
    {
      heading: "Texnik tushuntirish",
      body: "<T> — type parametr. Chaqiruv paytida TypeScript uni argumentdan aniqlaydi (inference). `extends` bilan T ni kerakli shakl bilan cheklash mumkin.",
    },
    {
      heading: "Kod misoli",
      code: `function first<T>(items: T[]): T | undefined {
  return items[0];
}

first([1, 2, 3]);     // number | undefined
first(["a", "b"]);    // string | undefined`,
    },
    {
      heading: "Hayotiy misol",
      body: '`fetchJson<User>("/api/me")` — API javobining turini bitta joyda belgilaysiz va butun ilova shu turdan foydalanadi.',
    },
    {
      heading: "Amaliy topshiriq",
      body: "`pluck<T, K extends keyof T>(items: T[], key: K): T[K][]` funksiyasini yozing va `keyof` qanday ishlashini tekshiring.",
    },
  ],
};

const DEFAULT_ANSWER: MentorAnswer = {
  intro:
    "Savolingizni shu tuzilmada ko'rib chiqaman — sodda tushuntirishdan amaliyotgacha.",
  blocks: [
    {
      heading: "Oddiy tilda",
      body: "Avval tushunchani kundalik tilda tasvirlayman: nimaga kerak va qanday muammoni hal qiladi.",
    },
    {
      heading: "Texnik tushuntirish",
      body: "Keyin ichki mexanizmni ko'ramiz — nima aynan sodir bo'ladi va nega shunday ishlaydi.",
    },
    {
      heading: "Kod misoli",
      code: `// Har bir tushuntirish ishlaydigan kod bilan tugaydi.
// Kodni bu yerdan nusxalab, Practice sahifasida sinab ko'ring.`,
    },
    {
      heading: "Hayotiy misol",
      body: "Shu tushuncha sizning loyihalaringizda (Repoly, ScanList) qayerda uchrashini ko'rsataman.",
    },
    {
      heading: "Amaliy topshiriq",
      body: "Oxirida kichik topshiriq beraman — o'qish bilan tushunish orasidagi farqni faqat shu ko'rsatadi.",
    },
  ],
};

/** Savol matniga qarab tayyor javoblardan birini tanlaydi. */
export function answerFor(question: string): MentorAnswer {
  const q = question.toLowerCase();
  if (q.includes("closure")) return CLOSURES;
  if (q.includes("generic")) return GENERICS;
  return DEFAULT_ANSWER;
}

export const SUGGESTED_QUESTIONS = [
  "Explain JavaScript closures.",
  "Generics qachon ortiqcha bo'ladi?",
  "Menga TypeScript bo'yicha 3 ta savol ber",
  "Keyingi hafta uchun o'quv reja tuz",
];

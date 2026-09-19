import type { Note, Project } from "@/types/learn";

/** Haqiqiy loyihalar — o'rganish shular orqali sodir bo'ladi. */
export const PROJECTS: Project[] = [
  {
    slug: "scanlist",
    name: "ScanList",
    summary: "Barcode skaner PWA — do'kon inventarini telefon kamerasi bilan yuritish.",
    state: "deployed",
    progress: 92,
    difficulty: "intermediate",
    stack: ["Next.js", "TypeScript", "IndexedDB", "PWA"],
    skills: ["Offline-first", "Camera API", "Local storage modeli"],
    features: [
      { label: "Barcode skaner", done: true },
      { label: "Offline rejim", done: true },
      { label: "CSV eksport", done: true },
      { label: "Ko'p qurilma sinxronizatsiyasi", done: false },
    ],
  },
  {
    slug: "kairo",
    name: "Kairo",
    summary: "Ijtimoiy tarmoq boshqaruvi SaaS — post yaratish, rejalashtirish va tahlil.",
    state: "building",
    progress: 68,
    difficulty: "advanced",
    stack: ["Next.js", "Supabase", "Stripe", "Tailwind"],
    skills: ["Multi-tenant model", "OAuth integratsiyalar", "Navbat va cron"],
    features: [
      { label: "Post editor", done: true },
      { label: "Kalendar rejalashtirish", done: true },
      { label: "Analitika", done: true },
      { label: "Stripe billing", done: false },
      { label: "Jamoa rollari", done: false },
    ],
  },
  {
    slug: "ai-content-studio",
    name: "AI Content Studio",
    summary: "LLM yordamida kontent yaratish va brend ohangini saqlash vositasi.",
    state: "testing",
    progress: 54,
    difficulty: "advanced",
    stack: ["Next.js", "LLM API", "Postgres", "pgvector"],
    skills: ["Streaming javoblar", "Prompt dizayni", "Embeddings"],
    features: [
      { label: "Streaming generatsiya", done: true },
      { label: "Brend ohangi profili", done: true },
      { label: "Variant taqqoslash", done: false },
      { label: "Baholash paneli", done: false },
    ],
  },
  {
    slug: "student-ai",
    name: "StudentAI",
    summary: "O'quvchilar uchun AI yordamchi — savol berish, tushuntirish va test.",
    state: "planning",
    progress: 12,
    difficulty: "intermediate",
    stack: ["Next.js", "Python", "RAG", "Supabase"],
    skills: ["RAG pipeline", "Manba ko'rsatish", "Sessiya xotirasi"],
    features: [
      { label: "Hujjat yuklash", done: true },
      { label: "Savol-javob", done: false },
      { label: "Avtomatik test tuzish", done: false },
    ],
  },
  {
    slug: "developer-portfolio",
    name: "Developer Portfolio",
    summary: "Shaxsiy sayt — loyihalar, yozuvlar va aloqa bir joyda.",
    state: "completed",
    progress: 100,
    difficulty: "beginner",
    stack: ["Next.js", "Tailwind", "MDX"],
    skills: ["Statik generatsiya", "SEO", "Dizayn tizimi"],
    features: [
      { label: "Loyihalar sahifasi", done: true },
      { label: "Blog (MDX)", done: true },
      { label: "Aloqa formasi", done: true },
    ],
  },
];

export function findProject(slug: string) {
  return PROJECTS.find((p) => p.slug === slug);
}

/** Shaxsiy bilim bazasi — o'z so'zingiz bilan yozilgan yozuvlar. */
export const NOTES: Note[] = [
  {
    id: "event-loop",
    title: "JavaScript Event Loop",
    kind: "concept",
    tags: ["JavaScript", "Async"],
    updated: "2 kun oldin",
    body: [
      "JavaScript bitta oqimda ishlaydi. Uzoq davom etadigan ish (tarmoq so'rovi, taymer) brauzer API'siga topshiriladi va tugaganda callback navbatga qo'yiladi.",
      "Event loop bitta ish qiladi: call stack bo'shaganda navbatdan keyingi vazifani olib, stack ga qo'yadi. Microtask navbati (Promise) har doim macrotask (setTimeout) dan oldin bo'shatiladi.",
      "Shuning uchun `Promise.resolve().then(...)` `setTimeout(..., 0)` dan oldin ishlaydi — bu savol intervyularda deyarli har doim chiqadi.",
    ],
    snippet: {
      label: "Tartibni ko'rsatuvchi misol",
      language: "javascript",
      code: `console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");

// Natija: 1, 4, 3, 2`,
    },
    related: ["Microtask", "Call stack", "Promise"],
  },
  {
    id: "rsc",
    title: "Server komponent qachon kerak",
    kind: "note",
    tags: ["Next.js", "React"],
    updated: "5 kun oldin",
    body: [
      "Standart holat — server komponent. `\"use client\"` ni faqat interaktivlik (state, effekt, brauzer API) kerak bo'lganda qo'shaman.",
      "Amaliy qoida: klient komponentni daraxtning barg qismiga tushiring. Yuqorida turgan bitta `\"use client\"` butun ostidagi daraxtni klientga tortadi.",
    ],
    related: ["Streaming", "Keshlash"],
  },
  {
    id: "index-snippet",
    title: "Postgres indeks tanlash",
    kind: "cheatsheet",
    tags: ["PostgreSQL", "Performance"],
    updated: "1 hafta oldin",
    body: [
      "B-tree — teng va oraliq so'rovlar uchun (standart). GIN — massiv va JSONB ichidan qidirish uchun. Partial index — faqat ma'lum shartga mos qatorlar uchun, hajmni keskin kamaytiradi.",
      "Har bir indeks yozish tezligini pasaytiradi. Indeks qo'shishdan oldin `EXPLAIN ANALYZE` bilan haqiqiy muammoni tasdiqlayman.",
    ],
    snippet: {
      label: "Partial index",
      language: "sql",
      code: `CREATE INDEX posts_scheduled_idx
  ON posts (scheduled_at)
  WHERE status = 'scheduled';`,
    },
    related: ["EXPLAIN", "Query plan"],
  },
  {
    id: "use-effect-mistake",
    title: "useEffect ni state sinxronlash uchun ishlatish",
    kind: "mistake",
    tags: ["React"],
    updated: "1 hafta oldin",
    body: [
      "Xato: props dan state hisoblab, uni `useEffect` ichida yangilash. Bu ortiqcha render va tartibsiz holat keltiradi.",
      "To'g'risi: render paytida hisoblash. Agar qimmat bo'lsa — `useMemo`. Effekt faqat tashqi tizim bilan sinxronlash uchun.",
    ],
    snippet: {
      label: "Effekt o'rniga hisoblash",
      language: "typescript",
      code: `// Yomon
// useEffect(() => setFullName(first + " " + last), [first, last]);

// Yaxshi
const fullName = first + " " + last;`,
    },
    related: ["Derived state", "useMemo"],
  },
  {
    id: "fetch-wrapper",
    title: "Type-safe fetch o'rami",
    kind: "snippet",
    tags: ["TypeScript", "APIs"],
    updated: "3 kun oldin",
    body: ["Har bir so'rovda `res.ok` tekshiruvi va bitta xato formati — butun ilovada bir xil xatti-harakat beradi."],
    snippet: {
      label: "fetchJson",
      language: "typescript",
      code: `export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error("Request failed: " + res.status);
  return (await res.json()) as T;
}`,
    },
    related: ["Generics", "Error handling"],
  },
  {
    id: "rls-bookmark",
    title: "Supabase RLS qo'llanmasi",
    kind: "bookmark",
    tags: ["Supabase", "Security"],
    updated: "2 hafta oldin",
    body: ["Row Level Security siyosatlarini yozishda misollar to'plami. Ayniqsa workspace bo'yicha ajratish qismi foydali."],
    related: ["Auth", "Postgres"],
  },
  {
    id: "hydration-fix",
    title: "Hydration xatosini topish",
    kind: "solution",
    tags: ["Next.js", "React"],
    updated: "4 kun oldin",
    body: [
      "Sabab deyarli har doim bitta: server va klientda turlicha natija beruvchi kod — `Date.now()`, `Math.random()`, yoki `localStorage`.",
      "Yechim: bunday qiymatlarni `useEffect` ichida o'rnatish yoki serverdan tayyor qiymat sifatida uzatish.",
    ],
    related: ["SSR", "useEffect"],
  },
];

export function findNote(id: string) {
  return NOTES.find((n) => n.id === id);
}

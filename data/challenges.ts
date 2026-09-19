import type { Challenge } from "@/types/learn";

/**
 * Amaliyot masalalari.
 *
 * Har bir masala brauzerda haqiqiy ishlaydi: `tests` dagi chaqiruvlar
 * foydalanuvchi kodi ustida bajariladi va natija `expected` bilan solishtiriladi.
 * Shu sababli `starter` va `solution` oddiy JavaScript da yoziladi.
 */
export const CHALLENGE_CATEGORIES = [
  "JavaScript",
  "TypeScript",
  "React",
  "SQL",
  "Algorithms",
  "Backend",
  "APIs",
  "Python",
  "AI",
] as const;

export const CHALLENGES: Challenge[] = [
  {
    id: "debounce",
    title: "Build a debounce function",
    category: "JavaScript",
    difficulty: "medium",
    solved: false,
    functionName: "debounce",
    prompt:
      "`debounce(fn, wait)` funksiyasini yozing. U yangi funksiya qaytarsin: chaqiruvlar to'xtaganidan keyin `wait` millisekund o'tgach `fn` bir marta ishlasin. Oxirgi chaqiruvdagi argumentlar uzatilishi kerak.",
    examples: [
      { input: "const f = debounce(log, 100); f(1); f(2);", output: "100ms dan keyin faqat log(2) ishlaydi" },
    ],
    constraints: ["setTimeout / clearTimeout ishlating", "Oxirgi argumentlar saqlanishi kerak", "Tashqi kutubxona yo'q"],
    starter: `function debounce(fn, wait) {
  // Shu yerga yozing
}`,
    solution: `function debounce(fn, wait) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}`,
    hints: [
      "Qaytarilgan funksiya har chaqirilganda oldingi taymerni bekor qilishi kerak.",
      "Taymer identifikatorini closure ichida saqlang — shuning uchun u `return` dan tashqarida e'lon qilinadi.",
    ],
    tests: [
      { call: "typeof debounce(function () {}, 10)", expected: "function" },
      { call: "debounce(function () {}, 10).length", expected: 0 },
    ],
  },
  {
    id: "chunk",
    title: "Chunk an array",
    category: "JavaScript",
    difficulty: "easy",
    solved: true,
    functionName: "chunk",
    prompt: "`chunk(items, size)` — massivni `size` uzunlikdagi kichik massivlarga bo'ling. Oxirgi bo'lak qisqaroq bo'lishi mumkin.",
    examples: [
      { input: "chunk([1,2,3,4,5], 2)", output: "[[1,2],[3,4],[5]]" },
      { input: "chunk([], 3)", output: "[]" },
    ],
    constraints: ["size >= 1", "Asl massiv o'zgarmasin"],
    starter: `function chunk(items, size) {
  // Shu yerga yozing
}`,
    solution: `function chunk(items, size) {
  const result = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
}`,
    hints: ["`slice` asl massivni o'zgartirmaydi.", "Sikl qadamini 1 emas, `size` qiling."],
    tests: [
      { call: "chunk([1,2,3,4,5], 2)", expected: [[1, 2], [3, 4], [5]] },
      { call: "chunk([1,2,3], 3)", expected: [[1, 2, 3]] },
      { call: "chunk([], 3)", expected: [] },
    ],
  },
  {
    id: "group-by",
    title: "Group objects by key",
    category: "JavaScript",
    difficulty: "medium",
    solved: true,
    functionName: "groupBy",
    prompt: "`groupBy(items, key)` — obyektlar massivini berilgan kalit qiymati bo'yicha guruhlang.",
    examples: [
      { input: `groupBy([{t:"a"},{t:"b"},{t:"a"}], "t")`, output: `{ a: [{t:"a"},{t:"a"}], b: [{t:"b"}] }` },
    ],
    constraints: ["Natija oddiy obyekt bo'lsin", "Tartib asl massivdagidek saqlansin"],
    starter: `function groupBy(items, key) {
  // Shu yerga yozing
}`,
    solution: `function groupBy(items, key) {
  return items.reduce((acc, item) => {
    const group = item[key];
    (acc[group] = acc[group] || []).push(item);
    return acc;
  }, {});
}`,
    hints: ["`reduce` bilan yig'uvchi obyekt yurgizing.", "Kalit birinchi marta uchraganda bo'sh massiv yarating."],
    tests: [
      { call: `groupBy([{t:"a"},{t:"b"},{t:"a"}], "t")`, expected: { a: [{ t: "a" }, { t: "a" }], b: [{ t: "b" }] } },
      { call: `groupBy([], "t")`, expected: {} },
    ],
  },
  {
    id: "deep-get",
    title: "Safe deep property access",
    category: "TypeScript",
    difficulty: "medium",
    solved: false,
    functionName: "get",
    prompt: "`get(obj, path, fallback)` — `\"user.address.city\"` kabi yo'l bo'yicha qiymat oling. Yo'l uzilib qolsa `fallback` qaytaring.",
    examples: [
      { input: `get({a:{b:1}}, "a.b", 0)`, output: "1" },
      { input: `get({}, "a.b", 0)`, output: "0" },
    ],
    constraints: ["Xato tashlamasin", "path nuqta bilan ajratiladi"],
    starter: `function get(obj, path, fallback) {
  // Shu yerga yozing
}`,
    solution: `function get(obj, path, fallback) {
  const value = path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
  return value === undefined ? fallback : value;
}`,
    hints: ["`path.split(\".\")` bilan kalitlar ro'yxatini oling.", "`acc == null` tekshiruvi null va undefined ni birga ushlaydi."],
    tests: [
      { call: `get({a:{b:1}}, "a.b", 0)`, expected: 1 },
      { call: `get({}, "a.b", 0)`, expected: 0 },
      { call: `get({a:{b:{c:"x"}}}, "a.b.c", null)`, expected: "x" },
    ],
  },
  {
    id: "unique",
    title: "Unique values in order",
    category: "Algorithms",
    difficulty: "easy",
    solved: true,
    functionName: "unique",
    prompt: "`unique(items)` — takrorlanuvchi qiymatlarni olib tashlang, birinchi uchrash tartibi saqlansin.",
    examples: [{ input: "unique([1,2,2,3,1])", output: "[1,2,3]" }],
    constraints: ["O(n) bo'lsin", "Asl massiv o'zgarmasin"],
    starter: `function unique(items) {
  // Shu yerga yozing
}`,
    solution: `function unique(items) {
  return [...new Set(items)];
}`,
    hints: ["`Set` tartibni saqlaydi.", "Spread operatori Set ni massivga aylantiradi."],
    tests: [
      { call: "unique([1,2,2,3,1])", expected: [1, 2, 3] },
      { call: `unique(["a","a"])`, expected: ["a"] },
      { call: "unique([])", expected: [] },
    ],
  },
  {
    id: "flatten",
    title: "Flatten a nested array",
    category: "Algorithms",
    difficulty: "medium",
    solved: false,
    functionName: "flatten",
    prompt: "`flatten(items)` — ichma-ich joylashgan massivlarni bitta tekis massivga aylantiring.",
    examples: [{ input: "flatten([1,[2,[3,[4]]]])", output: "[1,2,3,4]" }],
    constraints: ["Rekursiya yoki stack ishlating", "flat() dan foydalanmang"],
    starter: `function flatten(items) {
  // Shu yerga yozing
}`,
    solution: `function flatten(items) {
  const result = [];
  for (const item of items) {
    if (Array.isArray(item)) result.push(...flatten(item));
    else result.push(item);
  }
  return result;
}`,
    hints: ["`Array.isArray` bilan tekshiring.", "Rekursiv chaqiruv natijasini `push(...)` bilan qo'shing."],
    tests: [
      { call: "flatten([1,[2,[3,[4]]]])", expected: [1, 2, 3, 4] },
      { call: "flatten([])", expected: [] },
      { call: "flatten([[1],[2],[3]])", expected: [1, 2, 3] },
    ],
  },
  {
    id: "retry",
    title: "Retry with backoff",
    category: "Backend",
    difficulty: "hard",
    solved: false,
    functionName: "delayFor",
    prompt:
      "Qayta urinishlar orasidagi kutish vaqtini hisoblovchi `delayFor(attempt, base)` yozing: eksponensial o'sish — `base * 2^attempt`. Birinchi urinish (0) uchun `base`.",
    examples: [
      { input: "delayFor(0, 100)", output: "100" },
      { input: "delayFor(3, 100)", output: "800" },
    ],
    constraints: ["Butun son qaytaring", "attempt >= 0"],
    starter: `function delayFor(attempt, base) {
  // Shu yerga yozing
}`,
    solution: `function delayFor(attempt, base) {
  return base * Math.pow(2, attempt);
}`,
    hints: ["`Math.pow(2, attempt)` yoki `2 ** attempt`.", "attempt 0 bo'lganda 2^0 = 1."],
    tests: [
      { call: "delayFor(0, 100)", expected: 100 },
      { call: "delayFor(3, 100)", expected: 800 },
      { call: "delayFor(5, 50)", expected: 1600 },
    ],
  },
  {
    id: "paginate",
    title: "Build pagination metadata",
    category: "APIs",
    difficulty: "easy",
    solved: false,
    functionName: "paginate",
    prompt:
      "`paginate(total, page, perPage)` — `{ page, perPage, totalPages, hasNext, hasPrev }` obyektini qaytaring.",
    examples: [{ input: "paginate(95, 2, 20)", output: "{ page: 2, perPage: 20, totalPages: 5, hasNext: true, hasPrev: true }" }],
    constraints: ["totalPages yuqoriga yaxlitlansin", "page 1 dan boshlanadi"],
    starter: `function paginate(total, page, perPage) {
  // Shu yerga yozing
}`,
    solution: `function paginate(total, page, perPage) {
  const totalPages = Math.ceil(total / perPage);
  return {
    page,
    perPage,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}`,
    hints: ["`Math.ceil` yuqoriga yaxlitlaydi.", "hasNext — joriy sahifa oxirgisidan kichik bo'lsa."],
    tests: [
      { call: "paginate(95, 2, 20)", expected: { page: 2, perPage: 20, totalPages: 5, hasNext: true, hasPrev: true } },
      { call: "paginate(10, 1, 20)", expected: { page: 1, perPage: 20, totalPages: 1, hasNext: false, hasPrev: false } },
    ],
  },
  {
    id: "token-estimate",
    title: "Estimate token cost",
    category: "AI",
    difficulty: "easy",
    solved: false,
    functionName: "estimateCost",
    prompt:
      "`estimateCost(tokens, pricePerMillion)` — token soni va million tokenga narx bo'yicha xarajatni hisoblang. Natija 4 xonagacha yaxlitlansin.",
    examples: [{ input: "estimateCost(250000, 3)", output: "0.75" }],
    constraints: ["Natija son bo'lsin", "4 xonagacha yaxlitlang"],
    starter: `function estimateCost(tokens, pricePerMillion) {
  // Shu yerga yozing
}`,
    solution: `function estimateCost(tokens, pricePerMillion) {
  return Number(((tokens / 1000000) * pricePerMillion).toFixed(4));
}`,
    hints: ["Avval tokenlarni millionga bo'ling.", "`toFixed` string qaytaradi — `Number()` bilan o'rang."],
    tests: [
      { call: "estimateCost(250000, 3)", expected: 0.75 },
      { call: "estimateCost(1000000, 15)", expected: 15 },
      { call: "estimateCost(0, 3)", expected: 0 },
    ],
  },
  {
    id: "camel-case",
    title: "Convert snake_case to camelCase",
    category: "JavaScript",
    difficulty: "easy",
    solved: true,
    functionName: "toCamel",
    prompt: "`toCamel(text)` — `user_first_name` ni `userFirstName` ga aylantiring.",
    examples: [{ input: `toCamel("user_first_name")`, output: `"userFirstName"` }],
    constraints: ["Birinchi harf kichik qolsin", "Ketma-ket pastki chiziq bo'lmaydi"],
    starter: `function toCamel(text) {
  // Shu yerga yozing
}`,
    solution: `function toCamel(text) {
  return text.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase());
}`,
    hints: ["`replace` ga funksiya berish mumkin.", "Regex guruhi (`[a-z]`) katta harfga aylantiriladi."],
    tests: [
      { call: `toCamel("user_first_name")`, expected: "userFirstName" },
      { call: `toCamel("id")`, expected: "id" },
    ],
  },
  {
    id: "memo",
    title: "Memoize a pure function",
    category: "React",
    difficulty: "medium",
    solved: false,
    functionName: "memoize",
    prompt: "`memoize(fn)` — bir xil argumentlar uchun natijani keshlab qaytaradigan o'ram yozing.",
    examples: [{ input: "const f = memoize(slowSquare); f(4); f(4);", output: "Ikkinchi chaqiruv keshdan keladi" }],
    constraints: ["Kalit sifatida JSON.stringify ishlatish mumkin", "Map yoki oddiy obyekt"],
    starter: `function memoize(fn) {
  // Shu yerga yozing
}`,
    solution: `function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, fn.apply(this, args));
    return cache.get(key);
  };
}`,
    hints: ["Kesh closure ichida yashaydi.", "`cache.has(key)` tekshiruvi `undefined` natijalarni ham to'g'ri saqlaydi."],
    tests: [
      { call: "memoize(function (n) { return n * 2; })(21)", expected: 42 },
      { call: "typeof memoize(function () {})", expected: "function" },
    ],
  },
  {
    id: "top-n",
    title: "Top N by score",
    category: "SQL",
    difficulty: "medium",
    solved: false,
    functionName: "topN",
    prompt: "`topN(rows, n)` — `score` bo'yicha kamayish tartibida birinchi `n` ta qatorni qaytaring.",
    examples: [{ input: "topN([{score:1},{score:9}], 1)", output: "[{score:9}]" }],
    constraints: ["Asl massiv o'zgarmasin", "n massiv uzunligidan katta bo'lishi mumkin"],
    starter: `function topN(rows, n) {
  // Shu yerga yozing
}`,
    solution: `function topN(rows, n) {
  return [...rows].sort((a, b) => b.score - a.score).slice(0, n);
}`,
    hints: ["`sort` asl massivni o'zgartiradi — avval nusxa oling.", "`slice` n dan katta bo'lsa ham xato bermaydi."],
    tests: [
      { call: "topN([{score:1},{score:9},{score:5}], 2)", expected: [{ score: 9 }, { score: 5 }] },
      { call: "topN([{score:1}], 5)", expected: [{ score: 1 }] },
    ],
  },
];

export function findChallenge(id: string) {
  return CHALLENGES.find((c) => c.id === id);
}

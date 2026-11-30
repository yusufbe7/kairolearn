import { defineCourse } from "./define";

export const NODE_TYPESCRIPT = defineCourse({
  slug: "node-typescript",
  title: "Node.js va TypeScript asoslari",
  subtitle: "Backend poydevori: event loop, async kod, modullar, turlar va HTTP qanday ishlashi.",
  difficulty: "beginner",
  hours: 60,
  projectCount: 1,
  tags: ["Node.js", "TypeScript", "HTTP"],
  resources: [
    { label: "Node.js rasmiy hujjatlari", url: "https://nodejs.org/docs/latest/api/" },
    { label: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html" },
    { label: "MDN — HTTP", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP" },
  ],
  sections: [
    {
      title: "Node.js runtime",
      difficulty: "beginner",
      lessons: [
        {
          title: "Event loop: Node.js kodni qanday bajaradi",
          minutes: 18,
          kind: "theory",
          hook: "Node.js bitta thread'da minglab so'rovga xizmat qiladi. Buning siri event loop, uni tushunmasangiz server sekinlashganini sezmay qolasiz.",
          theory: [
            {
              heading: "Bitta oshpaz, ko'p buyurtma",
              body: [
                "Restoranni tasavvur qiling: bitta oshpaz bor, lekin u go'sht qovurilishini kutib turmaydi. Pechka ishlayotganda salat kesadi, keyin go'shtga qaytadi. Node.js ham shunday: JavaScript kodi **bitta thread**'da ishlaydi, fayl o'qish, tarmoq yoki baza so'rovini esa operatsion tizimga (libuv) topshiradi va javobni kutib o'tirmaydi.",
                "Javob tayyor bo'lganda callback **navbatga** qo'yiladi. Event loop navbatni aylanib chiqadi va call stack bo'sh bo'lganda keyingi callback'ni bajaradi. Shuning uchun Node.js I/O ko'p bo'lgan ishlarda (API, chat, proxy) juda samarali.",
              ],
            },
            {
              heading: "Sinxron kod, microtask va macrotask",
              body: [
                "Bajarilish tartibi qat'iy: avval joriy **sinxron kod** to'liq tugaydi. Keyin **microtask** navbati to'liq bo'shatiladi: `Promise.then`, `await` dan keyingi qism, `queueMicrotask`. Shundan keyingina **macrotask**'lar ishlaydi: `setTimeout`, `setImmediate`, I/O callback'lari.",
                "Node.js'da `process.nextTick` microtask'lardan ham oldin ishlaydi. Amalda buni kamdan-kam ishlatasiz, lekin intervyuda ko'p so'raladi.",
              ],
            },
            {
              heading: "Event loop'ni bloklash — eng qimmat xato",
              body: [
                "Agar bitta so'rov ichida 2 soniya davom etadigan sinxron hisob (katta JSON'ni parse qilish, `bcrypt.hashSync`, og'ir sikl) bajarsangiz, shu 2 soniya davomida **boshqa hech bir foydalanuvchi** javob olmaydi. Server ishlayapti, lekin qotib qolgandek ko'rinadi.",
                "Yechimlar: async API'lardan foydalanish (`fs.promises`, `bcrypt.hash`), og'ir hisobni `worker_threads`'ga yoki alohida servisga (navbat orqali) chiqarish, katta ma'lumotni stream bilan bo'lib ishlash.",
              ],
            },
          ],
          samples: [
            {
              label: "Bajarilish tartibini taxmin qiling",
              language: "javascript",
              code: `console.log("1: sync");

setTimeout(() => console.log("5: macrotask (setTimeout)"), 0);

Promise.resolve().then(() => console.log("3: microtask (then)"));

process.nextTick(() => console.log("2: nextTick"));

(async () => {
  await null;
  console.log("4: await'dan keyin — bu ham microtask");
})();

// Natija: 1, 2, 3, 4, 5`,
            },
            {
              label: "Event loop'ni bloklash va to'g'ri variant",
              language: "javascript",
              code: `import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";

// Yomon: fayl o'qilguncha butun server to'xtaydi
app.get("/report-bad", (req, res) => {
  const data = readFileSync("big-report.json", "utf8");
  res.send(data);
});

// Yaxshi: o'qish OS'ga topshiriladi, server boshqa so'rovlarga javob beradi
app.get("/report", async (req, res) => {
  const data = await readFile("big-report.json", "utf8");
  res.send(data);
});`,
            },
          ],
          keyConcepts: [
            { term: "Call stack", meaning: "Hozir bajarilayotgan funksiyalar ro'yxati. U bo'shamaguncha event loop keyingi vazifaga o'tmaydi." },
            { term: "Microtask", meaning: "Promise callback'lari. Har bir macrotask'dan keyin navbat to'liq bo'shatiladi." },
            { term: "Macrotask", meaning: "setTimeout, setImmediate, I/O callback. Event loop har aylanishda bittadan oladi." },
            { term: "libuv", meaning: "Node.js ichidagi C kutubxonasi: I/O ni OS'ga topshiradi va thread pool'ni boshqaradi." },
          ],
          mistakes: [
            { wrong: "setTimeout(fn, 0) darhol ishlaydi deb o'ylash", why: "U eng erta keyingi macrotask fazasida ishlaydi, ya'ni barcha sinxron kod va microtask'lardan keyin." },
            { wrong: "Request handler ichida readFileSync yoki og'ir sikl", why: "Bitta thread band bo'ladi va boshqa barcha foydalanuvchilar kutadi." },
            { wrong: "Node.js ko'p thread'li, shuning uchun CPU ishini ham tez qiladi", why: "JavaScript kodi bitta thread'da. CPU-og'ir ish uchun worker_threads yoki alohida servis kerak." },
          ],
          realWorld: [
            "API serverda p99 kechikish birdan oshsa, birinchi tekshiriladigan narsa: event loop lag (masalan, `perf_hooks.monitorEventLoopDelay`).",
            "Rasm siqish, PDF yaratish kabi og'ir ishlar odatda navbatga (RabbitMQ/BullMQ) qo'yilib, alohida worker'da bajariladi.",
            "Intervyularda \"bu kod qanday tartibda chiqadi?\" degan savol deyarli har doim beriladi.",
          ],
          challenge: {
            prompt: "eventLoopOrder(tasks) funksiyasini yozing. Har bir task { name, type } ko'rinishida, type esa \"sync\", \"micro\" yoki \"macro\". Event loop tartibida task nomlarini qaytaring: avval barcha sync, keyin micro, keyin macro. Har bir guruh ichida asl tartib saqlansin.",
            starter: `function eventLoopOrder(tasks) {
  // Yechimingiz
}`,
            solution: `function eventLoopOrder(tasks) {
  const rank = { sync: 0, micro: 1, macro: 2 };
  return tasks
    .map((t, i) => ({ ...t, i }))
    .sort((a, b) => rank[a.type] - rank[b.type] || a.i - b.i)
    .map((t) => t.name);
}`,
            tests: [
              { call: `eventLoopOrder([{name:"timeout",type:"macro"},{name:"log",type:"sync"},{name:"then",type:"micro"}])`, expected: ["log", "then", "timeout"] },
              { call: `eventLoopOrder([{name:"a",type:"micro"},{name:"b",type:"micro"},{name:"c",type:"sync"}])`, expected: ["c", "a", "b"] },
              { call: `eventLoopOrder([])`, expected: [] },
            ],
          },
          quiz: [
            {
              question: "Promise.then va setTimeout(fn, 0) dan qaysi biri oldin ishlaydi?",
              options: ["setTimeout", "Promise.then", "Tasodifiy", "Ikkalasi bir vaqtda"],
              answerIndex: 1,
              explanation: "Promise callback'i microtask. Microtask navbati har doim keyingi macrotask'dan oldin to'liq bo'shatiladi.",
            },
            {
              question: "Handler ichida 3 soniyalik sinxron sikl nimaga olib keladi?",
              options: ["Faqat shu so'rov sekinlashadi", "Barcha foydalanuvchilar 3 soniya kutadi", "Node.js uni avtomatik boshqa thread'ga o'tkazadi", "Hech narsa"],
              answerIndex: 1,
              explanation: "JavaScript bitta thread'da ishlaydi. Sikl tugamaguncha event loop boshqa callback'larni bajara olmaydi.",
            },
            {
              question: "CPU-og'ir ish uchun to'g'ri yechim qaysi?",
              options: ["setTimeout bilan o'rash", "async so'zini qo'shish", "worker_threads yoki alohida worker servis", "console.log'larni olib tashlash"],
              answerIndex: 2,
              explanation: "async so'zi kodni boshqa thread'ga o'tkazmaydi. Haqiqiy parallellik uchun worker kerak.",
            },
          ],
        },
        {
          title: "Promise, async/await va xatolarni boshqarish",
          minutes: 20,
          kind: "practice",
          hook: "Backend kodining 80% i kutish: baza, tashqi API, fayl. Async kodni to'g'ri yozish tezlik va barqarorlikni belgilaydi.",
          theory: [
            {
              heading: "Promise — kelajakdagi natija uchun kvitansiya",
              body: [
                "Promise uch holatdan birida bo'ladi: `pending` (kutilmoqda), `fulfilled` (natija bor) yoki `rejected` (xato). U bir marta hal bo'ladi va boshqa o'zgarmaydi.",
                "`async/await` Promise ustidagi qulay sintaksis: `await` Promise hal bo'lguncha **shu funksiyani** to'xtatib turadi, lekin butun serverni emas. Xato bo'lsa, u oddiy `throw` kabi `try/catch` bilan ushlanadi.",
              ],
            },
            {
              heading: "Ketma-ket yoki parallel",
              body: [
                "Bir-biriga bog'liq bo'lmagan so'rovlarni ketma-ket `await` qilish keng tarqalgan xato: 3 ta 200 ms so'rov 600 ms oladi. `Promise.all` bilan parallel ishga tushirsangiz, taxminan 200 ms bo'ladi.",
                "`Promise.all` bitta xatoda darhol reject bo'ladi. Barcha natijani (muvaffaqiyatli ham, xato ham) olish kerak bo'lsa, `Promise.allSettled` ishlating. Eng tez javob kerak bo'lsa `Promise.race` yoki `Promise.any`.",
              ],
            },
            {
              heading: "Xatoni yo'qotmaslik",
              body: [
                "`await` siz chaqirilgan Promise xatosi hech kim ushlamaydigan **unhandled rejection**'ga aylanadi. Node.js'ning yangi versiyalari bunda jarayonni to'xtatadi. Har bir Promise yo `await` qilinsin, yo `.catch` bilan tugasin.",
                "Xatoni ushlab, hech narsa qilmasdan yutib yuborish (`catch {}`) undan ham yomon: muammo bor, lekin hech kim bilmaydi. Ushlagan joyingizda yo xatoni qayta ishlang, yo kontekst qo'shib qayta `throw` qiling.",
              ],
            },
          ],
          samples: [
            {
              label: "Ketma-ket va parallel",
              language: "typescript",
              code: `// Sekin: ~600 ms
const user = await getUser(id);
const orders = await getOrders(id);
const stats = await getStats(id);

// Tez: ~200 ms — uchalasi bir vaqtda ketadi
const [user2, orders2, stats2] = await Promise.all([
  getUser(id),
  getOrders(id),
  getStats(id),
]);`,
            },
            {
              label: "allSettled: qisman xatoga chidamli",
              language: "typescript",
              code: `const results = await Promise.allSettled(
  userIds.map((id) => sendEmail(id)),
);

const failed = results.filter((r) => r.status === "rejected");
logger.warn({ failed: failed.length }, "Ba'zi email'lar yuborilmadi");`,
            },
            {
              label: "Xatoga kontekst qo'shish",
              language: "typescript",
              code: `async function chargeOrder(orderId: string) {
  try {
    return await payments.charge(orderId);
  } catch (error) {
    // Asl xatoni yo'qotmaymiz: cause orqali bog'laymiz
    throw new Error(\`Order \${orderId} uchun to'lov o'tmadi\`, { cause: error });
  }
}`,
            },
          ],
          keyConcepts: [
            { term: "Promise.all", meaning: "Hammasi muvaffaqiyatli bo'lsa natijalar massivi; bittasi xato bo'lsa darhol reject." },
            { term: "Promise.allSettled", meaning: "Har birining holati va natijasi/xatosi. Hech qachon reject bo'lmaydi." },
            { term: "Unhandled rejection", meaning: "Hech kim ushlamagan Promise xatosi. Production'da jarayonni yiqitishi mumkin." },
            { term: "Error cause", meaning: "new Error(msg, { cause }) — yangi xatoga asl sababni bog'lash." },
          ],
          mistakes: [
            { wrong: "for (const id of ids) { await save(id) } — har doim", why: "Bog'liq bo'lmagan ishlar ketma-ket bajariladi. Promise.all yoki cheklangan parallellik ishlating." },
            { wrong: "items.forEach(async (x) => await save(x))", why: "forEach Promise'larni kutmaydi. Funksiya ish tugamasdan qaytadi va xatolar yo'qoladi." },
            { wrong: "catch (e) {} — bo'sh catch", why: "Xato izsiz yo'qoladi. Kamida log yozing yoki qayta throw qiling." },
          ],
          realWorld: [
            "Dashboard API bir nechta servisdan ma'lumot yig'ganda Promise.all javob vaqtini bir necha barobar qisqartiradi.",
            "Ommaviy email yoki push yuborishda allSettled bilan qaysilari o'tmaganini aniqlab, qayta urinishga qo'yiladi.",
            "10 000 ta element uchun Promise.all bazani bo'g'ib qo'yadi, shuning uchun p-limit kabi parallellikni cheklovchi vositalar ishlatiladi.",
          ],
          challenge: {
            prompt: "summarizeSettled(results) funksiyasini yozing. U Promise.allSettled natijasini oladi va { ok: [qiymatlar], failed: xatolar_soni, reasons: [xato xabarlari] } qaytaradi. reason — Error obyekt, undan message olinadi.",
            starter: `function summarizeSettled(results) {
  // Yechimingiz
}`,
            solution: `function summarizeSettled(results) {
  const ok = [];
  const reasons = [];
  for (const r of results) {
    if (r.status === "fulfilled") ok.push(r.value);
    else reasons.push(r.reason instanceof Error ? r.reason.message : String(r.reason));
  }
  return { ok, failed: reasons.length, reasons };
}`,
            tests: [
              { call: `summarizeSettled([{status:"fulfilled",value:1},{status:"rejected",reason:new Error("timeout")},{status:"fulfilled",value:3}])`, expected: { ok: [1, 3], failed: 1, reasons: ["timeout"] } },
              { call: `summarizeSettled([])`, expected: { ok: [], failed: 0, reasons: [] } },
              { call: `summarizeSettled([{status:"rejected",reason:"bad"}])`, expected: { ok: [], failed: 1, reasons: ["bad"] } },
            ],
          },
          quiz: [
            {
              question: "Bir-biriga bog'liq bo'lmagan 3 ta so'rovni eng tez qanday bajarasiz?",
              options: ["Ketma-ket await", "Promise.all", "setTimeout ichida", "forEach(async)"],
              answerIndex: 1,
              explanation: "Promise.all uchala so'rovni bir vaqtda boshlaydi, umumiy vaqt eng sekin so'rovga teng bo'ladi.",
            },
            {
              question: "Bitta xato bo'lsa ham barcha natijani olish uchun nima ishlatiladi?",
              options: ["Promise.race", "Promise.all", "Promise.allSettled", "Promise.resolve"],
              answerIndex: 2,
              explanation: "allSettled har bir Promise holatini qaytaradi va o'zi hech qachon reject bo'lmaydi.",
            },
            {
              question: "items.forEach(async ...) ning muammosi nima?",
              options: ["Sintaksis xato", "forEach Promise'larni kutmaydi", "Juda sekin", "Faqat brauzerda ishlaydi"],
              answerIndex: 1,
              explanation: "forEach callback qaytargan Promise'ni e'tiborsiz qoldiradi. for...of + await yoki Promise.all ishlating.",
            },
          ],
        },
        {
          title: "Modullar, npm va loyiha tuzilmasi",
          minutes: 15,
          kind: "theory",
          hook: "package.json va lock fayl noto'g'ri ishlatilsa, \"mening kompyuterimda ishlaydi\" muammosi boshlanadi.",
          theory: [
            {
              heading: "CommonJS va ES Modules",
              body: [
                "Node.js'da ikki modul tizimi bor: eski **CommonJS** (`require`, `module.exports`) va zamonaviy **ES Modules** (`import`, `export`). Yangi loyihalarda ESM ishlatiladi, NestJS esa TypeScript orqali kompilyatsiya qilib, odatda CommonJS chiqaradi.",
                "Asosiy farq: ESM statik, ya'ni importlar kod ishlamasdan oldin ma'lum bo'ladi. Shu tufayli tree-shaking va top-level `await` ishlaydi. `package.json` dagi `\"type\": \"module\"` loyihani ESM rejimiga o'tkazadi.",
              ],
            },
            {
              heading: "package.json, semver va lock fayl",
              body: [
                "Versiya `MAJOR.MINOR.PATCH` ko'rinishida (semver): MAJOR — API buzilishi, MINOR — yangi imkoniyat, PATCH — tuzatish. `^1.4.2` degani: 1.x.x ichida 1.4.2 dan yuqori istalgan versiya. `~1.4.2` esa faqat 1.4.x.",
                "`package-lock.json` aniq o'rnatilgan versiyalarni qayd etadi. U **albatta git'ga** qo'shiladi. CI va Docker'da `npm install` emas, `npm ci` ishlatiladi: u lock faylga qat'iy amal qiladi va tezroq.",
              ],
            },
            {
              heading: "Backend loyiha tuzilmasi",
              body: [
                "Fayllarni turiga qarab (`controllers/`, `services/`) emas, **domen bo'yicha** (`users/`, `orders/`, `payments/`) guruhlash katta loyihada tushunishni osonlashtiradi. NestJS ham aynan shunday modul tuzilmasini taklif qiladi.",
                "`dependencies` — production'da kerak paketlar, `devDependencies` — faqat ishlab chiqishda (typescript, jest, eslint). Production image'ga devDependencies tushmasligi kerak.",
              ],
            },
          ],
          samples: [
            {
              label: "CommonJS va ESM",
              language: "javascript",
              code: `// CommonJS
const { hash } = require("bcrypt");
module.exports = { register };

// ES Modules
import { hash } from "bcrypt";
export async function register() {}`,
            },
            {
              label: "Backend uchun package.json",
              language: "json",
              code: `{
  "name": "orders-service",
  "engines": { "node": ">=20" },
  "scripts": {
    "build": "nest build",
    "start:prod": "node dist/main.js",
    "test": "jest",
    "lint": "eslint ."
  },
  "dependencies": { "@nestjs/core": "^10.3.0" },
  "devDependencies": { "typescript": "~5.4.0", "jest": "^29.7.0" }
}`,
            },
            {
              label: "Domen bo'yicha tuzilma",
              language: "text",
              code: `src/
  users/
    users.module.ts
    users.controller.ts
    users.service.ts
    dto/create-user.dto.ts
  orders/
    orders.module.ts
    ...
  common/        # umumiy guard, filter, util
  main.ts`,
            },
          ],
          keyConcepts: [
            { term: "Semver", meaning: "MAJOR.MINOR.PATCH. MAJOR o'zgarsa, kodingiz buzilishi mumkin." },
            { term: "^ (caret)", meaning: "^1.4.2 → >=1.4.2 va <2.0.0." },
            { term: "npm ci", meaning: "Lock faylga qat'iy amal qilib, toza o'rnatish. CI va Docker uchun." },
            { term: "devDependencies", meaning: "Faqat ishlab chiqish va build uchun kerak paketlar." },
          ],
          mistakes: [
            { wrong: "package-lock.json'ni .gitignore'ga qo'shish", why: "Har bir muhitda turli versiyalar o'rnatiladi va xatolar takrorlanmaydi." },
            { wrong: "Docker'da npm install", why: "Lock fayl yangilanishi mumkin. npm ci aniq va takrorlanadigan natija beradi." },
            { wrong: "Hamma paketni dependencies'ga qo'yish", why: "Production image kattalashadi va hujum yuzasi kengayadi." },
          ],
          realWorld: [
            "Dependabot yoki Renovate PATCH/MINOR yangilanishlarni avtomatik PR qiladi, MAJOR'ni esa qo'lda ko'rib chiqasiz.",
            "`npm audit` va `npm outdated` CI'da xavfsizlik zaifliklarini topish uchun ishlatiladi.",
            "Monorepo'larda (Nx, Turborepo) bir nechta servis umumiy paketlarni workspace orqali bo'lishadi.",
          ],
          challenge: {
            prompt: "satisfiesCaret(version, range) funksiyasini yozing. range har doim \"^X.Y.Z\" ko'rinishida. Agar X > 0 bo'lsa, MAJOR teng va versiya range'dan kichik bo'lmasligi kerak. Agar X === 0 bo'lsa, MAJOR va MINOR ikkalasi teng bo'lishi shart (semver qoidasi).",
            starter: `function satisfiesCaret(version, range) {
  // Yechimingiz
}`,
            solution: `function satisfiesCaret(version, range) {
  const [a1, b1, c1] = version.split(".").map(Number);
  const [a2, b2, c2] = range.slice(1).split(".").map(Number);
  if (a1 !== a2) return false;
  if (a2 === 0 && b1 !== b2) return false;
  if (b1 !== b2) return b1 > b2;
  return c1 >= c2;
}`,
            tests: [
              { call: `satisfiesCaret("1.5.0", "^1.4.2")`, expected: true },
              { call: `satisfiesCaret("2.0.0", "^1.4.2")`, expected: false },
              { call: `satisfiesCaret("1.4.1", "^1.4.2")`, expected: false },
              { call: `satisfiesCaret("0.3.9", "^0.3.1")`, expected: true },
              { call: `satisfiesCaret("0.4.0", "^0.3.1")`, expected: false },
            ],
          },
          quiz: [
            {
              question: "^2.1.0 qaysi versiyani qabul qilmaydi?",
              options: ["2.1.5", "2.9.0", "3.0.0", "2.1.0"],
              answerIndex: 2,
              explanation: "Caret MAJOR versiyani o'zgartirmaydi: >=2.1.0 va <3.0.0.",
            },
            {
              question: "CI'da qaysi buyruq ishlatiladi?",
              options: ["npm install", "npm ci", "npm update", "npm audit fix --force"],
              answerIndex: 1,
              explanation: "npm ci lock faylga qat'iy amal qiladi va node_modules'ni noldan o'rnatadi.",
            },
            {
              question: "jest qayerga yoziladi?",
              options: ["dependencies", "devDependencies", "peerDependencies", "scripts"],
              answerIndex: 1,
              explanation: "Testlar production'da ishlamaydi, shuning uchun test vositalari devDependencies'da turadi.",
            },
          ],
        },
      ],
    },
    {
      title: "TypeScript backend uchun",
      difficulty: "beginner",
      lessons: [
        {
          title: "Turlar, interface va union: backend modellari",
          minutes: 18,
          kind: "theory",
          hook: "Yaxshi turlar noto'g'ri holatni yozishning o'zini imkonsiz qiladi. Bu bug'larni production'ga yetmasdan to'xtatadi.",
          theory: [
            {
              heading: "Nima uchun backend'da TypeScript",
              body: [
                "Backend'da ma'lumot ko'p qatlamdan o'tadi: request → DTO → service → baza → javob. Har bir o'tishda maydon nomi yoki turi adashishi mumkin. TypeScript bu xatolarni **kompilyatsiya vaqtida** ko'rsatadi, refactoring'ni xavfsiz qiladi va IDE'da avtomatik to'ldirishni beradi.",
                "`tsconfig.json`da `\"strict\": true` doim yoqilgan bo'lsin. U `null` va `undefined`ni alohida tekshiradi (`strictNullChecks`) va yashirin `any`ni taqiqlaydi.",
              ],
            },
            {
              heading: "interface, type va union",
              body: [
                "`interface` obyekt shaklini tasvirlaydi va kengaytirilishi mumkin (`extends`). `type` esa har qanday turga nom beradi: union, tuple, funksiya. Obyektlar uchun ikkalasi ham ishlaydi, loyihada bittasini tanlab, izchil ishlating.",
                "**Union** (`A | B`) qiymat bir nechta shakldan biri ekanini bildiradi. Eng kuchli usul **discriminated union**: har bir variantda umumiy `type` yoki `status` maydoni bo'ladi va TypeScript `switch` ichida qaysi variant ekanini o'zi aniqlaydi (narrowing).",
              ],
            },
            {
              heading: "Noto'g'ri holatlarni imkonsiz qilish",
              body: [
                "`{ status: string; paidAt?: Date; error?: string }` modeli `status: \"paid\"` va `paidAt` yo'q holatga ruxsat beradi. Discriminated union bilan `paid` holatida `paidAt` majburiy, `failed` holatida esa `error` majburiy bo'ladi.",
                "`switch` oxirida `never` tekshiruvi (exhaustive check) yangi holat qo'shilganda uni hamma joyda qayta ishlashni unutmaslikni kafolatlaydi.",
              ],
            },
          ],
          samples: [
            {
              label: "Asosiy turlar",
              language: "typescript",
              code: `interface User {
  id: string;
  email: string;
  role: "admin" | "customer";   // literal union
  createdAt: Date;
  phone?: string;               // ixtiyoriy
}

type CreateUserInput = Omit<User, "id" | "createdAt">;`,
            },
            {
              label: "Discriminated union bilan to'lov holati",
              language: "typescript",
              code: `type Payment =
  | { status: "pending"; createdAt: Date }
  | { status: "paid"; paidAt: Date; transactionId: string }
  | { status: "failed"; error: string };

function describe(p: Payment): string {
  switch (p.status) {
    case "pending": return "Kutilmoqda";
    case "paid":    return \`To'landi: \${p.transactionId}\`; // paidAt shu yerda mavjud
    case "failed":  return \`Xato: \${p.error}\`;
    default: {
      const never: never = p; // yangi holat qo'shilsa, shu yerda xato chiqadi
      return never;
    }
  }
}`,
            },
          ],
          keyConcepts: [
            { term: "strict", meaning: "tsconfig'dagi qat'iy tekshiruvlar to'plami. Har doim yoqilgan bo'lsin." },
            { term: "Literal type", meaning: "\"admin\" | \"customer\" kabi aniq qiymatlar turi." },
            { term: "Discriminated union", meaning: "Umumiy belgi maydoni bor union. switch orqali xavfsiz ajratiladi." },
            { term: "never", meaning: "Hech qachon bo'lmaydigan qiymat turi. Exhaustive tekshiruv uchun." },
          ],
          mistakes: [
            { wrong: "role: string", why: "Har qanday matn o'tib ketadi. Literal union ishlating: \"admin\" | \"customer\"." },
            { wrong: "Hamma maydonni ixtiyoriy (?) qilish", why: "Tur hech narsani kafolatlamaydi. Majburiy va ixtiyoriyni aniq ajrating." },
            { wrong: "as User bilan turni majburlash", why: "as tekshirmaydi, faqat kompilyatorni jim qiladi. Runtime validatsiya kerak." },
          ],
          realWorld: [
            "Buyurtma, to'lov, yetkazib berish kabi holatli obyektlar discriminated union bilan modellashtiriladi.",
            "Prisma va TypeORM bazadagi jadvaldan avtomatik TypeScript turlarini beradi.",
            "Frontend va backend umumiy turlarni monorepo'dagi alohida paket orqali bo'lishadi.",
          ],
          challenge: {
            prompt: "describePayment(p) funksiyasini yozing. p.status \"pending\" bo'lsa \"Kutilmoqda\", \"paid\" bo'lsa \"To'landi: <transactionId>\", \"failed\" bo'lsa \"Xato: <error>\" qaytarsin. Noma'lum status uchun Error tashlansin.",
            starter: `function describePayment(p) {
  // Yechimingiz
}`,
            solution: `function describePayment(p) {
  switch (p.status) {
    case "pending": return "Kutilmoqda";
    case "paid": return "To'landi: " + p.transactionId;
    case "failed": return "Xato: " + p.error;
    default: throw new Error("Noma'lum status: " + p.status);
  }
}`,
            tests: [
              { call: `describePayment({status:"pending"})`, expected: "Kutilmoqda" },
              { call: `describePayment({status:"paid",transactionId:"tx_42"})`, expected: "To'landi: tx_42" },
              { call: `describePayment({status:"failed",error:"karta bloklangan"})`, expected: "Xato: karta bloklangan" },
              { call: `(() => { try { describePayment({status:"x"}); return "xato chiqmadi"; } catch (e) { return "ok"; } })()`, expected: "ok" },
            ],
          },
          quiz: [
            {
              question: "Discriminated union'ning asosiy foydasi nima?",
              options: ["Kod tezroq ishlaydi", "Har bir holatda faqat unga tegishli maydonlar bo'ladi", "Runtime'da tekshiradi", "Bazaga avtomatik yozadi"],
              answerIndex: 1,
              explanation: "Belgi maydoni orqali TypeScript qaysi variant ekanini biladi va faqat o'sha maydonlarga ruxsat beradi.",
            },
            {
              question: "`as User` nima qiladi?",
              options: ["Ma'lumotni tekshiradi", "Faqat kompilyatorga ishontiradi, tekshirmaydi", "Xato bo'lsa throw qiladi", "Bazadan yuklaydi"],
              answerIndex: 1,
              explanation: "Type assertion runtime'da hech narsa qilmaydi. Tashqi ma'lumotni validatsiya qilish kerak.",
            },
            {
              question: "tsconfig'da backend uchun nima majburiy yoqilishi kerak?",
              options: ["allowJs", "strict", "noEmit", "jsx"],
              answerIndex: 1,
              explanation: "strict null/undefined va any bilan bog'liq eng ko'p uchraydigan xatolarni ushlaydi.",
            },
          ],
        },
        {
          title: "Generics va utility types",
          minutes: 18,
          kind: "practice",
          hook: "Generics bitta repository yoki API javob turini barcha entity'lar uchun qayta ishlatishga imkon beradi.",
          theory: [
            {
              heading: "Generic — tur uchun parametr",
              body: [
                "Funksiya qiymat parametr qabul qilganidek, generic **tur parametr** qabul qiladi: `function first<T>(items: T[]): T | undefined`. Chaqiruvda `T` avtomatik aniqlanadi: `first([1, 2])` uchun `T = number`.",
                "Backend'da eng ko'p ishlatiladigan joylar: API javob o'rami `ApiResponse<T>`, pagination `Paginated<T>`, umumiy repository `Repository<T>` va `Result<T, E>`.",
              ],
            },
            {
              heading: "Constraint: T ga shart qo'yish",
              body: [
                "`<T extends { id: string }>` degani: T har qanday tur bo'lishi mumkin, lekin unda `id` bo'lishi shart. Shu tufayli funksiya ichida `item.id`ga xavfsiz murojaat qilasiz.",
                "`keyof T` obyekt kalitlari union'ini beradi. `<T, K extends keyof T>` juftligi bilan faqat mavjud maydon nomini qabul qiladigan funksiyalar yoziladi, masalan `groupBy(users, \"role\")`.",
              ],
            },
            {
              heading: "Utility types",
              body: [
                "`Partial<T>` hamma maydonni ixtiyoriy qiladi (PATCH update uchun). `Pick<T, K>` va `Omit<T, K>` kerakli maydonlarni tanlaydi yoki olib tashlaydi (DTO uchun). `Readonly<T>` o'zgartirishni taqiqlaydi. `Record<K, V>` lug'at turini beradi.",
                "Bitta asosiy modeldan barcha DTO'larni utility types bilan yasash turlarning bir-biridan ajrab ketishini oldini oladi.",
              ],
            },
          ],
          samples: [
            {
              label: "Umumiy javob va pagination turlari",
              language: "typescript",
              code: `interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
}

type Result<T, E = string> =
  | { ok: true; value: T }
  | { ok: false; error: E };

async function findUsers(page: number): Promise<Paginated<User>> { /* ... */ }`,
            },
            {
              label: "keyof bilan xavfsiz groupBy",
              language: "typescript",
              code: `function groupBy<T, K extends keyof T>(items: T[], key: K): Record<string, T[]> {
  const out: Record<string, T[]> = {};
  for (const item of items) {
    const k = String(item[key]);
    (out[k] ??= []).push(item);
  }
  return out;
}

groupBy(users, "role");    // to'g'ri
groupBy(users, "rol");     // kompilyatsiya xatosi: bunday maydon yo'q`,
            },
            {
              label: "Utility types bilan DTO",
              language: "typescript",
              code: `type CreateProductDto = Omit<Product, "id" | "createdAt">;
type UpdateProductDto = Partial<CreateProductDto>;
type ProductPreview = Pick<Product, "id" | "title" | "price">;`,
            },
          ],
          keyConcepts: [
            { term: "<T>", meaning: "Tur parametri. Chaqiruvda aniqlanadi." },
            { term: "extends", meaning: "Generic'ga shart qo'yish: T kamida shu shaklga ega bo'lsin." },
            { term: "keyof T", meaning: "T kalitlarining union turi." },
            { term: "Partial / Pick / Omit", meaning: "Mavjud turdan yangi tur yasovchi tayyor vositalar." },
          ],
          mistakes: [
            { wrong: "function get(items: any[]): any", why: "Turlar butunlay yo'qoladi. Generic bilan kirish va chiqish bog'lanadi." },
            { wrong: "Har bir DTO'ni qo'lda qaytadan yozish", why: "Model o'zgarganda DTO'lar eskirib qoladi. Pick/Omit/Partial ishlating." },
            { wrong: "Generic'ni keraksiz joyda ishlatish", why: "T faqat bir marta ishlatilsa, u hech narsani bog'lamaydi. Oddiy tur yetarli." },
          ],
          realWorld: [
            "NestJS'da `Repository<User>` (TypeORM) va `PrismaClient` metodlari generic'lar ustiga qurilgan.",
            "API javoblari loyiha bo'ylab `ApiResponse<T>` kabi bitta generic shaklda qaytariladi.",
            "`@nestjs/mapped-types` dagi `PartialType` va `OmitType` aynan utility types g'oyasini DTO klasslariga olib keladi.",
          ],
          challenge: {
            prompt: "groupBy(items, key) funksiyasini yozing. U elementlarni key maydoni qiymatiga ko'ra guruhlab, obyekt qaytarsin. Guruh ichida asl tartib saqlansin.",
            starter: `function groupBy(items, key) {
  // Yechimingiz
}`,
            solution: `function groupBy(items, key) {
  const out = {};
  for (const item of items) {
    const k = String(item[key]);
    if (!out[k]) out[k] = [];
    out[k].push(item);
  }
  return out;
}`,
            tests: [
              { call: `groupBy([{n:"Ali",role:"admin"},{n:"Vali",role:"user"},{n:"Gul",role:"admin"}], "role")`, expected: { admin: [{ n: "Ali", role: "admin" }, { n: "Gul", role: "admin" }], user: [{ n: "Vali", role: "user" }] } },
              { call: `groupBy([], "x")`, expected: {} },
              { call: `groupBy([{a:1},{a:2},{a:1}], "a")`, expected: { "1": [{ a: 1 }, { a: 1 }], "2": [{ a: 2 }] } },
            ],
          },
          quiz: [
            {
              question: "PATCH so'rovi DTO'si uchun qaysi utility type mos?",
              options: ["Required<T>", "Partial<T>", "Readonly<T>", "Record<K,V>"],
              answerIndex: 1,
              explanation: "PATCH'da faqat o'zgaradigan maydonlar yuboriladi, shuning uchun hammasi ixtiyoriy bo'lishi kerak.",
            },
            {
              question: "<K extends keyof T> nimani kafolatlaydi?",
              options: ["K raqam bo'ladi", "K faqat T ning mavjud kaliti bo'ladi", "K ixtiyoriy", "K runtime'da tekshiriladi"],
              answerIndex: 1,
              explanation: "keyof T barcha kalitlar union'i, extends esa K shu to'plamdan bo'lishini talab qiladi.",
            },
            {
              question: "Omit<User, \"password\"> nima qaytaradi?",
              options: ["Faqat password", "password'siz User", "Bo'sh obyekt", "User | password"],
              answerIndex: 1,
              explanation: "Omit ko'rsatilgan kalitlarni olib tashlab, qolgan maydonlar bilan yangi tur yasaydi.",
            },
          ],
        },
        {
          title: "Runtime validatsiya: turlar runtime'da yo'q",
          minutes: 16,
          kind: "practice",
          hook: "TypeScript turlari kompilyatsiyadan keyin o'chib ketadi. Foydalanuvchi yuborgan JSON'ni faqat runtime tekshiruv himoya qiladi.",
          theory: [
            {
              heading: "Ishonchsiz chegara",
              body: [
                "Request body, query, header, webhook, tashqi API javobi, `.env` fayl — bularning hammasi **ishonchsiz** ma'lumot. `const body: CreateUserDto = req.body` yozish turini e'lon qiladi, lekin hech narsani tekshirmaydi. `email` o'rniga raqam kelsa ham kod ishlayveradi va keyinroq tushunarsiz joyda yiqiladi.",
                "Qoida: ma'lumot tizimga **kirgan joyida** bir marta tekshiriladi. Ichkarida esa uning to'g'ri ekaniga ishonasiz.",
              ],
            },
            {
              heading: "Validatsiya vositalari",
              body: [
                "NestJS'da standart yo'l `class-validator` dekoratorlari va global `ValidationPipe`. Boshqa joylarda `zod` mashhur: bitta sxemadan ham tekshiruv, ham TypeScript turi olinadi (`z.infer`).",
                "Validatsiya natijasi aniq bo'lishi kerak: qaysi maydon, nima xato. Mijozga `400 Bad Request` va maydonlar bo'yicha xatolar ro'yxati qaytariladi.",
              ],
            },
            {
              heading: "Parse, don't validate",
              body: [
                "Yaxshi validator faqat ha/yo'q demaydi, balki tozalangan, aniq turli qiymat qaytaradi: matn `trim` qilingan, email kichik harfga o'tkazilgan, ortiqcha maydonlar olib tashlangan. Bu yondashuv \"parse, don't validate\" deb ataladi.",
                "Ortiqcha maydonlarni olib tashlash (whitelist) xavfsizlik uchun muhim: aks holda foydalanuvchi `role: \"admin\"`ni body'ga qo'shib yuborishi mumkin (mass assignment).",
              ],
            },
          ],
          samples: [
            {
              label: "zod bilan sxema va tur",
              language: "typescript",
              code: `import { z } from "zod";

const CreateUser = z.object({
  email: z.string().trim().toLowerCase().email(),
  name: z.string().min(2).max(50),
  age: z.number().int().min(16).optional(),
});

type CreateUser = z.infer<typeof CreateUser>; // tur sxemadan olinadi

const parsed = CreateUser.safeParse(req.body);
if (!parsed.success) {
  return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
}
await users.create(parsed.data); // bu yerda ma'lumot ishonchli`,
            },
            {
              label: "NestJS uslubi: class-validator",
              language: "typescript",
              code: `export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @Length(2, 50)
  name: string;
}

// main.ts
app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));`,
            },
          ],
          keyConcepts: [
            { term: "Trust boundary", meaning: "Tashqi ma'lumot tizimga kiradigan chegara. Tekshiruv shu yerda bo'ladi." },
            { term: "Type erasure", meaning: "TypeScript turlari JavaScript'ga kompilyatsiyada o'chib ketadi." },
            { term: "Whitelist", meaning: "Sxemada yo'q maydonlarni olib tashlash yoki rad etish." },
            { term: "Mass assignment", meaning: "Foydalanuvchi ruxsat etilmagan maydonni (role, balance) body orqali o'zgartirishi." },
          ],
          mistakes: [
            { wrong: "const dto = req.body as CreateUserDto", why: "Hech narsa tekshirilmaydi. Validator orqali o'tkazing." },
            { wrong: "await prisma.user.update({ data: req.body })", why: "Mass assignment: foydalanuvchi role yoki balance'ni o'zgartirishi mumkin." },
            { wrong: "Faqat frontend'da tekshirish", why: "Frontend'ni chetlab o'tib, API'ga to'g'ridan-to'g'ri so'rov yuborish oson." },
          ],
          realWorld: [
            "Ish e'lonidagi \"ma'lumotlarni validatsiya qilish\" talabi aynan shu: har bir endpoint DTO orqali tekshiriladi.",
            "Tashqi to'lov tizimi webhook'i ham sxema bilan tekshiriladi, chunki ularning formati ogohlantirishsiz o'zgarishi mumkin.",
            "Ilova ishga tushganda `.env` ham sxema bilan tekshiriladi: muhim o'zgaruvchi yo'q bo'lsa, server darhol to'xtaydi.",
          ],
          challenge: {
            prompt: "validateUser(input) funksiyasini yozing. email (string, \"@\" bor), name (string, uzunligi trim'dan keyin 2–50) majburiy. Muvaffaqiyatda { ok: true, value: { email: kichik harfda va trim, name: trim } } qaytarsin, ortiqcha maydonlar tushib qolsin. Xatoda { ok: false, errors: [\"email\", \"name\"] } kabi xatoli maydonlar ro'yxatini qaytarsin.",
            starter: `function validateUser(input) {
  // Yechimingiz
}`,
            solution: `function validateUser(input) {
  const errors = [];
  const email = typeof input?.email === "string" ? input.email.trim().toLowerCase() : null;
  const name = typeof input?.name === "string" ? input.name.trim() : null;
  if (!email || !email.includes("@")) errors.push("email");
  if (!name || name.length < 2 || name.length > 50) errors.push("name");
  if (errors.length) return { ok: false, errors };
  return { ok: true, value: { email, name } };
}`,
            tests: [
              { call: `validateUser({ email: "  Ali@Mail.UZ ", name: " Ali ", role: "admin" })`, expected: { ok: true, value: { email: "ali@mail.uz", name: "Ali" } } },
              { call: `validateUser({ email: 42, name: "A" })`, expected: { ok: false, errors: ["email", "name"] } },
              { call: `validateUser({ email: "a@b.uz" })`, expected: { ok: false, errors: ["name"] } },
              { call: `validateUser(null)`, expected: { ok: false, errors: ["email", "name"] } },
            ],
          },
          quiz: [
            {
              question: "Nima uchun TypeScript turi request body'ni himoya qilmaydi?",
              options: ["Turlar runtime'da mavjud emas", "Express turlarni qo'llamaydi", "Body har doim string", "Himoya qiladi"],
              answerIndex: 0,
              explanation: "Kompilyatsiyadan keyin turlar o'chadi. Runtime'da faqat validator tekshiradi.",
            },
            {
              question: "whitelist: true nima qiladi?",
              options: ["Barcha maydonlarni majburiy qiladi", "DTO'da yo'q maydonlarni olib tashlaydi", "Faqat adminlarga ruxsat beradi", "Kesh yoqadi"],
              answerIndex: 1,
              explanation: "Ortiqcha maydonlar tozalanadi, bu mass assignment hujumini oldini oladi.",
            },
            {
              question: "Validatsiya xatosi uchun qaysi status kod qaytariladi?",
              options: ["200", "400", "401", "500"],
              answerIndex: 1,
              explanation: "400 Bad Request — mijoz noto'g'ri ma'lumot yubordi. Ba'zi API'lar 422 ishlatadi.",
            },
          ],
        },
      ],
    },
    {
      title: "HTTP va oqimlar",
      difficulty: "intermediate",
      lessons: [
        {
          title: "HTTP qanday ishlaydi",
          minutes: 17,
          kind: "theory",
          hook: "Framework HTTP'ni yashiradi, lekin debugging, kesh va xavfsizlik masalalarida baribir shu qatlamga qaytasiz.",
          theory: [
            {
              heading: "So'rov va javob — oddiy matn",
              body: [
                "HTTP/1.1 so'rovi oddiy matn: birinchi qatorda **metod, yo'l va versiya** (`GET /users?page=2 HTTP/1.1`), keyin **header**'lar (`Host`, `Authorization`, `Content-Type`), bo'sh qator va ixtiyoriy **body**.",
                "Javob ham shunday: **status qatori** (`HTTP/1.1 200 OK`), header'lar va body. Express yoki NestJS shu matnni parse qilib, sizga `req` va `res` obyektlarini beradi.",
              ],
            },
            {
              heading: "Muhim header'lar",
              body: [
                "`Content-Type` body formatini bildiradi (`application/json`). `Authorization: Bearer <token>` — autentifikatsiya. `Cache-Control` va `ETag` — keshlash. `X-Request-Id` — so'rovni barcha servis loglari bo'ylab kuzatish uchun.",
                "HTTP **stateless**: server oldingi so'rovni eslamaydi. Holat token, cookie yoki baza orqali saqlanadi. Aynan shu xususiyat serverni gorizontal masshtablash imkonini beradi.",
              ],
            },
            {
              heading: "HTTPS, keep-alive va HTTP/2",
              body: [
                "HTTPS — TLS ichidagi HTTP: ma'lumot shifrlanadi va server haqiqiyligi sertifikat bilan tekshiriladi. Production'da token va parollar faqat HTTPS orqali yuriladi.",
                "Keep-alive bitta TCP ulanishda bir nechta so'rov yuborish imkonini beradi. HTTP/2 esa bitta ulanishda ko'p so'rovni parallel (multiplexing) yuboradi. Odatda TLS va HTTP/2 ni Nginx yoki load balancer hal qiladi, Node.js orqada oddiy HTTP bilan ishlaydi.",
              ],
            },
          ],
          samples: [
            {
              label: "Xom HTTP so'rov va javob",
              language: "http",
              code: `POST /api/orders?notify=true HTTP/1.1
Host: api.repoly.uz
Content-Type: application/json
Authorization: Bearer eyJhbGciOi...
X-Request-Id: 7f3a1c

{"productId":"p_12","quantity":2}

---

HTTP/1.1 201 Created
Content-Type: application/json
Location: /api/orders/o_981

{"id":"o_981","status":"pending"}`,
            },
            {
              label: "Framework'siz Node.js server",
              language: "javascript",
              code: `import { createServer } from "node:http";

createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "GET" && url.pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true }));
  }
  res.writeHead(404).end();
}).listen(3000);`,
            },
          ],
          keyConcepts: [
            { term: "Request line", meaning: "Metod, yo'l va HTTP versiyasi. So'rovning birinchi qatori." },
            { term: "Header", meaning: "So'rov yoki javob haqidagi meta-ma'lumot: kalit: qiymat." },
            { term: "Stateless", meaning: "Har bir so'rov mustaqil. Server oldingi so'rovni eslab qolmaydi." },
            { term: "TLS", meaning: "HTTPS'dagi shifrlash va sertifikat qatlami." },
          ],
          mistakes: [
            { wrong: "Token'ni URL query'da yuborish: ?token=...", why: "URL loglarga, brauzer tarixiga va proxy'larga yoziladi. Authorization header ishlating." },
            { wrong: "Server xotirasida foydalanuvchi sessiyasini saqlash", why: "Ikkinchi instance uni ko'rmaydi. Redis yoki token ishlating." },
            { wrong: "Content-Type'ni qo'ymaslik", why: "Mijoz javobni to'g'ri parse qila olmaydi, body parser esa so'rovni o'qimasligi mumkin." },
          ],
          realWorld: [
            "Load balancer ortidagi servislar `X-Forwarded-For` header'idan haqiqiy IP'ni oladi (Express'da `trust proxy`).",
            "Mikroservislarda `X-Request-Id` yoki `traceparent` header'i so'rovni barcha servislar bo'ylab kuzatish uchun uzatiladi.",
            "`curl -v` buyrug'i xom so'rov va javobni ko'rsatadi, bu API debugging'dagi birinchi vosita.",
          ],
          challenge: {
            prompt: "parseRequest(raw) funksiyasini yozing. raw — \\n bilan ajratilgan HTTP so'rov matni (body'siz). { method, path, query, headers } qaytaring. query — URL'dagi parametrlar obyekti, headers kalitlari kichik harfda.",
            starter: `function parseRequest(raw) {
  // Yechimingiz
}`,
            solution: `function parseRequest(raw) {
  const lines = raw.split("\\n").filter(Boolean);
  const [method, target] = lines[0].split(" ");
  const [path, qs = ""] = target.split("?");
  const query = {};
  for (const pair of qs.split("&").filter(Boolean)) {
    const [k, v = ""] = pair.split("=");
    query[decodeURIComponent(k)] = decodeURIComponent(v);
  }
  const headers = {};
  for (const line of lines.slice(1)) {
    const i = line.indexOf(":");
    headers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  return { method, path, query, headers };
}`,
            tests: [
              { call: `parseRequest("GET /users?page=2&sort=name HTTP/1.1\\nHost: api.uz\\nAccept: application/json")`, expected: { method: "GET", path: "/users", query: { page: "2", sort: "name" }, headers: { host: "api.uz", accept: "application/json" } } },
              { call: `parseRequest("DELETE /orders/5 HTTP/1.1\\nAuthorization: Bearer abc")`, expected: { method: "DELETE", path: "/orders/5", query: {}, headers: { authorization: "Bearer abc" } } },
            ],
          },
          quiz: [
            {
              question: "HTTP stateless bo'lishi nimani anglatadi?",
              options: ["Server ma'lumot saqlamaydi", "Har bir so'rov mustaqil, server oldingisini eslamaydi", "Faqat GET ishlaydi", "Ulanish shifrlanmaydi"],
              answerIndex: 1,
              explanation: "Holat token, cookie yoki baza orqali uzatiladi. Shu tufayli istalgan instance so'rovga javob bera oladi.",
            },
            {
              question: "Yangi resurs yaratilganda yaxshi API qaysi header'ni qaytaradi?",
              options: ["Location", "Host", "Accept", "Cookie"],
              answerIndex: 0,
              explanation: "201 Created bilan birga Location header'i yangi resurs manzilini ko'rsatadi.",
            },
            {
              question: "Access token qayerda yuborilishi kerak?",
              options: ["URL query'da", "Authorization header'ida", "Cookie nomida", "Path'da"],
              answerIndex: 1,
              explanation: "URL loglarga tushadi. Authorization: Bearer <token> standart va xavfsizroq yo'l.",
            },
          ],
        },
        {
          title: "Streams va katta ma'lumot bilan ishlash",
          minutes: 16,
          kind: "practice",
          hook: "2 GB faylni xotiraga to'liq yuklasangiz, server yiqiladi. Stream esa uni 64 KB'lik bo'laklarda o'qib, xotirani tejaydi.",
          theory: [
            {
              heading: "Stream — ma'lumot quvuri",
              body: [
                "Stream ma'lumotni bir yo'la emas, **bo'laklab** (chunk) uzatadi. To'rt turi bor: `Readable` (o'qish: fayl, HTTP request), `Writable` (yozish: fayl, HTTP response), `Duplex` (ikkalasi: TCP socket) va `Transform` (o'zgartiruvchi: gzip, CSV parser).",
                "Node.js'da `req` va `res` ham stream. Shu sababli katta faylni yuklash yoki yuborishda uni xotiraga to'liq olmasdan to'g'ridan-to'g'ri uzatish mumkin.",
              ],
            },
            {
              heading: "Backpressure",
              body: [
                "Agar o'qish yozishdan tez bo'lsa, ma'lumot xotirada to'planib qoladi. **Backpressure** — yozuvchi \"to'xta, ulgurmayapman\" deyish mexanizmi: `write()` `false` qaytaradi va o'quvchi `drain` hodisasini kutadi.",
                "Buni qo'lda boshqarish shart emas: `pipeline()` funksiyasi stream'larni ulaydi, backpressure va xatolarni o'zi boshqaradi va oxirida barcha resurslarni yopadi.",
              ],
            },
            {
              heading: "Chunk chegarasi muammosi",
              body: [
                "Chunk'lar qator yoki JSON obyekt chegarasiga mos kelmaydi: bitta qator ikki chunk'ga bo'linib qolishi mumkin. Shuning uchun matnni qatorlab qayta ishlashda oxirgi to'liq bo'lmagan qism **buffer**'da saqlanib, keyingi chunk bilan birlashtiriladi.",
                "Amalda `readline` moduli yoki tayyor parser'lar (csv-parse) buni hal qiladi, lekin mexanizmni tushunish debugging uchun zarur.",
              ],
            },
          ],
          samples: [
            {
              label: "pipeline bilan faylni siqib yuborish",
              language: "javascript",
              code: `import { createReadStream } from "node:fs";
import { createGzip } from "node:zlib";
import { pipeline } from "node:stream/promises";

app.get("/export", async (req, res) => {
  res.setHeader("Content-Type", "application/gzip");
  // Fayl xotiraga to'liq yuklanmaydi: o'qish → siqish → javob
  await pipeline(createReadStream("export.csv"), createGzip(), res);
});`,
            },
            {
              label: "Katta CSV'ni qatorlab o'qish",
              language: "javascript",
              code: `import { createInterface } from "node:readline";
import { createReadStream } from "node:fs";

const rl = createInterface({ input: createReadStream("users.csv") });
let count = 0;
for await (const line of rl) {
  await importUser(line.split(","));
  count++;
}
console.log(count, "ta foydalanuvchi import qilindi");`,
            },
          ],
          keyConcepts: [
            { term: "Chunk", meaning: "Stream orqali keladigan bitta ma'lumot bo'lagi (odatda 16–64 KB)." },
            { term: "Backpressure", meaning: "Yozuvchi sekin bo'lsa, o'quvchini to'xtatib turish mexanizmi." },
            { term: "pipeline()", meaning: "Stream'larni xavfsiz ulaydi, xato va yopilishni boshqaradi." },
            { term: "Transform", meaning: "Kirgan ma'lumotni o'zgartirib chiqaradigan stream (gzip, parser)." },
          ],
          mistakes: [
            { wrong: "const data = await readFile(\"2gb.log\")", why: "Butun fayl xotiraga yuklanadi va jarayon yiqilishi mumkin." },
            { wrong: "a.pipe(b).pipe(c) xato ishlovchisiz", why: ".pipe() xatoni keyingi stream'ga uzatmaydi. pipeline() ishlating." },
            { wrong: "Har bir chunk'ni to'liq qator deb hisoblash", why: "Qator ikki chunk orasida bo'linishi mumkin. Qoldiqni buffer'da saqlang." },
          ],
          realWorld: [
            "Hisobotni CSV qilib yuklab berish (export) va katta fayllarni S3'ga yuklash stream bilan qilinadi.",
            "Video va audio striming, log fayllarni real vaqtda qayta ishlash.",
            "Bazadan million qatorni cursor orqali stream qilib, xotirani tejagan holda qayta ishlash.",
          ],
          challenge: {
            prompt: "splitLines(chunks) funksiyasini yozing. chunks — stream'dan kelgan matn bo'laklari massivi. Ularni \\n bo'yicha to'liq qatorlarga ajrating. Chunk chegarasida bo'lingan qator to'g'ri birlashtirilsin, oxiridagi bo'sh bo'lmagan qoldiq ham qaytarilsin.",
            starter: `function splitLines(chunks) {
  // Yechimingiz
}`,
            solution: `function splitLines(chunks) {
  const lines = [];
  let buffer = "";
  for (const chunk of chunks) {
    buffer += chunk;
    const parts = buffer.split("\\n");
    buffer = parts.pop();
    lines.push(...parts);
  }
  if (buffer) lines.push(buffer);
  return lines;
}`,
            tests: [
              { call: `splitLines(["ali,2", "5\\nvali,3", "0\\ngul,22\\n"])`, expected: ["ali,25", "vali,30", "gul,22"] },
              { call: `splitLines(["a\\nb", "\\nc"])`, expected: ["a", "b", "c"] },
              { call: `splitLines([])`, expected: [] },
            ],
          },
          quiz: [
            {
              question: "Backpressure nima uchun kerak?",
              options: ["Ma'lumotni shifrlash uchun", "Sekin yozuvchi tufayli xotira to'lib ketmasligi uchun", "Faylni tezroq o'qish uchun", "Xatolarni yashirish uchun"],
              answerIndex: 1,
              explanation: "Yozuvchi ulgurmasa, o'quvchi to'xtatiladi va ma'lumot xotirada to'planmaydi.",
            },
            {
              question: "Stream'larni ulashning eng xavfsiz yo'li qaysi?",
              options: [".pipe() zanjiri", "pipeline()", "setInterval", "readFileSync"],
              answerIndex: 1,
              explanation: "pipeline() xatolarni ushlaydi va barcha stream'larni to'g'ri yopadi.",
            },
            {
              question: "Express'dagi res obyekti qanday stream?",
              options: ["Readable", "Writable", "Faqat obyekt, stream emas", "Transform"],
              answerIndex: 1,
              explanation: "Javob mijozga yoziladi, shuning uchun res — Writable stream.",
            },
          ],
        },
      ],
    },
  ],
});

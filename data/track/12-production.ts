import { defineCourse } from "./define";

export const PRODUCTION = defineCourse({
  slug: "production-engineering",
  title: "Performance, masshtab va production",
  subtitle: "O'lchash, masshtablash, arxitektura standartlari va vazifani production'gacha yetkazish.",
  difficulty: "advanced",
  hours: 45,
  projectCount: 1,
  tags: ["Performance", "Scalability", "Architecture"],
  resources: [
    { label: "Node.js — Diagnostics", url: "https://nodejs.org/en/learn/diagnostics/introduction" },
    { label: "The Twelve-Factor App", url: "https://12factor.net/" },
    { label: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer" },
  ],
  sections: [
    {
      title: "Unumdorlik va masshtab",
      difficulty: "advanced",
      lessons: [
        {
          title: "Performance: o'lchash va bottleneck topish",
          minutes: 18,
          kind: "practice",
          hook: "\"Tezlashtirish kerak\" degan vazifada birinchi ish kod yozish emas, o'lchash. Taxmin bilan qilingan optimizatsiya ko'pincha noto'g'ri joyga tushadi.",
          theory: [
            {
              heading: "Avval o'lchang",
              body: [
                "Muammoni raqam bilan ifodalang: \"`GET /orders` p95 = 1.8 s, maqsad 300 ms\". Keyin so'rov vaqtini qismlarga ajrating: baza so'rovlari, tashqi API, JSON serializatsiya, CPU hisob. **Distributed tracing** (OpenTelemetry + Tempo/Jaeger) har bir qism (span) qancha vaqt olganini ko'rsatadi.",
                "Ko'p hollarda bottleneck bazada: N+1, indeks yo'q, keraksiz `SELECT *`, katta OFFSET. Ikkinchi o'rinda: ketma-ket tashqi chaqiruvlar va event loop'ni bloklovchi sinxron ish.",
              ],
            },
            {
              heading: "Vositalar",
              body: [
                "Yuk testi: `autocannon` yoki `k6` — RPS va p95 ni o'lchaydi. Profiling: `node --cpu-prof` yoki `clinic flame` — CPU vaqti qaysi funksiyada ketayotganini flame graph'da ko'rsatadi. Xotira oqishi: heap snapshot (Chrome DevTools) va `process.memoryUsage()` trendi.",
                "Optimizatsiyadan keyin **qayta o'lchang** va natijani PR tavsifiga yozing: \"p95 1.8 s → 240 ms, sabab: N+1 va indeks\".",
              ],
            },
          ],
          samples: [
            {
              label: "Yuk testi va profiling",
              language: "bash",
              code: `# 30 soniya, 50 ta parallel ulanish
npx autocannon -c 50 -d 30 http://localhost:3000/orders

# CPU profil (natijani Chrome DevTools'da oching)
node --cpu-prof dist/main.js

# Flame graph
npx clinic flame -- node dist/main.js`,
            },
            {
              label: "Trace span'lari",
              language: "text",
              code: `GET /orders                                   1820 ms
├─ auth.verify                                   3 ms
├─ prisma.order.findMany                        41 ms
├─ prisma.user.findUnique  ×50                1520 ms   ← N+1
└─ serialize                                    12 ms`,
            },
          ],
          keyConcepts: [
            { term: "Bottleneck", meaning: "Umumiy tezlikni cheklovchi eng sekin qism." },
            { term: "Span", meaning: "Trace ichidagi bitta amal va uning davomiyligi." },
            { term: "Flame graph", meaning: "CPU vaqti funksiyalar bo'yicha taqsimotining vizual ko'rinishi." },
            { term: "Load test", meaning: "Tizimni sun'iy yuk bilan sinash: RPS va kechikish." },
          ],
          mistakes: [
            { wrong: "O'lchamasdan \"tezroq\" kutubxonaga o'tish", why: "Muammo bazada bo'lsa, framework almashtirish hech narsa bermaydi." },
            { wrong: "Faqat lokal 10 ta yozuv bilan sinash", why: "N+1 va indeks muammolari faqat real hajmda ko'rinadi." },
            { wrong: "Optimizatsiyadan keyin qayta o'lchamaslik", why: "Yaxshilanish bo'lganini yoki regressiya kelganini bilmay qolasiz." },
          ],
          realWorld: [
            "Ish e'lonidagi \"unumdorlik va masshtablanuvchanlikni optimallashtirish\" shu jarayondan boshlanadi.",
            "Black Friday yoki aksiyalardan oldin k6 bilan yuk testlari o'tkaziladi.",
            "Datadog/Sentry APM eng sekin endpoint'larni avtomatik saralab beradi.",
          ],
          challenge: {
            prompt: "findBottleneck(spans) funksiyasini yozing. spans — [{ name, ms }] (bir xil nomli span'lar takrorlanishi mumkin, masalan N+1). Nom bo'yicha jami vaqtni hisoblang va { name, totalMs, count, share } qaytaring: eng ko'p vaqt olgan nom, share — umumiy vaqtdagi ulushi foizda (butun songa yaxlitlangan).",
            starter: `function findBottleneck(spans) {
  // Yechimingiz
}`,
            solution: `function findBottleneck(spans) {
  const byName = new Map();
  let total = 0;
  for (const s of spans) {
    const cur = byName.get(s.name) || { name: s.name, totalMs: 0, count: 0 };
    cur.totalMs += s.ms;
    cur.count++;
    byName.set(s.name, cur);
    total += s.ms;
  }
  const top = [...byName.values()].sort((a, b) => b.totalMs - a.totalMs)[0];
  return { ...top, share: Math.round((top.totalMs / total) * 100) };
}`,
            tests: [
              { call: `findBottleneck([{ name: "auth", ms: 3 }, { name: "orders.findMany", ms: 41 }, ...Array.from({ length: 50 }, () => ({ name: "user.findUnique", ms: 30 })), { name: "serialize", ms: 12 }])`, expected: { name: "user.findUnique", totalMs: 1500, count: 50, share: 96 } },
              { call: `findBottleneck([{ name: "a", ms: 10 }, { name: "b", ms: 30 }])`, expected: { name: "b", totalMs: 30, count: 1, share: 75 } },
            ],
          },
          quiz: [
            {
              question: "Optimizatsiyaning birinchi qadami?",
              options: ["Kodni qayta yozish", "O'lchash va bottleneck'ni topish", "Serverni kattalashtirish", "Keshni yoqish"],
              answerIndex: 1,
              explanation: "Raqamlarsiz qayerni tuzatish kerakligini bilib bo'lmaydi.",
            },
            {
              question: "So'rov ichida qaysi amal qancha vaqt olganini ko'rsatadi?",
              options: ["Distributed tracing", "Linter", "Git log", "Swagger"],
              answerIndex: 0,
              explanation: "Trace span'lari har bir qismning vaqtini ko'rsatadi.",
            },
            {
              question: "CPU qaysi funksiyada ko'p vaqt sarflayotganini ko'rish uchun?",
              options: ["Flame graph", "ERD", "Swagger UI", "Grafana dashboard faqat"],
              answerIndex: 0,
              explanation: "Flame graph CPU profilini funksiyalar bo'yicha ko'rsatadi.",
            },
          ],
        },
        {
          title: "Masshtablash: stateless, gorizontal o'sish va pool'lar",
          minutes: 18,
          kind: "theory",
          hook: "Yuk 10 barobar oshganda tizim qayerda sinadi? Masshtablash — bu savolga oldindan javob berish.",
          theory: [
            {
              heading: "Vertikal va gorizontal",
              body: [
                "**Vertikal** — serverni kattalashtirish (ko'proq CPU/RAM): oddiy, lekin chegarasi bor va bitta nuqtada yiqilish xavfi. **Gorizontal** — bir xil instance'larni ko'paytirish va load balancer orqasiga qo'yish. Buning sharti: ilova **stateless** bo'lishi kerak — sessiya, kesh, fayllar va lock'lar instance xotirasida emas, Redis, baza yoki S3'da.",
                "Node.js bitta CPU yadrosidan foydalanadi, shuning uchun bitta serverda ham yadro soniga teng instance (PM2 cluster yoki Kubernetes pod'lar) ishga tushiriladi.",
              ],
            },
            {
              heading: "Little qonuni va connection pool",
              body: [
                "**Little qonuni**: bir vaqtdagi so'rovlar soni = RPS × o'rtacha javob vaqti (soniyada). 500 RPS va 200 ms → 100 ta parallel so'rov. Har instance 25 tasini ko'tarsa, kamida 4 instance kerak (va zaxira uchun yana bir nechta).",
                "PostgreSQL ulanishlari qimmat (har biri alohida jarayon, ~10 MB). 10 instance × 20 pool = 200 ulanish `max_connections`dan oshib ketishi mumkin. Yechim: pool o'lchamini hisoblash, **PgBouncer** va o'qish so'rovlarini **read replica**'ga yo'naltirish.",
              ],
            },
            {
              heading: "Yukni ajratish",
              body: [
                "Og'ir yoki kechiktirilishi mumkin bo'lgan ishlar (email, hisobot, rasm) navbatga va alohida worker'larga chiqariladi: API tez javob beradi, worker'lar esa o'z tezligida ishlaydi va alohida masshtablanadi.",
                "Ma'lumot juda katta bo'lsa: partitioning (jadvalni sana bo'yicha bo'laklash), sharding (ma'lumotni bir nechta bazaga taqsimlash) — bular murakkab va faqat haqiqiy zarurat bo'lganda.",
              ],
            },
          ],
          samples: [
            {
              label: "Sig'imni hisoblash",
              language: "text",
              code: `Talab: 500 RPS, p95 = 200 ms
Parallel so'rovlar (Little): 500 × 0.2 = 100

1 instance ~25 parallel so'rovni yaxshi ko'taradi
→ 100 / 25 = 4 instance  (+50% zaxira → 6)

PostgreSQL max_connections = 200, admin/migratsiya uchun 20 zaxira
→ instance boshiga pool = floor((200 - 20) / 6) = 30`,
            },
            {
              label: "Prisma pool sozlamasi",
              language: "bash",
              code: `DATABASE_URL="postgresql://app:***@pgbouncer:6432/repoly?connection_limit=30&pgbouncer=true"`,
            },
          ],
          keyConcepts: [
            { term: "Stateless", meaning: "Instance o'zida foydalanuvchi holatini saqlamaydi." },
            { term: "Horizontal scaling", meaning: "Bir xil instance'lar sonini oshirish." },
            { term: "Little's law", meaning: "Parallellik = RPS × javob vaqti." },
            { term: "Connection pool", meaning: "Baza ulanishlarini qayta ishlatish uchun to'plam." },
          ],
          mistakes: [
            { wrong: "Yuklangan fayllarni instance diskida saqlash", why: "Boshqa instance ularni ko'rmaydi va restart'da yo'qoladi. S3 ishlating." },
            { wrong: "Har instance'ga katta pool berish", why: "Jami ulanishlar baza chegarasidan oshib, yangi ulanishlar rad etiladi." },
            { wrong: "Barcha muammoni sharding bilan yechishga urinish", why: "Juda murakkab. Avval indeks, kesh, replica va navbatlar." },
          ],
          realWorld: [
            "Kubernetes HPA CPU yoki RPS metrikasiga qarab pod'lar sonini avtomatik o'zgartiradi.",
            "Hisobot so'rovlari read replica'ga yo'naltirilib, asosiy baza yozish uchun bo'sh qoldiriladi.",
            "Intervyularda \"tizim 10x o'ssa nima qilasiz?\" savoli system design qismining asosi.",
          ],
          challenge: {
            prompt: "capacityPlan({ rps, latencyMs, perInstance, headroom, dbMaxConnections, dbReserved }) funksiyasini yozing. concurrency = ceil(rps * latencyMs / 1000). instances = ceil(concurrency / perInstance * (1 + headroom)), kamida 2. poolPerInstance = floor((dbMaxConnections - dbReserved) / instances). { concurrency, instances, poolPerInstance } qaytaring.",
            starter: `function capacityPlan(input) {
  // Yechimingiz
}`,
            solution: `function capacityPlan({ rps, latencyMs, perInstance, headroom, dbMaxConnections, dbReserved }) {
  const concurrency = Math.ceil((rps * latencyMs) / 1000);
  const instances = Math.max(2, Math.ceil((concurrency / perInstance) * (1 + headroom)));
  const poolPerInstance = Math.floor((dbMaxConnections - dbReserved) / instances);
  return { concurrency, instances, poolPerInstance };
}`,
            tests: [
              { call: `capacityPlan({ rps: 500, latencyMs: 200, perInstance: 25, headroom: 0.5, dbMaxConnections: 200, dbReserved: 20 })`, expected: { concurrency: 100, instances: 6, poolPerInstance: 30 } },
              { call: `capacityPlan({ rps: 20, latencyMs: 100, perInstance: 50, headroom: 0.2, dbMaxConnections: 100, dbReserved: 10 })`, expected: { concurrency: 2, instances: 2, poolPerInstance: 45 } },
            ],
          },
          quiz: [
            {
              question: "Gorizontal masshtablashning asosiy sharti?",
              options: ["Katta server", "Stateless ilova", "MongoDB", "WebSocket"],
              answerIndex: 1,
              explanation: "Istalgan instance istalgan so'rovga javob bera olishi kerak.",
            },
            {
              question: "1000 RPS va 50 ms javob vaqtida parallel so'rovlar soni?",
              options: ["20", "50", "500", "1000"],
              answerIndex: 1,
              explanation: "1000 × 0.05 = 50.",
            },
            {
              question: "Ko'p instance'da Postgres ulanishlari tugab qolsa?",
              options: ["max_connections'ni cheksiz qilish", "Pool o'lchamini hisoblash va PgBouncer", "Instance'larni o'chirish", "Indeks qo'shish"],
              answerIndex: 1,
              explanation: "Jami ulanishlar baza chegarasiga moslanadi, PgBouncer ularni ko'paytirib beradi.",
            },
          ],
        },
      ],
    },
    {
      title: "Jamoada ishlash",
      difficulty: "advanced",
      lessons: [
        {
          title: "Arxitektura standartlari va kelishuvlar",
          minutes: 16,
          kind: "theory",
          hook: "Ish e'lonida \"rioya qilish majburiy bo'lgan arxitektura standartlari mavjud\" deyilgan. Bu yozma qoidalar va ularni avtomatik tekshirish demak.",
          theory: [
            {
              heading: "Qatlamlar va bog'liqlik qoidasi",
              body: [
                "Clean/Hexagonal arxitekturada bog'liqliklar **ichkariga** qaraydi: `domain` (biznes qoidalar, entity'lar) hech narsaga bog'liq emas; `application` (use case'lar) faqat domain'ni biladi; `infrastructure` (Prisma, Kafka, HTTP klientlar) va `presentation` (controller'lar) tashqi qatlam. Domain hech qachon Prisma yoki NestJS'ni import qilmaydi.",
                "Bu qoidani faqat hujjatda yozish yetarli emas: `eslint-plugin-boundaries` yoki `dependency-cruiser` uni CI'da tekshiradi va buzuvchi import'ni PR bosqichida to'xtatadi.",
              ],
            },
            {
              heading: "Kelishuvlar ro'yxati",
              body: [
                "Odatiy loyiha kelishuvlari: papka tuzilmasi va nomlash; DTO va validatsiya majburiyligi; xato formati; log formati; har endpoint uchun test; migratsiya qoidalari; commit va PR formati; secret'larni boshqarish. Ular `CONTRIBUTING.md` va `docs/adr/` da saqlanadi.",
                "**ADR** (Architecture Decision Record) — muhim qarorning qisqa hujjati: kontekst, qaror, muqobillar va oqibatlar. Yangi dasturchi \"nega bunday qilingan?\" savoliga javobni shu yerdan topadi.",
              ],
            },
          ],
          samples: [
            {
              label: "Qatlamli tuzilma",
              language: "text",
              code: `src/orders/
  domain/          Order, OrderStatus, OutOfStockError    (hech narsani import qilmaydi)
  application/     PlaceOrderUseCase, OrdersRepository (interfeys)
  infrastructure/  PrismaOrdersRepository, KafkaOrderEvents
  presentation/    OrdersController, CreateOrderDto`,
            },
            {
              label: "dependency-cruiser qoidasi",
              language: "javascript",
              code: `module.exports = {
  forbidden: [
    {
      name: "domain-is-pure",
      comment: "domain qatlami infratuzilma va framework'ni bilmasligi kerak",
      from: { path: "/domain/" },
      to: { path: "(/infrastructure/|@prisma|@nestjs)" },
    },
  ],
};`,
            },
          ],
          keyConcepts: [
            { term: "Dependency rule", meaning: "Bog'liqliklar faqat ichki qatlamlar tomon yo'naladi." },
            { term: "Domain layer", meaning: "Framework'siz sof biznes qoidalar." },
            { term: "ADR", meaning: "Arxitektura qarori, sababi va oqibatlari yozilgan hujjat." },
            { term: "Fitness function", meaning: "Arxitektura qoidasini avtomatik tekshiruvchi test." },
          ],
          mistakes: [
            { wrong: "Domain entity ichida Prisma client import qilish", why: "Biznes qoidalari bazaga bog'lanib qoladi va testlash qiyinlashadi." },
            { wrong: "Kelishuvlar faqat og'zaki", why: "Yangi dasturchilar bilmaydi va har kim o'zicha yozadi." },
            { wrong: "Muhim qarorni hujjatlashtirmaslik", why: "Bir yildan keyin hech kim sababini eslamaydi va qaror tasodifan bekor qilinadi." },
          ],
          realWorld: [
            "Enterprise loyihalarda arxitektura review'si yangi servis yoki katta o'zgarishdan oldin o'tkaziladi.",
            "Nx monorepo'larda `enforce-module-boundaries` qoidasi modullar orasidagi importlarni cheklaydi.",
            "Jamoa \"Definition of Done\" ro'yxati: test, hujjat, monitoring va review.",
          ],
          challenge: {
            prompt: "checkLayers(imports, rules) funksiyasini yozing. imports — [{ from: fayl yo'li, to: import qilingan yo'l }]. rules — { qatlam: [import qila olmaydigan qatlamlar] }. Qatlam — yo'ldagi \"/<qatlam>/\" segmenti (masalan \"src/orders/domain/order.ts\" → domain). Har bir buzilish uchun \"<from> -> <to>\" satrini imports tartibida qaytaring.",
            starter: `function checkLayers(imports, rules) {
  // Yechimingiz
}`,
            solution: `function checkLayers(imports, rules) {
  const layerOf = (p) => Object.keys(rules).concat(...Object.values(rules)).find((l) => p.includes("/" + l + "/"));
  const out = [];
  for (const { from, to } of imports) {
    const src = layerOf(from);
    const dst = layerOf(to);
    if (src && dst && (rules[src] || []).includes(dst)) out.push(from + " -> " + to);
  }
  return out;
}`,
            tests: [
              { call: `checkLayers([{ from: "src/orders/domain/order.ts", to: "src/orders/infrastructure/prisma.repo.ts" }, { from: "src/orders/application/place-order.ts", to: "src/orders/domain/order.ts" }, { from: "src/orders/presentation/orders.controller.ts", to: "src/orders/application/place-order.ts" }], { domain: ["application", "infrastructure", "presentation"], application: ["infrastructure", "presentation"] })`, expected: ["src/orders/domain/order.ts -> src/orders/infrastructure/prisma.repo.ts"] },
              { call: `checkLayers([], { domain: ["infrastructure"] })`, expected: [] },
            ],
          },
          quiz: [
            {
              question: "Clean arxitekturada domain qatlami nimani import qila oladi?",
              options: ["Prisma", "NestJS", "Faqat o'z ichidagi narsalarni", "Hammasini"],
              answerIndex: 2,
              explanation: "Domain sof biznes mantiq, tashqi qatlamlarga bog'liq emas.",
            },
            {
              question: "Arxitektura qoidasini qanday majburiy qilish mumkin?",
              options: ["Og'zaki eslatish", "CI'da avtomatik tekshiruv (dependency-cruiser, eslint)", "README", "Mumkin emas"],
              answerIndex: 1,
              explanation: "Avtomatik tekshiruv buzilishni PR bosqichida to'xtatadi.",
            },
            {
              question: "ADR nima?",
              options: ["API hujjati", "Arxitektura qarori va uning sababi yozilgan hujjat", "Test turi", "Deploy skripti"],
              answerIndex: 1,
              explanation: "ADR qaror kontekstini kelajak uchun saqlaydi.",
            },
          ],
        },
        {
          title: "Vazifadan production'gacha",
          minutes: 18,
          kind: "theory",
          hook: "Ish e'lonida \"yangi funksiyalarni vazifa qo'yilishidan production'ga chiqarishgacha\" deyilgan. Bu kod yozishdan ancha keng jarayon.",
          theory: [
            {
              heading: "Bosqichlar",
              body: [
                "1) **Tushunish**: vazifani o'qib, savollar berish — kim foydalanadi, chegaraviy holatlar, \"tayyor\" mezoni. 2) **Dizayn**: kichik texnik reja (API, sxema o'zgarishi, event'lar, xavflar), katta o'zgarishda — RFC yoki ADR. 3) **Bo'laklash**: kichik PR'lar ketma-ketligi. 4) **Amalga oshirish**: kod + testlar + migratsiya + hujjat.",
                "5) **Review** va CI. 6) **Chiqarish**: feature flag orqasida, avval staging, keyin bosqichma-bosqich production. 7) **Kuzatish**: metrikalar, loglar, xatolar, biznes ko'rsatkichlar. 8) **Yakunlash**: flag'ni olib tashlash, hujjatni yangilash, retrospektiva.",
              ],
            },
            {
              heading: "Feature flag va bosqichma-bosqich chiqarish",
              body: [
                "**Feature flag** kodni deploy qilishni va funksiyani yoqishni ajratadi: kod production'da, lekin faqat ichki jamoa yoki 5% foydalanuvchiga yoqilgan. Muammo bo'lsa, deploy'siz bir zumda o'chiriladi.",
                "Foiz bo'yicha chiqarish deterministik bo'lishi kerak: bir foydalanuvchi har safar bir xil natijani ko'rsin. Buning uchun `hash(flag + userId) % 100 < percent` ishlatiladi.",
              ],
            },
          ],
          samples: [
            {
              label: "Release checklist",
              language: "markdown",
              code: `- [ ] Vazifa mezonlari aniq va kelishilgan
- [ ] Migratsiya orqaga mos (expand/contract), katta jadvalda sinovdan o'tgan
- [ ] Unit + integration testlar, xatoli holatlar bilan
- [ ] Yangi endpoint: DTO, auth guard, egalik tekshiruvi, rate limit
- [ ] Log va metrikalar qo'shilgan, alert kerakmi?
- [ ] Feature flag orqasida, o'chirish rejasi bor
- [ ] Swagger/README yangilangan
- [ ] Staging'da tekshirilgan, rollback yo'li ma'lum`,
            },
            {
              label: "Deterministik rollout",
              language: "typescript",
              code: `function bucket(key: string): number {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 100;
}

export function isEnabled(flag: { name: string; percent: number; allow: string[] }, userId: string) {
  if (flag.allow.includes(userId)) return true;           // ichki jamoa
  return bucket(\`\${flag.name}:\${userId}\`) < flag.percent;
}`,
            },
          ],
          keyConcepts: [
            { term: "Definition of Done", meaning: "Vazifa \"tayyor\" hisoblanishi uchun mezonlar ro'yxati." },
            { term: "Feature flag", meaning: "Funksiyani deploy'siz yoqish/o'chirish imkoni." },
            { term: "Progressive rollout", meaning: "Funksiyani asta-sekin ko'proq foydalanuvchiga ochish." },
            { term: "Retrospective", meaning: "Nima yaxshi, nima yomon bo'lganini muhokama qilish." },
          ],
          mistakes: [
            { wrong: "Vazifani tushunmasdan darhol kod yozish", why: "Noto'g'ri narsa quriladi va qayta ishlash vaqti ketadi." },
            { wrong: "Math.random() bilan foiz bo'yicha flag", why: "Foydalanuvchi har so'rovda boshqa versiyani ko'radi." },
            { wrong: "Deploy qilib, kuzatmasdan ketish", why: "Muammoni foydalanuvchilar sizdan oldin sezadi." },
          ],
          realWorld: [
            "Ish e'lonida \"texnik yechimlarni mustaqil ishlab chiqish va production'gacha yetkazish\" talab qilingan.",
            "Unleash, LaunchDarkly, GrowthBook — feature flag servislari.",
            "Ko'p kompaniyalarda juma kuni kechqurun deploy qilinmaydi: kuzatish uchun vaqt kerak.",
          ],
          challenge: {
            prompt: "isEnabled(flag, userId) funksiyasini yozing. flag — { name, percent, allow: [userId'lar], enabled }. enabled false bo'lsa har doim false. allow'da bo'lsa true. Aks holda bucket(name + \":\" + userId) < percent. bucket: h = 0; har belgi uchun h = (h * 31 + charCode) >>> 0; natija h % 100.",
            starter: `function isEnabled(flag, userId) {
  // Yechimingiz
}`,
            solution: `function isEnabled(flag, userId) {
  if (!flag.enabled) return false;
  if (flag.allow.includes(userId)) return true;
  let h = 0;
  for (const ch of flag.name + ":" + userId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 100 < flag.percent;
}`,
            tests: [
              { call: `isEnabled({ name: "new-checkout", percent: 0, allow: ["u_admin"], enabled: true }, "u_admin")`, expected: true },
              { call: `isEnabled({ name: "new-checkout", percent: 100, allow: [], enabled: false }, "u_1")`, expected: false },
              { call: `isEnabled({ name: "new-checkout", percent: 100, allow: [], enabled: true }, "u_1")`, expected: true },
              { call: `Array.from({ length: 1000 }, (_, i) => isEnabled({ name: "x", percent: 30, allow: [], enabled: true }, "u" + i)).filter(Boolean).length > 200`, expected: true },
              { call: `(() => { const f = { name: "x", percent: 50, allow: [], enabled: true }; return isEnabled(f, "u42") === isEnabled(f, "u42"); })()`, expected: true },
            ],
          },
          quiz: [
            {
              question: "Feature flag'ning asosiy foydasi?",
              options: ["Kod tezlashadi", "Funksiyani deploy'siz yoqish/o'chirish va bosqichma-bosqich chiqarish", "Testlar kerak emas", "Xavfsizlik"],
              answerIndex: 1,
              explanation: "Deploy va release ajraladi, xavf kamayadi.",
            },
            {
              question: "Foiz bo'yicha rollout nima uchun deterministik bo'lishi kerak?",
              options: ["Tezlik uchun", "Foydalanuvchi har safar bir xil versiyani ko'rishi uchun", "Log uchun", "Kerak emas"],
              answerIndex: 1,
              explanation: "Aks holda tajriba buziladi va metrikalar ishonchsiz bo'ladi.",
            },
            {
              question: "Deploy'dan keyin nima qilinadi?",
              options: ["Darhol keyingi vazifa", "Metrikalar, loglar va xatolarni kuzatish", "Hech narsa", "Flag'ni o'chirish"],
              answerIndex: 1,
              explanation: "Kuzatish muammoni foydalanuvchilardan oldin aniqlaydi.",
            },
          ],
        },
        {
          title: "Yakuniy loyiha: buyurtmalar servisi",
          minutes: 25,
          kind: "practice",
          hook: "Barcha kurslar bitta loyihada birlashadi: NestJS, PostgreSQL, Redis, RabbitMQ/Kafka, JWT, testlar, Docker va CI. Bu loyiha portfolioingizning markazi bo'ladi.",
          theory: [
            {
              heading: "Loyiha talablari",
              body: [
                "**Repoly Orders** — buyurtmalar servisi. Funksiyalar: ro'yxatdan o'tish va login (argon2, access + refresh rotation, Google OAuth ixtiyoriy); mahsulotlar katalogi (Redis kesh bilan); buyurtma yaratish (DTO, tranzaksiya, ombor atomar kamayadi, `Idempotency-Key`); to'lov (soxta provayder webhook'i: imzo, dedup, holatlar mashinasi); `order.paid` event'i outbox orqali brokerga; notifications worker'i (idempotent consumer, DLQ).",
                "Admin uchun: buyurtmalar ro'yxati (cursor pagination, filtr), RBAC (`admin`, `support`, `customer`). Real vaqt: buyurtma holati WebSocket orqali. Frontend ixtiyoriy: Nuxt 3'da buyurtma sahifasi.",
              ],
            },
            {
              heading: "Sifat talablari",
              body: [
                "Har bir modul uchun unit testlar va Testcontainers bilan integration testlar; `docker compose up` bilan butun muhit ishga tushadi; multi-stage Dockerfile; GitHub Actions: lint, typecheck, test, build; pino loglar, `/metrics` (Prometheus), Sentry; Swagger hujjati; README'da arxitektura sxemasi va ADR'lar.",
                "Tavsiya etilgan tartib: 1-hafta — auth va katalog; 2-hafta — buyurtma va tranzaksiyalar; 3-hafta — to'lov, outbox, worker; 4-hafta — testlar, Docker, CI, monitoring va hujjat. Har bosqichni alohida PR bilan, o'zingizga code review qilib boring.",
              ],
            },
          ],
          samples: [
            {
              label: "Loyiha tuzilmasi",
              language: "text",
              code: `repoly-orders/
  apps/
    api/                 NestJS: auth, catalog, orders, payments, admin, gateway
    worker/              notifications consumer (RabbitMQ yoki Kafka)
  libs/
    contracts/           event turlari: OrderCreatedV1, OrderPaidV1
  prisma/
    schema.prisma
    migrations/
  docker-compose.yml     postgres, redis, rabbitmq, api, worker
  .github/workflows/ci.yml
  docs/
    architecture.md
    adr/0001-outbox.md`,
            },
            {
              label: "Asosiy oqim",
              language: "text",
              code: `POST /orders (Idempotency-Key)
  └─ tx: stock -= qty, order(pending), outbox(order.created)
POST /webhooks/payments  (imzo + dedup)
  └─ tx: payment(paid), order(paid), outbox(order.paid)
outbox relay ──▶ broker ──▶ worker: email/SMS (idempotent, DLQ)
                        └─▶ gateway: WebSocket "order:status"`,
            },
          ],
          keyConcepts: [
            { term: "Portfolio loyiha", meaning: "Intervyuda ko'rsatiladigan, production darajasiga yaqin ish." },
            { term: "Vertical slice", meaning: "Funksiyani barcha qatlamlar bo'ylab to'liq qurish." },
            { term: "README", meaning: "Loyihani ishga tushirish, arxitektura va qarorlar tavsifi." },
            { term: "Self-review", meaning: "PR'ni review checklist bo'yicha o'zingiz tekshirish." },
          ],
          mistakes: [
            { wrong: "Hamma narsani bitta katta commit bilan yozish", why: "Jarayon ko'rinmaydi. Kichik PR'lar tarixi ham portfolio qismi." },
            { wrong: "Testlarni oxiriga qoldirish", why: "Oxirida vaqt qolmaydi. Har modul bilan birga yozing." },
            { wrong: "README'siz repo", why: "Intervyuer loyihani ishga tushira olmaydi va baholay olmaydi." },
          ],
          realWorld: [
            "Bu loyihadagi har bir qism ish e'lonidagi bitta talabga mos keladi.",
            "Intervyuda \"loyihangizdagi eng qiyin muammo nima edi?\" savoliga outbox yoki idempotentlik tajribangiz kuchli javob bo'ladi.",
            "GitHub'dagi yashil CI va testlar coverage badge'i ishonchni oshiradi.",
          ],
          challenge: {
            prompt: "placeOrder(state, req) funksiyasini yozing — loyiha yadrosi. state — { stock: { [productId]: son }, orders: [], outbox: [], idempotency: { [key]: orderId } }. req — { key, userId, productId, qty }. Qoidalar: key bo'sh bo'lsa Error(\"idempotency_key_required\"); key oldin ishlatilgan bo'lsa yangi state yaratmasdan { state, order: mavjud buyurtma, replay: true }; qty musbat butun bo'lmasa Error(\"invalid_qty\"); stock yetmasa Error(\"out_of_stock\"). Aks holda yangi state (asl o'zgarmasin): stock kamayadi, orders'ga { id: \"o_\" + (orders.length + 1), userId, productId, qty, status: \"pending\" }, outbox'ga { type: \"order.created\", orderId }, idempotency[key] = id. { state, order, replay: false } qaytaring.",
            starter: `function placeOrder(state, req) {
  // Yechimingiz
}`,
            solution: `function placeOrder(state, req) {
  if (!req.key) throw new Error("idempotency_key_required");
  if (state.idempotency[req.key]) {
    const order = state.orders.find((o) => o.id === state.idempotency[req.key]);
    return { state, order, replay: true };
  }
  if (!Number.isInteger(req.qty) || req.qty <= 0) throw new Error("invalid_qty");
  if ((state.stock[req.productId] || 0) < req.qty) throw new Error("out_of_stock");
  const order = { id: "o_" + (state.orders.length + 1), userId: req.userId, productId: req.productId, qty: req.qty, status: "pending" };
  return {
    state: {
      stock: { ...state.stock, [req.productId]: state.stock[req.productId] - req.qty },
      orders: [...state.orders, order],
      outbox: [...state.outbox, { type: "order.created", orderId: order.id }],
      idempotency: { ...state.idempotency, [req.key]: order.id },
    },
    order,
    replay: false,
  };
}`,
            tests: [
              { call: `placeOrder({ stock: { p1: 5 }, orders: [], outbox: [], idempotency: {} }, { key: "k1", userId: "u1", productId: "p1", qty: 2 })`, expected: { state: { stock: { p1: 3 }, orders: [{ id: "o_1", userId: "u1", productId: "p1", qty: 2, status: "pending" }], outbox: [{ type: "order.created", orderId: "o_1" }], idempotency: { k1: "o_1" } }, order: { id: "o_1", userId: "u1", productId: "p1", qty: 2, status: "pending" }, replay: false } },
              { call: `(() => { const s0 = { stock: { p1: 5 }, orders: [], outbox: [], idempotency: {} }; const r1 = placeOrder(s0, { key: "k1", userId: "u1", productId: "p1", qty: 2 }); const r2 = placeOrder(r1.state, { key: "k1", userId: "u1", productId: "p1", qty: 2 }); return [r2.replay, r2.state.stock.p1, r2.state.orders.length, s0.stock.p1]; })()`, expected: [true, 3, 1, 5] },
              { call: `(() => { try { placeOrder({ stock: { p1: 1 }, orders: [], outbox: [], idempotency: {} }, { key: "k", userId: "u", productId: "p1", qty: 2 }); } catch (e) { return e.message; } })()`, expected: "out_of_stock" },
              { call: `(() => { try { placeOrder({ stock: {}, orders: [], outbox: [], idempotency: {} }, { key: "", userId: "u", productId: "p1", qty: 1 }); } catch (e) { return e.message; } })()`, expected: "idempotency_key_required" },
            ],
          },
          quiz: [
            {
              question: "Takroriy Idempotency-Key bilan so'rov kelsa?",
              options: ["Yangi buyurtma", "Mavjud buyurtma qaytariladi, ombor o'zgarmaydi", "500 xato", "Ombor ikki barobar kamayadi"],
              answerIndex: 1,
              explanation: "Amal faqat bir marta bajariladi.",
            },
            {
              question: "Buyurtma va order.created event'i qanday yaxlit saqlanadi?",
              options: ["Ikki alohida so'rov", "Bitta tranzaksiyada outbox jadvali bilan", "Faqat Kafka'ga yozish", "Kesh orqali"],
              answerIndex: 1,
              explanation: "Outbox pattern dual write muammosini hal qiladi.",
            },
            {
              question: "Loyihaning eng muhim hujjati?",
              options: ["package.json", "README: ishga tushirish, arxitektura, qarorlar", "LICENSE", ".gitignore"],
              answerIndex: 1,
              explanation: "README loyihani boshqalar uchun tushunarli va ishga tushiriladigan qiladi.",
            },
          ],
        },
      ],
    },
  ],
});

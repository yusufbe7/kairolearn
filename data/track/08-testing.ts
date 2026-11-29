import { defineCourse } from "./define";

export const TESTING = defineCourse({
  slug: "testing-quality",
  title: "Testlar va code review",
  subtitle: "Jest/Vitest bilan unit va integration testlar, mock'lar va sifatli code review.",
  difficulty: "intermediate",
  hours: 40,
  projectCount: 1,
  tags: ["Jest", "Vitest", "Testing", "Code review"],
  resources: [
    { label: "Jest hujjatlari", url: "https://jestjs.io/docs/getting-started" },
    { label: "Vitest hujjatlari", url: "https://vitest.dev/guide/" },
    { label: "NestJS — Testing", url: "https://docs.nestjs.com/fundamentals/testing" },
    { label: "Google — Code Review Developer Guide", url: "https://google.github.io/eng-practices/review/" },
  ],
  sections: [
    {
      title: "Unit testlar",
      difficulty: "intermediate",
      lessons: [
        {
          title: "Test piramidasi va Jest/Vitest asoslari",
          minutes: 17,
          kind: "theory",
          hook: "Testlar — o'zgartirishdan qo'rqmaslik uchun xavfsizlik to'ri. Ularsiz har bir refactoring production'da tekshiriladi.",
          theory: [
            {
              heading: "Test piramidasi",
              body: [
                "Pastda ko'p va tez **unit** testlar (bitta funksiya yoki service, tashqi bog'liqliklarsiz, millisekundlar). O'rtada **integration** testlar (haqiqiy baza, HTTP, modul birikmasi, soniyalar). Tepada kam **e2e** testlar (butun tizim, foydalanuvchi ssenariysi, sekin va mo'rt).",
                "Maqsad 100% coverage emas, balki muhim biznes qoidalar va xatoli holatlarning himoyalanganligi. Coverage faqat qaysi kod umuman tekshirilmaganini ko'rsatadi.",
              ],
            },
            {
              heading: "Testning tuzilishi: AAA",
              body: [
                "Har bir test uch qismdan iborat: **Arrange** (ma'lumot va bog'liqliklarni tayyorlash), **Act** (tekshiriladigan amalni bajarish), **Assert** (natijani tekshirish). Bitta test bitta xulqni tekshiradi va nomi uni aniq aytadi: `\"balans yetmasa InsufficientFunds xatosini tashlaydi\"`.",
                "Jest va Vitest API'si deyarli bir xil: `describe`, `it/test`, `expect(x).toBe()`, `toEqual()` (chuqur tenglik), `toThrow()`, `beforeEach`. NestJS standart holda Jest bilan keladi, Vite asosidagi loyihalarda (Nuxt) Vitest ishlatiladi.",
              ],
            },
            {
              heading: "Yaxshi test belgilari",
              body: [
                "Tez, mustaqil (tartibga bog'liq emas), deterministik (vaqt va tasodifga bog'liq emas — soatni mock qiling), o'qilishi oson. Testlar implementatsiya tafsilotlarini emas, **xulqni** tekshiradi: ichki funksiya nomini o'zgartirish testni buzmasligi kerak.",
                "Bug topilganda avval uni takrorlaydigan test yoziladi, keyin tuzatiladi. Shunda u qaytib kelmaydi (regression test).",
              ],
            },
          ],
          samples: [
            {
              label: "Oddiy unit test",
              language: "typescript",
              code: `// discount.ts
export function applyDiscount(totalTiyin: number, code?: string) {
  if (totalTiyin < 0) throw new Error("Summa manfiy bo'lishi mumkin emas");
  if (code === "WELCOME10") return Math.round(totalTiyin * 0.9);
  return totalTiyin;
}

// discount.spec.ts
describe("applyDiscount", () => {
  it("WELCOME10 kodi bilan 10% chegirma beradi", () => {
    expect(applyDiscount(100_000, "WELCOME10")).toBe(90_000);
  });

  it("noma'lum kod summani o'zgartirmaydi", () => {
    expect(applyDiscount(100_000, "XYZ")).toBe(100_000);
  });

  it("manfiy summada xato tashlaydi", () => {
    expect(() => applyDiscount(-1)).toThrow("manfiy");
  });
});`,
            },
            {
              label: "Vaqtni boshqarish",
              language: "typescript",
              code: `beforeEach(() => {
  jest.useFakeTimers().setSystemTime(new Date("2026-11-29T10:00:00Z"));
});

it("muddati o'tgan kuponni rad etadi", () => {
  expect(isCouponValid({ expiresAt: new Date("2026-11-28") })).toBe(false);
});`,
            },
          ],
          keyConcepts: [
            { term: "Unit test", meaning: "Bitta birlikni izolyatsiyada tekshiradigan tez test." },
            { term: "AAA", meaning: "Arrange, Act, Assert: testning uch qismi." },
            { term: "toEqual / toBe", meaning: "Chuqur tenglik va aniq (===) tenglik." },
            { term: "Regression test", meaning: "Topilgan bug qaytmasligini kafolatlaydigan test." },
          ],
          mistakes: [
            { wrong: "Bitta testda o'nta narsani tekshirish", why: "Yiqilganda nima buzilganini tushunish qiyin." },
            { wrong: "new Date() yoki Math.random() ga bog'liq test", why: "Ba'zan o'tadi, ba'zan yiqiladi (flaky). Vaqt va tasodifni boshqaring." },
            { wrong: "Faqat muvaffaqiyatli holatni tekshirish", why: "Bug'lar asosan chegaraviy va xatoli holatlarda bo'ladi." },
          ],
          realWorld: [
            "CI'da har bir PR uchun testlar ishga tushadi va yiqilsa merge bloklanadi.",
            "Ish e'lonida \"Unit va integration testlarni yozish\" kundalik vazifa sifatida ko'rsatilgan.",
            "Coverage hisobotlari (Codecov) PR'da yangi kodning qancha qismi testlanganini ko'rsatadi.",
          ],
          challenge: {
            prompt: "Mini test runner yozing: runSuite(fn, cases). cases — [{ name, args: [...], expected }] yoki [{ name, args, throws: true }]. Har bir holatda fn(...args) chaqiring. expected bo'lsa JSON.stringify bo'yicha solishtiring, throws: true bo'lsa xato chiqishini tekshiring. { passed: son, failed: [yiqilgan test nomlari] } qaytaring.",
            starter: `function runSuite(fn, cases) {
  // Yechimingiz
}`,
            solution: `function runSuite(fn, cases) {
  let passed = 0;
  const failed = [];
  for (const c of cases) {
    let ok;
    try {
      const result = fn(...c.args);
      ok = c.throws ? false : JSON.stringify(result) === JSON.stringify(c.expected);
    } catch {
      ok = Boolean(c.throws);
    }
    if (ok) passed++;
    else failed.push(c.name);
  }
  return { passed, failed };
}`,
            tests: [
              { call: `runSuite((a, b) => a + b, [{ name: "qo'shadi", args: [2, 3], expected: 5 }, { name: "noto'g'ri kutish", args: [1, 1], expected: 3 }])`, expected: { passed: 1, failed: ["noto'g'ri kutish"] } },
              { call: `runSuite((x) => { if (x < 0) throw new Error("manfiy"); return x; }, [{ name: "manfiyda xato", args: [-1], throws: true }, { name: "musbat", args: [4], expected: 4 }, { name: "xato kutilgan, lekin yo'q", args: [1], throws: true }])`, expected: { passed: 2, failed: ["xato kutilgan, lekin yo'q"] } },
            ],
          },
          quiz: [
            {
              question: "Test piramidasining asosida qaysi testlar?",
              options: ["E2E", "Integration", "Unit", "Manual"],
              answerIndex: 2,
              explanation: "Unit testlar eng tez va arzon, shuning uchun ular eng ko'p bo'ladi.",
            },
            {
              question: "Obyektlarni chuqur solishtirish uchun?",
              options: ["toBe", "toEqual", "toBeTruthy", "toContain"],
              answerIndex: 1,
              explanation: "toBe havolani solishtiradi, toEqual esa ichki qiymatlarni.",
            },
            {
              question: "Bug topilganda birinchi qadam?",
              options: ["Darhol tuzatish", "Bug'ni takrorlaydigan test yozish", "Testlarni o'chirish", "Issue yopish"],
              answerIndex: 1,
              explanation: "Avval yiqiladigan test, keyin tuzatish: bug qaytmasligi kafolatlanadi.",
            },
          ],
        },
        {
          title: "Mock, stub va spy",
          minutes: 16,
          kind: "practice",
          hook: "Unit testda haqiqiy to'lov API'si chaqirilmaydi. Mock'lar tashqi dunyoni nazorat ostidagi soxtasi bilan almashtiradi.",
          theory: [
            {
              heading: "Test dublyorlari",
              body: [
                "**Stub** — oldindan belgilangan javob qaytaradi (`findUser` doim Ali'ni qaytaradi). **Spy** — chaqiruvlarni yozib boradi: necha marta, qanday argumentlar bilan. **Mock** — ikkalasini birlashtiradi va kutilgan chaqiruvlarni tekshiradi. **Fake** — soddalashtirilgan ishlaydigan versiya (xotiradagi repository).",
                "Jest'da `jest.fn()` spy/mock yaratadi: `mockReturnValue`, `mockResolvedValue`, `mockRejectedValue` va `expect(fn).toHaveBeenCalledWith(...)`.",
              ],
            },
            {
              heading: "Nimani mock qilish kerak",
              body: [
                "Tashqi va sekin narsalar: HTTP API, email/SMS, to'lov, vaqt, tasodif, ba'zan baza. O'z domen mantiqingizni mock qilmang: aks holda test faqat mock'ni tekshiradi.",
                "Haddan tashqari mock — mo'rt testlar belgisi: har refactoring'da o'nlab test buziladi. Bunday holda kodni soddaroq bog'liqliklarga ajratish yoki fake ishlatish yaxshiroq.",
              ],
            },
          ],
          samples: [
            {
              label: "jest.fn() bilan service testi",
              language: "typescript",
              code: `const payments = { charge: jest.fn().mockResolvedValue({ id: "tx_1" }) };
const orders = { markPaid: jest.fn() };
const service = new CheckoutService(payments as any, orders as any);

it("to'lov muvaffaqiyatli bo'lsa buyurtmani paid qiladi", async () => {
  await service.checkout("o_1", 50_000);

  expect(payments.charge).toHaveBeenCalledWith(50_000, "o_1");
  expect(orders.markPaid).toHaveBeenCalledWith("o_1", "tx_1");
});

it("to'lov xatosida buyurtmani o'zgartirmaydi", async () => {
  payments.charge.mockRejectedValueOnce(new Error("declined"));
  await expect(service.checkout("o_2", 10)).rejects.toThrow("declined");
  expect(orders.markPaid).not.toHaveBeenCalled();
});`,
            },
          ],
          keyConcepts: [
            { term: "Stub", meaning: "Tayyor javob qaytaruvchi soxta bog'liqlik." },
            { term: "Spy", meaning: "Chaqiruvlarni yozib boruvchi funksiya." },
            { term: "Mock", meaning: "Chaqiruvlar kutilgandek bo'lganini tekshiruvchi dublyor." },
            { term: "Fake", meaning: "Soddalashtirilgan, lekin ishlaydigan implementatsiya." },
          ],
          mistakes: [
            { wrong: "Testlar orasida mock holatini tozalamaslik", why: "Bir testning chaqiruvlari boshqasiga o'tadi. jest.clearAllMocks() yoki clearMocks: true." },
            { wrong: "Testlanayotgan klassning o'zini mock qilish", why: "Test haqiqiy kodni emas, mock'ni tekshiradi." },
            { wrong: "Har bir ichki chaqiruvni toHaveBeenCalled bilan tekshirish", why: "Testlar implementatsiyaga bog'lanib, refactoring'da buziladi." },
          ],
          realWorld: [
            "Tashqi API'lar uchun `nock` yoki `msw` HTTP darajasida soxta javoblar beradi.",
            "Email servisi testda fake bilan almashtirilib, yuborilgan xatlar ro'yxati tekshiriladi.",
            "NestJS'da `useValue` orqali mock provider berish standart usul.",
          ],
          challenge: {
            prompt: "createSpy(impl) funksiyasini yozing. U chaqirilganda impl(...args) natijasini qaytaradigan funksiya qaytarsin (impl berilmasa undefined). Funksiyada calls (har chaqiruv argumentlari massivi) va callCount xossalari bo'lsin, shuningdek reset() metodi ularni tozalasin.",
            starter: `function createSpy(impl) {
  // Yechimingiz
}`,
            solution: `function createSpy(impl) {
  const spy = (...args) => {
    spy.calls.push(args);
    spy.callCount++;
    return impl ? impl(...args) : undefined;
  };
  spy.calls = [];
  spy.callCount = 0;
  spy.reset = () => { spy.calls = []; spy.callCount = 0; };
  return spy;
}`,
            tests: [
              { call: `(() => { const s = createSpy((x) => x * 2); const r = [s(2), s(5)]; return { r, calls: s.calls, n: s.callCount }; })()`, expected: { r: [4, 10], calls: [[2], [5]], n: 2 } },
              { call: `(() => { const s = createSpy(); s("a", 1); s.reset(); s("b"); return s.calls; })()`, expected: [["b"]] },
            ],
          },
          quiz: [
            {
              question: "Unit testda nimani mock qilish kerak?",
              options: ["Testlanayotgan funksiyani", "Tashqi API, vaqt, email kabi bog'liqliklarni", "Hamma narsani", "Hech narsani"],
              answerIndex: 1,
              explanation: "Tashqi va nodeterministik bog'liqliklar nazorat ostiga olinadi.",
            },
            {
              question: "Async funksiya xatosini simulyatsiya qilish uchun?",
              options: ["mockReturnValue", "mockRejectedValue", "mockClear", "toThrow"],
              answerIndex: 1,
              explanation: "mockRejectedValue rad etilgan Promise qaytaradi.",
            },
            {
              question: "Haddan tashqari mock nimaga olib keladi?",
              options: ["Tez testlarga", "Mo'rt, refactoring'da buziladigan testlarga", "Ko'proq coverage'ga", "Hech narsaga"],
              answerIndex: 1,
              explanation: "Testlar xulqni emas, ichki tuzilmani tekshira boshlaydi.",
            },
          ],
        },
        {
          title: "NestJS'da service testlari",
          minutes: 17,
          kind: "practice",
          hook: "NestJS'ning Test moduli DI konteynerini testda ham ishlatadi: haqiqiy service, soxta bog'liqliklar.",
          theory: [
            {
              heading: "Test.createTestingModule",
              body: [
                "`Test.createTestingModule({ providers: [...] }).compile()` haqiqiy ilova kabi DI konteyner yaratadi. Testlanayotgan service haqiqiy bo'ladi, uning bog'liqliklari esa `{ provide: X, useValue: mock }` bilan almashtiriladi. `moduleRef.get(Service)` service nusxasini beradi.",
                "Bu usul konstruktor imzosi o'zgarganda ham testlarni barqaror qiladi: siz faqat provider'larni sozlaysiz, `new Service(a, b, c)`ni qo'lda yozmaysiz.",
              ],
            },
            {
              heading: "Nimalar testlanadi",
              body: [
                "Service'dagi biznes qoidalar: to'g'ri holatda natija, har bir xatoli shart uchun to'g'ri xato, tashqi bog'liqliklar to'g'ri argumentlar bilan chaqirilgani (yoki chaqirilmagani). Guard va pipe'lar ham alohida unit testlanadi: `ExecutionContext`ni soxtalashtirib.",
                "Controller testlari odatda yupqa bo'ladi: ular integration/e2e testlarda yaxshiroq tekshiriladi.",
              ],
            },
          ],
          samples: [
            {
              label: "OrdersService testi",
              language: "typescript",
              code: `describe("OrdersService", () => {
  let service: OrdersService;
  const repo = { findProduct: jest.fn(), createOrder: jest.fn() };
  const clock = { now: () => new Date("2026-11-29T10:00:00Z") };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: ORDERS_REPO, useValue: repo },
        { provide: CLOCK, useValue: clock },
      ],
    }).compile();
    service = moduleRef.get(OrdersService);
  });

  it("omborda yetarli bo'lmasa OutOfStockError", async () => {
    repo.findProduct.mockResolvedValue({ id: "p1", stock: 1, priceTiyin: 1000 });
    await expect(service.place({ productId: "p1", qty: 2 })).rejects.toBeInstanceOf(OutOfStockError);
    expect(repo.createOrder).not.toHaveBeenCalled();
  });
});`,
            },
          ],
          keyConcepts: [
            { term: "TestingModule", meaning: "Test uchun yaratilgan DI konteyner." },
            { term: "useValue mock", meaning: "Provider o'rniga soxta obyekt berish." },
            { term: "rejects.toThrow", meaning: "Async xatoni tekshirish." },
            { term: "Clock injection", meaning: "Vaqtni provider qilib berish: testda boshqariladi." },
          ],
          mistakes: [
            { wrong: "beforeEach'da mock'larni tozalamaslik", why: "Oldingi testning mockResolvedValue'si keyingisiga ta'sir qiladi." },
            { wrong: "Service ichida new Date()", why: "Vaqtga bog'liq qoidalarni test qilish qiyin. Clock'ni inject qiling." },
            { wrong: "Testda haqiqiy PrismaService'ni ishlatib unit test deb atash", why: "Bu integration test: sekin va bazaga bog'liq. Maqsadni aniq ajrating." },
          ],
          realWorld: [
            "Code review'da yangi biznes qoida bilan birga uning testi ham kutiladi.",
            "Guard'lar uchun soxta ExecutionContext yaratuvchi yordamchi funksiyalar loyihada umumiy util sifatida saqlanadi.",
            "`--coverage` bayrog'i bilan qaysi service shoxlari tekshirilmaganini ko'rish mumkin.",
          ],
          challenge: {
            prompt: "createOrderService({ repo, clock }) funksiyasini yozing. place({ productId, qty }) metodi: qty musbat butun son bo'lmasa Error(\"invalid_qty\"); repo.findProduct(productId) null bo'lsa Error(\"not_found\"); stock < qty bo'lsa Error(\"out_of_stock\"); aks holda repo.createOrder({ productId, qty, totalTiyin: narx * qty, createdAt: clock.now() }) natijasini qaytarsin. Barcha metodlar sinxron.",
            starter: `function createOrderService({ repo, clock }) {
  // Yechimingiz
}`,
            solution: `function createOrderService({ repo, clock }) {
  return {
    place({ productId, qty }) {
      if (!Number.isInteger(qty) || qty <= 0) throw new Error("invalid_qty");
      const product = repo.findProduct(productId);
      if (!product) throw new Error("not_found");
      if (product.stock < qty) throw new Error("out_of_stock");
      return repo.createOrder({ productId, qty, totalTiyin: product.priceTiyin * qty, createdAt: clock.now() });
    },
  };
}`,
            tests: [
              { call: `createOrderService({ repo: { findProduct: () => ({ stock: 5, priceTiyin: 1000 }), createOrder: (o) => o }, clock: { now: () => "2026-11-29" } }).place({ productId: "p1", qty: 3 })`, expected: { productId: "p1", qty: 3, totalTiyin: 3000, createdAt: "2026-11-29" } },
              { call: `(() => { const created = []; const s = createOrderService({ repo: { findProduct: () => ({ stock: 1, priceTiyin: 1 }), createOrder: (o) => created.push(o) }, clock: { now: () => 0 } }); try { s.place({ productId: "p", qty: 2 }); } catch (e) { return [e.message, created.length]; } })()`, expected: ["out_of_stock", 0] },
              { call: `(() => { try { createOrderService({ repo: { findProduct: () => null }, clock: {} }).place({ productId: "x", qty: 1 }); } catch (e) { return e.message; } })()`, expected: "not_found" },
              { call: `(() => { try { createOrderService({ repo: {}, clock: {} }).place({ productId: "x", qty: 0 }); } catch (e) { return e.message; } })()`, expected: "invalid_qty" },
            ],
          },
          quiz: [
            {
              question: "TestingModule'da bog'liqlik qanday almashtiriladi?",
              options: ["new bilan", "{ provide: TOKEN, useValue: mock }", "Global o'zgaruvchi", "Mumkin emas"],
              answerIndex: 1,
              explanation: "DI konteyner token bo'yicha mock'ni beradi.",
            },
            {
              question: "Vaqtga bog'liq qoidani testlash uchun eng yaxshi yo'l?",
              options: ["Testni kerakli kunda ishga tushirish", "Clock'ni provider qilib inject qilish yoki fake timers", "sleep()", "Testni o'chirish"],
              answerIndex: 1,
              explanation: "Vaqt boshqariladigan bog'liqlikka aylanadi.",
            },
            {
              question: "Xatoli holatda yana nima tekshiriladi?",
              options: ["Hech narsa", "Keraksiz yon ta'sir (masalan createOrder) bo'lmaganligi", "Log formati", "Kod uslubi"],
              answerIndex: 1,
              explanation: "Xato bo'lganda ma'lumot o'zgarmasligi ham muhim xulq.",
            },
          ],
        },
      ],
    },
    {
      title: "Integration va sifat",
      difficulty: "advanced",
      lessons: [
        {
          title: "Integration test: Supertest va Testcontainers",
          minutes: 20,
          kind: "practice",
          hook: "Unit testlar o'tdi, lekin endpoint 500 qaytaradi? Integration test HTTP, DTO, guard va bazani birgalikda tekshiradi.",
          theory: [
            {
              heading: "Supertest bilan HTTP testlar",
              body: [
                "Supertest ilovani portga chiqarmasdan HTTP so'rov yuboradi: `request(app.getHttpServer()).post(\"/orders\").send(body).expect(201)`. Bu marshrut, ValidationPipe, guard, filter va javob formatini birgalikda tekshiradi.",
                "Har bir endpoint uchun kamida: muvaffaqiyatli holat, validatsiya xatosi (400/422), autentifikatsiyasiz (401), ruxsatsiz (403) va topilmagan (404) holatlar tekshiriladi.",
              ],
            },
            {
              heading: "Haqiqiy baza: Testcontainers",
              body: [
                "Mock baza SQL xatolarini, unique cheklovlarni va tranzaksiyalarni tekshirmaydi. **Testcontainers** test vaqtida Docker'da haqiqiy PostgreSQL, Redis yoki RabbitMQ ishga tushiradi va test tugagach o'chiradi. Migratsiyalar shu bazaga qo'llanadi va test production'ga yaqin muhitda ishlaydi.",
                "Testlar orasida ma'lumotni tozalash: har test oldidan jadvallarni `TRUNCATE` qilish yoki har testni tranzaksiyada bajarib, oxirida rollback qilish.",
              ],
            },
          ],
          samples: [
            {
              label: "Testcontainers + Supertest",
              language: "typescript",
              code: `let app: INestApplication;
let pg: StartedPostgreSqlContainer;

beforeAll(async () => {
  pg = await new PostgreSqlContainer("postgres:16-alpine").start();
  process.env.DATABASE_URL = pg.getConnectionUri();
  execSync("npx prisma migrate deploy");

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = moduleRef.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.init();
}, 60_000);

afterAll(async () => {
  await app.close();
  await pg.stop();
});

it("POST /orders validatsiyadan o'tmasa 400", () =>
  request(app.getHttpServer())
    .post("/orders")
    .set("Authorization", \`Bearer \${token}\`)
    .send({ productId: "not-a-uuid", quantity: 0 })
    .expect(400));`,
            },
          ],
          keyConcepts: [
            { term: "Supertest", meaning: "Node.js HTTP serveriga testdan so'rov yuboruvchi kutubxona." },
            { term: "Testcontainers", meaning: "Testda Docker orqali haqiqiy servislarni ishga tushirish." },
            { term: "Test isolation", meaning: "Har test toza ma'lumot bilan, bir-biriga ta'sirsiz ishlashi." },
            { term: "Contract", meaning: "Endpoint kutilgan status, body va header'larni qaytarishi." },
          ],
          mistakes: [
            { wrong: "Integration testlarni umumiy dev bazada ishlatish", why: "Ma'lumot aralashadi va testlar tasodifiy yiqiladi." },
            { wrong: "Faqat 200 holatini tekshirish", why: "Xavfsizlik (401/403) va validatsiya xatolari tekshirilmay qoladi." },
            { wrong: "Testlar ketma-ket tartibga bog'liq", why: "Bittasi yiqilsa, qolganlari ham tushunarsiz yiqiladi." },
          ],
          realWorld: [
            "GitHub Actions'da Docker mavjud, shuning uchun Testcontainers CI'da ham ishlaydi.",
            "Pact kabi vositalar mikroservislar o'rtasidagi kontraktni (consumer-driven contract) tekshiradi.",
            "Muhim oqimlar (ro'yxatdan o'tish → buyurtma → to'lov) uchun bir nechta e2e ssenariy yoziladi.",
          ],
          challenge: {
            prompt: "checkResponse(res, expected) funksiyasini yozing. res — { status, headers, body }. expected — { status?, headers?: {}, body?: {} } (body'da faqat ko'rsatilgan maydonlar tekshiriladi, chuqurlik 1). Farqlar ro'yxatini qaytaring: \"status: kutildi X, keldi Y\", \"header <nom>: kutildi X, keldi Y\" (header nomlari kichik harfda solishtiriladi), \"body.<maydon>: kutildi X, keldi Y\" (qiymatlar JSON.stringify bilan). Hammasi mos bo'lsa bo'sh massiv.",
            starter: `function checkResponse(res, expected) {
  // Yechimingiz
}`,
            solution: `function checkResponse(res, expected) {
  const diffs = [];
  const s = (v) => JSON.stringify(v);
  if (expected.status !== undefined && res.status !== expected.status) {
    diffs.push("status: kutildi " + expected.status + ", keldi " + res.status);
  }
  const headers = {};
  for (const [k, v] of Object.entries(res.headers || {})) headers[k.toLowerCase()] = v;
  for (const [k, v] of Object.entries(expected.headers || {})) {
    const got = headers[k.toLowerCase()];
    if (got !== v) diffs.push("header " + k.toLowerCase() + ": kutildi " + v + ", keldi " + got);
  }
  for (const [k, v] of Object.entries(expected.body || {})) {
    const got = (res.body || {})[k];
    if (s(got) !== s(v)) diffs.push("body." + k + ": kutildi " + s(v) + ", keldi " + s(got));
  }
  return diffs;
}`,
            tests: [
              { call: `checkResponse({ status: 201, headers: { Location: "/orders/9" }, body: { id: 9, status: "pending" } }, { status: 201, headers: { location: "/orders/9" }, body: { status: "pending" } })`, expected: [] },
              { call: `checkResponse({ status: 500, headers: {}, body: { message: "x" } }, { status: 400, body: { message: "x", errors: ["qty"] } })`, expected: ["status: kutildi 400, keldi 500", "body.errors: kutildi [\"qty\"], keldi undefined"] },
            ],
          },
          quiz: [
            {
              question: "Supertest nimani tekshirishga imkon beradi?",
              options: ["Faqat funksiyani", "HTTP qatlamini: marshrut, pipe, guard, filter birgalikda", "Faqat bazani", "UI'ni"],
              answerIndex: 1,
              explanation: "So'rov ilovaning butun HTTP oqimidan o'tadi.",
            },
            {
              question: "Testcontainers'ning afzalligi?",
              options: ["Mock'dan tezroq", "Haqiqiy baza bilan production'ga yaqin test", "Docker kerak emas", "Kod yozish shart emas"],
              answerIndex: 1,
              explanation: "Unique cheklovlar, tranzaksiyalar va SQL xatolari haqiqatan tekshiriladi.",
            },
            {
              question: "Endpoint uchun minimal tekshiruvlar to'plamiga nima kiradi?",
              options: ["Faqat 200", "200, 400, 401, 403, 404", "Faqat 500", "Faqat performance"],
              answerIndex: 1,
              explanation: "Muvaffaqiyat, validatsiya va xavfsizlik holatlari birga tekshiriladi.",
            },
          ],
        },
        {
          title: "Code review: qanday tekshirish va qanday yozish",
          minutes: 16,
          kind: "theory",
          hook: "Code review — bug qidirish emas, jamoa bilimini almashish va arxitektura standartlarini saqlash jarayoni.",
          theory: [
            {
              heading: "Review'da nimaga qaraladi",
              body: [
                "Tartib bo'yicha: 1) **To'g'rilik** — kod vazifani bajaradimi, chegaraviy holatlar? 2) **Xavfsizlik** — validatsiya, ruxsatlar, secret'lar, injection. 3) **Dizayn** — mantiq to'g'ri qatlamdami, loyiha kelishuvlariga mosmi? 4) **Testlar** — yangi xulq testlanganmi? 5) **O'qilishi** — nomlar, murakkablik. 6) **Performance** — N+1, indeks, katta sikllar.",
                "Formatlash va uslub (bo'sh joylar, qavslar) review'da muhokama qilinmaydi: buni Prettier va ESLint avtomatik hal qiladi.",
              ],
            },
            {
              heading: "Kommentariya yozish madaniyati",
              body: [
                "Kodni tanqid qiling, odamni emas. Sababini tushuntiring va taklif bering: \"Bu yerda `findMany` sikl ichida, 100 ta buyurtmada 100 ta so'rov bo'ladi. `include` bilan bitta so'rovga o'tkazsak bo'ladimi?\". Majburiy va ixtiyoriy izohlarni ajrating: `nit:` (mayda), `question:`, `blocking:`.",
                "PR muallifi sifatida: PR kichik bo'lsin (400 qatordan kam), tavsifda **nima** va **nima uchun** yozilsin, qanday test qilingani ko'rsatilsin. Katta o'zgarishni bir nechta PR'ga bo'ling.",
              ],
            },
          ],
          samples: [
            {
              label: "Yaxshi PR tavsifi",
              language: "markdown",
              code: `## Nima
Buyurtmani bekor qilish endpoint'i: POST /orders/:id/cancel

## Nima uchun
Mijozlar to'lovdan oldin buyurtmani bekor qila olmayotgan edi (TASK-412).

## Qanday
- OrdersService.cancel: faqat pending holatda ruxsat, boshqasida 409
- Omborga mahsulot qaytariladi (bitta tranzaksiyada)
- order.cancelled event'i outbox orqali yuboriladi

## Test
- Unit: 5 ta holat (pending, paid, boshqa foydalanuvchi, topilmadi, takroriy)
- Integration: 201, 401, 404, 409`,
            },
            {
              label: "Review izohlari",
              language: "text",
              code: `blocking: bu endpoint'da egalik tekshiruvi yo'q — istalgan foydalanuvchi
           boshqaning buyurtmasini bekor qila oladi (IDOR).
           where'ga userId qo'shsak bo'ladimi?

question: nima uchun bu yerda REPEATABLE READ kerak bo'ldi?

nit: \`data\` o'rniga \`cancelledOrder\` nomi aniqroq bo'larmidi?`,
            },
          ],
          keyConcepts: [
            { term: "Blocking", meaning: "Merge'dan oldin albatta tuzatilishi kerak bo'lgan izoh." },
            { term: "Nit", meaning: "Mayda, ixtiyoriy taklif." },
            { term: "Small PR", meaning: "Tez va sifatli review qilinadigan kichik o'zgarish." },
            { term: "Linters", meaning: "Uslub va oddiy xatolarni avtomatik tekshiruvchi vositalar." },
          ],
          mistakes: [
            { wrong: "2000 qatorli PR", why: "Hech kim uni chuqur o'qimaydi, bug'lar o'tib ketadi." },
            { wrong: "\"Bu kod yomon\" kabi izohlar", why: "Sabab va taklif yo'q, faqat muallifni xafa qiladi." },
            { wrong: "Formatlash bo'yicha bahslar", why: "Vaqt isrofi. Prettier sozlang va avtomatlashtiring." },
          ],
          realWorld: [
            "Ish e'lonida \"code review va texnik muhokamalarda ishtirok etish\" talabi aynan shu ko'nikma.",
            "GitHub'da CODEOWNERS fayli muhim modullar uchun majburiy reviewer'larni belgilaydi.",
            "Ko'p jamoalarda PR kamida bitta tasdiqsiz va yashil CI'siz merge qilinmaydi.",
          ],
          challenge: {
            prompt: "reviewDiff(lines) funksiyasini yozing. lines — qo'shilgan kod qatorlari. Har bir muammo uchun { line: qator raqami (1 dan), rule } qaytaring. Qoidalar (bir qatorda bir nechtasi bo'lishi mumkin, shu tartibda): \"console.log\" bor → \"no-console\"; \": any\" yoki \"as any\" bor → \"no-any\"; \"TODO\" bor → \"todo\"; /(password|secret|api_?key)\\s*[:=]\\s*[\"'][^\"']+[\"']/i ga mos → \"hardcoded-secret\".",
            starter: `function reviewDiff(lines) {
  // Yechimingiz
}`,
            solution: `function reviewDiff(lines) {
  const issues = [];
  lines.forEach((text, i) => {
    const line = i + 1;
    if (text.includes("console.log")) issues.push({ line, rule: "no-console" });
    if (text.includes(": any") || text.includes("as any")) issues.push({ line, rule: "no-any" });
    if (text.includes("TODO")) issues.push({ line, rule: "todo" });
    if (/(password|secret|api_?key)\\s*[:=]\\s*["'][^"']+["']/i.test(text)) issues.push({ line, rule: "hardcoded-secret" });
  });
  return issues;
}`,
            tests: [
              { call: `reviewDiff(["const user = await repo.find(id);", "console.log(user as any);", "const apiKey = \\"sk_live_123\\";", "// TODO: test yozish"])`, expected: [{ line: 2, rule: "no-console" }, { line: 2, rule: "no-any" }, { line: 3, rule: "hardcoded-secret" }, { line: 4, rule: "todo" }] },
              { call: `reviewDiff(["const password = config.get(\\"DB_PASSWORD\\");"])`, expected: [] },
            ],
          },
          quiz: [
            {
              question: "Review'da birinchi navbatda nima tekshiriladi?",
              options: ["Bo'sh joylar", "To'g'rilik va xavfsizlik", "O'zgaruvchi nomlari", "Commit vaqti"],
              answerIndex: 1,
              explanation: "Uslubni vositalar hal qiladi, odam esa mantiq va xavfsizlikka e'tibor beradi.",
            },
            {
              question: "Yaxshi PR hajmi?",
              options: ["Imkon qadar katta", "Kichik va bitta maqsadli", "Faqat 1 qator", "Hajm muhim emas"],
              answerIndex: 1,
              explanation: "Kichik PR tez va chuqur ko'rib chiqiladi.",
            },
            {
              question: "Yaxshi review izohi qanday?",
              options: ["\"Yomon\"", "Muammo, sabab va taklif bilan", "Faqat emoji", "Izoh shart emas"],
              answerIndex: 1,
              explanation: "Sabab va taklif muallifga nimani va nima uchun o'zgartirishni tushuntiradi.",
            },
          ],
        },
      ],
    },
  ],
});

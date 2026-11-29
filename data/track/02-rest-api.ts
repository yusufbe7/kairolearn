import { defineCourse } from "./define";

export const REST_API = defineCourse({
  slug: "rest-api-design",
  title: "REST API dizayni",
  subtitle: "Frontend va boshqa servislar sevadigan, kutilgandek ishlaydigan API'larni loyihalash.",
  difficulty: "beginner",
  hours: 30,
  projectCount: 1,
  tags: ["REST", "HTTP", "OpenAPI"],
  resources: [
    { label: "RFC 9110 — HTTP Semantics", url: "https://www.rfc-editor.org/rfc/rfc9110" },
    { label: "RFC 9457 — Problem Details", url: "https://www.rfc-editor.org/rfc/rfc9457" },
    { label: "OpenAPI Specification", url: "https://spec.openapis.org/oas/latest.html" },
  ],
  sections: [
    {
      title: "Asoslar",
      difficulty: "beginner",
      lessons: [
        {
          title: "Resurslar va URL dizayni",
          minutes: 14,
          kind: "theory",
          hook: "Yaxshi URL'ni ko'rgan dasturchi hujjatsiz ham API'dan foydalanishni boshlay oladi.",
          theory: [
            {
              heading: "REST — resurslar atrofida fikrlash",
              body: [
                "REST'da har bir narsa **resurs**: foydalanuvchi, buyurtma, mahsulot. URL resursni ko'rsatadi, HTTP metodi esa u bilan nima qilishni bildiradi. Shuning uchun URL'da fe'l emas, **ot** bo'ladi: `POST /createUser` emas, `POST /users`.",
                "Kolleksiya ko'plikda yoziladi (`/users`), bitta element esa id bilan (`/users/42`). Ichki bog'lanish ierarxiya bilan ko'rsatiladi: `/users/42/orders` — 42-foydalanuvchining buyurtmalari.",
              ],
            },
            {
              heading: "Kelishuvlar",
              body: [
                "URL'lar kichik harf va `kebab-case`da: `/order-items`. JSON maydonlari loyiha bo'ylab bitta uslubda: odatda `camelCase`. Ichma-ich qatlam 2 darajadan oshmasin: `/users/42/orders/7/items/3` o'rniga `/order-items/3`.",
                "CRUD'ga to'g'ri kelmaydigan amallar ham bor (bekor qilish, to'lash). Ular uchun holatni o'zgartiruvchi resurs yoki sub-resurs ishlatiladi: `POST /orders/7/cancel` yoki `POST /orders/7/payments`. Asosiysi: izchillik.",
              ],
            },
            {
              heading: "Ish e'lonidagi \"arxitektura standartlari\"",
              body: [
                "Katta jamoalarda API dizayn qoidalari yozma bo'ladi: nomlash, xato formati, pagination, versiyalash. Code review'da birinchi tekshiriladigan narsa: yangi endpoint shu qoidalarga mosmi.",
                "Shuning uchun o'z loyihangizda ham qoidalarni bitta hujjatga (masalan `docs/api-guidelines.md`) yozib qo'ying va har yangi endpoint'ni unga solishtiring.",
              ],
            },
          ],
          samples: [
            {
              label: "Yomon va yaxshi URL'lar",
              language: "text",
              code: `Yomon                          Yaxshi
GET  /getAllUsers              GET    /users
POST /createUser               POST   /users
GET  /user?id=42               GET    /users/42
POST /updateUser/42            PATCH  /users/42
GET  /getUserOrders?user=42    GET    /users/42/orders
POST /deleteOrder              DELETE /orders/7
POST /orders/7/doCancel        POST   /orders/7/cancel`,
            },
            {
              label: "NestJS controller'da resurs",
              language: "typescript",
              code: `@Controller("users")
export class UsersController {
  @Get()          findAll(@Query() q: ListUsersDto) {}
  @Get(":id")     findOne(@Param("id") id: string) {}
  @Post()         create(@Body() dto: CreateUserDto) {}
  @Patch(":id")   update(@Param("id") id: string, @Body() dto: UpdateUserDto) {}
  @Delete(":id")  remove(@Param("id") id: string) {}

  @Get(":id/orders") orders(@Param("id") id: string) {}
}`,
            },
          ],
          keyConcepts: [
            { term: "Resurs", meaning: "API boshqaradigan narsa (ot). URL uni ko'rsatadi." },
            { term: "Kolleksiya", meaning: "Resurslar ro'yxati: /users. Elementi: /users/{id}." },
            { term: "Sub-resurs", meaning: "Boshqa resursga tegishli resurs: /users/42/orders." },
            { term: "API guideline", meaning: "Jamoaning yozma API dizayn qoidalari." },
          ],
          mistakes: [
            { wrong: "POST /getUsers", why: "Ma'lumot olish GET bilan bo'ladi va URL'da fe'l kerak emas." },
            { wrong: "/Users, /user_orders, /OrderItems aralash", why: "Izchillik yo'qoladi. Bitta uslub tanlang: kichik harf, kebab-case, ko'plik." },
            { wrong: "Juda chuqur ichma-ichlik", why: "URL qiyin o'qiladi. Elementning o'z id'si bo'lsa, to'g'ridan-to'g'ri murojaat qiling." },
          ],
          realWorld: [
            "Stripe, GitHub API'lari resurs nomlash bo'yicha eng yaxshi namunalar hisoblanadi.",
            "Mobil ilova va veb bitta REST API'dan foydalanganda aniq URL tuzilmasi ikkala jamoaga ham vaqt tejaydi.",
            "OpenAPI hujjatidan URL'lar asosida avtomatik SDK generatsiya qilinadi.",
          ],
          challenge: {
            prompt: "crudRoutes(resource) funksiyasini yozing. resource — ko'plikdagi nom (masalan \"users\"). Standart 5 ta REST marshrutini \"METOD /yo'l\" ko'rinishida shu tartibda qaytaring: ro'yxat, bitta element, yaratish, qisman yangilash, o'chirish.",
            starter: `function crudRoutes(resource) {
  // Yechimingiz
}`,
            solution: `function crudRoutes(resource) {
  const base = "/" + resource;
  return [
    "GET " + base,
    "GET " + base + "/:id",
    "POST " + base,
    "PATCH " + base + "/:id",
    "DELETE " + base + "/:id",
  ];
}`,
            tests: [
              { call: `crudRoutes("users")`, expected: ["GET /users", "GET /users/:id", "POST /users", "PATCH /users/:id", "DELETE /users/:id"] },
              { call: `crudRoutes("order-items")[3]`, expected: "PATCH /order-items/:id" },
            ],
          },
          quiz: [
            {
              question: "Buyurtmani bekor qilish uchun eng mos endpoint qaysi?",
              options: ["GET /cancelOrder?id=7", "POST /orders/7/cancel", "DELETE /orders/7/cancel/now", "PUT /cancel"],
              answerIndex: 1,
              explanation: "Bu holat o'zgarishi, o'chirish emas. Resurs ostidagi aniq amal yaxshi tanlov.",
            },
            {
              question: "Kolleksiya nomi qanday yoziladi?",
              options: ["Birlikda: /user", "Ko'plikda: /users", "Katta harfda: /Users", "Fe'l bilan: /getUsers"],
              answerIndex: 1,
              explanation: "Ko'plik kolleksiyani bildiradi, /users/42 esa uning bitta elementi.",
            },
            {
              question: "42-foydalanuvchi buyurtmalari uchun to'g'ri URL?",
              options: ["/orders/user/42", "/users/42/orders", "/getOrders/42", "/user-orders-42"],
              answerIndex: 1,
              explanation: "Sub-resurs ierarxiyasi bog'lanishni aniq ko'rsatadi.",
            },
          ],
        },
        {
          title: "HTTP metodlar, xavfsizlik va idempotentlik",
          minutes: 15,
          kind: "theory",
          hook: "Tarmoq uzilganda mijoz so'rovni qayta yuboradi. Idempotentlikni bilmasangiz, foydalanuvchidan ikki marta pul yechiladi.",
          theory: [
            {
              heading: "Metodlar va ularning ma'nosi",
              body: [
                "`GET` — o'qish. `POST` — yangi resurs yaratish yoki amal bajarish. `PUT` — resursni **to'liq** almashtirish. `PATCH` — **qisman** yangilash. `DELETE` — o'chirish.",
                "PUT va PATCH farqi muhim: PUT'da yuborilmagan maydonlar bo'shatiladi (to'liq almashtirish), PATCH'da esa faqat yuborilgan maydonlar o'zgaradi.",
              ],
            },
            {
              heading: "Safe va idempotent",
              body: [
                "**Safe** metod server holatini o'zgartirmaydi: `GET`, `HEAD`, `OPTIONS`. Ularni kesh qilish va istalgancha takrorlash mumkin.",
                "**Idempotent** metodni 1 marta yoki 10 marta chaqirish bir xil natija beradi: `GET`, `PUT`, `DELETE` (va safe metodlar). `DELETE /orders/7` ikkinchi marta ham buyurtmani \"o'chirilgan\" holatda qoldiradi. `POST` esa idempotent emas: har chaqiruv yangi buyurtma yaratadi. `PATCH` umumiy holda idempotent emas (masalan `{ \"balance\": \"+100\" }`).",
              ],
            },
            {
              heading: "Nima uchun bu muhim",
              body: [
                "Load balancer, HTTP klient va mobil ilovalar timeout bo'lganda so'rovni avtomatik qayta yuborishi mumkin. Idempotent so'rovlar uchun bu xavfsiz. POST uchun esa **Idempotency-Key** kerak (bu haqda keyingi bo'limda).",
                "GET ichida holatni o'zgartirish (masalan `GET /users/42/delete`) juda xavfli: brauzer, crawler yoki prefetch uni o'zi chaqirib yuborishi mumkin.",
              ],
            },
          ],
          samples: [
            {
              label: "PUT va PATCH farqi",
              language: "http",
              code: `# Joriy holat: { "name": "Ali", "phone": "+998901234567", "city": "Toshkent" }

PUT /users/42
{ "name": "Ali", "city": "Samarqand" }
# Natija: { "name": "Ali", "city": "Samarqand" }   ← phone yo'qoldi

PATCH /users/42
{ "city": "Samarqand" }
# Natija: { "name": "Ali", "phone": "+998901234567", "city": "Samarqand" }`,
            },
            {
              label: "Idempotent bo'lmagan va idempotent update",
              language: "sql",
              code: `-- Idempotent emas: har takrorda balans oshadi
UPDATE wallets SET balance = balance + 100 WHERE id = 1;

-- Idempotent: necha marta bajarilsa ham natija bir xil
UPDATE wallets SET balance = 500 WHERE id = 1;`,
            },
          ],
          keyConcepts: [
            { term: "Safe", meaning: "Server holatini o'zgartirmaydi: GET, HEAD, OPTIONS." },
            { term: "Idempotent", meaning: "Takroriy chaqiruv natijani o'zgartirmaydi: GET, PUT, DELETE." },
            { term: "PUT", meaning: "Resursni to'liq almashtiradi." },
            { term: "PATCH", meaning: "Resursning faqat yuborilgan qismlarini o'zgartiradi." },
          ],
          mistakes: [
            { wrong: "GET /users/42/delete", why: "GET safe bo'lishi kerak. Crawler yoki prefetch ma'lumotni o'chirib yuborishi mumkin." },
            { wrong: "PATCH o'rniga PUT ishlatib, qisman body yuborish", why: "Yuborilmagan maydonlar o'chib ketadi." },
            { wrong: "POST'ni avtomatik qayta yuborish", why: "Dublikat buyurtma va to'lovlar paydo bo'ladi. Idempotency-Key kerak." },
          ],
          realWorld: [
            "Axios-retry, Got kabi kutubxonalar standart holatda faqat idempotent metodlarni qayta yuboradi.",
            "To'lov API'lari (Stripe) POST so'rovlari uchun Idempotency-Key header'ini qabul qiladi.",
            "Kafka consumer va webhook handler'lar ham idempotent yoziladi, chunki xabar ikki marta kelishi mumkin.",
          ],
          challenge: {
            prompt: "classifyMethod(method) funksiyasini yozing. { safe, idempotent } qaytarsin. Katta-kichik harf farq qilmasin. Noma'lum metod uchun ikkalasi false.",
            starter: `function classifyMethod(method) {
  // Yechimingiz
}`,
            solution: `function classifyMethod(method) {
  const m = String(method).toUpperCase();
  const safe = ["GET", "HEAD", "OPTIONS"].includes(m);
  const idempotent = safe || ["PUT", "DELETE"].includes(m);
  return { safe, idempotent };
}`,
            tests: [
              { call: `classifyMethod("GET")`, expected: { safe: true, idempotent: true } },
              { call: `classifyMethod("post")`, expected: { safe: false, idempotent: false } },
              { call: `classifyMethod("DELETE")`, expected: { safe: false, idempotent: true } },
              { call: `classifyMethod("PATCH")`, expected: { safe: false, idempotent: false } },
            ],
          },
          quiz: [
            {
              question: "Qaysi metod idempotent emas?",
              options: ["GET", "PUT", "DELETE", "POST"],
              answerIndex: 3,
              explanation: "Har bir POST odatda yangi resurs yaratadi, shuning uchun takrorlash natijani o'zgartiradi.",
            },
            {
              question: "Foydalanuvchining faqat shahrini o'zgartirish uchun qaysi metod?",
              options: ["PUT", "PATCH", "POST", "GET"],
              answerIndex: 1,
              explanation: "PATCH faqat yuborilgan maydonlarni yangilaydi.",
            },
            {
              question: "DELETE /orders/7 ni ikki marta chaqirsa nima bo'ladi?",
              options: ["Ikki buyurtma o'chadi", "Buyurtma o'chirilgan holatda qoladi", "Buyurtma tiklanadi", "Server yiqiladi"],
              answerIndex: 1,
              explanation: "Idempotent: yakuniy holat bir xil. Ikkinchi javob 404 yoki 204 bo'lishi mumkin, lekin holat o'zgarmaydi.",
            },
          ],
        },
        {
          title: "Status kodlar va xato formati",
          minutes: 15,
          kind: "practice",
          hook: "Har xato uchun 500 qaytaradigan API frontend jamoasini qiynaydi. To'g'ri status va xato formati debugging vaqtini yarmiga qisqartiradi.",
          theory: [
            {
              heading: "Status kod guruhlari",
              body: [
                "`2xx` — muvaffaqiyat: `200 OK`, `201 Created`, `204 No Content`. `4xx` — **mijoz** xatosi: `400` noto'g'ri ma'lumot, `401` autentifikatsiya yo'q, `403` ruxsat yo'q, `404` topilmadi, `409` konflikt (masalan email band), `422` validatsiya, `429` juda ko'p so'rov. `5xx` — **server** xatosi: `500`, `502`, `503`, `504`.",
                "Eng muhim farq: 4xx mijozga \"so'rovingizni tuzating\" deydi, 5xx esa \"aybi bizda, keyinroq urinib ko'ring\". Monitoring'da 5xx ko'paysa — alert.",
              ],
            },
            {
              heading: "401 va 403",
              body: [
                "`401 Unauthorized` — siz kimligingizni isbotlamadingiz (token yo'q, muddati o'tgan). Frontend bunda token'ni yangilaydi yoki login sahifasiga yuboradi.",
                "`403 Forbidden` — siz kim ekaningiz ma'lum, lekin bu amalga huquqingiz yo'q. Qayta login qilish foyda bermaydi.",
              ],
            },
            {
              heading: "Yagona xato formati",
              body: [
                "Barcha xatolar bitta shaklda bo'lsin. Standart variant **RFC 9457 Problem Details**: `type`, `title`, `status`, `detail`, `instance` va qo'shimcha maydonlar (masalan `errors`). Frontend bitta funksiya bilan barcha xatolarni ko'rsata oladi.",
                "500 xatoda ichki tafsilot (stack trace, SQL so'rovi) mijozga **hech qachon** chiqmaydi. U logga yoziladi, mijozga esa `requestId` beriladi, shu orqali log topiladi.",
              ],
            },
          ],
          samples: [
            {
              label: "Problem Details javobi",
              language: "json",
              code: `HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{
  "type": "https://api.repoly.uz/errors/validation",
  "title": "Validatsiya xatosi",
  "status": 422,
  "detail": "Ikki maydon noto'g'ri to'ldirilgan",
  "instance": "/users",
  "requestId": "7f3a1c",
  "errors": {
    "email": ["Email formati noto'g'ri"],
    "age": ["16 dan katta bo'lishi kerak"]
  }
}`,
            },
            {
              label: "NestJS'da tayyor exception'lar",
              language: "typescript",
              code: `if (!user) throw new NotFoundException("Foydalanuvchi topilmadi");      // 404
if (exists) throw new ConflictException("Bu email allaqachon band");     // 409
if (user.id !== actor.id) throw new ForbiddenException();               // 403`,
            },
          ],
          keyConcepts: [
            { term: "201 Created", meaning: "Resurs yaratildi. Location header'i bilan birga qaytariladi." },
            { term: "204 No Content", meaning: "Muvaffaqiyat, lekin body yo'q (odatda DELETE)." },
            { term: "409 Conflict", meaning: "So'rov joriy holatga zid: band email, versiya to'qnashuvi." },
            { term: "Problem Details", meaning: "RFC 9457: xatolar uchun standart JSON formati." },
          ],
          mistakes: [
            { wrong: "Xatoda ham 200 va { success: false } qaytarish", why: "Monitoring, kesh va HTTP klientlar buni muvaffaqiyat deb hisoblaydi." },
            { wrong: "Mijozga stack trace ko'rsatish", why: "Ichki tuzilma va kutubxona versiyalari hujumchiga oshkor bo'ladi." },
            { wrong: "Ruxsat yo'qligida 401 qaytarish", why: "Frontend cheksiz login qilishga urinadi. Huquq yo'q bo'lsa 403." },
          ],
          realWorld: [
            "Grafana dashboard'larida 5xx ulushi va p95 kechikish asosiy SLO ko'rsatkichlari hisoblanadi.",
            "Frontend'dagi axios interceptor 401 da token'ni yangilaydi, 403 da \"ruxsat yo'q\" sahifasini ko'rsatadi.",
            "Yagona xato formati global exception filter orqali bitta joyda amalga oshiriladi.",
          ],
          challenge: {
            prompt: "toProblem(error, path) funksiyasini yozing. error.kind qiymatiga qarab status tanlang: validation → 422, unauthenticated → 401, forbidden → 403, not_found → 404, conflict → 409, boshqasi → 500. { status, title, detail, instance } qaytaring. 500 da detail har doim \"Ichki xato\" bo'lsin (asl xabar oshkor qilinmasin), boshqa holatlarda error.message. title — status raqami bo'yicha: 401 \"Unauthorized\", 403 \"Forbidden\", 404 \"Not Found\", 409 \"Conflict\", 422 \"Unprocessable Content\", 500 \"Internal Server Error\".",
            starter: `function toProblem(error, path) {
  // Yechimingiz
}`,
            solution: `function toProblem(error, path) {
  const map = { validation: 422, unauthenticated: 401, forbidden: 403, not_found: 404, conflict: 409 };
  const titles = { 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 409: "Conflict", 422: "Unprocessable Content", 500: "Internal Server Error" };
  const status = map[error && error.kind] || 500;
  return {
    status,
    title: titles[status],
    detail: status === 500 ? "Ichki xato" : error.message,
    instance: path,
  };
}`,
            tests: [
              { call: `toProblem({kind:"not_found",message:"Buyurtma topilmadi"}, "/orders/9")`, expected: { status: 404, title: "Not Found", detail: "Buyurtma topilmadi", instance: "/orders/9" } },
              { call: `toProblem({kind:"db",message:"relation users does not exist"}, "/users")`, expected: { status: 500, title: "Internal Server Error", detail: "Ichki xato", instance: "/users" } },
              { call: `toProblem({kind:"conflict",message:"Email band"}, "/users").status`, expected: 409 },
            ],
          },
          quiz: [
            {
              question: "Token muddati o'tgan bo'lsa qaysi status?",
              options: ["400", "401", "403", "404"],
              answerIndex: 1,
              explanation: "Autentifikatsiya muvaffaqiyatsiz: mijoz token'ni yangilashi yoki qayta login qilishi kerak.",
            },
            {
              question: "Ro'yxatdan o'tishda email band bo'lsa?",
              options: ["200", "404", "409", "500"],
              answerIndex: 2,
              explanation: "So'rov to'g'ri, lekin mavjud holat bilan to'qnashadi: 409 Conflict.",
            },
            {
              question: "500 xatoda mijozga nima beriladi?",
              options: ["Stack trace", "SQL so'rovi", "Umumiy xabar va requestId", "Server IP manzili"],
              answerIndex: 2,
              explanation: "Tafsilot logda qoladi, requestId esa shu logni topishga yordam beradi.",
            },
          ],
        },
      ],
    },
    {
      title: "Production API",
      difficulty: "intermediate",
      lessons: [
        {
          title: "Pagination, filtrlash va saralash",
          minutes: 17,
          kind: "practice",
          hook: "1 million qatorni bitta javobda qaytarish bazani ham, mijozni ham to'xtatadi. Pagination — har bir ro'yxat endpoint'ining majburiy qismi.",
          theory: [
            {
              heading: "Offset pagination",
              body: [
                "Eng oddiy usul: `?page=3&limit=20` → SQL'da `LIMIT 20 OFFSET 40`. Admin panellar uchun qulay, chunki istalgan sahifaga o'tish mumkin va jami sahifalar soni ma'lum.",
                "Kamchiligi: OFFSET katta bo'lganda baza baribir oldingi barcha qatorlarni o'qib tashlaydi (sekin). Ro'yxat o'zgarib tursa (yangi yozuv qo'shilsa), elementlar sahifalar orasida takrorlanadi yoki tushib qoladi.",
              ],
            },
            {
              heading: "Cursor (keyset) pagination",
              body: [
                "Cursor usulida \"40 ta tashlab o'tish\" o'rniga \"oxirgi ko'rgan elementimdan keyingilarini ber\" deyiladi: `WHERE id > :lastId ORDER BY id LIMIT 20`. Indeks bo'lsa, bu har qanday chuqurlikda tez ishlaydi va ma'lumot o'zgarganda ham elementlar takrorlanmaydi.",
                "Javobda `nextCursor` qaytariladi (ko'pincha base64 ga o'ralgan). Lenta, chat, cheksiz scroll va katta jadvallar uchun aynan shu usul tanlanadi.",
              ],
            },
            {
              heading: "Filtr va saralash",
              body: [
                "Filtrlar query parametrlarda: `?status=paid&createdFrom=2026-01-01`. Saralash: `?sort=-createdAt,name` (minus kamayish tartibi). `limit` uchun albatta maksimal chegara qo'ying (masalan 100), aks holda kimdir `limit=1000000` yuboradi.",
                "Saralash maydonlarini **whitelist** qiling: foydalanuvchi yuborgan matnni to'g'ridan-to'g'ri `ORDER BY`ga qo'yish SQL injection'ga yo'l ochadi.",
              ],
            },
          ],
          samples: [
            {
              label: "Offset va cursor SQL",
              language: "sql",
              code: `-- Offset: chuqur sahifalarda sekinlashadi
SELECT * FROM orders ORDER BY id LIMIT 20 OFFSET 100000;

-- Cursor: indeks bo'yicha darhol kerakli joydan boshlaydi
SELECT * FROM orders WHERE id > 100020 ORDER BY id LIMIT 20;`,
            },
            {
              label: "Cursor javobi",
              language: "json",
              code: `GET /orders?limit=2&after=b18xMDI=

{
  "data": [
    { "id": 103, "total": 120000 },
    { "id": 104, "total": 54000 }
  ],
  "nextCursor": "b18xMDQ=",
  "hasMore": true
}`,
            },
            {
              label: "Saralashni xavfsiz qilish",
              language: "typescript",
              code: `const SORTABLE = new Set(["createdAt", "total", "status"]);

function parseSort(sort = "-createdAt") {
  return sort.split(",").map((s) => {
    const desc = s.startsWith("-");
    const field = desc ? s.slice(1) : s;
    if (!SORTABLE.has(field)) throw new BadRequestException(\`Saralab bo'lmaydi: \${field}\`);
    return { [field]: desc ? "desc" : "asc" };
  });
}`,
            },
          ],
          keyConcepts: [
            { term: "Offset pagination", meaning: "LIMIT + OFFSET. Oddiy, lekin chuqur sahifalarda sekin." },
            { term: "Cursor pagination", meaning: "Oxirgi element kaliti bo'yicha davom etish. Tez va barqaror." },
            { term: "nextCursor", meaning: "Keyingi sahifani olish uchun mijozga beriladigan belgi." },
            { term: "Max limit", meaning: "Bitta sahifadagi elementlar sonining yuqori chegarasi." },
          ],
          mistakes: [
            { wrong: "limit'ga chegara qo'ymaslik", why: "Bitta so'rov butun jadvalni tortib, bazani va xotirani to'ldiradi." },
            { wrong: "ORDER BY ${req.query.sort}", why: "SQL injection. Faqat ruxsat etilgan maydonlar ro'yxatidan foydalaning." },
            { wrong: "Barqaror tartibsiz saralash (faqat createdAt)", why: "Bir xil vaqtli qatorlar sahifalar orasida aralashadi. Oxiriga id qo'shing." },
          ],
          realWorld: [
            "Instagram, Telegram kabi lentalar cursor pagination ishlatadi.",
            "Admin panel jadvallari ko'pincha offset pagination va jami sonni ko'rsatadi.",
            "Prisma'da `cursor` va `take`, TypeORM'da `where id > :id` bilan keyset pagination yoziladi.",
          ],
          challenge: {
            prompt: "paginate(items, { limit, after }) funksiyasini yozing. items — id bo'yicha o'sish tartibida saralangan obyektlar. after berilgan bo'lsa, id'si undan katta elementlardan boshlang. limit maksimal 100 bilan cheklansin. { data, nextCursor } qaytaring: nextCursor — oxirgi qaytarilgan element id'si, agar yana elementlar qolgan bo'lsa, aks holda null.",
            starter: `function paginate(items, { limit, after }) {
  // Yechimingiz
}`,
            solution: `function paginate(items, { limit, after }) {
  const size = Math.min(Math.max(limit || 20, 1), 100);
  const rest = after == null ? items : items.filter((x) => x.id > after);
  const data = rest.slice(0, size);
  const nextCursor = rest.length > size ? data[data.length - 1].id : null;
  return { data, nextCursor };
}`,
            tests: [
              { call: `paginate([{id:1},{id:2},{id:3},{id:4}], { limit: 2 })`, expected: { data: [{ id: 1 }, { id: 2 }], nextCursor: 2 } },
              { call: `paginate([{id:1},{id:2},{id:3},{id:4}], { limit: 2, after: 2 })`, expected: { data: [{ id: 3 }, { id: 4 }], nextCursor: null } },
              { call: `paginate(Array.from({length:150},(_, i)=>({id:i+1})), { limit: 1000 }).data.length`, expected: 100 },
            ],
          },
          quiz: [
            {
              question: "Cheksiz scroll lenta uchun qaysi pagination mos?",
              options: ["Offset", "Cursor", "Pagination kerak emas", "Random"],
              answerIndex: 1,
              explanation: "Cursor yangi elementlar qo'shilganda ham takrorlanishsiz ishlaydi va chuqurlikda sekinlashmaydi.",
            },
            {
              question: "OFFSET 1000000 nima uchun sekin?",
              options: ["Tarmoq sekin", "Baza oldingi barcha qatorlarni o'qib tashlaydi", "JSON katta", "Indeks ishlamaydi har doim"],
              answerIndex: 1,
              explanation: "Baza OFFSET'gacha bo'lgan qatorlarni baribir aylanib chiqadi.",
            },
            {
              question: "sort parametrini xavfsiz qilish yo'li?",
              options: ["Escape qilish", "Ruxsat etilgan maydonlar whitelist'i", "Frontend'da tekshirish", "Hech narsa"],
              answerIndex: 1,
              explanation: "Faqat oldindan belgilangan maydon nomlari qabul qilinadi, qolgani 400 bilan rad etiladi.",
            },
          ],
        },
        {
          title: "Versiyalash va OpenAPI hujjatlari",
          minutes: 14,
          kind: "theory",
          hook: "Mobil ilovaning eski versiyasi yillar davomida ishlaydi. API'ni buzmasdan o'zgartirish — production'ning asosiy qoidasi.",
          theory: [
            {
              heading: "Buzuvchi va buzmaydigan o'zgarishlar",
              body: [
                "**Buzmaydigan**: yangi endpoint, javobga yangi ixtiyoriy maydon, yangi ixtiyoriy parametr. **Buzuvchi**: maydonni o'chirish yoki nomini o'zgartirish, turini o'zgartirish, ixtiyoriy parametrni majburiy qilish, status kodlarni o'zgartirish.",
                "Buzuvchi o'zgarish kerak bo'lsa, yangi **versiya** chiqariladi: `/v2/orders`. Eski versiya ma'lum muddat (masalan 6 oy) ishlab turadi va `Deprecation`/`Sunset` header'lari bilan ogohlantiriladi.",
              ],
            },
            {
              heading: "Versiyalash usullari",
              body: [
                "URL'da (`/v1/users`) — eng ko'p tarqalgan va tushunarli. Header'da (`Accept: application/vnd.repoly.v2+json`) — URL toza qoladi, lekin debugging qiyinroq. NestJS ikkalasini ham `app.enableVersioning()` orqali qo'llab-quvvatlaydi.",
                "Mijoz biz qo'llab-quvvatlamaydigan versiyani so'rasa, unga mos keladigan eng yuqori versiya tanlanadi yoki aniq xato qaytariladi.",
              ],
            },
            {
              heading: "OpenAPI (Swagger)",
              body: [
                "OpenAPI — API'ning mashina o'qiy oladigan tavsifi: endpoint'lar, parametrlar, body sxemalari, javoblar va xatolar. Undan interaktiv hujjat (Swagger UI), frontend uchun turlar va mock server generatsiya qilinadi.",
                "NestJS'da `@nestjs/swagger` DTO va dekoratorlardan hujjatni avtomatik yasaydi. Shu tufayli hujjat kod bilan birga yangilanadi va eskirmaydi.",
              ],
            },
          ],
          samples: [
            {
              label: "NestJS versiyalash",
              language: "typescript",
              code: `// main.ts
app.enableVersioning({ type: VersioningType.URI, defaultVersion: "1" });

@Controller({ path: "orders", version: "1" })
export class OrdersV1Controller {}

@Controller({ path: "orders", version: "2" })
export class OrdersV2Controller {}   // GET /v2/orders`,
            },
            {
              label: "Swagger hujjatini yoqish",
              language: "typescript",
              code: `const config = new DocumentBuilder()
  .setTitle("Repoly API")
  .setVersion("1.0")
  .addBearerAuth()
  .build();

SwaggerModule.setup("docs", app, SwaggerModule.createDocument(app, config));

export class CreateOrderDto {
  @ApiProperty({ example: "p_12" }) productId: string;
  @ApiProperty({ minimum: 1 })      quantity: number;
}`,
            },
          ],
          keyConcepts: [
            { term: "Breaking change", meaning: "Mavjud mijozlarni buzadigan o'zgarish." },
            { term: "Deprecation", meaning: "Eskirgan deb belgilash: hali ishlaydi, lekin o'chiriladi." },
            { term: "OpenAPI", meaning: "API tavsifi standarti. Swagger UI uni ko'rsatadi." },
            { term: "Contract", meaning: "API va mijoz o'rtasidagi kelishuv: URL, sxema, xatolar." },
          ],
          mistakes: [
            { wrong: "Maydon nomini jim o'zgartirish: userName → username", why: "Barcha mijozlar ogohlantirishsiz buziladi." },
            { wrong: "Har kichik o'zgarishga yangi versiya", why: "Versiyalar ko'payib, qo'llab-quvvatlash qimmatlashadi. Buzmaydigan o'zgarishlar versiyasiz qilinadi." },
            { wrong: "Hujjatni qo'lda Word'da yuritish", why: "Hujjat tezda eskiradi. Koddan generatsiya qiling." },
          ],
          realWorld: [
            "Frontend jamoasi OpenAPI'dan `openapi-typescript` bilan turlarni generatsiya qilib, API bilan to'liq mos ishlaydi.",
            "CI'da OpenAPI diff tekshiruvi buzuvchi o'zgarishni PR bosqichida ushlaydi.",
            "Hamkorlar (partner) uchun ochiq API'lar odatda kamida 6–12 oy eski versiyani saqlaydi.",
          ],
          challenge: {
            prompt: "negotiateVersion(requested, supported) funksiyasini yozing. requested — mijoz so'ragan versiya raqami, supported — server qo'llab-quvvatlaydigan versiyalar massivi (tartibsiz bo'lishi mumkin). requested'dan katta bo'lmagan eng yuqori versiyani qaytaring. Mos versiya bo'lmasa null.",
            starter: `function negotiateVersion(requested, supported) {
  // Yechimingiz
}`,
            solution: `function negotiateVersion(requested, supported) {
  const ok = supported.filter((v) => v <= requested);
  return ok.length ? Math.max(...ok) : null;
}`,
            tests: [
              { call: `negotiateVersion(3, [1, 2])`, expected: 2 },
              { call: `negotiateVersion(2, [3, 1, 2])`, expected: 2 },
              { call: `negotiateVersion(1, [2, 3])`, expected: null },
            ],
          },
          quiz: [
            {
              question: "Qaysi o'zgarish buzuvchi hisoblanadi?",
              options: ["Yangi endpoint qo'shish", "Javobga ixtiyoriy maydon qo'shish", "Mavjud maydon turini string'dan number'ga o'zgartirish", "Yangi ixtiyoriy query parametr"],
              answerIndex: 2,
              explanation: "Mijoz kodi string kutadi, number kelsa buziladi.",
            },
            {
              question: "NestJS'da API hujjati qanday yangilanib turadi?",
              options: ["Qo'lda", "@nestjs/swagger DTO va dekoratorlardan generatsiya qiladi", "README orqali", "Yangilanmaydi"],
              answerIndex: 1,
              explanation: "Hujjat kod bilan bir joyda yashaydi, shuning uchun eskirmaydi.",
            },
            {
              question: "Eski versiyani o'chirishdan oldin nima qilinadi?",
              options: ["Darhol o'chiriladi", "Deprecation/Sunset bilan ogohlantirib, muddat beriladi", "Mijozlarga aytilmaydi", "Versiya raqami o'zgartiriladi"],
              answerIndex: 1,
              explanation: "Mijozlarga yangi versiyaga o'tish uchun vaqt kerak.",
            },
          ],
        },
        {
          title: "Rate limiting va Idempotency-Key",
          minutes: 18,
          kind: "practice",
          hook: "Bitta bot daqiqasiga 10 000 so'rov yuborsa, oddiy foydalanuvchilar sayt ochilmayapti deb yozadi. Rate limit — API'ning qalqoni.",
          theory: [
            {
              heading: "Rate limiting algoritmlari",
              body: [
                "**Fixed window**: har daqiqada 100 ta so'rov. Oddiy, lekin daqiqa chegarasida ikki barobar so'rov o'tib ketadi. **Sliding window**: oxirgi 60 soniyadagi so'rovlar sanaladi, ancha aniq. **Token bucket**: chelakka har soniyada token tushadi, har so'rov bitta token oladi. Qisqa portlashlarga (burst) ruxsat beradi.",
                "Limitdan oshganda `429 Too Many Requests` va `Retry-After` header'i qaytariladi. Javobda `RateLimit-Limit`, `RateLimit-Remaining` header'lari ham foydali.",
              ],
            },
            {
              heading: "Qayerda saqlanadi",
              body: [
                "Bir nechta server instance bo'lsa, hisoblagich har bir server xotirasida emas, **Redis**'da saqlanadi. Aks holda 4 ta instance bo'lsa, limit amalda 4 barobar katta bo'ladi.",
                "Kalit nima bo'yicha: autentifikatsiya qilingan foydalanuvchi uchun `userId`, anonim uchun IP. Login va SMS yuborish kabi sezgir endpoint'larga alohida, qattiqroq limit qo'yiladi.",
              ],
            },
            {
              heading: "Idempotency-Key",
              body: [
                "Mijoz POST so'roviga noyob kalit qo'shadi: `Idempotency-Key: 9b1d...`. Server birinchi so'rovni bajarib, natijani shu kalit bilan saqlaydi (masalan Redis'da 24 soat). Xuddi shu kalit bilan qayta so'rov kelsa, amal **qayta bajarilmaydi**, saqlangan javob qaytariladi.",
                "Bu to'lov, buyurtma, pul o'tkazish kabi takrorlanishi qimmatga tushadigan amallar uchun majburiy amaliyot.",
              ],
            },
          ],
          samples: [
            {
              label: "NestJS Throttler",
              language: "typescript",
              code: `@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }])],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}

@Throttle({ default: { ttl: 60_000, limit: 5 } }) // login uchun qattiqroq
@Post("auth/login")
login(@Body() dto: LoginDto) {}`,
            },
            {
              label: "Idempotency-Key bilan to'lov",
              language: "typescript",
              code: `@Post("payments")
async pay(@Headers("idempotency-key") key: string, @Body() dto: PayDto) {
  if (!key) throw new BadRequestException("Idempotency-Key kerak");

  const saved = await redis.get(\`idem:\${key}\`);
  if (saved) return JSON.parse(saved);          // qayta bajarmaymiz

  const result = await this.payments.charge(dto);
  await redis.set(\`idem:\${key}\`, JSON.stringify(result), "EX", 86_400);
  return result;
}`,
            },
          ],
          keyConcepts: [
            { term: "429", meaning: "Too Many Requests. Retry-After bilan qaytariladi." },
            { term: "Sliding window", meaning: "Oxirgi N soniya ichidagi so'rovlar soni bo'yicha limit." },
            { term: "Token bucket", meaning: "Burst'ga ruxsat beruvchi, tokenlar bilan ishlovchi limit." },
            { term: "Idempotency-Key", meaning: "Takroriy POST'ni aniqlab, amalni bir marta bajarish uchun kalit." },
          ],
          mistakes: [
            { wrong: "Rate limit hisoblagichini server xotirasida saqlash", why: "Bir nechta instance'da limit ko'payib ketadi. Redis ishlating." },
            { wrong: "Login endpoint'ida limit yo'q", why: "Parol tanlash (brute force) hujumi uchun ochiq eshik." },
            { wrong: "Idempotency natijasini saqlashdan oldin javob qaytarish", why: "Parallel takroriy so'rov ham amalni bajarib yuboradi. Kalitni avval band qiling (lock)." },
          ],
          realWorld: [
            "SMS kod yuborish endpoint'iga telefon raqami bo'yicha daqiqasiga 1 ta limit qo'yiladi (SMS pullik).",
            "Nginx va API gateway darajasida ham umumiy limit qo'yiladi, ilova darajasida esa biznes limitlari.",
            "To'lov tizimlari bilan integratsiyada idempotency har ikki tomonda ham talab qilinadi.",
          ],
          challenge: {
            prompt: "slidingWindow(timestamps, now, limit, windowMs) funksiyasini yozing. timestamps — oldingi so'rovlar vaqtlari (ms). Oxirgi windowMs ichidagi (now - windowMs dan katta) so'rovlar sonini hisoblang. Agar u limit'dan kichik bo'lsa, yangi so'rovga ruxsat bering. { allowed, remaining } qaytaring: remaining — shu so'rovdan keyin qolgan imkoniyat (ruxsat bo'lmasa 0).",
            starter: `function slidingWindow(timestamps, now, limit, windowMs) {
  // Yechimingiz
}`,
            solution: `function slidingWindow(timestamps, now, limit, windowMs) {
  const recent = timestamps.filter((t) => t > now - windowMs).length;
  if (recent >= limit) return { allowed: false, remaining: 0 };
  return { allowed: true, remaining: limit - recent - 1 };
}`,
            tests: [
              { call: `slidingWindow([1000, 2000, 3000], 4000, 5, 60000)`, expected: { allowed: true, remaining: 1 } },
              { call: `slidingWindow([1000, 2000, 3000], 4000, 3, 60000)`, expected: { allowed: false, remaining: 0 } },
              { call: `slidingWindow([1000, 2000, 3000], 62500, 3, 60000)`, expected: { allowed: true, remaining: 1 } },
            ],
          },
          quiz: [
            {
              question: "Limitdan oshganda qaysi status qaytariladi?",
              options: ["400", "403", "429", "503"],
              answerIndex: 2,
              explanation: "429 Too Many Requests, odatda Retry-After header'i bilan.",
            },
            {
              question: "4 ta instance'da rate limit to'g'ri ishlashi uchun?",
              options: ["Har instance o'z xotirasida sanaydi", "Umumiy Redis'da sanaladi", "Limit 4 ga bo'linadi", "Kerak emas"],
              answerIndex: 1,
              explanation: "Umumiy hisoblagich barcha instance'lar uchun bitta limitni kafolatlaydi.",
            },
            {
              question: "Idempotency-Key qaysi muammoni hal qiladi?",
              options: ["Sekin javob", "Takroriy POST tufayli dublikat amal", "CORS", "SQL injection"],
              answerIndex: 1,
              explanation: "Xuddi shu kalitli takroriy so'rov amalni qayta bajarmaydi, saqlangan javobni oladi.",
            },
          ],
        },
      ],
    },
  ],
});

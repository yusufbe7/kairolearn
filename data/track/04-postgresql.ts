import { defineCourse } from "./define";

export const POSTGRESQL = defineCourse({
  slug: "postgresql-orm",
  title: "PostgreSQL, Prisma va TypeORM",
  subtitle: "Sxema loyihalash, SQL, indekslar, tranzaksiyalar, migratsiyalar va so'rovlarni optimallashtirish.",
  difficulty: "intermediate",
  hours: 70,
  projectCount: 2,
  tags: ["PostgreSQL", "SQL", "Prisma", "TypeORM"],
  resources: [
    { label: "PostgreSQL hujjatlari", url: "https://www.postgresql.org/docs/current/" },
    { label: "Use The Index, Luke", url: "https://use-the-index-luke.com/" },
    { label: "Prisma hujjatlari", url: "https://www.prisma.io/docs" },
  ],
  sections: [
    {
      title: "Modellashtirish va SQL",
      difficulty: "beginner",
      lessons: [
        {
          title: "Relatsion modellashtirish va normalizatsiya",
          minutes: 18,
          kind: "theory",
          hook: "Yomon sxemani keyin tuzatish ilova kodini qayta yozishdan qimmatroq. Yaxshi model esa ko'p bug'larni boshidanoq yo'q qiladi.",
          theory: [
            {
              heading: "Jadval, kalit va bog'lanish",
              body: [
                "Har bir jadval bitta **mavjudlikni** saqlaydi: `users`, `orders`, `products`. Har qatorning noyob identifikatori — **primary key** (odatda `id` UUID yoki `bigserial`). Boshqa jadvalga ishora — **foreign key**: `orders.user_id → users.id`. FK baza darajasida yaxlitlikni ta'minlaydi: mavjud bo'lmagan foydalanuvchiga buyurtma yozib bo'lmaydi.",
                "Bog'lanish turlari: **1:N** (bir foydalanuvchi — ko'p buyurtma, FK \"ko'p\" tomonda), **N:M** (buyurtma va mahsulot — oraliq `order_items` jadvali), **1:1** (user va profile — FK + UNIQUE).",
              ],
            },
            {
              heading: "Normalizatsiya",
              body: [
                "Normalizatsiya — ma'lumotni takrorlamaslik. Agar mijoz telefoni har bir buyurtma qatorida saqlansa, uni o'zgartirganda barcha qatorlarni yangilash kerak va ular tezda bir-biriga zid bo'lib qoladi. To'g'risi: telefon `customers`da, buyurtmada faqat `customer_id`.",
                "Amaliy qoida (3NF): har bir maydon faqat o'z jadvalining kalitiga bog'liq bo'lsin. Istisno — **ataylab denormalizatsiya**: masalan, buyurtma vaqtidagi narxni `order_items.price`da saqlash, chunki mahsulot narxi keyin o'zgaradi va tarix buzilmasligi kerak.",
              ],
            },
            {
              heading: "Cheklovlar — baza darajasidagi qoidalar",
              body: [
                "`NOT NULL`, `UNIQUE`, `CHECK (quantity > 0)`, `FOREIGN KEY ... ON DELETE` — bular ilova kodidagi xatoga qaramay ma'lumotni to'g'ri saqlaydi. Ilova validatsiyasi va baza cheklovi bir-birini to'ldiradi.",
                "Pul hech qachon `float`da saqlanmaydi: `0.1 + 0.2 !== 0.3`. `numeric(12,2)` yoki eng kichik birlikda (tiyin) `bigint` ishlatiladi.",
              ],
            },
          ],
          samples: [
            {
              label: "Do'kon sxemasi",
              language: "sql",
              code: `CREATE TABLE users (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email       text NOT NULL UNIQUE,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE orders (
  id          bigserial PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  status      text NOT NULL CHECK (status IN ('pending','paid','cancelled')),
  total_tiyin bigint NOT NULL CHECK (total_tiyin >= 0),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE order_items (
  order_id    bigint NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id  uuid NOT NULL REFERENCES products(id),
  quantity    int NOT NULL CHECK (quantity > 0),
  price_tiyin bigint NOT NULL,        -- buyurtma vaqtidagi narx
  PRIMARY KEY (order_id, product_id)
);`,
            },
          ],
          keyConcepts: [
            { term: "Primary key", meaning: "Qatorning noyob identifikatori." },
            { term: "Foreign key", meaning: "Boshqa jadval qatoriga ishora va yaxlitlik kafolati." },
            { term: "Normalizatsiya", meaning: "Ma'lumotni takrorlamasdan, bir joyda saqlash." },
            { term: "timestamptz", meaning: "Vaqt mintaqasi bilan vaqt. Backend'da doim shu tur ishlatiladi." },
          ],
          mistakes: [
            { wrong: "Narxni float/real'da saqlash", why: "Yaxlitlash xatolari pulni yo'qotadi. numeric yoki tiyinda bigint." },
            { wrong: "Foreign key qo'ymaslik (\"ilovada tekshiramiz\")", why: "Bitta bug yoki qo'lda yozilgan SQL yetim qatorlar qoldiradi." },
            { wrong: "timestamp (mintaqasiz) ishlatish", why: "Serverlar turli mintaqada bo'lsa, vaqtlar chalkashadi. timestamptz ishlating." },
          ],
          realWorld: [
            "To'lov va buxgalteriya tizimlarida summalar faqat eng kichik birlikda butun son sifatida saqlanadi.",
            "Code review'da migratsiyadagi har bir yangi ustun uchun NOT NULL, default va indeks savollari beriladi.",
            "Soft delete uchun `deleted_at timestamptz` ustuni va unga mos partial indeks ishlatiladi.",
          ],
          challenge: {
            prompt: "normalizeOrders(rows) funksiyasini yozing. rows — denormalizatsiyalangan qatorlar: { orderId, customerId, customerName, total }. { customers: { [customerId]: { name } }, orders: [{ id, customerId, total }] } qaytaring. Mijoz bir marta saqlansin, buyurtmalar tartibi saqlansin.",
            starter: `function normalizeOrders(rows) {
  // Yechimingiz
}`,
            solution: `function normalizeOrders(rows) {
  const customers = {};
  const orders = [];
  for (const r of rows) {
    customers[r.customerId] = { name: r.customerName };
    orders.push({ id: r.orderId, customerId: r.customerId, total: r.total });
  }
  return { customers, orders };
}`,
            tests: [
              { call: `normalizeOrders([{orderId:1,customerId:"c1",customerName:"Ali",total:100},{orderId:2,customerId:"c1",customerName:"Ali",total:50},{orderId:3,customerId:"c2",customerName:"Gul",total:70}])`, expected: { customers: { c1: { name: "Ali" }, c2: { name: "Gul" } }, orders: [{ id: 1, customerId: "c1", total: 100 }, { id: 2, customerId: "c1", total: 50 }, { id: 3, customerId: "c2", total: 70 }] } },
              { call: `normalizeOrders([])`, expected: { customers: {}, orders: [] } },
            ],
          },
          quiz: [
            {
              question: "Buyurtma va mahsulot N:M bog'lanishi qanday modellashtiriladi?",
              options: ["orders'da product_ids massivi", "Oraliq order_items jadvali", "products'da order_id", "Bitta umumiy jadval"],
              answerIndex: 1,
              explanation: "Oraliq jadval har bir juftlik uchun qator saqlaydi va miqdor/narx kabi qo'shimcha ma'lumotni ham sig'diradi.",
            },
            {
              question: "Nima uchun order_items'da narx takroran saqlanadi?",
              options: ["Xato", "Buyurtma vaqtidagi narx tarixini saqlash uchun", "Tezlik uchun", "FK uchun"],
              answerIndex: 1,
              explanation: "Mahsulot narxi keyin o'zgaradi, lekin eski buyurtma summasi o'zgarmasligi kerak.",
            },
            {
              question: "Pul uchun qaysi tur noto'g'ri?",
              options: ["numeric(12,2)", "bigint (tiyinda)", "double precision", "Hammasi to'g'ri"],
              answerIndex: 2,
              explanation: "Suzuvchi nuqtali sonlar aniq emas va yaxlitlash xatosi beradi.",
            },
          ],
        },
        {
          title: "SQL: JOIN, GROUP BY va CTE",
          minutes: 22,
          kind: "practice",
          hook: "ORM qulay, lekin murakkab hisobot yoki sekin so'rovni tuzatishda baribir toza SQL yozishingiz kerak bo'ladi.",
          theory: [
            {
              heading: "JOIN turlari",
              body: [
                "`INNER JOIN` — faqat ikkala jadvalda mosi bor qatorlar. `LEFT JOIN` — chap jadvaldagi barcha qatorlar, o'ngda mosi bo'lmasa `NULL`. Masalan, \"barcha foydalanuvchilar va ularning buyurtmalari soni (0 bo'lsa ham)\" uchun LEFT JOIN kerak.",
                "LEFT JOIN'dan keyin o'ng jadval bo'yicha `WHERE` shart qo'yilsa (`WHERE o.status = 'paid'`), u amalda INNER JOIN'ga aylanadi. Bunday shart `ON` ichiga yoziladi.",
              ],
            },
            {
              heading: "Agregatsiya",
              body: [
                "`GROUP BY` qatorlarni guruhlaydi, `COUNT`, `SUM`, `AVG`, `MAX` esa har guruh uchun bitta qiymat hisoblaydi. `WHERE` guruhlashdan **oldin** qatorlarni filtrlaydi, `HAVING` esa guruhlashdan **keyin** guruhlarni filtrlaydi.",
                "`COUNT(*)` barcha qatorlarni, `COUNT(o.id)` esa faqat `NULL` bo'lmaganlarni sanaydi. LEFT JOIN bilan buyurtmasi yo'q foydalanuvchi uchun `COUNT(o.id) = 0` bo'ladi, `COUNT(*)` esa 1 beradi.",
              ],
            },
            {
              heading: "CTE va window funksiyalar",
              body: [
                "`WITH` (CTE) murakkab so'rovni nomlangan bosqichlarga bo'ladi va o'qishni osonlashtiradi. **Window funksiyalar** (`ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)`) qatorlarni guruhlamasdan reyting, yig'indi yoki \"har foydalanuvchining oxirgi buyurtmasi\"ni hisoblaydi.",
                "Bu ikkisi hisobot, analitika va admin panellar uchun kundalik vosita va intervyularda tez-tez so'raladi.",
              ],
            },
          ],
          samples: [
            {
              label: "Har foydalanuvchi bo'yicha statistika",
              language: "sql",
              code: `SELECT u.id,
       u.email,
       COUNT(o.id)                     AS orders_count,
       COALESCE(SUM(o.total_tiyin), 0) AS total_spent
FROM users u
LEFT JOIN orders o
       ON o.user_id = u.id
      AND o.status = 'paid'           -- shart ON ichida: LEFT JOIN saqlanadi
GROUP BY u.id, u.email
HAVING COUNT(o.id) >= 1
ORDER BY total_spent DESC
LIMIT 10;`,
            },
            {
              label: "CTE + window: har bir foydalanuvchining oxirgi buyurtmasi",
              language: "sql",
              code: `WITH ranked AS (
  SELECT o.*,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn
  FROM orders o
)
SELECT * FROM ranked WHERE rn = 1;`,
            },
          ],
          keyConcepts: [
            { term: "LEFT JOIN", meaning: "Chap jadvalning barcha qatorlari, o'ngda mosi bo'lmasa NULL." },
            { term: "HAVING", meaning: "Guruhlashdan keyingi filtr." },
            { term: "CTE (WITH)", meaning: "So'rov ichidagi nomlangan vaqtinchalik natija." },
            { term: "Window function", meaning: "Qatorlarni yo'qotmasdan guruh bo'yicha hisoblash (ROW_NUMBER, SUM OVER)." },
          ],
          mistakes: [
            { wrong: "LEFT JOIN + WHERE o.status = 'paid'", why: "Buyurtmasi yo'q foydalanuvchilar tushib qoladi. Shartni ON'ga ko'chiring." },
            { wrong: "COUNT(*) bilan LEFT JOIN natijasini sanash", why: "Mos qatori yo'q guruh ham 1 deb sanaladi. COUNT(o.id) ishlating." },
            { wrong: "SELECT * hamma joyda", why: "Keraksiz ustunlar tarmoq va xotirani band qiladi, indeks-only scan ishlamaydi." },
          ],
          realWorld: [
            "Admin paneldagi \"eng ko'p xarid qilgan mijozlar\" hisoboti aynan LEFT JOIN + GROUP BY.",
            "Prisma'da murakkab hisobotlar uchun `$queryRaw` bilan toza SQL yoziladi.",
            "Analitika so'rovlari ko'pincha replica bazada bajariladi, asosiy bazani yuklamaslik uchun.",
          ],
          challenge: {
            prompt: "spendByUser(users, orders) funksiyasini yozing (SQL'dagi LEFT JOIN + GROUP BY ning JS'dagi ekvivalenti). Faqat status \"paid\" buyurtmalar hisobga olinadi. Har bir foydalanuvchi uchun { email, orders, total } qaytaring, buyurtmasi yo'qlar ham 0 bilan qolsin. Natija total bo'yicha kamayish tartibida, teng bo'lsa email bo'yicha alifbo tartibida.",
            starter: `function spendByUser(users, orders) {
  // Yechimingiz
}`,
            solution: `function spendByUser(users, orders) {
  return users
    .map((u) => {
      const paid = orders.filter((o) => o.userId === u.id && o.status === "paid");
      return { email: u.email, orders: paid.length, total: paid.reduce((s, o) => s + o.total, 0) };
    })
    .sort((a, b) => b.total - a.total || a.email.localeCompare(b.email));
}`,
            tests: [
              { call: `spendByUser([{id:1,email:"ali@x.uz"},{id:2,email:"gul@x.uz"},{id:3,email:"bek@x.uz"}], [{userId:1,status:"paid",total:100},{userId:1,status:"cancelled",total:999},{userId:2,status:"paid",total:300},{userId:1,status:"paid",total:50}])`, expected: [{ email: "gul@x.uz", orders: 1, total: 300 }, { email: "ali@x.uz", orders: 2, total: 150 }, { email: "bek@x.uz", orders: 0, total: 0 }] },
              { call: `spendByUser([{id:1,email:"b@x"},{id:2,email:"a@x"}], [])`, expected: [{ email: "a@x", orders: 0, total: 0 }, { email: "b@x", orders: 0, total: 0 }] },
            ],
          },
          quiz: [
            {
              question: "Buyurtmasi yo'q foydalanuvchilarni ham ko'rsatish uchun?",
              options: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "UNION"],
              answerIndex: 1,
              explanation: "LEFT JOIN chap jadvalning barcha qatorlarini saqlaydi.",
            },
            {
              question: "\"Kamida 5 ta buyurtmasi bor\" sharti qayerga yoziladi?",
              options: ["WHERE", "HAVING", "ON", "ORDER BY"],
              answerIndex: 1,
              explanation: "Bu guruh bo'yicha agregat shart, u HAVING'da tekshiriladi.",
            },
            {
              question: "Har foydalanuvchining oxirgi buyurtmasini olishning qulay usuli?",
              options: ["GROUP BY created_at", "ROW_NUMBER() OVER (PARTITION BY user_id ...)", "DISTINCT", "LIMIT 1"],
              answerIndex: 1,
              explanation: "Window funksiya har guruh ichida qatorlarni raqamlaydi.",
            },
          ],
        },
      ],
    },
    {
      title: "Ishlash va ishonchlilik",
      difficulty: "intermediate",
      lessons: [
        {
          title: "Indekslar va EXPLAIN ANALYZE",
          minutes: 22,
          kind: "practice",
          hook: "To'g'ri indeks so'rovni 3 soniyadan 3 millisekundga tushiradi. Noto'g'ri indeks esa yozishni sekinlashtiradi va hech narsa bermaydi.",
          theory: [
            {
              heading: "Indeks — kitobning mundarijasi",
              body: [
                "Indeks bo'lmasa, baza kerakli qatorni topish uchun butun jadvalni o'qiydi (**Seq Scan**). B-tree indeks esa qiymatlarni saralangan daraxtda saqlaydi va qidiruvni `O(log n)`ga tushiradi (**Index Scan**). PRIMARY KEY va UNIQUE avtomatik indeks yaratadi, foreign key esa **yaratmaydi**: `orders.user_id`ga indeksni o'zingiz qo'yasiz.",
                "Har bir indeks yozishni (INSERT/UPDATE) sekinlashtiradi va joy egallaydi. Shuning uchun indeks real so'rovlar uchun qo'yiladi, \"har ehtimolga\" emas.",
              ],
            },
            {
              heading: "Kompozit indeks va chap prefiks qoidasi",
              body: [
                "`(user_id, created_at)` indeksi `WHERE user_id = ?` va `WHERE user_id = ? ORDER BY created_at` uchun ishlaydi, lekin faqat `WHERE created_at > ?` uchun ishlamaydi. Kompozit indeks **chapdan boshlab** ketma-ket ustunlar bo'yicha ishlatiladi.",
                "Ustunlar tartibi: avval tenglik sharti (`=`), keyin saralash yoki diapazon (`>`, `BETWEEN`). Partial indeks (`WHERE deleted_at IS NULL`) faqat kerakli qatorlarni indekslab, joyni tejaydi.",
              ],
            },
            {
              heading: "EXPLAIN ANALYZE o'qish",
              body: [
                "`EXPLAIN ANALYZE` so'rovni haqiqatan bajaradi va rejani ko'rsatadi: qaysi scan, nechta qator taxmin qilingan (`rows`) va haqiqatda qancha bo'lgan, har bosqich vaqti. Katta jadvalda `Seq Scan` va katta `actual time` — indeks kerakligi belgisi.",
                "Indeks bor-u ishlatilmasa, sabablar: ustunga funksiya qo'llangan (`WHERE lower(email) = ...` — buning uchun expression indeks kerak), tur mos emas, yoki jadval kichik va Seq Scan arzonroq.",
              ],
            },
          ],
          samples: [
            {
              label: "Indeks qo'shish va natijani ko'rish",
              language: "sql",
              code: `EXPLAIN ANALYZE
SELECT * FROM orders WHERE user_id = 'a1...' ORDER BY created_at DESC LIMIT 20;
-- Seq Scan on orders  (actual time=0.02..812.4 rows=20)   ← butun jadval

CREATE INDEX CONCURRENTLY idx_orders_user_created
  ON orders (user_id, created_at DESC);

-- Index Scan using idx_orders_user_created  (actual time=0.03..0.09 rows=20)`,
            },
            {
              label: "Expression va partial indeks",
              language: "sql",
              code: `-- lower(email) bo'yicha qidiruv uchun
CREATE UNIQUE INDEX idx_users_email_lower ON users (lower(email));

-- Faqat faol buyurtmalar indekslanadi
CREATE INDEX idx_orders_pending ON orders (created_at)
  WHERE status = 'pending';`,
            },
          ],
          keyConcepts: [
            { term: "Seq Scan", meaning: "Butun jadvalni o'qish. Katta jadvalda sekin." },
            { term: "B-tree", meaning: "Standart indeks turi: tenglik, diapazon va saralash uchun." },
            { term: "Chap prefiks", meaning: "Kompozit indeks chapdagi ustunlardan boshlab ishlatiladi." },
            { term: "CONCURRENTLY", meaning: "Jadvalni bloklamasdan indeks yaratish (production uchun)." },
          ],
          mistakes: [
            { wrong: "Foreign key ustuniga indeks qo'ymaslik", why: "JOIN va ON DELETE tekshiruvlari butun jadvalni o'qiydi." },
            { wrong: "Production'da CREATE INDEX (CONCURRENTLY'siz)", why: "Katta jadvalga yozish indeks yaratilguncha bloklanadi." },
            { wrong: "Har bir ustunga alohida indeks", why: "Yozish sekinlashadi, kompozit so'rovlarga esa baribir yordam bermaydi." },
          ],
          realWorld: [
            "`pg_stat_statements` eng ko'p vaqt olgan so'rovlarni ko'rsatadi, optimizatsiya shundan boshlanadi.",
            "Ish e'lonidagi \"SQL so'rovlarini optimallashtirish\" amalda EXPLAIN o'qish va to'g'ri indeks tanlash demak.",
            "Matn bo'yicha qidiruv uchun GIN indeks va `tsvector` yoki `pg_trgm` ishlatiladi.",
          ],
          challenge: {
            prompt: "canUseIndex(indexColumns, query) funksiyasini yozing. indexColumns — kompozit indeks ustunlari tartibda. query — { equals: [tenglik ustunlari], orderBy?: ustun }. Chap prefiks qoidasi: indeksning boshidagi ustunlar ketma-ket equals ichida bo'lishi kerak. Natija { usable, columnsUsed } bo'lsin: columnsUsed — ishlatilgan ustunlar soni. Agar equals prefiksidan keyingi indeks ustuni orderBy bo'lsa, u ham hisoblanadi. Hech bo'lmasa bitta ustun ishlatilsa usable true.",
            starter: `function canUseIndex(indexColumns, query) {
  // Yechimingiz
}`,
            solution: `function canUseIndex(indexColumns, query) {
  let used = 0;
  while (used < indexColumns.length && query.equals.includes(indexColumns[used])) used++;
  if (query.orderBy && indexColumns[used] === query.orderBy) used++;
  return { usable: used > 0, columnsUsed: used };
}`,
            tests: [
              { call: `canUseIndex(["user_id", "created_at"], { equals: ["user_id"], orderBy: "created_at" })`, expected: { usable: true, columnsUsed: 2 } },
              { call: `canUseIndex(["user_id", "created_at"], { equals: ["status"] })`, expected: { usable: false, columnsUsed: 0 } },
              { call: `canUseIndex(["tenant_id", "status", "created_at"], { equals: ["status", "tenant_id"] })`, expected: { usable: true, columnsUsed: 2 } },
              { call: `canUseIndex(["user_id", "created_at"], { equals: [], orderBy: "created_at" })`, expected: { usable: false, columnsUsed: 0 } },
            ],
          },
          quiz: [
            {
              question: "(user_id, created_at) indeksi qaysi so'rovga yordam BERMAYDI?",
              options: ["WHERE user_id = ?", "WHERE user_id = ? ORDER BY created_at", "WHERE created_at > ?", "WHERE user_id = ? AND created_at > ?"],
              answerIndex: 2,
              explanation: "Chap prefiks qoidasi: birinchi ustun shartda bo'lmasa, indeks samarali ishlamaydi.",
            },
            {
              question: "Foreign key PostgreSQL'da avtomatik indeks yaratadimi?",
              options: ["Ha", "Yo'q", "Faqat UUID uchun", "Faqat CASCADE bilan"],
              answerIndex: 1,
              explanation: "PK va UNIQUE yaratadi, FK esa yo'q. Uni qo'lda qo'shish kerak.",
            },
            {
              question: "WHERE lower(email) = ? uchun qanday indeks kerak?",
              options: ["email bo'yicha oddiy", "lower(email) expression indeksi", "Indeks yordam bermaydi", "Hash indeks"],
              answerIndex: 1,
              explanation: "Indeks ustunning o'zi uchun, funksiya qo'llangan qiymat uchun alohida indeks kerak.",
            },
          ],
        },
        {
          title: "Tranzaksiyalar, izolyatsiya va bloklashlar",
          minutes: 22,
          kind: "theory",
          hook: "Ikki foydalanuvchi oxirgi mahsulotni bir soniyada sotib olsa, kim oladi? Tranzaksiyalarsiz — ikkalasi ham, ombor esa minusga tushadi.",
          theory: [
            {
              heading: "ACID",
              body: [
                "Tranzaksiya — bir nechta amalni bitta yaxlit birlik qilib bajarish. **Atomicity**: hammasi yoki hech biri (pul bir hisobdan yechilib, ikkinchisiga tushmay qolmaydi). **Consistency**: cheklovlar buzilmaydi. **Isolation**: parallel tranzaksiyalar bir-birini buzmaydi. **Durability**: COMMIT'dan keyin ma'lumot yo'qolmaydi.",
                "Xato bo'lsa `ROLLBACK` barcha o'zgarishlarni bekor qiladi. Prisma'da `$transaction`, TypeORM'da `dataSource.transaction()` shu vazifani bajaradi.",
              ],
            },
            {
              heading: "Izolyatsiya darajalari",
              body: [
                "PostgreSQL'da sukut bo'yicha **READ COMMITTED**: har so'rov faqat tasdiqlangan ma'lumotni ko'radi, lekin bitta tranzaksiya ichida ikki marta o'qilgan qiymat o'zgarib qolishi mumkin. **REPEATABLE READ** tranzaksiya davomida bir xil \"surat\"ni ko'rsatadi. **SERIALIZABLE** tranzaksiyalar ketma-ket bajarilgandek natija beradi, lekin to'qnashuvda xato beradi va qayta urinish kerak.",
                "Klassik xato — **lost update**: ikki so'rov bir vaqtda `stock = 5` ni o'qiydi, ikkalasi `stock = 4` yozadi. Natijada ikki mahsulot sotiladi, ombor esa bittaga kamaygan bo'ladi.",
              ],
            },
            {
              heading: "Yechimlar",
              body: [
                "1) **Atomar UPDATE**: `UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0` — tekshiruv va o'zgartirish bitta amal, qaytgan qatorlar soni 0 bo'lsa mahsulot tugagan. 2) **Pessimistic lock**: `SELECT ... FOR UPDATE` qatorni tranzaksiya oxirigacha bloklaydi. 3) **Optimistic lock**: `version` ustuni, `UPDATE ... WHERE version = ?` va to'qnashuvda qayta urinish.",
                "Bloklarni har doim bir xil tartibda oling (masalan id o'sish tartibida), aks holda **deadlock** bo'ladi va PostgreSQL tranzaksiyalardan birini bekor qiladi. Tranzaksiyalarni qisqa tuting: ichida tashqi API chaqirmang.",
              ],
            },
          ],
          samples: [
            {
              label: "Pul o'tkazish tranzaksiyasi",
              language: "sql",
              code: `BEGIN;
  -- Deadlock'dan saqlanish: id tartibida bloklaymiz
  SELECT id, balance FROM wallets WHERE id IN (1, 2) ORDER BY id FOR UPDATE;

  UPDATE wallets SET balance = balance - 50000 WHERE id = 1 AND balance >= 50000;
  -- 0 qator yangilansa, ilova ROLLBACK qiladi
  UPDATE wallets SET balance = balance + 50000 WHERE id = 2;

  INSERT INTO transfers (from_id, to_id, amount) VALUES (1, 2, 50000);
COMMIT;`,
            },
            {
              label: "Prisma'da interaktiv tranzaksiya",
              language: "typescript",
              code: `await prisma.$transaction(async (tx) => {
  const updated = await tx.product.updateMany({
    where: { id: productId, stock: { gte: qty } },
    data: { stock: { decrement: qty } },
  });
  if (updated.count === 0) throw new OutOfStockError(productId);

  await tx.order.create({ data: { userId, productId, qty } });
});`,
            },
          ],
          keyConcepts: [
            { term: "ACID", meaning: "Atomicity, Consistency, Isolation, Durability." },
            { term: "Lost update", meaning: "Parallel o'qish-yozishda bir o'zgarish yo'qolishi." },
            { term: "SELECT FOR UPDATE", meaning: "Qatorni tranzaksiya oxirigacha bloklash." },
            { term: "Optimistic locking", meaning: "version ustuni bilan to'qnashuvni aniqlash va qayta urinish." },
          ],
          mistakes: [
            { wrong: "Avval SELECT stock, keyin JS'da tekshirib UPDATE", why: "Ikki so'rov orasida boshqa tranzaksiya qiymatni o'zgartiradi (lost update)." },
            { wrong: "Tranzaksiya ichida tashqi to'lov API'sini chaqirish", why: "Bloklar uzoq ushlanadi, API sekin bo'lsa butun tizim navbatda qoladi." },
            { wrong: "Bloklarni turli tartibda olish", why: "Deadlock: ikki tranzaksiya bir-birini abadiy kutadi." },
          ],
          realWorld: [
            "Chipta, mehmonxona xonasi va omborni bron qilish tizimlari atomar UPDATE yoki FOR UPDATE bilan qurilan.",
            "Balans o'zgarishlari ledger (yozuvlar jurnali) jadvali va tranzaksiya bilan birga saqlanadi.",
            "TypeORM'da `@VersionColumn()` optimistic locking uchun ishlatiladi.",
          ],
          challenge: {
            prompt: "transfer(wallets, from, to, amount) funksiyasini yozing. wallets — { id: balans }. Atomik bo'lsin: amount musbat butun son bo'lmasa, hisob topilmasa, from === to bo'lsa yoki balans yetmasa — { ok: false, reason, wallets: o'zgarmagan asl obyekt } qaytaring. reason: \"invalid_amount\", \"not_found\", \"same_wallet\", \"insufficient_funds\". Muvaffaqiyatda yangi obyekt qaytaring (asl obyekt o'zgarmasin): { ok: true, wallets }.",
            starter: `function transfer(wallets, from, to, amount) {
  // Yechimingiz
}`,
            solution: `function transfer(wallets, from, to, amount) {
  const fail = (reason) => ({ ok: false, reason, wallets });
  if (!Number.isInteger(amount) || amount <= 0) return fail("invalid_amount");
  if (!(from in wallets) || !(to in wallets)) return fail("not_found");
  if (from === to) return fail("same_wallet");
  if (wallets[from] < amount) return fail("insufficient_funds");
  return { ok: true, wallets: { ...wallets, [from]: wallets[from] - amount, [to]: wallets[to] + amount } };
}`,
            tests: [
              { call: `transfer({ a: 100, b: 20 }, "a", "b", 30)`, expected: { ok: true, wallets: { a: 70, b: 50 } } },
              { call: `transfer({ a: 10, b: 20 }, "a", "b", 30)`, expected: { ok: false, reason: "insufficient_funds", wallets: { a: 10, b: 20 } } },
              { call: `transfer({ a: 10 }, "a", "x", 5).reason`, expected: "not_found" },
              { call: `(() => { const w = { a: 100, b: 0 }; transfer(w, "a", "b", 40); return w; })()`, expected: { a: 100, b: 0 } },
              { call: `transfer({ a: 10, b: 0 }, "a", "b", -5).reason`, expected: "invalid_amount" },
            ],
          },
          quiz: [
            {
              question: "Ombordan mahsulotni xavfsiz kamaytirish usuli?",
              options: ["SELECT, JS'da tekshirish, UPDATE", "UPDATE ... SET stock = stock - 1 WHERE stock > 0", "Kesh orqali", "Frontend'da tekshirish"],
              answerIndex: 1,
              explanation: "Tekshiruv va o'zgarish bitta atomar amalda bajariladi.",
            },
            {
              question: "PostgreSQL'ning sukut bo'yicha izolyatsiya darajasi?",
              options: ["READ UNCOMMITTED", "READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE"],
              answerIndex: 1,
              explanation: "READ COMMITTED: har so'rov faqat tasdiqlangan ma'lumotni ko'radi.",
            },
            {
              question: "Deadlock'dan saqlanishning asosiy qoidasi?",
              options: ["Tranzaksiyalarni uzun qilish", "Bloklarni har doim bir xil tartibda olish", "Indeksni o'chirish", "SERIALIZABLE'ni o'chirish"],
              answerIndex: 1,
              explanation: "Bir xil tartib aylana kutishni (A B'ni, B A'ni) imkonsiz qiladi.",
            },
          ],
        },
      ],
    },
    {
      title: "ORM va migratsiyalar",
      difficulty: "intermediate",
      lessons: [
        {
          title: "Prisma va TypeORM",
          minutes: 20,
          kind: "practice",
          hook: "Ish e'lonida \"TypeORM yoki Prisma\" deyilgan. Ikkalasining g'oyasini bilsangiz, istalgan loyihaga bir kunda moslashasiz.",
          theory: [
            {
              heading: "ORM nima beradi",
              body: [
                "ORM jadvallarni TypeScript obyektlari bilan bog'laydi: so'rovlar turli bo'ladi, SQL injection'dan himoya (parametrlar) avtomatik, migratsiyalar boshqariladi. Narxi — ORM ostida qanday SQL yuborilayotganini unutib qo'yish xavfi.",
                "Shuning uchun development'da SQL logini yoqib qo'ying va har bir yangi so'rov qanday SQL'ga aylanishini kamida bir marta ko'ring.",
              ],
            },
            {
              heading: "Prisma",
              body: [
                "Prisma'da sxema `schema.prisma` faylida yoziladi, undan to'liq turli `PrismaClient` generatsiya qilinadi. So'rovlar obyekt ko'rinishida: `prisma.order.findMany({ where, include, orderBy, take })`. Turlar juda aniq: `include` qilingan bog'lanishlar natija turiga ham qo'shiladi.",
                "Migratsiya: `prisma migrate dev` sxema o'zgarishidan SQL migratsiya fayli yaratadi, `prisma migrate deploy` esa production'da ularni qo'llaydi.",
              ],
            },
            {
              heading: "TypeORM",
              body: [
                "TypeORM'da entity — dekoratorli klass (`@Entity`, `@Column`, `@ManyToOne`). Ikki uslub bor: Repository (`repo.find({ where, relations })`) va QueryBuilder (murakkab so'rovlar uchun SQL'ga yaqin zanjir). NestJS bilan `@nestjs/typeorm` orqali chuqur integratsiya qilingan.",
                "TypeORM'da `synchronize: true` faqat local tajriba uchun. Production'da u ustunlarni o'chirib, ma'lumotni yo'qotishi mumkin, shuning uchun faqat migratsiyalar ishlatiladi.",
              ],
            },
          ],
          samples: [
            {
              label: "Prisma sxema va so'rov",
              language: "prisma",
              code: `model User {
  id        String   @id @default(uuid())
  email     String   @unique
  orders    Order[]
  createdAt DateTime @default(now())
}

model Order {
  id         Int      @id @default(autoincrement())
  user       User     @relation(fields: [userId], references: [id])
  userId     String
  status     String
  totalTiyin BigInt
  createdAt  DateTime @default(now())

  @@index([userId, createdAt])
}

// ---
const orders = await prisma.order.findMany({
  where: { userId, status: { in: ["paid", "pending"] } },
  include: { user: { select: { email: true } } },
  orderBy: { createdAt: "desc" },
  take: 20,
});`,
            },
            {
              label: "TypeORM entity va QueryBuilder",
              language: "typescript",
              code: `@Entity("orders")
export class Order {
  @PrimaryGeneratedColumn() id: number;
  @ManyToOne(() => User, (u) => u.orders) user: User;
  @Column() status: string;
  @Column("bigint") totalTiyin: string;
  @CreateDateColumn() createdAt: Date;
}

const top = await dataSource
  .getRepository(Order)
  .createQueryBuilder("o")
  .select("o.userId", "userId")
  .addSelect("SUM(o.totalTiyin)", "total")
  .where("o.status = :status", { status: "paid" })   // parametr: injection'dan himoya
  .groupBy("o.userId")
  .orderBy("total", "DESC")
  .limit(10)
  .getRawMany();`,
            },
          ],
          keyConcepts: [
            { term: "Prisma Client", meaning: "Sxemadan generatsiya qilingan, to'liq turli so'rov klienti." },
            { term: "Entity (TypeORM)", meaning: "Jadvalni ifodalovchi dekoratorli klass." },
            { term: "include / relations", meaning: "Bog'langan yozuvlarni birga yuklash." },
            { term: "synchronize", meaning: "TypeORM'ning sxemani avtomatik moslashi. Production'da taqiqlangan." },
          ],
          mistakes: [
            { wrong: "TypeORM synchronize: true production'da", why: "Ustun nomi o'zgarsa, eski ustun ma'lumoti bilan o'chib ketishi mumkin." },
            { wrong: "QueryBuilder'da `where(\"email = '\" + email + \"'\")`", why: "SQL injection. Har doim :param bilan parametr bering." },
            { wrong: "SQL logini hech qachon ko'rmaslik", why: "ORM yashirincha N+1 yoki og'ir so'rovlar yuborayotganini bilmay qolasiz." },
          ],
          realWorld: [
            "Yangi NestJS loyihalarida Prisma ko'proq tanlanadi, eski enterprise loyihalarda TypeORM keng tarqalgan.",
            "Murakkab hisobotlar uchun ikkala ORM'da ham raw SQL yozish imkoniyati ishlatiladi.",
            "Prisma'ning `BigInt` maydonlari JSON'ga o'girishda alohida e'tibor talab qiladi (string'ga aylantiriladi).",
          ],
          challenge: {
            prompt: "toPrismaWhere(filters) funksiyasini yozing. filters — API query'si: { status?, minTotal?, maxTotal?, search? }. Prisma where obyektini qaytaring: status → { status }, minTotal/maxTotal → { total: { gte, lte } } (faqat berilganlari), search → { email: { contains: search, mode: \"insensitive\" } }. Berilmagan filtrlar natijada bo'lmasin. Bo'sh qiymatlar (\"\" yoki undefined) e'tiborsiz qoldirilsin.",
            starter: `function toPrismaWhere(filters) {
  // Yechimingiz
}`,
            solution: `function toPrismaWhere(filters) {
  const where = {};
  const has = (v) => v !== undefined && v !== "";
  if (has(filters.status)) where.status = filters.status;
  if (has(filters.minTotal) || has(filters.maxTotal)) {
    where.total = {};
    if (has(filters.minTotal)) where.total.gte = Number(filters.minTotal);
    if (has(filters.maxTotal)) where.total.lte = Number(filters.maxTotal);
  }
  if (has(filters.search)) where.email = { contains: filters.search, mode: "insensitive" };
  return where;
}`,
            tests: [
              { call: `toPrismaWhere({ status: "paid", minTotal: "1000" })`, expected: { status: "paid", total: { gte: 1000 } } },
              { call: `toPrismaWhere({ search: "ali", maxTotal: 500, status: "" })`, expected: { total: { lte: 500 }, email: { contains: "ali", mode: "insensitive" } } },
              { call: `toPrismaWhere({})`, expected: {} },
            ],
          },
          quiz: [
            {
              question: "Prisma'da sxema qayerda yoziladi?",
              options: ["Dekoratorli klasslarda", "schema.prisma faylida", "SQL fayllarda", "package.json'da"],
              answerIndex: 1,
              explanation: "schema.prisma'dan klient va migratsiyalar generatsiya qilinadi.",
            },
            {
              question: "TypeORM'da production uchun to'g'ri yo'l?",
              options: ["synchronize: true", "Migratsiyalar", "Qo'lda ALTER TABLE", "Har deploy'da bazani qayta yaratish"],
              answerIndex: 1,
              explanation: "Migratsiyalar boshqariladigan, ko'rib chiqiladigan va qaytariladigan o'zgarishlar.",
            },
            {
              question: "QueryBuilder'da foydalanuvchi qiymati qanday beriladi?",
              options: ["Satrga qo'shib", ":param va parametrlar obyekti bilan", "Escape funksiyasi bilan", "Base64 qilib"],
              answerIndex: 1,
              explanation: "Parametrlar baza drayveri tomonidan xavfsiz uzatiladi.",
            },
          ],
        },
        {
          title: "Migratsiyalar: xavfsiz sxema o'zgarishlari",
          minutes: 17,
          kind: "theory",
          hook: "Migratsiya — production bazasiga qilinadigan operatsiya. Bitta noto'g'ri ALTER butun servisni o'chirib qo'yishi mumkin.",
          theory: [
            {
              heading: "Migratsiya nima",
              body: [
                "Migratsiya — sxemaning versiyalangan o'zgarishi: fayl nomida vaqt yoki tartib raqami, ichida `up` (qo'llash) va ixtiyoriy `down` (qaytarish). Baza qaysi migratsiyalar qo'llanganini maxsus jadvalda saqlaydi (`_prisma_migrations`, `migrations`) va faqat yangilarini bajaradi.",
                "Migratsiyalar git'da saqlanadi va code review'dan o'tadi. Bir marta production'ga chiqqan migratsiya fayli **o'zgartirilmaydi**: tuzatish kerak bo'lsa, yangi migratsiya yoziladi.",
              ],
            },
            {
              heading: "Zero-downtime: expand va contract",
              body: [
                "Deploy paytida eski va yangi kod bir vaqtda ishlaydi. Shuning uchun buzuvchi o'zgarishlar bosqichma-bosqich qilinadi. Ustun nomini o'zgartirish misoli: 1) yangi ustun qo'shish (expand), 2) kod ikkala ustunga yozadi, 3) eski ma'lumotni ko'chirish (backfill, bo'laklab), 4) kod faqat yangi ustunni o'qiydi, 5) eski ustunni o'chirish (contract).",
                "Xavfli amallar: katta jadvalga `NOT NULL` ustun default'siz qo'shish, `CREATE INDEX` CONCURRENTLY'siz, ustun turini o'zgartirish (jadvalni qayta yozadi). Bular jadvalni uzoq bloklaydi.",
              ],
            },
          ],
          samples: [
            {
              label: "Xavfsiz NOT NULL ustun qo'shish",
              language: "sql",
              code: `-- 1-migratsiya: ixtiyoriy ustun (tez, bloklamaydi)
ALTER TABLE users ADD COLUMN phone text;

-- 2: backfill bo'laklab (alohida skript yoki job)
UPDATE users SET phone = '' WHERE phone IS NULL AND id IN (
  SELECT id FROM users WHERE phone IS NULL LIMIT 10000
);

-- 3-migratsiya: hamma qator to'lgandan keyin
ALTER TABLE users ALTER COLUMN phone SET NOT NULL;`,
            },
            {
              label: "Prisma migratsiya buyruqlari",
              language: "bash",
              code: `# Local: sxema o'zgarishidan migratsiya yaratish
npx prisma migrate dev --name add_user_phone

# CI/CD: faqat qo'llash (yaratmaydi, so'ramaydi)
npx prisma migrate deploy

# Holatni tekshirish
npx prisma migrate status`,
            },
          ],
          keyConcepts: [
            { term: "Migratsiya", meaning: "Sxemaning versiyalangan, qayta bajarilmaydigan o'zgarishi." },
            { term: "Expand / contract", meaning: "Buzuvchi o'zgarishni bosqichlarga bo'lib, uzilishsiz qilish." },
            { term: "Backfill", meaning: "Yangi ustunga eski ma'lumotni bo'laklab ko'chirish." },
            { term: "migrate deploy", meaning: "Production'da tayyor migratsiyalarni qo'llash." },
          ],
          mistakes: [
            { wrong: "Production'ga chiqqan migratsiya faylini tahrirlash", why: "Turli muhitlarda sxema farqlanib qoladi. Yangi migratsiya yozing." },
            { wrong: "Ustunni bitta deploy'da rename qilish", why: "Eski kod hali eski nomni o'qiyapti va xato beradi." },
            { wrong: "Million qatorni bitta UPDATE bilan backfill", why: "Uzoq blok va WAL shishishi. Bo'laklab bajaring." },
          ],
          realWorld: [
            "CI/CD pipeline'da migratsiya deploy'dan oldin alohida bosqich sifatida ishlaydi.",
            "Katta kompaniyalarda migratsiyalar DBA yoki senior dasturchi review'idan o'tadi.",
            "`squawk` kabi linterlar migratsiyadagi xavfli SQL'ni PR bosqichida ushlaydi.",
          ],
          challenge: {
            prompt: "planMigrations(files, applied) funksiyasini yozing. files — migratsiya fayllari nomlari (\"20260101_init\" ko'rinishida, tartibsiz bo'lishi mumkin). applied — bazada qo'llanganlar. { pending: [qo'llanmaganlar tartib bo'yicha], unknown: [bazada bor, lekin faylda yo'q] } qaytaring. Agar biror pending migratsiya oxirgi qo'llanganidan oldingi nomga ega bo'lsa (tartib buzilgan), outOfOrder: true bo'lsin, aks holda false.",
            starter: `function planMigrations(files, applied) {
  // Yechimingiz
}`,
            solution: `function planMigrations(files, applied) {
  const sorted = [...files].sort();
  const done = new Set(applied);
  const pending = sorted.filter((f) => !done.has(f));
  const unknown = applied.filter((a) => !files.includes(a));
  const lastApplied = [...applied].sort().pop();
  const outOfOrder = lastApplied ? pending.some((p) => p < lastApplied) : false;
  return { pending, unknown, outOfOrder };
}`,
            tests: [
              { call: `planMigrations(["20260301_orders", "20260101_init", "20260201_users"], ["20260101_init"])`, expected: { pending: ["20260201_users", "20260301_orders"], unknown: [], outOfOrder: false } },
              { call: `planMigrations(["20260101_init", "20260115_hotfix", "20260201_users"], ["20260101_init", "20260201_users"])`, expected: { pending: ["20260115_hotfix"], unknown: [], outOfOrder: true } },
              { call: `planMigrations(["20260101_init"], ["20260101_init", "20251201_old"])`, expected: { pending: [], unknown: ["20251201_old"], outOfOrder: false } },
            ],
          },
          quiz: [
            {
              question: "Production'dagi migratsiyada xato topildi. Nima qilasiz?",
              options: ["Faylni tahrirlayman", "Yangi tuzatuvchi migratsiya yozaman", "Bazani o'chiraman", "Migratsiyalar jadvalini tozalayman"],
              answerIndex: 1,
              explanation: "Qo'llangan migratsiya tarix. Tuzatish yangi migratsiya orqali qilinadi.",
            },
            {
              question: "Ustun nomini uzilishsiz o'zgartirish yo'li?",
              options: ["ALTER TABLE RENAME", "Expand → backfill → contract bosqichlari", "Jadvalni qayta yaratish", "Kodni o'zgartirmaslik"],
              answerIndex: 1,
              explanation: "Eski va yangi kod bir vaqtda ishlaganda ham hech narsa buzilmaydi.",
            },
            {
              question: "CI/CD'da qaysi Prisma buyrug'i ishlatiladi?",
              options: ["migrate dev", "migrate reset", "migrate deploy", "db push"],
              answerIndex: 2,
              explanation: "migrate deploy faqat mavjud migratsiyalarni qo'llaydi, yangisini yaratmaydi.",
            },
          ],
        },
        {
          title: "N+1 muammosi va so'rovlarni optimallashtirish",
          minutes: 18,
          kind: "practice",
          hook: "Sahifada 50 ta buyurtma ko'rsatish uchun 51 ta so'rov — bu N+1. Lokalda sezilmaydi, production'da esa sahifa 3 soniyada ochiladi.",
          theory: [
            {
              heading: "N+1 qanday paydo bo'ladi",
              body: [
                "Birinchi so'rov N ta buyurtmani oladi, keyin sikl ichida har biri uchun foydalanuvchini alohida so'raydi: jami 1 + N so'rov. Har biri 2 ms bo'lsa ham, 100 ta element uchun bu 200 ms faqat tarmoq kutishga ketadi.",
                "ORM'larda bu ko'pincha yashirin bo'ladi: TypeORM'dagi lazy relation yoki GraphQL resolver'larida har bir maydon alohida so'rov yuboradi.",
              ],
            },
            {
              heading: "Yechimlar",
              body: [
                "1) **Eager loading**: `include` (Prisma) yoki `relations`/`leftJoinAndSelect` (TypeORM) — bitta JOIN yoki ikkinchi `WHERE id IN (...)` so'rovi. 2) **Batching (DataLoader)**: bir tick ichidagi barcha id'larni yig'ib, bitta `IN` so'rov bilan olish va natijalarni tartib bo'yicha qaytarish.",
                "Optimizatsiyaning boshqa qoidalari: faqat kerakli ustunlarni tanlash (`select`), sahifalash, og'ir hisobotlarni kesh yoki materialized view'ga chiqarish va connection pool o'lchamini to'g'ri sozlash.",
              ],
            },
          ],
          samples: [
            {
              label: "N+1 va uning yechimi",
              language: "typescript",
              code: `// Yomon: 1 + N so'rov
const orders = await prisma.order.findMany({ take: 50 });
for (const o of orders) {
  o.user = await prisma.user.findUnique({ where: { id: o.userId } });
}

// Yaxshi: 2 ta so'rov (orders + users WHERE id IN (...))
const orders2 = await prisma.order.findMany({
  take: 50,
  include: { user: { select: { id: true, email: true } } },
});`,
            },
            {
              label: "DataLoader g'oyasi",
              language: "typescript",
              code: `const userLoader = new DataLoader(async (ids: readonly string[]) => {
  const users = await prisma.user.findMany({ where: { id: { in: [...ids] } } });
  const byId = new Map(users.map((u) => [u.id, u]));
  return ids.map((id) => byId.get(id) ?? null);   // tartib saqlanadi
});

// 50 ta chaqiruv → bitta SQL so'rov
await Promise.all(orders.map((o) => userLoader.load(o.userId)));`,
            },
          ],
          keyConcepts: [
            { term: "N+1", meaning: "Ro'yxat uchun 1 so'rov + har element uchun yana 1 so'rov." },
            { term: "Eager loading", meaning: "Bog'langan ma'lumotni asosiy so'rov bilan birga yuklash." },
            { term: "DataLoader", meaning: "So'rovlarni yig'ib, bitta batch so'rov qiluvchi vosita." },
            { term: "WHERE id IN", meaning: "Bir nechta id bo'yicha bitta so'rovda olish." },
          ],
          mistakes: [
            { wrong: "Sikl ichida await repo.findOne()", why: "Klassik N+1. Avval id'larni yig'ib, bitta so'rov qiling." },
            { wrong: "Hamma narsani include qilish", why: "Keraksiz katta JOIN va ortiqcha ma'lumot. Faqat kerakli bog'lanishlarni yuklang." },
            { wrong: "DataLoader natijalarini tartibsiz qaytarish", why: "Har bir chaqiruvchiga boshqa foydalanuvchi ma'lumoti tushib qoladi." },
          ],
          realWorld: [
            "APM vositalari (Datadog, Sentry Performance) bitta so'rov ichidagi ko'p takroriy SQL'ni N+1 deb belgilaydi.",
            "GraphQL server'larda DataLoader deyarli majburiy.",
            "Code review'da sikl ichidagi `await` birinchi ko'riladigan narsalardan biri.",
          ],
          challenge: {
            prompt: "batchLoad(ids, fetchMany) funksiyasini yozing. ids — takrorlanishi mumkin bo'lgan id'lar. fetchMany(uniqueIds) bitta chaqiruvda { id, ... } obyektlar massivini (ixtiyoriy tartibda) qaytaradi. fetchMany faqat BIR marta, takrorsiz id'lar bilan chaqirilsin. Natija ids tartibida bo'lsin, topilmagan id uchun null.",
            starter: `function batchLoad(ids, fetchMany) {
  // Yechimingiz
}`,
            solution: `function batchLoad(ids, fetchMany) {
  const unique = [...new Set(ids)];
  const rows = fetchMany(unique);
  const byId = new Map(rows.map((r) => [r.id, r]));
  return ids.map((id) => byId.get(id) ?? null);
}`,
            tests: [
              { call: `batchLoad([2, 1, 2, 3], (ids) => [{ id: 1, n: "Ali" }, { id: 2, n: "Gul" }])`, expected: [{ id: 2, n: "Gul" }, { id: 1, n: "Ali" }, { id: 2, n: "Gul" }, null] },
              { call: `(() => { const calls = []; batchLoad([5, 5, 6], (ids) => { calls.push(ids); return []; }); return calls; })()`, expected: [[5, 6]] },
            ],
          },
          quiz: [
            {
              question: "50 ta buyurtma va ularning egalarini olish uchun ideal so'rovlar soni?",
              options: ["51", "50", "1 yoki 2", "100"],
              answerIndex: 2,
              explanation: "JOIN bilan 1 ta yoki asosiy so'rov + IN so'rovi bilan 2 ta.",
            },
            {
              question: "DataLoader qanday ishlaydi?",
              options: ["Natijani abadiy keshlaydi", "Bir vaqtdagi so'rovlarni yig'ib, bitta batch so'rov qiladi", "SQL'ni tezlashtiradi", "Indeks yaratadi"],
              answerIndex: 1,
              explanation: "Bir tick ichidagi load() chaqiruvlarini birlashtiradi.",
            },
            {
              question: "N+1 ni qanday aniqlash mumkin?",
              options: ["SQL logi yoki APM'da takroriy so'rovlar", "CPU yuklamasi", "Disk hajmi", "Hech qanday"],
              answerIndex: 0,
              explanation: "Bitta HTTP so'rov ichida bir xil shakldagi ko'p SQL so'rov — N+1 belgisi.",
            },
          ],
        },
      ],
    },
  ],
});

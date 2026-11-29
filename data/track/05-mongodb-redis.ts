import { defineCourse } from "./define";

export const MONGODB_REDIS = defineCourse({
  slug: "mongodb-redis",
  title: "MongoDB va Redis",
  subtitle: "Hujjatli baza bilan modellashtirish, aggregation va Redis bilan kesh, limit, lock va pub/sub.",
  difficulty: "intermediate",
  hours: 45,
  projectCount: 1,
  tags: ["MongoDB", "Redis", "Caching"],
  resources: [
    { label: "MongoDB Manual", url: "https://www.mongodb.com/docs/manual/" },
    { label: "Redis hujjatlari", url: "https://redis.io/docs/latest/" },
    { label: "NestJS — Caching", url: "https://docs.nestjs.com/techniques/caching" },
  ],
  sections: [
    {
      title: "MongoDB",
      difficulty: "intermediate",
      lessons: [
        {
          title: "Hujjat modellashtirish: embed yoki reference",
          minutes: 17,
          kind: "theory",
          hook: "MongoDB'da sxema erkin, lekin bu sxema kerak emas degani emas. Model so'rovlarga qarab quriladi.",
          theory: [
            {
              heading: "Hujjat va kolleksiya",
              body: [
                "MongoDB ma'lumotni **hujjat** (BSON, JSON'ga o'xshash) ko'rinishida **kolleksiya**larda saqlaydi. Bitta hujjat ichida massiv va ichma-ich obyektlar bo'lishi mumkin, shuning uchun bog'liq ma'lumotni bitta o'qishda olish mumkin.",
                "PostgreSQL'da \"ma'lumot qanday tuzilgan?\" deb so'raymiz va normalizatsiya qilamiz. MongoDB'da esa \"ilova ma'lumotni qanday **o'qiydi**?\" deb so'raymiz va hujjatni shunga moslaymiz.",
              ],
            },
            {
              heading: "Embed qachon, reference qachon",
              body: [
                "**Embed** (ichiga joylash): ma'lumot doim birga o'qiladi, soni chegaralangan va kichik (buyurtma ichidagi mahsulotlar, foydalanuvchi manzillari). Bitta o'qish yetarli va o'zgarish atomik.",
                "**Reference** (id bilan ishora): ma'lumot cheksiz o'sadi (post ostidagi minglab izohlar), alohida yangilanadi yoki ko'p joyda ishlatiladi (mahsulot katalogi). Hujjat hajmi chegarasi 16 MB, cheksiz o'suvchi massiv esa sekinlashuvga olib keladi.",
              ],
            },
            {
              heading: "Mongoose va NestJS",
              body: [
                "NestJS'da MongoDB odatda `@nestjs/mongoose` bilan ishlatiladi: `@Schema()` klassi, `@Prop()` maydonlar, `SchemaFactory.createForClass()`. Mongoose sxema darajasida validatsiya, default qiymatlar va hook'lar beradi.",
                "MongoDB ham tranzaksiyalarni qo'llaydi (replica set'da), lekin yaxshi modellashtirilgan hujjatda ko'p amallar bitta hujjat ichida atomik bajariladi va tranzaksiya kerak bo'lmaydi.",
              ],
            },
          ],
          samples: [
            {
              label: "Embed: buyurtma ichida mahsulotlar",
              language: "json",
              code: `{
  "_id": "o_981",
  "userId": "u_42",
  "status": "paid",
  "items": [
    { "productId": "p_12", "title": "Klaviatura", "qty": 1, "priceTiyin": 45000000 },
    { "productId": "p_77", "title": "Sichqoncha", "qty": 2, "priceTiyin": 12000000 }
  ],
  "shipping": { "city": "Toshkent", "street": "Amir Temur 1" },
  "createdAt": "2026-11-20T10:00:00Z"
}`,
            },
            {
              label: "Mongoose sxema NestJS'da",
              language: "typescript",
              code: `@Schema({ timestamps: true })
export class Post {
  @Prop({ required: true, maxlength: 200 }) title: string;
  @Prop({ type: Types.ObjectId, ref: "User", index: true }) authorId: Types.ObjectId;
  @Prop({ type: [String], default: [] }) tags: string[];
  // Izohlar alohida kolleksiyada: cheksiz o'sadi
}
export const PostSchema = SchemaFactory.createForClass(Post);`,
            },
          ],
          keyConcepts: [
            { term: "Hujjat", meaning: "BSON obyekt. MongoDB'dagi asosiy ma'lumot birligi." },
            { term: "Embed", meaning: "Bog'liq ma'lumotni hujjat ichida saqlash." },
            { term: "Reference", meaning: "Boshqa hujjatga _id orqali ishora." },
            { term: "16 MB", meaning: "Bitta hujjatning maksimal hajmi." },
          ],
          mistakes: [
            { wrong: "Post hujjatida cheksiz comments massivi", why: "Hujjat kattalashib, har o'qish va yozish sekinlashadi. Izohlarni alohida saqlang." },
            { wrong: "MongoDB'da SQL kabi to'liq normalizatsiya", why: "Har o'qish uchun ko'p $lookup kerak bo'ladi va afzallik yo'qoladi." },
            { wrong: "Sxemasiz yozish (\"Mongo erkin-ku\")", why: "Turli shakldagi hujjatlar to'planib, kod har joyda tekshiruv bilan to'ladi." },
          ],
          realWorld: [
            "Mahsulot katalogi (har xil kategoriyada har xil xususiyatlar) MongoDB uchun klassik misol.",
            "Log, event va audit yozuvlari ko'pincha MongoDB'da saqlanadi.",
            "Ko'p kompaniyalar PostgreSQL'ni asosiy, MongoDB'ni moslashuvchan ma'lumotlar uchun birga ishlatadi.",
          ],
          challenge: {
            prompt: "chooseModel(rel) funksiyasini yozing. rel — { readTogether: bool, maxItems: son yoki null (cheksiz), updatedIndependently: bool, sharedAcrossDocs: bool }. Qoidalar: maxItems null yoki 100 dan katta → \"reference\"; updatedIndependently yoki sharedAcrossDocs true → \"reference\"; readTogether true → \"embed\"; qolgan holatda → \"reference\".",
            starter: `function chooseModel(rel) {
  // Yechimingiz
}`,
            solution: `function chooseModel(rel) {
  if (rel.maxItems === null || rel.maxItems > 100) return "reference";
  if (rel.updatedIndependently || rel.sharedAcrossDocs) return "reference";
  if (rel.readTogether) return "embed";
  return "reference";
}`,
            tests: [
              { call: `chooseModel({ readTogether: true, maxItems: 20, updatedIndependently: false, sharedAcrossDocs: false })`, expected: "embed" },
              { call: `chooseModel({ readTogether: true, maxItems: null, updatedIndependently: false, sharedAcrossDocs: false })`, expected: "reference" },
              { call: `chooseModel({ readTogether: true, maxItems: 5, updatedIndependently: false, sharedAcrossDocs: true })`, expected: "reference" },
            ],
          },
          quiz: [
            {
              question: "Foydalanuvchining 2–3 ta manzili uchun?",
              options: ["Embed", "Alohida kolleksiya", "Redis", "Fayl"],
              answerIndex: 0,
              explanation: "Kichik, chegaralangan va doim birga o'qiladi.",
            },
            {
              question: "Mashhur postning minglab izohlari uchun?",
              options: ["Embed", "Reference (alohida kolleksiya)", "Bitta katta string", "Farqi yo'q"],
              answerIndex: 1,
              explanation: "Cheksiz o'sadigan ma'lumot hujjat ichida saqlanmaydi.",
            },
            {
              question: "MongoDB'da modellashtirish nimadan boshlanadi?",
              options: ["Normalizatsiyadan", "Ilova ma'lumotni qanday o'qishidan", "Indekslardan", "Shardingdan"],
              answerIndex: 1,
              explanation: "Hujjat tuzilmasi eng ko'p ishlatiladigan o'qish so'rovlariga moslanadi.",
            },
          ],
        },
        {
          title: "Aggregation pipeline",
          minutes: 20,
          kind: "practice",
          hook: "Hisobot, statistika va murakkab filtrlar — MongoDB'da bularning barchasi aggregation pipeline orqali qilinadi.",
          theory: [
            {
              heading: "Pipeline — bosqichlar zanjiri",
              body: [
                "Aggregation hujjatlarni ketma-ket **bosqichlar** orqali o'tkazadi, har bosqich oldingisining natijasini oladi. Asosiy bosqichlar: `$match` (filtr, SQL'dagi WHERE), `$group` (guruhlash, GROUP BY), `$sort`, `$limit`, `$project` (ustunlarni tanlash yoki hisoblash), `$unwind` (massivni alohida hujjatlarga yoyish), `$lookup` (boshqa kolleksiya bilan bog'lash, LEFT JOIN).",
                "`$group` ichida akkumulyatorlar ishlatiladi: `$sum`, `$avg`, `$min`, `$max`, `$push`, `$addToSet`. `_id` maydoni guruh kaliti bo'ladi.",
              ],
            },
            {
              heading: "Tezlik qoidalari",
              body: [
                "`$match` va `$sort`ni pipeline **boshiga** qo'ying: shunda ular indeksdan foydalanadi va keyingi bosqichlarga kamroq hujjat o'tadi. `$lookup` qimmat amal, uni `$match` va `$limit`dan keyin ishlating.",
                "Katta hisobotlar uchun `allowDiskUse: true` va natijani alohida kolleksiyaga yozish (`$merge`) ishlatiladi.",
              ],
            },
          ],
          samples: [
            {
              label: "Kategoriya bo'yicha daromad",
              language: "javascript",
              code: `db.orders.aggregate([
  { $match: { status: "paid", createdAt: { $gte: ISODate("2026-11-01") } } },
  { $unwind: "$items" },
  { $group: {
      _id: "$items.category",
      revenue: { $sum: { $multiply: ["$items.qty", "$items.priceTiyin"] } },
      orders: { $addToSet: "$_id" },
  } },
  { $project: { revenue: 1, ordersCount: { $size: "$orders" } } },
  { $sort: { revenue: -1 } },
  { $limit: 5 },
]);`,
            },
            {
              label: "$lookup bilan muallif ma'lumoti",
              language: "javascript",
              code: `db.posts.aggregate([
  { $match: { published: true } },
  { $sort: { createdAt: -1 } },
  { $limit: 20 },
  { $lookup: { from: "users", localField: "authorId", foreignField: "_id", as: "author" } },
  { $unwind: "$author" },
  { $project: { title: 1, "author.name": 1 } },
]);`,
            },
          ],
          keyConcepts: [
            { term: "$match", meaning: "Hujjatlarni filtrlash. Boshida bo'lsa indeks ishlatadi." },
            { term: "$group", meaning: "_id bo'yicha guruhlash va akkumulyatorlar bilan hisoblash." },
            { term: "$unwind", meaning: "Massivning har elementini alohida hujjatga aylantirish." },
            { term: "$lookup", meaning: "Boshqa kolleksiya bilan bog'lash (LEFT JOIN)." },
          ],
          mistakes: [
            { wrong: "$match'ni $group'dan keyin qo'yish (kerak bo'lmasa)", why: "Barcha hujjatlar guruhlanadi, keyin tashlanadi. Avval filtrlang." },
            { wrong: "Har so'rovda katta $lookup", why: "Ma'lumot tez-tez birga o'qilsa, modelni embed qilishni o'ylab ko'ring." },
            { wrong: "Ma'lumotni ilovaga tortib JS'da guruhlash", why: "Tarmoq va xotira isrof bo'ladi. Aggregation bazada ishlaydi." },
          ],
          realWorld: [
            "Admin dashboard'dagi kunlik sotuv grafiklari aggregation bilan hisoblanadi.",
            "Analitika uchun natija `$merge` bilan alohida kolleksiyaga yozilib, tez o'qiladi.",
            "Mongoose'da `Model.aggregate([...])` xuddi shu pipeline'ni qabul qiladi.",
          ],
          challenge: {
            prompt: "Mini aggregation yozing: aggregate(docs, pipeline). Bosqichlar: { $match: { maydon: qiymat } } (tenglik), { $group: { _id: \"$maydon\", nom: { $sum: \"$maydon\" } yoki { $sum: 1 } } }, { $sort: { maydon: 1 yoki -1 } }, { $limit: n }. $group natijasida har bir guruh { _id, ...akkumulyatorlar } bo'lsin, guruhlar birinchi uchrash tartibida.",
            starter: `function aggregate(docs, pipeline) {
  // Yechimingiz
}`,
            solution: `function aggregate(docs, pipeline) {
  let rows = docs;
  const val = (doc, expr) => (typeof expr === "string" && expr.startsWith("$") ? doc[expr.slice(1)] : expr);
  for (const stage of pipeline) {
    const [op, arg] = Object.entries(stage)[0];
    if (op === "$match") rows = rows.filter((d) => Object.entries(arg).every(([k, v]) => d[k] === v));
    if (op === "$group") {
      const groups = new Map();
      for (const d of rows) {
        const key = val(d, arg._id);
        if (!groups.has(key)) {
          const g = { _id: key };
          for (const name of Object.keys(arg)) if (name !== "_id") g[name] = 0;
          groups.set(key, g);
        }
        const g = groups.get(key);
        for (const [name, acc] of Object.entries(arg)) {
          if (name !== "_id") g[name] += Number(val(d, acc.$sum)) || 0;
        }
      }
      rows = [...groups.values()];
    }
    if (op === "$sort") {
      const [k, dir] = Object.entries(arg)[0];
      rows = [...rows].sort((a, b) => (a[k] > b[k] ? dir : a[k] < b[k] ? -dir : 0));
    }
    if (op === "$limit") rows = rows.slice(0, arg);
  }
  return rows;
}`,
            tests: [
              { call: `aggregate([{c:"kitob",s:"paid",t:10},{c:"texnika",s:"paid",t:50},{c:"kitob",s:"paid",t:15},{c:"kitob",s:"new",t:99}], [{ $match: { s: "paid" } }, { $group: { _id: "$c", total: { $sum: "$t" }, n: { $sum: 1 } } }, { $sort: { total: -1 } }])`, expected: [{ _id: "texnika", total: 50, n: 1 }, { _id: "kitob", total: 25, n: 2 }] },
              { call: `aggregate([{a:1},{a:2},{a:3}], [{ $sort: { a: -1 } }, { $limit: 2 }])`, expected: [{ a: 3 }, { a: 2 }] },
            ],
          },
          quiz: [
            {
              question: "$match qayerda bo'lsa samarali?",
              options: ["Oxirida", "Boshida", "$group ichida", "Farqi yo'q"],
              answerIndex: 1,
              explanation: "Boshidagi $match indeksdan foydalanadi va keyingi bosqichlar yukini kamaytiradi.",
            },
            {
              question: "Massiv elementlari bo'yicha guruhlash uchun avval nima kerak?",
              options: ["$lookup", "$unwind", "$project", "$limit"],
              answerIndex: 1,
              explanation: "$unwind massivni alohida hujjatlarga yoyadi, keyin ular guruhlanadi.",
            },
            {
              question: "SQL'dagi LEFT JOIN'ning MongoDB'dagi ekvivalenti?",
              options: ["$group", "$lookup", "$merge", "$unwind"],
              answerIndex: 1,
              explanation: "$lookup boshqa kolleksiyadan mos hujjatlarni massiv sifatida qo'shadi.",
            },
          ],
        },
        {
          title: "MongoDB indekslari va ESR qoidasi",
          minutes: 14,
          kind: "theory",
          hook: "MongoDB'da ham indeksiz so'rov butun kolleksiyani aylanadi (COLLSCAN). Kompozit indeksdagi ustunlar tartibi esa hammasini hal qiladi.",
          theory: [
            {
              heading: "Indeks turlari",
              body: [
                "Oddiy (`{ email: 1 }`), kompozit (`{ userId: 1, createdAt: -1 }`), unique, TTL (hujjatni ma'lum vaqtdan keyin avtomatik o'chiradi, masalan sessiyalar yoki OTP kodlar), text va geospatial (`2dsphere`, yaqin-atrofdagi do'konlar).",
                "`explain(\"executionStats\")` so'rov rejasini ko'rsatadi: `IXSCAN` — indeks ishladi, `COLLSCAN` — butun kolleksiya o'qildi. `totalDocsExamined` va `nReturned` nisbati qanchalik 1 ga yaqin bo'lsa, shuncha yaxshi.",
              ],
            },
            {
              heading: "ESR: Equality, Sort, Range",
              body: [
                "Kompozit indeks ustunlari tartibi: avval **tenglik** maydonlari (`status: \"paid\"`), keyin **saralash** maydoni (`createdAt`), oxirida **diapazon** maydoni (`total > 100`). Bu tartib indeksni maksimal samarali ishlatadi va xotirada saralashni (`SORT` bosqichi) oldini oladi.",
                "Indeks yozishni sekinlashtiradi va RAM'da yashashi kerak. Ishlatilmaydigan indekslarni `$indexStats` orqali topib, o'chirib turing.",
              ],
            },
          ],
          samples: [
            {
              label: "ESR bo'yicha indeks",
              language: "javascript",
              code: `// So'rov: status = "paid", total > 100000, createdAt bo'yicha yangilari birinchi
db.orders.find({ status: "paid", total: { $gt: 100000 } }).sort({ createdAt: -1 });

// ESR: Equality (status) → Sort (createdAt) → Range (total)
db.orders.createIndex({ status: 1, createdAt: -1, total: 1 });

db.orders.find({ status: "paid", total: { $gt: 100000 } })
  .sort({ createdAt: -1 })
  .explain("executionStats");   // IXSCAN, SORT bosqichi yo'q`,
            },
            {
              label: "TTL indeks: OTP kodlar 5 daqiqada o'chadi",
              language: "javascript",
              code: `db.otp_codes.createIndex({ createdAt: 1 }, { expireAfterSeconds: 300 });`,
            },
          ],
          keyConcepts: [
            { term: "IXSCAN / COLLSCAN", meaning: "Indeks bo'yicha qidiruv va butun kolleksiyani o'qish." },
            { term: "ESR", meaning: "Equality → Sort → Range: kompozit indeks ustunlari tartibi." },
            { term: "TTL index", meaning: "Hujjatlarni vaqt o'tgach avtomatik o'chiruvchi indeks." },
            { term: "explain()", meaning: "So'rov rejasi va statistikasi." },
          ],
          mistakes: [
            { wrong: "{ total: 1, status: 1 } — diapazon birinchi", why: "Diapazon keyingi ustunlardan samarali foydalanishni to'xtatadi. ESR tartibiga amal qiling." },
            { wrong: "Har maydonga alohida indeks", why: "Yozish sekinlashadi va RAM to'ladi, kompozit so'rovga esa yordam bermaydi." },
            { wrong: "OTP va sessiyalarni qo'lda tozalash cron'i", why: "TTL indeks buni bazaning o'zida, ishonchli bajaradi." },
          ],
          realWorld: [
            "MongoDB Atlas'ning Performance Advisor sekin so'rovlar uchun indekslarni taklif qiladi.",
            "Geolokatsiya ilovalari (taksi, yetkazib berish) 2dsphere indeksdan foydalanadi.",
            "Mongoose'da indekslar sxemada `schema.index({...})` bilan e'lon qilinadi.",
          ],
          challenge: {
            prompt: "esrIndex(query) funksiyasini yozing. query — { equals: [maydonlar], sort: { maydon: 1|-1 } yoki null, range: [maydonlar] }. ESR tartibida MongoDB indeks spetsifikatsiyasini qaytaring: tenglik maydonlari 1, saralash maydoni o'z yo'nalishi bilan, diapazon maydonlari 1.",
            starter: `function esrIndex(query) {
  // Yechimingiz
}`,
            solution: `function esrIndex(query) {
  const spec = {};
  for (const f of query.equals) spec[f] = 1;
  if (query.sort) for (const [f, dir] of Object.entries(query.sort)) spec[f] = dir;
  for (const f of query.range) if (!(f in spec)) spec[f] = 1;
  return spec;
}`,
            tests: [
              { call: `esrIndex({ equals: ["status"], sort: { createdAt: -1 }, range: ["total"] })`, expected: { status: 1, createdAt: -1, total: 1 } },
              { call: `esrIndex({ equals: ["tenantId", "type"], sort: null, range: ["price"] })`, expected: { tenantId: 1, type: 1, price: 1 } },
            ],
          },
          quiz: [
            {
              question: "ESR'da birinchi qaysi maydonlar keladi?",
              options: ["Diapazon", "Saralash", "Tenglik", "Ixtiyoriy"],
              answerIndex: 2,
              explanation: "Tenglik maydonlari indeksni eng ko'p toraytiradi.",
            },
            {
              question: "explain'da COLLSCAN nimani bildiradi?",
              options: ["Indeks ishladi", "Butun kolleksiya o'qildi", "Kesh ishladi", "Xato"],
              answerIndex: 1,
              explanation: "Mos indeks topilmadi, har bir hujjat tekshirildi.",
            },
            {
              question: "Sessiyalarni 24 soatdan keyin avtomatik o'chirish uchun?",
              options: ["Cron", "TTL indeks", "Unique indeks", "Text indeks"],
              answerIndex: 1,
              explanation: "TTL indeks hujjatlarni ko'rsatilgan vaqtdan keyin o'zi o'chiradi.",
            },
          ],
        },
      ],
    },
    {
      title: "Redis",
      difficulty: "intermediate",
      lessons: [
        {
          title: "Redis ma'lumot turlari",
          minutes: 16,
          kind: "theory",
          hook: "Redis — xotiradagi juda tez ma'lumotlar tuzilmalari serveri. To'g'ri turni tanlash murakkab masalani bitta buyruqqa aylantiradi.",
          theory: [
            {
              heading: "Nima uchun Redis",
              body: [
                "Redis ma'lumotni **RAM**'da saqlaydi va buyruqlarni bitta thread'da, ketma-ket bajaradi. Natijada operatsiyalar mikrosekundlarda bajariladi va har bir buyruq **atomik** bo'ladi. Ishlatilishi: kesh, sessiya, rate limit, navbat, leaderboard, pub/sub, distributed lock.",
                "Redis asosiy baza o'rnini bosmaydi: xotira cheklangan va sozlamaga qarab ma'lumot qayta ishga tushishda yo'qolishi mumkin. Asosiy ma'lumot PostgreSQL yoki MongoDB'da, Redis'da esa tez kerak bo'ladigan nusxa yoki vaqtinchalik holat turadi.",
              ],
            },
            {
              heading: "Asosiy turlar",
              body: [
                "**String** — kalit-qiymat, `INCR` bilan atomik hisoblagich, `SET key val EX 60` bilan TTL. **Hash** — obyekt maydonlari (`HSET user:42 name Ali`). **List** — navbat (`LPUSH`/`BRPOP`). **Set** — takrorsiz to'plam (onlayn foydalanuvchilar). **Sorted Set** — ball bo'yicha saralangan to'plam (`ZINCRBY`, `ZREVRANGE`): reyting jadvali. **Stream** — Kafka'ga o'xshash jurnal, consumer group'lar bilan.",
                "Kalitlarni nomlash kelishuvi: `obyekt:id:maydon`, masalan `user:42:profile`, `rate:login:192.168.1.5`. Har doim TTL qo'yishni o'ylang, aks holda xotira asta-sekin to'lib boradi.",
              ],
            },
          ],
          samples: [
            {
              label: "Har bir tur uchun misol",
              language: "bash",
              code: `SET session:abc123 "u_42" EX 3600        # string + TTL
INCR views:post:17                        # atomik hisoblagich
HSET user:42 name "Ali" city "Toshkent"   # hash
LPUSH queue:emails "job-1"                # list (navbat)
SADD online:users u_42 u_7                # set
ZINCRBY leaderboard:week 50 "u_42"        # sorted set
ZREVRANGE leaderboard:week 0 9 WITHSCORES # top 10`,
            },
            {
              label: "ioredis bilan NestJS'da",
              language: "typescript",
              code: `@Injectable()
export class LeaderboardService {
  constructor(@Inject("REDIS") private readonly redis: Redis) {}

  addPoints(userId: string, points: number) {
    return this.redis.zincrby("leaderboard:week", points, userId);
  }

  top(n = 10) {
    return this.redis.zrevrange("leaderboard:week", 0, n - 1, "WITHSCORES");
  }
}`,
            },
          ],
          keyConcepts: [
            { term: "In-memory", meaning: "Ma'lumot RAM'da: juda tez, lekin cheklangan." },
            { term: "Atomik buyruq", meaning: "Redis buyruqlari ketma-ket bajariladi, INCR poyga holatisiz ishlaydi." },
            { term: "Sorted Set", meaning: "Ball bo'yicha avtomatik saralangan to'plam." },
            { term: "TTL", meaning: "Kalitning yashash muddati, keyin avtomatik o'chadi." },
          ],
          mistakes: [
            { wrong: "KEYS * production'da", why: "Butun bazani bloklaydi. SCAN ishlating." },
            { wrong: "TTL'siz kesh kalitlari", why: "Xotira to'lib, eviction yoki OOM boshlanadi." },
            { wrong: "Redis'ni yagona baza sifatida ishlatish", why: "Qayta ishga tushganda yoki xotira to'lganda ma'lumot yo'qolishi mumkin." },
          ],
          realWorld: [
            "O'yin va ta'lim platformalarida haftalik reyting Sorted Set bilan quriladi.",
            "BullMQ (Node.js navbat kutubxonasi) Redis ustida ishlaydi.",
            "Onlayn foydalanuvchilar soni va \"hozir yozmoqda\" holati Set va TTL bilan saqlanadi.",
          ],
          challenge: {
            prompt: "leaderboard(commands, n) funksiyasini yozing. commands — [[\"ZINCRBY\", userId, ball], ...]. Barcha buyruqlarni bajarib, eng ko'p ball to'plagan n ta foydalanuvchini [[userId, ball], ...] ko'rinishida kamayish tartibida qaytaring. Ball teng bo'lsa, userId bo'yicha alifbo tartibida.",
            starter: `function leaderboard(commands, n) {
  // Yechimingiz
}`,
            solution: `function leaderboard(commands, n) {
  const scores = {};
  for (const [cmd, user, points] of commands) {
    if (cmd === "ZINCRBY") scores[user] = (scores[user] || 0) + points;
  }
  return Object.entries(scores)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n);
}`,
            tests: [
              { call: `leaderboard([["ZINCRBY","ali",50],["ZINCRBY","gul",70],["ZINCRBY","ali",30],["ZINCRBY","bek",10]], 2)`, expected: [["ali", 80], ["gul", 70]] },
              { call: `leaderboard([["ZINCRBY","b",5],["ZINCRBY","a",5]], 5)`, expected: [["a", 5], ["b", 5]] },
              { call: `leaderboard([], 3)`, expected: [] },
            ],
          },
          quiz: [
            {
              question: "Reyting jadvali uchun qaysi tur?",
              options: ["List", "Set", "Sorted Set", "String"],
              answerIndex: 2,
              explanation: "Sorted Set elementlarni ball bo'yicha saralangan holda saqlaydi.",
            },
            {
              question: "Production'da barcha kalitlarni ko'rish uchun?",
              options: ["KEYS *", "SCAN", "FLUSHALL", "MONITOR"],
              answerIndex: 1,
              explanation: "SCAN bo'laklab ishlaydi va serverni bloklamaydi.",
            },
            {
              question: "Nima uchun INCR poyga holatisiz ishlaydi?",
              options: ["Redis buyruqlari atomik va ketma-ket bajariladi", "Tranzaksiya kerak", "Lock ishlatadi", "Ishlamaydi"],
              answerIndex: 0,
              explanation: "Redis bitta thread'da buyruqlarni birma-bir bajaradi.",
            },
          ],
        },
        {
          title: "Keshlash patternlari",
          minutes: 20,
          kind: "practice",
          hook: "Kesh to'g'ri qo'llansa, bazaga yuk 10 barobar kamayadi. Noto'g'ri qo'llansa, foydalanuvchilar eski narxlarni ko'radi.",
          theory: [
            {
              heading: "Cache-aside",
              body: [
                "Eng ko'p ishlatiladigan pattern: 1) keshdan o'qish, 2) topilsa (hit) qaytarish, 3) topilmasa (miss) bazadan o'qish, keshga TTL bilan yozish va qaytarish. Yozishda esa bazani yangilab, kesh kalitini **o'chirish** (invalidation).",
                "Nima uchun yangilash emas, o'chirish? Ikki parallel yozish keshga eski qiymatni qoldirishi mumkin. O'chirilgan kalit keyingi o'qishda yangidan to'g'ri qiymat bilan to'ldiriladi.",
              ],
            },
            {
              heading: "Muammolar va yechimlar",
              body: [
                "**Cache stampede**: mashhur kalit muddati tugaganda yuzlab so'rov bir vaqtda bazaga boradi. Yechim: lock (faqat bittasi yuklaydi), TTL'ga tasodifiy qo'shimcha (jitter), yoki muddati tugashidan oldin yangilash.",
                "**Penetration**: mavjud bo'lmagan id'lar bo'yicha so'rovlar har safar bazaga boradi. Yechim: \"yo'q\" natijasini ham qisqa TTL bilan keshlash. **Nima keshlanadi**: tez-tez o'qiladigan, kam o'zgaradigan va qayta hisoblash qimmat ma'lumot (katalog, sozlamalar, hisobot).",
              ],
            },
            {
              heading: "Kesh qatlamlari",
              body: [
                "Kesh bir nechta joyda bo'ladi: brauzer va CDN (`Cache-Control`, `ETag`), ilova xotirasi (bitta instance ichida, juda tez lekin instance'lar o'rtasida farq qiladi), Redis (umumiy, barcha instance'lar uchun bir xil). Odatda ilova keshi bir necha soniyaga, Redis keshi daqiqalarga qo'yiladi.",
                "Kesh kalitiga versiya qo'shish (`product:v2:42`) formatni o'zgartirganda eski keshni bir zumda e'tiborsiz qoldirishga yordam beradi.",
              ],
            },
          ],
          samples: [
            {
              label: "Cache-aside service",
              language: "typescript",
              code: `async getProduct(id: string): Promise<Product> {
  const key = \`product:v1:\${id}\`;
  const cached = await this.redis.get(key);
  if (cached) return JSON.parse(cached);                     // hit

  const product = await this.prisma.product.findUniqueOrThrow({ where: { id } });
  const ttl = 300 + Math.floor(Math.random() * 60);           // jitter: stampede'dan himoya
  await this.redis.set(key, JSON.stringify(product), "EX", ttl);
  return product;
}

async updatePrice(id: string, priceTiyin: number) {
  await this.prisma.product.update({ where: { id }, data: { priceTiyin } });
  await this.redis.del(\`product:v1:\${id}\`);                 // invalidation
}`,
            },
          ],
          keyConcepts: [
            { term: "Cache-aside", meaning: "Ilova keshni o'zi boshqaradi: miss bo'lsa bazadan yuklab yozadi." },
            { term: "Invalidation", meaning: "Ma'lumot o'zgarganda eski kesh kalitini o'chirish." },
            { term: "Stampede", meaning: "Kalit muddati tugaganda ko'p so'rov bir vaqtda bazaga borishi." },
            { term: "Jitter", meaning: "TTL'ga tasodifiy qo'shimcha, kalitlar bir vaqtda eskirmasligi uchun." },
          ],
          mistakes: [
            { wrong: "Ma'lumot o'zgarganda keshni o'chirmaslik", why: "Foydalanuvchilar TTL tugaguncha eski ma'lumotni ko'radi." },
            { wrong: "Foydalanuvchiga xos ma'lumotni umumiy kalitda keshlash", why: "Bir foydalanuvchining ma'lumoti boshqasiga ko'rinib qoladi. Kalitga userId qo'shing." },
            { wrong: "Hamma narsani keshlash", why: "Invalidation murakkablashadi va xotira isrof bo'ladi. Avval o'lchang." },
          ],
          realWorld: [
            "E-commerce'da mahsulot sahifasi va kategoriya ro'yxatlari Redis'da keshlanadi.",
            "NestJS'ning `CacheModule` va `@CacheKey`/`@CacheTTL` dekoratorlari oddiy holatlar uchun tayyor yechim.",
            "Kesh hit ratio Grafana'da kuzatiladi: u 80% dan past bo'lsa, strategiya qayta ko'rib chiqiladi.",
          ],
          challenge: {
            prompt: "cacheAside(cache, key, loader, now, ttl) funksiyasini yozing. cache — { [key]: { value, expiresAt } } obyekti (mutatsiya qilinadi). Kalit bor va expiresAt > now bo'lsa { value, hit: true }. Aks holda loader() chaqirib, natijani cache[key] = { value, expiresAt: now + ttl } qilib yozing va { value, hit: false } qaytaring.",
            starter: `function cacheAside(cache, key, loader, now, ttl) {
  // Yechimingiz
}`,
            solution: `function cacheAside(cache, key, loader, now, ttl) {
  const entry = cache[key];
  if (entry && entry.expiresAt > now) return { value: entry.value, hit: true };
  const value = loader();
  cache[key] = { value, expiresAt: now + ttl };
  return { value, hit: false };
}`,
            tests: [
              { call: `cacheAside({}, "p:1", () => "Klaviatura", 0, 60)`, expected: { value: "Klaviatura", hit: false } },
              { call: `cacheAside({ "p:1": { value: "eski", expiresAt: 100 } }, "p:1", () => "yangi", 50, 60)`, expected: { value: "eski", hit: true } },
              { call: `cacheAside({ "p:1": { value: "eski", expiresAt: 100 } }, "p:1", () => "yangi", 150, 60)`, expected: { value: "yangi", hit: false } },
              { call: `(() => { const c = {}; let calls = 0; const load = () => ++calls; cacheAside(c, "k", load, 0, 10); cacheAside(c, "k", load, 5, 10); return calls; })()`, expected: 1 },
            ],
          },
          quiz: [
            {
              question: "Narx o'zgarganda keshni qanday yangilash xavfsizroq?",
              options: ["Keshga yangi qiymat yozish", "Kesh kalitini o'chirish", "TTL kutish", "Redis'ni qayta ishga tushirish"],
              answerIndex: 1,
              explanation: "O'chirish parallel yozishlardagi poyga holatini kamaytiradi, keyingi o'qish to'g'ri qiymatni yuklaydi.",
            },
            {
              question: "Cache stampede'ga qarshi qaysi usul?",
              options: ["TTL'ni olib tashlash", "TTL'ga jitter va lock", "Keshni o'chirish", "Indeks qo'shish"],
              answerIndex: 1,
              explanation: "Kalitlar bir vaqtda eskirmaydi va bitta so'rovgina bazaga boradi.",
            },
            {
              question: "Foydalanuvchi profilini keshlashda kalit qanday bo'ladi?",
              options: ["profile", "profile:{userId}", "user", "cache"],
              answerIndex: 1,
              explanation: "Kalit foydalanuvchiga xos bo'lishi kerak, aks holda ma'lumot aralashadi.",
            },
          ],
        },
        {
          title: "Redis bilan distributed lock va pub/sub",
          minutes: 18,
          kind: "practice",
          hook: "Cron job 3 ta server instance'da bir vaqtda ishga tushsa, mijozga 3 ta SMS boradi. Distributed lock buni to'xtatadi.",
          theory: [
            {
              heading: "SET NX PX — oddiy lock",
              body: [
                "`SET lock:report owner-123 NX PX 30000` — kalit **mavjud bo'lmasa** (NX) yozadi va 30 soniyadan keyin avtomatik o'chiradi (PX). Javob `OK` bo'lsa, lock sizniki. TTL majburiy: aks holda lock olgan jarayon yiqilsa, lock abadiy qoladi.",
                "Lock'ni bo'shatishda faqat **egasi** o'chira olishi kerak: qiymatni solishtirib o'chirish Lua skript bilan atomik qilinadi. Aks holda TTL tugagandan keyin lock'ni boshqa jarayon olgan bo'lsa, siz uning lock'ini o'chirib yuborasiz.",
              ],
            },
            {
              heading: "Pub/Sub va Streams",
              body: [
                "**Pub/Sub**: `PUBLISH channel msg` barcha obunachilarga darhol yuboriladi, lekin xabar saqlanmaydi: obunachi o'sha paytda ulanmagan bo'lsa, xabar yo'qoladi. Bu WebSocket xabarlarini instance'lar o'rtasida tarqatish (Socket.IO Redis adapter) va kesh invalidation signallari uchun mos.",
                "Yo'qolmasligi kerak bo'lgan vazifalar uchun **Streams** yoki haqiqiy broker (RabbitMQ, Kafka) ishlatiladi: xabarlar saqlanadi, tasdiqlanadi (ack) va qayta yuborilishi mumkin.",
              ],
            },
          ],
          samples: [
            {
              label: "Faqat bitta instance'da cron",
              language: "typescript",
              code: `@Cron("0 9 * * *")
async sendDailyDigest() {
  const owner = randomUUID();
  const ok = await this.redis.set("lock:daily-digest", owner, "PX", 60_000, "NX");
  if (ok !== "OK") return;                       // boshqa instance ishlayapti

  try {
    await this.digest.sendToAll();
  } finally {
    // Faqat o'z lock'imizni o'chiramiz (atomik)
    await this.redis.eval(
      \`if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end\`,
      1, "lock:daily-digest", owner,
    );
  }
}`,
            },
            {
              label: "Pub/Sub",
              language: "typescript",
              code: `// Publisher
await redis.publish("cache:invalidate", JSON.stringify({ key: "product:v1:42" }));

// Subscriber (har bir instance'da)
const sub = redis.duplicate();
await sub.subscribe("cache:invalidate");
sub.on("message", (_channel, raw) => localCache.delete(JSON.parse(raw).key));`,
            },
          ],
          keyConcepts: [
            { term: "SET NX PX", meaning: "Kalit yo'q bo'lsa TTL bilan yozish: lock olish." },
            { term: "Lock owner", meaning: "Lock qiymatidagi noyob id: faqat egasi bo'shata oladi." },
            { term: "Pub/Sub", meaning: "Saqlanmaydigan, darhol tarqatiladigan xabarlar." },
            { term: "Redis Streams", meaning: "Saqlanadigan xabarlar jurnali va consumer group'lar." },
          ],
          mistakes: [
            { wrong: "TTL'siz lock", why: "Jarayon yiqilsa, lock abadiy qoladi va vazifa boshqa hech qachon bajarilmaydi." },
            { wrong: "DEL bilan lock'ni tekshirmasdan o'chirish", why: "Boshqa jarayonning lock'ini o'chirib, ikkita parallel ishga sabab bo'lasiz." },
            { wrong: "Muhim vazifalarni Pub/Sub orqali yuborish", why: "Obunachi uzilgan bo'lsa, xabar butunlay yo'qoladi." },
          ],
          realWorld: [
            "Kubernetes'da bir nechta pod ishlaganda cron vazifalari distributed lock bilan himoyalanadi.",
            "Socket.IO'ning Redis adapter'i Pub/Sub orqali barcha instance'larga xabar tarqatadi.",
            "Bir xil buyurtmani parallel qayta ishlashni oldini olish uchun `lock:order:{id}` ishlatiladi.",
          ],
          challenge: {
            prompt: "lockOps(ops) funksiyasini yozing. ops — ketma-ket amallar: { op: \"lock\", key, owner, now, ttl } yoki { op: \"unlock\", key, owner, now }. lock: kalit bo'sh yoki muddati o'tgan bo'lsa egallaydi va true, aks holda false. unlock: kalit shu owner'ga tegishli va muddati o'tmagan bo'lsa o'chiradi va true, aks holda false. Har bir amal natijasini massiv qilib qaytaring.",
            starter: `function lockOps(ops) {
  // Yechimingiz
}`,
            solution: `function lockOps(ops) {
  const locks = {};
  return ops.map((o) => {
    const cur = locks[o.key];
    const alive = cur && cur.expiresAt > o.now;
    if (o.op === "lock") {
      if (alive) return false;
      locks[o.key] = { owner: o.owner, expiresAt: o.now + o.ttl };
      return true;
    }
    if (alive && cur.owner === o.owner) {
      delete locks[o.key];
      return true;
    }
    return false;
  });
}`,
            tests: [
              { call: `lockOps([{op:"lock",key:"job",owner:"A",now:0,ttl:100},{op:"lock",key:"job",owner:"B",now:10,ttl:100},{op:"unlock",key:"job",owner:"B",now:20},{op:"unlock",key:"job",owner:"A",now:30},{op:"lock",key:"job",owner:"B",now:40,ttl:100}])`, expected: [true, false, false, true, true] },
              { call: `lockOps([{op:"lock",key:"job",owner:"A",now:0,ttl:50},{op:"lock",key:"job",owner:"B",now:60,ttl:50},{op:"unlock",key:"job",owner:"A",now:70}])`, expected: [true, true, false] },
            ],
          },
          quiz: [
            {
              question: "Lock'ga TTL nima uchun majburiy?",
              options: ["Tezlik uchun", "Egasi yiqilsa lock abadiy qolmasligi uchun", "Redis talab qiladi", "Xotira uchun"],
              answerIndex: 1,
              explanation: "TTL tugagach lock avtomatik bo'shaydi.",
            },
            {
              question: "Pub/Sub xabari obunachi uzilgan paytda yuborilsa?",
              options: ["Navbatda kutadi", "Yo'qoladi", "Qayta yuboriladi", "Diskka yoziladi"],
              answerIndex: 1,
              explanation: "Pub/Sub xabarlarni saqlamaydi.",
            },
            {
              question: "Lock'ni bo'shatishda nima tekshiriladi?",
              options: ["Hech narsa", "Qiymat (owner) mosligi, atomik tarzda", "Faqat TTL", "Kalit uzunligi"],
              answerIndex: 1,
              explanation: "Faqat lock egasi uni o'chira olishi kerak, bu Lua skript bilan atomik qilinadi.",
            },
          ],
        },
      ],
    },
  ],
});

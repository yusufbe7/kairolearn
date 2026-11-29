import { defineCourse } from "./define";

export const MICROSERVICES = defineCourse({
  slug: "microservices-messaging",
  title: "Mikroservislar, RabbitMQ va Kafka",
  subtitle: "Servislarni ajratish, xabar brokerlari, idempotent consumer, outbox va saga.",
  difficulty: "advanced",
  hours: 60,
  projectCount: 1,
  tags: ["Microservices", "RabbitMQ", "Kafka"],
  resources: [
    { label: "microservices.io — Patterns", url: "https://microservices.io/patterns/" },
    { label: "RabbitMQ Tutorials", url: "https://www.rabbitmq.com/tutorials" },
    { label: "Apache Kafka hujjatlari", url: "https://kafka.apache.org/documentation/" },
    { label: "NestJS — Microservices", url: "https://docs.nestjs.com/microservices/basics" },
  ],
  sections: [
    {
      title: "Arxitektura",
      difficulty: "advanced",
      lessons: [
        {
          title: "Monolit va mikroservis: qachon ajratish kerak",
          minutes: 18,
          kind: "theory",
          hook: "Mikroservis — maqsad emas, narxi yuqori bo'lgan vosita. Uni qachon ishlatish va qachon ishlatmaslikni bilish senior darajadagi ko'nikma.",
          theory: [
            {
              heading: "Ikki yondashuv",
              body: [
                "**Monolit** — bitta deploy qilinadigan ilova. Oddiy debugging, bitta tranzaksiya, tez ishlab chiqish. Muammolar jamoa va kod o'sganda boshlanadi: bitta o'zgarish butun ilovani qayta deploy qiladi, bitta modul yuklamasi hammaga ta'sir qiladi.",
                "**Mikroservislar** — har biri o'z bazasi, o'z deploy'i va o'z jamoasiga ega mustaqil servislar. Afzalligi: mustaqil masshtablash va chiqarish, xatolarni izolyatsiya qilish. Narxi: tarmoq xatolari, taqsimlangan tranzaksiyalar, monitoring va infratuzilma murakkabligi.",
              ],
            },
            {
              heading: "Chegaralarni to'g'ri tanlash",
              body: [
                "Servis chegarasi texnik qatlam bo'yicha (\"auth-service\", \"db-service\") emas, **biznes domen** (bounded context) bo'yicha tanlanadi: buyurtmalar, to'lovlar, katalog, yetkazib berish. Har bir servis o'z ma'lumotiga egalik qiladi: boshqa servis uning bazasiga to'g'ridan-to'g'ri kirmaydi, faqat API yoki event orqali.",
                "Yomon belgilar: \"distributed monolith\" — servislar alohida, lekin har bir funksiya uchun hammasini birga deploy qilish kerak; servislar orasida sinxron chaqiruvlar zanjiri va aylanma bog'liqliklar.",
              ],
            },
            {
              heading: "Amaliy yo'l: modulli monolit",
              body: [
                "Ko'p kompaniyalar **modulli monolit**dan boshlaydi: NestJS modullari aniq chegaralar bilan, bir-biriga faqat public service orqali murojaat qiladi. Keyinchalik yuklamasi yoki jamoasi alohida bo'lgan modul servisga ajratiladi (strangler pattern).",
                "Ajratishdan oldin infratuzilma tayyor bo'lishi kerak: CI/CD, markazlashgan log, tracing, servislar uchun konteyner orkestratsiyasi.",
              ],
            },
          ],
          samples: [
            {
              label: "Domen bo'yicha servislar",
              language: "text",
              code: `                ┌──────────────┐
  client ──────▶│  API Gateway │
                └──────┬───────┘
          ┌────────────┼─────────────┐
          ▼            ▼             ▼
   ┌────────────┐ ┌──────────┐ ┌────────────┐
   │ orders-svc │ │ catalog  │ │ payments   │
   │ Postgres   │ │ MongoDB  │ │ Postgres   │
   └─────┬──────┘ └──────────┘ └─────▲──────┘
         │      OrderCreated event   │
         └──────▶  Kafka / RabbitMQ ─┘`,
            },
            {
              label: "NestJS microservice transport",
              language: "typescript",
              code: `// payments-service/main.ts
const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
  transport: Transport.RMQ,
  options: { urls: [process.env.RABBITMQ_URL], queue: "payments", queueOptions: { durable: true } },
});
await app.listen();

@Controller()
export class PaymentsController {
  @EventPattern("order.created")
  handle(@Payload() event: OrderCreated) {
    return this.payments.createInvoice(event);
  }
}`,
            },
          ],
          keyConcepts: [
            { term: "Bounded context", meaning: "O'z modeli va tili bo'lgan biznes domen chegarasi." },
            { term: "Database per service", meaning: "Har servis faqat o'z bazasiga egalik qiladi." },
            { term: "Distributed monolith", meaning: "Alohida, lekin bir-biriga qattiq bog'langan servislar." },
            { term: "Strangler pattern", meaning: "Monolitdan qismlarni asta-sekin servisga ajratish." },
          ],
          mistakes: [
            { wrong: "Yangi loyihani 15 ta mikroservis bilan boshlash", why: "Domen hali aniq emas, chegaralar noto'g'ri tanlanadi va infratuzilma xarajati katta." },
            { wrong: "Ikki servis bitta bazani bo'lishishi", why: "Sxema o'zgarishi ikkalasini buzadi, mustaqillik yo'qoladi." },
            { wrong: "Servislar orasida aylanma sinxron chaqiruvlar", why: "Bittasi sekinlashsa, hammasi to'xtaydi va deadlock'ga o'xshash holat yuzaga keladi." },
          ],
          realWorld: [
            "Ish e'lonida \"mikroservis arxitekturasini loyihalash\" degani chegaralarni tanlash, aloqa usuli va ma'lumot egaligini hal qilishni anglatadi.",
            "Uber, Netflix mikroservislarga o'tgan, Shopify esa katta modulli monolitni muvaffaqiyatli saqlab qolgan.",
            "Arxitektura qarorlari ADR (Architecture Decision Record) hujjatlarida yoziladi.",
          ],
          challenge: {
            prompt: "findCycle(deps) funksiyasini yozing. deps — { servis: [sinxron chaqiradigan servislar] }. Agar aylanma bog'liqlik bo'lsa, birinchi topilgan aylanani [\"a\", \"b\", \"a\"] ko'rinishida qaytaring (obyekt kalitlari tartibida qidiring), bo'lmasa null.",
            starter: `function findCycle(deps) {
  // Yechimingiz
}`,
            solution: `function findCycle(deps) {
  const state = {};
  const stack = [];
  function dfs(node) {
    state[node] = "visiting";
    stack.push(node);
    for (const next of deps[node] || []) {
      if (state[next] === "visiting") return [...stack.slice(stack.indexOf(next)), next];
      if (!state[next]) {
        const found = dfs(next);
        if (found) return found;
      }
    }
    stack.pop();
    state[node] = "done";
    return null;
  }
  for (const node of Object.keys(deps)) {
    if (!state[node]) {
      const found = dfs(node);
      if (found) return found;
    }
  }
  return null;
}`,
            tests: [
              { call: `findCycle({ orders: ["payments"], payments: ["users"], users: [] })`, expected: null },
              { call: `findCycle({ orders: ["payments"], payments: ["notify"], notify: ["orders"] })`, expected: ["orders", "payments", "notify", "orders"] },
              { call: `findCycle({ a: [], b: ["c"], c: ["b"] })`, expected: ["b", "c", "b"] },
            ],
          },
          quiz: [
            {
              question: "Servis chegaralari nimaga qarab tanlanadi?",
              options: ["Texnik qatlamlar", "Biznes domenlar", "Fayl hajmi", "Dasturchilar soni"],
              answerIndex: 1,
              explanation: "Bounded context bo'yicha ajratilgan servislar mustaqil o'zgara oladi.",
            },
            {
              question: "Boshqa servis ma'lumotiga qanday murojaat qilinadi?",
              options: ["Uning bazasiga to'g'ridan-to'g'ri", "API yoki event orqali", "Umumiy jadval orqali", "Fayl orqali"],
              answerIndex: 1,
              explanation: "Har servis o'z ma'lumotiga egalik qiladi.",
            },
            {
              question: "Yangi startap uchun ko'pincha eng yaxshi boshlanish?",
              options: ["20 ta mikroservis", "Modulli monolit", "Serverless funksiyalar to'plami", "Bitta katta fayl"],
              answerIndex: 1,
              explanation: "Modulli monolit tez ishlab chiqishni beradi va keyin ajratishga tayyor turadi.",
            },
          ],
        },
        {
          title: "Servislararo aloqa: sinxron va asinxron",
          minutes: 17,
          kind: "theory",
          hook: "Har bir sinxron chaqiruv zanjirdagi ishonchlilikni kamaytiradi. 99.9% ishlaydigan 5 ta servis ketma-ket chaqirilsa, umumiy ishonchlilik 99.5% ga tushadi.",
          theory: [
            {
              heading: "Sinxron: REST va gRPC",
              body: [
                "Chaqiruvchi javobni kutadi. Javob darhol kerak bo'lganda ishlatiladi: \"foydalanuvchi bu mahsulotni sotib olishga haqlimi?\". REST oddiy va universal, **gRPC** esa Protocol Buffers bilan tezroq, qat'iy turli va streaming'ni qo'llaydi.",
                "Har bir sinxron chaqiruv uchun majburiy: **timeout**, cheklangan qayta urinish, circuit breaker va fallback. Zanjirdagi servislar ishonchliligi ko'paytiriladi: `0.999^5 ≈ 0.995`.",
              ],
            },
            {
              heading: "Asinxron: event va navbatlar",
              body: [
                "Servis **event** chiqaradi (`OrderCreated`) va kimlar uni tinglashini bilmaydi. Payments, Notifications, Analytics har biri o'zi obuna bo'ladi. Afzalligi: servislar vaqt bo'yicha bog'liq emas — notifications servisi 10 daqiqa ishlamasa ham, xabarlar navbatda kutadi.",
                "Narxi: **eventual consistency** (ma'lumot bir necha soniya kechikib sinxronlashadi), xabarlar dublikati va tartibi masalalari, debugging qiyinroq. Shuning uchun correlation id va tracing majburiy bo'ladi.",
              ],
            },
            {
              heading: "Command va event",
              body: [
                "**Command** — \"buni bajar\" (`ChargePayment`), aniq bitta qabul qiluvchiga. **Event** — \"bu sodir bo'ldi\" (`PaymentSucceeded`), o'tgan zamonda nomlanadi va istalgan sonli tinglovchiga.",
                "Event'da kerakli ma'lumot bo'lishi kerak (masalan `orderId`, `amount`, `userId`), shunda tinglovchi uni qayta ishlash uchun manba servisga sinxron so'rov yubormaydi.",
              ],
            },
          ],
          samples: [
            {
              label: "Timeout va fallback bilan sinxron chaqiruv",
              language: "typescript",
              code: `async getRecommendations(userId: string) {
  try {
    const res = await fetch(\`\${this.recoUrl}/users/\${userId}/recommendations\`, {
      signal: AbortSignal.timeout(800),          // 800 ms dan ortiq kutmaymiz
      headers: { "x-request-id": this.cls.get("requestId") },
    });
    if (!res.ok) throw new Error(\`reco \${res.status}\`);
    return await res.json();
  } catch {
    return this.popularProducts();                // fallback: sahifa baribir ochiladi
  }
}`,
            },
            {
              label: "Event shartnomasi",
              language: "typescript",
              code: `export interface OrderCreatedV1 {
  type: "order.created";
  version: 1;
  eventId: string;        // dublikatni aniqlash uchun
  occurredAt: string;     // ISO vaqt
  data: {
    orderId: string;
    userId: string;
    totalTiyin: number;
    items: { productId: string; qty: number }[];
  };
}`,
            },
          ],
          keyConcepts: [
            { term: "gRPC", meaning: "Protobuf asosidagi tez, turli RPC protokoli." },
            { term: "Eventual consistency", meaning: "Ma'lumot darhol emas, qisqa vaqt ichida mos holatga keladi." },
            { term: "Command / Event", meaning: "Buyruq — bitta qabul qiluvchiga; event — sodir bo'lgan fakt, ko'pchilikka." },
            { term: "Correlation id", meaning: "Bitta biznes jarayonini barcha servislar bo'ylab kuzatish uchun id." },
          ],
          mistakes: [
            { wrong: "Timeout'siz fetch", why: "Boshqa servis qotsa, sizning ulanishlaringiz ham tugaydi va kaskadli nosozlik boshlanadi." },
            { wrong: "Event'da faqat id yuborish", why: "Har bir tinglovchi manba servisga so'rov yuboradi va bog'liqlik qaytadi." },
            { wrong: "Event shaklini versiyasiz o'zgartirish", why: "Eski consumer'lar yangi formatni o'qiy olmay yiqiladi." },
          ],
          realWorld: [
            "E-commerce'da buyurtma yaratish sinxron, email, analitika va ombor yangilanishi esa event orqali bajariladi.",
            "Ichki servislar o'rtasida gRPC, tashqi mijozlar uchun REST ishlatiladi.",
            "Schema Registry (Avro/Protobuf) Kafka event formatlarini versiyalaydi va tekshiradi.",
          ],
          challenge: {
            prompt: "chainAvailability(services) funksiyasini yozing. services — har bir servisning ishonchliligi (0..1). Ketma-ket sinxron zanjirning umumiy ishonchliligini (ko'paytma) foizda, 2 xona aniqlikda yaxlitlab qaytaring. Bo'sh massiv uchun 100.",
            starter: `function chainAvailability(services) {
  // Yechimingiz
}`,
            solution: `function chainAvailability(services) {
  const total = services.reduce((p, a) => p * a, 1);
  return Math.round(total * 10000) / 100;
}`,
            tests: [
              { call: `chainAvailability([0.999, 0.999, 0.999, 0.999, 0.999])`, expected: 99.5 },
              { call: `chainAvailability([0.99, 0.95])`, expected: 94.05 },
              { call: `chainAvailability([])`, expected: 100 },
            ],
          },
          quiz: [
            {
              question: "Email yuborish buyurtma yaratishni kutishi kerakmi?",
              options: ["Ha, sinxron", "Yo'q, event orqali asinxron", "Email'ni o'chirish kerak", "Farqi yo'q"],
              answerIndex: 1,
              explanation: "Email kechiksa ham buyurtma yaratilishi kerak. Event bog'liqlikni uzadi.",
            },
            {
              question: "Event qanday nomlanadi?",
              options: ["CreateOrder", "OrderCreated", "DoOrder", "order"],
              answerIndex: 1,
              explanation: "Event — sodir bo'lgan fakt, o'tgan zamonda.",
            },
            {
              question: "Sinxron chaqiruv uchun nima majburiy?",
              options: ["Timeout", "WebSocket", "Kafka", "GraphQL"],
              answerIndex: 0,
              explanation: "Timeout'siz chaqiruv boshqa servis muammosini sizga ko'chiradi.",
            },
          ],
        },
      ],
    },
    {
      title: "Xabar brokerlari",
      difficulty: "advanced",
      lessons: [
        {
          title: "RabbitMQ: exchange, queue, ack va DLQ",
          minutes: 22,
          kind: "practice",
          hook: "RabbitMQ — vazifalarni ishonchli yetkazuvchi pochta. Xabar yo'qolmasligi va ikki marta bajarilmasligi uchun uning qoidalarini bilish kerak.",
          theory: [
            {
              heading: "Asosiy tushunchalar",
              body: [
                "Producer xabarni **exchange**'ga yuboradi, exchange esa uni **binding** qoidalari bo'yicha bir yoki bir nechta **queue**'ga yo'naltiradi. Consumer queue'dan oladi. Exchange turlari: **direct** (routing key aniq mos), **topic** (naqsh: `order.*`, `order.#`), **fanout** (barcha bog'langan queue'larga), **headers**.",
                "Topic naqshlarida `*` aynan bitta so'zni, `#` esa nol yoki ko'p so'zni almashtiradi. So'zlar nuqta bilan ajratiladi: `order.created.uz`.",
              ],
            },
            {
              heading: "Ishonchli yetkazish",
              body: [
                "Queue va xabar **durable/persistent** bo'lsa, broker qayta ishga tushganda ham saqlanadi. Consumer xabarni qayta ishlagach **ack** yuboradi. Ack kelmasdan consumer uzilsa, xabar boshqa consumer'ga qayta yuboriladi. Demak xabar **kamida bir marta** (at-least-once) yetkaziladi va consumer idempotent bo'lishi kerak.",
                "`prefetch` (QoS) bitta consumer'ga bir vaqtda nechta tasdiqlanmagan xabar berilishini cheklaydi. Usiz bitta consumer barcha xabarlarni olib, qolganlari bo'sh turadi.",
              ],
            },
            {
              heading: "Xatolar va Dead Letter Queue",
              body: [
                "Qayta ishlab bo'lmaydigan xabar (buzilgan format, mavjud bo'lmagan buyurtma) cheksiz qayta yuborilsa, navbat tiqilib qoladi (poison message). Yechim: bir necha urinishdan keyin `nack` (requeue=false) qilib, xabarni **DLX/DLQ**'ga (dead letter) o'tkazish. U yerda xabar tekshiriladi va qo'lda yoki skript bilan qayta yuboriladi.",
                "Kechiktirilgan qayta urinish uchun TTL'li oraliq queue ishlatiladi: xabar u yerda 30 soniya kutadi va asosiy queue'ga qaytadi.",
              ],
            },
          ],
          samples: [
            {
              label: "amqplib: topic exchange va DLQ",
              language: "typescript",
              code: `await ch.assertExchange("orders", "topic", { durable: true });
await ch.assertExchange("orders.dlx", "fanout", { durable: true });

await ch.assertQueue("payments.order-created", {
  durable: true,
  deadLetterExchange: "orders.dlx",           // nack bo'lganlar shu yerga
});
await ch.bindQueue("payments.order-created", "orders", "order.created.*");
await ch.assertQueue("orders.dead", { durable: true });
await ch.bindQueue("orders.dead", "orders.dlx", "");

ch.prefetch(10);
ch.consume("payments.order-created", async (msg) => {
  try {
    await handle(JSON.parse(msg!.content.toString()));
    ch.ack(msg!);
  } catch (e) {
    ch.nack(msg!, false, false);              // requeue=false → DLQ
  }
});

ch.publish("orders", "order.created.uz", Buffer.from(JSON.stringify(event)), { persistent: true });`,
            },
          ],
          keyConcepts: [
            { term: "Exchange", meaning: "Xabarni queue'larga yo'naltiruvchi. direct, topic, fanout." },
            { term: "Ack / Nack", meaning: "Xabar muvaffaqiyatli yoki muvaffaqiyatsiz qayta ishlangani haqida signal." },
            { term: "Prefetch", meaning: "Consumer'ga beriladigan tasdiqlanmagan xabarlar chegarasi." },
            { term: "DLQ", meaning: "Qayta ishlab bo'lmagan xabarlar navbati." },
          ],
          mistakes: [
            { wrong: "autoAck (noAck: true) ishlatish", why: "Consumer yiqilsa, olingan xabarlar butunlay yo'qoladi." },
            { wrong: "Xatoda nack(requeue=true) cheksiz", why: "Poison message navbatni abadiy band qiladi. DLQ ishlating." },
            { wrong: "Non-durable queue production'da", why: "Broker qayta ishga tushsa, barcha xabarlar yo'qoladi." },
          ],
          realWorld: [
            "Email, SMS, PDF yaratish va rasm qayta ishlash kabi fon vazifalari RabbitMQ worker'larida bajariladi.",
            "NestJS'da `@nestjs/microservices` RMQ transporti yoki `@golevelup/nestjs-rabbitmq` keng ishlatiladi.",
            "RabbitMQ Management UI'da queue uzunligi va consumer soni kuzatiladi, uzunlik o'sib borsa alert yuboriladi.",
          ],
          challenge: {
            prompt: "route(exchange, routingKey, bindings) funksiyasini yozing. exchange — { type: \"direct\"|\"topic\"|\"fanout\" }. bindings — [{ queue, key }]. Mos queue nomlarini bindings tartibida (takrorsiz) qaytaring. direct: key === routingKey. fanout: hammasi. topic: so'zlar nuqta bilan ajratiladi, * — aynan bitta so'z, # — nol yoki ko'p so'z.",
            starter: `function route(exchange, routingKey, bindings) {
  // Yechimingiz
}`,
            solution: `function route(exchange, routingKey, bindings) {
  const match = (pattern, words) => {
    if (!pattern.length) return !words.length;
    const [head, ...rest] = pattern;
    if (head === "#") {
      for (let i = 0; i <= words.length; i++) if (match(rest, words.slice(i))) return true;
      return false;
    }
    if (!words.length) return false;
    return (head === "*" || head === words[0]) && match(rest, words.slice(1));
  };
  const out = [];
  for (const b of bindings) {
    let ok = false;
    if (exchange.type === "fanout") ok = true;
    if (exchange.type === "direct") ok = b.key === routingKey;
    if (exchange.type === "topic") ok = match(b.key.split("."), routingKey.split("."));
    if (ok && !out.includes(b.queue)) out.push(b.queue);
  }
  return out;
}`,
            tests: [
              { call: `route({ type: "topic" }, "order.created.uz", [{ queue: "payments", key: "order.created.*" }, { queue: "audit", key: "order.#" }, { queue: "users", key: "user.*" }])`, expected: ["payments", "audit"] },
              { call: `route({ type: "topic" }, "order", [{ queue: "a", key: "order.#" }, { queue: "b", key: "order.*" }])`, expected: ["a"] },
              { call: `route({ type: "direct" }, "sms", [{ queue: "q1", key: "email" }, { queue: "q2", key: "sms" }])`, expected: ["q2"] },
              { call: `route({ type: "fanout" }, "x", [{ queue: "q1", key: "" }, { queue: "q2", key: "" }])`, expected: ["q1", "q2"] },
            ],
          },
          quiz: [
            {
              question: "Consumer ack yubormasdan yiqilsa, xabar nima bo'ladi?",
              options: ["Yo'qoladi", "Boshqa consumer'ga qayta yuboriladi", "DLQ'ga tushadi", "Ikki barobar ko'payadi"],
              answerIndex: 1,
              explanation: "Tasdiqlanmagan xabar queue'ga qaytadi, shuning uchun consumer idempotent bo'lishi kerak.",
            },
            {
              question: "\"order.#\" naqshi qaysi kalitga mos KELMAYDI?",
              options: ["order", "order.created", "order.created.uz", "user.order"],
              answerIndex: 3,
              explanation: "Naqsh \"order\" so'zi bilan boshlanishi kerak.",
            },
            {
              question: "Buzilgan xabar cheksiz qayta yuborilmasligi uchun?",
              options: ["autoAck", "DLQ + cheklangan urinishlar", "prefetch = 0", "Queue'ni o'chirish"],
              answerIndex: 1,
              explanation: "Muvaffaqiyatsiz xabarlar alohida navbatga ajratiladi.",
            },
          ],
        },
        {
          title: "Kafka: topic, partition va consumer group",
          minutes: 22,
          kind: "theory",
          hook: "Kafka sekundiga millionlab event'ni saqlaydi va qayta o'qishga imkon beradi. U navbat emas, taqsimlangan jurnal.",
          theory: [
            {
              heading: "Jurnal sifatida Kafka",
              body: [
                "Kafka'da xabarlar **topic**'ga yoziladi, topic esa **partition**'larga bo'linadi. Har partition — faqat oxiriga yoziladigan tartiblangan jurnal, har xabarning o'z **offset**'i bor. Xabar o'qilgandan keyin o'chmaydi: u retention muddati (masalan 7 kun) davomida saqlanadi va istalgan consumer uni boshidan qayta o'qishi mumkin.",
                "RabbitMQ'dan asosiy farq: RabbitMQ vazifani bitta worker'ga yetkazib, o'chiradi; Kafka esa event oqimini saqlaydi va uni ko'p mustaqil tizimlar o'z tezligida o'qiydi.",
              ],
            },
            {
              heading: "Partition va tartib",
              body: [
                "Xabar kaliti (`key`) bo'yicha partition tanlanadi: `hash(key) % partitions`. Bir xil kalitli xabarlar (masalan bitta `orderId`) doim bitta partition'ga tushadi va **tartib saqlanadi**. Turli partition'lar orasida umumiy tartib kafolatlanmaydi.",
                "Partition'lar soni parallellik chegarasini belgilaydi: 6 partition'li topic'ni bitta guruhda ko'pi bilan 6 ta consumer parallel o'qiydi.",
              ],
            },
            {
              heading: "Consumer group va offset",
              body: [
                "**Consumer group** ichida har partition faqat bitta consumer'ga beriladi, shuning uchun guruh xabarlarni bo'lishib o'qiydi. Har xil guruhlar (payments, analytics) esa bir xil xabarlarni mustaqil o'qiydi. Consumer qo'shilsa yoki chiqsa, **rebalance** bo'ladi.",
                "Consumer qaysi offset'gacha qayta ishlaganini **commit** qiladi. Xabarni qayta ishlab, keyin commit qilish — at-least-once (dublikat bo'lishi mumkin, idempotentlik kerak). Avval commit, keyin qayta ishlash — at-most-once (yo'qolishi mumkin).",
              ],
            },
          ],
          samples: [
            {
              label: "kafkajs producer va consumer",
              language: "typescript",
              code: `const producer = kafka.producer({ idempotent: true });
await producer.send({
  topic: "orders",
  messages: [{ key: order.id, value: JSON.stringify(event) }],   // key → tartib
});

const consumer = kafka.consumer({ groupId: "payments" });
await consumer.subscribe({ topic: "orders", fromBeginning: false });
await consumer.run({
  eachMessage: async ({ partition, message }) => {
    await handleOrderEvent(JSON.parse(message.value!.toString()));
    // eachMessage muvaffaqiyatli tugasa, offset avtomatik commit qilinadi
  },
});`,
            },
            {
              label: "Partition taqsimlanishi",
              language: "text",
              code: `topic "orders" (6 partition)

group "payments" (2 consumer):      group "analytics" (3 consumer):
  c1 → p0 p1 p2                       a1 → p0 p1
  c2 → p3 p4 p5                       a2 → p2 p3
                                      a3 → p4 p5
Ikkala guruh ham barcha xabarlarni oladi, har biri o'z offset'i bilan.`,
            },
          ],
          keyConcepts: [
            { term: "Partition", meaning: "Topic bo'lagi: tartiblangan, faqat oxiriga yoziladigan jurnal." },
            { term: "Offset", meaning: "Partition ichidagi xabar raqami." },
            { term: "Consumer group", meaning: "Partition'larni bo'lishib o'qiydigan consumer'lar to'plami." },
            { term: "Rebalance", meaning: "Guruh tarkibi o'zgarganda partition'larni qayta taqsimlash." },
          ],
          mistakes: [
            { wrong: "Tartib muhim xabarlarni kalitsiz yuborish", why: "Ular turli partition'larga tushib, tartib buziladi." },
            { wrong: "Partition sonidan ko'p consumer qo'yish", why: "Ortiqchalari bo'sh turadi, tezlik oshmaydi." },
            { wrong: "eachMessage ichida uzoq bloklovchi ish", why: "Session timeout bo'lib, rebalance va dublikatlar boshlanadi." },
          ],
          realWorld: [
            "Bank tranzaksiyalari, kliklar, GPS koordinatalari kabi katta oqimlar Kafka orqali o'tadi.",
            "Change Data Capture (Debezium) bazadagi o'zgarishlarni Kafka event'lariga aylantiradi.",
            "Kafka'dagi event'larni qayta o'qib, yangi servis uchun ma'lumotlar bazasini noldan qurish mumkin.",
          ],
          challenge: {
            prompt: "assignPartitions(partitionCount, consumers) funksiyasini yozing (range assignment). Partition'lar 0..n-1. Har consumer'ga ketma-ket bo'lak beriladi: floor(n / c) tadan, qoldiq esa birinchi consumer'larga bittadan qo'shiladi. { consumerId: [partition'lar] } qaytaring. Consumer'lar partition'lardan ko'p bo'lsa, ortiqchalariga bo'sh massiv.",
            starter: `function assignPartitions(partitionCount, consumers) {
  // Yechimingiz
}`,
            solution: `function assignPartitions(partitionCount, consumers) {
  const out = {};
  const base = Math.floor(partitionCount / consumers.length);
  const extra = partitionCount % consumers.length;
  let next = 0;
  consumers.forEach((c, i) => {
    const size = base + (i < extra ? 1 : 0);
    out[c] = Array.from({ length: size }, (_, k) => next + k);
    next += size;
  });
  return out;
}`,
            tests: [
              { call: `assignPartitions(6, ["c1", "c2"])`, expected: { c1: [0, 1, 2], c2: [3, 4, 5] } },
              { call: `assignPartitions(5, ["a", "b", "c"])`, expected: { a: [0, 1], b: [2, 3], c: [4] } },
              { call: `assignPartitions(2, ["x", "y", "z"])`, expected: { x: [0], y: [1], z: [] } },
            ],
          },
          quiz: [
            {
              question: "Bitta buyurtma event'lari tartibini qanday saqlaysiz?",
              options: ["Bitta topic yetarli", "orderId'ni xabar kaliti qilib", "Ko'p partition", "Consumer'larni ko'paytirib"],
              answerIndex: 1,
              explanation: "Bir xil kalit doim bir xil partition'ga tushadi va u yerda tartib saqlanadi.",
            },
            {
              question: "Ikki xil consumer group bir topic'ni o'qisa?",
              options: ["Xabarlarni bo'lishadi", "Har biri barcha xabarlarni oladi", "Xato beradi", "Faqat bittasi oladi"],
              answerIndex: 1,
              explanation: "Guruhlar mustaqil, har birining o'z offset'i bor.",
            },
            {
              question: "Kafka va RabbitMQ asosiy farqi?",
              options: ["Kafka xabarni o'qilgach o'chiradi", "Kafka xabarlarni saqlaydigan jurnal, qayta o'qish mumkin", "RabbitMQ tezroq har doim", "Farqi yo'q"],
              answerIndex: 1,
              explanation: "Kafka event oqimini retention davomida saqlaydi.",
            },
          ],
        },
      ],
    },
    {
      title: "Ishonchli taqsimlangan tizim",
      difficulty: "advanced",
      lessons: [
        {
          title: "Idempotent consumer va Outbox pattern",
          minutes: 20,
          kind: "practice",
          hook: "\"Bazaga yozdim, lekin event yuborilmadi\" yoki \"event ikki marta keldi\" — taqsimlangan tizimlarning eng ko'p uchraydigan ikki muammosi.",
          theory: [
            {
              heading: "Dual write muammosi",
              body: [
                "Buyurtmani bazaga yozib, keyin Kafka'ga event yuborish — ikki alohida amal. Ular orasida jarayon yiqilsa, buyurtma bor, lekin event yo'q: to'lov servisi hech qachon bilmaydi. Teskari tartibda esa event bor, buyurtma yo'q.",
                "**Transactional Outbox**: event buyurtma bilan **bitta tranzaksiyada** `outbox` jadvaliga yoziladi. Alohida jarayon (relay) outbox'dan yuborilmagan yozuvlarni o'qib, brokerga yuboradi va belgilaydi. Natija: event kafolatlangan holda yuboriladi (kamida bir marta).",
              ],
            },
            {
              heading: "Idempotent consumer",
              body: [
                "At-least-once yetkazishda dublikat **normal holat**. Consumer har bir `eventId`ni `processed_events` jadvalida (unique) saqlaydi va qayta ishlash bilan **bitta tranzaksiyada** yozadi. Takroriy event kelsa, unique cheklov uni o'tkazmaydi va consumer uni jim o'tkazib yuboradi.",
                "Ba'zi amallar tabiatan idempotent: `UPDATE ... SET status = 'paid' WHERE id = ?`. Lekin `balance = balance + 100` kabi amallar dublikatda pul ko'paytiradi, ularga albatta dedup kerak.",
              ],
            },
          ],
          samples: [
            {
              label: "Outbox bilan buyurtma yaratish",
              language: "typescript",
              code: `await prisma.$transaction(async (tx) => {
  const order = await tx.order.create({ data: { userId, totalTiyin, status: "pending" } });
  await tx.outbox.create({
    data: {
      id: randomUUID(),
      topic: "orders",
      key: order.id,
      payload: { type: "order.created", orderId: order.id, userId, totalTiyin },
    },
  });
});

// Relay (har 1 soniyada yoki CDC orqali)
const batch = await prisma.outbox.findMany({ where: { sentAt: null }, take: 100, orderBy: { createdAt: "asc" } });
for (const e of batch) {
  await producer.send({ topic: e.topic, messages: [{ key: e.key, value: JSON.stringify({ eventId: e.id, ...e.payload }) }] });
  await prisma.outbox.update({ where: { id: e.id }, data: { sentAt: new Date() } });
}`,
            },
            {
              label: "Idempotent consumer",
              language: "typescript",
              code: `async handle(event: { eventId: string; orderId: string; amount: number }) {
  try {
    await this.prisma.$transaction([
      this.prisma.processedEvent.create({ data: { id: event.eventId } }),   // unique
      this.prisma.wallet.update({ where: { orderId: event.orderId }, data: { balance: { increment: event.amount } } }),
    ]);
  } catch (e) {
    if (isUniqueViolation(e)) return;   // dublikat: allaqachon qayta ishlangan
    throw e;
  }
}`,
            },
          ],
          keyConcepts: [
            { term: "Dual write", meaning: "Ikki tizimga alohida yozish: biri muvaffaqiyatsiz bo'lsa nomuvofiqlik." },
            { term: "Outbox", meaning: "Event'ni ma'lumot bilan bitta tranzaksiyada saqlab, keyin yuborish." },
            { term: "At-least-once", meaning: "Xabar kamida bir marta, ehtimol ko'proq yetkaziladi." },
            { term: "Deduplication", meaning: "eventId bo'yicha takroriy xabarlarni aniqlab, o'tkazib yuborish." },
          ],
          mistakes: [
            { wrong: "Tranzaksiya ichida producer.send()", why: "Tranzaksiya rollback bo'lsa ham, event allaqachon ketgan bo'ladi." },
            { wrong: "Dedup tekshiruvi va amalni alohida bajarish", why: "Ular orasida yiqilish yoki parallel dublikat amalni ikki marta bajaradi." },
            { wrong: "\"Bizda dublikat bo'lmaydi\" deb ishonish", why: "Rebalance, retry va tarmoq uzilishi dublikatlarni albatta keltirib chiqaradi." },
          ],
          realWorld: [
            "Debezium outbox jadvalini kuzatib, event'larni Kafka'ga avtomatik uzatadi (polling'siz).",
            "To'lov tizimlari webhook'larini ham idempotent qayta ishlash majburiy: ular ham takrorlanadi.",
            "Code review'da \"bu handler ikki marta chaqirilsa nima bo'ladi?\" savoli har doim beriladi.",
          ],
          challenge: {
            prompt: "applyEvents(state, events) funksiyasini yozing. state — { balance, processed: [eventId'lar] }. events — [{ eventId, type: \"deposit\"|\"withdraw\", amount }]. Har bir eventni faqat bir marta qo'llang (processed'da bo'lsa o'tkazib yuboring). withdraw balans yetmasa qo'llanmaydi, lekin processed'ga qo'shiladi (qayta urinilmaydi). Yangi state qaytaring, asl obyekt o'zgarmasin.",
            starter: `function applyEvents(state, events) {
  // Yechimingiz
}`,
            solution: `function applyEvents(state, events) {
  let balance = state.balance;
  const processed = [...state.processed];
  for (const e of events) {
    if (processed.includes(e.eventId)) continue;
    if (e.type === "deposit") balance += e.amount;
    if (e.type === "withdraw" && balance >= e.amount) balance -= e.amount;
    processed.push(e.eventId);
  }
  return { balance, processed };
}`,
            tests: [
              { call: `applyEvents({ balance: 0, processed: [] }, [{ eventId: "e1", type: "deposit", amount: 100 }, { eventId: "e1", type: "deposit", amount: 100 }, { eventId: "e2", type: "withdraw", amount: 30 }])`, expected: { balance: 70, processed: ["e1", "e2"] } },
              { call: `applyEvents({ balance: 10, processed: ["e1"] }, [{ eventId: "e1", type: "deposit", amount: 500 }, { eventId: "e3", type: "withdraw", amount: 50 }])`, expected: { balance: 10, processed: ["e1", "e3"] } },
              { call: `(() => { const s = { balance: 5, processed: [] }; applyEvents(s, [{ eventId: "x", type: "deposit", amount: 1 }]); return s; })()`, expected: { balance: 5, processed: [] } },
            ],
          },
          quiz: [
            {
              question: "Outbox pattern qaysi muammoni hal qiladi?",
              options: ["Sekin so'rovlar", "Ma'lumot va event'ni yaxlit saqlash (dual write)", "Kesh", "Autentifikatsiya"],
              answerIndex: 1,
              explanation: "Event ma'lumot bilan bitta tranzaksiyada saqlanadi va keyin kafolatli yuboriladi.",
            },
            {
              question: "Idempotent consumer uchun nima saqlanadi?",
              options: ["Xabar matni", "Qayta ishlangan eventId'lar", "Consumer IP'si", "Offset faqat"],
              answerIndex: 1,
              explanation: "eventId unique cheklov bilan dublikatni bloklaydi.",
            },
            {
              question: "At-least-once yetkazishda dublikat?",
              options: ["Hech qachon bo'lmaydi", "Normal holat, uni qayta ishlash kerak", "Faqat Kafka'da", "Bug"],
              answerIndex: 1,
              explanation: "Retry va rebalance dublikatlarni keltirib chiqaradi, tizim bunga tayyor bo'lishi kerak.",
            },
          ],
        },
        {
          title: "Saga, retry va circuit breaker",
          minutes: 22,
          kind: "theory",
          hook: "Mikroservislarda bitta global tranzaksiya yo'q. Buyurtma, to'lov va ombor o'rtasidagi kelishuvni saga va barqarorlik patternlari ta'minlaydi.",
          theory: [
            {
              heading: "Saga",
              body: [
                "**Saga** — har bir servisda lokal tranzaksiyalar ketma-ketligi. Biror qadam muvaffaqiyatsiz bo'lsa, oldingi qadamlar **kompensatsiya** amallari bilan bekor qilinadi: to'lov o'tmasa → omborda band qilingan mahsulot qaytariladi → buyurtma `cancelled` bo'ladi.",
                "Ikki uslub: **choreography** — servislar bir-birining event'lariga o'zi reaksiya qiladi (oddiy, lekin oqimni ko'rish qiyin); **orchestration** — markaziy orkestrator qadamlarni boshqaradi (oqim aniq, murakkab jarayonlar uchun yaxshiroq, masalan Temporal).",
              ],
            },
            {
              heading: "Retry va backoff",
              body: [
                "Vaqtinchalik xatolar (timeout, 503) uchun qayta urinish foydali, lekin darhol va cheksiz emas. **Exponential backoff**: 100 ms, 200 ms, 400 ms... + **jitter** (tasodifiy qo'shimcha), maksimal urinishlar soni bilan. 4xx (validatsiya) xatolarni qayta urinish ma'nosiz.",
                "Barcha klientlar bir vaqtda qayta urinsa, tiklanayotgan servis yana yiqiladi (thundering herd). Jitter aynan shuni oldini oladi.",
              ],
            },
            {
              heading: "Circuit breaker",
              body: [
                "Servis ketma-ket xato qaytarsa, unga so'rov yuborishni davom ettirish o'z resurslaringizni isrof qiladi. **Circuit breaker** uch holatda ishlaydi: **closed** (normal), **open** (N ta xatodan keyin so'rovlar darhol rad etiladi, fallback ishlaydi), **half-open** (ma'lum vaqtdan keyin bitta sinov so'rovi; muvaffaqiyatli bo'lsa closed, aks holda yana open).",
                "Node.js'da `opossum` kutubxonasi circuit breaker'ni tayyor holda beradi. Uning holatini metrikalarga chiqarish muammoni tez sezishga yordam beradi.",
              ],
            },
          ],
          samples: [
            {
              label: "Choreography saga",
              language: "text",
              code: `orders     : OrderCreated ─────────────▶
inventory  :            ReserveStock ✔ → StockReserved ──▶
payments   :                               ChargeCard ✘ → PaymentFailed ──▶
inventory  :            ◀── ReleaseStock (kompensatsiya)
orders     : ◀── OrderCancelled (kompensatsiya)`,
            },
            {
              label: "Backoff va circuit breaker",
              language: "typescript",
              code: `const delay = (attempt: number) =>
  Math.min(100 * 2 ** attempt, 5_000) + Math.random() * 100;   // backoff + jitter

const breaker = new CircuitBreaker(callPaymentProvider, {
  timeout: 3_000,
  errorThresholdPercentage: 50,
  resetTimeout: 30_000,        // 30 s dan keyin half-open
});
breaker.fallback(() => ({ status: "queued" }));   // keyinroq qayta urinamiz
breaker.on("open", () => logger.warn("Payment provider circuit OPEN"));`,
            },
          ],
          keyConcepts: [
            { term: "Saga", meaning: "Lokal tranzaksiyalar zanjiri va kompensatsiya amallari." },
            { term: "Compensation", meaning: "Oldingi qadam natijasini biznes ma'noda bekor qiluvchi amal." },
            { term: "Exponential backoff", meaning: "Har urinishda kutish vaqtini ikki barobar oshirish." },
            { term: "Circuit breaker", meaning: "Ishlamayotgan servisga so'rovlarni vaqtincha to'xtatish." },
          ],
          mistakes: [
            { wrong: "Servislar orasida 2PC (distributed transaction) qilishga urinish", why: "Sekin, murakkab va broker/HTTP bilan amalda ishlamaydi. Saga ishlating." },
            { wrong: "Jitter'siz retry", why: "Barcha klientlar bir vaqtda urinib, servisni qayta yiqitadi." },
            { wrong: "400 xatoni qayta urinish", why: "So'rov baribir noto'g'ri, faqat yuk oshadi." },
          ],
          realWorld: [
            "Taksi buyurtmasi: haydovchi topish, to'lovni band qilish, safarni boshlash — saga misoli.",
            "To'lov provayderi vaqtincha ishlamasa, circuit breaker ochiladi va buyurtmalar navbatga qo'yiladi.",
            "Istio, Linkerd kabi service mesh'lar retry va circuit breaker'ni infratuzilma darajasida beradi.",
          ],
          challenge: {
            prompt: "circuitStates(results, threshold, cooldown) funksiyasini yozing. results — [{ t: vaqt, ok: bool }] ketma-ket chaqiruvlar. Holat \"closed\"dan boshlanadi. closed: ketma-ket threshold ta xato bo'lsa \"open\" bo'ladi (o'sha chaqiruvdan keyin). open: chaqiruv vaqti t - openedAt >= cooldown bo'lsa, u half-open sinov chaqiruvi: ok bo'lsa \"closed\" (xatolar hisobi 0), aks holda yana \"open\" (openedAt = t). open va cooldown o'tmagan bo'lsa, chaqiruv bajarilmaydi va holat \"open\" qoladi. Har bir chaqiruvdan keyingi holatlar massivini qaytaring.",
            starter: `function circuitStates(results, threshold, cooldown) {
  // Yechimingiz
}`,
            solution: `function circuitStates(results, threshold, cooldown) {
  let state = "closed";
  let failures = 0;
  let openedAt = 0;
  return results.map(({ t, ok }) => {
    if (state === "open") {
      if (t - openedAt < cooldown) return "open";
      if (ok) { state = "closed"; failures = 0; }
      else openedAt = t;
      return state;
    }
    if (ok) failures = 0;
    else if (++failures >= threshold) { state = "open"; openedAt = t; }
    return state;
  });
}`,
            tests: [
              { call: `circuitStates([{t:0,ok:false},{t:1,ok:false},{t:2,ok:false},{t:3,ok:true},{t:40,ok:true},{t:41,ok:false}], 3, 30)`, expected: ["closed", "closed", "open", "open", "closed", "closed"] },
              { call: `circuitStates([{t:0,ok:false},{t:1,ok:false},{t:35,ok:false},{t:40,ok:true},{t:70,ok:true}], 2, 30)`, expected: ["closed", "open", "open", "open", "closed"] },
              { call: `circuitStates([{t:0,ok:false},{t:1,ok:true},{t:2,ok:false}], 2, 10)`, expected: ["closed", "closed", "closed"] },
            ],
          },
          quiz: [
            {
              question: "Saga'da to'lov muvaffaqiyatsiz bo'lsa?",
              options: ["Global rollback", "Oldingi qadamlar kompensatsiya amallari bilan bekor qilinadi", "Hech narsa", "Bazani tiklash"],
              answerIndex: 1,
              explanation: "Har servis o'z lokal amalini biznes ma'noda bekor qiladi.",
            },
            {
              question: "Circuit breaker \"open\" holatida nima qiladi?",
              options: ["So'rovlarni darhol rad etadi yoki fallback qaytaradi", "So'rovlarni ikki barobar yuboradi", "Servisni qayta ishga tushiradi", "Logni o'chiradi"],
              answerIndex: 0,
              explanation: "Ishlamayotgan servisga yuk qo'shmaydi va tez javob beradi.",
            },
            {
              question: "Retry'ga jitter nima uchun qo'shiladi?",
              options: ["Tezlik uchun", "Klientlar bir vaqtda qayta urinmasligi uchun", "Xavfsizlik uchun", "Log uchun"],
              answerIndex: 1,
              explanation: "Tasodifiy kechikish urinishlarni vaqt bo'yicha tarqatadi.",
            },
          ],
        },
      ],
    },
  ],
});

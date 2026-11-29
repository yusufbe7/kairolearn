import { defineCourse } from "./define";

export const INTEGRATIONS = defineCourse({
  slug: "realtime-integrations",
  title: "WebSocket, to'lovlar va tashqi servislar",
  subtitle: "Real vaqt aloqasi, tashqi API bilan ishonchli integratsiya, webhook'lar va to'lov tizimlari.",
  difficulty: "advanced",
  hours: 40,
  projectCount: 1,
  tags: ["WebSocket", "Payments", "Webhooks"],
  resources: [
    { label: "NestJS — Gateways", url: "https://docs.nestjs.com/websockets/gateways" },
    { label: "Socket.IO — Redis adapter", url: "https://socket.io/docs/v4/redis-adapter/" },
    { label: "Stripe — Webhooks", url: "https://docs.stripe.com/webhooks" },
    { label: "Payme Business — Merchant API", url: "https://developer.help.paycom.uz/" },
  ],
  sections: [
    {
      title: "Real vaqt",
      difficulty: "advanced",
      lessons: [
        {
          title: "WebSocket va Socket.IO asoslari",
          minutes: 17,
          kind: "theory",
          hook: "Chat, buyurtma holati, kuryer joylashuvi — foydalanuvchi sahifani yangilamasdan o'zgarishni ko'rishi kerak.",
          theory: [
            {
              heading: "HTTP polling va WebSocket",
              body: [
                "HTTP'da faqat mijoz so'rov boshlaydi. Yangilikni bilish uchun har 2 soniyada so'rov yuborish (polling) serverni keraksiz yuklaydi. **WebSocket** bitta TCP ulanishni ochiq ushlab turadi va server istalgan paytda mijozga xabar yubora oladi (full-duplex).",
                "Ulanish oddiy HTTP so'rov bilan boshlanadi (`Upgrade: websocket`), keyin protokol almashtiriladi. Shuning uchun autentifikatsiya **handshake** paytida (token query yoki header'da) tekshiriladi.",
              ],
            },
            {
              heading: "Socket.IO",
              body: [
                "Socket.IO WebSocket ustida qulayliklar beradi: nomlangan **event**'lar (`socket.emit(\"order:status\", data)`), **room**'lar (bir guruh ulanishga xabar yuborish), avtomatik qayta ulanish, acknowledgement (javob callback'i) va WebSocket ishlamasa fallback.",
                "Room — server tomonidagi tushuncha: `socket.join(\"order:981\")` va `server.to(\"order:981\").emit(...)`. Mijoz faqat o'ziga ruxsat berilgan room'larga qo'shilishi kerak: bu tekshiruv serverda.",
              ],
            },
            {
              heading: "SSE alternativasi",
              body: [
                "Agar ma'lumot faqat serverdan mijozga oqsa (bildirishnomalar, progress), **Server-Sent Events** oddiyroq: oddiy HTTP, avtomatik qayta ulanish, proxy'lar bilan muammosiz. Ikki tomonlama aloqa (chat, o'yin) kerak bo'lsa WebSocket.",
                "LLM javoblarini oqim bilan ko'rsatish (streaming) ham ko'pincha SSE orqali qilinadi.",
              ],
            },
          ],
          samples: [
            {
              label: "Mijoz tomoni",
              language: "typescript",
              code: `import { io } from "socket.io-client";

const socket = io("https://api.repoly.uz", {
  auth: { token: accessToken },          // handshake'da tekshiriladi
});

socket.emit("order:subscribe", { orderId: "o_981" }, (ack) => {
  if (!ack.ok) console.error(ack.error);
});

socket.on("order:status", ({ status }) => renderStatus(status));
socket.on("connect_error", (e) => e.message === "unauthorized" && refreshToken());`,
            },
          ],
          keyConcepts: [
            { term: "Full-duplex", meaning: "Ikki tomon bir vaqtda xabar yubora oladi." },
            { term: "Handshake", meaning: "WebSocket ulanishini o'rnatish bosqichi. Auth shu yerda." },
            { term: "Room", meaning: "Bir guruh ulanishlarga xabar yuborish uchun nomlangan kanal." },
            { term: "SSE", meaning: "Serverdan mijozga bir tomonlama oqim, oddiy HTTP ustida." },
          ],
          mistakes: [
            { wrong: "Autentifikatsiyasiz WebSocket ulanishi", why: "Har kim ulanib, xabarlarni tinglay oladi." },
            { wrong: "Mijoz so'ragan istalgan room'ga qo'shish", why: "Boshqaning buyurtmasi yoki chatini kuzatish mumkin bo'ladi (IDOR)." },
            { wrong: "Har yangilik uchun 1 soniyalik polling", why: "Minglab foydalanuvchida server keraksiz so'rovlar bilan to'ladi." },
          ],
          realWorld: [
            "Yetkazib berish ilovalarida kuryer joylashuvi WebSocket orqali yangilanadi.",
            "Admin panelda yangi buyurtma kelganda ovozli bildirishnoma.",
            "Ish e'lonida WebSocket \"katta ustunlik\" sifatida ko'rsatilgan.",
          ],
          challenge: {
            prompt: "simulateRooms(events) funksiyasini yozing. events — [{ type: \"join\"|\"leave\", user, room }] yoki [{ type: \"emit\", room, msg }]. Har bir emit xabari o'sha paytda room'da bo'lgan foydalanuvchilarga yetkaziladi. { [user]: [olingan xabarlar] } qaytaring (faqat kamida bitta xabar olganlar).",
            starter: `function simulateRooms(events) {
  // Yechimingiz
}`,
            solution: `function simulateRooms(events) {
  const rooms = {};
  const inbox = {};
  for (const e of events) {
    if (e.type === "join") (rooms[e.room] ??= new Set()).add(e.user);
    if (e.type === "leave") rooms[e.room]?.delete(e.user);
    if (e.type === "emit") {
      for (const user of rooms[e.room] || []) (inbox[user] ??= []).push(e.msg);
    }
  }
  return inbox;
}`,
            tests: [
              { call: `simulateRooms([{ type: "join", user: "ali", room: "order:1" }, { type: "join", user: "admin", room: "order:1" }, { type: "emit", room: "order:1", msg: "paid" }, { type: "leave", user: "ali", room: "order:1" }, { type: "emit", room: "order:1", msg: "shipped" }])`, expected: { ali: ["paid"], admin: ["paid", "shipped"] } },
              { call: `simulateRooms([{ type: "emit", room: "x", msg: "hech kimga" }])`, expected: {} },
            ],
          },
          quiz: [
            {
              question: "WebSocket autentifikatsiyasi qachon tekshiriladi?",
              options: ["Har xabarda faqat", "Handshake paytida (va kerak bo'lsa keyin ham)", "Hech qachon", "Ulanish uzilganda"],
              answerIndex: 1,
              explanation: "Ruxsatsiz ulanish umuman o'rnatilmasligi kerak.",
            },
            {
              question: "Faqat serverdan bildirishnoma kerak bo'lsa, oddiyroq yechim?",
              options: ["SSE", "gRPC", "SMTP", "FTP"],
              answerIndex: 0,
              explanation: "SSE bir tomonlama oqim uchun oddiy HTTP ustida ishlaydi.",
            },
            {
              question: "Room'ga qo'shishdan oldin nima tekshiriladi?",
              options: ["Hech narsa", "Foydalanuvchi shu resursga egami yoki ruxsati bormi", "Brauzer turi", "Ekran o'lchami"],
              answerIndex: 1,
              explanation: "Aks holda boshqalarning ma'lumotini tinglash mumkin.",
            },
          ],
        },
        {
          title: "NestJS Gateway va masshtablash",
          minutes: 18,
          kind: "practice",
          hook: "Bitta serverda ishlagan chat ikkinchi instance qo'shilganda buziladi. Sababi va yechimini bilish real vaqt tizimining asosiy ko'nikmasi.",
          theory: [
            {
              heading: "Gateway",
              body: [
                "NestJS'da `@WebSocketGateway()` klassi WebSocket server bo'ladi. `@SubscribeMessage(\"event\")` mijoz event'larini qabul qiladi, `@WebSocketServer() server` orqali xabar yuboriladi. `handleConnection` va `handleDisconnect` hook'larida token tekshiriladi va foydalanuvchi o'z room'iga (`user:42`) qo'shiladi.",
                "Guard, pipe va interceptor'lar gateway'da ham ishlaydi, faqat context `ws` bo'ladi.",
              ],
            },
            {
              heading: "Bir nechta instance",
              body: [
                "Foydalanuvchi A server-1 ga, foydalanuvchi B server-2 ga ulangan. Server-1 `to(\"chat:5\").emit()` qilsa, xabar faqat server-1 dagi ulanishlarga boradi. Yechim: **Redis adapter** — har bir emit Redis Pub/Sub orqali barcha instance'larga tarqatiladi.",
                "Load balancer'da **sticky session** kerak bo'lishi mumkin (Socket.IO polling fallback uchun). Ulanishlar ko'p bo'lsa, **heartbeat** (ping/pong) orqali o'lik ulanishlar aniqlanadi va yopiladi.",
              ],
            },
          ],
          samples: [
            {
              label: "Autentifikatsiyali gateway",
              language: "typescript",
              code: `@WebSocketGateway({ cors: { origin: ["https://repoly.uz"] } })
export class OrdersGateway implements OnGatewayConnection {
  @WebSocketServer() server: Server;

  constructor(private jwt: JwtService, private orders: OrdersService) {}

  async handleConnection(socket: Socket) {
    try {
      const { sub } = await this.jwt.verifyAsync(socket.handshake.auth.token);
      socket.data.userId = sub;
      socket.join(\`user:\${sub}\`);
    } catch {
      socket.disconnect(true);
    }
  }

  @SubscribeMessage("order:subscribe")
  async subscribe(@ConnectedSocket() socket: Socket, @MessageBody() { orderId }: { orderId: string }) {
    await this.orders.assertOwner(orderId, socket.data.userId);   // egalik tekshiruvi
    socket.join(\`order:\${orderId}\`);
    return { ok: true };
  }

  notifyStatus(orderId: string, status: string) {
    this.server.to(\`order:\${orderId}\`).emit("order:status", { orderId, status });
  }
}`,
            },
            {
              label: "Redis adapter",
              language: "typescript",
              code: `export class RedisIoAdapter extends IoAdapter {
  private adapter: ReturnType<typeof createAdapter>;
  async connect() {
    const pub = createClient({ url: process.env.REDIS_URL });
    const sub = pub.duplicate();
    await Promise.all([pub.connect(), sub.connect()]);
    this.adapter = createAdapter(pub, sub);
  }
  createIOServer(port: number, options?: ServerOptions) {
    const server = super.createIOServer(port, options);
    server.adapter(this.adapter);
    return server;
  }
}`,
            },
          ],
          keyConcepts: [
            { term: "@WebSocketGateway", meaning: "NestJS'dagi WebSocket server klassi." },
            { term: "@SubscribeMessage", meaning: "Mijoz event'ini qabul qiluvchi handler." },
            { term: "Redis adapter", meaning: "Emit'larni barcha instance'larga Pub/Sub orqali tarqatish." },
            { term: "Heartbeat", meaning: "Ulanish tirikligini ping/pong bilan tekshirish." },
          ],
          mistakes: [
            { wrong: "Bir nechta instance'da adapter'siz ishlash", why: "Xabarlar faqat bir qism foydalanuvchilarga yetib boradi." },
            { wrong: "Gateway ichida og'ir biznes mantiq", why: "Gateway yupqa qatlam bo'lsin, mantiq service'da." },
            { wrong: "Ulanishlar holatini instance xotirasida saqlash", why: "Instance o'chsa yo'qoladi va boshqalar ko'rmaydi. Redis ishlating." },
          ],
          realWorld: [
            "Telegram kabi messenjerlarda millionlab ulanishlar maxsus gateway servislarida ushlanadi.",
            "Buyurtma holati o'zgarganda Kafka event'ini tinglovchi servis gateway orqali mijozga xabar beradi.",
            "Kubernetes'da WebSocket uchun Ingress timeout'lari alohida sozlanadi.",
          ],
          challenge: {
            prompt: "findDeadConnections(clients, now, timeoutMs) funksiyasini yozing. clients — [{ id, lastPongAt }]. now - lastPongAt > timeoutMs bo'lganlar o'lik hisoblanadi. { dead: [id'lar], alive: son } qaytaring, dead clients tartibida.",
            starter: `function findDeadConnections(clients, now, timeoutMs) {
  // Yechimingiz
}`,
            solution: `function findDeadConnections(clients, now, timeoutMs) {
  const dead = clients.filter((c) => now - c.lastPongAt > timeoutMs).map((c) => c.id);
  return { dead, alive: clients.length - dead.length };
}`,
            tests: [
              { call: `findDeadConnections([{ id: "a", lastPongAt: 1000 }, { id: "b", lastPongAt: 25000 }, { id: "c", lastPongAt: 5000 }], 30000, 20000)`, expected: { dead: ["a", "c"], alive: 1 } },
              { call: `findDeadConnections([], 100, 10)`, expected: { dead: [], alive: 0 } },
            ],
          },
          quiz: [
            {
              question: "Ikkinchi instance qo'shilganda xabarlar hammaga yetmayapti. Sabab?",
              options: ["Port band", "Adapter yo'q: emit faqat lokal ulanishlarga ketadi", "CORS", "JWT"],
              answerIndex: 1,
              explanation: "Redis adapter emit'larni barcha instance'larga tarqatadi.",
            },
            {
              question: "Gateway'da token qayerda tekshiriladi?",
              options: ["handleConnection'da", "handleDisconnect'da", "Hech qayerda", "Frontend'da"],
              answerIndex: 0,
              explanation: "Ulanish o'rnatilishida tekshirib, yaroqsiz bo'lsa uziladi.",
            },
            {
              question: "O'lik ulanishlar qanday aniqlanadi?",
              options: ["Heartbeat (ping/pong)", "Log orqali", "CPU orqali", "Aniqlab bo'lmaydi"],
              answerIndex: 0,
              explanation: "Belgilangan vaqtda pong kelmasa, ulanish yopiladi.",
            },
          ],
        },
      ],
    },
    {
      title: "Tashqi servislar va to'lovlar",
      difficulty: "advanced",
      lessons: [
        {
          title: "Tashqi API integratsiyasi: timeout, retry, adapter",
          minutes: 18,
          kind: "practice",
          hook: "Tashqi API sizning nazoratingizda emas: u sekinlashadi, format o'zgartiradi va ogohlantirishsiz o'chadi. Integratsiya shunga tayyor bo'lishi kerak.",
          theory: [
            {
              heading: "Adapter qatlami",
              body: [
                "Tashqi API'ni kod bo'ylab to'g'ridan-to'g'ri chaqirmang. Uni **adapter** (masalan `SmsProvider` interfeysi va `EskizSmsAdapter` implementatsiyasi) ichiga o'rang. Adapter tashqi formatni ichki domen modeliga o'giradi, xatolarni domen xatolariga xaritalaydi va provayderni almashtirishni bitta joyga jamlaydi.",
                "Tashqi javob ham **validatsiya** qilinadi: provayder maydon nomini o'zgartirsa, xato chegarada aniq xabar bilan ushlanadi, ichkarida tushunarsiz `undefined` bo'lib emas.",
              ],
            },
            {
              heading: "Retry qoidalari",
              body: [
                "Qayta urinish faqat **vaqtinchalik** xatolarda: tarmoq xatosi, timeout, `429`, `502`, `503`, `504`. `400`, `401`, `403`, `404`, `422` — qayta urinish ma'nosiz. `429`da `Retry-After` header'iga amal qilinadi.",
                "Idempotent bo'lmagan so'rovlar (POST to'lov) faqat provayder **idempotency key**ni qo'llasa qayta yuboriladi. Har urinish orasida exponential backoff va maksimal urinishlar soni.",
              ],
            },
          ],
          samples: [
            {
              label: "SMS provayder adapteri",
              language: "typescript",
              code: `export interface SmsProvider {
  send(phone: string, text: string): Promise<{ messageId: string }>;
}

@Injectable()
export class EskizSmsAdapter implements SmsProvider {
  constructor(private http: HttpService, private config: ConfigService) {}

  async send(phone: string, text: string) {
    const res = await this.withRetry(() =>
      firstValueFrom(this.http.post("/message/sms/send", { mobile_phone: phone, message: text }, { timeout: 5000 })),
    );
    const parsed = EskizResponse.safeParse(res.data);           // tashqi javob ham tekshiriladi
    if (!parsed.success) throw new ProviderContractError("eskiz", parsed.error);
    return { messageId: parsed.data.id };
  }
}`,
            },
          ],
          keyConcepts: [
            { term: "Adapter", meaning: "Tashqi API'ni ichki interfeysga moslovchi qatlam." },
            { term: "Transient error", meaning: "Vaqtinchalik xato: qayta urinish yordam berishi mumkin." },
            { term: "Retry-After", meaning: "Qancha kutib qayta urinishni aytuvchi header." },
            { term: "Contract validation", meaning: "Tashqi javob formatini runtime'da tekshirish." },
          ],
          mistakes: [
            { wrong: "400 javobini qayta urinish", why: "So'rov noto'g'ri, natija o'zgarmaydi, faqat limit sarflanadi." },
            { wrong: "Tashqi API'ni service'lar bo'ylab to'g'ridan-to'g'ri chaqirish", why: "Provayder almashtirish butun kodni o'zgartiradi, testlash qiyin." },
            { wrong: "Timeout'siz HTTP klient", why: "Provayder osilib qolsa, sizning so'rovlaringiz ham osiladi." },
          ],
          realWorld: [
            "SMS (Eskiz, Play Mobile), xaritalar, kuryer xizmatlari va soliq tizimlari integratsiyalari shu tarzda quriladi.",
            "Provayder ishlamaganda zaxira provayderga avtomatik o'tish (failover) adapter darajasida qilinadi.",
            "Integratsiya testlarida tashqi API `nock` yoki `msw` bilan soxtalashtiriladi.",
          ],
          challenge: {
            prompt: "retryDecision({ status, attempt, maxAttempts, method, retryAfterSec }) funksiyasini yozing. status null — tarmoq xatosi. Qayta urinish mumkin: (status null, 429, 502, 503, 504) VA attempt < maxAttempts VA (metod GET/PUT/DELETE yoki idempotencyKey: true). { retry: bool, delayMs } qaytaring. 429 va retryAfterSec berilgan bo'lsa delayMs = retryAfterSec * 1000, aks holda 200 * 2^(attempt-1). retry false bo'lsa delayMs 0.",
            starter: `function retryDecision(input) {
  // Yechimingiz
}`,
            solution: `function retryDecision({ status, attempt, maxAttempts, method, retryAfterSec, idempotencyKey }) {
  const transient = status === null || [429, 502, 503, 504].includes(status);
  const safeMethod = ["GET", "PUT", "DELETE"].includes(method) || idempotencyKey === true;
  if (!transient || attempt >= maxAttempts || !safeMethod) return { retry: false, delayMs: 0 };
  const delayMs = status === 429 && retryAfterSec ? retryAfterSec * 1000 : 200 * 2 ** (attempt - 1);
  return { retry: true, delayMs };
}`,
            tests: [
              { call: `retryDecision({ status: 503, attempt: 2, maxAttempts: 4, method: "GET" })`, expected: { retry: true, delayMs: 400 } },
              { call: `retryDecision({ status: 429, attempt: 1, maxAttempts: 3, method: "GET", retryAfterSec: 7 })`, expected: { retry: true, delayMs: 7000 } },
              { call: `retryDecision({ status: 400, attempt: 1, maxAttempts: 3, method: "GET" })`, expected: { retry: false, delayMs: 0 } },
              { call: `retryDecision({ status: null, attempt: 1, maxAttempts: 3, method: "POST" })`, expected: { retry: false, delayMs: 0 } },
              { call: `retryDecision({ status: null, attempt: 1, maxAttempts: 3, method: "POST", idempotencyKey: true })`, expected: { retry: true, delayMs: 200 } },
            ],
          },
          quiz: [
            {
              question: "Qaysi status'da qayta urinish to'g'ri?",
              options: ["400", "404", "503", "422"],
              answerIndex: 2,
              explanation: "503 — servis vaqtincha mavjud emas.",
            },
            {
              question: "Tashqi API javobini nega validatsiya qilish kerak?",
              options: ["Shart emas", "Format ogohlantirishsiz o'zgarishi mumkin", "Tezlik uchun", "Log uchun"],
              answerIndex: 1,
              explanation: "Xato chegarada aniq ushlanadi.",
            },
            {
              question: "Adapter qatlamining foydasi?",
              options: ["Provayderni almashtirish va testlash oson", "Kod uzunroq", "Tezroq tarmoq", "Hech narsa"],
              answerIndex: 0,
              explanation: "Tashqi bog'liqlik bitta interfeys orqasiga yashiriladi.",
            },
          ],
        },
        {
          title: "Webhook'lar: imzo va qayta yuborish",
          minutes: 16,
          kind: "practice",
          hook: "Webhook — tashqi tizim sizning API'ingizni chaqirishi. Imzo tekshirilmasa, har kim \"to'lov o'tdi\" degan soxta xabar yubora oladi.",
          theory: [
            {
              heading: "Imzo tekshiruvi",
              body: [
                "Provayder webhook body'sini maxfiy kalit bilan **HMAC** qilib, header'da yuboradi (`Stripe-Signature`, `X-Signature`). Siz xuddi shu kalit bilan **xom body**dan HMAC hisoblab, solishtirasiz. Solishtirish `crypto.timingSafeEqual` bilan bo'ladi: oddiy `===` vaqt bo'yicha ma'lumot sizdiradi.",
                "Muhim: imzo **xom** body'dan hisoblanadi. JSON parse qilib qayta stringify qilsangiz, bo'sh joylar o'zgaradi va imzo mos kelmaydi. NestJS'da `rawBody: true` sozlamasi kerak.",
              ],
            },
            {
              heading: "Replay va dublikat",
              body: [
                "Imzoda **timestamp** bo'ladi: 5 daqiqadan eski webhook rad etiladi, aks holda hujumchi eski haqiqiy xabarni qayta yuboradi (replay). Har bir event `id`si saqlanadi va dublikat jim o'tkazib yuboriladi: provayderlar webhook'ni bir necha marta yuborishi normal.",
                "Webhook handler tez javob beradi (`200` 1–2 soniyada): event saqlanadi va og'ir ish navbatga qo'yiladi. Javob kechiksa, provayder uni xato deb qayta yuboradi.",
              ],
            },
          ],
          samples: [
            {
              label: "Imzoni tekshirish",
              language: "typescript",
              code: `import { createHmac, timingSafeEqual } from "node:crypto";

@Post("webhooks/payments")
@HttpCode(200)
async handle(@Req() req: RawBodyRequest<Request>, @Headers("x-signature") signature: string, @Headers("x-timestamp") ts: string) {
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) throw new UnauthorizedException("Eski webhook");

  const expected = createHmac("sha256", this.secret).update(\`\${ts}.\${req.rawBody}\`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature ?? "");
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new UnauthorizedException();

  const event = JSON.parse(req.rawBody!.toString());
  const isNew = await this.webhooks.saveIfNew(event.id, event);   // dedup
  if (isNew) await this.queue.add("payment-event", { id: event.id });
  return { received: true };
}`,
            },
          ],
          keyConcepts: [
            { term: "HMAC", meaning: "Maxfiy kalit bilan xabar imzosi." },
            { term: "Raw body", meaning: "Parse qilinmagan, asl baytlar. Imzo shundan hisoblanadi." },
            { term: "timingSafeEqual", meaning: "Vaqt bo'yicha ma'lumot sizdirmaydigan solishtirish." },
            { term: "Replay attack", meaning: "Eski haqiqiy xabarni qayta yuborish hujumi." },
          ],
          mistakes: [
            { wrong: "Imzoni JSON.stringify(req.body) dan hisoblash", why: "Format o'zgaradi va haqiqiy webhook ham rad etiladi." },
            { wrong: "Imzo tekshiruvisiz \"paid\" holatini qo'yish", why: "Har kim soxta webhook bilan buyurtmani to'langan qila oladi." },
            { wrong: "Handler ichida 30 soniyalik ish", why: "Provayder timeout bo'lib, webhook'ni qayta yuboradi." },
          ],
          realWorld: [
            "Stripe, Payme, Click, Telegram Bot API — barchasi webhook'lar bilan ishlaydi.",
            "Webhook event'lari alohida jadvalda saqlanadi: muammo bo'lsa qayta ishlash (replay) mumkin.",
            "Lokal development'da webhook'larni sinash uchun ngrok yoki Stripe CLI ishlatiladi.",
          ],
          challenge: {
            prompt: "acceptWebhook({ id, timestamp, now, signatureValid, seenIds, toleranceSec }) funksiyasini yozing (imzo hisoblangan deb faraz qiling). Tekshiruv tartibi: signatureValid false → { accept: false, reason: \"bad_signature\" }; |now - timestamp| > toleranceSec → \"stale\"; id seenIds ichida → { accept: false, reason: \"duplicate\", status: 200 } (provayder qayta yubormasligi uchun 200); aks holda { accept: true }. bad_signature va stale uchun status: 401.",
            starter: `function acceptWebhook(input) {
  // Yechimingiz
}`,
            solution: `function acceptWebhook({ id, timestamp, now, signatureValid, seenIds, toleranceSec }) {
  if (!signatureValid) return { accept: false, reason: "bad_signature", status: 401 };
  if (Math.abs(now - timestamp) > toleranceSec) return { accept: false, reason: "stale", status: 401 };
  if (seenIds.includes(id)) return { accept: false, reason: "duplicate", status: 200 };
  return { accept: true };
}`,
            tests: [
              { call: `acceptWebhook({ id: "evt_1", timestamp: 1000, now: 1100, signatureValid: true, seenIds: [], toleranceSec: 300 })`, expected: { accept: true } },
              { call: `acceptWebhook({ id: "evt_1", timestamp: 1000, now: 1500, signatureValid: true, seenIds: [], toleranceSec: 300 })`, expected: { accept: false, reason: "stale", status: 401 } },
              { call: `acceptWebhook({ id: "evt_1", timestamp: 1000, now: 1001, signatureValid: true, seenIds: ["evt_1"], toleranceSec: 300 })`, expected: { accept: false, reason: "duplicate", status: 200 } },
              { call: `acceptWebhook({ id: "evt_2", timestamp: 1000, now: 1001, signatureValid: false, seenIds: [], toleranceSec: 300 })`, expected: { accept: false, reason: "bad_signature", status: 401 } },
            ],
          },
          quiz: [
            {
              question: "Webhook imzosi nimadan hisoblanadi?",
              options: ["Parse qilingan obyekt", "Xom (raw) body", "URL", "Header'lar"],
              answerIndex: 1,
              explanation: "Har qanday qayta formatlash imzoni buzadi.",
            },
            {
              question: "Dublikat webhook kelsa qanday javob?",
              options: ["500", "400", "200 (qayta ishlamasdan)", "Javob bermaslik"],
              answerIndex: 2,
              explanation: "200 provayderga qayta yubormaslikni aytadi, dedup esa amalni takrorlamaydi.",
            },
            {
              question: "Timestamp tekshiruvi qaysi hujumdan himoya qiladi?",
              options: ["XSS", "Replay", "SQL injection", "CSRF"],
              answerIndex: 1,
              explanation: "Eski xabarlarni qayta yuborish rad etiladi.",
            },
          ],
        },
        {
          title: "To'lov tizimlari: Payme, Click, Stripe",
          minutes: 22,
          kind: "theory",
          hook: "To'lov integratsiyasida xato pul yo'qotishga teng. Holatlar mashinasi, idempotentlik va solishtirish (reconciliation) — majburiy.",
          theory: [
            {
              heading: "Umumiy oqim",
              body: [
                "1) Backend buyurtma va **to'lov yozuvini** (`pending`) yaratadi. 2) Foydalanuvchi provayder sahifasiga yo'naltiriladi yoki karta tokenizatsiya qilinadi. 3) Provayder natijani **webhook/callback** orqali yuboradi. 4) Backend imzoni tekshiradi, summani solishtiradi va holatni `paid` qiladi. Frontend'dan kelgan \"to'lov o'tdi\" xabariga **hech qachon** ishonilmaydi.",
                "O'zbekistonda Payme (Merchant API: JSON-RPC, `CheckPerformTransaction`, `CreateTransaction`, `PerformTransaction`, `CancelTransaction`) va Click (Prepare/Complete) asosiy tizimlar, xalqaro to'lovlar uchun Stripe.",
              ],
            },
            {
              heading: "Holatlar mashinasi",
              body: [
                "To'lov holati qat'iy o'tishlar bilan boshqariladi: `created → pending → paid | failed | cancelled`, `paid → refunded`. Ruxsat etilmagan o'tish (`failed → paid`, `refunded → paid`) rad etiladi. Har bir o'tish vaqt va sabab bilan **audit jurnaliga** yoziladi.",
                "Summalar eng kichik birlikda (tiyin) butun son. Provayder qaytargan summa buyurtma summasi bilan albatta solishtiriladi: aks holda 1 so'm to'lab, 1 000 000 so'mlik buyurtmani tasdiqlatish mumkin.",
              ],
            },
            {
              heading: "Reconciliation",
              body: [
                "Webhook yo'qolishi yoki kechikishi mumkin. Shuning uchun kunlik **solishtirish** jarayoni provayder hisobotini o'z bazangiz bilan solishtiradi: qaysi to'lovlar ularda bor-u bizda `pending`, qaysilarining summasi farq qiladi. Topilgan farqlar alert va qo'lda tekshiruvga ketadi.",
                "Karta ma'lumotlari serveringizga umuman tushmasligi kerak: provayder tokenizatsiyasi yoki to'lov sahifasi ishlatiladi (PCI DSS talablari).",
              ],
            },
          ],
          samples: [
            {
              label: "Payme: PerformTransaction (soddalashtirilgan)",
              language: "typescript",
              code: `async performTransaction(params: { id: string }) {
  return this.prisma.$transaction(async (tx) => {
    const t = await tx.paymeTransaction.findUnique({ where: { paymeId: params.id } });
    if (!t) throw new PaymeError(-31003, "Tranzaksiya topilmadi");

    if (t.state === 2) return { transaction: t.id, perform_time: t.performTime, state: 2 };   // idempotent
    if (t.state !== 1) throw new PaymeError(-31008, "Bu holatda bajarib bo'lmaydi");

    const now = Date.now();
    await tx.paymeTransaction.update({ where: { id: t.id }, data: { state: 2, performTime: now } });
    await tx.order.update({ where: { id: t.orderId }, data: { status: "paid" } });
    await tx.outbox.create({ data: { topic: "orders", key: t.orderId, payload: { type: "order.paid", orderId: t.orderId } } });
    return { transaction: t.id, perform_time: now, state: 2 };
  });
}`,
            },
          ],
          keyConcepts: [
            { term: "State machine", meaning: "Faqat ruxsat etilgan holat o'tishlari." },
            { term: "Reconciliation", meaning: "Provayder hisobotini o'z bazangiz bilan solishtirish." },
            { term: "Tokenizatsiya", meaning: "Karta o'rniga provayder bergan token bilan ishlash." },
            { term: "Minor units", meaning: "Summani eng kichik birlikda butun son sifatida saqlash." },
          ],
          mistakes: [
            { wrong: "Frontend'dan kelgan success=true ga ishonish", why: "URL'ni qo'lda ochib, to'lovsiz buyurtma tasdiqlanadi." },
            { wrong: "Provayder summasini tekshirmaslik", why: "Kam summa to'lab, katta buyurtmani tasdiqlatish mumkin." },
            { wrong: "Takroriy PerformTransaction'da xato qaytarish", why: "Provayder qayta urinadi va holat chalkashadi. Idempotent javob bering." },
          ],
          realWorld: [
            "Ish e'lonidagi \"to'lov tizimlari va tashqi servislarni integratsiya qilish\" katta ustunlik sifatida ko'rsatilgan.",
            "Obuna (subscription) to'lovlari uchun takroriy yechish va muvaffaqiyatsiz to'lovni qayta urinish (dunning) logikasi kerak.",
            "Moliya bo'limi uchun to'lovlar eksporti va solishtirish hisobotlari alohida servisda yuritiladi.",
          ],
          challenge: {
            prompt: "paymentTransition(state, event) funksiyasini yozing. Ruxsat etilgan o'tishlar: created + \"submit\" → pending; pending + \"succeed\" → paid; pending + \"fail\" → failed; created yoki pending + \"cancel\" → cancelled; paid + \"refund\" → refunded. Bir xil natijaga olib keladigan takroriy event (masalan paid + \"succeed\") idempotent: holat o'zgarmaydi, { state, changed: false }. Boshqa barcha o'tishlar { error: \"invalid_transition\", state } qaytaradi. Muvaffaqiyatli o'tish { state: yangi, changed: true }.",
            starter: `function paymentTransition(state, event) {
  // Yechimingiz
}`,
            solution: `function paymentTransition(state, event) {
  const rules = {
    created: { submit: "pending", cancel: "cancelled" },
    pending: { succeed: "paid", fail: "failed", cancel: "cancelled" },
    paid: { refund: "refunded" },
  };
  const target = { submit: "pending", succeed: "paid", fail: "failed", cancel: "cancelled", refund: "refunded" }[event];
  const next = rules[state] && rules[state][event];
  if (next) return { state: next, changed: true };
  if (target === state) return { state, changed: false };
  return { error: "invalid_transition", state };
}`,
            tests: [
              { call: `paymentTransition("pending", "succeed")`, expected: { state: "paid", changed: true } },
              { call: `paymentTransition("paid", "succeed")`, expected: { state: "paid", changed: false } },
              { call: `paymentTransition("failed", "succeed")`, expected: { error: "invalid_transition", state: "failed" } },
              { call: `paymentTransition("paid", "refund")`, expected: { state: "refunded", changed: true } },
              { call: `paymentTransition("refunded", "cancel")`, expected: { error: "invalid_transition", state: "refunded" } },
            ],
          },
          quiz: [
            {
              question: "Buyurtma qachon \"paid\" bo'ladi?",
              options: ["Frontend success sahifasi ochilganda", "Imzosi va summasi tekshirilgan provayder callback'idan keyin", "Foydalanuvchi tugmani bosganda", "Darhol"],
              answerIndex: 1,
              explanation: "Faqat serverdan-serverga tasdiqlangan ma'lumotga ishoniladi.",
            },
            {
              question: "Reconciliation nima uchun kerak?",
              options: ["Tezlik uchun", "Yo'qolgan yoki mos kelmagan to'lovlarni topish uchun", "Dizayn uchun", "Kesh uchun"],
              answerIndex: 1,
              explanation: "Webhook'lar yo'qolishi mumkin, solishtirish ularni aniqlaydi.",
            },
            {
              question: "Karta raqami serveringizda saqlanishi kerakmi?",
              options: ["Ha, shifrlangan holda", "Yo'q, tokenizatsiya ishlatiladi", "Faqat oxirgi 4 raqam emas, to'liq", "Logda"],
              answerIndex: 1,
              explanation: "Karta ma'lumotlari provayderda qoladi, siz faqat token bilan ishlaysiz.",
            },
          ],
        },
      ],
    },
  ],
});

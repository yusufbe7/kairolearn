import { defineCourse } from "./define";

export const NESTJS = defineCourse({
  slug: "nestjs",
  title: "NestJS: arxitektura va amaliyot",
  subtitle: "Modul, DI, DTO, guard, interceptor va filter — enterprise backend'ning kundalik vositalari.",
  difficulty: "intermediate",
  hours: 70,
  projectCount: 2,
  tags: ["NestJS", "DI", "Architecture"],
  resources: [
    { label: "NestJS rasmiy hujjatlari", url: "https://docs.nestjs.com/" },
    { label: "NestJS — Request lifecycle", url: "https://docs.nestjs.com/faq/request-lifecycle" },
    { label: "class-validator", url: "https://github.com/typestack/class-validator" },
  ],
  sections: [
    {
      title: "Poydevor",
      difficulty: "intermediate",
      lessons: [
        {
          title: "Modul, controller va provider",
          minutes: 18,
          kind: "theory",
          hook: "NestJS katta jamoada ham kod bir xil ko'rinishini ta'minlaydi. Uning uch g'ishti: modul, controller va provider.",
          theory: [
            {
              heading: "Nima uchun NestJS",
              body: [
                "Express juda erkin: har bir jamoa papkalarni, xatolarni va validatsiyani o'zicha tashkil qiladi. NestJS esa Angular'dan ilhomlangan **qat'iy tuzilma** beradi: modullar, dependency injection, dekoratorlar. Natijada yangi dasturchi istalgan NestJS loyihasida tezda yo'l topadi.",
                "Ichkarida NestJS baribir Express (yoki Fastify) ustida ishlaydi. Shuning uchun HTTP va Node.js bilimlari to'liq kerak bo'ladi.",
              ],
            },
            {
              heading: "Uch asosiy qism",
              body: [
                "**Controller** — HTTP qatlami: marshrutni qabul qiladi, parametrlarni oladi va service'ni chaqiradi. Unda biznes mantiq bo'lmaydi. **Provider** (odatda service) — biznes mantiq va ma'lumot bilan ishlash. U `@Injectable()` bilan belgilanadi va DI orqali boshqa joylarga beriladi.",
                "**Modul** (`@Module`) — bitta domenni (users, orders) birlashtiradi: uning controller'lari, provider'lari, import qiladigan boshqa modullar va tashqariga beradigan (`exports`) provider'lar. Ilova — modullar daraxti, ildizida `AppModule`.",
              ],
            },
            {
              heading: "Modullar orasidagi bog'lanish",
              body: [
                "Modul provider'i sukut bo'yicha **yopiq**: boshqa modul uni ishlatishi uchun u `exports` ro'yxatida bo'lishi va iste'molchi modul uni `imports` qilishi kerak. Bu chegaralar domenlar orasidagi tasodifiy bog'liqlikni kamaytiradi.",
                "Ikki modul bir-birini import qilsa (circular dependency), bu odatda dizayn muammosi belgisi. `forwardRef` vaqtincha yechim, to'g'ri yo'l esa umumiy qismni uchinchi modulga chiqarish yoki event orqali bog'lash.",
              ],
            },
          ],
          samples: [
            {
              label: "Users moduli",
              language: "typescript",
              code: `@Injectable()
export class UsersService {
  private users = new Map<string, User>();
  findOne(id: string) {
    const user = this.users.get(id);
    if (!user) throw new NotFoundException("Foydalanuvchi topilmadi");
    return user;
  }
}

@Controller("users")
export class UsersController {
  constructor(private readonly users: UsersService) {}   // DI

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.users.findOne(id);
  }
}

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],     // boshqa modullar ishlata oladi
})
export class UsersModule {}`,
            },
            {
              label: "Boshqa modulda ishlatish",
              language: "typescript",
              code: `@Module({
  imports: [UsersModule],          // UsersService endi bu yerda mavjud
  providers: [OrdersService],
  controllers: [OrdersController],
})
export class OrdersModule {}`,
            },
          ],
          keyConcepts: [
            { term: "@Controller", meaning: "HTTP marshrutlarini qabul qiluvchi klass." },
            { term: "@Injectable", meaning: "DI konteyneri boshqaradigan provider." },
            { term: "@Module", meaning: "Domen qismlarini birlashtiruvchi va chegarasini belgilovchi birlik." },
            { term: "exports", meaning: "Moduldan tashqariga ochiladigan provider'lar ro'yxati." },
          ],
          mistakes: [
            { wrong: "Biznes mantiqni controller'da yozish", why: "Uni test qilish va boshqa joyda (cron, queue) qayta ishlatish qiyin bo'ladi." },
            { wrong: "Hamma narsani AppModule'ga tiqish", why: "Domen chegaralari yo'qoladi va ilova katta, chalkash bo'lib qoladi." },
            { wrong: "Circular import'ni forwardRef bilan doimiy yopish", why: "Bu dizayndagi muammoni yashiradi. Umumiy qismni ajrating." },
          ],
          realWorld: [
            "Enterprise loyihalarda har bir bounded context alohida modul, keyinchalik zarur bo'lsa mikroservisga ajratiladi.",
            "`nest g resource orders` buyrug'i modul, controller, service va DTO'larni bir zumda yaratadi.",
            "Ish e'lonidagi \"arxitektura standartlari\" ko'pincha NestJS modul tuzilmasi va nomlash qoidalarini anglatadi.",
          ],
          challenge: {
            prompt: "moduleInitOrder(modules) funksiyasini yozing. modules — { nomi: [import qilinadigan modullar] } obyekti. Modullarni shunday tartibda qaytaringki, har bir modul o'zi import qiladigan modullardan keyin kelsin (topologik tartib). Bir xil darajadagilar obyekt kalitlari tartibida. Circular bog'liqlik bo'lsa Error tashlang.",
            starter: `function moduleInitOrder(modules) {
  // Yechimingiz
}`,
            solution: `function moduleInitOrder(modules) {
  const order = [];
  const state = {};
  function visit(name) {
    if (state[name] === "done") return;
    if (state[name] === "visiting") throw new Error("Circular: " + name);
    state[name] = "visiting";
    for (const dep of modules[name] || []) visit(dep);
    state[name] = "done";
    order.push(name);
  }
  Object.keys(modules).forEach(visit);
  return order;
}`,
            tests: [
              { call: `moduleInitOrder({ AppModule: ["UsersModule", "OrdersModule"], OrdersModule: ["UsersModule"], UsersModule: [] })`, expected: ["UsersModule", "OrdersModule", "AppModule"] },
              { call: `moduleInitOrder({ A: [], B: [] })`, expected: ["A", "B"] },
              { call: `(() => { try { moduleInitOrder({ A: ["B"], B: ["A"] }); return "xato yo'q"; } catch (e) { return "circular"; } })()`, expected: "circular" },
            ],
          },
          quiz: [
            {
              question: "Biznes mantiq qayerda yoziladi?",
              options: ["Controller", "Service (provider)", "Module", "main.ts"],
              answerIndex: 1,
              explanation: "Controller faqat HTTP bilan ishlaydi, mantiq esa service'da bo'lib, test qilish oson bo'ladi.",
            },
            {
              question: "OrdersModule UsersService'ni ishlatishi uchun nima kerak?",
              options: ["Hech narsa", "UsersModule uni exports qiladi va OrdersModule UsersModule'ni imports qiladi", "new UsersService()", "Global o'zgaruvchi"],
              answerIndex: 1,
              explanation: "Provider'lar sukut bo'yicha modul ichida yopiq.",
            },
            {
              question: "Circular dependency odatda nimani bildiradi?",
              options: ["Hammasi yaxshi", "Domen chegaralari noto'g'ri ajratilgan", "NestJS xatosi", "Tezlik muammosi"],
              answerIndex: 1,
              explanation: "Ikki modul bir-biriga bog'liq bo'lsa, umumiy qismni ajratish yoki event ishlatish kerak.",
            },
          ],
        },
        {
          title: "Dependency Injection qanday ishlaydi",
          minutes: 18,
          kind: "practice",
          hook: "DI tufayli service'ni test qilishda haqiqiy baza o'rniga soxta repository berasiz. Bu NestJS'ning eng kuchli tomoni.",
          theory: [
            {
              heading: "Muammo: new bilan bog'langan kod",
              body: [
                "Agar `OrdersService` ichida `new PaymentsClient()` yozsangiz, service shu klassga **qattiq bog'lanadi**. Testda haqiqiy to'lov API'si chaqiriladi, boshqa provayderga o'tish uchun esa kodni o'zgartirish kerak.",
                "**Dependency Injection**: klass o'ziga kerakli narsalarni o'zi yaratmaydi, ularni tashqaridan (konstruktor orqali) oladi. Kim beradi? NestJS'ning **IoC konteyneri**: u qaysi klassga nima kerakligini konstruktor turlaridan biladi va hammasini to'g'ri tartibda yaratadi.",
              ],
            },
            {
              heading: "Token va provider turlari",
              body: [
                "Konteyner provider'larni **token** bo'yicha topadi. Odatda token — klassning o'zi. Lekin interfeys runtime'da yo'q, shuning uchun interfeys uchun string yoki Symbol token ishlatiladi va `@Inject(TOKEN)` bilan olinadi.",
                "Provider turlari: `useClass` (klass), `useValue` (tayyor qiymat, masalan config yoki mock), `useFactory` (funksiya, boshqa provider'larga bog'liq bo'lishi mumkin, async ham bo'ladi), `useExisting` (alias).",
              ],
            },
            {
              heading: "Scope",
              body: [
                "Sukut bo'yicha provider **singleton**: butun ilova uchun bitta nusxa. Bu tez va xotirani tejaydi, shuning uchun provider ichida so'rovga xos holat (joriy foydalanuvchi) saqlanmaydi.",
                "`Scope.REQUEST` har so'rov uchun yangi nusxa yaratadi, lekin sekinroq va bog'liq zanjirga ham tarqaladi. So'rov konteksti uchun odatda `AsyncLocalStorage` (masalan `nestjs-cls`) afzal.",
              ],
            },
          ],
          samples: [
            {
              label: "Interfeys uchun token",
              language: "typescript",
              code: `export interface PaymentGateway {
  charge(amount: number, cardToken: string): Promise<{ id: string }>;
}
export const PAYMENT_GATEWAY = Symbol("PAYMENT_GATEWAY");

@Module({
  providers: [
    OrdersService,
    { provide: PAYMENT_GATEWAY, useClass: PaymeGateway },
  ],
})
export class OrdersModule {}

@Injectable()
export class OrdersService {
  constructor(@Inject(PAYMENT_GATEWAY) private readonly payments: PaymentGateway) {}
}`,
            },
            {
              label: "useFactory va testda useValue",
              language: "typescript",
              code: `{
  provide: "REDIS",
  inject: [ConfigService],
  useFactory: (config: ConfigService) => new Redis(config.getOrThrow("REDIS_URL")),
}

// Testda haqiqiy to'lov o'rniga soxta gateway
const moduleRef = await Test.createTestingModule({
  providers: [
    OrdersService,
    { provide: PAYMENT_GATEWAY, useValue: { charge: jest.fn().mockResolvedValue({ id: "tx_1" }) } },
  ],
}).compile();`,
            },
          ],
          keyConcepts: [
            { term: "IoC container", meaning: "Obyektlarni yaratib, bog'liqliklarni avtomatik ulaydigan mexanizm." },
            { term: "Injection token", meaning: "Provider'ni topish kaliti: klass, string yoki Symbol." },
            { term: "useFactory", meaning: "Provider'ni funksiya orqali (async ham) yaratish." },
            { term: "Singleton scope", meaning: "Ilova bo'yicha bitta nusxa. NestJS'da sukut bo'yicha." },
          ],
          mistakes: [
            { wrong: "Service ichida new SomeClient()", why: "Qattiq bog'liqlik: testda almashtirib bo'lmaydi." },
            { wrong: "Singleton service'da this.currentUser saqlash", why: "Parallel so'rovlar bir-birining foydalanuvchisini ko'rib qoladi." },
            { wrong: "Interfeysni token sifatida ishlatishga urinish", why: "Interfeys runtime'da yo'q. Symbol yoki string token kerak." },
          ],
          realWorld: [
            "To'lov provayderini (Payme → Click) almashtirish faqat modul konfiguratsiyasidagi bitta qatorni o'zgartiradi.",
            "Unit testlarda barcha tashqi servislar useValue bilan mock qilinadi.",
            "Konfiguratsiyaga bog'liq klientlar (Redis, S3, Kafka) useFactory orqali yaratiladi.",
          ],
          challenge: {
            prompt: "Kichik DI konteyner yozing: resolve(providers, token). providers — { token: { deps: [tokenlar], factory: (...deps) => qiymat } }. resolve kerakli bog'liqliklarni rekursiv yaratib, factory natijasini qaytarsin. Har bir provider faqat bir marta yaratilsin (singleton): bitta resolve chaqiruvi ichida bir xil token ikki marta so'ralsa, xuddi o'sha obyekt qaytsin. Provider topilmasa Error tashlang.",
            starter: `function resolve(providers, token) {
  // Yechimingiz
}`,
            solution: `function resolve(providers, token, cache = new Map()) {
  if (cache.has(token)) return cache.get(token);
  const p = providers[token];
  if (!p) throw new Error("Provider topilmadi: " + token);
  const deps = (p.deps || []).map((d) => resolve(providers, d, cache));
  const value = p.factory(...deps);
  cache.set(token, value);
  return value;
}`,
            tests: [
              { call: `resolve({ Config: { factory: () => ({ url: "redis://x" }) }, Redis: { deps: ["Config"], factory: (c) => "client:" + c.url } }, "Redis")`, expected: "client:redis://x" },
              { call: `(() => { let n = 0; const p = { Db: { factory: () => ({ id: ++n }) }, A: { deps: ["Db"], factory: (d) => d }, B: { deps: ["Db", "A"], factory: (d, a) => d === a } }; return resolve(p, "B"); })()`, expected: true },
              { call: `(() => { try { resolve({}, "X"); return "yo'q"; } catch (e) { return "topilmadi"; } })()`, expected: "topilmadi" },
            ],
          },
          quiz: [
            {
              question: "DI'ning asosiy foydasi nima?",
              options: ["Kod qisqaradi", "Bog'liqliklarni tashqaridan almashtirish mumkin, test oson bo'ladi", "Tezlik oshadi", "Bazasiz ishlash"],
              answerIndex: 1,
              explanation: "Klass o'z bog'liqliklarini yaratmaydi, shuning uchun testda ularni soxtasi bilan almashtirish oson.",
            },
            {
              question: "Interfeys uchun provider qanday ro'yxatdan o'tkaziladi?",
              options: ["Interfeys nomi bilan", "Symbol/string token va @Inject bilan", "Mumkin emas", "export interface yetarli"],
              answerIndex: 1,
              explanation: "Interfeys kompilyatsiyadan keyin yo'qoladi, token esa runtime'da mavjud.",
            },
            {
              question: "NestJS provider'ining sukut bo'yicha scope'i?",
              options: ["Request", "Transient", "Singleton", "Session"],
              answerIndex: 2,
              explanation: "Bitta nusxa butun ilova uchun yaratiladi.",
            },
          ],
        },
      ],
    },
    {
      title: "So'rov oqimi",
      difficulty: "intermediate",
      lessons: [
        {
          title: "DTO va ValidationPipe",
          minutes: 16,
          kind: "practice",
          hook: "Har bir endpoint'ga kiradigan ma'lumot DTO orqali tekshiriladi. Bu ish e'lonidagi \"ma'lumotlarni validatsiya qilish\" talabining asosi.",
          theory: [
            {
              heading: "DTO — kirish shartnomasi",
              body: [
                "DTO (Data Transfer Object) — endpoint qabul qiladigan ma'lumot shakli. NestJS'da u **klass** bo'ladi (interfeys emas), chunki dekoratorlar runtime'da ishlashi uchun klass kerak.",
                "`class-validator` dekoratorlari (`@IsEmail`, `@Length`, `@IsInt`, `@Min`, `@IsEnum`, `@ValidateNested`) qoidalarni belgilaydi, `class-transformer` esa oddiy JSON'ni klass nusxasiga aylantiradi va turlarni o'zgartiradi.",
              ],
            },
            {
              heading: "Global ValidationPipe sozlamalari",
              body: [
                "`whitelist: true` — DTO'da yo'q maydonlarni olib tashlaydi. `forbidNonWhitelisted: true` — ortiqcha maydon bo'lsa 400 qaytaradi. `transform: true` — query'dagi `\"5\"`ni DTO'dagi `number` turiga o'giradi.",
                "Bu sozlamalar `main.ts`da bir marta yoqiladi va barcha endpoint'larga ta'sir qiladi. Shu tufayli birorta endpoint tekshiruvsiz qolib ketmaydi.",
              ],
            },
            {
              heading: "Kirish va chiqish DTO'lari",
              body: [
                "Kirish uchun `CreateUserDto`, `UpdateUserDto` (`PartialType` bilan), chiqish uchun esa alohida response DTO yoki `@Exclude()` bilan serializer. Bazadagi entity'ni to'g'ridan-to'g'ri qaytarish xavfli: `passwordHash` kabi maydonlar mijozga chiqib ketadi.",
                "Ichma-ich obyektlar `@ValidateNested()` va `@Type(() => AddressDto)` bilan tekshiriladi, aks holda ichki obyekt umuman tekshirilmaydi.",
              ],
            },
          ],
          samples: [
            {
              label: "DTO va ichma-ich validatsiya",
              language: "typescript",
              code: `export class AddressDto {
  @IsString() @Length(2, 80) city: string;
  @IsString() street: string;
}

export class CreateOrderDto {
  @IsUUID() productId: string;

  @IsInt() @Min(1) @Max(100)
  quantity: number;

  @IsEnum(["card", "cash"]) paymentMethod: "card" | "cash";

  @ValidateNested() @Type(() => AddressDto)
  address: AddressDto;

  @IsOptional() @IsString() @MaxLength(500)
  comment?: string;
}

export class UpdateOrderDto extends PartialType(CreateOrderDto) {}`,
            },
            {
              label: "main.ts",
              language: "typescript",
              code: `app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);`,
            },
          ],
          keyConcepts: [
            { term: "DTO", meaning: "Endpoint kirishi yoki chiqishi uchun ma'lumot shakli (klass)." },
            { term: "ValidationPipe", meaning: "DTO qoidalarini tekshiradigan va 400 qaytaradigan pipe." },
            { term: "transform", meaning: "Satr ko'rinishidagi qiymatlarni DTO turiga o'girish." },
            { term: "@ValidateNested", meaning: "Ichki obyektlarni ham tekshirish uchun majburiy dekorator." },
          ],
          mistakes: [
            { wrong: "DTO'ni interface qilib yozish", why: "Interfeys runtime'da yo'q, dekoratorlar ishlamaydi va validatsiya bo'lmaydi." },
            { wrong: "@ValidateNested'siz ichki obyekt", why: "Ichki obyekt tekshirilmaydi, istalgan narsa o'tib ketadi." },
            { wrong: "Entity'ni to'g'ridan-to'g'ri return qilish", why: "passwordHash, ichki flaglar mijozga chiqib ketishi mumkin." },
          ],
          realWorld: [
            "Code review'da har yangi endpoint uchun birinchi savol: \"DTO qayerda va qoidalari to'g'rimi?\"",
            "Swagger DTO'lardan hujjat yasaydi, shuning uchun DTO bir vaqtning o'zida validatsiya va hujjat vazifasini bajaradi.",
            "Query parametrlar uchun ham DTO yoziladi: `ListOrdersDto { page, limit, status }`.",
          ],
          challenge: {
            prompt: "validateDto(input, schema) funksiyasini yozing. schema — { maydon: { type: \"string\"|\"number\", required?: bool, min?: son, max?: son } }. string uchun min/max uzunlikni, number uchun qiymatni tekshiradi. Sxemada yo'q maydon bo'lsa — \"<maydon>: ruxsat etilmagan\" xatosi (forbidNonWhitelisted). Xatolar: \"<maydon>: majburiy\", \"<maydon>: tur noto'g'ri\", \"<maydon>: juda kichik\", \"<maydon>: juda katta\". Avval sxema maydonlari tartibida, keyin ortiqcha maydonlar. Xatolar massivini qaytaring (bo'sh bo'lsa hammasi to'g'ri).",
            starter: `function validateDto(input, schema) {
  // Yechimingiz
}`,
            solution: `function validateDto(input, schema) {
  const errors = [];
  for (const [key, rule] of Object.entries(schema)) {
    const v = input[key];
    if (v === undefined || v === null) {
      if (rule.required) errors.push(key + ": majburiy");
      continue;
    }
    if (typeof v !== rule.type) { errors.push(key + ": tur noto'g'ri"); continue; }
    const size = rule.type === "string" ? v.length : v;
    if (rule.min !== undefined && size < rule.min) errors.push(key + ": juda kichik");
    if (rule.max !== undefined && size > rule.max) errors.push(key + ": juda katta");
  }
  for (const key of Object.keys(input)) {
    if (!(key in schema)) errors.push(key + ": ruxsat etilmagan");
  }
  return errors;
}`,
            tests: [
              { call: `validateDto({ quantity: 2, comment: "tez" }, { quantity: { type: "number", required: true, min: 1, max: 100 }, comment: { type: "string", max: 500 } })`, expected: [] },
              { call: `validateDto({ quantity: 0, role: "admin" }, { quantity: { type: "number", required: true, min: 1 }, name: { type: "string", required: true } })`, expected: ["quantity: juda kichik", "name: majburiy", "role: ruxsat etilmagan"] },
              { call: `validateDto({ name: 5 }, { name: { type: "string", required: true } })`, expected: ["name: tur noto'g'ri"] },
            ],
          },
          quiz: [
            {
              question: "Nima uchun NestJS DTO klass bo'lishi kerak?",
              options: ["Chiroyli ko'rinishi uchun", "Dekoratorlar va validatsiya runtime'da ishlashi uchun", "Tezroq ishlaydi", "TypeScript talab qiladi"],
              answerIndex: 1,
              explanation: "Klass runtime'da mavjud, interfeys esa kompilyatsiyada o'chib ketadi.",
            },
            {
              question: "Query'dagi \"5\" ni number'ga o'girish uchun qaysi sozlama?",
              options: ["whitelist", "transform", "forbidUnknownValues", "skipMissingProperties"],
              answerIndex: 1,
              explanation: "transform: true class-transformer orqali turlarni o'giradi.",
            },
            {
              question: "Ichki address obyektini tekshirish uchun nima kerak?",
              options: ["Hech narsa", "@ValidateNested va @Type", "@IsObject yetarli", "@IsOptional"],
              answerIndex: 1,
              explanation: "Ikkalasisiz ichki obyekt klassga aylanmaydi va qoidalari ishlamaydi.",
            },
          ],
        },
        {
          title: "Request lifecycle: middleware, guard, interceptor, pipe",
          minutes: 20,
          kind: "theory",
          hook: "Autentifikatsiya qayerda, log qayerda, validatsiya qayerda? Javob — so'rov hayot siklini bilishda.",
          theory: [
            {
              heading: "So'rov yo'li",
              body: [
                "NestJS'da so'rov qat'iy tartibda o'tadi: **Middleware** → **Guard** → **Interceptor (oldin)** → **Pipe** → **Controller handler** → **Interceptor (keyin)** → javob. Xato bo'lsa, istalgan bosqichdan **Exception filter**'ga o'tadi.",
                "Har bir qismning o'z vazifasi bor va ularni aralashtirmaslik kodni tushunarli qiladi.",
              ],
            },
            {
              heading: "Har birining vazifasi",
              body: [
                "**Middleware** — Express darajasidagi umumiy ish: request id qo'shish, CORS, cookie parse. U qaysi handler chaqirilishini bilmaydi. **Guard** — \"bu so'rov davom etishi mumkinmi?\" savoliga `true/false` javob beradi: autentifikatsiya, rollar. U `ExecutionContext` orqali handler va uning metadata'sini (`@Roles('admin')`) ko'radi.",
                "**Interceptor** — handler'ni o'rab oladi (RxJS bilan): vaqtni o'lchash, log, javobni bir xil shaklga keltirish, kesh, timeout. **Pipe** — argumentlarni o'zgartirish va validatsiya (`ValidationPipe`, `ParseUUIDPipe`). **Filter** — xatoni HTTP javobga aylantirish.",
              ],
            },
            {
              heading: "Qo'llash darajalari",
              body: [
                "Har bir qism global (`app.useGlobal...` yoki `APP_GUARD` provider), controller (`@UseGuards` klassda) yoki metod darajasida qo'llanadi. Global darajada qo'llash xavfsizroq: yangi endpoint himoyasiz qolib ketmaydi, ochiq endpoint'lar esa `@Public()` dekoratori bilan aniq belgilanadi.",
                "Bir darajadagi bir nechta guard yoki interceptor ro'yxatdagi tartibda bajariladi.",
              ],
            },
          ],
          samples: [
            {
              label: "Rol guard'i",
              language: "typescript",
              code: `export const Roles = (...roles: string[]) => SetMetadata("roles", roles);

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>("roles", [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!required) return true;
    const { user } = ctx.switchToHttp().getRequest();
    return required.includes(user?.role);
  }
}

@Roles("admin")
@Delete(":id")
remove(@Param("id", ParseUUIDPipe) id: string) {}`,
            },
            {
              label: "Vaqtni o'lchaydigan interceptor",
              language: "typescript",
              code: `@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const start = Date.now();
    const req = ctx.switchToHttp().getRequest();
    return next.handle().pipe(
      tap(() => this.logger.log(\`\${req.method} \${req.url} \${Date.now() - start}ms\`)),
    );
  }
}`,
            },
          ],
          keyConcepts: [
            { term: "Middleware", meaning: "Handler'dan oldingi umumiy ishlov. Handler haqida bilmaydi." },
            { term: "Guard", meaning: "So'rovni o'tkazish yoki to'xtatish: auth, rollar." },
            { term: "Interceptor", meaning: "Handler atrofida: log, transform, kesh, timeout." },
            { term: "ExecutionContext", meaning: "Joriy handler, klass va request'ga kirish imkoni." },
          ],
          mistakes: [
            { wrong: "Rol tekshiruvini middleware'da yozish", why: "Middleware qaysi handler va uning @Roles metadata'sini bilmaydi. Guard ishlating." },
            { wrong: "Har bir controller'ga @UseGuards(AuthGuard) qo'lda qo'yish", why: "Bittasini unutish oson. Global guard + @Public() xavfsizroq." },
            { wrong: "Validatsiyani interceptor'da qilish", why: "Bu pipe'ning vazifasi. Vazifalar aralashsa, kod chalkashadi." },
          ],
          realWorld: [
            "JWT tekshiruvi global AuthGuard, rollar esa RolesGuard bilan amalga oshiriladi.",
            "Barcha javoblarni { data, meta } shakliga keltirish uchun TransformInterceptor yoziladi.",
            "Sekin tashqi chaqiruvlar uchun TimeoutInterceptor 5 soniyadan keyin 504 qaytaradi.",
          ],
          challenge: {
            prompt: "lifecycle(parts) funksiyasini yozing. parts — { middleware, guard, interceptor, pipe } boolean'lar obyekti. NestJS bajarilish tartibini qaytaring. Mavjud qismlar: \"middleware\", \"guard\", \"interceptor:before\", \"pipe\", \"handler\" (har doim bor), \"interceptor:after\". Agar guard: \"deny\" bo'lsa, ro'yxat \"guard\" dan keyin \"filter\" bilan tugaydi.",
            starter: `function lifecycle(parts) {
  // Yechimingiz
}`,
            solution: `function lifecycle(parts) {
  const out = [];
  if (parts.middleware) out.push("middleware");
  if (parts.guard) {
    out.push("guard");
    if (parts.guard === "deny") { out.push("filter"); return out; }
  }
  if (parts.interceptor) out.push("interceptor:before");
  if (parts.pipe) out.push("pipe");
  out.push("handler");
  if (parts.interceptor) out.push("interceptor:after");
  return out;
}`,
            tests: [
              { call: `lifecycle({ middleware: true, guard: true, interceptor: true, pipe: true })`, expected: ["middleware", "guard", "interceptor:before", "pipe", "handler", "interceptor:after"] },
              { call: `lifecycle({ guard: "deny", pipe: true })`, expected: ["guard", "filter"] },
              { call: `lifecycle({})`, expected: ["handler"] },
            ],
          },
          quiz: [
            {
              question: "Qaysi biri birinchi ishlaydi: guard yoki pipe?",
              options: ["Pipe", "Guard", "Bir vaqtda", "Tasodifiy"],
              answerIndex: 1,
              explanation: "Ruxsat bo'lmasa, ma'lumotni validatsiya qilishning ma'nosi yo'q. Guard avval ishlaydi.",
            },
            {
              question: "Javob vaqtini o'lchash uchun eng mos qism?",
              options: ["Guard", "Pipe", "Interceptor", "Filter"],
              answerIndex: 2,
              explanation: "Interceptor handler'dan oldin ham, keyin ham ishlaydi.",
            },
            {
              question: "@Roles('admin') metadata'sini kim o'qiydi?",
              options: ["Middleware", "Guard (Reflector orqali)", "Pipe", "Module"],
              answerIndex: 1,
              explanation: "Guard ExecutionContext va Reflector orqali handler metadata'siga kira oladi.",
            },
          ],
        },
        {
          title: "Exception filter va yagona xato formati",
          minutes: 14,
          kind: "practice",
          hook: "Global exception filter barcha xatolarni bitta formatga keltiradi va ichki tafsilotlarni mijozdan yashiradi.",
          theory: [
            {
              heading: "NestJS xatolarni qanday qayta ishlaydi",
              body: [
                "Handler ichida `throw new NotFoundException()` qilinsa, NestJS'ning ichki filtri uni `404` javobga aylantiradi. Kutilmagan xato (masalan `TypeError`) esa `500 Internal server error` bo'ladi.",
                "`HttpException` va uning avlodlari (`BadRequestException`, `ForbiddenException`...) — **kutilgan** xatolar. Qolganlari — **bug** yoki infratuzilma xatosi va ular albatta logga to'liq yozilishi kerak.",
              ],
            },
            {
              heading: "O'z filtringiz",
              body: [
                "`@Catch()` dekoratorli klass `ExceptionFilter`ni amalga oshiradi va `catch(exception, host)` metodida javobni o'zi shakllantiradi. Global filter barcha xatolarni Problem Details formatiga keltiradi va har biriga `requestId` qo'shadi.",
                "Domen xatolarini (masalan `InsufficientBalanceError`) service qatlamida HTTP'dan mustaqil yozish yaxshi amaliyot. Filter ularni kerakli status kodga xaritalaydi. Shunda service'ni HTTP'siz (cron, queue) ham ishlatish mumkin.",
              ],
            },
          ],
          samples: [
            {
              label: "Global filter",
              language: "typescript",
              code: `@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger("Exceptions");

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    const isHttp = exception instanceof HttpException;
    const status = isHttp ? exception.getStatus() : 500;

    if (status >= 500) {
      this.logger.error({ err: exception, requestId: req.id }, "Kutilmagan xato");
    }

    res.status(status).json({
      status,
      title: isHttp ? exception.message : "Internal Server Error",
      instance: req.url,
      requestId: req.id,
    });
  }
}`,
            },
            {
              label: "Domen xatosini xaritalash",
              language: "typescript",
              code: `export class InsufficientBalanceError extends Error {}

@Catch(InsufficientBalanceError)
export class DomainErrorFilter implements ExceptionFilter {
  catch(e: InsufficientBalanceError, host: ArgumentsHost) {
    host.switchToHttp().getResponse().status(409).json({
      status: 409,
      title: "Balans yetarli emas",
    });
  }
}`,
            },
          ],
          keyConcepts: [
            { term: "HttpException", meaning: "Status kodli, kutilgan xato. Mijozga xabari ko'rsatiladi." },
            { term: "@Catch()", meaning: "Filter qaysi xatolarni ushlashini belgilaydi. Bo'sh — hammasi." },
            { term: "Domen xatosi", meaning: "HTTP'dan mustaqil biznes xato, filter uni statusga aylantiradi." },
            { term: "requestId", meaning: "Xatoni logda topish uchun mijozga beriladigan identifikator." },
          ],
          mistakes: [
            { wrong: "Service'da HttpException tashlash", why: "Service HTTP'ga bog'lanib qoladi va queue/cron'da noqulay bo'ladi." },
            { wrong: "500 xatoni logga yozmaslik", why: "Bug haqida hech kim bilmaydi. 5xx har doim to'liq stack bilan loglanadi." },
            { wrong: "exception.message'ni 500 da mijozga chiqarish", why: "SQL yoki ichki ma'lumot oshkor bo'lishi mumkin." },
          ],
          realWorld: [
            "Sentry integratsiyasi aynan global filter ichida 5xx xatolarni yuborish orqali qilinadi.",
            "Mobil ilova bitta xato formatiga tayanib, barcha xabarlarni bir xil ko'rsatadi.",
            "Prisma'ning P2002 (unique) xatosi filter'da 409 Conflict'ga aylantiriladi.",
          ],
          challenge: {
            prompt: "mapException(err) funksiyasini yozing. err.status bo'lsa (HttpException) — { status: err.status, body: { message: err.message }, log: false }. err.code === \"P2002\" (Prisma unique) — { status: 409, body: { message: \"Bunday yozuv allaqachon mavjud\" }, log: false }. Qolgan barcha holatlar — { status: 500, body: { message: \"Ichki xato\" }, log: true }.",
            starter: `function mapException(err) {
  // Yechimingiz
}`,
            solution: `function mapException(err) {
  if (err && typeof err.status === "number") {
    return { status: err.status, body: { message: err.message }, log: false };
  }
  if (err && err.code === "P2002") {
    return { status: 409, body: { message: "Bunday yozuv allaqachon mavjud" }, log: false };
  }
  return { status: 500, body: { message: "Ichki xato" }, log: true };
}`,
            tests: [
              { call: `mapException({ status: 404, message: "Topilmadi" })`, expected: { status: 404, body: { message: "Topilmadi" }, log: false } },
              { call: `mapException({ code: "P2002", message: "Unique constraint failed on email" })`, expected: { status: 409, body: { message: "Bunday yozuv allaqachon mavjud" }, log: false } },
              { call: `mapException(new TypeError("x is undefined"))`, expected: { status: 500, body: { message: "Ichki xato" }, log: true } },
            ],
          },
          quiz: [
            {
              question: "Qaysi xatolar albatta logga to'liq yoziladi?",
              options: ["404", "400", "5xx", "Hech qaysi"],
              answerIndex: 2,
              explanation: "5xx — serverdagi muammo yoki bug, uni tekshirish uchun to'liq stack kerak.",
            },
            {
              question: "Domen xatosini HTTP'dan mustaqil qilishning foydasi?",
              options: ["Tezlik", "Service'ni queue va cron'da ham ishlatish mumkin", "Kamroq kod", "Swagger uchun"],
              answerIndex: 1,
              explanation: "Service HTTP kontekstiga bog'liq bo'lmaydi.",
            },
            {
              question: "@Catch() bo'sh bo'lsa?",
              options: ["Hech narsani ushlamaydi", "Barcha xatolarni ushlaydi", "Faqat HttpException", "Xato beradi"],
              answerIndex: 1,
              explanation: "Argumentsiz @Catch() har qanday exception'ni ushlaydi.",
            },
          ],
        },
      ],
    },
    {
      title: "Production tuzilma",
      difficulty: "advanced",
      lessons: [
        {
          title: "Konfiguratsiya va environment",
          minutes: 13,
          kind: "practice",
          hook: "Production'da DATABASE_URL yo'qligini so'rov kelganda emas, server ishga tushayotganda bilish kerak.",
          theory: [
            {
              heading: "12-factor: config muhitda",
              body: [
                "Kod barcha muhitlarda (local, staging, production) bir xil bo'ladi, farq faqat **environment o'zgaruvchilarda**: baza manzili, kalitlar, portlar. Secret'lar hech qachon kodga yoki git'ga yozilmaydi.",
                "`.env.example` faylida barcha kerakli o'zgaruvchilar nomi (qiymatsiz) saqlanadi, haqiqiy `.env` esa `.gitignore`da bo'ladi.",
              ],
            },
            {
              heading: "ConfigModule va validatsiya",
              body: [
                "`@nestjs/config` `.env`ni o'qiydi va `ConfigService` orqali beradi. `validationSchema` (Joi) yoki `validate` funksiyasi (zod/class-validator) bilan ishga tushishda barcha qiymatlar tekshiriladi. Biror muhim o'zgaruvchi yo'q bo'lsa, ilova **darhol to'xtaydi** (fail fast).",
                "Env qiymatlari har doim **string**. `PORT=3000` raqamga, `ENABLE_X=false` boolean'ga aniq o'giriladi. `Boolean(\"false\")` `true` qaytarishini unutmang.",
              ],
            },
          ],
          samples: [
            {
              label: "Validatsiyali config",
              language: "typescript",
              code: `const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  REDIS_URL: z.string().url(),
});

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (env) => EnvSchema.parse(env),   // xato bo'lsa ilova ishga tushmaydi
    }),
  ],
})
export class AppModule {}`,
            },
            {
              label: ".env.example",
              language: "bash",
              code: `NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:pass@localhost:5432/repoly
JWT_SECRET=
REDIS_URL=redis://localhost:6379`,
            },
          ],
          keyConcepts: [
            { term: "12-factor app", meaning: "Zamonaviy servislar uchun qoidalar to'plami. Config — muhitda." },
            { term: "Fail fast", meaning: "Noto'g'ri config bilan ilova umuman ishga tushmasligi." },
            { term: ".env.example", meaning: "Kerakli o'zgaruvchilar ro'yxati, qiymatsiz. Git'da saqlanadi." },
            { term: "Secret manager", meaning: "Vault, AWS Secrets Manager: production secret'lari uchun." },
          ],
          mistakes: [
            { wrong: ".env faylini git'ga commit qilish", why: "Kalitlar tarixda abadiy qoladi. Darhol almashtirish kerak bo'ladi." },
            { wrong: "process.env.X ni kod bo'ylab to'g'ridan-to'g'ri o'qish", why: "Tekshiruv yo'q, tur yo'q, xato kech chiqadi. ConfigService orqali o'qing." },
            { wrong: "Boolean(process.env.FLAG)", why: "\"false\" satri ham true bo'ladi. Aniq solishtiring: === \"true\"." },
          ],
          realWorld: [
            "Kubernetes'da config ConfigMap, secret'lar esa Secret obyekti orqali beriladi.",
            "CI'da test muhiti uchun alohida env qiymatlari beriladi.",
            "Feature flag'lar ham env yoki maxsus servis (Unleash, LaunchDarkly) orqali boshqariladi.",
          ],
          challenge: {
            prompt: "loadConfig(env) funksiyasini yozing. DATABASE_URL va JWT_SECRET majburiy (JWT_SECRET kamida 32 belgi). PORT raqamga o'giriladi (yo'q bo'lsa 3000, raqam bo'lmasa xato). DEBUG faqat \"true\" bo'lsa true. Muvaffaqiyatda { ok: true, config: { port, databaseUrl, jwtSecret, debug } }, xatoda { ok: false, errors: [o'zgaruvchi nomlari] } qaytaring (tartib: DATABASE_URL, JWT_SECRET, PORT).",
            starter: `function loadConfig(env) {
  // Yechimingiz
}`,
            solution: `function loadConfig(env) {
  const errors = [];
  if (!env.DATABASE_URL) errors.push("DATABASE_URL");
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) errors.push("JWT_SECRET");
  const port = env.PORT === undefined ? 3000 : Number(env.PORT);
  if (!Number.isInteger(port)) errors.push("PORT");
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    config: { port, databaseUrl: env.DATABASE_URL, jwtSecret: env.JWT_SECRET, debug: env.DEBUG === "true" },
  };
}`,
            tests: [
              { call: `loadConfig({ DATABASE_URL: "postgres://x", JWT_SECRET: "a".repeat(32), PORT: "8080", DEBUG: "false" })`, expected: { ok: true, config: { port: 8080, databaseUrl: "postgres://x", jwtSecret: "a".repeat(32), debug: false } } },
              { call: `loadConfig({ JWT_SECRET: "short", PORT: "abc" })`, expected: { ok: false, errors: ["DATABASE_URL", "JWT_SECRET", "PORT"] } },
              { call: `loadConfig({ DATABASE_URL: "postgres://x", JWT_SECRET: "b".repeat(40) }).config.port`, expected: 3000 },
            ],
          },
          quiz: [
            {
              question: "Config xatosi qachon aniqlanishi kerak?",
              options: ["Birinchi so'rovda", "Ilova ishga tushayotganda", "Hech qachon", "Testda"],
              answerIndex: 1,
              explanation: "Fail fast: noto'g'ri config bilan server umuman ishga tushmasin.",
            },
            {
              question: "Boolean(\"false\") nima qaytaradi?",
              options: ["false", "true", "undefined", "Xato"],
              answerIndex: 1,
              explanation: "Bo'sh bo'lmagan har qanday satr true. Env'larni aniq solishtiring.",
            },
            {
              question: "Git'da qaysi fayl saqlanadi?",
              options: [".env", ".env.production", ".env.example", "Hech biri"],
              answerIndex: 2,
              explanation: ".env.example faqat nomlarni saqlaydi, qiymatlarni emas.",
            },
          ],
        },
        {
          title: "Qatlamli arxitektura: controller → service → repository",
          minutes: 18,
          kind: "practice",
          hook: "Qatlamlarga ajratilgan kod bazani almashtirishga, testlashga va jamoada birga ishlashga tayyor bo'ladi.",
          theory: [
            {
              heading: "Uch qatlam",
              body: [
                "**Controller** — HTTP: parametrlar, DTO, status kod. **Service** — biznes qoidalar: \"buyurtma faqat omborda mahsulot bo'lsa yaratiladi\". **Repository** — ma'lumot bilan ishlash: SQL, Prisma, TypeORM. Har qatlam faqat pastdagisini biladi.",
                "Bu ajratish tufayli service'ni bazasiz, soxta repository bilan test qilish mumkin, bazani (TypeORM → Prisma) almashtirish esa faqat repository qatlamiga ta'sir qiladi.",
              ],
            },
            {
              heading: "Service qanday yoziladi",
              body: [
                "Service metodi bitta biznes amalni ifodalaydi: `register`, `placeOrder`, `refund`. U kirishni qabul qiladi, qoidalarni tekshiradi, repository'ni chaqiradi va natija qaytaradi. HTTP obyektlari (`req`, `res`) service'ga kirmaydi.",
                "Bir nechta yozuvni birga o'zgartiradigan amallar (pul o'tkazish) **tranzaksiya** ichida bajariladi. Tranzaksiya chegarasi odatda service metodi bilan mos keladi.",
              ],
            },
          ],
          samples: [
            {
              label: "Service + repository",
              language: "typescript",
              code: `export interface UsersRepository {
  findByEmail(email: string): Promise<User | null>;
  create(data: { email: string; passwordHash: string }): Promise<User>;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(USERS_REPO) private readonly users: UsersRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async register(email: string, password: string) {
    const normalized = email.trim().toLowerCase();
    if (await this.users.findByEmail(normalized)) {
      throw new EmailTakenError(normalized);
    }
    const passwordHash = await this.hasher.hash(password);
    const user = await this.users.create({ email: normalized, passwordHash });
    return { id: user.id, email: user.email };   // hash tashqariga chiqmaydi
  }
}`,
            },
            {
              label: "Prisma repository",
              language: "typescript",
              code: `@Injectable()
export class PrismaUsersRepository implements UsersRepository {
  constructor(private readonly prisma: PrismaService) {}
  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }
  create(data: { email: string; passwordHash: string }) {
    return this.prisma.user.create({ data });
  }
}`,
            },
          ],
          keyConcepts: [
            { term: "Separation of concerns", meaning: "Har qatlamning bitta aniq vazifasi bor." },
            { term: "Repository", meaning: "Ma'lumot manbasini yashiruvchi qatlam." },
            { term: "Use case", meaning: "Bitta biznes amal: register, placeOrder." },
            { term: "Fake", meaning: "Testda haqiqiy repository o'rniga ishlatiladigan xotiradagi soddalashtirilgan versiya." },
          ],
          mistakes: [
            { wrong: "Controller'dan to'g'ridan-to'g'ri prisma chaqirish", why: "Biznes qoidalar tarqalib ketadi va takrorlanadi." },
            { wrong: "Service'ga req obyektini uzatish", why: "Service HTTP'ga bog'lanib qoladi. Kerakli qiymatlarnigina bering." },
            { wrong: "Repository'da biznes qoidalar yozish", why: "Repository faqat ma'lumot olish/yozish bilan shug'ullanadi." },
          ],
          realWorld: [
            "Enterprise loyihalarda Clean Architecture yoki Hexagonal arxitektura shu g'oyaning kengaytirilgan shakli.",
            "Code review'da \"bu mantiq qaysi qatlamga tegishli?\" savoli eng ko'p beriladigan savollardan biri.",
            "Bitta service'ni ham REST controller, ham Kafka consumer, ham cron job chaqiradi.",
          ],
          challenge: {
            prompt: "createAuthService(repo) funksiyasini yozing. U { register(email, password) } obyektini qaytarsin. register: email'ni trim va kichik harf qiladi; parol 8 belgidan qisqa bo'lsa Error(\"weak_password\"); repo.findByEmail(email) topsa Error(\"email_taken\"); aks holda repo.create({ email, passwordHash: \"hash:\" + password }) chaqirib, { id, email } qaytaradi. repo metodlari sinxron.",
            starter: `function createAuthService(repo) {
  // Yechimingiz
}`,
            solution: `function createAuthService(repo) {
  return {
    register(email, password) {
      const normalized = email.trim().toLowerCase();
      if (password.length < 8) throw new Error("weak_password");
      if (repo.findByEmail(normalized)) throw new Error("email_taken");
      const user = repo.create({ email: normalized, passwordHash: "hash:" + password });
      return { id: user.id, email: user.email };
    },
  };
}`,
            tests: [
              { call: `(() => { const db = []; const repo = { findByEmail: (e) => db.find((u) => u.email === e) || null, create: (d) => { const u = { id: db.length + 1, ...d }; db.push(u); return u; } }; return createAuthService(repo).register(" Ali@Mail.uz ", "12345678"); })()`, expected: { id: 1, email: "ali@mail.uz" } },
              { call: `(() => { const repo = { findByEmail: () => ({ id: 1 }), create: () => null }; try { createAuthService(repo).register("a@b.uz", "12345678"); return "ok"; } catch (e) { return e.message; } })()`, expected: "email_taken" },
              { call: `(() => { const repo = { findByEmail: () => null, create: () => null }; try { createAuthService(repo).register("a@b.uz", "123"); return "ok"; } catch (e) { return e.message; } })()`, expected: "weak_password" },
            ],
          },
          quiz: [
            {
              question: "\"Omborda bo'lmasa buyurtma yaratilmaydi\" qoidasi qayerda yoziladi?",
              options: ["Controller", "Service", "Repository", "DTO"],
              answerIndex: 1,
              explanation: "Bu biznes qoida, u service qatlamiga tegishli.",
            },
            {
              question: "Repository qatlamining foydasi?",
              options: ["Kod tezlashadi", "Ma'lumot manbasini almashtirish va soxtasini berish oson", "Swagger generatsiya qiladi", "Validatsiya qiladi"],
              answerIndex: 1,
              explanation: "Service faqat interfeysni biladi, implementatsiya almashtirilishi mumkin.",
            },
            {
              question: "Service metodi nimani qaytarmasligi kerak?",
              options: ["id", "passwordHash", "email", "createdAt"],
              answerIndex: 1,
              explanation: "Sezgir ma'lumot service chegarasidan tashqariga chiqmasligi kerak.",
            },
          ],
        },
      ],
    },
  ],
});

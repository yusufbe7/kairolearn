import { defineCourse } from "./define";

export const SECURITY = defineCourse({
  slug: "backend-security",
  title: "Xavfsizlik, JWT va OAuth 2.0",
  subtitle: "Parollar, tokenlar, OAuth, rollar va OWASP: ish e'lonida alohida ta'kidlangan mavzular.",
  difficulty: "intermediate",
  hours: 50,
  projectCount: 1,
  tags: ["Security", "JWT", "OAuth 2.0"],
  resources: [
    { label: "OWASP Top 10", url: "https://owasp.org/www-project-top-ten/" },
    { label: "OWASP Cheat Sheet Series", url: "https://cheatsheetseries.owasp.org/" },
    { label: "OAuth 2.0 Security Best Current Practice", url: "https://www.rfc-editor.org/rfc/rfc9700" },
  ],
  sections: [
    {
      title: "Autentifikatsiya",
      difficulty: "intermediate",
      lessons: [
        {
          title: "Parollarni xavfsiz saqlash",
          minutes: 15,
          kind: "theory",
          hook: "Baza o'g'irlanishi ehtimoli doim bor. Parollar to'g'ri hash qilingan bo'lsa, o'g'irlangan baza hujumchiga deyarli hech narsa bermaydi.",
          theory: [
            {
              heading: "Shifrlash emas, hash",
              body: [
                "Parol **hech qachon** ochiq yoki qaytariladigan shifrlangan holda saqlanmaydi. U bir tomonlama **hash** qilinadi: kirishda foydalanuvchi kiritgan parol qayta hash qilinadi va solishtiriladi.",
                "Oddiy `sha256(password)` yetarli emas: u juda tez, GPU sekundiga milliardlab variantni tekshiradi. Parollar uchun ataylab **sekin** algoritmlar ishlatiladi: **argon2id** (tavsiya etiladi) yoki **bcrypt** (cost 10–12).",
              ],
            },
            {
              heading: "Salt va pepper",
              body: [
                "**Salt** — har bir parol uchun tasodifiy qo'shimcha. U bir xil parollarning hash'ini har xil qiladi va oldindan hisoblangan jadvallarni (rainbow table) foydasiz qiladi. bcrypt va argon2 salt'ni avtomatik yaratadi va hash ichida saqlaydi.",
                "**Pepper** — barcha parollar uchun umumiy maxfiy kalit, bazada emas, secret manager'da saqlanadi. Baza o'g'irlansa ham pepper'siz hash'larni tekshirib bo'lmaydi.",
              ],
            },
            {
              heading: "Parol siyosati va login himoyasi",
              body: [
                "Zamonaviy tavsiya (NIST): kamida 8–12 belgi, uzun parollarga ruxsat, ma'lum sizib chiqqan parollar ro'yxatini tekshirish. Majburiy \"katta harf + belgi\" qoidalaridan ko'ra uzunlik muhimroq.",
                "Login endpoint'i rate limit bilan himoyalanadi, xato xabari esa bir xil bo'ladi: \"Email yoki parol noto'g'ri\". \"Bunday email yo'q\" deyish hujumchiga qaysi email'lar ro'yxatdan o'tganini aytadi.",
              ],
            },
          ],
          samples: [
            {
              label: "argon2 bilan hash va tekshirish",
              language: "typescript",
              code: `import * as argon2 from "argon2";

@Injectable()
export class PasswordHasher {
  hash(plain: string) {
    return argon2.hash(plain, { type: argon2.argon2id });
  }
  verify(hash: string, plain: string) {
    return argon2.verify(hash, plain);   // vaqt bo'yicha xavfsiz solishtirish
  }
}

async login(email: string, password: string) {
  const user = await this.users.findByEmail(email.toLowerCase());
  const ok = user && (await this.hasher.verify(user.passwordHash, password));
  if (!ok) throw new UnauthorizedException("Email yoki parol noto'g'ri");
  return this.tokens.issue(user);
}`,
            },
          ],
          keyConcepts: [
            { term: "Hash", meaning: "Bir tomonlama funksiya: natijadan asl qiymatni tiklab bo'lmaydi." },
            { term: "argon2id", meaning: "Parollar uchun tavsiya etilgan, xotira va vaqt talab qiluvchi algoritm." },
            { term: "Salt", meaning: "Har bir parolga qo'shiladigan tasodifiy qiymat." },
            { term: "User enumeration", meaning: "Xato xabarlari orqali mavjud foydalanuvchilarni aniqlash." },
          ],
          mistakes: [
            { wrong: "sha256(password) yoki md5", why: "Juda tez: o'g'irlangan bazadagi parollar soatlar ichida tanlanadi." },
            { wrong: "\"Bunday email topilmadi\" xabari", why: "Hujumchiga ro'yxatdan o'tgan email'larni aniqlashga yordam beradi." },
            { wrong: "Parolni logga yozish (body butunlay loglanadi)", why: "Loglar ko'p odamga ochiq bo'ladi. Sezgir maydonlarni redact qiling." },
          ],
          realWorld: [
            "Ish e'lonida \"tokenlar bilan to'g'ri ishlash\" talabi aynan parol, token va secret'larni xavfsiz saqlashni nazarda tutadi.",
            "Have I Been Pwned API orqali sizib chiqqan parollar ro'yxatdan o'tishda tekshiriladi.",
            "bcrypt'ning sinxron versiyasi event loop'ni bloklaydi, shuning uchun faqat async versiya ishlatiladi.",
          ],
          challenge: {
            prompt: "passwordProblems(password, context) funksiyasini yozing. context — { email, banned: [taqiqlangan parollar] }. Muammolar ro'yxatini shu tartibda qaytaring: uzunligi 10 dan kam → \"too_short\"; 128 dan ko'p → \"too_long\"; banned ro'yxatida bo'lsa (katta-kichik harfsiz) → \"common\"; email'ning @ gacha qismini o'z ichiga olsa (katta-kichik harfsiz) → \"contains_email\".",
            starter: `function passwordProblems(password, context) {
  // Yechimingiz
}`,
            solution: `function passwordProblems(password, context) {
  const problems = [];
  const lower = password.toLowerCase();
  if (password.length < 10) problems.push("too_short");
  if (password.length > 128) problems.push("too_long");
  if (context.banned.some((b) => b.toLowerCase() === lower)) problems.push("common");
  const local = context.email.split("@")[0].toLowerCase();
  if (local && lower.includes(local)) problems.push("contains_email");
  return problems;
}`,
            tests: [
              { call: `passwordProblems("qwerty", { email: "ali@mail.uz", banned: ["QWERTY", "123456"] })`, expected: ["too_short", "common"] },
              { call: `passwordProblems("ali-super-secret-2026", { email: "Ali@mail.uz", banned: [] })`, expected: ["contains_email"] },
              { call: `passwordProblems("tog'-va-daryo-yo'li", { email: "gul@mail.uz", banned: ["password"] })`, expected: [] },
            ],
          },
          quiz: [
            {
              question: "Parol uchun qaysi algoritm to'g'ri?",
              options: ["md5", "sha256", "argon2id", "base64"],
              answerIndex: 2,
              explanation: "Parol hash'i ataylab sekin va xotira talab qiladigan bo'lishi kerak.",
            },
            {
              question: "Salt nima uchun kerak?",
              options: ["Parolni qisqartirish", "Bir xil parollarning hash'ini har xil qilish", "Shifrlash", "Tezlashtirish"],
              answerIndex: 1,
              explanation: "Salt rainbow table hujumlarini foydasiz qiladi.",
            },
            {
              question: "Login xatosida qanday xabar beriladi?",
              options: ["Email topilmadi", "Parol noto'g'ri", "Email yoki parol noto'g'ri", "Stack trace"],
              answerIndex: 2,
              explanation: "Umumiy xabar foydalanuvchilar ro'yxatini oshkor qilmaydi.",
            },
          ],
        },
        {
          title: "JWT: tuzilishi va tekshirish",
          minutes: 18,
          kind: "practice",
          hook: "JWT'ni har kim o'qiy oladi, lekin hech kim soxtalashtira olmaydi. Faqat imzo to'g'ri tekshirilsa.",
          theory: [
            {
              heading: "Uch qism",
              body: [
                "JWT nuqta bilan ajratilgan uch qismdan iborat: `header.payload.signature`. Header va payload — **base64url** qilingan JSON, ular shifrlanmagan va har kim o'qiy oladi. Shuning uchun payload'ga parol, karta raqami yoki boshqa sir yozilmaydi.",
                "Payload'dagi standart maydonlar (claims): `sub` (foydalanuvchi id), `exp` (tugash vaqti, soniyalarda), `iat` (yaratilgan vaqt), `iss` (kim berdi), `aud` (kim uchun). Imzo esa header va payload'ni maxfiy kalit bilan imzolaydi: bitta belgi o'zgarsa, imzo mos kelmaydi.",
              ],
            },
            {
              heading: "Algoritmlar",
              body: [
                "**HS256** — bitta umumiy maxfiy kalit (imzolash va tekshirish uchun). Monolit uchun qulay. **RS256/ES256** — ochiq/yopiq kalit juftligi: auth servis yopiq kalit bilan imzolaydi, boshqa servislar esa faqat ochiq kalit (JWKS) bilan tekshiradi. Mikroservislarda shu afzal.",
                "Tekshirishda algoritm **qat'iy belgilanadi**: `algorithms: [\"RS256\"]`. Aks holda `alg: none` yoki algoritm almashtirish hujumi bilan soxta token qabul qilinishi mumkin.",
              ],
            },
            {
              heading: "Nimalar tekshiriladi",
              body: [
                "Imzo, `exp` (muddati o'tmagan), `iss` va `aud` (bizning auth servis bergan va bizga mo'ljallangan). Soatlar o'rtasidagi kichik farq uchun 30–60 soniya `clockTolerance` qo'yiladi.",
                "JWT'ning kamchiligi: uni muddatidan oldin bekor qilish qiyin. Shuning uchun access token qisqa (5–15 daqiqa) bo'ladi va yangilash uchun refresh token ishlatiladi (keyingi dars).",
              ],
            },
          ],
          samples: [
            {
              label: "Token tuzilishi",
              language: "text",
              code: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1XzQyIiwicm9sZSI6ImFkbWluIn0.4Vt...

header  → { "alg": "HS256", "typ": "JWT" }
payload → { "sub": "u_42", "role": "admin", "exp": 1767225600 }
signature → HMACSHA256(base64url(header) + "." + base64url(payload), SECRET)`,
            },
            {
              label: "NestJS JwtStrategy",
              language: "typescript",
              code: `@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.getOrThrow("JWT_PUBLIC_KEY"),
      algorithms: ["RS256"],          // alg qat'iy
      issuer: "https://auth.repoly.uz",
      audience: "repoly-api",
      ignoreExpiration: false,
    });
  }
  validate(payload: { sub: string; role: string }) {
    return { id: payload.sub, role: payload.role };   // req.user
  }
}`,
            },
          ],
          keyConcepts: [
            { term: "base64url", meaning: "URL uchun xavfsiz base64. Shifrlash emas, faqat kodlash." },
            { term: "Claims", meaning: "Payload maydonlari: sub, exp, iat, iss, aud." },
            { term: "HS256 / RS256", meaning: "Simmetrik kalit va ochiq/yopiq kalit juftligi bilan imzo." },
            { term: "JWKS", meaning: "Auth servis ochiq kalitlarini e'lon qiluvchi endpoint." },
          ],
          mistakes: [
            { wrong: "Payload'ga maxfiy ma'lumot yozish", why: "Payload shifrlanmagan: jwt.io'da har kim o'qiydi." },
            { wrong: "jwt.decode() bilan foydalanuvchini aniqlash", why: "decode imzoni tekshirmaydi. Har doim verify ishlating." },
            { wrong: "algorithms ro'yxatini bermaslik", why: "alg: none yoki algoritm almashtirish hujumiga ochiq qoladi." },
          ],
          realWorld: [
            "Mikroservislar har bir so'rovda auth servisga murojaat qilmasdan, JWKS'dagi ochiq kalit bilan tokenni o'zi tekshiradi.",
            "API gateway (Kong, Nginx) JWT'ni ilovaga yetmasdan tekshirishi mumkin.",
            "Kalitlar `kid` header'i orqali almashtiriladi (key rotation) va eski tokenlar muddati tugaguncha ishlaydi.",
          ],
          challenge: {
            prompt: "inspectJwt(token, now) funksiyasini yozing (bu faqat o'qish, imzo tekshiruvi emas). Token uch qismdan iborat bo'lmasa { valid: false, reason: \"malformed\" }. header.alg \"none\" bo'lsa { valid: false, reason: \"alg_none\" }. payload.exp (soniyalarda) now (soniyalarda) dan kichik yoki teng bo'lsa { valid: false, reason: \"expired\" }. Aks holda { valid: true, sub: payload.sub }. base64url'ni decode qilish uchun - ni +, _ ni / ga almashtirib atob ishlating.",
            starter: `function inspectJwt(token, now) {
  // Yechimingiz
}`,
            solution: `function inspectJwt(token, now) {
  const parts = String(token).split(".");
  if (parts.length !== 3) return { valid: false, reason: "malformed" };
  const decode = (s) => {
    const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4)));
  };
  let header, payload;
  try {
    header = decode(parts[0]);
    payload = decode(parts[1]);
  } catch {
    return { valid: false, reason: "malformed" };
  }
  if (header.alg === "none") return { valid: false, reason: "alg_none" };
  if (typeof payload.exp === "number" && payload.exp <= now) return { valid: false, reason: "expired" };
  return { valid: true, sub: payload.sub };
}`,
            tests: [
              { call: `inspectJwt("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1XzQyIiwicm9sZSI6ImFkbWluIiwiZXhwIjoyMDAwfQ.sig", 1000)`, expected: { valid: true, sub: "u_42" } },
              { call: `inspectJwt("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1XzQyIiwicm9sZSI6ImFkbWluIiwiZXhwIjoyMDAwfQ.sig", 2000)`, expected: { valid: false, reason: "expired" } },
              { call: `inspectJwt("eyJhbGciOiJub25lIn0.eyJzdWIiOiJ1XzEiLCJleHAiOjUwMH0.", 100)`, expected: { valid: false, reason: "alg_none" } },
              { call: `inspectJwt("abc.def", 100)`, expected: { valid: false, reason: "malformed" } },
            ],
          },
          quiz: [
            {
              question: "JWT payload'ini kim o'qiy oladi?",
              options: ["Faqat server", "Token qo'lida bo'lgan har kim", "Hech kim", "Faqat auth servis"],
              answerIndex: 1,
              explanation: "Payload faqat base64url bilan kodlangan, shifrlanmagan.",
            },
            {
              question: "Mikroservislarda qaysi algoritm afzal?",
              options: ["HS256", "RS256/ES256", "none", "MD5"],
              answerIndex: 1,
              explanation: "Servislar faqat ochiq kalit bilan tekshiradi, imzolash kaliti esa faqat auth servisda.",
            },
            {
              question: "jwt.decode() va jwt.verify() farqi?",
              options: ["Farqi yo'q", "decode imzoni tekshirmaydi, verify tekshiradi", "verify sekinroq, keraksiz", "decode xavfsizroq"],
              answerIndex: 1,
              explanation: "Foydalanuvchini aniqlash uchun faqat verify ishlatiladi.",
            },
          ],
        },
        {
          title: "Access va refresh token, rotation",
          minutes: 18,
          kind: "practice",
          hook: "Uzoq muddatli access token o'g'irlansa, hujumchi haftalab tizimda yuradi. Qisqa access + aylanuvchi refresh token bu xavfni minutlarga qisqartiradi.",
          theory: [
            {
              heading: "Ikki token sxemasi",
              body: [
                "**Access token** — qisqa muddatli (5–15 daqiqa) JWT, har bir API so'rovida yuboriladi. **Refresh token** — uzoq muddatli (7–30 kun), faqat yangi access token olish uchun `/auth/refresh` ga yuboriladi. Refresh token bazada (yoki Redis'da) hash qilingan holda saqlanadi, shuning uchun uni istalgan vaqtda bekor qilish mumkin.",
                "Logout yoki parol o'zgarishida foydalanuvchining barcha refresh token'lari o'chiriladi va eski access token'lar bir necha daqiqada o'zi eskiradi.",
              ],
            },
            {
              heading: "Rotation va qayta ishlatishni aniqlash",
              body: [
                "**Rotation**: har refresh'da eski refresh token bekor qilinadi va yangisi beriladi. Agar **allaqachon ishlatilgan** refresh token qayta kelsa, bu o'g'irlik belgisi: kimdir tokenni nusxalagan. Bunda shu \"oila\"ning (family) barcha token'lari bekor qilinadi va foydalanuvchi qayta login qiladi.",
                "Har bir token oilasi bitta login sessiyasini ifodalaydi: foydalanuvchi qurilmalari ro'yxatini ko'rsatish va bittasini o'chirish shu orqali qilinadi.",
              ],
            },
            {
              heading: "Tokenlar qayerda saqlanadi",
              body: [
                "Veb-ilovada refresh token `HttpOnly; Secure; SameSite=Strict` cookie'da saqlanadi: JavaScript uni o'qiy olmaydi, shuning uchun XSS orqali o'g'irlanmaydi. Access token esa xotirada (o'zgaruvchida) turadi. `localStorage`ga token yozish XSS bo'lganda hammasini oshkor qiladi.",
                "Mobil ilovalarda tokenlar OS'ning xavfsiz omborida (Keychain, Keystore) saqlanadi.",
              ],
            },
          ],
          samples: [
            {
              label: "Refresh rotation",
              language: "typescript",
              code: `async refresh(presented: string) {
  const record = await this.tokens.findByHash(sha256(presented));
  if (!record) throw new UnauthorizedException();

  if (record.usedAt) {
    // Qayta ishlatish = o'g'irlik belgisi
    await this.tokens.revokeFamily(record.familyId);
    throw new UnauthorizedException("Sessiya bekor qilindi");
  }

  await this.tokens.markUsed(record.id);
  const next = randomBytes(32).toString("base64url");
  await this.tokens.create({ familyId: record.familyId, hash: sha256(next), userId: record.userId });

  return { accessToken: this.jwt.sign({ sub: record.userId }, { expiresIn: "10m" }), refreshToken: next };
}`,
            },
            {
              label: "Refresh token cookie'da",
              language: "typescript",
              code: `res.cookie("refresh_token", refreshToken, {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  path: "/auth/refresh",          // faqat shu endpoint'ga yuboriladi
  maxAge: 30 * 24 * 3600 * 1000,
});`,
            },
          ],
          keyConcepts: [
            { term: "Access token", meaning: "Qisqa muddatli, har API so'rovida yuboriladigan token." },
            { term: "Refresh token", meaning: "Uzoq muddatli, faqat yangi access token olish uchun." },
            { term: "Rotation", meaning: "Har foydalanishda refresh token'ni yangisiga almashtirish." },
            { term: "HttpOnly cookie", meaning: "JavaScript o'qiy olmaydigan cookie. XSS'dan himoya." },
          ],
          mistakes: [
            { wrong: "Access token muddati 30 kun", why: "O'g'irlansa, bekor qilishning oson yo'li yo'q." },
            { wrong: "Refresh token'ni bazada ochiq saqlash", why: "Baza sizsa, barcha sessiyalar o'g'irlanadi. Hash saqlang." },
            { wrong: "Token'larni localStorage'da saqlash", why: "Bitta XSS zaifligi barcha tokenlarni oshkor qiladi." },
          ],
          realWorld: [
            "\"Barcha qurilmalardan chiqish\" tugmasi foydalanuvchining barcha refresh token oilalarini bekor qiladi.",
            "Frontend axios interceptor'i 401 olganda bir marta /auth/refresh chaqiradi va so'rovni qaytaradi.",
            "Auth0, Keycloak kabi tizimlar refresh token rotation'ni tayyor holda beradi.",
          ],
          challenge: {
            prompt: "rotate(tokens, presented, newToken) funksiyasini yozing. tokens — { [token]: { family, used: bool, revoked: bool } } (mutatsiya qilinadi). presented topilmasa yoki revoked bo'lsa { ok: false, reason: \"invalid\" }. used bo'lsa — shu family'dagi barcha tokenlarni revoked qiling va { ok: false, reason: \"reuse_detected\" }. Aks holda presented'ni used qiling, newToken'ni shu family bilan qo'shing va { ok: true, token: newToken }.",
            starter: `function rotate(tokens, presented, newToken) {
  // Yechimingiz
}`,
            solution: `function rotate(tokens, presented, newToken) {
  const rec = tokens[presented];
  if (!rec || rec.revoked) return { ok: false, reason: "invalid" };
  if (rec.used) {
    for (const t of Object.values(tokens)) if (t.family === rec.family) t.revoked = true;
    return { ok: false, reason: "reuse_detected" };
  }
  rec.used = true;
  tokens[newToken] = { family: rec.family, used: false, revoked: false };
  return { ok: true, token: newToken };
}`,
            tests: [
              { call: `rotate({ r1: { family: "f", used: false, revoked: false } }, "r1", "r2")`, expected: { ok: true, token: "r2" } },
              { call: `(() => { const t = { r1: { family: "f", used: false, revoked: false } }; rotate(t, "r1", "r2"); const res = rotate(t, "r1", "r3"); return [res.reason, t.r2.revoked]; })()`, expected: ["reuse_detected", true] },
              { call: `rotate({}, "x", "y")`, expected: { ok: false, reason: "invalid" } },
            ],
          },
          quiz: [
            {
              question: "Ishlatilgan refresh token qayta kelsa nima qilinadi?",
              options: ["Yangi token beriladi", "Butun token oilasi bekor qilinadi", "E'tiborsiz qoldiriladi", "Access token muddati uzaytiriladi"],
              answerIndex: 1,
              explanation: "Bu token o'g'irlanganini bildiradi, shuning uchun butun sessiya yopiladi.",
            },
            {
              question: "Veb'da refresh token uchun eng xavfsiz joy?",
              options: ["localStorage", "sessionStorage", "HttpOnly Secure cookie", "URL"],
              answerIndex: 2,
              explanation: "JavaScript HttpOnly cookie'ni o'qiy olmaydi.",
            },
            {
              question: "Access token muddati odatda qancha?",
              options: ["5–15 daqiqa", "30 kun", "1 yil", "Muddatsiz"],
              answerIndex: 0,
              explanation: "Qisqa muddat o'g'irlangan token xavfini cheklaydi.",
            },
          ],
        },
        {
          title: "OAuth 2.0 va OpenID Connect",
          minutes: 20,
          kind: "theory",
          hook: "\"Google bilan kirish\" tugmasi ortida OAuth 2.0 Authorization Code + PKCE oqimi turadi. Uni tushunish ish e'lonidagi katta ustunliklardan biri.",
          theory: [
            {
              heading: "OAuth nima hal qiladi",
              body: [
                "OAuth 2.0 — **avtorizatsiya** protokoli: foydalanuvchi parolini bermasdan, ilovaga o'z ma'lumotlariga cheklangan ruxsat (scope) beradi. Rollar: **Resource Owner** (foydalanuvchi), **Client** (bizning ilova), **Authorization Server** (Google, Keycloak), **Resource Server** (API).",
                "**OpenID Connect (OIDC)** OAuth ustidagi **autentifikatsiya** qatlami: `openid` scope bilan qo'shimcha `id_token` (JWT) beriladi va unda foydalanuvchi kimligi (`sub`, `email`) bo'ladi. \"Google bilan kirish\" aynan OIDC.",
              ],
            },
            {
              heading: "Authorization Code + PKCE oqimi",
              body: [
                "1) Ilova `code_verifier` (tasodifiy satr) yaratadi va undan `code_challenge = base64url(sha256(verifier))` hisoblaydi. 2) Foydalanuvchi `/authorize` sahifasiga `response_type=code`, `client_id`, `redirect_uri`, `scope`, `state` va `code_challenge` bilan yo'naltiriladi. 3) Foydalanuvchi rozilik bergach, server `redirect_uri?code=...&state=...` ga qaytaradi.",
                "4) Backend `state`ni tekshiradi (CSRF himoyasi) va `code` + `code_verifier`ni `/token` endpoint'iga yuboradi. 5) Server verifier'dan challenge'ni qayta hisoblab solishtiradi va access/id token beradi. PKCE tufayli o'g'irlangan `code` verifier'siz foydasiz.",
              ],
            },
            {
              heading: "Xavfsizlik qoidalari",
              body: [
                "Implicit flow (token to'g'ridan-to'g'ri URL'da) eskirgan va taqiqlangan. `redirect_uri` serverda **aniq** ro'yxatdan o'tkaziladi (wildcard emas). `client_secret` faqat backend'da saqlanadi, mobil yoki SPA'da emas.",
                "Servislararo (machine-to-machine) murojaat uchun **Client Credentials** oqimi ishlatiladi: foydalanuvchisiz, client_id + secret bilan token olinadi.",
              ],
            },
          ],
          samples: [
            {
              label: "PKCE juftligini yaratish",
              language: "typescript",
              code: `import { createHash, randomBytes } from "node:crypto";

const codeVerifier = randomBytes(32).toString("base64url");
const codeChallenge = createHash("sha256").update(codeVerifier).digest("base64url");
const state = randomBytes(16).toString("base64url");

// verifier va state sessiyada (yoki HttpOnly cookie'da) saqlanadi`,
            },
            {
              label: "Callback'da code'ni token'ga almashtirish",
              language: "typescript",
              code: `@Get("auth/google/callback")
async callback(@Query("code") code: string, @Query("state") state: string, @Session() s) {
  if (!state || state !== s.oauthState) throw new BadRequestException("state mos emas");

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: this.redirectUri,
      client_id: this.clientId,
      client_secret: this.clientSecret,
      code_verifier: s.codeVerifier,
    }),
  });
  const { id_token } = await res.json();
  const profile = await this.verifyIdToken(id_token);  // imzo, aud, iss, exp
  return this.auth.loginWithGoogle(profile);
}`,
            },
          ],
          keyConcepts: [
            { term: "Authorization Code", meaning: "Avval qisqa kod, keyin backend uni token'ga almashtiradi." },
            { term: "PKCE", meaning: "code_verifier/code_challenge: o'g'irlangan kodni foydasiz qiladi." },
            { term: "state", meaning: "Callback'ning bizning so'rovimizga tegishli ekanini tekshiruvchi qiymat (CSRF)." },
            { term: "id_token", meaning: "OIDC'dagi foydalanuvchi kimligi haqidagi JWT." },
          ],
          mistakes: [
            { wrong: "state parametrini tekshirmaslik", why: "Hujumchi o'z kodini sizning sessiyangizga ulab yuborishi mumkin (login CSRF)." },
            { wrong: "client_secret'ni frontend kodiga qo'yish", why: "Har kim uni brauzerda ko'radi. Secret faqat backend'da." },
            { wrong: "id_token'ni tekshirmasdan email'ni olish", why: "Soxta token bilan istalgan foydalanuvchi bo'lib kirish mumkin." },
          ],
          realWorld: [
            "Keycloak — enterprise tizimlarda keng ishlatiladigan o'z serveringizdagi OAuth/OIDC server.",
            "OneID (O'zbekiston davlat identifikatsiyasi) ham OAuth 2.0 oqimi orqali ulanadi.",
            "NestJS'da `passport-google-oauth20` yoki `openid-client` kutubxonalari bu oqimni soddalashtiradi.",
          ],
          challenge: {
            prompt: "buildAuthorizeUrl(base, p) funksiyasini yozing. p — { clientId, redirectUri, scopes: [...], state, codeChallenge }. URL'ni shu tartibdagi parametrlar bilan qaytaring: response_type=code, client_id, redirect_uri, scope (bo'sh joy bilan birlashtirilgan), state, code_challenge, code_challenge_method=S256. URLSearchParams ishlating. state yoki codeChallenge bo'sh bo'lsa Error tashlang.",
            starter: `function buildAuthorizeUrl(base, p) {
  // Yechimingiz
}`,
            solution: `function buildAuthorizeUrl(base, p) {
  if (!p.state || !p.codeChallenge) throw new Error("state va PKCE majburiy");
  const q = new URLSearchParams({
    response_type: "code",
    client_id: p.clientId,
    redirect_uri: p.redirectUri,
    scope: p.scopes.join(" "),
    state: p.state,
    code_challenge: p.codeChallenge,
    code_challenge_method: "S256",
  });
  return base + "?" + q.toString();
}`,
            tests: [
              { call: `buildAuthorizeUrl("https://accounts.google.com/o/oauth2/v2/auth", { clientId: "repoly-web", redirectUri: "https://repoly.uz/callback", scopes: ["openid", "email"], state: "xyz", codeChallenge: "E9Melhoa2Owv" })`, expected: "https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=repoly-web&redirect_uri=https%3A%2F%2Frepoly.uz%2Fcallback&scope=openid+email&state=xyz&code_challenge=E9Melhoa2Owv&code_challenge_method=S256" },
              { call: `(() => { try { buildAuthorizeUrl("https://x", { clientId: "a", redirectUri: "b", scopes: [], state: "", codeChallenge: "c" }); return "ok"; } catch (e) { return "rad etildi"; } })()`, expected: "rad etildi" },
            ],
          },
          quiz: [
            {
              question: "OAuth 2.0 va OIDC farqi?",
              options: ["Farqi yo'q", "OAuth — avtorizatsiya, OIDC — uning ustidagi autentifikatsiya", "OIDC eskirgan", "OAuth faqat mobil uchun"],
              answerIndex: 1,
              explanation: "OIDC id_token orqali foydalanuvchi kimligini beradi.",
            },
            {
              question: "PKCE nimadan himoya qiladi?",
              options: ["XSS", "Authorization code o'g'irlanishi", "SQL injection", "DDoS"],
              answerIndex: 1,
              explanation: "Kod o'g'irlansa ham, code_verifier'siz uni token'ga almashtirib bo'lmaydi.",
            },
            {
              question: "Servis boshqa servisga foydalanuvchisiz murojaat qilsa?",
              options: ["Implicit", "Client Credentials", "Password grant", "Authorization Code"],
              answerIndex: 1,
              explanation: "Machine-to-machine uchun Client Credentials oqimi.",
            },
          ],
        },
      ],
    },
    {
      title: "Avtorizatsiya va OWASP",
      difficulty: "advanced",
      lessons: [
        {
          title: "RBAC, ownership va guardlar",
          minutes: 16,
          kind: "practice",
          hook: "Eng ko'p uchraydigan zaiflik — boshqa foydalanuvchining buyurtmasini id'ni o'zgartirib ko'rish (IDOR). Rol tekshiruvi yetarli emas, egalik ham tekshiriladi.",
          theory: [
            {
              heading: "Autentifikatsiya va avtorizatsiya",
              body: [
                "**Autentifikatsiya** — \"sen kimsan?\" (login, token). **Avtorizatsiya** — \"senga bu ruxsatmi?\". OWASP Top 10'da birinchi o'rinda aynan **Broken Access Control**: foydalanuvchi o'ziga tegishli bo'lmagan ma'lumotni ko'radi yoki o'zgartiradi.",
                "**RBAC** (rolga asoslangan): rol → ruxsatlar ro'yxati (`admin: [\"orders:read:any\", ...]`). Ruxsatlarni rolga emas, **amallarga** bog'lash (`orders:refund`) keyinchalik yangi rol qo'shishni osonlashtiradi.",
              ],
            },
            {
              heading: "Egalikni tekshirish (IDOR)",
              body: [
                "`GET /orders/981` — mijoz roli buyurtmani ko'rishga ruxsat beradi, lekin **faqat o'zinikini**. Shuning uchun so'rovda `WHERE id = :id AND user_id = :currentUser` sharti bo'ladi yoki service'da egalik tekshiriladi. Topilmasa yoki boshqasiniki bo'lsa, `404` qaytarish yaxshiroq: `403` buyurtma mavjudligini oshkor qiladi.",
                "Ketma-ket raqamli id'lar (`/orders/1`, `/orders/2`) taxmin qilishni osonlashtiradi. UUID yaxshi, lekin u egalik tekshiruvi o'rnini **bosmaydi**.",
              ],
            },
          ],
          samples: [
            {
              label: "Ruxsatlar va egalik",
              language: "typescript",
              code: `const PERMISSIONS: Record<Role, string[]> = {
  customer: ["orders:read:own", "orders:create"],
  support:  ["orders:read:any"],
  admin:    ["orders:read:any", "orders:refund", "users:manage"],
};

async findOrder(actor: Actor, id: string) {
  const canAny = PERMISSIONS[actor.role].includes("orders:read:any");
  const order = await this.prisma.order.findFirst({
    where: canAny ? { id } : { id, userId: actor.id },   // egalik so'rovning o'zida
  });
  if (!order) throw new NotFoundException();             // 403 emas: mavjudlikni yashiramiz
  return order;
}`,
            },
          ],
          keyConcepts: [
            { term: "RBAC", meaning: "Rol orqali ruxsatlar to'plamini berish." },
            { term: "IDOR", meaning: "Id'ni o'zgartirib, boshqaning resursiga kirish zaifligi." },
            { term: "Ownership check", meaning: "Resurs joriy foydalanuvchiga tegishli ekanini tekshirish." },
            { term: "Least privilege", meaning: "Faqat zarur bo'lgan minimal ruxsatni berish." },
          ],
          mistakes: [
            { wrong: "Faqat rol tekshirib, findById(id) qilish", why: "Har bir mijoz boshqalar buyurtmasini ko'ra oladi (IDOR)." },
            { wrong: "Frontend'da tugmani yashirish = himoya", why: "API'ga to'g'ridan-to'g'ri so'rov yuborish mumkin. Tekshiruv backend'da." },
            { wrong: "Rolni JWT'dan emas, body'dan olish", why: "Foydalanuvchi o'zini admin deb yozib yuboradi." },
          ],
          realWorld: [
            "Multi-tenant SaaS'da har bir so'rovga `tenantId` sharti qo'shiladi, ko'pincha PostgreSQL Row Level Security bilan.",
            "CASL kutubxonasi NestJS'da murakkab ruxsat qoidalarini (rol + shart) yozishga yordam beradi.",
            "Pentest hisobotlarida IDOR eng ko'p topiladigan zaifliklardan biri.",
          ],
          challenge: {
            prompt: "can(actor, action, resource) funksiyasini yozing. Ruxsatlar: customer — [\"orders:read:own\", \"orders:cancel:own\"], support — [\"orders:read:any\"], admin — [\"orders:read:any\", \"orders:cancel:any\", \"orders:refund:any\"]. action — \"orders:read\" kabi. Agar rolda action + \":any\" bo'lsa true. Agar action + \":own\" bo'lsa va resource.ownerId === actor.id bo'lsa true. Aks holda false.",
            starter: `function can(actor, action, resource) {
  // Yechimingiz
}`,
            solution: `function can(actor, action, resource) {
  const perms = {
    customer: ["orders:read:own", "orders:cancel:own"],
    support: ["orders:read:any"],
    admin: ["orders:read:any", "orders:cancel:any", "orders:refund:any"],
  }[actor.role] || [];
  if (perms.includes(action + ":any")) return true;
  return perms.includes(action + ":own") && resource.ownerId === actor.id;
}`,
            tests: [
              { call: `can({ id: "u1", role: "customer" }, "orders:read", { ownerId: "u1" })`, expected: true },
              { call: `can({ id: "u1", role: "customer" }, "orders:read", { ownerId: "u2" })`, expected: false },
              { call: `can({ id: "s1", role: "support" }, "orders:cancel", { ownerId: "u2" })`, expected: false },
              { call: `can({ id: "a1", role: "admin" }, "orders:refund", { ownerId: "u2" })`, expected: true },
              { call: `can({ id: "x", role: "hacker" }, "orders:read", { ownerId: "x" })`, expected: false },
            ],
          },
          quiz: [
            {
              question: "OWASP Top 10'da birinchi o'rindagi xavf?",
              options: ["XSS", "Broken Access Control", "DDoS", "CSRF"],
              answerIndex: 1,
              explanation: "Ruxsatlarni noto'g'ri tekshirish eng ko'p uchraydigan va xavfli muammo.",
            },
            {
              question: "Boshqaning buyurtmasi so'ralganda yaxshi javob?",
              options: ["200 va ma'lumot", "403", "404", "500"],
              answerIndex: 2,
              explanation: "404 resurs mavjudligini ham oshkor qilmaydi.",
            },
            {
              question: "UUID ishlatish egalik tekshiruvini almashtira oladimi?",
              options: ["Ha", "Yo'q", "Faqat admin uchun", "Faqat GET uchun"],
              answerIndex: 1,
              explanation: "UUID taxminni qiyinlashtiradi, lekin id sizib chiqsa, tekshiruvsiz baribir ochiq qoladi.",
            },
          ],
        },
        {
          title: "OWASP: injection, XSS, CSRF va CORS",
          minutes: 20,
          kind: "practice",
          hook: "Bitta konkatenatsiya qilingan SQL so'rovi butun bazani o'g'irlashga yetadi. Bu zaifliklarni bilish backend dasturchining asosiy majburiyati.",
          theory: [
            {
              heading: "Injection",
              body: [
                "Foydalanuvchi kiritgan qiymat so'rov **matniga** qo'shilsa, u so'rovning bir qismiga aylanadi: `' OR 1=1 --` login tekshiruvini chetlab o'tadi, `'; DROP TABLE users; --` esa jadvalni o'chiradi. Yechim yagona: **parametrlangan so'rovlar** (`$1`, `:email`) — qiymat drayver orqali alohida uzatiladi va hech qachon kod sifatida bajarilmaydi.",
                "NoSQL ham himoyalanmagan: MongoDB'da `{ password: { $ne: null } }` obyekti body orqali kelsa, filtr chetlab o'tiladi. Validatsiya turini (`string`) qat'iy tekshirish shuning uchun muhim.",
              ],
            },
            {
              heading: "XSS va CSRF",
              body: [
                "**XSS**: foydalanuvchi kiritgan HTML/JS boshqa foydalanuvchi brauzerida bajariladi va cookie yoki tokenlarni o'g'irlaydi. Himoya: chiqishda escape qilish (React/Vue buni sukut bo'yicha qiladi), `innerHTML`/`v-html`dan qochish, `Content-Security-Policy` header.",
                "**CSRF**: hujumchi sayti brauzerni sizning saytingizga cookie bilan so'rov yuborishga majbur qiladi. Himoya: `SameSite=Lax/Strict` cookie, holatni o'zgartiruvchi so'rovlarni GET bilan qilmaslik va kerak bo'lsa CSRF token. Token `Authorization` header'ida yuborilsa, CSRF xavfi deyarli yo'q.",
              ],
            },
            {
              heading: "CORS va xavfsizlik header'lari",
              body: [
                "CORS brauzerga qaysi boshqa domenlar API'ni JavaScript orqali chaqira olishini aytadi. `Access-Control-Allow-Origin: *` va `credentials: true` birga ishlamaydi va xavfli. To'g'ri yo'l: aniq domenlar ro'yxati (`https://repoly.uz`, `https://admin.repoly.uz`). CORS — brauzer himoyasi, u server'ni curl yoki boshqa server'dan kelgan so'rovlardan himoya qilmaydi.",
                "NestJS'da `helmet()` bir qator xavfsizlik header'larini (HSTS, X-Content-Type-Options, frameguard) bitta qatorda yoqadi.",
              ],
            },
          ],
          samples: [
            {
              label: "SQL injection va parametrlar",
              language: "typescript",
              code: `// Xavfli: qiymat so'rov matniga aylanadi
await db.query(\`SELECT * FROM users WHERE email = '\${email}'\`);

// Xavfsiz: qiymat alohida parametr sifatida yuboriladi
await db.query("SELECT * FROM users WHERE email = $1", [email]);

// Prisma tagged template ham xavfsiz parametrlarga aylantiradi
await prisma.$queryRaw\`SELECT * FROM users WHERE email = \${email}\`;`,
            },
            {
              label: "CORS va helmet",
              language: "typescript",
              code: `app.use(helmet());
app.enableCors({
  origin: ["https://repoly.uz", "https://admin.repoly.uz"],
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE"],
});`,
            },
          ],
          keyConcepts: [
            { term: "Parameterized query", meaning: "Qiymatlar so'rov matnidan alohida uzatiladi." },
            { term: "XSS", meaning: "Begona skriptning foydalanuvchi brauzerida bajarilishi." },
            { term: "CSRF", meaning: "Foydalanuvchi nomidan boshqa saytdan cookie bilan so'rov yuborish." },
            { term: "CORS", meaning: "Brauzerdagi boshqa domenlardan API chaqiruviga ruxsat qoidalari." },
          ],
          mistakes: [
            { wrong: "$queryRawUnsafe(`... ${input}`)", why: "Unsafe varianti parametrlarsiz: to'g'ridan-to'g'ri injection." },
            { wrong: "origin: true yoki * + credentials", why: "Istalgan sayt foydalanuvchi nomidan API'ni chaqira oladi." },
            { wrong: "v-html yoki dangerouslySetInnerHTML ichida foydalanuvchi matni", why: "Saqlangan XSS: har bir ko'rgan foydalanuvchi zarar ko'radi." },
          ],
          realWorld: [
            "CI'da `npm audit`, Snyk yoki Semgrep kabi SAST vositalari injection naqshlarini qidiradi.",
            "Bank va to'lov tizimlarida har yili tashqi pentest o'tkaziladi.",
            "Content-Security-Policy XSS bo'lgan taqdirda ham zararni sezilarli kamaytiradi.",
          ],
          challenge: {
            prompt: "toParameterized(sql, params) funksiyasini yozing. sql'da nomlangan parametrlar :nom ko'rinishida. Ularni $1, $2... bilan almashtiring (bir xil nom takrorlansa, bir xil raqam) va { text, values } qaytaring. params'da yo'q nom bo'lsa Error tashlang.",
            starter: `function toParameterized(sql, params) {
  // Yechimingiz
}`,
            solution: `function toParameterized(sql, params) {
  const values = [];
  const index = new Map();
  const text = sql.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g, (_, name) => {
    if (!(name in params)) throw new Error("Parametr yo'q: " + name);
    if (!index.has(name)) {
      values.push(params[name]);
      index.set(name, values.length);
    }
    return "$" + index.get(name);
  });
  return { text, values };
}`,
            tests: [
              { call: `toParameterized("SELECT * FROM users WHERE email = :email AND tenant_id = :tenant", { email: "' OR 1=1 --", tenant: 7 })`, expected: { text: "SELECT * FROM users WHERE email = $1 AND tenant_id = $2", values: ["' OR 1=1 --", 7] } },
              { call: `toParameterized("SELECT * FROM t WHERE a = :x OR b = :x", { x: 1 })`, expected: { text: "SELECT * FROM t WHERE a = $1 OR b = $1", values: [1] } },
              { call: `(() => { try { toParameterized("WHERE id = :id", {}); return "ok"; } catch (e) { return "xato"; } })()`, expected: "xato" },
            ],
          },
          quiz: [
            {
              question: "SQL injection'dan asosiy himoya?",
              options: ["Escape funksiyasi", "Parametrlangan so'rovlar", "Frontend validatsiya", "HTTPS"],
              answerIndex: 1,
              explanation: "Parametrlar hech qachon SQL kodi sifatida talqin qilinmaydi.",
            },
            {
              question: "CORS kimni himoya qiladi?",
              options: ["Serverni barcha so'rovlardan", "Brauzerdagi foydalanuvchini boshqa saytlar skriptlaridan", "Bazani", "Hech kimni"],
              answerIndex: 1,
              explanation: "CORS brauzer mexanizmi. curl yoki boshqa server uni chetlab o'tadi.",
            },
            {
              question: "CSRF'ga qarshi cookie sozlamasi?",
              options: ["HttpOnly", "SameSite=Strict/Lax", "Path=/", "Max-Age"],
              answerIndex: 1,
              explanation: "SameSite boshqa saytdan kelgan so'rovlarga cookie qo'shilishini cheklaydi.",
            },
          ],
        },
        {
          title: "Secretlar, loglar va maxfiy ma'lumot",
          minutes: 14,
          kind: "practice",
          hook: "Ko'p sizib chiqishlar murakkab hujumdan emas, git'dagi .env yoki logdagi token'dan boshlanadi.",
          theory: [
            {
              heading: "Secret'lar hayot sikli",
              body: [
                "Secret (API kalit, baza paroli, JWT kaliti) git'ga, Docker image'ga va frontend bundle'ga **tushmasligi** kerak. Production'da ular secret manager'dan (Vault, AWS/GCP Secret Manager, Kubernetes Secret) muhit o'zgaruvchisi sifatida beriladi.",
                "Secret sizib chiqsa, uni git tarixidan o'chirish yetarli emas: u **almashtiriladi** (rotate). Shuning uchun kalitlarni muntazam almashtirish jarayoni oldindan tayyorlanadi. GitHub secret scanning va `gitleaks` commit'lardagi kalitlarni avtomatik aniqlaydi.",
              ],
            },
            {
              heading: "Loglarda maxfiylik",
              body: [
                "Request body va header'larni to'liq loglash qulay, lekin unda parol, token, karta ma'lumoti va shaxsiy ma'lumot bo'ladi. Logger darajasida **redaction** sozlanadi: `password`, `token`, `authorization`, `cardNumber` kabi kalitlar `[REDACTED]` bilan almashtiriladi.",
                "Shaxsiy ma'lumotlar (telefon, pasport) qonun bilan himoyalangan. Faqat kerakli ma'lumotni yig'ing, saqlash muddatini belgilang va baza zaxira nusxalarini ham shifrlang.",
              ],
            },
          ],
          samples: [
            {
              label: "pino logger'da redaction",
              language: "typescript",
              code: `LoggerModule.forRoot({
  pinoHttp: {
    redact: {
      paths: [
        "req.headers.authorization",
        "req.headers.cookie",
        "req.body.password",
        "req.body.cardNumber",
        "*.token",
      ],
      censor: "[REDACTED]",
    },
  },
});`,
            },
            {
              label: "gitleaks bilan pre-commit tekshiruv",
              language: "bash",
              code: `# .git/hooks/pre-commit yoki CI bosqichi
gitleaks protect --staged --redact`,
            },
          ],
          keyConcepts: [
            { term: "Secret manager", meaning: "Secret'larni markaziy, nazoratli saqlash xizmati." },
            { term: "Rotation", meaning: "Kalitni muntazam yoki sizib chiqqanda almashtirish." },
            { term: "Redaction", meaning: "Logdagi maxfiy qiymatlarni yashirish." },
            { term: "PII", meaning: "Shaxsni aniqlovchi ma'lumot: ism, telefon, pasport." },
          ],
          mistakes: [
            { wrong: "Secret sizgach faqat git tarixidan o'chirish", why: "Nusxalar fork va klonlarda qoladi. Kalitni almashtiring." },
            { wrong: "NEXT_PUBLIC_ / VITE_ prefiksli o'zgaruvchiga secret qo'yish", why: "U frontend bundle'ga tushadi va har kim ko'radi." },
            { wrong: "Butun req.body'ni logga yozish", why: "Parol va tokenlar loglarda ochiq qoladi." },
          ],
          realWorld: [
            "Ko'p kompaniyalarda production loglariga kirish ham audit qilinadi.",
            "GitHub push protection secret'li commit'ni push qilishdan oldin to'xtatadi.",
            "To'lov kartasi ma'lumotlari bilan ishlash PCI DSS standartiga amal qilishni talab qiladi, shuning uchun karta tokenizatsiya qilinadi.",
          ],
          challenge: {
            prompt: "redact(value) funksiyasini yozing. Obyekt yoki massivni rekursiv aylanib, kalit nomida (katta-kichik harfsiz) password, token, secret, authorization yoki cardnumber bo'lsa, qiymatni \"[REDACTED]\" bilan almashtiring. Asl obyekt o'zgarmasin, yangi nusxa qaytaring. Oddiy qiymatlar o'zgarishsiz qaytsin.",
            starter: `function redact(value) {
  // Yechimingiz
}`,
            solution: `function redact(value) {
  const sensitive = /password|token|secret|authorization|cardnumber/i;
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = sensitive.test(k) ? "[REDACTED]" : redact(v);
    }
    return out;
  }
  return value;
}`,
            tests: [
              { call: `redact({ email: "a@b.uz", password: "123", meta: { refreshToken: "r", ip: "1.1.1.1" } })`, expected: { email: "a@b.uz", password: "[REDACTED]", meta: { refreshToken: "[REDACTED]", ip: "1.1.1.1" } } },
              { call: `redact({ headers: { Authorization: "Bearer x" }, items: [{ cardNumber: "8600..." }, { qty: 2 }] })`, expected: { headers: { Authorization: "[REDACTED]" }, items: [{ cardNumber: "[REDACTED]" }, { qty: 2 }] } },
              { call: `(() => { const o = { token: "t" }; redact(o); return o.token; })()`, expected: "t" },
              { call: `redact("oddiy matn")`, expected: "oddiy matn" },
            ],
          },
          quiz: [
            {
              question: "Secret git'ga tushib qoldi. Birinchi qadam?",
              options: ["Commit'ni o'chirish", "Kalitni almashtirish (rotate)", "Repo'ni yopish", "Hech narsa"],
              answerIndex: 1,
              explanation: "Kalit allaqachon oshkor bo'lgan deb hisoblanadi, uni darhol yaroqsiz qilish kerak.",
            },
            {
              question: "Logda nima yashirilishi kerak?",
              options: ["Status kod", "Authorization header va parollar", "URL yo'li", "Javob vaqti"],
              answerIndex: 1,
              explanation: "Token va parollar logda ochiq bo'lmasligi kerak.",
            },
            {
              question: "Production secret'lari qayerda saqlanadi?",
              options: ["Kodda", "Docker image'da", "Secret manager'da", "README'da"],
              answerIndex: 2,
              explanation: "Secret manager kirishni nazorat qiladi va rotatsiyani osonlashtiradi.",
            },
          ],
        },
      ],
    },
  ],
});

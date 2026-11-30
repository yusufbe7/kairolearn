# Repoly

**Backend Developer (Node.js / NestJS) bo'lish yo'li.**

Node.js/NestJS backend vakansiyasi talablari asosida tuzilgan shaxsiy o'quv platformasi:
12 kurs, 74 dars, taxminan 610 soat amaliyot bilan. Har bir dars nazariya, kod namunalari,
asosiy tushunchalar, ko'p uchraydigan xatolar, real loyihadagi qo'llanilish, brauzerda
ishlaydigan amaliy mashq (testlari bilan) va mini testdan iborat.

Dizayn tizimi Kairo (kairohub.pro) dan olingan: deyarli qora fon, juda nozik chegaralar,
faqat ikki urg'u rang (`brand` — periwinkle, `violet` — AI va mastery uchun).

## Kurslar

| # | Kurs | Darslar | Soat |
| --- | --- | --- | --- |
| 01 | Node.js va TypeScript asoslari | 8 | 60 |
| 02 | REST API dizayni | 6 | 30 |
| 03 | NestJS: arxitektura va amaliyot | 7 | 70 |
| 04 | PostgreSQL, Prisma va TypeORM | 7 | 70 |
| 05 | MongoDB va Redis | 6 | 45 |
| 06 | Xavfsizlik, JWT va OAuth 2.0 | 7 | 50 |
| 07 | Mikroservislar, RabbitMQ va Kafka | 6 | 60 |
| 08 | Testlar va code review | 5 | 40 |
| 09 | Docker, Git, CI/CD va monitoring | 7 | 50 |
| 10 | WebSocket, to'lovlar va tashqi servislar | 5 | 40 |
| 11 | Vue 3 va Nuxt 3 | 5 | 50 |
| 12 | Performance, masshtab va production (yakuniy loyiha bilan) | 5 | 45 |

Kontent `data/track/` da: har bir kurs bitta fayl, `defineCourse()` (`data/track/define.ts`)
undan kurs tuzilmasi va dars sahifalarini yasaydi. Yangi dars qo'shish uchun kerakli
bo'limga yangi obyekt qo'shish kifoya: id, oldingi/keyingi dars va darslar soni avtomatik.

Dars matnlari faqat server komponentlarda import qilinadi va build vaqtida HTML'ga
aylanadi; client komponentlar kurs tuzilmasini props orqali oladi.

---

## Ishga tushirish

```bash
npm install
npm run dev
```

Brauzerda `http://localhost:3000` — `/overview` sahifasiga yo'naltiradi.

Boshqa buyruqlar:

```bash
npm run build      # production build
npm run typecheck  # TypeScript tekshiruvi (xatosiz o'tadi)
```

---

## Sahifalar

| Yo'l | Nima qiladi |
| --- | --- |
| `/overview` | Bosh panel: hero, statistika, "Continue learning", bugungi fokus, 24 bosqichli yo'l |
| `/path` | Interaktiv yo'l xaritasi — 6 kategoriya, prerequisite bog'lanishlari bilan |
| `/courses` | Kurslar ro'yxati |
| `/courses/[slug]` | Kurs sahifasi: bo'limlar, darslar, davomiylik, qiyinlik |
| `/courses/[slug]/[lessonId]` | Dars sahifasi: nazariya, kod, challenge, xatolar, quiz |
| `/practice` | Kod konsoli: masala, editor, **Run**, test natijalari, hint, yechim |
| `/projects` | Haqiqiy loyihalar (ScanList, Kairo, AI Content Studio, StudentAI, Portfolio) |
| `/knowledge` | Shaxsiy bilim bazasi: notes, snippets, concepts, cheat sheets, mistakes |
| `/progress` | Analitika: haftalik/oylik grafik, GitHub uslubidagi heatmap, achievementlar |
| `/assistant` | **Kairo AI** — senior mentor uslubidagi tushuntirish oqimi |
| `/settings` | Profil, o'quv sozlamalari |

---

## Papkalar tuzilishi

```
app/
  (app)/              # Sidebar + topbar ichidagi barcha sahifalar
  layout.tsx          # Shrift, meta, ambient fon
  globals.css         # .surface, .nav-item, .prose-lesson — takrorlanadigan uslublar
components/
  layout/             # Sidebar, Topbar, BottomNav, AppShell, PageHeader
  learn/              # Mahsulot komponentlari (roadmap, code runner, charts, chat…)
  ui/                 # Button, Input, Segmented, Tooltip — asosiy primitivlar
  brand/mark.tsx      # Geometrik "K" logotip
data/                 # Butun mock ma'lumot shu yerda
  roadmap.ts          # 6 kategoriya + 24 bosqich
  courses.ts          # Kurslar va darslar tuzilmasi
  lessons.ts          # Dars mazmuni
  challenges.ts       # Amaliyot masalalari + testlar
  library.ts          # Loyihalar va bilim bazasi
  learner.ts          # Profil, streak, achievementlar, statistika
lib/
  run-code.ts         # Brauzerda kodni ishga tushirish va testdan o'tkazish
  mentor.ts           # Kairo AI javob oqimi
  format.ts           # Vaqt, status, qiyinlik formatlari
types/learn.ts        # Barcha turlar bitta faylda
```

---

## Muhim texnik qarorlar

**1. Backend yo'q — ataylab.**
Barcha ma'lumot `data/` papkasida. Backend qo'shilganda faqat shu papka o'rnini API egallaydi,
komponentlar o'zgarmaydi. Shuning uchun har bir komponent ma'lumotni props orqali oladi.

**2. Kod muharriri haqiqatan ishlaydi.**
`lib/run-code.ts` yozilgan funksiyani `new Function` orqali ishga tushiradi va
`tests` massividagi chaqiruvlar natijasini solishtiradi. Bu brauzerda, izolyatsiyada bajariladi.
Xato bo'lsa — xato matni ko'rsatiladi, sahifa qulamaydi.

**3. Ranglar cheklangan.**
`tailwind.config.ts` da atigi ikki urg'u rang bor. Yangi rang qo'shishdan oldin o'zingizdan so'rang:
bu ma'lumot boshqa yo'l bilan (tipografiya, joylashuv, chegara) ko'rsatilishi mumkinmi?

**4. Takrorlanadigan uslublar CSS da.**
Har bir kartaga 8 ta Tailwind class yozish o'rniga `.surface` ishlatiladi. Shu tufayli
butun ilovaning ko'rinishini bitta joydan o'zgartirish mumkin.

**5. Hydration xatolari oldi olingan.**
Heatmap qiymatlari `Math.random()` emas, determinizmli funksiyadan hisoblanadi;
salomlashish server tomonda bir marta hisoblanadi.

---

## Keyingi qadamlar

- [ ] `data/lessons.ts` ga yangi darslar mazmunini qo'shish (tuzilma tayyor)
- [ ] Supabase: profil, progress, streak va notes ni saqlash
- [ ] Kairo AI ni haqiqiy model API siga ulash (`lib/mentor.ts` interfeysi shunga tayyor)
- [ ] Kod muharririga Monaco yoki CodeMirror qo'shish
- [ ] Har bir darsni yakunlaganda progress ni avtomatik yangilash


## Haqiqiy ishlaydigan o‘quv tizimi
- Birinchi kirishda ism, email, daraja va dasturlash tili so‘raladi.
- Tanlangan yo‘nalishga mos kurslar avtomatik ochiladi.
- Darsni yakunlash progress, vaqt, streak va faoliyat tarixini localStorage’da saqlaydi.
- `/admin` sahifasida kurslarni ochish/yopish va o‘quvchi progressini boshqarish mumkin.
- Profil va yo‘nalish `/settings` orqali o‘zgartiriladi.

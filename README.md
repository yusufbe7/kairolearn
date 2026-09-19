# Kairo Learn

**Build your skills. Build real software.**
_From first principles to production._

Bitta developer uchun qurilgan shaxsiy "Developer Learning OS". Bu LMS yoki kurs bozori emas —
o'z yo'l xaritangiz, kurslaringiz, amaliyotingiz va loyihalaringiz bitta joyda turadigan ish quroli.

Dizayn tizimi Kairo (kairohub.pro) dan olingan: deyarli qora fon, juda nozik chegaralar,
faqat ikki urg'u rang (`brand` — periwinkle, `violet` — AI va mastery uchun).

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

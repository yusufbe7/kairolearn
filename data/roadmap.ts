import type { SkillCategory } from "@/types/learn";

/**
 * Repoly Backend Developer yo'l xaritasi.
 *
 * Har bir ko'nikma `data/track/` dagi bitta kursga mos keladi va ish
 * e'lonidagi talablar bo'yicha guruhlangan. `hours` — o'qish, amaliyot va
 * kichik loyiha bilan birga real vaqt; kurs sahifasidagi soat bilan bir xil.
 */
export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "foundations",
    name: "Poydevor",
    description: "Backend'ning tili va muhiti: Node.js, TypeScript, HTTP va REST. Qolgan hamma narsa shular ustiga quriladi.",
    skills: [
      {
        id: "node-typescript",
        name: "Node.js va TypeScript",
        status: "in-progress",
        progress: 0,
        hours: 60,
        prerequisites: [],
        summary: "Event loop, async kod, modullar, turlar, runtime validatsiya, HTTP va stream'lar.",
        outcomes: ["Event loop'ni bloklamaslik", "Async xatolarni to'g'ri boshqarish", "Ishonchsiz ma'lumotni validatsiya qilish"],
        courseSlug: "node-typescript",
      },
      {
        id: "rest-api",
        name: "REST API dizayni",
        status: "locked",
        progress: 0,
        hours: 30,
        prerequisites: ["node-typescript"],
        summary: "Resurslar, metodlar, status kodlar, pagination, versiyalash, rate limit va idempotentlik.",
        outcomes: ["Izchil URL va xato formati", "Cursor pagination", "Idempotency-Key bilan xavfsiz POST"],
        courseSlug: "rest-api-design",
      },
    ],
  },
  {
    id: "backend",
    name: "Backend yadrosi",
    description: "NestJS va ma'lumotlar bazalari: ish e'lonining eng katta va eng muhim qismi.",
    skills: [
      {
        id: "nestjs",
        name: "NestJS",
        status: "locked",
        progress: 0,
        hours: 70,
        prerequisites: ["rest-api"],
        summary: "Modullar, DI, DTO, guard, interceptor, filter, config va qatlamli arxitektura.",
        outcomes: ["Toza modul tuzilmasi", "Global validatsiya va xato formati", "Testlanadigan service'lar"],
        courseSlug: "nestjs",
      },
      {
        id: "postgresql",
        name: "PostgreSQL, Prisma, TypeORM",
        status: "locked",
        progress: 0,
        hours: 70,
        prerequisites: ["node-typescript"],
        summary: "Sxema loyihalash, SQL, indekslar, tranzaksiyalar, migratsiyalar va N+1.",
        outcomes: ["EXPLAIN o'qish va indeks tanlash", "Poyga holatisiz tranzaksiyalar", "Uzilishsiz migratsiyalar"],
        courseSlug: "postgresql-orm",
      },
      {
        id: "mongodb-redis",
        name: "MongoDB va Redis",
        status: "locked",
        progress: 0,
        hours: 45,
        prerequisites: ["postgresql"],
        summary: "Hujjat modellashtirish, aggregation, kesh patternlari, distributed lock va pub/sub.",
        outcomes: ["Embed va reference tanlovi", "Cache-aside va invalidation", "Redis bilan rate limit va lock"],
        courseSlug: "mongodb-redis",
      },
    ],
  },
  {
    id: "quality",
    name: "Xavfsizlik va sifat",
    description: "Ish e'lonida alohida ta'kidlangan: xavfsizlik, tokenlar, validatsiya, testlar va code review.",
    skills: [
      {
        id: "security",
        name: "Xavfsizlik, JWT, OAuth 2.0",
        status: "locked",
        progress: 0,
        hours: 50,
        prerequisites: ["nestjs"],
        summary: "Parollar, access/refresh rotation, OAuth + PKCE, RBAC, OWASP va secret'lar.",
        outcomes: ["To'g'ri token sxemasi", "IDOR'dan himoya", "Injection, XSS, CSRF, CORS'ni tushunish"],
        courseSlug: "backend-security",
      },
      {
        id: "testing",
        name: "Testlar va code review",
        status: "locked",
        progress: 0,
        hours: 40,
        prerequisites: ["nestjs"],
        summary: "Jest/Vitest, mock'lar, NestJS testlari, Testcontainers va review madaniyati.",
        outcomes: ["Unit va integration testlar", "Haqiqiy baza bilan test", "Sifatli PR va review izohlari"],
        courseSlug: "testing-quality",
      },
    ],
  },
  {
    id: "distributed",
    name: "Taqsimlangan tizimlar",
    description: "Mikroservislar, xabar brokerlari, real vaqt va tashqi integratsiyalar.",
    skills: [
      {
        id: "microservices",
        name: "Mikroservislar, RabbitMQ, Kafka",
        status: "locked",
        progress: 0,
        hours: 60,
        prerequisites: ["nestjs", "postgresql"],
        summary: "Servis chegaralari, sinxron/asinxron aloqa, broker'lar, outbox, saga va circuit breaker.",
        outcomes: ["Idempotent consumer", "Outbox pattern", "Saga va kompensatsiya"],
        courseSlug: "microservices-messaging",
      },
      {
        id: "integrations",
        name: "WebSocket, to'lovlar, integratsiyalar",
        status: "locked",
        progress: 0,
        hours: 40,
        prerequisites: ["security", "mongodb-redis"],
        summary: "Socket.IO gateway, tashqi API, webhook imzosi, Payme/Click/Stripe va holatlar mashinasi.",
        outcomes: ["Masshtablanadigan WebSocket", "Xavfsiz webhook", "Ishonchli to'lov oqimi"],
        courseSlug: "realtime-integrations",
      },
    ],
  },
  {
    id: "operations",
    name: "DevOps va production",
    description: "Kodni konteynerlash, avtomatik chiqarish, kuzatish va masshtablash.",
    skills: [
      {
        id: "devops",
        name: "Docker, Git, CI/CD, monitoring",
        status: "locked",
        progress: 0,
        hours: 50,
        prerequisites: ["testing"],
        summary: "Dockerfile, compose, git workflow, pipeline, strukturali loglar, Prometheus, Grafana, Sentry.",
        outcomes: ["Kichik production image", "Yashil CI/CD pipeline", "Metrika va alertlar"],
        courseSlug: "docker-cicd-observability",
      },
      {
        id: "production",
        name: "Performance va production",
        status: "locked",
        progress: 0,
        hours: 45,
        prerequisites: ["devops", "microservices"],
        summary: "O'lchash, masshtablash, arxitektura standartlari, feature flag va yakuniy loyiha.",
        outcomes: ["Bottleneck topish", "Sig'imni hisoblash", "Vazifani production'gacha yetkazish"],
        courseSlug: "production-engineering",
      },
    ],
  },
  {
    id: "frontend",
    name: "Frontend bilan hamkorlik",
    description: "Ish e'lonidagi katta ustunlik: Vue 3 va Nuxt 3, frontend'ni API bilan ulash.",
    skills: [
      {
        id: "vue-nuxt",
        name: "Vue 3 va Nuxt 3",
        status: "locked",
        progress: 0,
        hours: 50,
        prerequisites: ["rest-api"],
        summary: "Reaktivlik, komponentlar, Pinia, Nuxt SSR, useFetch va API klient.",
        outcomes: ["Composition API", "Nuxt routing va SSR", "401/refresh va xatolarni to'g'ri boshqarish"],
        courseSlug: "vue-nuxt",
      },
    ],
  },
];

/** Id bo'yicha ko'nikma topish — prerequisite nomlarini ko'rsatish uchun kerak. */
export function findSkill(id: string) {
  for (const category of SKILL_CATEGORIES) {
    const skill = category.skills.find((s) => s.id === id);
    if (skill) return skill;
  }
  return undefined;
}

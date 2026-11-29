import { defineCourse } from "./define";

export const DEVOPS = defineCourse({
  slug: "docker-cicd-observability",
  title: "Docker, Git, CI/CD va monitoring",
  subtitle: "Ilovani konteynerlash, avtomatik deploy, loglar, metrikalar va xatolarni kuzatish.",
  difficulty: "intermediate",
  hours: 50,
  projectCount: 1,
  tags: ["Docker", "CI/CD", "Prometheus", "Sentry"],
  resources: [
    { label: "Docker Docs", url: "https://docs.docker.com/" },
    { label: "GitHub Actions", url: "https://docs.github.com/en/actions" },
    { label: "Prometheus — Overview", url: "https://prometheus.io/docs/introduction/overview/" },
    { label: "Sentry — Node.js", url: "https://docs.sentry.io/platforms/javascript/guides/node/" },
  ],
  sections: [
    {
      title: "Docker",
      difficulty: "intermediate",
      lessons: [
        {
          title: "Image, container va Dockerfile",
          minutes: 18,
          kind: "theory",
          hook: "Docker \"mening kompyuterimda ishlaydi\" muammosini yo'q qiladi: ilova o'z muhiti bilan birga yetkaziladi.",
          theory: [
            {
              heading: "Image va container",
              body: [
                "**Image** — ilova va uning muhiti (Node.js, kutubxonalar, kod) yozilgan, faqat o'qiladigan shablon. **Container** — image'dan ishga tushirilgan izolyatsiyalangan jarayon. Bitta image'dan o'nlab container yaratish mumkin, xuddi klassdan obyektlar kabi.",
                "Container virtual mashina emas: u host OS yadrosini bo'lishadi, shuning uchun soniyalarda ishga tushadi va kam resurs talab qiladi.",
              ],
            },
            {
              heading: "Qatlamlar va kesh",
              body: [
                "Dockerfile'dagi har bir ko'rsatma (`FROM`, `COPY`, `RUN`) yangi **qatlam** (layer) yaratadi va Docker ularni keshlaydi. Biror qatlam o'zgarsa, undan keyingi **barcha** qatlamlar qayta quriladi.",
                "Shuning uchun tartib muhim: avval kam o'zgaradigan narsalar (`package.json` va `npm ci`), keyin tez-tez o'zgaradigan kod (`COPY . .`). Aks holda har bir kod o'zgarishida barcha paketlar qayta o'rnatiladi va build 5 daqiqa davom etadi.",
              ],
            },
            {
              heading: "Asosiy buyruqlar",
              body: [
                "`docker build -t orders-api:1.4.0 .` — image yaratish. `docker run -p 3000:3000 --env-file .env orders-api:1.4.0` — container ishga tushirish. `docker ps`, `docker logs -f <id>`, `docker exec -it <id> sh` — kuzatish va ichiga kirish.",
                "`.dockerignore` fayli `node_modules`, `.git`, `.env` va test fayllarini build kontekstidan chiqaradi: build tezlashadi va secret'lar image'ga tushmaydi.",
              ],
            },
          ],
          samples: [
            {
              label: "Kesh uchun to'g'ri tartib",
              language: "dockerfile",
              code: `FROM node:20-alpine
WORKDIR /app

# 1. Avval faqat paket fayllari: kod o'zgarsa ham bu qatlam keshdan olinadi
COPY package.json package-lock.json ./
RUN npm ci

# 2. Keyin kod
COPY . .
RUN npm run build

EXPOSE 3000
CMD ["node", "dist/main.js"]`,
            },
            {
              label: ".dockerignore",
              language: "text",
              code: `node_modules
dist
.git
.env*
coverage
*.md`,
            },
          ],
          keyConcepts: [
            { term: "Image", meaning: "Ilova va muhitning o'zgarmas shabloni." },
            { term: "Container", meaning: "Image'dan ishga tushirilgan izolyatsiyalangan jarayon." },
            { term: "Layer", meaning: "Dockerfile ko'rsatmasi natijasi. Keshlanadi." },
            { term: ".dockerignore", meaning: "Build kontekstidan chiqariladigan fayllar ro'yxati." },
          ],
          mistakes: [
            { wrong: "COPY . . ni npm ci'dan oldin yozish", why: "Har kod o'zgarishida paketlar qayta o'rnatiladi va kesh ishlamaydi." },
            { wrong: ".env'ni image'ga COPY qilish", why: "Image'ni olgan har kim secret'larni ko'radi." },
            { wrong: "FROM node:latest", why: "Versiya kutilmaganda o'zgaradi. Aniq versiya ko'rsating: node:20-alpine." },
          ],
          realWorld: [
            "Ish e'lonidagi \"ilovalarni Docker yordamida konteynerlashtirish\" har bir servis uchun Dockerfile yozish va uni optimallashtirishni anglatadi.",
            "Kubernetes, AWS ECS, Google Cloud Run — barchasi Docker image'larini ishga tushiradi.",
            "Image'lar registry'da (Docker Hub, GHCR, ECR) versiya tegi bilan saqlanadi.",
          ],
          challenge: {
            prompt: "rebuiltSteps(prev, next) funksiyasini yozing. prev va next — Dockerfile qadamlari ro'yxati (har biri { instruction, hash }, hash — o'sha qadam kirishlarining xeshi). Docker keshi qoidasi: birinchi farq qiladigan qadamdan boshlab barcha keyingi qadamlar qayta quriladi. next bo'yicha { cached: son, rebuilt: [qayta quriladigan instruction'lar] } qaytaring.",
            starter: `function rebuiltSteps(prev, next) {
  // Yechimingiz
}`,
            solution: `function rebuiltSteps(prev, next) {
  let i = 0;
  while (i < next.length && prev[i] && prev[i].instruction === next[i].instruction && prev[i].hash === next[i].hash) i++;
  return { cached: i, rebuilt: next.slice(i).map((s) => s.instruction) };
}`,
            tests: [
              { call: `rebuiltSteps([{instruction:"FROM node",hash:"a"},{instruction:"COPY package.json",hash:"b"},{instruction:"RUN npm ci",hash:"c"},{instruction:"COPY . .",hash:"d"}], [{instruction:"FROM node",hash:"a"},{instruction:"COPY package.json",hash:"b"},{instruction:"RUN npm ci",hash:"c"},{instruction:"COPY . .",hash:"e"}])`, expected: { cached: 3, rebuilt: ["COPY . ."] } },
              { call: `rebuiltSteps([{instruction:"FROM node",hash:"a"},{instruction:"COPY . .",hash:"d"},{instruction:"RUN npm ci",hash:"c"}], [{instruction:"FROM node",hash:"a"},{instruction:"COPY . .",hash:"x"},{instruction:"RUN npm ci",hash:"c"}])`, expected: { cached: 1, rebuilt: ["COPY . .", "RUN npm ci"] } },
            ],
          },
          quiz: [
            {
              question: "Image va container farqi?",
              options: ["Farqi yo'q", "Image — shablon, container — undan ishga tushgan jarayon", "Container — fayl", "Image — virtual mashina"],
              answerIndex: 1,
              explanation: "Bitta image'dan ko'p container ishga tushirish mumkin.",
            },
            {
              question: "Nima uchun package.json alohida COPY qilinadi?",
              options: ["Xavfsizlik", "npm ci qatlami kod o'zgarganda ham keshdan olinishi uchun", "Docker talab qiladi", "Hajm uchun"],
              answerIndex: 1,
              explanation: "Paketlar o'zgarmasa, ular qayta o'rnatilmaydi.",
            },
            {
              question: ".dockerignore'ga nima kiradi?",
              options: ["src", "package.json", "node_modules va .env", "Dockerfile"],
              answerIndex: 2,
              explanation: "Ular build kontekstini kattalashtiradi va secret'larni oshkor qiladi.",
            },
          ],
        },
        {
          title: "Multi-stage build va production image",
          minutes: 15,
          kind: "practice",
          hook: "1.2 GB image o'rniga 150 MB: tezroq deploy, kamroq xarajat va kichikroq hujum yuzasi.",
          theory: [
            {
              heading: "Multi-stage build",
              body: [
                "Build uchun TypeScript, devDependencies va kompilyator kerak, production'da esa faqat `dist/` va production paketlari. **Multi-stage** Dockerfile'da birinchi bosqich (`builder`) kodni yig'adi, oxirgi bosqich esa toza image'dan boshlanib, faqat kerakli fayllarni `COPY --from=builder` bilan oladi.",
                "Natija: kichik image, unda kompilyator, test fayllari va devDependencies yo'q.",
              ],
            },
            {
              heading: "Production qoidalari",
              body: [
                "Container ichida ilova `root` emas, oddiy foydalanuvchi (`USER node`) sifatida ishlaydi. `NODE_ENV=production` o'rnatiladi. `HEALTHCHECK` yoki orkestrator darajasidagi `/health` endpoint holatni tekshiradi.",
                "Ilova `SIGTERM` signalini qabul qilganda **graceful shutdown** qiladi: yangi so'rovlarni qabul qilmaydi, joriylarini tugatadi, baza va broker ulanishlarini yopadi. NestJS'da `app.enableShutdownHooks()`.",
              ],
            },
          ],
          samples: [
            {
              label: "NestJS uchun multi-stage Dockerfile",
              language: "dockerfile",
              code: `# --- 1. Build ---
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build && npm prune --omit=dev

# --- 2. Runtime ---
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/prisma ./prisma
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]`,
            },
          ],
          keyConcepts: [
            { term: "Multi-stage", meaning: "Bir nechta FROM bosqichi: build va runtime ajratiladi." },
            { term: "COPY --from", meaning: "Oldingi bosqichdan faqat kerakli fayllarni olish." },
            { term: "Non-root user", meaning: "Container ichida root huquqisiz ishlash." },
            { term: "Graceful shutdown", meaning: "SIGTERM'da joriy ishlarni tugatib, to'g'ri yopilish." },
          ],
          mistakes: [
            { wrong: "Production image'da devDependencies", why: "Hajm 3–5 barobar katta va keraksiz kutubxonalar zaiflik manbai." },
            { wrong: "Container'da root sifatida ishlash", why: "Ilovadagi zaiflik orqali hujumchi container ichida to'liq huquq oladi." },
            { wrong: "SIGTERM'ni e'tiborsiz qoldirish", why: "Deploy paytida yarim bajarilgan so'rovlar uziladi." },
          ],
          realWorld: [
            "Trivy yoki Docker Scout image'dagi zaif paketlarni CI'da skanerlaydi.",
            "Distroless image'lar (gcr.io/distroless/nodejs) hatto shell'siz, minimal hajmda bo'ladi.",
            "Kubernetes pod'ni to'xtatishda avval SIGTERM yuboradi va 30 soniya kutadi.",
          ],
          challenge: {
            prompt: "stagesNeeded(stages, target) funksiyasini yozing. stages — { nom: { from: asosiy image yoki boshqa bosqich nomi, copyFrom: [bosqich nomlari] } }. target bosqichini qurish uchun kerak bo'lgan barcha bosqichlarni (target'ning o'zi ham) qurilish tartibida qaytaring: bog'liqliklar avval, bir darajadagilar stages kalitlari tartibida.",
            starter: `function stagesNeeded(stages, target) {
  // Yechimingiz
}`,
            solution: `function stagesNeeded(stages, target) {
  const order = [];
  const seen = new Set();
  function visit(name) {
    if (seen.has(name) || !stages[name]) return;
    seen.add(name);
    const deps = [stages[name].from, ...(stages[name].copyFrom || [])].filter((d) => d in stages);
    const sorted = Object.keys(stages).filter((k) => deps.includes(k));
    sorted.forEach(visit);
    order.push(name);
  }
  visit(target);
  return order;
}`,
            tests: [
              { call: `stagesNeeded({ deps: { from: "node:20" }, builder: { from: "deps" }, test: { from: "builder" }, runtime: { from: "node:20-alpine", copyFrom: ["builder"] } }, "runtime")`, expected: ["deps", "builder", "runtime"] },
              { call: `stagesNeeded({ a: { from: "alpine" }, b: { from: "alpine" }, c: { from: "alpine", copyFrom: ["b", "a"] } }, "c")`, expected: ["a", "b", "c"] },
            ],
          },
          quiz: [
            {
              question: "Multi-stage build'ning asosiy foydasi?",
              options: ["Tezroq kod", "Kichik va toza production image", "Ko'proq qatlamlar", "Kesh o'chadi"],
              answerIndex: 1,
              explanation: "Build vositalari yakuniy image'ga tushmaydi.",
            },
            {
              question: "Container'da ilova qaysi foydalanuvchi sifatida ishlashi kerak?",
              options: ["root", "Oddiy (masalan node)", "admin", "Farqi yo'q"],
              answerIndex: 1,
              explanation: "Minimal huquq tamoyili.",
            },
            {
              question: "NestJS'da SIGTERM'ni to'g'ri qayta ishlash uchun?",
              options: ["process.exit()", "app.enableShutdownHooks()", "setTimeout", "Hech narsa"],
              answerIndex: 1,
              explanation: "Shutdown hook'lar onModuleDestroy va beforeApplicationShutdown'ni chaqiradi.",
            },
          ],
        },
        {
          title: "docker compose: lokal muhit",
          minutes: 14,
          kind: "practice",
          hook: "Yangi dasturchi bitta buyruq bilan API, PostgreSQL, Redis va RabbitMQ'ni ishga tushira olishi kerak.",
          theory: [
            {
              heading: "Compose fayli",
              body: [
                "`docker-compose.yml` bir nechta servisni bitta faylda tasvirlaydi: image, portlar, environment, volume'lar va bog'liqliklar. `docker compose up -d` hammasini ishga tushiradi, `docker compose down` to'xtatadi. Servislar bir-birini **nomi** bo'yicha topadi: API ichida baza manzili `postgres:5432`, `localhost` emas.",
                "**Volume** ma'lumotni container o'chirilganda ham saqlaydi. `healthcheck` + `depends_on: condition: service_healthy` API'ni baza tayyor bo'lgandan keyin ishga tushiradi.",
              ],
            },
            {
              heading: ".env fayllari",
              body: [
                "Compose `.env` faylidagi o'zgaruvchilarni avtomatik o'qiydi va `${POSTGRES_PASSWORD}` kabi joylarga qo'yadi. Format oddiy: `KEY=value`, `#` bilan izoh, qiymat qo'shtirnoqda bo'lishi mumkin.",
                "Lokal compose production uchun emas: production'da orkestrator (Kubernetes, ECS) va boshqariladigan bazalar ishlatiladi.",
              ],
            },
          ],
          samples: [
            {
              label: "docker-compose.yml",
              language: "yaml",
              code: `services:
  api:
    build: .
    ports: ["3000:3000"]
    env_file: .env
    environment:
      DATABASE_URL: postgresql://app:\${POSTGRES_PASSWORD}@postgres:5432/repoly
      REDIS_URL: redis://redis:6379
      RABBITMQ_URL: amqp://rabbitmq:5672
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_started }

  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD}
      POSTGRES_DB: repoly
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      retries: 10

  redis:
    image: redis:7-alpine

  rabbitmq:
    image: rabbitmq:3-management-alpine
    ports: ["15672:15672"]

volumes:
  pgdata:`,
            },
          ],
          keyConcepts: [
            { term: "Service", meaning: "Compose'dagi bitta container ta'rifi." },
            { term: "Volume", meaning: "Container'dan tashqarida saqlanadigan ma'lumot." },
            { term: "Healthcheck", meaning: "Servis tayyorligini tekshiruvchi buyruq." },
            { term: "Service DNS", meaning: "Servislar bir-birini nomi bo'yicha topadi." },
          ],
          mistakes: [
            { wrong: "API ichida DATABASE_URL=localhost:5432", why: "Container ichida localhost — container'ning o'zi. Servis nomini yozing." },
            { wrong: "Baza uchun volume'siz ishlash", why: "docker compose down'dan keyin barcha ma'lumot yo'qoladi." },
            { wrong: "depends_on faqat ro'yxat bilan", why: "U faqat ishga tushish tartibini beradi, tayyorlikni emas. Healthcheck qo'shing." },
          ],
          realWorld: [
            "README'dagi \"docker compose up\" bitta qadami yangi dasturchini birinchi kunidan ishga tushiradi.",
            "Integration testlar CI'da ham compose yoki Testcontainers orqali servislarni ko'taradi.",
            "RabbitMQ management UI (15672 port) lokal debugging uchun qulay.",
          ],
          challenge: {
            prompt: "parseEnv(text) funksiyasini yozing. Har qator KEY=value. Bo'sh qatorlar va # bilan boshlanganlar e'tiborsiz. Kalit va qiymat atrofidagi bo'sh joylar olib tashlanadi. Qiymat qo'shtirnoq yoki bittalik tirnoq ichida bo'lsa, tirnoqlar olib tashlanadi. Birinchi = belgisidan keyingi hamma narsa qiymat (qiymatda = bo'lishi mumkin). Obyekt qaytaring.",
            starter: `function parseEnv(text) {
  // Yechimingiz
}`,
            solution: `function parseEnv(text) {
  const out = {};
  for (const raw of text.split("\\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    let value = line.slice(i + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}`,
            tests: [
              { call: `parseEnv("# baza\\nPOSTGRES_USER=app\\n\\nDATABASE_URL = postgres://a:b@db:5432/x?ssl=true\\nGREETING=\\"Salom dunyo\\"\\nTOKEN='abc=='")`, expected: { POSTGRES_USER: "app", DATABASE_URL: "postgres://a:b@db:5432/x?ssl=true", GREETING: "Salom dunyo", TOKEN: "abc==" } },
              { call: `parseEnv("")`, expected: {} },
            ],
          },
          quiz: [
            {
              question: "API container'i ichidan PostgreSQL'ga qanday murojaat qilinadi?",
              options: ["localhost:5432", "postgres:5432 (servis nomi)", "127.0.0.1", "Host IP"],
              answerIndex: 1,
              explanation: "Compose servislarni umumiy tarmoqda nomlari bo'yicha bog'laydi.",
            },
            {
              question: "Baza ma'lumoti down'dan keyin saqlanishi uchun?",
              options: ["Volume", "Port", "Healthcheck", "Restart"],
              answerIndex: 0,
              explanation: "Volume ma'lumotni container hayot siklidan tashqarida saqlaydi.",
            },
            {
              question: "API baza tayyor bo'lgandan keyin ishga tushishi uchun?",
              options: ["sleep 10", "healthcheck + condition: service_healthy", "restart: always", "Hech narsa"],
              answerIndex: 1,
              explanation: "Healthcheck haqiqiy tayyorlikni tekshiradi.",
            },
          ],
        },
      ],
    },
    {
      title: "Git va CI/CD",
      difficulty: "intermediate",
      lessons: [
        {
          title: "Git workflow va conventional commits",
          minutes: 16,
          kind: "practice",
          hook: "Toza git tarixi — loyihaning hujjati. U qachon, nima va nima uchun o'zgarganini aytib beradi.",
          theory: [
            {
              heading: "Branch strategiyasi",
              body: [
                "Eng ko'p tarqalgan: **trunk-based / GitHub flow** — `main` doim deploy qilishga tayyor, har bir vazifa qisqa umrli branch'da (`feat/order-cancel`), PR va review orqali `main`ga qo'shiladi. Uzoq yashaydigan branch'lar katta konfliktlarga olib keladi.",
                "`merge` tarixni saqlaydi, `rebase` esa commit'larni yangi asosga ko'chirib, chiziqli tarix yaratadi. Qoida: o'z lokal branch'ingizni rebase qiling, boshqalar ishlatayotgan umumiy branch'ni esa hech qachon rebase/force-push qilmang.",
              ],
            },
            {
              heading: "Conventional Commits",
              body: [
                "Format: `type(scope): tavsif`. Turlar: `feat` (yangi imkoniyat), `fix` (tuzatish), `refactor`, `test`, `docs`, `chore`, `perf`. Buzuvchi o'zgarish `!` (`feat(api)!: ...`) yoki `BREAKING CHANGE:` bilan belgilanadi.",
                "Bu formatdan avtomatik CHANGELOG va versiya chiqariladi (semantic-release): `fix` → PATCH, `feat` → MINOR, breaking → MAJOR.",
              ],
            },
          ],
          samples: [
            {
              label: "Kundalik oqim",
              language: "bash",
              code: `git switch -c feat/order-cancel
# ... kod yozish ...
git add -p                         # o'zgarishlarni qismlab ko'rib qo'shish
git commit -m "feat(orders): buyurtmani bekor qilish endpoint'i"
git fetch origin
git rebase origin/main             # main'dagi yangiliklar ustiga ko'chirish
git push -u origin feat/order-cancel
# GitHub'da PR ochiladi → review → CI yashil → merge`,
            },
            {
              label: "Commit misollari",
              language: "text",
              code: `feat(payments): Click to'lov tizimi integratsiyasi
fix(auth): refresh token qayta ishlatilganda sessiyani yopish
perf(orders): ro'yxat so'rovidagi N+1 ni bartaraf etish
feat(api)!: /v1/users javobidan legacy maydonlar olib tashlandi`,
            },
          ],
          keyConcepts: [
            { term: "Trunk-based", meaning: "Qisqa branch'lar va doim tayyor main." },
            { term: "Rebase", meaning: "Commit'larni yangi asos ustiga ko'chirish." },
            { term: "Conventional Commits", meaning: "type(scope): tavsif formatidagi commit xabarlari." },
            { term: "Semantic versioning", meaning: "Commit turlaridan avtomatik versiya chiqarish." },
          ],
          mistakes: [
            { wrong: "git push --force umumiy branch'ga", why: "Hamkasblar commit'larini yo'qotadi. Kerak bo'lsa --force-with-lease va faqat o'z branch'ingizga." },
            { wrong: "\"fix\", \"update\", \"asdf\" commit xabarlari", why: "Tarixdan hech narsa tushunib bo'lmaydi va CHANGELOG yaratilmaydi." },
            { wrong: "Bir oy yashaydigan feature branch", why: "Main bilan katta konfliktlar va og'ir merge. Kichik qismlarga bo'ling, feature flag ishlating." },
          ],
          realWorld: [
            "commitlint va husky commit xabari formatini lokal va CI'da tekshiradi.",
            "`git bisect` bug qaysi commit'da paydo bo'lganini ikkilik qidiruv bilan topadi.",
            "Branch protection qoidalari main'ga to'g'ridan-to'g'ri push'ni taqiqlaydi.",
          ],
          challenge: {
            prompt: "nextVersion(current, commits) funksiyasini yozing. current — \"1.4.2\". commits — commit xabarlari. Agar birortasida \"!:\" (type'dan keyin) yoki \"BREAKING CHANGE\" bo'lsa MAJOR oshadi (minor va patch 0). Aks holda \"feat\" bilan boshlangan bo'lsa MINOR (patch 0). Aks holda \"fix\" yoki \"perf\" bo'lsa PATCH. Hech biri bo'lmasa versiya o'zgarmaydi.",
            starter: `function nextVersion(current, commits) {
  // Yechimingiz
}`,
            solution: `function nextVersion(current, commits) {
  let [major, minor, patch] = current.split(".").map(Number);
  const breaking = commits.some((c) => /^\\w+(\\([^)]*\\))?!:/.test(c) || c.includes("BREAKING CHANGE"));
  const feat = commits.some((c) => /^feat(\\(|:)/.test(c));
  const fix = commits.some((c) => /^(fix|perf)(\\(|:)/.test(c));
  if (breaking) return [major + 1, 0, 0].join(".");
  if (feat) return [major, minor + 1, 0].join(".");
  if (fix) return [major, minor, patch + 1].join(".");
  return current;
}`,
            tests: [
              { call: `nextVersion("1.4.2", ["fix(auth): token", "docs: readme"])`, expected: "1.4.3" },
              { call: `nextVersion("1.4.2", ["fix: x", "feat(orders): cancel"])`, expected: "1.5.0" },
              { call: `nextVersion("1.4.2", ["feat(api)!: legacy maydonlar olib tashlandi"])`, expected: "2.0.0" },
              { call: `nextVersion("0.9.0", ["chore: deps", "test: orders"])`, expected: "0.9.0" },
            ],
          },
          quiz: [
            {
              question: "Qaysi branch'ni rebase qilish xavfsiz?",
              options: ["main", "Boshqalar ishlatayotgan umumiy branch", "Faqat o'zingiz ishlayotgan lokal branch", "release"],
              answerIndex: 2,
              explanation: "Rebase tarixni qayta yozadi, umumiy branch'da bu boshqalarni buzadi.",
            },
            {
              question: "feat commit'i versiyaning qaysi qismini oshiradi?",
              options: ["MAJOR", "MINOR", "PATCH", "Hech qaysi"],
              answerIndex: 1,
              explanation: "Yangi imkoniyat orqaga mos bo'lsa MINOR.",
            },
            {
              question: "Bug qaysi commit'da paydo bo'lganini topish uchun?",
              options: ["git log", "git bisect", "git stash", "git blame faqat"],
              answerIndex: 1,
              explanation: "bisect commit'lar orasida ikkilik qidiruv qiladi.",
            },
          ],
        },
        {
          title: "CI/CD pipeline",
          minutes: 18,
          kind: "theory",
          hook: "Har bir PR avtomatik tekshirilsa va main'ga qo'shilgan kod o'zi production'ga chiqsa, jamoa kuniga bir necha marta xavfsiz release qila oladi.",
          theory: [
            {
              heading: "CI: Continuous Integration",
              body: [
                "Har bir push va PR'da avtomatik: dependencies o'rnatish (`npm ci`, kesh bilan), lint, typecheck, unit testlar, integration testlar (servislar bilan), build. Biror bosqich yiqilsa, PR merge qilinmaydi. Tez CI (10 daqiqadan kam) jamoa tezligini belgilaydi.",
                "Bosqichlar parallel ishlashi mumkin (lint va test bir vaqtda), deploy esa faqat barcha tekshiruvlar o'tgandan keyin.",
              ],
            },
            {
              heading: "CD: Continuous Delivery/Deployment",
              body: [
                "main'ga merge → Docker image yig'iladi va commit SHA bilan teglanadi → registry'ga push → migratsiyalar → staging'ga deploy → smoke test → production (avtomatik yoki bir tugma bilan). Xato bo'lsa, oldingi image tegiga **rollback** qilinadi.",
                "Xavfsiz chiqarish strategiyalari: **rolling** (instance'lar birma-bir yangilanadi), **blue-green** (yangi muhit tayyorlanib, trafik bir zumda o'tkaziladi), **canary** (avval 5% foydalanuvchiga, metrikalar yaxshi bo'lsa — hammaga).",
              ],
            },
            {
              heading: "Jenkins va analoglari",
              body: [
                "GitHub Actions (`.github/workflows/*.yml`), GitLab CI (`.gitlab-ci.yml`) va Jenkins (`Jenkinsfile`) g'oyasi bir xil: trigger, job'lar, bosqichlar, secret'lar, artefaktlar. Bittasini yaxshi bilsangiz, qolganiga tez o'tasiz.",
                "Secret'lar pipeline sozlamalarida (GitHub Secrets, Jenkins Credentials) saqlanadi va loglarda avtomatik yashiriladi.",
              ],
            },
          ],
          samples: [
            {
              label: "GitHub Actions: CI + deploy",
              language: "yaml",
              code: `name: ci
on:
  pull_request:
  push: { branches: [main] }

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env: { POSTGRES_PASSWORD: test }
        ports: ["5432:5432"]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run lint && npm run typecheck
      - run: npm test -- --coverage
      - run: npm run test:e2e
        env: { DATABASE_URL: "postgresql://postgres:test@localhost:5432/postgres" }

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t ghcr.io/repoly/api:\${{ github.sha }} .
      - run: docker push ghcr.io/repoly/api:\${{ github.sha }}
      - run: ./scripts/deploy.sh \${{ github.sha }}`,
            },
            {
              label: "Jenkinsfile ekvivalenti",
              language: "groovy",
              code: `pipeline {
  agent any
  stages {
    stage('Install') { steps { sh 'npm ci' } }
    stage('Test')    { steps { sh 'npm run lint && npm test' } }
    stage('Build')   { steps { sh "docker build -t repoly/api:\${env.GIT_COMMIT} ." } }
    stage('Deploy')  { when { branch 'main' } steps { sh "./scripts/deploy.sh \${env.GIT_COMMIT}" } }
  }
}`,
            },
          ],
          keyConcepts: [
            { term: "CI", meaning: "Har o'zgarishni avtomatik yig'ish va tekshirish." },
            { term: "CD", meaning: "Tekshirilgan kodni avtomatik yoki bir tugma bilan deploy qilish." },
            { term: "Canary", meaning: "Yangi versiyani avval kichik foydalanuvchilar ulushiga chiqarish." },
            { term: "Rollback", meaning: "Muammoda oldingi versiyaga tez qaytish." },
          ],
          mistakes: [
            { wrong: "Image'ni faqat latest tegi bilan chiqarish", why: "Qaysi versiya ishlayotgani noma'lum va rollback qiyin. Commit SHA tegini ishlating." },
            { wrong: "Secret'ni workflow fayliga yozish", why: "U git tarixida qoladi. Pipeline secret'larini ishlating." },
            { wrong: "Testlar yiqilsa ham deploy davom etishi", why: "Buzilgan kod production'ga chiqadi. needs va shartlar bilan bog'lang." },
          ],
          realWorld: [
            "Ish e'lonida Jenkins ko'rsatilgan: enterprise kompaniyalarda u hali ham keng tarqalgan.",
            "Argo CD va Flux Kubernetes'da GitOps uslubida deploy qiladi: git'dagi holat — klasterdagi holat.",
            "Feature flag'lar kodni deploy qilishni va funksiyani yoqishni bir-biridan ajratadi.",
          ],
          challenge: {
            prompt: "runPipeline(steps) funksiyasini yozing. steps — [{ name, ok, needs?: [nomlar] }] tartibda. Qadam faqat barcha needs'i muvaffaqiyatli bo'lganda ishlaydi, aks holda \"skipped\". needs bo'lmasa, u ishlaydi. Har qadam holatini { nom: \"passed\"|\"failed\"|\"skipped\" } ko'rinishida qaytaring.",
            starter: `function runPipeline(steps) {
  // Yechimingiz
}`,
            solution: `function runPipeline(steps) {
  const result = {};
  for (const s of steps) {
    const blocked = (s.needs || []).some((n) => result[n] !== "passed");
    result[s.name] = blocked ? "skipped" : s.ok ? "passed" : "failed";
  }
  return result;
}`,
            tests: [
              { call: `runPipeline([{ name: "lint", ok: true }, { name: "test", ok: false }, { name: "build", ok: true, needs: ["lint", "test"] }, { name: "deploy", ok: true, needs: ["build"] }])`, expected: { lint: "passed", test: "failed", build: "skipped", deploy: "skipped" } },
              { call: `runPipeline([{ name: "test", ok: true }, { name: "build", ok: true, needs: ["test"] }, { name: "deploy", ok: true, needs: ["build"] }])`, expected: { test: "passed", build: "passed", deploy: "passed" } },
            ],
          },
          quiz: [
            {
              question: "Canary deployment nima?",
              options: ["Hamma serverni bir vaqtda yangilash", "Yangi versiyani avval kichik ulushga chiqarish", "Testsiz deploy", "Bazani zaxiralash"],
              answerIndex: 1,
              explanation: "Muammo bo'lsa, faqat kichik qism foydalanuvchilar ta'sirlanadi.",
            },
            {
              question: "Image tegi uchun eng yaxshi tanlov?",
              options: ["latest", "Commit SHA yoki versiya", "Sana", "Tasodifiy so'z"],
              answerIndex: 1,
              explanation: "Aniq teg qaysi kod ishlayotganini va rollback nuqtasini ko'rsatadi.",
            },
            {
              question: "PR'da CI qizil bo'lsa?",
              options: ["Baribir merge", "Muammoni tuzatib, yashil bo'lgach merge", "CI'ni o'chirish", "Testni o'chirish"],
              answerIndex: 1,
              explanation: "Yiqilgan tekshiruv — kod hali tayyor emasligi belgisi.",
            },
          ],
        },
      ],
    },
    {
      title: "Observability",
      difficulty: "advanced",
      lessons: [
        {
          title: "Strukturali loglash",
          minutes: 14,
          kind: "practice",
          hook: "Production'da debugger yo'q. Yaxshi loglar — muammo yuz bergan paytdagi yagona guvoh.",
          theory: [
            {
              heading: "Matn emas, JSON",
              body: [
                "`console.log(\"user \" + id + \" failed\")` qidirish va filtrlash uchun noqulay. **Strukturali log** — har bir yozuv JSON: `{ level, time, msg, requestId, userId, durationMs }`. Loki, ELK yoki Datadog'da `requestId = \"7f3a\"` bo'yicha bitta so'rovning barcha loglarini bir zumda topish mumkin.",
                "Node.js'da eng tez logger — **pino** (`nestjs-pino`). U har bir HTTP so'rovga avtomatik `reqId` qo'shadi va javob vaqtini yozadi.",
              ],
            },
            {
              heading: "Darajalar va kontekst",
              body: [
                "`error` — tuzatish kerak bo'lgan muammo. `warn` — g'alati, lekin tizim ishlayapti. `info` — muhim biznes hodisalar (buyurtma yaratildi). `debug` — faqat development'da. Production'da odatda `info` va undan yuqori.",
                "Har bir log kontekst bilan yoziladi: kim, nima, qaysi resurs, qancha vaqt. Lekin sezgir ma'lumot (parol, token, karta) **hech qachon** yozilmaydi.",
              ],
            },
          ],
          samples: [
            {
              label: "nestjs-pino va kontekstli log",
              language: "typescript",
              code: `@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? "info",
        genReqId: (req) => req.headers["x-request-id"] ?? randomUUID(),
        redact: ["req.headers.authorization", "req.body.password"],
      },
    }),
  ],
})
export class AppModule {}

// service ichida
this.logger.info({ orderId, userId, totalTiyin }, "Buyurtma yaratildi");
this.logger.error({ err, orderId, provider: "payme" }, "To'lov o'tmadi");`,
            },
            {
              label: "Natija (bitta qator JSON)",
              language: "json",
              code: `{"level":"error","time":1764410400000,"reqId":"7f3a1c","orderId":"o_981","provider":"payme","err":{"type":"TimeoutError","message":"timeout of 5000ms"},"msg":"To'lov o'tmadi"}`,
            },
          ],
          keyConcepts: [
            { term: "Structured log", meaning: "Har yozuv maydonlari bo'lgan JSON obyekt." },
            { term: "Log level", meaning: "error, warn, info, debug: muhimlik darajasi." },
            { term: "Request id", meaning: "Bitta so'rovning barcha loglarini bog'lovchi id." },
            { term: "Log aggregation", meaning: "Barcha servis loglarini bitta joyda yig'ish: Loki, ELK." },
          ],
          mistakes: [
            { wrong: "console.log production'da", why: "Daraja, kontekst va format yo'q, qidirish qiyin." },
            { wrong: "Xatoni log qilib, keyin yana throw qilib, yana log qilish", why: "Bitta xato bir nechta marta yoziladi va shovqin ko'payadi. Bir joyda loglang." },
            { wrong: "Har bir siklda info log", why: "Log hajmi va narxi portlaydi, muhim yozuvlar yo'qoladi." },
          ],
          realWorld: [
            "Ish e'lonidagi \"monitoring va loglash bilan ishlash\" talabining yarmi aynan shu.",
            "Grafana Loki'da LogQL bilan `{app=\"orders\"} |= \"error\" | json | provider=\"payme\"` kabi so'rovlar yoziladi.",
            "OpenTelemetry loglarga trace_id qo'shib, loglar va trace'larni bog'laydi.",
          ],
          challenge: {
            prompt: "formatLog(level, msg, context, minLevel) funksiyasini yozing. Darajalar tartibi: debug < info < warn < error. level minLevel'dan past bo'lsa null qaytaring. Aks holda JSON satr qaytaring: { level, msg, ...context } (shu kalit tartibida). context'dagi password yoki token kalitlari \"[REDACTED]\" bilan almashtirilsin.",
            starter: `function formatLog(level, msg, context, minLevel) {
  // Yechimingiz
}`,
            solution: `function formatLog(level, msg, context, minLevel) {
  const order = ["debug", "info", "warn", "error"];
  if (order.indexOf(level) < order.indexOf(minLevel)) return null;
  const safe = {};
  for (const [k, v] of Object.entries(context || {})) {
    safe[k] = /password|token/i.test(k) ? "[REDACTED]" : v;
  }
  return JSON.stringify({ level, msg, ...safe });
}`,
            tests: [
              { call: `formatLog("info", "Buyurtma yaratildi", { orderId: "o_1", token: "abc" }, "info")`, expected: "{\"level\":\"info\",\"msg\":\"Buyurtma yaratildi\",\"orderId\":\"o_1\",\"token\":\"[REDACTED]\"}" },
              { call: `formatLog("debug", "sikl", { i: 1 }, "info")`, expected: null },
              { call: `formatLog("error", "xato", {}, "warn")`, expected: "{\"level\":\"error\",\"msg\":\"xato\"}" },
            ],
          },
          quiz: [
            {
              question: "Strukturali logning asosiy afzalligi?",
              options: ["Chiroyli", "Maydonlar bo'yicha qidirish va filtrlash oson", "Kam joy", "Tezroq yoziladi har doim"],
              answerIndex: 1,
              explanation: "JSON maydonlari bo'yicha so'rov yozish mumkin.",
            },
            {
              question: "Production'da odatiy log darajasi?",
              options: ["debug", "info", "trace", "Hech narsa"],
              answerIndex: 1,
              explanation: "debug juda shovqinli va qimmat.",
            },
            {
              question: "Bitta so'rovning barcha servislardagi loglarini qanday bog'lash mumkin?",
              options: ["Vaqt bo'yicha", "requestId/trace_id orqali", "IP bo'yicha", "Mumkin emas"],
              answerIndex: 1,
              explanation: "Id header orqali uzatiladi va har bir logga qo'shiladi.",
            },
          ],
        },
        {
          title: "Prometheus, Grafana va Sentry",
          minutes: 20,
          kind: "theory",
          hook: "Foydalanuvchi shikoyat qilishidan oldin muammoni bilish — monitoringning maqsadi.",
          theory: [
            {
              heading: "Metrikalar va Prometheus",
              body: [
                "Prometheus har 15 soniyada servisning `/metrics` endpoint'idan raqamlarni yig'adi (pull). Metrika turlari: **Counter** (faqat o'sadi: so'rovlar soni, xatolar), **Gauge** (o'sadi va kamayadi: navbat uzunligi, xotira), **Histogram** (taqsimot: javob vaqti bucket'lari, p95/p99 hisoblash uchun).",
                "Har bir servis uchun asosiy **RED** metrikalar: **R**ate (sekundiga so'rovlar), **E**rrors (xato ulushi), **D**uration (kechikish p50/p95/p99). O'rtacha qiymat aldaydi: o'rtacha 100 ms bo'lsa ham, 5% foydalanuvchi 3 soniya kutayotgan bo'lishi mumkin. Shuning uchun percentile kuzatiladi.",
              ],
            },
            {
              heading: "Grafana va alertlar",
              body: [
                "Grafana Prometheus (metrikalar), Loki (loglar) va Tempo (trace'lar) ma'lumotlarini dashboard'larda ko'rsatadi. Alertlar simptom bo'yicha qo'yiladi: \"5xx ulushi 5 daqiqa davomida 2% dan yuqori\" yoki \"p95 > 1 s\". CPU 80% kabi sabab-alertlar ko'pincha shovqin beradi.",
                "**SLO** (Service Level Objective): \"so'rovlarning 99.9% muvaffaqiyatli va 95% i 300 ms dan tez\". SLO'dan qolgan **error budget** release tezligini boshqarish uchun ishlatiladi.",
              ],
            },
            {
              heading: "Sentry: xatolarni kuzatish",
              body: [
                "Sentry har bir kutilmagan xatoni stack trace, so'rov ma'lumoti, foydalanuvchi va release versiyasi bilan yig'adi, bir xil xatolarni guruhlaydi va yangi xato paydo bo'lganda xabar beradi. Source map'lar yuklansa, TypeScript kodidagi aniq qator ko'rinadi.",
                "Sentry'ga faqat **5xx** va kutilmagan xatolar yuboriladi. 404 va validatsiya xatolari shovqin bo'ladi. Performance monitoring sekin endpoint'lar va N+1 so'rovlarni ham ko'rsatadi.",
              ],
            },
          ],
          samples: [
            {
              label: "prom-client bilan HTTP metrikalar",
              language: "typescript",
              code: `const httpDuration = new Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP so'rov davomiyligi",
  labelNames: ["method", "route", "status"],
  buckets: [0.05, 0.1, 0.3, 0.5, 1, 3],
});

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest();
    const end = httpDuration.startTimer({ method: req.method, route: req.route?.path });
    return next.handle().pipe(
      finalize(() => end({ status: ctx.switchToHttp().getResponse().statusCode })),
    );
  }
}`,
            },
            {
              label: "PromQL: p95 va xato ulushi",
              language: "text",
              code: `# p95 javob vaqti, route bo'yicha
histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))

# 5xx ulushi
sum(rate(http_request_duration_seconds_count{status=~"5.."}[5m]))
  / sum(rate(http_request_duration_seconds_count[5m]))`,
            },
          ],
          keyConcepts: [
            { term: "Counter / Gauge / Histogram", meaning: "Prometheus'ning uch asosiy metrika turi." },
            { term: "p95", meaning: "So'rovlarning 95% i shu vaqtdan tez bajarilgan." },
            { term: "RED", meaning: "Rate, Errors, Duration: servis sog'ligining asosiy ko'rsatkichlari." },
            { term: "SLO", meaning: "Xizmat sifati bo'yicha o'lchanadigan maqsad." },
          ],
          mistakes: [
            { wrong: "Label'ga userId yoki orderId qo'yish", why: "Har qiymat yangi vaqt qatori yaratadi (high cardinality) va Prometheus to'lib qoladi." },
            { wrong: "Faqat o'rtacha javob vaqtini kuzatish", why: "Sekin so'rovlar o'rtachada yashirinadi. p95/p99 ni kuzating." },
            { wrong: "Barcha 4xx xatolarni Sentry'ga yuborish", why: "Muhim xatolar shovqin ichida yo'qoladi va kvota tugaydi." },
          ],
          realWorld: [
            "Ish e'lonida Prometheus, Grafana va Sentry \"katta ustunlik\" sifatida sanalgan.",
            "On-call dasturchiga alert PagerDuty yoki Telegram bot orqali keladi.",
            "Release'dan keyin Grafana'da xato ulushi va p95 kuzatiladi: oshsa, rollback qilinadi.",
          ],
          challenge: {
            prompt: "percentile(values, p) funksiyasini yozing (nearest-rank usuli). values — javob vaqtlari (tartibsiz). Saralang, rank = ceil(p / 100 * n), natija — sorted[rank - 1]. Bo'sh massiv uchun null. p 0 bo'lsa eng kichik qiymat.",
            starter: `function percentile(values, p) {
  // Yechimingiz
}`,
            solution: `function percentile(values, p) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const rank = Math.max(1, Math.ceil((p / 100) * sorted.length));
  return sorted[rank - 1];
}`,
            tests: [
              { call: `percentile([120, 80, 95, 3000, 110, 90, 100, 105, 85, 115], 95)`, expected: 3000 },
              { call: `percentile([120, 80, 95, 3000, 110, 90, 100, 105, 85, 115], 50)`, expected: 100 },
              { call: `percentile([], 99)`, expected: null },
              { call: `percentile([5, 1, 3], 0)`, expected: 1 },
            ],
          },
          quiz: [
            {
              question: "Javob vaqti taqsimoti uchun qaysi metrika turi?",
              options: ["Counter", "Gauge", "Histogram", "Label"],
              answerIndex: 2,
              explanation: "Histogram bucket'lari orqali percentile hisoblanadi.",
            },
            {
              question: "Nima uchun userId label'ga qo'yilmaydi?",
              options: ["Xavfsizlik", "High cardinality: vaqt qatorlari soni portlaydi", "Prometheus string qabul qilmaydi", "Grafana ko'rsatmaydi"],
              answerIndex: 1,
              explanation: "Har bir noyob qiymat alohida vaqt qatori bo'ladi.",
            },
            {
              question: "Sentry'ga qaysi xatolar yuboriladi?",
              options: ["Hamma 4xx", "Kutilmagan 5xx xatolar", "Faqat 404", "Hech qanday"],
              answerIndex: 1,
              explanation: "Kutilgan mijoz xatolari shovqin hosil qiladi.",
            },
          ],
        },
      ],
    },
  ],
});

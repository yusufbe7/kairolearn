import { defineCourse } from "./define";

export const VUE_NUXT = defineCourse({
  slug: "vue-nuxt",
  title: "Vue 3 va Nuxt 3",
  subtitle: "Reaktivlik, komponentlar, Pinia, Nuxt SSR va frontend'ni backend API bilan ulash.",
  difficulty: "intermediate",
  hours: 50,
  projectCount: 1,
  tags: ["Vue 3", "Nuxt 3", "Pinia"],
  resources: [
    { label: "Vue 3 hujjatlari", url: "https://vuejs.org/guide/introduction.html" },
    { label: "Nuxt 3 hujjatlari", url: "https://nuxt.com/docs" },
    { label: "Pinia", url: "https://pinia.vuejs.org/" },
  ],
  sections: [
    {
      title: "Vue 3",
      difficulty: "intermediate",
      lessons: [
        {
          title: "Reaktivlik: ref, reactive, computed, watch",
          minutes: 18,
          kind: "theory",
          hook: "Vue'da ma'lumot o'zgarganda interfeys o'zi yangilanadi. Bu \"sehr\" Proxy asosidagi reaktivlik tizimi va uni tushunish xatolarning yarmini yo'q qiladi.",
          theory: [
            {
              heading: "ref va reactive",
              body: [
                "`ref(0)` har qanday qiymatni reaktiv qutiga o'raydi: JavaScript'da `.value` orqali o'qiladi va yoziladi, template'da esa `.value`siz. `reactive({...})` obyektning o'zini Proxy bilan o'raydi va maydonlarga to'g'ridan-to'g'ri murojaat qilinadi.",
                "Vue Proxy orqali qaysi effekt (render, computed) qaysi maydonni **o'qiganini** kuzatadi (track) va maydon **yozilganda** faqat o'sha effektlarni qayta ishga tushiradi (trigger). Shuning uchun `reactive` obyektni destrukturizatsiya qilsangiz (`const { count } = state`), reaktivlik yo'qoladi: `toRefs` kerak.",
              ],
            },
            {
              heading: "computed va watch",
              body: [
                "`computed` boshqa reaktiv qiymatlardan hisoblanadigan qiymat: natija **keshlanadi** va bog'liqliklar o'zgarmaguncha qayta hisoblanmaydi. Hosila ma'lumot uchun doim computed (savatdagi jami summa).",
                "`watch` yon ta'sirlar uchun: qiymat o'zgarganda API chaqirish, localStorage'ga yozish. `watchEffect` ichida o'qilgan barcha reaktiv qiymatlarni avtomatik kuzatadi. Qoida: hisoblash — computed, harakat — watch.",
              ],
            },
          ],
          samples: [
            {
              label: "<script setup> bilan savat",
              language: "vue",
              code: `<script setup lang="ts">
import { ref, computed, watch } from "vue";

const items = ref<{ title: string; priceTiyin: number; qty: number }[]>([]);
const promo = ref("");

const total = computed(() =>
  items.value.reduce((sum, i) => sum + i.priceTiyin * i.qty, 0),
);

watch(promo, async (code) => {
  if (code.length >= 4) await validatePromo(code);   // yon ta'sir
});
</script>

<template>
  <p>Jami: {{ (total / 100).toLocaleString() }} so'm</p>
  <input v-model="promo" placeholder="Promokod" />
</template>`,
            },
          ],
          keyConcepts: [
            { term: "ref", meaning: "Reaktiv quti: JS'da .value bilan ishlatiladi." },
            { term: "reactive", meaning: "Obyektni Proxy bilan to'liq reaktiv qilish." },
            { term: "computed", meaning: "Keshlanadigan hosila qiymat." },
            { term: "watch", meaning: "O'zgarishga javoban yon ta'sir bajarish." },
          ],
          mistakes: [
            { wrong: "const { count } = reactive(state)", why: "Destrukturizatsiya reaktivlikni uzadi. toRefs yoki storeToRefs ishlating." },
            { wrong: "Hisoblangan qiymatni watch bilan boshqa ref'ga yozish", why: "Ortiqcha kod va kechikish. computed yetarli." },
            { wrong: "JS ichida ref'ni .value'siz solishtirish", why: "if (count > 5) ref obyektini solishtiradi, qiymatni emas." },
          ],
          realWorld: [
            "Ish e'lonida Vue 3/Nuxt 3 \"katta ustunlik\": backend dasturchi frontend bilan bir tilda gaplashishi kerak.",
            "Filtrlar, savat summasi, forma validatsiyasi holati computed bilan hisoblanadi.",
            "Qidiruv maydoni o'zgarganda debounce bilan API chaqirish watch orqali qilinadi.",
          ],
          challenge: {
            prompt: "Mini reaktivlik yozing: observe(target, onChange). Proxy qaytarsin: maydonga yangi qiymat yozilganda va u eskisidan farq qilsa, onChange(kalit, yangiQiymat) chaqirilsin. Bir xil qiymat yozilsa chaqirilmasin.",
            starter: `function observe(target, onChange) {
  // Yechimingiz
}`,
            solution: `function observe(target, onChange) {
  return new Proxy(target, {
    set(obj, key, value) {
      const old = obj[key];
      obj[key] = value;
      if (old !== value) onChange(key, value);
      return true;
    },
  });
}`,
            tests: [
              { call: `(() => { const log = []; const s = observe({ count: 0 }, (k, v) => log.push(k + "=" + v)); s.count++; s.count = 5; s.count = 5; return log; })()`, expected: ["count=1", "count=5"] },
              { call: `(() => { const log = []; const s = observe({}, (k) => log.push(k)); s.name = "Ali"; return [log, s.name]; })()`, expected: [["name"], "Ali"] },
            ],
          },
          quiz: [
            {
              question: "Savatdagi jami summa uchun nima ishlatiladi?",
              options: ["watch", "computed", "ref + qo'lda yangilash", "onMounted"],
              answerIndex: 1,
              explanation: "Hosila qiymat computed bilan keshlanadi va avtomatik yangilanadi.",
            },
            {
              question: "Vue reaktivligi qaysi JS mexanizmiga asoslangan?",
              options: ["setInterval", "Proxy", "Object.freeze", "eval"],
              answerIndex: 1,
              explanation: "Proxy o'qish va yozishni ushlab, bog'liqliklarni kuzatadi.",
            },
            {
              question: "Qiymat o'zgarganda API chaqirish uchun?",
              options: ["computed", "watch", "v-if", "provide"],
              answerIndex: 1,
              explanation: "Yon ta'sirlar watch'da bajariladi.",
            },
          ],
        },
        {
          title: "Komponentlar: props, emits va slots",
          minutes: 16,
          kind: "practice",
          hook: "Yaxshi komponent ma'lumotni props orqali oladi, o'zgarishni event bilan xabar qiladi va hech qachon ota-onasining holatini to'g'ridan-to'g'ri o'zgartirmaydi.",
          theory: [
            {
              heading: "Bir tomonlama ma'lumot oqimi",
              body: [
                "Ma'lumot **pastga** props orqali, o'zgarish **yuqoriga** event (`emit`) orqali oqadi. Bola komponent props'ni o'zgartirmaydi: u `emit(\"update\", value)` qiladi va ota-ona o'z holatini yangilaydi. `v-model` aynan shu kelishuvning qisqa yozuvi (`modelValue` + `update:modelValue`).",
                "`defineProps` va `defineEmits` TypeScript turlari bilan e'lon qilinadi, shunda noto'g'ri prop yoki event nomi kompilyatsiyada aniqlanadi.",
              ],
            },
            {
              heading: "Slots va composition",
              body: [
                "**Slot** komponent ichiga tashqaridan kontent qo'yish imkonini beradi: `Modal`, `Card`, `Table` kabi umumiy komponentlar sarlavha va tanani slot orqali oladi. Scoped slot esa bola komponent ma'lumotini ota-onaga qaytarib beradi (`#row=\"{ item }\"`).",
                "Komponent kichik va bitta vazifali bo'lsin. Ko'p joyda takrorlanadigan mantiq (ma'lumot yuklash, forma holati) komponentdan **composable**'ga chiqariladi.",
              ],
            },
          ],
          samples: [
            {
              label: "Turli props va emits",
              language: "vue",
              code: `<script setup lang="ts">
const props = withDefaults(defineProps<{
  modelValue: number;
  min?: number;
  max?: number;
}>(), { min: 1, max: 99 });

const emit = defineEmits<{ "update:modelValue": [value: number] }>();

function change(delta: number) {
  const next = Math.min(props.max, Math.max(props.min, props.modelValue + delta));
  emit("update:modelValue", next);         // props'ni o'zgartirmaymiz
}
</script>

<template>
  <button @click="change(-1)">−</button>
  <span>{{ modelValue }}</span>
  <button @click="change(1)">+</button>
</template>

<!-- Ishlatish: <QuantityInput v-model="qty" :max="stock" /> -->`,
            },
          ],
          keyConcepts: [
            { term: "Props", meaning: "Ota-onadan bolaga beriladigan, faqat o'qiladigan ma'lumot." },
            { term: "Emit", meaning: "Boladan ota-onaga event yuborish." },
            { term: "v-model", meaning: "modelValue prop + update:modelValue event kelishuvi." },
            { term: "Slot", meaning: "Komponent ichiga tashqaridan kontent joylash." },
          ],
          mistakes: [
            { wrong: "props.modelValue++ bola komponentda", why: "Props faqat o'qiladi, Vue ogohlantiradi va ma'lumot oqimi buziladi." },
            { wrong: "Hamma narsani bitta 800 qatorli komponentda", why: "Qayta ishlatish va testlash imkonsiz bo'ladi." },
            { wrong: "Prop turlarini e'lon qilmaslik", why: "Noto'g'ri ma'lumot jim o'tib ketadi va xato kech topiladi." },
          ],
          realWorld: [
            "UI kit'lar (Vuetify, PrimeVue, Naive UI) props/emits/slots ustiga qurilgan.",
            "Admin panel jadvallarida scoped slot har bir ustunni moslashtirish uchun ishlatiladi.",
            "Frontend va backend kelishuvi: komponent props'lari ko'pincha API DTO'lariga mos keladi.",
          ],
          challenge: {
            prompt: "resolveProps(passed, definition) funksiyasini yozing. definition — { nom: { type: \"string\"|\"number\"|\"boolean\", required?, default? } }. Natija { props, warnings }: props — har bir ta'riflangan prop qiymati (berilmagan bo'lsa default, u ham bo'lmasa undefined emas — kalit qo'shilmaydi). warnings: majburiy prop yo'q → \"Missing required prop: <nom>\", tur mos emas → \"Invalid prop: <nom>\" (noto'g'ri qiymat props'ga qo'shilmaydi). Ta'riflanmagan prop'lar e'tiborsiz qoldiriladi.",
            starter: `function resolveProps(passed, definition) {
  // Yechimingiz
}`,
            solution: `function resolveProps(passed, definition) {
  const props = {};
  const warnings = [];
  for (const [name, def] of Object.entries(definition)) {
    const value = passed[name];
    if (value === undefined) {
      if (def.required) warnings.push("Missing required prop: " + name);
      else if (def.default !== undefined) props[name] = def.default;
      continue;
    }
    if (typeof value !== def.type) {
      warnings.push("Invalid prop: " + name);
      continue;
    }
    props[name] = value;
  }
  return { props, warnings };
}`,
            tests: [
              { call: `resolveProps({ modelValue: 3, extra: 1 }, { modelValue: { type: "number", required: true }, min: { type: "number", default: 1 }, max: { type: "number", default: 99 } })`, expected: { props: { modelValue: 3, min: 1, max: 99 }, warnings: [] } },
              { call: `resolveProps({ label: 5 }, { label: { type: "string" }, value: { type: "number", required: true } })`, expected: { props: {}, warnings: ["Invalid prop: label", "Missing required prop: value"] } },
            ],
          },
          quiz: [
            {
              question: "Bola komponent qiymatni o'zgartirmoqchi. To'g'ri yo'l?",
              options: ["props'ni o'zgartirish", "emit orqali ota-onaga xabar berish", "Global o'zgaruvchi", "DOM'ni o'zgartirish"],
              answerIndex: 1,
              explanation: "Ma'lumot egasi ota-ona, u o'zgarishni o'zi qiladi.",
            },
            {
              question: "v-model komponentda qaysi juftlikka aylanadi?",
              options: ["value + input", "modelValue + update:modelValue", "data + change", "prop + watch"],
              answerIndex: 1,
              explanation: "Vue 3'da v-model shu kelishuvdan foydalanadi.",
            },
            {
              question: "Modal ichidagi kontentni tashqaridan berish uchun?",
              options: ["Props'da HTML satr", "Slot", "Emit", "Watch"],
              answerIndex: 1,
              explanation: "Slot kontentni xavfsiz va moslashuvchan joylaydi.",
            },
          ],
        },
        {
          title: "Composables va Pinia",
          minutes: 17,
          kind: "practice",
          hook: "Foydalanuvchi, savat va til sozlamasi ko'p sahifada kerak. Pinia ularni bitta, turli va devtools'da ko'rinadigan joyda saqlaydi.",
          theory: [
            {
              heading: "Composable",
              body: [
                "Composable — `use` bilan boshlanadigan funksiya bo'lib, reaktiv holat va mantiqni qayta ishlatish uchun qaytaradi: `useDebounce`, `usePagination`, `useForm`. U komponent ichida chaqiriladi va har chaqiruvda o'z holatiga ega bo'ladi.",
                "Holat bir nechta komponent o'rtasida **umumiy** bo'lishi kerak bo'lsa (joriy foydalanuvchi), composable emas, store ishlatiladi.",
              ],
            },
            {
              heading: "Pinia store",
              body: [
                "Pinia — Vue'ning rasmiy holat menejeri. Store'da `state` (ma'lumot), `getters` (computed) va `actions` (o'zgartiruvchi funksiyalar, async ham) bo'ladi. Setup uslubida store oddiy composable kabi yoziladi: `ref` — state, `computed` — getter, funksiya — action.",
                "Komponentda store'dan maydonlarni olishda `storeToRefs(store)` ishlatiladi, aks holda reaktivlik yo'qoladi. Action'lar to'g'ridan-to'g'ri destrukturizatsiya qilinishi mumkin.",
              ],
            },
          ],
          samples: [
            {
              label: "Savat store'i",
              language: "typescript",
              code: `export const useCartStore = defineStore("cart", () => {
  const items = ref<CartItem[]>([]);

  const count = computed(() => items.value.reduce((n, i) => n + i.qty, 0));
  const totalTiyin = computed(() => items.value.reduce((s, i) => s + i.qty * i.priceTiyin, 0));

  function add(product: Product, qty = 1) {
    const existing = items.value.find((i) => i.productId === product.id);
    if (existing) existing.qty += qty;
    else items.value.push({ productId: product.id, priceTiyin: product.priceTiyin, qty });
  }

  async function checkout() {
    const { data } = await useApi().post("/orders", { items: items.value });
    items.value = [];
    return data;
  }

  return { items, count, totalTiyin, add, checkout };
});

// Komponentda
const cart = useCartStore();
const { count, totalTiyin } = storeToRefs(cart);`,
            },
          ],
          keyConcepts: [
            { term: "Composable", meaning: "Reaktiv mantiqni qayta ishlatish uchun use* funksiya." },
            { term: "Pinia store", meaning: "Ilova bo'ylab umumiy holat: state, getters, actions." },
            { term: "storeToRefs", meaning: "Store maydonlarini reaktivlikni saqlab destrukturizatsiya qilish." },
            { term: "Action", meaning: "Store holatini o'zgartiruvchi (async ham bo'ladigan) funksiya." },
          ],
          mistakes: [
            { wrong: "const { count } = useCartStore()", why: "count reaktiv bo'lmay qoladi. storeToRefs ishlating." },
            { wrong: "Har narsani global store'ga qo'yish", why: "Faqat bitta sahifaga tegishli holat komponentda yoki composable'da tursin." },
            { wrong: "Komponent ichida store.items.push() qilish", why: "Mantiq tarqaladi. O'zgarishlar action orqali." },
          ],
          realWorld: [
            "Auth store foydalanuvchi va access token'ni saqlaydi va API klient interceptor'i undan foydalanadi.",
            "Nuxt'da Pinia SSR bilan ishlaydi: server'da to'ldirilgan holat mijozga uzatiladi.",
            "Vue Devtools'da Pinia holati va action tarixi ko'rinadi, bu debugging'ni osonlashtiradi.",
          ],
          challenge: {
            prompt: "createCart() funksiyasini yozing. { add(product, qty = 1), remove(productId), count(), total() } qaytarsin. product — { id, priceTiyin }. add bir xil mahsulotni qo'shsa qty oshadi. remove mahsulotni butunlay olib tashlaydi. count — jami dona, total — jami summa.",
            starter: `function createCart() {
  // Yechimingiz
}`,
            solution: `function createCart() {
  const items = [];
  return {
    add(product, qty = 1) {
      const existing = items.find((i) => i.id === product.id);
      if (existing) existing.qty += qty;
      else items.push({ id: product.id, priceTiyin: product.priceTiyin, qty });
    },
    remove(productId) {
      const i = items.findIndex((x) => x.id === productId);
      if (i >= 0) items.splice(i, 1);
    },
    count: () => items.reduce((n, i) => n + i.qty, 0),
    total: () => items.reduce((s, i) => s + i.qty * i.priceTiyin, 0),
  };
}`,
            tests: [
              { call: `(() => { const c = createCart(); c.add({ id: "p1", priceTiyin: 1000 }); c.add({ id: "p1", priceTiyin: 1000 }, 2); c.add({ id: "p2", priceTiyin: 500 }); return [c.count(), c.total()]; })()`, expected: [4, 3500] },
              { call: `(() => { const c = createCart(); c.add({ id: "p1", priceTiyin: 1000 }); c.remove("p1"); c.remove("yoq"); return [c.count(), c.total()]; })()`, expected: [0, 0] },
            ],
          },
          quiz: [
            {
              question: "Joriy foydalanuvchi ma'lumoti qayerda saqlanadi?",
              options: ["Har komponentda alohida", "Pinia store'da", "localStorage'da faqat", "URL'da"],
              answerIndex: 1,
              explanation: "Ko'p sahifada kerak bo'lgan umumiy holat store'ga tegishli.",
            },
            {
              question: "Store maydonlarini reaktiv olish uchun?",
              options: ["toRaw", "storeToRefs", "JSON.parse", "markRaw"],
              answerIndex: 1,
              explanation: "storeToRefs har bir maydonni ref sifatida qaytaradi.",
            },
            {
              question: "useDebounce kabi qayta ishlatiladigan mantiq nima deyiladi?",
              options: ["Directive", "Composable", "Plugin", "Mixin"],
              answerIndex: 1,
              explanation: "Composition API'da qayta ishlatiladigan mantiq composable'lar orqali.",
            },
          ],
        },
      ],
    },
    {
      title: "Nuxt 3 va integratsiya",
      difficulty: "intermediate",
      lessons: [
        {
          title: "Nuxt 3: routing, SSR va useFetch",
          minutes: 18,
          kind: "theory",
          hook: "Nuxt — Vue uchun Next.js: fayl asosidagi routing, server rendering va ma'lumot yuklash bir joyda.",
          theory: [
            {
              heading: "Fayl asosidagi routing",
              body: [
                "`pages/` papkasidagi har bir `.vue` fayl marshrut bo'ladi: `pages/index.vue` → `/`, `pages/orders/index.vue` → `/orders`, `pages/orders/[id].vue` → `/orders/:id`, `pages/docs/[...slug].vue` → `/docs/*` (catch-all). Parametr `useRoute().params.id` orqali olinadi.",
                "`layouts/` sahifalarning umumiy qobig'i, `middleware/` esa sahifaga o'tishdan oldin ishlaydigan funksiyalar (masalan auth tekshiruvi: login qilmagan bo'lsa `/login`ga yo'naltirish).",
              ],
            },
            {
              heading: "SSR va ma'lumot yuklash",
              body: [
                "Nuxt sahifani **serverda** render qilib, tayyor HTML yuboradi (tez birinchi ko'rinish va SEO), keyin brauzerda **hydration** bo'ladi. `useFetch(\"/api/products\")` serverda ma'lumotni yuklaydi, natijani HTML bilan birga uzatadi va brauzerda qayta so'rov yubormaydi.",
                "`useFetch` `data`, `pending`, `error` va `refresh` qaytaradi. Kalit (`key`) bir xil bo'lsa, natija dedup qilinadi. Faqat brauzerda kerak bo'lgan narsalar (`window`, `localStorage`) `onMounted` yoki `<ClientOnly>` ichida ishlatiladi.",
              ],
            },
            {
              heading: "Server routes",
              body: [
                "`server/api/` papkasidagi fayllar Nuxt'ning o'z backend endpoint'lari bo'ladi (Nitro): `server/api/health.get.ts`. Ular BFF (backend for frontend) sifatida ishlatiladi: frontend uchun bir nechta servisdan ma'lumot yig'ish yoki secret'ni brauzerdan yashirish.",
                "`runtimeConfig` server va public sozlamalarni ajratadi: `runtimeConfig.apiSecret` faqat serverda, `runtimeConfig.public.apiBase` esa brauzerda ham mavjud.",
              ],
            },
          ],
          samples: [
            {
              label: "pages/orders/[id].vue",
              language: "vue",
              code: `<script setup lang="ts">
definePageMeta({ middleware: "auth" });

const route = useRoute();
const { data: order, pending, error } = await useFetch(\`/orders/\${route.params.id}\`, {
  baseURL: useRuntimeConfig().public.apiBase,
  key: \`order-\${route.params.id}\`,
});
</script>

<template>
  <p v-if="pending">Yuklanmoqda…</p>
  <p v-else-if="error">Buyurtma topilmadi</p>
  <OrderDetails v-else :order="order" />
</template>`,
            },
            {
              label: "middleware/auth.ts",
              language: "typescript",
              code: `export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore();
  if (!auth.isLoggedIn) {
    return navigateTo({ path: "/login", query: { redirect: to.fullPath } });
  }
});`,
            },
          ],
          keyConcepts: [
            { term: "File-based routing", meaning: "pages/ papkasidagi fayllar avtomatik marshrutga aylanadi." },
            { term: "SSR", meaning: "Sahifani serverda HTML qilib render qilish." },
            { term: "Hydration", meaning: "Server HTML'iga brauzerda interaktivlik qo'shish." },
            { term: "useFetch", meaning: "SSR'ga mos ma'lumot yuklash composable'i." },
          ],
          mistakes: [
            { wrong: "setup ichida to'g'ridan-to'g'ri localStorage", why: "Serverda window yo'q va SSR xato beradi. onMounted ishlating." },
            { wrong: "useFetch o'rniga onMounted ichida fetch", why: "Ma'lumot SSR'da yuklanmaydi va SEO hamda birinchi ko'rinish yomonlashadi." },
            { wrong: "Secret'ni runtimeConfig.public'ga qo'yish", why: "U brauzer bundle'ida hammaga ko'rinadi." },
          ],
          realWorld: [
            "E-commerce mahsulot sahifalari SEO uchun Nuxt SSR bilan quriladi.",
            "Admin panellar ko'pincha SPA rejimida (ssr: false) ishlaydi.",
            "Nuxt server routes NestJS API oldida yupqa BFF qatlami vazifasini bajaradi.",
          ],
          challenge: {
            prompt: "fileToRoute(path) funksiyasini yozing. path — \"pages/...\" bilan boshlanadigan .vue fayl. Qoidalar: \"pages/\" va \".vue\" olib tashlanadi; oxiridagi \"index\" segmenti olib tashlanadi; [id] → :id; [...slug] → :slug(.*)*. Natija \"/\" bilan boshlanadi, bo'sh bo'lsa \"/\".",
            starter: `function fileToRoute(path) {
  // Yechimingiz
}`,
            solution: `function fileToRoute(path) {
  const segments = path.replace(/^pages\\//, "").replace(/\\.vue$/, "").split("/");
  if (segments[segments.length - 1] === "index") segments.pop();
  const mapped = segments.map((s) =>
    s.replace(/^\\[\\.\\.\\.(\\w+)\\]$/, ":$1(.*)*").replace(/^\\[(\\w+)\\]$/, ":$1"),
  );
  return "/" + mapped.join("/");
}`,
            tests: [
              { call: `fileToRoute("pages/index.vue")`, expected: "/" },
              { call: `fileToRoute("pages/orders/[id].vue")`, expected: "/orders/:id" },
              { call: `fileToRoute("pages/orders/index.vue")`, expected: "/orders" },
              { call: `fileToRoute("pages/docs/[...slug].vue")`, expected: "/docs/:slug(.*)*" },
              { call: `fileToRoute("pages/users/[id]/settings.vue")`, expected: "/users/:id/settings" },
            ],
          },
          quiz: [
            {
              question: "pages/orders/[id].vue qaysi marshrut?",
              options: ["/orders", "/orders/:id", "/[id]", "/orders/id"],
              answerIndex: 1,
              explanation: "Kvadrat qavs dinamik parametrni bildiradi.",
            },
            {
              question: "SSR'da ma'lumot yuklash uchun?",
              options: ["onMounted + fetch", "useFetch", "setTimeout", "localStorage"],
              answerIndex: 1,
              explanation: "useFetch serverda yuklab, natijani mijozga uzatadi.",
            },
            {
              question: "Brauzerda ko'rinmasligi kerak bo'lgan kalit qayerda?",
              options: ["runtimeConfig.public", "runtimeConfig (public'siz)", "nuxt.config ichida matn sifatida", "Komponentda"],
              answerIndex: 1,
              explanation: "Public bo'lmagan runtimeConfig faqat serverda mavjud.",
            },
          ],
        },
        {
          title: "Frontend'ni backend API bilan integratsiya qilish",
          minutes: 18,
          kind: "practice",
          hook: "API to'g'ri ishlasa-yu, frontend 401 da cheksiz aylansa yoki validatsiya xatolarini ko'rsatmasa, foydalanuvchi uchun tizim baribir buzuq.",
          theory: [
            {
              heading: "Yagona API klient",
              body: [
                "Barcha so'rovlar bitta klient orqali o'tadi (`$fetch.create` yoki axios instance): `baseURL`, `Authorization` header'i, `X-Request-Id`, timeout va xatolarni qayta ishlash bitta joyda. Komponentlar faqat `api.get(\"/orders\")` chaqiradi.",
                "Turlar backend'ning OpenAPI hujjatidan generatsiya qilinadi (`openapi-typescript`): API o'zgarsa, frontend kompilyatsiyada buziladi, production'da emas.",
              ],
            },
            {
              heading: "Xatolarni qayta ishlash strategiyasi",
              body: [
                "`401` → access token'ni bir marta yangilash (parallel so'rovlar bitta refresh'ni kutadi) va so'rovni takrorlash; refresh ham 401 bo'lsa → logout. `403` → \"ruxsat yo'q\" xabari. `422/400` → forma maydonlari ostida xatolarni ko'rsatish. `429` → biroz kutib qayta urinish. `5xx` va tarmoq xatosi → umumiy toast va \"qayta urinish\" tugmasi, `requestId` bilan.",
                "Backend va frontend jamoalari xato formatini (Problem Details) oldindan kelishib oladi: bu integratsiyaning eng ko'p vaqt tejaydigan qarori.",
              ],
            },
          ],
          samples: [
            {
              label: "Nuxt plugin: API klient",
              language: "typescript",
              code: `export default defineNuxtPlugin(() => {
  const auth = useAuthStore();
  let refreshing: Promise<void> | null = null;

  const api = $fetch.create({
    baseURL: useRuntimeConfig().public.apiBase,
    onRequest({ options }) {
      if (auth.accessToken) options.headers.set("Authorization", \`Bearer \${auth.accessToken}\`);
    },
    async onResponseError({ response, request, options }) {
      if (response.status === 401 && !options.retried) {
        refreshing ??= auth.refresh().finally(() => (refreshing = null));   // bitta refresh
        await refreshing;
        return api(request, { ...options, retried: true });
      }
      if (response.status >= 500) useToast().error(\`Server xatosi (\${response._data?.requestId})\`);
    },
  });

  return { provide: { api } };
});`,
            },
          ],
          keyConcepts: [
            { term: "API client", meaning: "Barcha so'rovlar uchun umumiy sozlangan klient." },
            { term: "Interceptor", meaning: "So'rov yoki javobni markazlashgan holda o'zgartiruvchi hook." },
            { term: "Single-flight refresh", meaning: "Parallel 401'larda faqat bitta refresh so'rovi." },
            { term: "Generated types", meaning: "OpenAPI'dan avtomatik olingan API turlari." },
          ],
          mistakes: [
            { wrong: "Har 401 da yangi refresh so'rovi", why: "10 ta parallel so'rov 10 ta refresh yuboradi va rotation reuse deb sessiyani yopadi." },
            { wrong: "Validatsiya xatolarini faqat console'ga chiqarish", why: "Foydalanuvchi nima noto'g'ri ekanini bilmaydi." },
            { wrong: "Har komponentda fetch'ni qo'lda sozlash", why: "Token, baseURL va xatolar mantig'i takrorlanadi va farqlanib ketadi." },
          ],
          realWorld: [
            "Ish e'lonidagi \"frontend'ni backend API bilan integratsiya qilish\" vazifasi aynan shu qatlam.",
            "Backend dasturchi frontend jamoasiga mock server (Prism, MSW) beradi, shunda ular API tayyor bo'lishini kutmaydi.",
            "Sentry frontend va backend xatolarini bitta trace orqali bog'lay oladi.",
          ],
          challenge: {
            prompt: "nextAction(response, ctx) funksiyasini yozing. response — { status, body }. ctx — { retried: bool }. Qaytaring: 401 va retried false → \"refresh\"; 401 va retried true → \"logout\"; 403 → \"forbidden\"; 400 yoki 422 → { action: \"show-field-errors\", fields: body.errors yoki {} }; 429 → \"retry-later\"; 500 va undan yuqori → { action: \"toast\", requestId: body.requestId yoki null }; 2xx → \"ok\"; boshqasi → \"toast\".",
            starter: `function nextAction(response, ctx) {
  // Yechimingiz
}`,
            solution: `function nextAction(response, ctx) {
  const { status, body = {} } = response;
  if (status >= 200 && status < 300) return "ok";
  if (status === 401) return ctx.retried ? "logout" : "refresh";
  if (status === 403) return "forbidden";
  if (status === 400 || status === 422) return { action: "show-field-errors", fields: body.errors || {} };
  if (status === 429) return "retry-later";
  if (status >= 500) return { action: "toast", requestId: body.requestId || null };
  return "toast";
}`,
            tests: [
              { call: `nextAction({ status: 401 }, { retried: false })`, expected: "refresh" },
              { call: `nextAction({ status: 401 }, { retried: true })`, expected: "logout" },
              { call: `nextAction({ status: 422, body: { errors: { email: ["Noto'g'ri"] } } }, { retried: false })`, expected: { action: "show-field-errors", fields: { email: ["Noto'g'ri"] } } },
              { call: `nextAction({ status: 503, body: { requestId: "7f3a" } }, { retried: false })`, expected: { action: "toast", requestId: "7f3a" } },
              { call: `nextAction({ status: 204 }, { retried: false })`, expected: "ok" },
            ],
          },
          quiz: [
            {
              question: "Refresh ham 401 qaytarsa?",
              options: ["Yana refresh", "Logout va login sahifasi", "Sahifani yangilash", "E'tiborsiz qoldirish"],
              answerIndex: 1,
              explanation: "Sessiya tugagan, foydalanuvchi qayta kirishi kerak.",
            },
            {
              question: "Parallel 401'larda nechta refresh so'rovi yuborilishi kerak?",
              options: ["Har biri uchun bitta", "Faqat bitta, qolganlar uni kutadi", "Hech qanday", "Ikki"],
              answerIndex: 1,
              explanation: "Single-flight refresh rotation bilan to'qnashuvni oldini oladi.",
            },
            {
              question: "Frontend turlarini API bilan sinxron saqlashning eng yaxshi yo'li?",
              options: ["Qo'lda yozish", "OpenAPI'dan generatsiya", "any ishlatish", "Kerak emas"],
              answerIndex: 1,
              explanation: "Generatsiya qilingan turlar API o'zgarishini darhol ko'rsatadi.",
            },
          ],
        },
      ],
    },
  ],
});

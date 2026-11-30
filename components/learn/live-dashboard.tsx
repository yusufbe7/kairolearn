"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Code2,
  Flame,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import { LANGUAGE_LABEL, useLearning } from "@/lib/learning-store";
import { coursesForLanguage, flatLessons } from "@/lib/course-utils";
import type { Course } from "@/types/learn";
import { ProgressBar } from "./progress-bar";
import { Tilt } from "./tilt";
import { OrbProgress } from "./orb-progress";
import { Bars3D } from "./bars-3d";

const DAY_LABELS = ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"];
const LEVEL_LABEL: Record<string, string> = {
  beginner: "Boshlang'ich",
  intermediate: "O'rta",
  advanced: "Yuqori",
};

export function LiveDashboard({ courses: allCourses }: { courses: Course[] }) {
  const s = useLearning();

  /**
   * Dashboarddagi barcha raqamlar shu yerda bir marta hisoblanadi.
   * Pastdagi JSX faqat ko'rsatadi — hech qanday hisob yuritmaydi.
   */
  const m = useMemo(() => {
    const courses = coursesForLanguage(allCourses, s.language);
    const ids = new Set(s.completed);

    const pairs = courses.flatMap((c) =>
      flatLessons(c).map((l) => ({ c, l, id: `${c.slug}/${l.id}` })),
    );
    const total = pairs.length;
    const done = pairs.filter((p) => ids.has(p.id)).length;
    const percent = Math.round((done / Math.max(total, 1)) * 100);

    const queue = pairs.filter((p) => !ids.has(p.id));
    const next = queue[0] ?? pairs[0];
    const upcoming = queue.slice(1, 4);

    // Oxirgi 7 kun — faoliyat bo'lmagan kunlar ham nol bilan ko'rinadi.
    const today = new Date();
    const week = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (6 - i));
      const key = d.toISOString().slice(0, 10);
      const a = s.activities.find((x) => x.date === key);
      return {
        label: DAY_LABELS[d.getDay()],
        value: a?.minutes ?? 0,
        lessons: a?.lessons ?? 0,
        key,
      };
    });
    const weekMinutes = week.reduce((n, d) => n + d.value, 0);
    const todayMinutes = week[6].value;
    const activeDays = week.filter((d) => d.value > 0).length;

    // Oxirgi yakunlangan darslar — `completed` tugatish tartibida saqlanadi.
    const byId = new Map(pairs.map((p) => [p.id, p]));
    const recent = [...s.completed]
      .reverse()
      .map((id) => byId.get(id))
      .filter(Boolean)
      .slice(0, 5) as typeof pairs;

    // Daraja: haqiqiy natijadan chiqariladi — dars ham, sarflangan vaqt ham hisobga olinadi.
    const xp = done * 120 + s.totalMinutes * 3;
    const rank = Math.floor(xp / 1500) + 1;
    const rankFloor = (rank - 1) * 1500;
    const rankPercent = Math.round(((xp - rankFloor) / 1500) * 100);

    const remainingMinutes = queue.reduce((n, p) => n + p.l.minutes, 0);

    return {
      courses,
      ids,
      total,
      done,
      percent,
      next,
      upcoming,
      week,
      weekMinutes,
      todayMinutes,
      activeDays,
      recent,
      xp,
      rank,
      rankPercent,
      remainingMinutes,
    };
  }, [allCourses, s.language, s.completed, s.activities, s.totalMinutes]);

  if (!s.ready) return <DashboardSkeleton />;

  const hour = new Date().getHours();
  const greeting =
    hour < 5
      ? "Tungi smena"
      : hour < 12
        ? "Xayrli tong"
        : hour < 18
          ? "Xayrli kun"
          : "Xayrli kech";

  return (
    <div className="animate-fade-up">
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="scene relative overflow-hidden rounded-[22px] border border-border bg-[#080910]">
        {/* Orqa fon: ikki rangli bulut + ufqqa ketuvchi to'r */}
        <div className="pointer-events-none absolute inset-0">
          <div className="aurora absolute -left-24 -top-28 h-[340px] w-[440px] rounded-full bg-brand/25" />
          <div
            className="aurora absolute -right-16 top-0 h-[300px] w-[380px] rounded-full bg-violet/20"
            style={{ animationDelay: "-6s" }}
          />
          <div className="grid-floor absolute inset-x-0 bottom-0 h-[220px]" />
          <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_0%,transparent_30%,#060709_100%)]" />
        </div>

        <div className="relative grid items-center gap-10 p-7 md:p-10 lg:grid-cols-[1.05fr_.95fr] lg:p-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/[0.08] px-3 py-1 text-[11.5px] text-brand">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
              </span>
              {greeting}, {s.name}
            </span>

            <h1 className="mt-5 text-[34px] font-semibold leading-[1.1] tracking-[-.038em] md:text-[48px]">
              Bugun{" "}
              <span className="bg-gradient-to-r from-brand to-violet bg-clip-text text-transparent">
                {m.next?.l.title ?? "yangi dars"}
              </span>{" "}
              sizni kutmoqda.
            </h1>

            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
              {m.done} ta darsni yakunladingiz, {m.total - m.done} tasi qoldi.
              Shu sur'atda davom etsangiz, {LANGUAGE_LABEL[s.language]} yo'lini{" "}
              {formatHours(m.remainingMinutes)} ichida yopasiz.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {m.next && (
                <Link
                  href={`/courses/${m.next.c.slug}/${m.next.l.id}`}
                  className="group relative flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-[14px] font-medium text-brand-foreground shadow-[0_10px_28px_-10px_rgba(147,171,255,.75)] transition-transform hover:-translate-y-0.5"
                >
                  <Play size={14} className="fill-current" />
                  Darsni davom ettirish
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              )}
              <Link
                href="/courses"
                className="flex h-11 items-center gap-2 rounded-xl border border-border bg-white/[0.03] px-5 text-[14px] transition-colors hover:border-border-strong"
              >
                Barcha kurslar
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-[12.5px] text-dim">
              <HeroFact icon={Flame} text={`${s.streak} kunlik streak`} />
              <HeroFact
                icon={Clock3}
                text={`Bu hafta ${formatHours(m.weekMinutes)}`}
              />
              <HeroFact icon={Trophy} text={`Daraja ${m.rank} · ${m.xp} XP`} />
            </div>
          </div>

          {/* 3D karta to'plami — sichqoncha ortidan butun to'plam birga egiladi */}
          <HeroStack
            percent={m.percent}
            done={m.done}
            total={m.total}
            streak={s.streak}
            todayMinutes={m.todayMinutes}
            nextTitle={m.next?.l.title ?? ""}
            nextCourse={m.next?.c.title ?? ""}
            nextMinutes={m.next?.l.minutes ?? 0}
          />
        </div>
      </section>

      {/* ── KPI ──────────────────────────────────────────────── */}
      <section className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          icon={Flame}
          label="Streak"
          value={`${s.streak}`}
          suffix="kun"
          hint={`Oxirgi 7 kunda ${m.activeDays} kun faol`}
          meter={(m.activeDays / 7) * 100}
        />
        <Stat
          icon={Clock3}
          label="O'qish vaqti"
          value={formatHours(s.totalMinutes)}
          hint={`Bugun ${m.todayMinutes} daqiqa`}
          meter={Math.min((m.todayMinutes / 45) * 100, 100)}
        />
        <Stat
          icon={BookOpen}
          label="Darslar"
          value={`${m.done}`}
          suffix={`/ ${m.total}`}
          hint={`${m.percent}% yo'l bosildi`}
          meter={m.percent}
        />
        <Stat
          icon={Zap}
          label={`Daraja ${m.rank}`}
          value={`${m.xp}`}
          suffix="XP"
          hint={`Keyingi darajagacha ${100 - m.rankPercent}%`}
          meter={m.rankPercent}
          tone="violet"
        />
      </section>

      {/* ── KEYINGI QADAM + HAFTALIK FAOLLIK ─────────────────── */}
      <section className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
        <Tilt max={3.5} lift={8} className="h-full">
          <div className="card-3d h-full p-6 md:p-7">
            <div className="flex flex-col gap-7 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1 lift-1">
                <p className="eyebrow">Keyingi qadam</p>
                <h2 className="mt-2.5 text-[22px] font-semibold leading-snug tracking-[-.02em]">
                  {m.next?.l.title ?? "Barcha darslar yakunlandi"}
                </h2>
                <p className="mt-1.5 text-[13px] text-muted-foreground">
                  {m.next
                    ? `${m.next.c.title} · ${m.next.l.minutes} daqiqa · ${m.next.l.kind === "practice" ? "Amaliyot" : "Nazariya"}`
                    : "Yangi yo'nalish tanlang"}
                </p>

                {m.next && (
                  <Link
                    href={`/courses/${m.next.c.slug}/${m.next.l.id}`}
                    className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg border border-brand/30 bg-brand/[0.09] px-4 text-[13px] text-brand transition-colors hover:bg-brand/[0.15]"
                  >
                    Darsni ochish <ArrowRight size={14} />
                  </Link>
                )}

                {m.upcoming.length > 0 && (
                  <div className="mt-6 border-t border-border pt-4">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-dim">
                      Keyin
                    </p>
                    <ul className="mt-3 flex flex-col gap-2.5">
                      {m.upcoming.map((u, i) => (
                        <li
                          key={u.id}
                          className="flex items-center gap-3 text-[13px]"
                        >
                          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md border border-border text-[10px] text-dim">
                            {i + 2}
                          </span>
                          <span className="truncate text-muted-foreground">
                            {u.l.title}
                          </span>
                          <span className="ml-auto shrink-0 text-[11px] text-dim">
                            {u.l.minutes}d
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="lift-2 shrink-0 self-center">
                <OrbProgress value={m.percent} label="umumiy yo'l" />
              </div>
            </div>
          </div>
        </Tilt>

        <Tilt max={4} lift={8} className="h-full">
          <div className="card-3d flex h-full flex-col p-6">
            <div className="flex items-start justify-between lift-1">
              <div>
                <p className="eyebrow">Haftalik faollik</p>
                <p className="mt-2 text-[26px] font-semibold tracking-[-.025em]">
                  {formatHours(m.weekMinutes)}
                </p>
              </div>
              <span className="plinth">
                <TrendingUp size={16} className="text-brand" />
              </span>
            </div>

            <div className="mt-6 lift-1">
              <Bars3D data={m.week} height={150} />
            </div>

            <p className="mt-auto pt-5 text-[12px] text-dim">
              7 kunda {m.activeDays} kun faol · o'rtacha{" "}
              {Math.round(m.weekMinutes / 7)} daq/kun
            </p>
          </div>
        </Tilt>
      </section>

      {/* ── KURSLAR + SO'NGGI FAOLIYAT ───────────────────────── */}
      <section className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
        <div className="scene">
          <div className="mb-3.5 flex items-end justify-between">
            <div>
              <p className="eyebrow">Siz uchun ochilgan</p>
              <h2 className="mt-2 text-[18px] font-semibold tracking-[-.015em]">
                {LANGUAGE_LABEL[s.language]} yo'li ·{" "}
                <span className="text-dim">
                  {LEVEL_LABEL[s.level] ?? s.level}
                </span>
              </h2>
            </div>
            <Link
              href="/courses"
              className="text-[13px] text-brand transition-opacity hover:opacity-80"
            >
              Barchasi →
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {m.courses.slice(0, 3).map((c) => {
              const ls = flatLessons(c);
              const d = ls.filter((l) => m.ids.has(`${c.slug}/${l.id}`)).length;
              const p = Math.round((d / Math.max(ls.length, 1)) * 100);
              return (
                <Tilt key={c.slug} max={8} lift={20}>
                  <Link
                    href={`/courses/${c.slug}`}
                    className="card-3d block h-full p-5"
                  >
                    <div className="flex items-center justify-between lift-1">
                      <span className="rounded-md border border-border bg-white/[0.03] px-2 py-0.5 text-[10.5px] uppercase tracking-wider text-dim">
                        {c.difficulty}
                      </span>
                      {p === 100 && (
                        <CheckCircle2 size={15} className="text-success" />
                      )}
                    </div>
                    <h3 className="mt-3.5 text-[15px] font-semibold tracking-[-.01em] lift-2">
                      {c.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground lift-1">
                      {c.subtitle}
                    </p>
                    <div className="mt-5 lift-1">
                      <ProgressBar value={p} />
                      <div className="mt-2 flex justify-between text-[11px] text-dim">
                        <span>
                          {d}/{ls.length} dars
                        </span>
                        <span>{p}%</span>
                      </div>
                    </div>
                  </Link>
                </Tilt>
              );
            })}
          </div>
        </div>

        <Tilt max={4} lift={8}>
          <div className="card-3d h-full p-6">
            <div className="flex items-center justify-between lift-1">
              <p className="eyebrow">So'nggi faoliyat</p>
              <span className="plinth h-8 w-8">
                <Sparkles size={14} className="text-violet" />
              </span>
            </div>

            {m.recent.length === 0 ? (
              <div className="mt-8 flex flex-col items-center gap-3 py-6 text-center lift-1">
                <span className="plinth h-11 w-11">
                  <Target size={17} className="text-brand" />
                </span>
                <p className="text-[13px] text-muted-foreground">
                  Hali yakunlangan dars yo'q.
                </p>
                <p className="max-w-[220px] text-[12px] leading-relaxed text-dim">
                  Birinchi darsni tugatsangiz, natijangiz shu yerda va
                  grafikda ko'rinadi.
                </p>
              </div>
            ) : (
              <ol className="mt-5 lift-1">
                {m.recent.map((r, i) => (
                  <li key={r.id} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {/* Vaqt chizig'i */}
                    {i < m.recent.length - 1 && (
                      <span className="absolute left-[9px] top-5 h-full w-px bg-border" />
                    )}
                    <span className="relative z-[1] mt-0.5 grid h-[19px] w-[19px] shrink-0 place-items-center rounded-full border border-success/35 bg-success/10">
                      <CheckCircle2 size={11} className="text-success" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] leading-snug">
                        {r.l.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11.5px] text-dim">
                        {r.c.title} · {r.l.minutes} daqiqa
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}

            <Link
              href="/progress"
              className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] text-brand lift-1"
            >
              To'liq statistika <ArrowRight size={13} />
            </Link>
          </div>
        </Tilt>
      </section>
    </div>
  );
}

/* ── Hero ichidagi 3D karta to'plami ────────────────────────── */

function HeroStack({
  percent,
  done,
  total,
  streak,
  todayMinutes,
  nextTitle,
  nextCourse,
  nextMinutes,
}: {
  percent: number;
  done: number;
  total: number;
  streak: number;
  todayMinutes: number;
  nextTitle: string;
  nextCourse: string;
  nextMinutes: number;
}) {
  return (
    // `float-slow` tashqi qatlamda: agar Tilt bilan bitta elementda tursa,
    // animatsiya transformi egilish transformini bosib ketadi.
    <div className="float-slow relative hidden h-[330px] lg:block">
      <Tilt max={10} lift={0} className="h-full">
        <div className="relative h-full w-full">
          {/* Orqadagi qatlam — chuqurlikni ko'rsatish uchun xira */}
          <div
            className="card-3d absolute right-2 top-1 h-[150px] w-[76%] opacity-45"
            style={{ transform: "translateZ(-70px) rotate(-3deg)" }}
          />

          {/* Asosiy karta: keyingi dars */}
          <div
            className="card-3d absolute left-0 top-8 w-[86%] p-5"
            style={{ transform: "translateZ(0px)" }}
          >
            <div className="flex items-center gap-3">
              <span className="plinth">
                <Code2 size={16} className="text-brand" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-medium">
                  {nextTitle}
                </p>
                <p className="truncate text-[11.5px] text-dim">
                  {nextCourse} · {nextMinutes} daqiqa
                </p>
              </div>
            </div>

            <div className="mt-5">
              <ProgressBar value={percent} />
              <div className="mt-2 flex justify-between text-[11px] text-dim">
                <span>
                  {done}/{total} dars
                </span>
                <span>{percent}%</span>
              </div>
            </div>

            {/* Kichik terminal — "haqiqiy ishlaydigan muhit" hissi */}
            <div className="mt-5 rounded-lg border border-border bg-black/50 p-3 font-mono text-[11px] leading-relaxed">
              <div className="flex gap-1.5 pb-2">
                <span className="h-2 w-2 rounded-full bg-white/15" />
                <span className="h-2 w-2 rounded-full bg-white/15" />
                <span className="h-2 w-2 rounded-full bg-white/15" />
              </div>
              <p className="text-dim">
                <span className="text-brand">$</span> repoly run tests
              </p>
              <p className="text-success">✓ 4 passed · 0 failed</p>
            </div>
          </div>

          {/* Oldinga chiqqan kichik kartalar */}
          <div
            className="card-3d absolute -right-1 top-0 flex items-center gap-2.5 px-4 py-3"
            style={{ transform: "translateZ(80px)" }}
          >
            <Flame size={15} className="text-warning" />
            <span className="text-[13px] font-medium">{streak}</span>
            <span className="text-[11.5px] text-dim">kun streak</span>
          </div>

          <div
            className="card-3d absolute bottom-1 right-3 flex items-center gap-2.5 px-4 py-3"
            style={{ transform: "translateZ(110px)" }}
          >
            <Clock3 size={15} className="text-brand" />
            <span className="text-[13px] font-medium">{todayMinutes} daq</span>
            <span className="text-[11.5px] text-dim">bugun</span>
          </div>
        </div>
      </Tilt>
    </div>
  );
}

/* ── KPI kartasi ────────────────────────────────────────────── */

function Stat({
  icon: Icon,
  label,
  value,
  suffix,
  hint,
  meter,
  tone = "brand",
}: {
  icon: any;
  label: string;
  value: string;
  suffix?: string;
  hint: string;
  meter: number;
  tone?: "brand" | "violet";
}) {
  return (
    <Tilt max={7} lift={16}>
      <div className="card-3d p-5">
        <div className="flex items-center justify-between lift-1">
          <span className="text-[12.5px] text-muted-foreground">{label}</span>
          <span className="plinth h-8 w-8">
            <Icon
              size={14}
              className={tone === "violet" ? "text-violet" : "text-brand"}
            />
          </span>
        </div>

        <div className="mt-5 flex items-baseline gap-1.5 lift-2">
          <span className="text-[26px] font-semibold leading-none tracking-[-.03em]">
            {value}
          </span>
          {suffix && <span className="text-[13px] text-dim">{suffix}</span>}
        </div>

        <div className="mt-4 lift-1">
          <ProgressBar value={meter} tone={tone} />
        </div>
        <p className="mt-2.5 text-[11.5px] text-dim lift-1">{hint}</p>
      </div>
    </Tilt>
  );
}

function HeroFact({ icon: Icon, text }: { icon: any; text: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Icon size={13} className="text-dim" />
      {text}
    </span>
  );
}

/* ── Yuklanish holati ───────────────────────────────────────── */

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="skeleton h-[340px] rounded-[22px]" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-[150px] rounded-[18px]" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
        <div className="skeleton h-[300px] rounded-[18px]" />
        <div className="skeleton h-[300px] rounded-[18px]" />
      </div>
    </div>
  );
}

/** 138 → "2s 18d". Soat bo'lmasa faqat daqiqa ko'rsatiladi. */
function formatHours(minutes: number) {
  const h = Math.floor(minutes / 60);
  const mm = minutes % 60;
  return h > 0 ? `${h}s ${mm}d` : `${mm} daqiqa`;
}

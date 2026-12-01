"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Bug,
  ChevronLeft,
  ChevronRight,
  Code2,
  Coins,
  Gem,
  Home,
  ListOrdered,
  Lock,
  Puzzle,
  Shapes,
  Swords,
  Zap,
} from "lucide-react";
import { useLearning } from "@/lib/learning-store";
import { courseProgress, flatLessons } from "@/lib/course-utils";
import {
  AVATAR_COLORS,
  BOSS,
  BOSS_UNLOCK_PERCENT,
  BUILDINGS,
  DISTRICTS,
  UNLOCK_PERCENT,
  isBuildingUnlocked,
  isMissionUnlocked,
  overallPercent,
  prerequisitesOf,
  rankOf,
} from "@/lib/city";
import { cn } from "@/lib/utils";
import type { Course, LessonGame } from "@/types/learn";
import type { BuildingState } from "./city-scene";

const CityScene = dynamic(() => import("./city-scene").then((m) => m.CityScene), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center">
      <span className="hud-title animate-pulse text-[13px]">Shahar yuklanmoqda…</span>
    </div>
  ),
});

const GAME_ICON: Record<string, typeof Bug> = { sequence: ListOrdered, sort: Shapes, bug: Bug, match: Puzzle };
const GAME_LABEL: Record<string, string> = { sequence: "Tartibla", sort: "Sarala", bug: "Xatoni top", match: "Juftla" };

export interface MissionMeta {
  gameType: LessonGame["type"];
  brief: string;
}

export function MissionControl({
  courses,
  missions,
}: {
  courses: Course[];
  /** "kurs/dars" → missiya haqida qisqa ma'lumot. */
  missions: Record<string, MissionMeta>;
}) {
  const s = useLearning();
  const router = useRouter();
  const [selected, setSelected] = useState<string>(BUILDINGS[0].slug);
  const [lessonId, setLessonId] = useState<string | null>(null);

  const states = useMemo(() => {
    const out: Record<string, BuildingState> = {};
    for (const b of BUILDINGS) {
      const course = courses.find((c) => c.slug === b.slug);
      out[b.slug] = {
        slug: b.slug,
        unlocked: isBuildingUnlocked(b.slug, courses, s.completed),
        percent: course ? courseProgress(course, s.completed) : 0,
      };
    }
    return out;
  }, [courses, s.completed]);

  const overall = overallPercent(courses, s.completed);
  const bossUnlocked = overall >= BOSS_UNLOCK_PERCENT;
  const stars = Object.values(s.gameStars).reduce((n, x) => n + x, 0);
  const rank = rankOf(s.xp);

  // Birinchi kirishda: tugallanmagan birinchi ochiq binoni tanlaymiz.
  useEffect(() => {
    if (!s.ready) return;
    const first = BUILDINGS.find((b) => states[b.slug].unlocked && states[b.slug].percent < 100);
    if (first) setSelected(first.slug);
    // faqat bir marta, ma'lumot yuklangach
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.ready]);

  const isBoss = selected === BOSS.slug;
  const building = BUILDINGS.find((b) => b.slug === selected);
  const course = courses.find((c) => c.slug === selected);
  const district = DISTRICTS.find((d) => d.id === building?.district);
  const lessons = course ? flatLessons(course) : [];
  const nextLesson = lessons.find((l) => !s.completed.includes(`${selected}/${l.id}`)) ?? lessons[0];
  const lesson = lessons.find((l) => l.id === lessonId) ?? nextLesson;
  const unlocked = isBoss ? bossUnlocked : states[selected]?.unlocked;
  const missionOpen = Boolean(course && lesson && unlocked && isMissionUnlocked(course, lesson.id, s.completed));
  const meta = lesson ? missions[`${selected}/${lesson.id}`] : undefined;
  const buildingIndex = BUILDINGS.findIndex((b) => b.slug === selected);

  function select(slug: string) {
    setSelected(slug);
    setLessonId(null);
  }
  function step(dir: number) {
    const order = [...BUILDINGS.map((b) => b.slug), BOSS.slug];
    const i = order.indexOf(selected);
    select(order[(i + dir + order.length) % order.length]);
  }
  function launch() {
    if (isBoss) return bossUnlocked && router.push("/play/boss");
    if (lesson && missionOpen) router.push(`/play/${selected}/${lesson.id}`);
  }

  const missionKey = lesson ? `${selected}/${lesson.id}` : "";
  const tasks = lesson
    ? [
        { label: "Kod topshiriq", icon: Code2, done: s.completed.includes(missionKey), stars: 0 },
        { label: GAME_LABEL[meta?.gameType ?? "sort"], icon: GAME_ICON[meta?.gameType ?? "sort"], done: (s.gameStars[`${missionKey}/${meta?.gameType}`] || 0) > 0, stars: s.gameStars[`${missionKey}/${meta?.gameType}`] || 0 },
        { label: "Juftla", icon: Puzzle, done: (s.gameStars[`${missionKey}/match`] || 0) > 0, stars: s.gameStars[`${missionKey}/match`] || 0 },
      ]
    : [];

  return (
    <div className="hud-screen relative min-h-[100dvh] overflow-hidden text-[#d6e9ff]">
      {/* Shahar */}
      <div className="absolute inset-x-0 top-0 h-[58vh] lg:inset-0 lg:h-auto">
        <CityScene
          states={states}
          bossUnlocked={bossUnlocked}
          selected={selected}
          onSelect={select}
          avatarColor={s.avatar?.color ?? AVATAR_COLORS[0]}
        />
      </div>

      {/* Yuqori panel */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center gap-2 px-3 pt-3 sm:px-5">
        <div className="pointer-events-auto flex gap-1.5">
          <Link href="/overview" className="hud-chip">
            <Home size={13} /> <span className="hidden sm:inline">Bosh sahifa</span>
          </Link>
          <Link href="/courses" className="hud-chip">
            <BookOpen size={13} /> <span className="hidden sm:inline">Kurslar</span>
          </Link>
        </div>
        <div className="pointer-events-auto mx-auto hidden md:block">
          <div className="hud-panel px-6 py-1.5">
            <span className="hud-title text-[13px]">
              {isBoss ? "Final · Boss jangi" : `Missiya ${String(buildingIndex + 1).padStart(2, "0")}`}
            </span>
          </div>
        </div>
        <div className="pointer-events-auto ml-auto flex flex-wrap justify-end gap-1.5">
          <span className="hud-chip" title="Yulduzlar"><Gem size={13} className="text-[#7fd6ff]" /> {stars}</span>
          <span className="hud-chip" title="Tajriba"><Zap size={13} className="text-[#ffd36e]" /> {s.xp} XP</span>
          <span className="hud-chip" title="Tangalar"><Coins size={13} className="text-[#ffc94d]" /> {s.coins}</span>
          <span className="hud-chip" title="Unvon">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.avatar?.color ?? AVATAR_COLORS[0] }} />
            {s.avatar?.name ?? "Mehmon"} · {rank.name}
          </span>
        </div>
      </header>

      {/* Bino almashtirish strelkalari */}
      <button onClick={() => step(-1)} aria-label="Oldingi bino" className="hud-chip absolute left-2 top-[29vh] z-10 lg:left-[340px] lg:top-1/2">
        <ChevronLeft size={16} />
      </button>
      <button onClick={() => step(1)} aria-label="Keyingi bino" className="hud-chip absolute right-2 top-[29vh] z-10 lg:right-[340px] lg:top-1/2">
        <ChevronRight size={16} />
      </button>

      {/* Panellar */}
      <div className="relative z-10 flex flex-col gap-3 px-3 pb-6 pt-[60vh] sm:px-5 lg:pointer-events-none lg:absolute lg:inset-0 lg:flex-row lg:items-start lg:justify-between lg:pb-0 lg:pt-20">
        {/* Chap: bino va missiyalar */}
        <aside className="hud-panel p-4 lg:pointer-events-auto lg:w-[320px]">
          {isBoss ? (
            <>
              <div className="hud-label text-[#ff8da0]">Shahar markazi</div>
              <h2 className="hud-title mt-1 text-[15px] text-[#ffb3c0]">Core Tower</h2>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[#a9c3e6]">
                Barcha tumanlardan bilimingizni sinovchi yakuniy jang. 6 ta raund, 5 ta jon.
              </p>
            </>
          ) : (
            <>
              <div className="hud-label" style={{ color: district?.color }}>{district?.name}</div>
              <h2 className="hud-title mt-1 text-[15px]">{building?.name}</h2>
              <p className="mt-1 text-[12px] text-[#8fb0d8]">{course?.title}</p>
              <div className="mt-4 hud-label">Missiyalar</div>
              <div className="thin-scroll mt-2 flex max-h-[42vh] flex-col gap-1.5 overflow-y-auto pr-1">
                {lessons.map((l, i) => {
                  const done = s.completed.includes(`${selected}/${l.id}`);
                  const open = unlocked && course && isMissionUnlocked(course, l.id, s.completed);
                  const current = l.id === lesson?.id;
                  return (
                    <button
                      key={l.id}
                      onClick={() => setLessonId(l.id)}
                      className={cn(
                        "flex items-center gap-2 border px-2.5 py-2 text-left text-[12.5px] transition-colors",
                        current ? "border-[#5ec8ff] bg-[#1a3c78]/70" : "border-[#2a4a80]/60 bg-[#0c1a38]/60 hover:border-[#5ec8ff]/60",
                      )}
                    >
                      <span className="w-6 font-mono text-[11px] text-[#7fa6d6]">{String(i + 1).padStart(2, "0")}</span>
                      <span className="min-w-0 flex-1 truncate">{l.title}</span>
                      <span
                        className={cn(
                          "shrink-0 border px-1.5 py-px font-mono text-[9.5px] uppercase tracking-wider",
                          done ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300" : open ? "border-[#5ec8ff]/60 bg-[#5ec8ff]/15 text-[#9fe0ff]" : "border-[#3a4a70] text-[#6d7fa6]",
                        )}
                      >
                        {done ? "Done" : open ? "Faol" : "Yopiq"}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex justify-between text-[11.5px] text-[#8fb0d8]">
                <span>Tugatilgan: {lessons.filter((l) => s.completed.includes(`${selected}/${l.id}`)).length}/{lessons.length}</span>
                <span>{states[selected]?.percent ?? 0}%</span>
              </div>
            </>
          )}
        </aside>

        {/* O'ng: tanlangan missiya */}
        <aside className="hud-panel p-4 lg:pointer-events-auto lg:w-[320px]">
          {isBoss ? (
            <>
              <div className="hud-label text-[#ff8da0]">Boss jangi</div>
              <h3 className="hud-title mt-1 text-[14px] text-[#ffb3c0]">Core Tower'ni himoya qil</h3>
              <div className="mt-4 flex items-center gap-2 text-[13px]">
                <Swords size={16} className="text-[#ff6b81]" />
                {bossUnlocked ? (
                  (s.gameStars["boss"] || 0) > 0 ? "Boss yengilgan! Qayta jang qilish mumkin." : "Jangga tayyor."
                ) : (
                  `Ochilishi uchun missiyalarning ${BOSS_UNLOCK_PERCENT}% ini tugating (hozir ${overall}%).`
                )}
              </div>
              <div className="hud-progress mt-3"><span style={{ width: `${Math.min(100, (overall / BOSS_UNLOCK_PERCENT) * 100)}%` }} /></div>
            </>
          ) : !unlocked ? (
            <>
              <div className="hud-label">Bino yopiq</div>
              <h3 className="hud-title mt-1 text-[14px]">{building?.name}</h3>
              <p className="mt-3 flex items-start gap-2 text-[12.5px] leading-relaxed text-[#a9c3e6]">
                <Lock size={14} className="mt-0.5 shrink-0" />
                Ochilishi uchun quyidagi binolarning har birida missiyalarning {UNLOCK_PERCENT}% ini tugating:
              </p>
              <ul className="mt-2 flex flex-col gap-1.5">
                {prerequisitesOf(selected).map((p) => (
                  <li key={p}>
                    <button onClick={() => select(p)} className="flex w-full justify-between border border-[#2a4a80]/60 px-2.5 py-1.5 text-[12px] hover:border-[#5ec8ff]/60">
                      <span>{BUILDINGS.find((b) => b.slug === p)?.name}</span>
                      <span className="font-mono">{states[p]?.percent ?? 0}%</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : lesson ? (
            <>
              <div className="hud-label">Missiya · {lesson.minutes} daqiqa</div>
              <h3 className="hud-title mt-1 text-[14px] leading-snug normal-case tracking-[0.04em]">{lesson.title}</h3>
              {meta && <p className="mt-2 text-[12.5px] leading-relaxed text-[#a9c3e6]">{meta.brief}</p>}
              <div className="mt-4 flex items-center justify-between">
                <span className="hud-label">Robotlarni yeng</span>
                <span className="font-mono text-[12px]">{tasks.filter((t) => t.done).length}/{tasks.length}</span>
              </div>
              <div className="relative mt-4 flex items-center justify-between px-2">
                <div className="absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-[#5ec8ff]/40" />
                {tasks.map((t) => {
                  const Icon = t.icon;
                  return (
                    <div key={t.label} className="relative flex flex-col items-center gap-1.5">
                      <span
                        className={cn(
                          "grid h-12 w-12 place-items-center rounded-full border-2",
                          t.done
                            ? "border-emerald-300 bg-emerald-500/25 text-emerald-200 shadow-[0_0_14px_rgba(52,211,153,.6)]"
                            : "border-[#5ec8ff] bg-[#0f2a5c] text-[#a8e4ff] shadow-[0_0_14px_rgba(94,200,255,.45)]",
                        )}
                      >
                        <Icon size={18} />
                      </span>
                      <span className="text-[10.5px] text-[#9fbde4]">{t.label}</span>
                      <span className="h-3 font-mono text-[10px] text-[#ffd36e]">{t.stars ? "★".repeat(t.stars) : ""}</span>
                    </div>
                  );
                })}
              </div>
              {!missionOpen && (
                <p className="mt-3 flex items-center gap-1.5 text-[12px] text-[#8fa3c8]">
                  <Lock size={12} /> Avval oldingi missiyani tugating.
                </p>
              )}
            </>
          ) : null}
        </aside>
      </div>

      {/* Pastki panel: LAUNCH */}
      <div className="relative z-10 flex flex-col items-center gap-2 px-4 pb-6 lg:absolute lg:inset-x-0 lg:bottom-5 lg:pb-0">
        <button onClick={launch} disabled={isBoss ? !bossUnlocked : !missionOpen} className="hud-launch">
          {isBoss ? "Jang!" : "Boshlash"}
        </button>
        <div className="w-full max-w-[420px]">
          <div className="hud-progress"><span style={{ width: `${isBoss ? overall : states[selected]?.percent ?? 0}%` }} /></div>
          <div className="mt-1 flex justify-between hud-label">
            <span>{isBoss ? "Shahar" : building?.name}</span>
            <span>{isBoss ? overall : states[selected]?.percent ?? 0}% tugadi</span>
          </div>
        </div>
      </div>

      {s.ready && !s.avatar && <AvatarSetup defaultName={s.name} onSave={s.setAvatar} />}
    </div>
  );
}

function AvatarSetup({ defaultName, onSave }: { defaultName: string; onSave: (a: { name: string; color: string }) => void }) {
  const [name, setName] = useState(defaultName === "O'quvchi" ? "" : defaultName);
  const [color, setColor] = useState(AVATAR_COLORS[0]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#020611]/80 p-4 backdrop-blur-sm">
      <form
        className="hud-panel w-full max-w-md p-6"
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ name: name.trim() || "Agent", color });
        }}
      >
        <div className="hud-label">Backend shahriga xush kelibsiz</div>
        <h2 className="hud-title mt-1 text-[17px]">Avataringizni yarating</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[#a9c3e6]">
          Siz shaharga yangi kelgan backend agentisiz. Har bir bino — bitta kurs, har bir missiya — bitta dars.
          Missiyalarni bajarib XP, tanga va yangi binolarni ochasiz.
        </p>
        <label htmlFor="avatar-name" className="hud-label mt-5 block">Agent nomi</label>
        <input
          id="avatar-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          placeholder="Masalan: Yusuf"
          className="mt-1.5 w-full border border-[#2f5a9c] bg-[#071631] px-3 py-2 text-[14px] text-white outline-none focus:border-[#5ec8ff]"
        />
        <div className="hud-label mt-4">Robot rangi</div>
        <div className="mt-2 flex gap-2">
          {AVATAR_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`Rang ${c}`}
              className={cn("h-9 w-9 rounded-full border-2 transition", color === c ? "scale-110 border-white" : "border-transparent")}
              style={{ background: c, boxShadow: `0 0 14px ${c}` }}
            />
          ))}
        </div>
        <button type="submit" className="hud-btn mt-6 w-full">Shaharga kirish</button>
      </form>
    </div>
  );
}

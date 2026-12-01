"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CircleCheck,
  CircleX,
  Coins,
  Gamepad2,
  Lightbulb,
  Lock,
  Map,
  Play,
  Radio,
  RotateCcw,
  Send,
  Zap,
} from "lucide-react";
import { LessonGames } from "@/components/learn/lesson-games";
import { useLearning } from "@/lib/learning-store";
import { runTests, display, type TestResult } from "@/lib/run-code";
import { flatLessons } from "@/lib/course-utils";
import { BUILDINGS, DISTRICTS, isBuildingUnlocked, isMissionUnlocked } from "@/lib/city";
import { cn } from "@/lib/utils";
import type { Course, LessonContent, LessonGame } from "@/types/learn";

const HINT_COST = 20;
const SOLUTION_COST = 100;

type Tab = "brief" | "learn" | "games";

export function MissionScreen({
  course,
  courses,
  lesson,
  game,
}: {
  course: Course;
  /** Bino ochiqligini tekshirish uchun barcha kurslar tuzilmasi. */
  courses: Course[];
  lesson: Pick<LessonContent, "lessonId" | "title" | "minutes" | "hook" | "keyConcepts" | "challenge">;
  game?: LessonGame;
}) {
  const s = useLearning();
  const [tab, setTab] = useState<Tab>("brief");
  const [code, setCode] = useState(lesson.challenge.starter);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [hintLines, setHintLines] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [reward, setReward] = useState<{ xp: number; coins: number } | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const building = BUILDINGS.find((b) => b.slug === course.slug);
  const district = DISTRICTS.find((d) => d.id === building?.district);
  const lessons = flatLessons(course);
  const index = lessons.findIndex((l) => l.id === lesson.lessonId);
  const next = lessons[index + 1];
  const key = `${course.slug}/${lesson.lessonId}`;
  const done = s.completed.includes(key);
  const open =
    s.ready && isBuildingUnlocked(course.slug, courses, s.completed) && isMissionUnlocked(course, lesson.lessonId, s.completed);
  const solutionLines = useMemo(() => lesson.challenge.solution.split("\n"), [lesson.challenge.solution]);
  const passed = results?.filter((r) => r.passed).length ?? 0;
  const lineCount = code.split("\n").length;

  function run() {
    setResults(runTests(code, lesson.challenge.tests));
    setSubmitted(false);
  }
  function submit() {
    const r = runTests(code, lesson.challenge.tests);
    setResults(r);
    setSubmitted(true);
    if (r.every((x) => x.passed)) {
      const gained = s.completeMission(course.slug, lesson.lessonId, lesson.minutes);
      setReward(gained ?? { xp: 0, coins: 0 });
    }
  }
  function buyHint() {
    if (hintLines >= solutionLines.length) return;
    if (s.spendCoins(HINT_COST)) setHintLines((n) => Math.min(solutionLines.length, n + 2));
  }
  function buySolution() {
    if (done || s.spendCoins(SOLUTION_COST)) setShowSolution(true);
  }

  return (
    <div className="hud-screen min-h-[100dvh] text-[#d6e9ff]">
      {/* Yuqori panel */}
      <header className="flex flex-wrap items-center gap-2 px-3 py-3 sm:px-5">
        <Link href="/play" className="hud-chip">
          <Map size={13} /> Shahar
        </Link>
        <div className="hud-panel min-w-0 flex-1 px-4 py-1.5 sm:flex-none">
          <span className="hud-title block truncate text-[12.5px]">
            {building?.name} · Missiya {String(index + 1).padStart(2, "0")}
          </span>
        </div>
        <div className="ml-auto flex gap-1.5">
          <span className="hud-chip"><Zap size={13} className="text-[#ffd36e]" /> {s.xp} XP</span>
          <span className="hud-chip"><Coins size={13} className="text-[#ffc94d]" /> {s.coins}</span>
        </div>
      </header>

      {s.ready && !open ? (
        <div className="mx-auto mt-16 max-w-md px-4">
          <div className="hud-panel p-6 text-center">
            <Lock size={28} className="mx-auto text-[#7fa6d6]" />
            <h1 className="hud-title mt-3 text-[15px]">Missiya hali yopiq</h1>
            <p className="mt-2 text-[13px] leading-relaxed text-[#a9c3e6]">
              Bu missiya oldingi missiyalar (yoki boshqa binolar) tugagach ochiladi. Darsni hozir ham o'qishingiz mumkin.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Link href="/play" className="hud-btn"><Map size={13} /> Shaharga</Link>
              <Link href={`/courses/${course.slug}/${lesson.lessonId}`} className="hud-btn"><BookOpen size={13} /> Darsni o'qish</Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 px-3 pb-8 sm:px-5 xl:grid-cols-[230px_minmax(0,1fr)_minmax(0,1.05fr)]">
          {/* Chap: binodagi missiyalar */}
          <nav className="hud-panel hidden p-3 xl:block">
            <div className="hud-label px-1" style={{ color: district?.color }}>{district?.name}</div>
            <div className="hud-title mt-1 px-1 text-[12.5px]">{building?.name}</div>
            <div className="mt-3 flex flex-col gap-1">
              {lessons.map((l, i) => {
                const lDone = s.completed.includes(`${course.slug}/${l.id}`);
                const lOpen = isMissionUnlocked(course, l.id, s.completed);
                const current = l.id === lesson.lessonId;
                const body = (
                  <>
                    <span className="min-w-0 flex-1 truncate">{l.title}</span>
                    <span className={cn("shrink-0 border px-1 py-px font-mono text-[9px] uppercase", lDone ? "border-emerald-400/50 text-emerald-300" : current ? "border-[#5ec8ff] text-[#9fe0ff]" : lOpen ? "border-[#3a5a90] text-[#8fb0d8]" : "border-[#3a4a70] text-[#6d7fa6]")}>
                      {lDone ? "Done" : current ? "Joriy" : lOpen ? "Faol" : "Yopiq"}
                    </span>
                  </>
                );
                const cls = cn("flex items-center gap-2 border px-2 py-1.5 text-[12px]", current ? "border-[#5ec8ff] bg-[#1a3c78]/70" : "border-transparent hover:border-[#2a4a80]");
                return lOpen ? (
                  <Link key={l.id} href={`/play/${course.slug}/${l.id}`} className={cls}>
                    <span className="w-5 font-mono text-[10.5px] text-[#7fa6d6]">{i + 1}</span>
                    {body}
                  </Link>
                ) : (
                  <span key={l.id} className={cn(cls, "opacity-60")}>
                    <span className="w-5 font-mono text-[10.5px] text-[#7fa6d6]">{i + 1}</span>
                    {body}
                  </span>
                );
              })}
            </div>
          </nav>

          {/* Markaz: brifing, bilim, o'yinlar */}
          <section className="hud-panel min-w-0 p-4 sm:p-5">
            <h1 className="text-[20px] font-semibold leading-snug text-white">{lesson.title}</h1>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {([
                ["brief", "1 · Brifing", Radio],
                ["learn", "2 · Bilim", BookOpen],
                ["games", "3 · O'yinlar", Gamepad2],
              ] as const).map(([id, label, Icon]) => (
                <button key={id} onClick={() => setTab(id)} className={cn("hud-chip", tab === id ? "brightness-150" : "opacity-70 hover:opacity-100")}>
                  <Icon size={13} /> {label}
                </button>
              ))}
            </div>

            {tab === "brief" && (
              <div className="mt-5 space-y-4">
                <div className="border-l-2 pl-3" style={{ borderColor: district?.color }}>
                  <div className="hud-label" style={{ color: district?.color }}>{district?.name}dan signal</div>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[#d6e9ff]">{lesson.hook}</p>
                </div>
                <div>
                  <div className="hud-label">Vazifa</div>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#a9c3e6]">{lesson.challenge.prompt}</p>
                </div>
                <div>
                  <div className="hud-label">Mukofot</div>
                  <p className="mt-1.5 flex flex-wrap gap-2 text-[13px]">
                    <span className="hud-chip"><Zap size={12} className="text-[#ffd36e]" /> +{120 + lesson.minutes * 3} XP</span>
                    <span className="hud-chip"><Coins size={12} className="text-[#ffc94d]" /> +50</span>
                    {next && <span className="hud-chip">🔓 {next.title}</span>}
                  </p>
                </div>
                <p className="text-[12.5px] text-[#8fb0d8]">
                  Kodni o'ngdagi muharrirda yozing. Testlar o'tsa, missiya bajariladi. Avval nazariya kerak bo'lsa, "Bilim" bo'limiga qarang.
                </p>
              </div>
            )}

            {tab === "learn" && (
              <div className="mt-5">
                <div className="grid gap-2 sm:grid-cols-2">
                  {lesson.keyConcepts.map((c) => (
                    <div key={c.term} className="border border-[#2a4a80]/70 bg-[#0c1a38]/60 p-3">
                      <div className="font-mono text-[12.5px] text-[#9fe0ff]">{c.term}</div>
                      <div className="mt-1 text-[12.5px] leading-relaxed text-[#a9c3e6]">{c.meaning}</div>
                    </div>
                  ))}
                </div>
                <Link href={`/courses/${course.slug}/${lesson.lessonId}`} className="hud-btn mt-4">
                  <BookOpen size={13} /> To'liq darsni o'qish
                </Link>
              </div>
            )}

            {tab === "games" && (
              <div className="mt-5">
                <LessonGames bare gameKey={key} game={game} concepts={lesson.keyConcepts} />
              </div>
            )}
          </section>

          {/* O'ng: kod muharriri va testlar */}
          <section className="flex min-w-0 flex-col gap-3">
            <div className="hud-panel overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#2a4a80]/70 px-4 py-2">
                <span className="hud-label">solution.js</span>
                <button
                  onClick={() => { setCode(lesson.challenge.starter); setResults(null); }}
                  className="text-[#8fb0d8] hover:text-white"
                  aria-label="Kodni qayta boshlash"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
              <div className="hud-code flex">
                <div className="select-none border-r border-[#2a4a80]/60 py-3 pl-3 pr-2 text-right font-mono text-[12.5px] leading-[1.7] text-[#4f6a96]" aria-hidden>
                  {Array.from({ length: lineCount }, (_, i) => <div key={i}>{i + 1}</div>)}
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  spellCheck={false}
                  rows={Math.max(12, lineCount)}
                  aria-label="Kod muharriri"
                  className="thin-scroll w-full resize-y bg-transparent px-3 py-3 font-mono text-[12.5px] leading-[1.7] text-[#d8ecff] outline-none"
                  onKeyDown={(e) => {
                    if (e.key !== "Tab") return;
                    e.preventDefault();
                    const t = e.currentTarget;
                    const { selectionStart: a, selectionEnd: b } = t;
                    setCode(code.slice(0, a) + "  " + code.slice(b));
                    requestAnimationFrame(() => t.setSelectionRange(a + 2, a + 2));
                  }}
                />
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_200px]">
              <div className="hud-panel p-3">
                <div className="flex items-center justify-between">
                  <span className="hud-label">Test case'lar</span>
                  {results && <span className="font-mono text-[11.5px]">{passed}/{results.length}</span>}
                </div>
                <div className="mt-2 flex flex-col gap-1.5">
                  {lesson.challenge.tests.map((t, i) => {
                    const r = results?.[i];
                    return (
                      <div key={i} className={cn("border px-2.5 py-1.5 font-mono text-[11.5px]", !r ? "border-[#2a4a80]/70" : r.passed ? "border-emerald-400/40 bg-emerald-500/10" : "border-rose-400/40 bg-rose-500/10")}>
                        <div className="flex items-start gap-2">
                          {r ? (r.passed ? <CircleCheck size={13} className="mt-px shrink-0 text-emerald-300" /> : <CircleX size={13} className="mt-px shrink-0 text-rose-300" />) : <Play size={12} className="mt-px shrink-0 text-[#7fa6d6]" />}
                          <span className="break-all text-[#cfe4ff]">{t.call.length > 90 ? t.call.slice(0, 90) + "…" : t.call}</span>
                        </div>
                        {r && !r.passed && (
                          <div className="mt-1 pl-5 text-[11px] text-rose-200/90">
                            {r.error ? `Xato: ${r.error}` : `Kutildi ${display(r.expected)}, keldi ${display(r.received)}`}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="hud-panel flex flex-col gap-2 p-3">
                <span className="hud-label">Amallar</span>
                <button onClick={run} className="hud-btn w-full"><Play size={13} /> Testlar</button>
                <button onClick={submit} className="hud-btn hud-btn-success w-full"><Send size={13} /> Topshirish</button>
                <button onClick={buyHint} disabled={s.coins < HINT_COST || hintLines >= solutionLines.length} className="hud-btn w-full text-[11px]">
                  <Lightbulb size={13} /> Maslahat · {HINT_COST}
                </button>
                <button onClick={buySolution} disabled={showSolution || (!done && s.coins < SOLUTION_COST)} className="hud-btn w-full text-[11px]">
                  Yechim · {done ? "bepul" : SOLUTION_COST}
                </button>
                {submitted && results && passed < results.length && (
                  <p className="text-[11.5px] leading-relaxed text-rose-200">Hali hamma test o'tmadi. Qizil test'larni ko'ring.</p>
                )}
              </div>
            </div>

            {(hintLines > 0 || showSolution) && (
              <div className="hud-panel p-3">
                <div className="hud-label">{showSolution ? "Yechim" : "Maslahat: yechimning boshi"}</div>
                <pre className="hud-code thin-scroll mt-2 overflow-x-auto p-3 font-mono text-[12px] leading-[1.6] text-[#bfe3ff]">
                  {(showSolution ? solutionLines : solutionLines.slice(0, hintLines)).join("\n")}
                </pre>
              </div>
            )}
          </section>
        </div>
      )}

      {reward && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#020611]/80 p-4 backdrop-blur-sm">
          <div className="hud-panel w-full max-w-md p-7 text-center">
            <div className="hud-label text-emerald-300">Missiya bajarildi</div>
            <h2 className="hud-title mt-2 text-[20px] text-emerald-200">{lesson.title}</h2>
            <div className="mt-5 flex justify-center gap-2">
              <span className="hud-chip text-[14px]"><Zap size={14} className="text-[#ffd36e]" /> +{reward.xp} XP</span>
              <span className="hud-chip text-[14px]"><Coins size={14} className="text-[#ffc94d]" /> +{reward.coins}</span>
            </div>
            {reward.xp === 0 && <p className="mt-3 text-[12.5px] text-[#a9c3e6]">Bu missiya avval bajarilgan, mukofot bir marta beriladi.</p>}
            {next && <p className="mt-4 text-[13px] text-[#a9c3e6]">🔓 Yangi missiya ochildi: <b className="text-white">{next.title}</b></p>}
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <button onClick={() => { setReward(null); setTab("games"); }} className="hud-btn"><Gamepad2 size={13} /> O'yinlar</button>
              {next ? (
                <Link href={`/play/${course.slug}/${next.id}`} className="hud-btn hud-btn-success">Keyingi missiya</Link>
              ) : (
                <Link href="/play" className="hud-btn hud-btn-success"><ArrowLeft size={13} /> Shaharga</Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

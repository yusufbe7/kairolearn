"use client";
import { BookOpen, Clock3, Flame, RotateCcw, Target } from "lucide-react";
import { useLearning } from "@/lib/learning-store";
import { coursesForLanguage, flatLessons } from "@/lib/course-utils";
import type { Course } from "@/types/learn";
export function LiveProgress({ courses }: { courses: Course[] }) {
  const s = useLearning();
  if (!s.ready) return <div className="skeleton h-80" />;
  const mine = coursesForLanguage(courses, s.language),
    ids = new Set(mine.flatMap((c) => flatLessons(c).map((l) => `${c.slug}/${l.id}`))),
    doneCount = s.completed.filter((id) => ids.has(id)).length,
    total = ids.size,
    today = new Date(),
    days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - 6 + i);
      const key = d.toISOString().slice(0, 10),
        a = s.activities.find((x) => x.date === key);
      return {
        key,
        label: ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"][d.getDay()],
        minutes: a?.minutes || 0,
        lessons: a?.lessons || 0,
      };
    }),
    max = Math.max(...days.map((x) => x.minutes), 30),
    pct = Math.round((doneCount / Math.max(total, 1)) * 100);
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          icon={Clock3}
          label="Umumiy vaqt"
          value={`${Math.floor(s.totalMinutes / 60)}s ${s.totalMinutes % 60}d`}
        />
        <Stat
          icon={BookOpen}
          label="Darslar"
          value={`${doneCount}/${total}`}
        />
        <Stat icon={Flame} label="Streak" value={`${s.streak} kun`} />
        <Stat icon={Target} label="Progress" value={`${pct}%`} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_.7fr]">
        <section className="surface p-5">
          <div className="flex justify-between">
            <h2 className="h2">Oxirgi 7 kun</h2>
            <span className="text-xs text-dim">Real faoliyat</span>
          </div>
          <div className="mt-6 flex h-52 items-end gap-3">
            {days.map((d) => (
              <div
                key={d.key}
                className="flex h-full flex-1 flex-col justify-end text-center"
              >
                <span className="mb-2 text-[11px] text-muted-foreground">
                  {d.minutes || ""}
                </span>
                <div
                  className="min-h-[3px] rounded-t-md bg-brand transition-all"
                  style={{ height: `${Math.max(2, (d.minutes / max) * 100)}%` }}
                />
                <span className="mt-2 text-[11px] text-dim">{d.label}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="surface p-5">
          <h2 className="h2">Faoliyat tarixi</h2>
          <div className="mt-4 space-y-2">
            {s.activities
              .slice(-8)
              .reverse()
              .map((a) => (
                <div
                  key={a.date}
                  className="flex justify-between rounded-lg border border-border p-3 text-xs"
                >
                  <span>{a.date}</span>
                  <span className="text-muted-foreground">
                    {a.lessons} dars · {a.minutes} daqiqa
                  </span>
                </div>
              ))}
            {!s.activities.length && (
              <p className="py-12 text-center text-sm text-dim">
                Birinchi darsni yakunlang — natija shu yerda paydo bo'ladi.
              </p>
            )}
          </div>
          <button
            onClick={() =>
              confirm("Barcha progress o‘chirilsinmi?") && s.reset()
            }
            className="mt-5 flex items-center gap-2 text-xs text-destructive"
          >
            <RotateCcw size={13} /> Progressni tozalash
          </button>
        </section>
      </div>
    </div>
  );
}
function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: string;
}) {
  return (
    <div className="surface p-5">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        <Icon size={15} />
      </div>
      <p className="mt-5 text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-dim">Avtomatik hisoblangan</p>
    </div>
  );
}

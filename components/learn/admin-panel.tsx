"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BookOpen, Eye, EyeOff, RotateCcw, Users } from "lucide-react";
import { useLearning } from "@/lib/learning-store";
import { COURSE_VISIBILITY_KEY, readCourseVisibility } from "@/lib/course-utils";
import type { Course } from "@/types/learn";

/** Kurslarni ochish/yopish. Yopilgan kurs /courses ro'yxatida ko'rinmaydi. */
export function AdminPanel({ courses: COURSES }: { courses: Course[] }) {
  const l = useLearning(),
    [visible, setVisible] = useState<Record<string, boolean>>({});
  useEffect(() => {
    setVisible(readCourseVisibility());
  }, []);
  function toggle(slug: string) {
    const n = { ...visible, [slug]: visible[slug] === false };
    setVisible(n);
    localStorage.setItem(COURSE_VISIBILITY_KEY, JSON.stringify(n));
  }
  return (
    <main className="relative z-10 min-h-screen">
      <header className="border-b border-border bg-background/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-5">
          <b>
            Repoly <span className="text-brand">Admin</span>
          </b>
          <Link
            className="ml-auto text-xs text-muted-foreground"
            href="/overview"
          >
            Saytga qaytish ↗
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-9">
        <p className="eyebrow">Boshqaruv</p>
        <h1 className="mt-2 text-3xl font-semibold">Admin panel</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Kurslar, o'quvchi va platforma holati.
        </p>
        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          <Card icon={Users} label="O'quvchi" value={l.onboarded ? "1" : "0"} />
          <Card
            icon={BookOpen}
            label="Yakunlangan dars"
            value={String(l.completed.length)}
          />
          <Card
            icon={Eye}
            label="Ochiq kurs"
            value={String(
              COURSES.filter((c) => visible[c.slug] !== false).length,
            )}
          />
        </div>
        <section className="surface mt-5 overflow-hidden">
          <div className="border-b border-border p-5">
            <h2 className="h2">Kurslarni boshqarish</h2>
          </div>
          {COURSES.map((c) => (
            <div
              key={c.slug}
              className="flex items-center gap-4 border-b border-border px-5 py-4 last:border-0"
            >
              <div className="min-w-0 flex-1">
                <b className="text-sm">{c.title}</b>
                <p className="truncate text-xs text-dim">
                  {c.lessonCount} dars · {c.difficulty}
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                {visible[c.slug] === false ? "Yopiq" : "Ochiq"}
              </span>
              <button
                onClick={() => toggle(c.slug)}
                className="flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs"
              >
                {visible[c.slug] === false ? (
                  <Eye size={14} />
                ) : (
                  <EyeOff size={14} />
                )}{" "}
                {visible[c.slug] === false ? "Ochish" : "Yopish"}
              </button>
            </div>
          ))}
        </section>
        <section className="surface mt-5 p-5">
          <h2 className="h2">O'quvchi</h2>
          <div className="mt-4 flex flex-wrap items-center gap-4 rounded-lg border border-border p-4">
            <div className="flex-1">
              <b>{l.name}</b>
              <p className="text-xs text-dim">
                {l.email || "Email kiritilmagan"} · {l.language} · {l.level}
              </p>
            </div>
            <span className="text-sm">{l.completed.length} dars</span>
            <button
              onClick={() =>
                confirm("O‘quvchi ma’lumotlari tozalansinmi?") && l.reset()
              }
              className="flex h-9 items-center gap-2 rounded-lg border border-destructive/30 px-3 text-xs text-destructive"
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
function Card({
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
      <Icon size={16} className="text-brand" />
      <p className="mt-5 text-2xl font-semibold">{value}</p>
      <p className="text-xs text-dim">{label}</p>
    </div>
  );
}

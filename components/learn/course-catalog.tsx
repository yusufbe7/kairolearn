"use client";
import { useEffect, useState } from "react";
import { useLearning, LANGUAGE_LABEL } from "@/lib/learning-store";
import {
  courseProgress,
  coursesForLanguage,
  readCourseVisibility,
} from "@/lib/course-utils";
import type { Course } from "@/types/learn";
import { CourseCard } from "./course-card";

export function CourseCatalog({ courses }: { courses: Course[] }) {
  const s = useLearning();
  const [visibility, setVisibility] = useState<Record<string, boolean>>({});
  useEffect(() => setVisibility(readCourseVisibility()), []);

  if (!s.ready) return <div className="skeleton h-72" />;

  // Admin yopgan kurslar ro'yxatda ko'rinmaydi.
  const list = coursesForLanguage(courses, s.language).filter(
    (c) => visibility[c.slug] !== false,
  );
  const hours = list.reduce((n, c) => n + c.hours, 0);
  const lessons = list.reduce((n, c) => n + c.lessonCount, 0);

  return (
    <div>
      <div className="mb-7 rounded-xl border border-brand/20 bg-brand/[.06] p-4 text-sm">
        <b>{LANGUAGE_LABEL[s.language]} yo'li ochildi.</b>
        <span className="ml-2 text-muted-foreground">
          {list.length} kurs · {lessons} dars · taxminan {hours} soat amaliyot
          bilan. Kurslarni tartib bo'yicha o'tish tavsiya etiladi.
        </span>
      </div>
      <section>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.map((c, i) => (
            <CourseCard
              key={c.slug}
              course={c}
              order={i + 1}
              progress={courseProgress(c, s.completed)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

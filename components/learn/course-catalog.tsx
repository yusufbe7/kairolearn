"use client";
import {
  useLearning,
  allowedCourses,
  LANGUAGE_LABEL,
} from "@/lib/learning-store";
import { COURSES } from "@/data/courses";
import { CourseCard } from "./course-card";
export function CourseCatalog() {
  const s = useLearning();
  if (!s.ready) return <div className="skeleton h-72" />;
  const courses = COURSES.filter((c) =>
    allowedCourses(s.language).includes(c.slug),
  );
  return (
    <div>
      <div className="mb-7 rounded-xl border border-brand/20 bg-brand/[.06] p-4 text-sm">
        <b>{LANGUAGE_LABEL[s.language]} yo'li ochildi.</b>
        <span className="ml-2 text-muted-foreground">
          Daraja: {s.level}. Boshqa yo'nalishni tanlash uchun Sozlamalarga
          o'ting.
        </span>
      </div>
      <section>
        <p className="eyebrow">Sizga tavsiya etilgan</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((c) => (
            <CourseCard key={c.slug} course={c} />
          ))}
        </div>
      </section>
    </div>
  );
}

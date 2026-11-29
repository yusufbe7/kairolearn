import Link from "next/link";
import { BookOpen, Boxes, Clock } from "lucide-react";
import { ProgressBar } from "./progress-bar";
import { DifficultyBadge } from "./badges";
import type { Course } from "@/types/learn";

export function CourseCard({
  course,
  progress = course.progress,
  order,
}: {
  course: Course;
  /** O'quvchining haqiqiy progressi; berilmasa kursdagi qiymat. */
  progress?: number;
  /** Yo'ldagi tartib raqami. */
  order?: number;
}) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="surface surface-lift flex flex-col p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[16px] font-semibold tracking-[-0.015em]">
          {order !== undefined && (
            <span className="mr-2 font-mono text-[12px] font-normal text-dim">
              {String(order).padStart(2, "0")}
            </span>
          )}
          {course.title}
        </h3>
        <DifficultyBadge level={course.difficulty} />
      </div>

      <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
        {course.subtitle}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-dim">
        <span className="flex items-center gap-1.5">
          <Clock size={12} />
          {course.hours}h
        </span>
        <span className="flex items-center gap-1.5">
          <BookOpen size={12} />
          {course.lessonCount} dars
        </span>
        <span className="flex items-center gap-1.5">
          <Boxes size={12} />
          {course.projectCount} loyiha
        </span>
      </div>

      <div className="mt-auto pt-5">
        <ProgressBar
          value={progress}
          tone={progress === 100 ? "muted" : "brand"}
        />
        <div className="mt-2 flex justify-between text-[11.5px]">
          <span className="text-dim">{course.tags.join(" · ")}</span>
          <span className="text-muted-foreground">{progress}%</span>
        </div>
      </div>
    </Link>
  );
}

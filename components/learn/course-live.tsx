"use client";

import Link from "next/link";
import { ArrowRight, CircleCheck, CircleDashed, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "./progress-bar";
import { useLearning } from "@/lib/learning-store";
import { courseProgress, flatLessons } from "@/lib/course-utils";
import { cn } from "@/lib/utils";
import type { Course } from "@/types/learn";

/**
 * Kurs va dars sahifalaridagi o'quvchiga xos qismlar.
 *
 * Sahifalarning o'zi server komponent (dars matni brauzerga JS sifatida
 * yuborilmaydi), progress esa localStorage'da, shuning uchun u shu kichik
 * client komponentlarda o'qiladi.
 */

export function LessonStatusIcon({
  courseSlug,
  lessonId,
  size = 15,
  active,
  className,
}: {
  courseSlug: string;
  lessonId: string;
  size?: number;
  active?: boolean;
  className?: string;
}) {
  const s = useLearning();
  const done = s.ready && s.isComplete(courseSlug, lessonId);
  const Icon = done ? CircleCheck : CircleDashed;
  return (
    <Icon
      size={size}
      className={cn(
        "shrink-0",
        done ? "text-success" : active ? "text-brand" : "text-dim",
        className,
      )}
    />
  );
}

export function SectionCount({
  courseSlug,
  lessonIds,
}: {
  courseSlug: string;
  lessonIds: string[];
}) {
  const s = useLearning();
  const done = lessonIds.filter((id) => s.isComplete(courseSlug, id)).length;
  return (
    <span className="text-[11.5px] text-dim">
      {s.ready ? done : 0}/{lessonIds.length}
    </span>
  );
}

function useNextLesson(course: Course) {
  const s = useLearning();
  const lessons = flatLessons(course);
  const next = lessons.find((l) => !s.isComplete(course.slug, l.id));
  return { s, lessons, next };
}

export function ContinueButton({ course }: { course: Course }) {
  const { s, lessons, next } = useNextLesson(course);
  const target = next ?? lessons[0];
  if (!target) return null;
  const started = s.ready && lessons.some((l) => s.isComplete(course.slug, l.id));
  return (
    <Button variant="primary" asChild>
      <Link href={`/courses/${course.slug}/${target.id}`}>
        <Play size={14} />
        {started ? "Davom ettirish" : "Boshlash"}
      </Link>
    </Button>
  );
}

export function CourseProgress({ course }: { course: Course }) {
  const s = useLearning();
  const value = s.ready ? courseProgress(course, s.completed) : 0;
  return (
    <div className="mt-5 border-t border-border pt-4">
      <div className="flex justify-between text-[12px]">
        <span className="text-dim">Progress</span>
        <span className="text-foreground">{value}%</span>
      </div>
      <ProgressBar value={value} className="mt-2.5" />
    </div>
  );
}

export function NextStep({ course }: { course: Course }) {
  const { next } = useNextLesson(course);
  if (!next) {
    return (
      <p className="mt-3 text-[13px] text-muted-foreground">
        Kurs to'liq yakunlangan.
      </p>
    );
  }
  return (
    <>
      <p className="mt-3 text-[13.5px] font-medium">{next.title}</p>
      <p className="mt-1 text-[12px] text-dim">{next.minutes} daqiqa</p>
      <Button size="sm" className="mt-4 w-full" asChild>
        <Link href={`/courses/${course.slug}/${next.id}`}>
          Boshlash
          <ArrowRight size={13} />
        </Link>
      </Button>
    </>
  );
}

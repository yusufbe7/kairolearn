import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Boxes,
  CircleCheck,
  CircleDashed,
  Clock,
  Lock,
  Play,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/learn/progress-bar";
import { DifficultyBadge } from "@/components/learn/badges";
import { COURSES, findCourse, flatLessons } from "@/data/courses";
import { cn } from "@/lib/utils";
import type { Lesson } from "@/types/learn";

/** Barcha kurslar oldindan generatsiya qilinadi — sahifalar tez ochiladi. */
export function generateStaticParams() {
  return COURSES.map((course) => ({ slug: course.slug }));
}

export default async function CoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  // Next.js 15 da `params` — promise, shuning uchun uni kutib olamiz.
  const { slug } = await params;
  const course = findCourse(slug);
  if (!course) notFound();

  const lessons = flatLessons(course);
  const nextLesson =
    lessons.find((l) => l.status === "in-progress") ??
    lessons.find((l) => l.status !== "completed");

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Course"
        title={course.title}
        description={course.subtitle}
      >
        {nextLesson && (
          <Button variant="primary" asChild>
            <Link href={`/courses/${course.slug}/${nextLesson.id}`}>
              <Play size={14} />
              Davom ettirish
            </Link>
          </Button>
        )}
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex flex-col gap-3">
          {course.sections.map((section) => (
            <section key={section.index} className="surface overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[12px] text-dim">
                    {String(section.index).padStart(2, "0")}
                  </span>
                  <h2 className="text-[14.5px] font-medium">{section.title}</h2>
                </div>
                <span className="text-[11.5px] text-dim">
                  {
                    section.lessons.filter((l) => l.status === "completed")
                      .length
                  }
                  /{section.lessons.length}
                </span>
              </div>

              <div className="flex flex-col">
                {section.lessons.map((lesson) => (
                  <LessonRow
                    key={lesson.id}
                    lesson={lesson}
                    courseSlug={course.slug}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="flex flex-col gap-3 lg:sticky lg:top-[88px] lg:self-start">
          <div className="surface p-5">
            <div className="eyebrow">Kurs haqida</div>
            <div className="mt-3.5 flex flex-col gap-3">
              <Row
                label="Difficulty"
                value={<DifficultyBadge level={course.difficulty} />}
              />
              <Row
                label="Estimated"
                value={
                  <span className="flex items-center gap-1.5 text-[13px]">
                    <Clock size={12} className="text-dim" />
                    {course.hours} soat
                  </span>
                }
              />
              <Row
                label="Lessons"
                value={
                  <span className="flex items-center gap-1.5 text-[13px]">
                    <BookOpen size={12} className="text-dim" />
                    {course.lessonCount}
                  </span>
                }
              />
              <Row
                label="Projects"
                value={
                  <span className="flex items-center gap-1.5 text-[13px]">
                    <Boxes size={12} className="text-dim" />
                    {course.projectCount}
                  </span>
                }
              />
            </div>

            <div className="mt-5 border-t border-border pt-4">
              <div className="flex justify-between text-[12px]">
                <span className="text-dim">Progress</span>
                <span className="text-foreground">{course.progress}%</span>
              </div>
              <ProgressBar value={course.progress} className="mt-2.5" />
            </div>
          </div>

          <div className="surface p-5">
            <div className="eyebrow">Keyingi qadam</div>
            {nextLesson ? (
              <>
                <p className="mt-3 text-[13.5px] font-medium">
                  {nextLesson.title}
                </p>
                <p className="mt-1 text-[12px] text-dim">
                  {nextLesson.minutes} daqiqa
                </p>
                <Button size="sm" className="mt-4 w-full" asChild>
                  <Link href={`/courses/${course.slug}/${nextLesson.id}`}>
                    Boshlash
                    <ArrowRight size={13} />
                  </Link>
                </Button>
              </>
            ) : (
              <p className="mt-3 text-[13px] text-muted-foreground">
                Kurs to'liq yakunlangan.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function LessonRow({
  lesson,
  courseSlug,
}: {
  lesson: Lesson;
  courseSlug: string;
}) {
  const Icon =
    lesson.status === "completed"
      ? CircleCheck
      : lesson.status === "locked"
        ? Lock
        : CircleDashed;
  const tone =
    lesson.status === "completed"
      ? "text-success"
      : lesson.status === "locked"
        ? "text-dim"
        : "text-brand";

  return (
    <Link
      href={`/courses/${courseSlug}/${lesson.id}`}
      className={cn(
        "row-hover flex items-center gap-3 border-b border-border px-5 py-3 last:border-b-0",
        lesson.status === "locked" && "opacity-60",
      )}
    >
      <Icon size={15} className={cn("shrink-0", tone)} />
      <span className="min-w-0 flex-1 truncate text-[13.5px]">
        {lesson.title}
      </span>
      <span className="hidden shrink-0 text-[11.5px] text-dim sm:block">
        {lesson.kind === "theory" ? "Theory" : "Practice"}
      </span>
      <span className="w-14 shrink-0 text-right text-[11.5px] text-dim">
        {lesson.minutes} min
      </span>
    </Link>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[12.5px] text-dim">{label}</span>
      {value}
    </div>
  );
}

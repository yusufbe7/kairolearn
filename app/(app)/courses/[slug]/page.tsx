import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, Boxes, Clock } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { DifficultyBadge } from "@/components/learn/badges";
import {
  ContinueButton,
  CourseProgress,
  LessonStatusIcon,
  NextStep,
  SectionCount,
} from "@/components/learn/course-live";
import { COURSES, findCourse } from "@/data/courses";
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

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Kurs"
        title={course.title}
        description={course.subtitle}
      >
        <ContinueButton course={course} />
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
                <SectionCount
                  courseSlug={course.slug}
                  lessonIds={section.lessons.map((l) => l.id)}
                />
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
                label="Daraja"
                value={<DifficultyBadge level={course.difficulty} />}
              />
              <Row
                label="Taxminiy vaqt"
                value={
                  <span className="flex items-center gap-1.5 text-[13px]">
                    <Clock size={12} className="text-dim" />
                    {course.hours} soat
                  </span>
                }
              />
              <Row
                label="Darslar"
                value={
                  <span className="flex items-center gap-1.5 text-[13px]">
                    <BookOpen size={12} className="text-dim" />
                    {course.lessonCount}
                  </span>
                }
              />
              <Row
                label="Loyihalar"
                value={
                  <span className="flex items-center gap-1.5 text-[13px]">
                    <Boxes size={12} className="text-dim" />
                    {course.projectCount}
                  </span>
                }
              />
            </div>

            <CourseProgress course={course} />
          </div>

          <div className="surface p-5">
            <div className="eyebrow">Keyingi qadam</div>
            <NextStep course={course} />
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
  return (
    <Link
      href={`/courses/${courseSlug}/${lesson.id}`}
      className="row-hover flex items-center gap-3 border-b border-border px-5 py-3 last:border-b-0"
    >
      <LessonStatusIcon courseSlug={courseSlug} lessonId={lesson.id} />
      <span className="min-w-0 flex-1 truncate text-[13.5px]">
        {lesson.title}
      </span>
      <span className="hidden shrink-0 text-[11.5px] text-dim sm:block">
        {lesson.kind === "theory" ? "Nazariya" : "Amaliyot"}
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

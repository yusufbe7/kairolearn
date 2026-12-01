import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Clock,
  TriangleAlert,
} from "lucide-react";
import { LessonStatusIcon } from "@/components/learn/course-live";
import { LessonGames } from "@/components/learn/lesson-games";
import { gameFor } from "@/data/games";
import { CodeBlock } from "@/components/learn/code-block";
import { CodeRunner, Quiz } from "@/components/learn/code-runner";
import { LessonNotes } from "@/components/learn/lesson-notes";
import { DifficultyBadge } from "@/components/learn/badges";
import { ProgressBar } from "@/components/learn/progress-bar";
import { LessonComplete } from "@/components/learn/lesson-complete";
import { COURSES, findCourse, flatLessons } from "@/data/courses";
import { findLesson } from "@/data/lessons";
import { cn } from "@/lib/utils";

/** 74 ta dars build vaqtida HTML qilib tayyorlanadi: sahifalar darhol ochiladi. */
export function generateStaticParams() {
  return COURSES.flatMap((course) =>
    flatLessons(course).map((lesson) => ({ slug: course.slug, lessonId: lesson.id })),
  );
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
}) {
  const { slug, lessonId } = await params;
  const course = findCourse(slug);
  const lesson = course && findLesson(slug, lessonId);
  if (!course || !lesson) notFound();

  const lessons = flatLessons(course);
  const position = lessons.findIndex((l) => l.id === lessonId);
  const coursePercent = Math.round(((position + 1) / lessons.length) * 100);

  return (
    <div className="animate-fade-up">
      <Link
        href={`/courses/${course.slug}`}
        className="mb-5 inline-flex items-center gap-1.5 text-[12.5px] text-dim transition-colors hover:text-foreground"
      >
        <ArrowLeft size={13} />
        {course.title}
      </Link>

      <div className="grid gap-6 xl:grid-cols-[220px_minmax(0,1fr)_260px]">
        {/* CHAP: kurs navigatsiyasi */}
        <nav
          className="hidden xl:block xl:sticky xl:top-[88px] xl:max-h-[calc(100vh-120px)] xl:self-start xl:overflow-y-auto thin-scroll"
          aria-label="Kurs darslari"
        >
          {course.sections.map((section) => (
            <div key={section.index} className="mb-5">
              <div className="mb-2 flex items-center gap-2 px-1">
                <span className="font-mono text-[11px] text-dim">
                  {String(section.index).padStart(2, "0")}
                </span>
                <span className="text-[12px] font-medium text-muted-foreground">
                  {section.title}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                {section.lessons.map((item) => {
                  const active = item.id === lessonId;
                  return (
                    <Link
                      key={item.id}
                      href={`/courses/${course.slug}/${item.id}`}
                      className={cn(
                        "flex items-start gap-2 rounded-[8px] px-2 py-1.5 text-[12.5px] transition-colors",
                        active
                          ? "bg-brand/[0.09] text-foreground"
                          : "text-dim hover:bg-white/[0.03] hover:text-muted-foreground",
                      )}
                    >
                      <LessonStatusIcon
                        courseSlug={course.slug}
                        lessonId={item.id}
                        size={12}
                        active={active}
                        className="mt-[3px]"
                      />
                      <span className="leading-snug">{item.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* MARKAZ: dars mazmuni */}
        <article className="min-w-0">
          <header className="border-b border-border pb-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <DifficultyBadge level={lesson.difficulty} />
              <span className="flex items-center gap-1.5 text-[12px] text-dim">
                <Clock size={12} />
                {lesson.minutes} min
              </span>
            </div>
            <h1 className="mt-3.5 text-[30px] font-semibold leading-[1.2] tracking-[-0.025em]">
              {lesson.title}
            </h1>
            <p className="mt-2.5 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
              {lesson.hook}
            </p>
          </header>

          {/* Nazariya va kod navbatma-navbat — o'qish ritmi buzilmasin */}
          <div className="prose-lesson mt-8">
            {lesson.theory.map((block, i) => (
              <div key={block.heading}>
                <h3>{block.heading}</h3>
                {block.body.map((paragraph, pi) => (
                  <p
                    key={pi}
                    dangerouslySetInnerHTML={{
                      __html: renderInline(paragraph),
                    }}
                  />
                ))}
                {lesson.samples[i] && (
                  <div className="mt-5">
                    <CodeBlock sample={lesson.samples[i]} />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Qolgan kod namunalari (nazariya bloklaridan ko'p bo'lsa) */}
          {lesson.samples.length > lesson.theory.length && (
            <div className="mt-5 flex flex-col gap-4">
              {lesson.samples.slice(lesson.theory.length).map((sample) => (
                <CodeBlock key={sample.label} sample={sample} />
              ))}
            </div>
          )}

          {lesson.keyConcepts.length > 0 && (
            <section className="mt-10">
              <h2 className="h2">Asosiy tushunchalar</h2>
              <dl className="mt-3.5 grid gap-2 sm:grid-cols-2">
                {lesson.keyConcepts.map((concept) => (
                  <div key={concept.term} className="surface p-3.5">
                    <dt className="font-mono text-[12.5px] text-brand">
                      {concept.term}
                    </dt>
                    <dd className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                      {concept.meaning}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {lesson.mistakes.length > 0 && (
            <section className="mt-10">
              <h2 className="h2">Ko'p uchraydigan xatolar</h2>
              <div className="mt-3.5 flex flex-col gap-2">
                {lesson.mistakes.map((mistake) => (
                  <div
                    key={mistake.wrong}
                    className="flex gap-3 rounded-[12px] border border-warning/20 bg-warning/[0.04] p-3.5"
                  >
                    <TriangleAlert
                      size={14}
                      className="mt-[3px] shrink-0 text-warning"
                    />
                    <div className="min-w-0">
                      <code className="block break-all font-mono text-[12.5px] text-foreground">
                        {mistake.wrong}
                      </code>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                        {mistake.why}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {lesson.realWorld.length > 0 && (
            <section className="mt-10">
              <h2 className="h2">Real loyihada</h2>
              <ul className="mt-3.5 flex flex-col gap-2.5">
                {lesson.realWorld.map((use) => (
                  <li
                    key={use}
                    className="flex gap-2.5 text-[13.5px] leading-relaxed text-muted-foreground"
                  >
                    <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-brand" />
                    {use}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-10">
            <h2 className="h2">Amaliy mashq</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
              {lesson.challenge.prompt}
            </p>
            <div className="mt-4">
              <CodeRunner
                starter={lesson.challenge.starter}
                solution={lesson.challenge.solution}
                tests={lesson.challenge.tests}
              />
            </div>
          </section>

          <LessonGames
            gameKey={`${course.slug}/${lessonId}`}
            game={gameFor(course, lessonId)}
            concepts={lesson.keyConcepts}
            missionHref={gameFor(course, lessonId) ? `/play/${course.slug}/${lessonId}` : undefined}
          />

          {lesson.quiz.length > 0 && (
            <section className="mt-10">
              <h2 className="h2">Mini test</h2>
              <div className="mt-3.5">
                <Quiz questions={lesson.quiz} />
              </div>
            </section>
          )}

          {/* Oldingi / keyingi dars */}
          <nav className="mt-12 grid gap-2 border-t border-border pt-6 sm:grid-cols-2">
            {lesson.prev ? (
              <Link
                href={`/courses/${course.slug}/${lesson.prev.id}`}
                className="surface surface-lift flex items-center gap-3 p-4"
              >
                <ArrowLeft size={15} className="shrink-0 text-dim" />
                <span className="min-w-0">
                  <span className="block text-[11.5px] text-dim">
                    Oldingi dars
                  </span>
                  <span className="block truncate text-[13.5px]">
                    {lesson.prev.title}
                  </span>
                </span>
              </Link>
            ) : (
              <div />
            )}
            {lesson.next && (
              <Link
                href={`/courses/${course.slug}/${lesson.next.id}`}
                className="surface surface-lift flex items-center justify-end gap-3 p-4 text-right"
              >
                <span className="min-w-0">
                  <span className="block text-[11.5px] text-dim">
                    Keyingi dars
                  </span>
                  <span className="block truncate text-[13.5px]">
                    {lesson.next.title}
                  </span>
                </span>
                <ArrowRight size={15} className="shrink-0 text-brand" />
              </Link>
            )}
          </nav>
        </article>

        {/* O'NG: progress, konspekt, manbalar */}
        <aside className="flex flex-col gap-3 xl:sticky xl:top-[88px] xl:self-start">
          <div className="surface p-4">
            <div className="flex justify-between text-[12px]">
              <span className="text-dim">Kurs progressi</span>
              <span className="text-foreground">{coursePercent}%</span>
            </div>
            <ProgressBar value={coursePercent} className="mt-2.5" />
            <p className="mt-2 text-[11.5px] text-dim">
              {position + 1}-dars / {lessons.length}
            </p>
            <LessonComplete
              course={course.slug}
              lesson={lessonId}
              minutes={lesson.minutes}
            />
          </div>

          <LessonNotes lessonId={lessonId} />

          <div className="surface p-4">
            <div className="eyebrow">Manbalar</div>
            <div className="mt-3 flex flex-col gap-2">
              {(lesson.resources ?? []).map((resource) => (
                <a
                  key={resource.url}
                  href={resource.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-2 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  <BookMarked size={12} className="mt-[3px] shrink-0 text-dim" />
                  {resource.label}
                </a>
              ))}
              {!lesson.resources?.length && (
                <span className="text-[12.5px] text-dim">
                  Bu dars uchun manbalar hali qo'shilmagan.
                </span>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

/**
 * Matndagi `kod` va **qalin** belgilarini HTML ga aylantiradi.
 *
 * Bu to'liq markdown emas — atigi ikkita belgini qo'llab-quvvatlaydi va
 * faqat o'z kontentimiz ustida ishlaydi, shuning uchun xavfsiz.
 */
function renderInline(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

import { notFound } from "next/navigation";
import { MissionScreen } from "@/components/play/mission-screen";
import { TRACK } from "@/data/track";
import { gameFor } from "@/data/games";

export function generateStaticParams() {
  return TRACK.flatMap(({ course, lessons }) => lessons.map((l) => ({ slug: course.slug, lessonId: l.lessonId })));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; lessonId: string }> }) {
  const { slug, lessonId } = await params;
  const lesson = TRACK.find((t) => t.course.slug === slug)?.lessons.find((l) => l.lessonId === lessonId);
  return { title: lesson ? `Missiya: ${lesson.title}` : "Missiya" };
}

export default async function MissionPage({ params }: { params: Promise<{ slug: string; lessonId: string }> }) {
  const { slug, lessonId } = await params;
  const entry = TRACK.find((t) => t.course.slug === slug);
  const lesson = entry?.lessons.find((l) => l.lessonId === lessonId);
  if (!entry || !lesson) notFound();

  const { title, minutes, hook, keyConcepts, challenge } = lesson;
  return (
    <MissionScreen
      course={entry.course}
      courses={TRACK.map((t) => t.course)}
      lesson={{ lessonId, title, minutes, hook, keyConcepts, challenge }}
      game={gameFor(entry.course, lessonId)}
    />
  );
}

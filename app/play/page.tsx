import { MissionControl, type MissionMeta } from "@/components/play/mission-control";
import { TRACK } from "@/data/track";
import { gameFor } from "@/data/games";

export const metadata = { title: "Missiya markazi" };

/** Backend shahri: kurslar binolar, darslar esa missiyalar. */
export default function PlayPage() {
  const courses = TRACK.map((t) => t.course);
  const missions: Record<string, MissionMeta> = {};
  for (const { course, lessons } of TRACK) {
    for (const lesson of lessons) {
      const game = gameFor(course, lesson.lessonId);
      missions[`${course.slug}/${lesson.lessonId}`] = {
        gameType: game?.type ?? "sort",
        brief: lesson.hook,
      };
    }
  }
  return <MissionControl courses={courses} missions={missions} />;
}

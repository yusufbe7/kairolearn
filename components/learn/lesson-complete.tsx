"use client";
import { CircleCheck } from "lucide-react";
import { useLearning } from "@/lib/learning-store";
export function LessonComplete({
  course,
  lesson,
  minutes,
}: {
  course: string;
  lesson: string;
  minutes: number;
}) {
  const s = useLearning(),
    done = s.isComplete(course, lesson);
  return (
    <button
      onClick={() => s.completeLesson(course, lesson, minutes)}
      disabled={done}
      className={`mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-lg text-xs font-medium ${done ? "border border-success/30 bg-success/10 text-success" : "bg-foreground text-background"}`}
    >
      <CircleCheck size={14} />
      {done ? "Dars yakunlangan" : "Bajarildi deb belgilash"}
    </button>
  );
}

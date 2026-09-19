"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "./progress-bar";
import { DifficultyBadge } from "./badges";
import { CURRENT_LESSON } from "@/data/lessons";
import { DAILY_FOCUS } from "@/data/learner";
import { JOURNEY } from "@/data/roadmap";
import { cn } from "@/lib/utils";
import type { JourneyStage } from "@/types/learn";

/**
 * "Continue learning" — bosh sahifadagi eng katta karta.
 * U har doim bitta narsani ko'rsatadi: keyingi qadam nima.
 */
export function ContinueCard() {
  const lesson = CURRENT_LESSON;
  const courseProgress = 72;

  return (
    <div className="surface relative overflow-hidden p-6">
      {/* Juda yumshoq yorug'lik — kartani "tirik" qiladi, lekin matnni bosmaydi */}
      <div
        className="pointer-events-none absolute -right-24 -top-32 h-[280px] w-[280px] rounded-full opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(147,171,255,0.16), transparent 70%)",
        }}
        aria-hidden
      />

      <div className="relative">
        <div className="eyebrow">Continue learning</div>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-[21px] font-semibold tracking-[-0.02em]">
              TypeScript — Advanced Functions
            </h2>
            <p className="mt-1 text-[13.5px] text-muted-foreground">
              Hozirgi dars:{" "}
              <span className="text-foreground">{lesson.title}</span>
            </p>
          </div>
          <Button variant="primary" asChild>
            <Link href={`/courses/${lesson.courseSlug}/${lesson.lessonId}`}>
              <Play size={14} />
              Continue
            </Link>
          </Button>
        </div>

        <div className="mt-5 flex items-center gap-3 text-[12.5px] text-dim">
          <span className="flex items-center gap-1.5">
            <Clock size={13} />
            {lesson.minutes} min qoldi
          </span>
          <span className="h-1 w-1 rounded-full bg-border-strong" />
          <DifficultyBadge level={lesson.difficulty} />
        </div>

        <div className="mt-4">
          <ProgressBar value={courseProgress} />
          <div className="mt-2 flex justify-between text-[11.5px] text-dim">
            <span>Bo'lim progressi</span>
            <span className="text-muted-foreground">{courseProgress}%</span>
          </div>
        </div>

        <div className="mt-5 grid gap-2 border-t border-border pt-4 sm:grid-cols-2">
          <LessonLink
            direction="prev"
            title={lesson.prev?.title}
            href={`/courses/${lesson.courseSlug}/${lesson.prev?.id}`}
          />
          <LessonLink
            direction="next"
            title={lesson.next?.title}
            href={`/courses/${lesson.courseSlug}/${lesson.next?.id}`}
          />
        </div>
      </div>
    </div>
  );
}

function LessonLink({
  direction,
  title,
  href,
}: {
  direction: "prev" | "next";
  title?: string;
  href: string;
}) {
  if (!title) return <div />;
  const isPrev = direction === "prev";
  return (
    <Link
      href={href}
      className={cn(
        "row-hover flex items-center gap-2 rounded-[10px] px-2.5 py-2 text-[12.5px] text-muted-foreground",
        !isPrev && "sm:justify-end sm:text-right",
      )}
    >
      {isPrev && <ChevronLeft size={14} className="text-dim" />}
      <span className="min-w-0">
        <span className="block text-[11px] text-dim">
          {isPrev ? "Oldingi" : "Keyingi"}
        </span>
        <span className="block truncate text-foreground">{title}</span>
      </span>
      {!isPrev && <ChevronRight size={14} className="text-dim" />}
    </Link>
  );
}

/** Bugungi sessiya: bitta mavzu, to'rtta vazifa. */
export function DailyFocus() {
  const [tasks, setTasks] = useState(DAILY_FOCUS.tasks);
  const done = tasks.filter((t) => t.done).length;

  const toggle = (id: string) =>
    setTasks((current) =>
      current.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );

  return (
    <div className="surface flex flex-col p-5">
      <div className="flex items-center justify-between">
        <div className="eyebrow">Today</div>
        <span className="flex items-center gap-1.5 text-[12px] text-warning">
          <Flame size={13} />
          {done}/{tasks.length}
        </span>
      </div>

      <h3 className="mt-3 text-[17px] font-semibold tracking-[-0.015em]">
        {DAILY_FOCUS.topic}
      </h3>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
        {DAILY_FOCUS.why}
      </p>

      <div className="mt-4 flex flex-col gap-1">
        {tasks.map((task) => (
          <button
            key={task.id}
            onClick={() => toggle(task.id)}
            className="row-hover flex items-center gap-2.5 rounded-[9px] px-2 py-2 text-left text-[13px]"
          >
            <span
              className={cn(
                "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[6px] border transition-colors",
                task.done
                  ? "border-brand/40 bg-brand/20 text-brand"
                  : "border-border-strong text-transparent",
              )}
            >
              <Check size={12} strokeWidth={2.5} />
            </span>
            <span
              className={cn(
                "transition-colors",
                task.done ? "text-dim line-through" : "text-foreground",
              )}
            >
              {task.label}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
        <span className="text-[12px] text-dim">
          ~{DAILY_FOCUS.minutes} daqiqa
        </span>
        <Button size="sm" variant="brand" asChild>
          <Link href="/courses/master-typescript/04-01">
            Start session
            <ArrowRight size={13} />
          </Link>
        </Button>
      </div>
    </div>
  );
}

/**
 * Yo'l xaritasining qisqa ko'rinishi — gorizontal lenta.
 * Bosh sahifada butun safar bir qarashda ko'rinsin uchun.
 */
export function JourneyStrip() {
  return (
    <div className="surface p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="h2">Your roadmap</div>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            24 bosqich — fundamentaldan production'gacha.
          </p>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/path">
            Full path
            <ArrowRight size={13} />
          </Link>
        </Button>
      </div>

      <div className="no-scrollbar -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {JOURNEY.map((stage) => (
          <StageChip key={stage.index} stage={stage} />
        ))}
      </div>
    </div>
  );
}

function StageChip({ stage }: { stage: JourneyStage }) {
  const tone =
    stage.status === "completed"
      ? "border-success/25 bg-success/[0.06]"
      : stage.status === "in-progress"
        ? "border-brand/30 bg-brand/[0.08]"
        : stage.status === "review"
          ? "border-warning/25 bg-warning/[0.06]"
          : "border-border bg-white/[0.015]";

  return (
    <Link
      href="/path"
      className={cn(
        "surface-lift flex w-[152px] shrink-0 flex-col rounded-[13px] border p-3",
        tone,
        stage.status === "locked" && "opacity-55",
      )}
    >
      <span className="font-mono text-[11px] text-dim">
        {String(stage.index).padStart(2, "0")}
      </span>
      <span className="mt-1.5 text-[13px] font-medium leading-tight">
        {stage.name}
      </span>
      <ProgressBar
        value={stage.progress}
        tone={stage.status === "completed" ? "muted" : "brand"}
        className="mt-auto pt-0 [&]:mt-3"
      />
      <span className="mt-1.5 text-[11px] text-dim">
        {stage.hours}h · {stage.progress}%
      </span>
    </Link>
  );
}

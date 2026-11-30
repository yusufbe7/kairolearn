"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Lock, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { ProgressBar } from "./progress-bar";
import { StatusBadge } from "./badges";
import { SKILL_CATEGORIES, findSkill } from "@/data/roadmap";
import { cn } from "@/lib/utils";
import type { Skill, SkillCategory } from "@/types/learn";

/**
 * Interaktiv yo'l xaritasi.
 *
 * Chap tomonda kategoriyalar bo'yicha ko'nikmalar, o'ngda tanlangan ko'nikma
 * tafsilotlari. Ko'nikmalar orasidagi bog'lanish `prerequisites` orqali
 * ko'rsatiladi — shuning uchun "nima uchun bu qulflangan" savoli har doim
 * javobga ega bo'ladi.
 */
export function Roadmap() {
  const [filter, setFilter] = useState<"all" | string>("all");
  const [selected, setSelected] = useState<Skill>(
    SKILL_CATEGORIES[0].skills[0],
  );

  const categories =
    filter === "all"
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((c) => c.id === filter);

  return (
    <div>
      <div className="no-scrollbar mb-5 overflow-x-auto pb-1">
        <Segmented
          aria-label="Kategoriya"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "Hammasi" },
            ...SKILL_CATEGORIES.map((c) => ({ value: c.id, label: c.name })),
          ]}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4">
          {categories.map((category) => (
            <CategoryBlock
              key={category.id}
              category={category}
              selectedId={selected.id}
              onSelect={setSelected}
            />
          ))}
        </div>

        {/* Tafsilot paneli: katta ekranda yopishib turadi */}
        <div className="lg:sticky lg:top-[88px] lg:self-start">
          <SkillDetail skill={selected} />
        </div>
      </div>
    </div>
  );
}

function CategoryBlock({
  category,
  selectedId,
  onSelect,
}: {
  category: SkillCategory;
  selectedId: string;
  onSelect: (skill: Skill) => void;
}) {
  const completed = category.skills.filter(
    (s) => s.status === "completed",
  ).length;
  const total = category.skills.length;
  const percent = Math.round((completed / total) * 100);

  return (
    <section className="surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="eyebrow">{category.name}</div>
          <p className="mt-2 max-w-md text-[13px] text-muted-foreground">
            {category.description}
          </p>
        </div>
        <div className="text-right">
          <div className="text-[13px] text-foreground">
            {completed}/{total}
          </div>
          <div className="text-[11.5px] text-dim">tugallandi</div>
        </div>
      </div>

      <ProgressBar value={percent} className="mt-4" tone="muted" />

      {/* Ko'nikmalar zanjiri: har bir qator oldingisiga chiziq bilan bog'lanadi */}
      <div className="mt-5 flex flex-col">
        {category.skills.map((skill, index) => (
          <SkillNode
            key={skill.id}
            skill={skill}
            selected={skill.id === selectedId}
            last={index === category.skills.length - 1}
            onSelect={() => onSelect(skill)}
          />
        ))}
      </div>
    </section>
  );
}

function SkillNode({
  skill,
  selected,
  last,
  onSelect,
}: {
  skill: Skill;
  selected: boolean;
  last: boolean;
  onSelect: () => void;
}) {
  const dotTone =
    skill.status === "completed"
      ? "border-success/40 bg-success/20"
      : skill.status === "in-progress"
        ? "border-brand/50 bg-brand/25 animate-pulse-ring"
        : skill.status === "review"
          ? "border-warning/40 bg-warning/20"
          : "border-border-strong bg-white/[0.03]";

  return (
    <button
      onClick={onSelect}
      className={cn(
        "group relative flex items-start gap-3.5 rounded-[11px] border border-transparent px-2.5 py-2.5 text-left transition-colors hover:bg-white/[0.025]",
        selected && "border-brand/20 bg-brand/[0.07]",
      )}
      aria-pressed={selected}
    >
      {/* Vertikal bog'lovchi chiziq */}
      <span className="relative flex w-[18px] shrink-0 justify-center pt-[3px]">
        <span
          className={cn("z-[1] h-[14px] w-[14px] rounded-full border", dotTone)}
        />
        {!last && (
          <span
            className="absolute top-[18px] h-[calc(100%+12px)] w-px bg-border"
            aria-hidden
          />
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "text-[14px] font-medium",
              skill.status === "locked" && "text-muted-foreground",
            )}
          >
            {skill.name}
          </span>
          {skill.status === "locked" && <Lock size={12} className="text-dim" />}
          <span className="ml-auto text-[11.5px] text-dim">{skill.hours}h</span>
        </span>
        <span className="mt-1 block truncate text-[12.5px] text-dim">
          {skill.summary}
        </span>
        {skill.progress > 0 && skill.progress < 100 && (
          <ProgressBar value={skill.progress} className="mt-2.5" />
        )}
      </span>

      <ChevronRight
        size={15}
        className="mt-1 shrink-0 text-transparent transition-colors group-hover:text-dim"
      />
    </button>
  );
}

function SkillDetail({ skill }: { skill: Skill }) {
  const prerequisites = skill.prerequisites.map(findSkill).filter(Boolean);

  return (
    <div className="surface p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[18px] font-semibold tracking-[-0.02em]">
          {skill.name}
        </h3>
        <StatusBadge status={skill.status} />
      </div>

      <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">
        {skill.summary}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 border-y border-border py-4">
        <Fact label="Progress" value={`${skill.progress}%`} />
        <Fact label="Taxminiy vaqt" value={`${skill.hours} soat`} />
      </div>

      <div className="mt-4">
        <div className="eyebrow">Nimani qo'lga kiritasiz</div>
        <ul className="mt-2.5 flex flex-col gap-2">
          {skill.outcomes.map((outcome) => (
            <li
              key={outcome}
              className="flex items-start gap-2 text-[12.5px] text-muted-foreground"
            >
              <Target size={12} className="mt-[3px] shrink-0 text-brand" />
              {outcome}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4">
        <div className="eyebrow">Oldindan kerak</div>
        {prerequisites.length === 0 ? (
          <p className="mt-2 text-[12.5px] text-dim">
            Hech narsa — istalgan vaqtda boshlash mumkin.
          </p>
        ) : (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {prerequisites.map((p) => (
              <span
                key={p!.id}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[8px] border px-2 py-1 text-[11.5px]",
                  p!.status === "completed"
                    ? "border-success/25 bg-success/[0.07] text-success"
                    : "border-border text-muted-foreground",
                )}
              >
                {p!.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {skill.courseSlug && (
        <Button variant="primary" className="mt-5 w-full" asChild>
          <Link href={`/courses/${skill.courseSlug}`}>
            Kursni ochish
            <ArrowRight size={14} />
          </Link>
        </Button>
      )}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11.5px] text-dim">{label}</div>
      <div className="mt-0.5 text-[15px] font-medium">{value}</div>
    </div>
  );
}

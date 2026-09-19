"use client";

import { useState } from "react";
import { CircleCheck, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CodeRunner } from "./code-runner";
import { CHALLENGES } from "@/data/challenges";
import { cn } from "@/lib/utils";
import type { Challenge } from "@/types/learn";

const DIFFICULTY_TONE: Record<Challenge["difficulty"], string> = {
  easy: "text-success",
  medium: "text-warning",
  hard: "text-destructive",
};

/**
 * Amaliyot sahifasi: chapda masalalar ro'yxati, o'ngda tanlangan masala.
 * Developer konsoliga o'xshash bo'lishi uchun ikki panel tuzilmasi ishlatilgan.
 */
export function PracticeConsole() {
  const [selected, setSelected] = useState<Challenge>(CHALLENGES[0]);
  const [category, setCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  const categories = [
    "All",
    ...Array.from(new Set(CHALLENGES.map((c) => c.category))),
  ];

  const visible = CHALLENGES.filter((c) => {
    const matchesCategory = category === "All" || c.category === category;
    const matchesQuery = c.title.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
      {/* Chap panel: filtr va ro'yxat */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-[11px] text-dim" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Masalani qidirish…"
            className="pl-[32px]"
            aria-label="Masalalarni qidirish"
          />
        </div>

        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className="chip shrink-0"
              data-on={category === c}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="surface divide-y divide-border overflow-hidden">
          {visible.length === 0 && (
            <p className="px-4 py-6 text-center text-[12.5px] text-dim">
              Hech narsa topilmadi.
            </p>
          )}
          {visible.map((challenge) => (
            <button
              key={challenge.id}
              onClick={() => setSelected(challenge)}
              className={cn(
                "row-hover flex w-full items-center gap-2.5 px-4 py-3 text-left",
                selected.id === challenge.id && "bg-brand/[0.07]",
              )}
            >
              <CircleCheck
                size={14}
                className={cn(
                  "shrink-0",
                  challenge.solved ? "text-success" : "text-white/10",
                )}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px]">
                  {challenge.title}
                </span>
                <span className="block text-[11px] text-dim">
                  {challenge.category}
                </span>
              </span>
              <span
                className={cn(
                  "shrink-0 text-[11px] capitalize",
                  DIFFICULTY_TONE[challenge.difficulty],
                )}
              >
                {challenge.difficulty}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* O'ng panel: masala va muharrir */}
      <div className="flex flex-col gap-4">
        <div className="surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[19px] font-semibold tracking-[-0.02em]">
              {selected.title}
            </h2>
            <span
              className={cn(
                "text-[12px] capitalize",
                DIFFICULTY_TONE[selected.difficulty],
              )}
            >
              {selected.difficulty}
            </span>
          </div>

          <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
            {selected.prompt}
          </p>

          <div className="mt-5">
            <div className="eyebrow">Examples</div>
            <div className="mt-2.5 flex flex-col gap-2">
              {selected.examples.map((example) => (
                <div
                  key={example.input}
                  className="rounded-[10px] border border-border bg-white/[0.02] p-3"
                >
                  <div className="font-mono text-[12px] text-foreground">
                    {example.input}
                  </div>
                  <div className="mt-1 font-mono text-[12px] text-dim">
                    → {example.output}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <div className="eyebrow">Constraints</div>
            <ul className="mt-2.5 flex flex-col gap-1.5">
              {selected.constraints.map((constraint) => (
                <li
                  key={constraint}
                  className="flex gap-2 text-[12.5px] text-muted-foreground"
                >
                  <span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-dim" />
                  {constraint}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* key — masala almashganda muharrir yangi starter kod bilan qayta yuklansin */}
        <CodeRunner
          key={selected.id}
          starter={selected.starter}
          solution={selected.solution}
          tests={selected.tests}
          hints={selected.hints}
        />
      </div>
    </div>
  );
}

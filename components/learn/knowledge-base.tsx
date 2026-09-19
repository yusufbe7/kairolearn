"use client";

import { useState } from "react";
import {
  Bookmark,
  Brain,
  Code2,
  FileText,
  Lightbulb,
  ScrollText,
  Search,
  TriangleAlert,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { CodeBlock } from "./code-block";
import { NOTES } from "@/data/library";
import { cn } from "@/lib/utils";
import type { Note, NoteKind } from "@/types/learn";

const KIND_LABEL: Record<NoteKind, string> = {
  note: "Notes",
  bookmark: "Bookmarks",
  snippet: "Code Snippets",
  concept: "Concepts",
  cheatsheet: "Cheat Sheets",
  mistake: "Mistakes",
  solution: "Solutions",
};

const KIND_ICON: Record<NoteKind, typeof FileText> = {
  note: FileText,
  bookmark: Bookmark,
  snippet: Code2,
  concept: Brain,
  cheatsheet: ScrollText,
  mistake: TriangleAlert,
  solution: Lightbulb,
};

const KINDS = Object.keys(KIND_LABEL) as NoteKind[];

/**
 * Shaxsiy bilim bazasi.
 *
 * Qidiruv sarlavha, teg va matn bo'yicha ishlaydi. Tanlangan yozuv o'ng
 * panelda to'liq ochiladi — bu "qidirdim, topdim, o'qidim" oqimini
 * uchta klik o'rniga bitta klikka tushiradi.
 */
export function KnowledgeBase({
  initialQuery = "",
}: {
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [kind, setKind] = useState<NoteKind | "all">("all");
  const [selected, setSelected] = useState<Note>(NOTES[0]);

  const visible = NOTES.filter((note) => {
    const matchesKind = kind === "all" || note.kind === kind;
    const haystack = [note.title, ...note.tags, ...note.body]
      .join(" ")
      .toLowerCase();
    return matchesKind && haystack.includes(query.toLowerCase());
  });

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-[11px] text-dim" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your knowledge…"
            className="pl-[32px]"
            aria-label="Bilim bazasidan qidirish"
          />
        </div>

        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          <button
            onClick={() => setKind("all")}
            className="chip shrink-0"
            data-on={kind === "all"}
          >
            All
          </button>
          {KINDS.map((k) => {
            const Icon = KIND_ICON[k];
            return (
              <button
                key={k}
                onClick={() => setKind(k)}
                className="chip shrink-0"
                data-on={kind === k}
              >
                <Icon size={12} />
                {KIND_LABEL[k]}
              </button>
            );
          })}
        </div>

        <div className="surface divide-y divide-border overflow-hidden">
          {visible.length === 0 && (
            <p className="px-4 py-8 text-center text-[12.5px] text-dim">
              Bu so'rov bo'yicha yozuv yo'q.
            </p>
          )}
          {visible.map((note) => {
            const Icon = KIND_ICON[note.kind];
            return (
              <button
                key={note.id}
                onClick={() => setSelected(note)}
                className={cn(
                  "row-hover flex w-full items-start gap-2.5 px-4 py-3 text-left",
                  selected.id === note.id && "bg-brand/[0.07]",
                )}
              >
                <Icon size={13} className="mt-[3px] shrink-0 text-dim" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px]">
                    {note.title}
                  </span>
                  <span className="block truncate text-[11px] text-dim">
                    {note.tags.join(" · ")} — {note.updated}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <article className="surface p-6">
        <div className="eyebrow">{KIND_LABEL[selected.kind]}</div>
        <h2 className="mt-2.5 text-[22px] font-semibold tracking-[-0.02em]">
          {selected.title}
        </h2>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {selected.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-[7px] border border-border px-2 py-[3px] text-[11px] text-dim"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="prose-lesson mt-5">
          {selected.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        {selected.snippet && (
          <div className="mt-5">
            <CodeBlock sample={selected.snippet} />
          </div>
        )}

        {selected.related.length > 0 && (
          <div className="mt-6 border-t border-border pt-4">
            <div className="eyebrow">Bog'liq tushunchalar</div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {selected.related.map((item) => (
                <span
                  key={item}
                  className="rounded-[7px] border border-border bg-white/[0.02] px-2 py-1 text-[11.5px] text-muted-foreground"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}

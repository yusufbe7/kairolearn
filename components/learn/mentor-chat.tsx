"use client";
import { useState } from "react";
import { ArrowUp, LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { CodeBlock } from "./code-block";
import {
  MENTOR_ACTIONS,
  SUGGESTED_QUESTIONS,
  type MentorAnswer,
} from "@/lib/mentor";

type Turn = { question: string; answer?: MentorAnswer; warning?: string };
export function MentorChat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  async function ask(value: string) {
    const question = value.trim();
    if (!question || busy) return;
    setInput("");
    setBusy(true);
    setTurns((x) => [...x, { question }]);
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "AI xatosi");
      setTurns((x) =>
        x.map((t, i) =>
          i === x.length - 1
            ? { ...t, answer: data.answer, warning: data.warning }
            : t,
        ),
      );
    } catch (error) {
      setTurns((x) =>
        x.map((t, i) =>
          i === x.length - 1
            ? { ...t, warning: error instanceof Error ? error.message : "Xato" }
            : t,
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="flex min-h-[68vh] flex-col">
        <div className="flex-1">
          {turns.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-xl border border-violet/25 bg-violet/10">
                <Sparkles className="text-violet" size={20} />
              </span>
              <h2 className="mt-4 text-xl font-semibold">
                Astra 6 bilan o'rganing
              </h2>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                Kod, xato yoki tushunmagan mavzuni yuboring. Mentor sodda
                izohdan amaliy vazifagacha olib boradi.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button key={q} className="chip" onClick={() => ask(q)}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-7">
              {turns.map((t, i) => (
                <div key={i}>
                  <div className="flex justify-end">
                    <p className="max-w-[85%] rounded-xl rounded-br-sm border border-border bg-white/[.04] px-4 py-2.5 text-sm">
                      {t.question}
                    </p>
                  </div>
                  {t.answer && (
                    <div className="mt-5">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Sparkles size={14} className="text-violet" />
                        Repoly AI · Astra 6
                      </div>
                      {t.warning && (
                        <p className="mt-3 text-xs text-warning">{t.warning}</p>
                      )}
                      <p className="mt-3 text-sm leading-relaxed">
                        {t.answer.intro}
                      </p>
                      <div className="mt-4 space-y-3">
                        {t.answer.blocks.map((b, j) => (
                          <div className="surface p-4" key={j}>
                            <p className="eyebrow">{b.heading}</p>
                            {b.body && (
                              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                                {b.body}
                              </p>
                            )}
                            {b.code && (
                              <div className="mt-3">
                                <CodeBlock
                                  sample={{
                                    label: "Astra 6 misoli",
                                    language: "javascript",
                                    code: b.code,
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {busy && i === turns.length - 1 && !t.answer && (
                    <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
                      <LoaderCircle className="animate-spin" size={15} />
                      Javob tayyorlanmoqda…
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="sticky bottom-20 mt-6 lg:bottom-4">
          <div className="surface flex items-end gap-2 p-2.5">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  ask(input);
                }
              }}
              placeholder="Savolingizni yozing…"
              className="max-h-32 resize-none border-0 bg-transparent"
            />
            <Button
              variant="brand"
              size="icon"
              disabled={busy || !input.trim()}
              onClick={() => ask(input)}
            >
              {busy ? (
                <LoaderCircle className="animate-spin" size={16} />
              ) : (
                <ArrowUp size={16} />
              )}
            </Button>
          </div>
        </div>
      </div>
      <aside className="hidden lg:block">
        <div className="surface p-5">
          <p className="eyebrow">Nima qila oladi</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {MENTOR_ACTIONS.map((x) => (
              <button
                key={x}
                onClick={() => setInput(x + ": ")}
                className="rounded-lg border border-border px-2 py-1 text-xs text-muted-foreground"
              >
                {x}
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

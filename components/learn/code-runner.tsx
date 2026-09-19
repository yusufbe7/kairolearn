"use client";

import { useState } from "react";
import {
  CircleCheck,
  CircleX,
  Lightbulb,
  Play,
  RotateCcw,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { runTests, display, type TestResult } from "@/lib/run-code";
import { cn } from "@/lib/utils";
import type { TestCase } from "@/types/learn";

/**
 * Kod muharriri + test yuruvchi.
 *
 * Muharrir sifatida oddiy `textarea` ishlatiladi: Monaco yoki CodeMirror
 * bundle ni bir necha yuz kilobaytga oshiradi, bu yerda esa asosiy narsa —
 * yozish va testni ko'rish. Chap tomondagi qator raqamlari textarea bilan
 * bir xil qator balandligida turadi.
 */
export function CodeRunner({
  starter,
  solution,
  tests,
  hints = [],
}: {
  starter: string;
  solution: string;
  tests: TestCase[];
  hints?: string[];
}) {
  const [code, setCode] = useState(starter);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [hintIndex, setHintIndex] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  const run = () => setResults(runTests(code, tests));
  const reset = () => {
    setCode(starter);
    setResults(null);
    setShowSolution(false);
  };

  const passed = results?.filter((r) => r.passed).length ?? 0;
  const allPassed = results !== null && passed === results.length;
  const lineCount = code.split("\n").length;

  return (
    <div className="overflow-hidden rounded-[13px] border border-border bg-[#0A0B0E]">
      <div className="flex items-center justify-between border-b border-border px-3.5 py-2">
        <span className="flex items-center gap-2 text-[12px] text-muted-foreground">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-[9px] w-[9px] rounded-full bg-white/10" />
            <span className="h-[9px] w-[9px] rounded-full bg-white/10" />
            <span className="h-[9px] w-[9px] rounded-full bg-white/10" />
          </span>
          solution.js
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={reset}
            aria-label="Qayta boshlash"
          >
            <RotateCcw size={13} />
          </Button>
          <Button variant="brand" size="sm" onClick={run}>
            <Play size={12} />
            Run
          </Button>
        </div>
      </div>

      <div className="flex">
        {/* Qator raqamlari */}
        <div
          className="select-none border-r border-border py-3 pl-3 pr-2 text-right font-mono text-[12.5px] leading-[1.7] text-dim"
          aria-hidden
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          rows={Math.max(8, lineCount)}
          aria-label="Kod muharriri"
          className="thin-scroll w-full resize-y bg-transparent px-3.5 py-3 font-mono text-[12.5px] leading-[1.7] text-[#D6D9E0] outline-none"
          onKeyDown={(e) => {
            // Tab tugmasi fokusni ko'chirmasin — muharrirda ikki probel qo'shsin.
            if (e.key === "Tab") {
              e.preventDefault();
              const target = e.currentTarget;
              const { selectionStart, selectionEnd } = target;
              const next =
                code.slice(0, selectionStart) + "  " + code.slice(selectionEnd);
              setCode(next);
              requestAnimationFrame(() =>
                target.setSelectionRange(
                  selectionStart + 2,
                  selectionStart + 2,
                ),
              );
            }
          }}
        />
      </div>

      {/* Test natijalari */}
      <div className="border-t border-border">
        <div className="flex items-center justify-between px-3.5 py-2.5">
          <span className="text-[12px] text-muted-foreground">
            {results === null
              ? `${tests.length} ta test tayyor`
              : `${passed}/${results.length} test o'tdi`}
          </span>
          {allPassed && (
            <span className="flex items-center gap-1.5 text-[12px] text-success">
              <CircleCheck size={13} />
              Hammasi o'tdi
            </span>
          )}
        </div>

        {results !== null && (
          <div className="flex flex-col gap-px bg-border">
            {results.map((result, i) => (
              <div key={i} className="bg-[#0A0B0E] px-3.5 py-2.5">
                <div className="flex items-start gap-2">
                  {result.passed ? (
                    <CircleCheck
                      size={13}
                      className="mt-[3px] shrink-0 text-success"
                    />
                  ) : (
                    <CircleX
                      size={13}
                      className="mt-[3px] shrink-0 text-destructive"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <code className="block break-all font-mono text-[12px] text-foreground">
                      {result.call}
                    </code>
                    {!result.passed && (
                      <div className="mt-1 font-mono text-[11.5px] text-dim">
                        {result.error ? (
                          <span className="text-destructive">
                            {result.error}
                          </span>
                        ) : (
                          <>
                            kutilgan:{" "}
                            <span className="text-success">
                              {display(result.expected)}
                            </span>{" "}
                            · olingan:{" "}
                            <span className="text-destructive">
                              {display(result.received)}
                            </span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ishora va yechim */}
      <div className="flex flex-wrap items-center gap-2 border-t border-border px-3.5 py-2.5">
        {hints.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setHintIndex((i) => Math.min(i + 1, hints.length))}
          >
            <Lightbulb size={13} />
            Ishora ({Math.min(hintIndex, hints.length)}/{hints.length})
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowSolution((v) => !v)}
        >
          <Eye size={13} />
          {showSolution ? "Yechimni yashirish" : "Yechimni ko'rish"}
        </Button>
      </div>

      {hintIndex > 0 && (
        <div className="flex flex-col gap-2 border-t border-border px-3.5 py-3">
          {hints.slice(0, hintIndex).map((hint, i) => (
            <p
              key={i}
              className="flex gap-2 text-[12.5px] text-muted-foreground"
            >
              <span className="text-dim">{i + 1}.</span>
              {hint}
            </p>
          ))}
        </div>
      )}

      {showSolution && (
        <div className="border-t border-border">
          <div className="px-3.5 py-2 text-[12px] text-dim">
            Mumkin bo'lgan yechim
          </div>
          <pre className="thin-scroll overflow-x-auto border-t border-border px-3.5 py-3 font-mono text-[12.5px] leading-[1.7] text-[#D6D9E0]">
            <code>{solution}</code>
          </pre>
        </div>
      )}
    </div>
  );
}

/** Dars oxiridagi qisqa test. */
export function Quiz({
  questions,
}: {
  questions: {
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }[];
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});

  if (questions.length === 0) return null;

  return (
    <div className="flex flex-col gap-4">
      {questions.map((q, qi) => {
        const chosen = answers[qi];
        const answered = chosen !== undefined;
        return (
          <div key={qi} className="surface p-4">
            <p className="text-[13.5px] font-medium">{q.question}</p>
            <div className="mt-3 flex flex-col gap-1.5">
              {q.options.map((option, oi) => {
                const isCorrect = oi === q.answerIndex;
                const isChosen = chosen === oi;
                return (
                  <button
                    key={oi}
                    disabled={answered}
                    onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                    className={cn(
                      "flex items-center gap-2.5 rounded-[9px] border px-3 py-2 text-left text-[13px] transition-colors",
                      !answered &&
                        "border-border hover:border-border-strong hover:bg-white/[0.03]",
                      answered &&
                        isCorrect &&
                        "border-success/30 bg-success/[0.08] text-success",
                      answered &&
                        isChosen &&
                        !isCorrect &&
                        "border-destructive/30 bg-destructive/[0.08] text-destructive",
                      answered &&
                        !isChosen &&
                        !isCorrect &&
                        "border-border text-dim",
                    )}
                  >
                    <span className="font-mono text-[11px] opacity-70">
                      {String.fromCharCode(65 + oi)}
                    </span>
                    {option}
                  </button>
                );
              })}
            </div>
            {answered && (
              <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
                {q.explanation}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

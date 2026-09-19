"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { CodeSample } from "@/types/learn";

/**
 * Kod bloki.
 *
 * Sintaksis bo'yash uchun kutubxona qo'shilmagan — bu bilib qilingan tanlov:
 * bundle kichik qoladi va mono shrift bilan kontrastli fon ko'pincha yetarli.
 * Keyinchalik Shiki qo'shmoqchi bo'lsangiz, faqat shu komponent o'zgaradi.
 */
export function CodeBlock({ sample }: { sample: CodeSample }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(sample.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <figure className="overflow-hidden rounded-[13px] border border-border bg-[#0A0B0E]">
      <figcaption className="flex items-center justify-between border-b border-border px-3.5 py-2">
        <span className="text-[12px] text-muted-foreground">
          {sample.label}
        </span>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wide text-dim">
            {sample.language}
          </span>
          <button
            onClick={copy}
            className="flex h-6 w-6 items-center justify-center rounded-md text-dim transition-colors hover:bg-white/5 hover:text-foreground"
            aria-label="Kodni nusxalash"
          >
            {copied ? (
              <Check size={13} className="text-success" />
            ) : (
              <Copy size={13} />
            )}
          </button>
        </div>
      </figcaption>
      <pre className="thin-scroll overflow-x-auto px-3.5 py-3.5 font-mono text-[12.5px] leading-[1.7] text-[#D6D9E0]">
        <code>{sample.code}</code>
      </pre>
    </figure>
  );
}

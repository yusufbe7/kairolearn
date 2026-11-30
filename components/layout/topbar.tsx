"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Flame, Menu, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "./logo";
import { useLearning } from "@/lib/learning-store";

export function Topbar({ onOpenMenu }: { onOpenMenu?: () => void }) {
  const router = useRouter();
  const learner = useLearning();
  const [query, setQuery] = useState("");

  const search = () => {
    if (!query.trim()) return;
    router.push(`/knowledge?q=${encodeURIComponent(query.trim())}`);
    setQuery("");
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-[rgba(6,7,9,0.78)] px-5 backdrop-blur-xl">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onOpenMenu}
        aria-label="Menyuni ochish"
      >
        <Menu size={18} />
      </Button>
      <div className="lg:hidden">
        <Logo size={20} showWordmark={false} />
      </div>

      <div className="relative hidden w-[340px] max-w-[40vw] md:block">
        <Search size={15} className="absolute left-3 top-[10.5px] text-dim" />
        <Input
          className="pl-[34px] pr-11"
          placeholder="Search your knowledge…"
          value={query}
          aria-label="Bilim bazasidan qidirish"
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && search()}
        />
        <kbd className="absolute right-2 top-2 rounded-[5px] border border-border-strong px-1.5 text-[11px] text-dim">
          ↵
        </kbd>
      </div>

      <div className="flex-1" />

      <span className="hidden items-center gap-1.5 rounded-[9px] border border-border bg-white/[0.025] px-2.5 py-1.5 text-[12.5px] text-muted-foreground sm:inline-flex">
        <Flame size={13} className="text-warning" />
        {learner.streak} kun
      </span>

      <Button variant="brand" size="sm" asChild>
        <Link href="/assistant">
          <Sparkles size={14} />
          <span className="hidden sm:inline">Repoly AI</span>
        </Link>
      </Button>
    </header>
  );
}

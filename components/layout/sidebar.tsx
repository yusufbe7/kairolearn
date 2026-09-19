"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame } from "lucide-react";
import { Logo } from "./logo";
import { NAV_GROUPS } from "./nav-config";
import { ProgressBar } from "@/components/learn/progress-bar";
import { useLearning } from "@/lib/learning-store";

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      <Link
        href="/overview"
        className="px-2 pb-2.5 pt-1.5"
        onClick={onNavigate}
        aria-label="Kairo Learn bosh sahifa"
      >
        <Logo />
      </Link>

      <nav className="flex flex-1 flex-col gap-0.5" aria-label="Asosiy">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="mb-1.5 mt-[18px] px-2.5 text-[11.5px] font-medium text-dim">
              {group.label}
            </div>
            <div className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                // "/courses/master-typescript" ochilganda ham Courses aktiv ko'rinsin.
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className="nav-item"
                    data-active={active}
                    aria-current={active ? "page" : undefined}
                  >
                    <item.icon size={16} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <LearnerCard onNavigate={onNavigate} />
    </>
  );
}

/** Sidebar pastidagi profil: daraja, streak va umumiy progress. */
function LearnerCard({ onNavigate }: { onNavigate?: () => void }) {
  const learner = useLearning();
  const progress = Math.min(100, learner.completed.length * 3);
  return (
    <Link
      href="/settings"
      onClick={onNavigate}
      className="surface surface-lift mt-3 block p-3"
      aria-label="Profil va sozlamalar"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-border-strong bg-white/[0.04] text-[12.5px] font-medium">
          {learner.name.charAt(0)}
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-[13px] text-foreground">
            {learner.name}
          </span>
          <span className="block truncate text-[11.5px] text-dim">
            {learner.level}
          </span>
        </span>
        <span className="flex items-center gap-1 text-[11.5px] text-warning">
          <Flame size={13} strokeWidth={2} />
          {learner.streak}
        </span>
      </div>
      <ProgressBar value={progress} className="mt-3" />
      <div className="mt-1.5 flex items-center justify-between text-[11px] text-dim">
        <span>{progress}% umumiy</span>
        <span>{learner.completed.length * 100} XP</span>
      </div>
    </Link>
  );
}

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-[rgba(9,10,13,0.72)] px-3 py-3.5 backdrop-blur-xl lg:flex">
      <SidebarContent />
    </aside>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, LayoutGrid, Route, Sparkles, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/overview", icon: LayoutGrid, label: "Home" },
  { href: "/path", icon: Route, label: "Path" },
  { href: "/assistant", icon: Sparkles, label: "AI" },
  { href: "/practice", icon: Terminal, label: "Practice" },
  { href: "/projects", icon: Boxes, label: "Projects" },
];

/** Telefonda pastki navigatsiya — sidebar o'rnini bosadi. */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 flex h-16 items-center justify-around border-t border-border bg-[rgba(8,9,12,0.92)] backdrop-blur-xl lg:hidden"
      aria-label="Mobil navigatsiya"
    >
      {ITEMS.map((item) => {
        const active = pathname.startsWith(item.href);
        return item.href === "/assistant" ? (
          <Link
            key={item.href}
            href={item.href}
            aria-label="Repoly AI"
            className="-mt-1 flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground"
          >
            <Sparkles size={19} />
          </Link>
        ) : (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-[3px] px-2 py-1.5 text-[10.5px] text-dim",
              active && "text-foreground [&_svg]:text-brand",
            )}
          >
            <item.icon size={19} strokeWidth={1.8} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

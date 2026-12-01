import {
  BookOpen,
  Boxes,
  ChartNoAxesColumn,
  Gamepad2,
  LayoutGrid,
  Library,
  Route,
  Settings,
  ShieldCheck,
  Sparkles,
  Terminal,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** Sidebar navigatsiyasi. Yangi sahifa qo'shish uchun shu ro'yxatga qator qo'shing. */
export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Learn",
    items: [
      { href: "/overview", label: "Overview", icon: LayoutGrid },
      { href: "/play", label: "Missiya markazi", icon: Gamepad2 },
      { href: "/path", label: "Learning Path", icon: Route },
      { href: "/courses", label: "Courses", icon: BookOpen },
      { href: "/practice", label: "Practice", icon: Terminal },
    ],
  },
  {
    label: "Build",
    items: [
      { href: "/projects", label: "Projects", icon: Boxes },
      { href: "/knowledge", label: "Knowledge", icon: Library },
      { href: "/assistant", label: "Repoly AI", icon: Sparkles },
    ],
  },
  {
    label: "Track",
    items: [
      { href: "/progress", label: "Progress", icon: ChartNoAxesColumn },
      { href: "/settings", label: "Settings", icon: Settings },
      { href: "/admin", label: "Admin panel", icon: ShieldCheck },
    ],
  },
];

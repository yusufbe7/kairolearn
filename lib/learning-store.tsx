"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
export type Language = "javascript" | "typescript" | "python";
export type Level = "beginner" | "intermediate" | "advanced";
type Activity = { date: string; minutes: number; lessons: number };
type State = {
  ready: boolean;
  onboarded: boolean;
  name: string;
  email: string;
  level: Level;
  language: Language;
  completed: string[];
  activities: Activity[];
  streak: number;
  totalMinutes: number;
  challenges: number;
};
type Ctx = State & {
  finishOnboarding: (x: {
    name: string;
    email: string;
    level: Level;
    language: Language;
  }) => void;
  completeLesson: (course: string, lesson: string, minutes: number) => void;
  isComplete: (course: string, lesson: string) => boolean;
  reset: () => void;
};
const initial: State = {
  ready: false,
  onboarded: false,
  name: "O'quvchi",
  email: "",
  level: "beginner",
  language: "javascript",
  completed: [],
  activities: [],
  streak: 0,
  totalMinutes: 0,
  challenges: 0,
};
const C = createContext<Ctx | null>(null);
const KEY = "kairo-learning-v2";
function day() {
  return new Date().toISOString().slice(0, 10);
}
function calcStreak(a: Activity[]) {
  let s = 0,
    d = new Date();
  const set = new Set(a.filter((x) => x.minutes > 0).map((x) => x.date));
  while (set.has(d.toISOString().slice(0, 10))) {
    s++;
    d.setDate(d.getDate() - 1);
  }
  return s;
}
export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(initial);
  useEffect(() => {
    try {
      const x = JSON.parse(localStorage.getItem(KEY) || "null");
      setState({ ...initial, ...x, ready: true });
    } catch {
      setState((x) => ({ ...x, ready: true }));
    }
  }, []);
  function save(next: State) {
    setState(next);
    localStorage.setItem(KEY, JSON.stringify({ ...next, ready: true }));
  }
  function finishOnboarding(x: any) {
    save({ ...state, ...x, onboarded: true, ready: true });
  }
  function completeLesson(course: string, lesson: string, minutes: number) {
    const id = `${course}/${lesson}`;
    if (state.completed.includes(id)) return;
    const today = day(),
      activities = [...state.activities];
    const i = activities.findIndex((x) => x.date === today);
    if (i >= 0)
      activities[i] = {
        ...activities[i],
        minutes: activities[i].minutes + minutes,
        lessons: activities[i].lessons + 1,
      };
    else activities.push({ date: today, minutes, lessons: 1 });
    save({
      ...state,
      completed: [...state.completed, id],
      activities,
      totalMinutes: state.totalMinutes + minutes,
      streak: calcStreak(activities),
    });
  }
  function reset() {
    localStorage.removeItem(KEY);
    setState({ ...initial, ready: true });
  }
  const value = useMemo(
    () => ({
      ...state,
      finishOnboarding,
      completeLesson,
      isComplete: (c: string, l: string) =>
        state.completed.includes(`${c}/${l}`),
      reset,
    }),
    [state],
  );
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useLearning() {
  const x = useContext(C);
  if (!x) throw new Error("LearningProvider missing");
  return x;
}
export const LANGUAGE_LABEL: Record<Language, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
};
export function allowedCourses(l: Language) {
  return l === "python"
    ? ["python-for-ai"]
    : l === "typescript"
      ? [
          "master-typescript",
          "javascript-deep-dive",
          "react-in-depth",
          "nextjs-production",
          "node-foundations",
        ]
      : [
          "javascript-deep-dive",
          "master-typescript",
          "react-in-depth",
          "nextjs-production",
          "node-foundations",
        ];
}

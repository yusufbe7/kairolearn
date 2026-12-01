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
  /** Har bir o'yinning eng yaxshi natijasi (1–3 yulduz). Kalit: kurs/dars/o'yin. */
  gameStars: Record<string, number>;
  /** O'yin tangalari: missiya va yulduzlar uchun beriladi, hint va yechimga sarflanadi. */
  coins: number;
  avatar: Avatar | null;
};
export type Avatar = { name: string; color: string };
type Ctx = State & {
  finishOnboarding: (x: {
    name: string;
    email: string;
    level: Level;
    language: Language;
  }) => void;
  completeLesson: (course: string, lesson: string, minutes: number) => void;
  isComplete: (course: string, lesson: string) => boolean;
  saveGameResult: (key: string, stars: number) => void;
  /** Missiya (dars) kod testlari o'tganda: dars tugaydi va mukofot beriladi. */
  completeMission: (course: string, lesson: string, minutes: number) => { coins: number; xp: number } | null;
  spendCoins: (amount: number) => boolean;
  setAvatar: (avatar: Avatar) => void;
  xp: number;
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
  gameStars: {},
  coins: 0,
  avatar: null,
};

export const MISSION_COINS = 50;
export const STAR_COINS = 10;

/** Yagona XP formulasi: dars, o'qish vaqti va o'yin yulduzlari. */
export function xpOf(s: Pick<State, "completed" | "totalMinutes" | "gameStars">) {
  const stars = Object.values(s.gameStars || {}).reduce((n, x) => n + x, 0);
  return s.completed.length * 120 + s.totalMinutes * 3 + stars * 25;
}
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
/** Darsni tugatilgan deb belgilash: faoliyat, vaqt va streak yangilanadi. */
function lessonDone(state: State, id: string, minutes: number): State {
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
  return {
    ...state,
    completed: [...state.completed, id],
    activities,
    totalMinutes: state.totalMinutes + minutes,
    streak: calcStreak(activities),
  };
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
    save(lessonDone(state, id, minutes));
  }
  function saveGameResult(key: string, stars: number) {
    const old = state.gameStars[key] || 0;
    if (old >= stars) return; // faqat eng yaxshi natija
    save({
      ...state,
      gameStars: { ...state.gameStars, [key]: stars },
      coins: state.coins + (stars - old) * STAR_COINS,
    });
  }
  function completeMission(course: string, lesson: string, minutes: number) {
    const id = `${course}/${lesson}`;
    if (state.completed.includes(id)) return null;
    const next = lessonDone(state, id, minutes);
    save({ ...next, coins: state.coins + MISSION_COINS });
    return { coins: MISSION_COINS, xp: 120 + minutes * 3 };
  }
  function spendCoins(amount: number) {
    if (state.coins < amount) return false;
    save({ ...state, coins: state.coins - amount });
    return true;
  }
  function setAvatar(avatar: Avatar) {
    save({ ...state, avatar });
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
      saveGameResult,
      completeMission,
      spendCoins,
      setAvatar,
      xp: xpOf(state),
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


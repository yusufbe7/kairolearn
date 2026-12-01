"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Map, RotateCcw, Skull, Swords, Trophy } from "lucide-react";
import { BugBoard, SequenceBoard, SortBoard, type Play } from "@/components/learn/lesson-games";
import { useLearning } from "@/lib/learning-store";
import { cn } from "@/lib/utils";
import type { LessonGame } from "@/types/learn";

const LIVES = 5;

/**
 * Core Tower boss jangi.
 *
 * Turli tumanlardan olingan o'yinlar ketma-ket o'ynaladi. Har xato bitta
 * jonni oladi, har yutilgan raund boss sog'lig'ini kamaytiradi.
 */
export function BossBattle({ rounds }: { rounds: { district: string; game: LessonGame }[] }) {
  const s = useLearning();
  const [attempt, setAttempt] = useState(0);
  const [round, setRound] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [hit, setHit] = useState(false);
  const [state, setState] = useState<"fight" | "won" | "lost">("fight");

  const bossHp = Math.round(((rounds.length - round) / rounds.length) * 100);
  const current = rounds[round];

  const play: Play = {
    seed: attempt * 97 + round * 13 + 5,
    mistake: () =>
      setLives((l) => {
        if (l - 1 <= 0) setState("lost");
        return l - 1;
      }),
    hit: () => {},
    finish: () => {
      setHit(true);
      setTimeout(() => setHit(false), 500);
      if (round + 1 === rounds.length) {
        setState("won");
        s.saveGameResult("boss", lives >= 4 ? 3 : lives >= 2 ? 2 : 1);
      } else setRound(round + 1);
    },
  };

  function restart() {
    setAttempt((a) => a + 1);
    setRound(0);
    setLives(LIVES);
    setState("fight");
  }

  return (
    <div className="hud-screen min-h-[100dvh] px-3 pb-10 text-[#d6e9ff] sm:px-5">
      <header className="flex items-center gap-2 py-3">
        <Link href="/play" className="hud-chip"><Map size={13} /> Shahar</Link>
        <span className="hud-title mx-auto text-[13px] text-[#ffb3c0]">Boss jangi · Core Tower</span>
      </header>

      <div className="mx-auto max-w-4xl">
        <div className="hud-panel p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className={cn("grid h-14 w-14 place-items-center border-2 border-[#ff3d5e] bg-[#2a0b14] shadow-[0_0_20px_#ff3d5e]", hit && "animate-shake")}>
              <Skull size={26} className="text-[#ff8da0]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between hud-label"><span className="text-[#ff8da0]">Core Tower sog'lig'i</span><span>{bossHp}%</span></div>
              <div className="mt-1.5 h-3 border border-[#ff3d5e]/60 bg-[#2a0b14]">
                <div className="h-full bg-gradient-to-r from-[#ff3d5e] to-[#ff8da0] transition-all duration-500" style={{ width: `${bossHp}%` }} />
              </div>
            </div>
            <div className="flex gap-1" aria-label={`${lives} jon`}>
              {Array.from({ length: LIVES }, (_, i) => (
                <Heart key={i} size={20} className={i < lives ? "fill-[#ff5470] text-[#ff5470]" : "text-[#3a4a70]"} />
              ))}
            </div>
          </div>
        </div>

        {state === "fight" && current && (
          <div className="hud-panel mt-3 p-5">
            <div className="hud-label">Raund {round + 1} / {rounds.length} · {current.district}</div>
            <h2 className="hud-title mt-1 text-[15px]">{current.game.title}</h2>
            <p className="mt-1 text-[13px] text-[#a9c3e6]">{current.game.prompt}</p>
            <div className="mt-5">
              {current.game.type === "sequence" ? (
                <SequenceBoard key={`${attempt}-${round}`} game={current.game} play={play} />
              ) : current.game.type === "sort" ? (
                <SortBoard key={`${attempt}-${round}`} game={current.game} play={play} />
              ) : (
                <BugBoard key={`${attempt}-${round}`} game={current.game} play={play} />
              )}
            </div>
          </div>
        )}

        {state !== "fight" && (
          <div className="hud-panel mt-3 p-8 text-center">
            {state === "won" ? <Trophy size={40} className="mx-auto text-[#ffd36e]" /> : <Swords size={40} className="mx-auto text-[#ff6b81]" />}
            <h2 className="hud-title mt-3 text-[20px]">{state === "won" ? "Boss yengildi!" : "Jonlar tugadi"}</h2>
            <p className="mt-2 text-[13.5px] text-[#a9c3e6]">
              {state === "won"
                ? `Core Tower himoyalandi. Qolgan jonlar: ${lives}. Natija yulduzlar va tangalarga qo'shildi.`
                : "Xato qilgan raundlaringizga mos missiyalarni qayta ko'rib chiqing va yana urinib ko'ring."}
            </p>
            <div className="mt-6 flex justify-center gap-2">
              <button onClick={restart} className="hud-btn"><RotateCcw size={13} /> Qayta jang</button>
              <Link href="/play" className="hud-btn hud-btn-success"><Map size={13} /> Shaharga</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

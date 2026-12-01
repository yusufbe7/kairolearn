"use client";

import { useMemo, useState } from "react";
import {
  Bug,
  CircleCheck,
  CircleX,
  Gamepad2,
  ListOrdered,
  Puzzle,
  RotateCcw,
  Shapes,
  Star,
  Zap,
} from "lucide-react";
import { useLearning } from "@/lib/learning-store";
import { cn } from "@/lib/utils";
import type { BugGame, LessonGame, SequenceGame, SortGame } from "@/types/learn";

/**
 * Dars o'yinlari.
 *
 * To'rt mexanika: tartibla (sequence), sarala (sort), xatoni top (bug) va
 * juftla (match). Juftlash o'yini darsning "Asosiy tushunchalar"idan
 * avtomatik yasaladi, qolganlari `data/games/` da qo'lda yozilgan.
 *
 * Aralashtirish urug'li (seeded): server va brauzer birinchi renderda bir
 * xil tartibni ko'radi (hydration xatosi yo'q), "Qayta o'ynash" esa urug'ni
 * o'zgartirib, yangi tartib beradi.
 */

type Concept = { term: string; meaning: string };
type Match = { type: "match"; title: string; prompt: string; pairs: Concept[] };
type AnyGame = LessonGame | Match;

const META: Record<AnyGame["type"], { label: string; icon: typeof Bug }> = {
  sequence: { label: "Tartibla", icon: ListOrdered },
  sort: { label: "Sarala", icon: Shapes },
  bug: { label: "Xatoni top", icon: Bug },
  match: { label: "Juftla", icon: Puzzle },
};

export function LessonGames({
  gameKey,
  game,
  concepts,
  missionHref,
  bare,
}: {
  /** "kurs/dars" — natijalarni saqlash uchun. */
  gameKey: string;
  game?: LessonGame;
  concepts: Concept[];
  /** Berilsa, "Missiya markazida o'ynash" havolasi ko'rsatiladi. */
  missionHref?: string;
  /** Missiya ekranida sarlavhasiz ko'rsatish. */
  bare?: boolean;
}) {
  const games = useMemo<AnyGame[]>(() => {
    const list: AnyGame[] = [];
    if (game) list.push(game);
    if (concepts.length >= 3) {
      list.push({
        type: "match",
        title: "Tushunchalar juftligi",
        prompt: "Chapdan atamani, o'ngdan uning ma'nosini tanlang.",
        pairs: concepts.slice(0, 6),
      });
    }
    return list;
  }, [game, concepts]);

  const [active, setActive] = useState(0);
  const s = useLearning();
  if (!games.length) return null;

  const current = games[active];
  const key = `${gameKey}/${current.type}`;

  return (
    <section className={bare ? "" : "mt-10"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {!bare && (
          <h2 className="hud-title flex items-center gap-2 text-[14px]">
            <Gamepad2 size={17} />
            O'yin bilan mustahkamlang
          </h2>
        )}
        <div className="flex flex-wrap gap-1.5">
          {games.map((g, i) => {
            const Icon = META[g.type].icon;
            const best = s.gameStars[`${gameKey}/${g.type}`] || 0;
            return (
              <button
                key={g.type}
                onClick={() => setActive(i)}
                className={cn("hud-chip transition", i === active ? "brightness-150" : "opacity-70 hover:opacity-100")}
              >
                <Icon size={13} />
                {META[g.type].label}
                {best > 0 && <Stars value={best} size={10} />}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-3.5">
        <GameShell key={key} gameKey={key} game={current} />
      </div>
      {missionHref && (
        <a href={missionHref} className="hud-btn mt-3">
          <Gamepad2 size={14} /> Missiya markazida o'ynash
        </a>
      )}
    </section>
  );
}

/* ---------------- Umumiy qobiq: ball, kombo, natija ---------------- */

export type Play = {
  seed: number;
  mistake: () => void;
  hit: () => void;
  finish: () => void;
};

function GameShell({ gameKey, game }: { gameKey: string; game: AnyGame }) {
  const s = useLearning();
  const [attempt, setAttempt] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [done, setDone] = useState(false);
  const [gained, setGained] = useState(0);

  const total = totalSteps(game);
  const stars = mistakes === 0 ? 3 : mistakes <= Math.max(1, Math.floor(total / 4)) ? 2 : 1;
  const previousBest = s.gameStars[gameKey] || 0;

  const play: Play = {
    seed: hash(`${gameKey}#${attempt}`),
    mistake: () => {
      setMistakes((m) => m + 1);
      setCombo(0);
    },
    hit: () =>
      setCombo((c) => {
        setBestCombo((b) => Math.max(b, c + 1));
        return c + 1;
      }),
    finish: () => {
      setGained(Math.max(0, stars - previousBest) * 25);
      setDone(true);
      s.saveGameResult(gameKey, stars);
    },
  };

  function restart() {
    setAttempt((a) => a + 1);
    setMistakes(0);
    setCombo(0);
    setBestCombo(0);
    setDone(false);
  }

  const Icon = META[game.type].icon;

  return (
    <div className="hud-panel overflow-hidden text-[#d6e9ff]">
      <div className="flex flex-wrap items-center gap-3 border-b border-[#2a4a80]/70 px-5 py-3.5">
        <span className="grid h-9 w-9 place-items-center rounded-full border border-[#5ec8ff]/70 bg-[#0f2a5c] shadow-[0_0_12px_rgba(94,200,255,.4)]">
          <Icon size={15} className="text-[#a8e4ff]" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="hud-title text-[13px]">{game.title}</div>
          <div className="text-[12.5px] text-[#a9c3e6]">{game.prompt}</div>
        </div>
        <div className="flex items-center gap-3 text-[12px]">
          {combo >= 2 && (
            <span className="flex items-center gap-1 rounded-full border border-violet/40 bg-violet/10 px-2 py-0.5 text-violet">
              <Zap size={11} /> Kombo ×{combo}
            </span>
          )}
          <span className={cn("tabular-nums", mistakes ? "text-destructive" : "text-dim")}>
            Xato: {mistakes}
          </span>
        </div>
      </div>

      <div className="p-5">
        {done ? (
          <div className="flex flex-col items-center py-6 text-center">
            <Stars value={stars} size={26} />
            <p className="mt-3 text-[18px] font-semibold">
              {stars === 3 ? "Mukammal!" : stars === 2 ? "Yaxshi natija" : "Tugatdingiz"}
            </p>
            <p className="mt-1 text-[13px] text-[#a9c3e6]">
              {mistakes} ta xato · eng uzun kombo {bestCombo}
              {gained ? ` · +${gained} XP` : " · eng yaxshi natijangiz saqlangan"}
            </p>
            {"explanation" in game && (
              <p className="mt-4 max-w-xl text-[13px] leading-relaxed text-[#a9c3e6]">
                {game.explanation}
              </p>
            )}
            <button className="hud-btn mt-5" onClick={restart}>
              <RotateCcw size={13} /> Qayta o'ynash
            </button>
          </div>
        ) : game.type === "sequence" ? (
          <SequenceBoard key={attempt} game={game} play={play} />
        ) : game.type === "sort" ? (
          <SortBoard key={attempt} game={game} play={play} />
        ) : game.type === "bug" ? (
          <BugBoard key={attempt} game={game} play={play} />
        ) : (
          <MatchBoard key={attempt} game={game} play={play} />
        )}
      </div>
    </div>
  );
}

/* ---------------- Tartibla ---------------- */

export function SequenceBoard({ game, play }: { game: SequenceGame; play: Play }) {
  const pool = useMemo(
    () => shuffle(game.steps.map((text, i) => ({ text, i })), play.seed),
    [game, play.seed],
  );
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);

  function pick(i: number) {
    if (i === placed.length) {
      const next = [...placed, i];
      setPlaced(next);
      setWrong(null);
      play.hit();
      if (next.length === game.steps.length) setTimeout(play.finish, 450);
    } else {
      setWrong(i);
      play.mistake();
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <div className="eyebrow mb-2">Bosqichlar</div>
        <div className="flex flex-col gap-1.5">
          {pool.map(({ text, i }) =>
            placed.includes(i) ? null : (
              <button
                key={i}
                onClick={() => pick(i)}
                className={cn(
                  "rounded-[10px] border px-3 py-2 text-left text-[13px] transition-colors",
                  wrong === i
                    ? "animate-shake border-destructive/50 bg-destructive/10"
                    : "border-[#2a4a80]/70 bg-[#0c1a38]/50 hover:border-[#5ec8ff]/60 hover:bg-[#1a3c78]/40",
                )}
              >
                {text}
              </button>
            ),
          )}
        </div>
      </div>
      <div>
        <div className="eyebrow mb-2">Sizning tartibingiz</div>
        <ol className="flex flex-col gap-1.5">
          {game.steps.map((step, i) => (
            <li
              key={i}
              className={cn(
                "flex items-start gap-2.5 rounded-[10px] border px-3 py-2 text-[13px]",
                i < placed.length ? "border-success/30 bg-success/[0.06]" : "border-dashed border-[#2a4a80]/70 text-dim",
              )}
            >
              <span className="w-5 shrink-0 font-mono text-[11.5px] text-dim">{i + 1}.</span>
              {i < placed.length ? step : "…"}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ---------------- Sarala ---------------- */

export function SortBoard({ game, play }: { game: SortGame; play: Play }) {
  const cards = useMemo(() => shuffle(game.cards, play.seed), [game, play.seed]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<{ bucket: number; ok: boolean } | null>(null);
  const card = cards[index];

  function choose(bucket: number) {
    if (answer) return;
    const ok = bucket === card.bucket;
    setAnswer({ bucket, ok });
    if (ok) play.hit();
    else play.mistake();
  }
  function next() {
    if (index + 1 === cards.length) return play.finish();
    setIndex(index + 1);
    setAnswer(null);
  }

  return (
    <div>
      <div className="flex justify-between text-[12px] text-dim">
        <span>Karta {index + 1} / {cards.length}</span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.05]">
        <div className="h-full bg-brand transition-all" style={{ width: `${(index / cards.length) * 100}%` }} />
      </div>
      <div className="mt-5 border border-[#5ec8ff]/50 bg-[#0f2a5c]/60 px-5 py-6 text-center text-[15px] font-medium shadow-[inset_0_0_18px_rgba(94,200,255,.2)]">
        {card.text}
      </div>
      <div className="mt-4 grid gap-2" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(140px, 1fr))` }}>
        {game.buckets.map((b, i) => (
          <button
            key={b}
            onClick={() => choose(i)}
            disabled={!!answer}
            className={cn(
              "rounded-[10px] border px-3 py-2.5 text-[13px] font-medium transition-colors",
              !answer && "border-[#2a4a80]/70 bg-[#0c1a38]/50 hover:border-[#5ec8ff]/60 hover:bg-[#1a3c78]/40",
              answer && i === card.bucket && "border-success/40 bg-success/10 text-success",
              answer && !answer.ok && i === answer.bucket && "border-destructive/40 bg-destructive/10 text-destructive",
              answer && i !== card.bucket && i !== answer.bucket && "border-[#2a4a80]/70 opacity-50",
            )}
          >
            {b}
          </button>
        ))}
      </div>
      {answer && (
        <Feedback ok={answer.ok} text={card.why} onNext={next} last={index + 1 === cards.length} />
      )}
    </div>
  );
}

/* ---------------- Xatoni top ---------------- */

export function BugBoard({ game, play }: { game: BugGame; play: Play }) {
  const [round, setRound] = useState(0);
  const [missed, setMissed] = useState<number[]>([]);
  const [found, setFound] = useState(false);
  const r = game.rounds[round];

  function pick(line: number) {
    if (found || missed.includes(line)) return;
    if (line === r.bug) {
      setFound(true);
      if (!missed.length) play.hit();
    } else {
      setMissed([...missed, line]);
      play.mistake();
    }
  }
  function next() {
    if (round + 1 === game.rounds.length) return play.finish();
    setRound(round + 1);
    setMissed([]);
    setFound(false);
  }

  return (
    <div>
      <div className="text-[12px] text-dim">
        Raund {round + 1} / {game.rounds.length} · xatoli qatorni bosing
      </div>
      <div className="mt-3 overflow-x-auto rounded-[12px] border border-[#2a4a80]/70 bg-black/30 py-2 font-mono text-[12.5px]">
        {r.code.map((line, i) => (
          <button
            key={i}
            onClick={() => pick(i)}
            className={cn(
              "flex w-full min-w-max items-start gap-3 px-3 py-[3px] text-left transition-colors",
              !found && !missed.includes(i) && "hover:bg-white/[0.04]",
              missed.includes(i) && "bg-destructive/10 text-destructive/80 line-through",
              found && i === r.bug && "bg-success/10 text-success",
            )}
          >
            <span className="w-5 shrink-0 select-none text-right text-dim">{i + 1}</span>
            <span className="whitespace-pre">{line || " "}</span>
          </button>
        ))}
      </div>
      {found && (
        <Feedback ok={!missed.length} text={r.why} onNext={next} last={round + 1 === game.rounds.length} />
      )}
    </div>
  );
}

/* ---------------- Juftla ---------------- */

function MatchBoard({ game, play }: { game: Match; play: Play }) {
  const terms = useMemo(() => shuffle(game.pairs.map((p, i) => ({ text: p.term, i })), play.seed), [game, play.seed]);
  const meanings = useMemo(
    () => shuffle(game.pairs.map((p, i) => ({ text: p.meaning, i })), play.seed + 7),
    [game, play.seed],
  );
  const [selected, setSelected] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);

  function chooseMeaning(i: number) {
    if (selected === null || matched.includes(i)) return;
    if (i === selected) {
      const next = [...matched, i];
      setMatched(next);
      setSelected(null);
      setWrong(null);
      play.hit();
      if (next.length === game.pairs.length) setTimeout(play.finish, 450);
    } else {
      setWrong(i);
      play.mistake();
    }
  }

  return (
    <div className="grid gap-3 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="flex flex-col gap-1.5">
        {terms.map(({ text, i }) => (
          <button
            key={i}
            disabled={matched.includes(i)}
            onClick={() => { setSelected(i); setWrong(null); }}
            className={cn(
              "rounded-[10px] border px-3 py-2 text-left font-mono text-[12.5px] transition-colors",
              matched.includes(i) && "border-success/30 bg-success/[0.06] text-success",
              selected === i && "border-brand/50 bg-brand/[0.1]",
              !matched.includes(i) && selected !== i && "border-[#2a4a80]/70 hover:border-brand/40",
            )}
          >
            {text}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-1.5">
        {meanings.map(({ text, i }) => (
          <button
            key={i}
            disabled={matched.includes(i)}
            onClick={() => chooseMeaning(i)}
            className={cn(
              "rounded-[10px] border px-3 py-2 text-left text-[12.5px] leading-relaxed transition-colors",
              matched.includes(i) && "border-success/30 bg-success/[0.06] text-[#a9c3e6]",
              wrong === i && "animate-shake border-destructive/50 bg-destructive/10",
              !matched.includes(i) && wrong !== i && "border-[#2a4a80]/70 text-[#a9c3e6] hover:border-brand/40",
              selected === null && !matched.includes(i) && "opacity-70",
            )}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Yordamchilar ---------------- */

function Feedback({ ok, text, onNext, last }: { ok: boolean; text: string; onNext: () => void; last: boolean }) {
  const Icon = ok ? CircleCheck : CircleX;
  return (
    <div
      className={cn(
        "mt-4 flex flex-wrap items-start gap-3 rounded-[12px] border p-3.5",
        ok ? "border-success/25 bg-success/[0.05]" : "border-warning/25 bg-warning/[0.05]",
      )}
    >
      <Icon size={16} className={cn("mt-0.5 shrink-0", ok ? "text-success" : "text-warning")} />
      <p className="min-w-0 flex-1 text-[13px] leading-relaxed text-[#a9c3e6]">{text}</p>
      <button className="hud-btn" onClick={onNext}>
        {last ? "Natija" : "Keyingi"}
      </button>
    </div>
  );
}

export function Stars({ value, size }: { value: number; size: number }) {
  return (
    <span className="flex gap-0.5">
      {[1, 2, 3].map((n) => (
        <Star
          key={n}
          size={size}
          className={n <= value ? "fill-warning text-warning" : "text-dim"}
        />
      ))}
    </span>
  );
}

function totalSteps(game: AnyGame) {
  if (game.type === "sequence") return game.steps.length;
  if (game.type === "sort") return game.cards.length;
  if (game.type === "bug") return game.rounds.length;
  return game.pairs.length;
}

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Urug'li aralashtirish (mulberry32). Aralashtirilgan tartib asl tartibga teng chiqmaydi. */
function shuffle<T>(items: T[], seed: number): T[] {
  let a = seed || 1;
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.length > 1 && out.every((x, i) => x === items[i])) out.push(out.shift()!);
  return out;
}

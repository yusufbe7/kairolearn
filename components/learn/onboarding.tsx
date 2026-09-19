"use client";
import { useState } from "react";
import { ArrowRight, Code2, GraduationCap, Sparkles } from "lucide-react";
import {
  LANGUAGE_LABEL,
  useLearning,
  type Language,
  type Level,
} from "@/lib/learning-store";
export function Onboarding() {
  const s = useLearning(),
    [step, setStep] = useState(1),
    [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [level, setLevel] = useState<Level>("beginner"),
    [language, setLanguage] = useState<Language>("javascript");
  if (!s.ready || s.onboarded) return null;
  function done() {
    s.finishOnboarding({
      name: name.trim() || "O'quvchi",
      email,
      level,
      language,
    });
  }
  return (
    <div className="fixed inset-0 z-[200] grid place-items-center bg-black/80 p-4 backdrop-blur-md">
      <div className="surface w-full max-w-[620px] overflow-hidden bg-[#0b0c0f]">
        <div className="border-b border-border p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand">
              <Sparkles size={18} />
            </span>
            <div>
              <p className="eyebrow">Kairo Learn · {step}/3</p>
              <h1 className="mt-1 text-xl font-semibold">
                O'quv yo'lingizni sozlaymiz
              </h1>
            </div>
          </div>
          <div className="mt-5 h-1 rounded bg-white/[.05]">
            <div
              className="h-full rounded bg-brand transition-all"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>
        <div className="min-h-[270px] p-6">
          {step === 1 && (
            <div>
              <h2 className="text-lg font-semibold">Tanishamiz</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Natijalaringiz qurilmangizda xavfsiz saqlanadi.
              </p>
              <label className="mt-6 block text-xs text-dim">
                Ismingiz
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 h-11 w-full rounded-lg border border-border bg-white/[.03] px-3"
                  placeholder="Yusuf"
                />
              </label>
              <label className="mt-4 block text-xs text-dim">
                Email
                <input
                  value={email}
                  type="email"
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 h-11 w-full rounded-lg border border-border bg-white/[.03] px-3"
                  placeholder="you@example.com"
                />
              </label>
            </div>
          )}
          {step === 2 && (
            <div>
              <h2 className="text-lg font-semibold">Darajangiz qaysi?</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Dars qiyinligi va tavsiyalar shunga moslashadi.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {(
                  [
                    ["beginner", "Yangi boshlovchi", "Noldan boshlayman"],
                    ["intermediate", "O'rta", "Asoslarni bilaman"],
                    ["advanced", "Yuqori", "Real loyihalar qilaman"],
                  ] as const
                ).map((x) => (
                  <button
                    key={x[0]}
                    onClick={() => setLevel(x[0])}
                    className={`rounded-xl border p-4 text-left ${level === x[0] ? "border-brand/50 bg-brand/10" : "border-border"}`}
                  >
                    <GraduationCap size={17} className="text-brand" />
                    <b className="mt-4 block text-sm">{x[1]}</b>
                    <span className="mt-1 block text-xs text-dim">{x[2]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {step === 3 && (
            <div>
              <h2 className="text-lg font-semibold">
                Qaysi tilni o'rganmoqchisiz?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Sizga aynan shu yo'nalishdagi kurslar ochiladi.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {(["javascript", "typescript", "python"] as Language[]).map(
                  (x) => (
                    <button
                      key={x}
                      onClick={() => setLanguage(x)}
                      className={`rounded-xl border p-4 text-left ${language === x ? "border-violet/50 bg-violet/10" : "border-border"}`}
                    >
                      <Code2 size={17} className="text-violet" />
                      <b className="mt-4 block text-sm">{LANGUAGE_LABEL[x]}</b>
                      <span className="mt-1 block text-xs text-dim">
                        {x === "python"
                          ? "AI va backend"
                          : x === "typescript"
                            ? "Type-safe web"
                            : "Web asoslari"}
                      </span>
                    </button>
                  ),
                )}
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-between border-t border-border p-4">
          <button
            onClick={() => setStep((x) => Math.max(1, x - 1))}
            className="px-4 text-sm text-muted-foreground"
            disabled={step === 1}
          >
            Orqaga
          </button>
          <button
            onClick={() => (step < 3 ? setStep((x) => x + 1) : done())}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-medium text-brand-foreground"
          >
            {step === 3 ? "Boshlash" : "Davom etish"}
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

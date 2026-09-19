"use client";
import { useState } from "react";
import { Check } from "lucide-react";
import {
  LANGUAGE_LABEL,
  useLearning,
  type Language,
  type Level,
} from "@/lib/learning-store";

export function ProfileSettings() {
  const s = useLearning();
  const [saved, setSaved] = useState(false);
  if (!s.ready) return <div className="skeleton h-64" />;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="surface p-5">
        <h2 className="h2">Profil</h2>
        <label className="mt-5 block text-xs text-dim">
          Ism
          <input
            id="profile-name"
            defaultValue={s.name}
            className="mt-2 h-11 w-full rounded-lg border border-border bg-white/[.03] px-3"
          />
        </label>
        <label className="mt-4 block text-xs text-dim">
          Email
          <input
            id="profile-email"
            defaultValue={s.email}
            className="mt-2 h-11 w-full rounded-lg border border-border bg-white/[.03] px-3"
          />
        </label>
      </section>
      <section className="surface p-5">
        <h2 className="h2">O'quv yo'li</h2>
        <label className="mt-5 block text-xs text-dim">
          Daraja
          <select
            id="profile-level"
            defaultValue={s.level}
            className="mt-2 h-11 w-full rounded-lg border border-border bg-[#0b0c0f] px-3"
          >
            <option value="beginner">Yangi boshlovchi</option>
            <option value="intermediate">O'rta</option>
            <option value="advanced">Yuqori</option>
          </select>
        </label>
        <label className="mt-4 block text-xs text-dim">
          Dasturlash tili
          <select
            id="profile-language"
            defaultValue={s.language}
            className="mt-2 h-11 w-full rounded-lg border border-border bg-[#0b0c0f] px-3"
          >
            {(Object.keys(LANGUAGE_LABEL) as Language[]).map((x) => (
              <option key={x} value={x}>
                {LANGUAGE_LABEL[x]}
              </option>
            ))}
          </select>
        </label>
      </section>
      <div className="flex justify-end lg:col-span-2">
        <button
          onClick={() => {
            const name = (
              document.getElementById("profile-name") as HTMLInputElement
            ).value;
            const email = (
              document.getElementById("profile-email") as HTMLInputElement
            ).value;
            const level = (
              document.getElementById("profile-level") as HTMLSelectElement
            ).value as Level;
            const language = (
              document.getElementById("profile-language") as HTMLSelectElement
            ).value as Language;
            s.finishOnboarding({ name, email, level, language });
            setSaved(true);
            setTimeout(() => setSaved(false), 1800);
          }}
          className="flex h-11 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-medium text-brand-foreground"
        >
          {saved && <Check size={15} />} {saved ? "Saqlandi" : "Saqlash"}
        </button>
      </div>
    </div>
  );
}

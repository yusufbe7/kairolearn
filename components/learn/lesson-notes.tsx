"use client";

import { useState } from "react";
import { Check, NotebookPen } from "lucide-react";
import { Textarea } from "@/components/ui/input";

/**
 * Dars yonidagi shaxsiy konspekt.
 *
 * Hozircha yozuv faqat komponent holatida yashaydi (sahifa yangilansa yo'qoladi).
 * Backend qo'shilganda `save()` ichida bitta so'rov yuborish kifoya —
 * qolgan kod o'zgarmaydi.
 */
export function LessonNotes({ lessonId }: { lessonId: string }) {
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="surface p-4">
      <div className="flex items-center justify-between">
        <span className="eyebrow">Notes</span>
        {saved ? (
          <span className="flex items-center gap-1 text-[11.5px] text-success">
            <Check size={12} />
            Saqlandi
          </span>
        ) : (
          <NotebookPen size={13} className="text-dim" />
        )}
      </div>

      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => text && save()}
        rows={5}
        placeholder="Shu darsdan nimani eslab qolmoqchisiz?"
        className="mt-3 resize-none text-[12.5px]"
        aria-label={`${lessonId} darsi uchun konspekt`}
      />

      <p className="mt-2 text-[11px] text-dim">
        O'z so'zingiz bilan yozilgan bir jumla — qayta o'qishdan ko'ra ko'proq
        foyda beradi.
      </p>
    </div>
  );
}

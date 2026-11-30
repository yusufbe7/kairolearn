import { CalendarClock } from "lucide-react";

/**
 * "Bularni o'rganishga qancha vaqt ketadi?" savoliga javob.
 *
 * Hisob haftasiga 6 kunlik o'qish bilan qilinadi. Soatlar kurslardagi
 * amaliyot va kichik loyihalarni ham o'z ichiga oladi.
 */
const PACES = [
  { perDay: 2, label: "Ish yoki o'qish bilan birga" },
  { perDay: 4, label: "Jiddiy tayyorgarlik" },
  { perDay: 6, label: "To'liq kun" },
];

function duration(totalHours: number, perDay: number) {
  const weeks = Math.ceil(totalHours / (perDay * 6));
  const months = Math.round((weeks / 4.345) * 2) / 2;
  return { weeks, months };
}

export function StudyPlan({ totalHours, courseCount }: { totalHours: number; courseCount: number }) {
  return (
    <section className="surface mb-5 p-5">
      <div className="flex items-center gap-2">
        <CalendarClock size={15} className="text-brand" />
        <h2 className="h2">Qancha vaqt ketadi</h2>
      </div>
      <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-muted-foreground">
        {courseCount} ta kurs jami taxminan <b className="text-foreground">{totalHours} soat</b> amaliyot
        bilan. Bu vakansiyadagi talablarga javob beradigan, ishga kirishga tayyor daraja. Hisob haftasiga 6
        kun o'qish bilan qilingan.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {PACES.map((pace) => {
          const d = duration(totalHours, pace.perDay);
          return (
            <div key={pace.perDay} className="rounded-[12px] border border-border p-4">
              <div className="text-[12px] text-dim">{pace.label}</div>
              <div className="mt-1.5 text-[20px] font-semibold tracking-[-0.02em]">
                ~{d.months} oy
              </div>
              <div className="mt-1 text-[12px] text-muted-foreground">
                kuniga {pace.perDay} soat · {d.weeks} hafta
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 max-w-3xl text-[12.5px] leading-relaxed text-dim">
        &quot;Mukammal&quot; (senior) daraja faqat kurs bilan kelmaydi: unga production'da 2–3 yillik real tajriba,
        incidentlar va code review orqali erishiladi. Shuning uchun yakuniy loyihani albatta qiling va
        imkon qadar erta real loyihada ishlashni boshlang.
      </p>
    </section>
  );
}

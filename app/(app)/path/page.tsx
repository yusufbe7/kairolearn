import { PageHeader } from "@/components/layout/page-header";
import { Roadmap } from "@/components/learn/roadmap";
import { StudyPlan } from "@/components/learn/study-plan";
import { SKILL_CATEGORIES } from "@/data/roadmap";

export const metadata = { title: "O'quv yo'li" };

export default function PathPage() {
  const allSkills = SKILL_CATEGORIES.flatMap((c) => c.skills);
  const hours = allSkills.reduce((total, s) => total + s.hours, 0);

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="O'quv yo'li"
        title="Backend Developer (Node.js / NestJS)"
        description="Vakansiya talablari bo'yicha tuzilgan yo'l: har bir ko'nikma bitta kurs, tartib esa bog'liqliklarga qarab."
      >
        <span className="text-right text-[12.5px] text-dim">
          <span className="block text-[15px] text-foreground">{allSkills.length} kurs</span>
          {hours} soat umumiy
        </span>
      </PageHeader>

      <StudyPlan totalHours={hours} courseCount={allSkills.length} />
      <Roadmap />
    </div>
  );
}

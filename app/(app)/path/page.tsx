import { PageHeader } from "@/components/layout/page-header";
import { Roadmap } from "@/components/learn/roadmap";
import { SKILL_CATEGORIES } from "@/data/roadmap";

export const metadata = { title: "Learning Path" };

export default function PathPage() {
  const allSkills = SKILL_CATEGORIES.flatMap((c) => c.skills);
  const done = allSkills.filter((s) => s.status === "completed").length;
  const hours = allSkills.reduce((total, s) => total + s.hours, 0);

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Learning path"
        title="Your Developer Roadmap"
        description="Master the skills required to build production-grade software."
      >
        <span className="text-right text-[12.5px] text-dim">
          <span className="block text-[15px] text-foreground">
            {done}/{allSkills.length}
          </span>
          ko'nikma · {hours}h umumiy
        </span>
      </PageHeader>

      <Roadmap />
    </div>
  );
}

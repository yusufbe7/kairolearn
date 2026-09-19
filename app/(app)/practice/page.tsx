import { PageHeader } from "@/components/layout/page-header";
import { PracticeConsole } from "@/components/learn/practice-console";
import { CHALLENGES } from "@/data/challenges";

export const metadata = { title: "Practice" };

export default function PracticePage() {
  const solved = CHALLENGES.filter((c) => c.solved).length;

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Practice"
        title="Coding practice"
        description="Kod yozmasdan o'rganilmaydi. Har bir masala brauzeringizda haqiqiy ishga tushadi."
      >
        <span className="text-right text-[12.5px] text-dim">
          <span className="block text-[15px] text-foreground">
            {solved}/{CHALLENGES.length}
          </span>
          yechilgan
        </span>
      </PageHeader>

      <PracticeConsole />
    </div>
  );
}

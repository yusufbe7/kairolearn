import { PageHeader } from "@/components/layout/page-header";
import { LiveProgress } from "@/components/learn/live-progress";
import { COURSES } from "@/data/courses";
export const metadata = { title: "Progress" };
export default function ProgressPage() {
  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Progress"
        title="Haqiqiy natijangiz"
        description="Faqat yakunlagan darslaringiz va sarflangan vaqt asosida hisoblanadi."
      />
      <LiveProgress courses={COURSES} />
    </div>
  );
}

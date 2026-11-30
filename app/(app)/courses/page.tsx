import { PageHeader } from "@/components/layout/page-header";
import { CourseCatalog } from "@/components/learn/course-catalog";
import { COURSES } from "@/data/courses";

export const metadata = { title: "Kurslar" };

export default function CoursesPage() {
  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Kurslar"
        title="Backend Developer yo'li"
        description="Node.js, NestJS, ma'lumotlar bazalari, xabar brokerlari, xavfsizlik, DevOps va Vue/Nuxt: ish talablari bo'yicha tartiblangan 12 kurs."
      />
      <CourseCatalog courses={COURSES} />
    </div>
  );
}

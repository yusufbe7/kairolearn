import { PageHeader } from "@/components/layout/page-header";
import { CourseCatalog } from "@/components/learn/course-catalog";
export const metadata = { title: "Kurslar" };
export default function CoursesPage() {
  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Kurslar"
        title="Sizning o'quv yo'lingiz"
        description="Tanlangan til va darajangizga mos nazariya, amaliyot va loyihalar."
      />
      <CourseCatalog />
    </div>
  );
}

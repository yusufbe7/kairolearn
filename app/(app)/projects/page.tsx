import { PageHeader } from "@/components/layout/page-header";
import { ProjectCard } from "@/components/learn/project-card";
import { PROJECTS } from "@/data/library";

export const metadata = { title: "Projects" };

export default function ProjectsPage() {
  const shipped = PROJECTS.filter(
    (p) => p.state === "deployed" || p.state === "completed",
  ).length;

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Projects"
        title="Build Real Things"
        description="Kurslar asos beradi, loyihalar esa developer qiladi. Har bir loyiha bir nechta ko'nikmani birga yopadi."
      >
        <span className="text-right text-[12.5px] text-dim">
          <span className="block text-[15px] text-foreground">
            {shipped}/{PROJECTS.length}
          </span>
          ishga tushirilgan
        </span>
      </PageHeader>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </div>
  );
}

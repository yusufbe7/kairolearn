import { Check, Circle } from "lucide-react";
import { ProgressBar } from "./progress-bar";
import { DifficultyBadge } from "./badges";
import { cn } from "@/lib/utils";
import type { Project, ProjectState } from "@/types/learn";

const STATE_LABEL: Record<ProjectState, string> = {
  planning: "Planning",
  building: "Building",
  testing: "Testing",
  deployed: "Deployed",
  completed: "Completed",
};

const STATE_TONE: Record<ProjectState, string> = {
  planning: "border-border text-dim",
  building: "border-brand/30 bg-brand/[0.08] text-brand",
  testing: "border-warning/25 bg-warning/[0.07] text-warning",
  deployed: "border-success/25 bg-success/[0.07] text-success",
  completed: "border-border-strong bg-white/[0.04] text-foreground",
};

export function ProjectCard({ project }: { project: Project }) {
  const doneFeatures = project.features.filter((f) => f.done).length;

  return (
    <article className="surface surface-lift flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-border-strong bg-white/[0.04] text-[15px] font-semibold">
            {project.name.charAt(0)}
          </span>
          <div>
            <h3 className="text-[16px] font-semibold tracking-[-0.015em]">
              {project.name}
            </h3>
            <span
              className={cn(
                "mt-1 inline-flex h-[20px] items-center rounded-[6px] border px-1.5 text-[11px]",
                STATE_TONE[project.state],
              )}
            >
              {STATE_LABEL[project.state]}
            </span>
          </div>
        </div>
        <DifficultyBadge level={project.difficulty} />
      </div>

      <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">
        {project.summary}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.stack.map((tech) => (
          <span
            key={tech}
            className="rounded-[7px] border border-border px-2 py-[3px] font-mono text-[11px] text-dim"
          >
            {tech}
          </span>
        ))}
      </div>

      <div className="mt-5">
        <div className="eyebrow">Features</div>
        <div className="mt-2.5 flex flex-col gap-1.5">
          {project.features.map((feature) => (
            <span
              key={feature.label}
              className="flex items-center gap-2 text-[12.5px]"
            >
              {feature.done ? (
                <Check size={12} className="shrink-0 text-success" />
              ) : (
                <Circle size={12} className="shrink-0 text-white/15" />
              )}
              <span
                className={feature.done ? "text-muted-foreground" : "text-dim"}
              >
                {feature.label}
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <div className="eyebrow">O'rganilgan ko'nikmalar</div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
          {project.skills.join(" · ")}
        </p>
      </div>

      <div className="mt-auto pt-5">
        <ProgressBar
          value={project.progress}
          tone={project.state === "completed" ? "muted" : "brand"}
        />
        <div className="mt-2 flex justify-between text-[11.5px] text-dim">
          <span>
            {doneFeatures}/{project.features.length} feature
          </span>
          <span className="text-muted-foreground">{project.progress}%</span>
        </div>
      </div>
    </article>
  );
}

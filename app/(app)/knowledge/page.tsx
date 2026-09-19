import { PageHeader } from "@/components/layout/page-header";
import { KnowledgeBase } from "@/components/learn/knowledge-base";
import { NOTES } from "@/data/library";

export const metadata = { title: "Knowledge" };

export default async function KnowledgePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  // Topbar qidiruvi shu sahifaga `?q=` bilan yuboradi.
  const { q } = await searchParams;

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Knowledge"
        title="Your second brain"
        description="O'z so'zingiz bilan yozilgan yozuvlar, snippetlar va xatolardan chiqarilgan xulosalar."
      >
        <span className="text-right text-[12.5px] text-dim">
          <span className="block text-[15px] text-foreground">
            {NOTES.length}
          </span>
          yozuv
        </span>
      </PageHeader>

      <KnowledgeBase initialQuery={q ?? ""} />
    </div>
  );
}

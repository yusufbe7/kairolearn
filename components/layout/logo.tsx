import { RepolyMark } from "@/components/brand/mark";

export function Logo({
  size = 22,
  id,
  showWordmark = true,
}: {
  size?: number;
  id?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className="flex items-center gap-[9px]">
      <RepolyMark size={size + 4} id={id} />
      {showWordmark && (
        <span className="text-[15px] font-semibold tracking-[-0.02em]">
          Repoly
        </span>
      )}
    </span>
  );
}

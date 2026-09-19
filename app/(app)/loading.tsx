/** Sahifalar orasida ko'rinadigan skeleton — bo'sh ekran o'rniga. */
export default function Loading() {
  return (
    <div className="animate-fade-up">
      <div className="skeleton h-8 w-56" />
      <div className="skeleton mt-3 h-4 w-80" />
      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-[104px]" />
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="skeleton h-[280px]" />
        <div className="skeleton h-[280px]" />
      </div>
    </div>
  );
}

/**
 * Repoly belgisi.
 *
 * Geometrik "R": vertikal ustun, yuqoridagi yarim aylana va pastga ketadigan oyoq.
 * `id` bir sahifada bir nechta belgi bo'lsa gradient id larini ajratib turadi.
 */
export function RepolyMark({
  size = 24,
  id = "repoly",
  className,
}: {
  size?: number;
  id?: string;
  className?: string;
}) {
  const g = (name: string) => `${id}-${name}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient
          id={g("stem")}
          x1="30"
          y1="18"
          x2="30"
          y2="82"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#C9D6FF" />
          <stop offset="1" stopColor="#7F92E8" />
        </linearGradient>
        <linearGradient
          id={g("up")}
          x1="40"
          y1="50"
          x2="78"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#8FA7FF" />
          <stop offset="1" stopColor="#D8C6FF" />
        </linearGradient>
        <linearGradient
          id={g("down")}
          x1="42"
          y1="52"
          x2="80"
          y2="84"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#7E8DF5" />
          <stop offset="1" stopColor="#B69CFF" />
        </linearGradient>
      </defs>
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* Ustun */}
        <path d="M30 18 V82" stroke={`url(#${g("stem")})`} strokeWidth="13" />
        {/* Yuqoridagi yarim aylana */}
        <path
          d="M30 18 H54 A16 16 0 0 1 54 50 H40"
          stroke={`url(#${g("up")})`}
          strokeWidth="13"
        />
        {/* Pastga ketadigan oyoq */}
        <path d="M50 54 L76 82" stroke={`url(#${g("down")})`} strokeWidth="13" />
      </g>
    </svg>
  );
}

import { BossBattle } from "@/components/play/boss-battle";
import { GAMES_BY_COURSE } from "@/data/games";
import { BUILDINGS, DISTRICTS } from "@/lib/city";

export const metadata = { title: "Boss jangi" };

/** Har tumandan bittadan, eng muhim mavzular bo'yicha raundlar. */
const ROUNDS: [slug: string, index: number][] = [
  ["nestjs", 3],
  ["postgresql-orm", 2],
  ["backend-security", 4],
  ["microservices-messaging", 2],
  ["docker-cicd-observability", 4],
  ["production-engineering", 4],
];

export default function BossPage() {
  const rounds = ROUNDS.map(([slug, i]) => {
    const district = DISTRICTS.find((d) => d.id === BUILDINGS.find((b) => b.slug === slug)?.district);
    return { district: district?.name ?? "", game: GAMES_BY_COURSE[slug][i] };
  });
  return <BossBattle rounds={rounds} />;
}

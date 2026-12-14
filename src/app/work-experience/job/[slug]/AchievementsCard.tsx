import { JobItem } from "@/lib/types";
import { Card, cn } from "@heroui/react";

/* Achievements as a bento grid (design: Bento-yvui): longer text gets a bigger tile.
   Phones: one column. Numbers keep the original order. */

// tile size per rank (longest text first), so a 4-column grid fills with no holes for any count:
// the longest is 2x2 (from 3 items), the next ones 2x1 until the cells fill whole rows, the rest 1x1
function bentoSpan(rank: number, count: number) {
  const big = count >= 3 ? 1 : 0;
  const wide = (4 - ((count + 3 * big) % 4)) % 4;
  if (rank < big) return "md:col-span-2 md:row-span-2";
  if (rank < big + wide) return "md:col-span-2";
  return "";
}

export default function AchievementsCard({ job }: { job: JobItem }) {
  if (!job.achievements.length) return null;

  const bySize = job.achievements
    .map((text, i) => ({ text, number: String(i + 1).padStart(2, "0") }))
    .sort((a, b) => b.text.length - a.text.length);

  return (
    <section id="achievements-section" className="flex flex-col gap-4 pt-6">
      <h2 className="section-label">Achievements</h2>
      <ol
        id="achievements-grid"
        className={cn("grid gap-3.5", bySize.length > 1 && "md:grid-cols-4 md:auto-rows-fr")}
      >
        {bySize.map((achievement, rank) => (
          <li key={achievement.number} className={bentoSpan(rank, bySize.length)}>
            <Card
              id="achievement-tile"
              className="h-full bg-glass-white border border-glass-gray-2 shadow-none p-6 gap-3"
            >
              <span className="font-mono text-xs text-secondary">ACHIEVEMENT {achievement.number}</span>
              <p className="text-lg leading-snug">{achievement.text}</p>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  );
}

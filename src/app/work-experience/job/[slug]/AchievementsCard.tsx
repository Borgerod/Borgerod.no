import { CSSProperties } from "react";
import { JobItem } from "@/lib/types";
import { Card, cn } from "@heroui/react";
import { BentoTile, packBento } from "./BentoPacker";

/* Achievements as a bento grid: every box is sized after its text (see BentoPacker.ts).
   Phones: two columns. Numbers follow the reading order of the boxes. */

// Narrowest grid width (px) per breakpoint, scrollbar included. The widest one also picks the order.
const GRID_WIDTHS = { xl: 1056, lg: 928, md: 672 };

function tileStyle(prefix: keyof typeof GRID_WIDTHS, tile: BentoTile) {
  return {
    [`--${prefix}-area`]: `${tile.row + 1} / ${tile.column + 1} / span ${tile.rowSpan} / span ${tile.colSpan}`,
  };
}

// phones: 2 columns. The first box takes a full row (from 3 boxes), and so does an odd last one, so no holes.
function phoneSpan(position: number, count: number) {
  const big = count >= 3 ? 1 : 0;
  const oddLast = (count - big) % 2 === 1 && position === count - 1;
  return position < big || oddLast ? "max-md:col-span-2" : "";
}

export default function AchievementsCard({ job }: { job: JobItem }) {
  const { achievements } = job;
  if (!achievements.length) return null;

  const xl = packBento(achievements, GRID_WIDTHS.xl);
  const order = xl.map((tile) => tile.index);
  const lg = packBento(achievements, GRID_WIDTHS.lg, order);
  const md = packBento(achievements, GRID_WIDTHS.md, order);

  return (
    <section id="achievements-section" className="flex flex-col gap-4 pt-6">
      <h2 className="text-base text-primary font-light">Achievements</h2>
      <ol
        id="achievements-grid"
        className="grid grid-cols-2 gap-3.5 md:grid-cols-24 md:auto-rows-[minmax(11px,auto)]"
      >
        {order.map((index, position) => (
          <li
            key={index}
            style={
              {
                ...tileStyle("xl", xl[position]),
                ...tileStyle("lg", lg[position]),
                ...tileStyle("md", md[position]),
              } as CSSProperties
            }
            className={cn(
              "min-w-0",
              phoneSpan(position, order.length),
              "md:[grid-area:var(--md-area)]",
              "lg:[grid-area:var(--lg-area)]",
              "min-[72rem]:[grid-area:var(--xl-area)]",
            )}
          >
            <Card
              id="achievement-tile"
              className="h-full md:justify-between bg-glass-white border border-glass-gray-2 shadow-none p-4 md:p-6 gap-3"
            >
              <Card.Title className="text-primary font-light">
                Achievement {String(position + 1).padStart(2, "0")}
              </Card.Title>
              <p className="text-base md:text-lg leading-snug text-pretty md:text-balance">
                {achievements[index]}
              </p>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  );
}

import { cn } from "@heroui/react";
import { Card } from "@heroui/react";
import { ComponentBaseProps, Stats } from "@/lib/types";
import { getGithubStats, getLeetCodeStats } from "@/lib/stats";
import { getHoneypotStats } from "@/lib/honeypot";
import StylizedCircle from "../design.components/StylizedCircle";
import Image from "next/image";
import { unstable_cache } from "next/cache";

// The page is rendered per request (layout reads the CSP nonce header), so the
// stats are cached here instead: one upstream fetch per hour (3600 s), since
// the numbers change slowly and GitHub/LeetCode calls are slow.
const getStats = unstable_cache(
  async () => {
    const [github, leetCode, honeypot] = await Promise.all([
      getGithubStats(),
      getLeetCodeStats(),
      getHoneypotStats().catch(() => null), // the security counters must never hide the other stats
    ]);
    return { github, leetCode, honeypot };
  },
  ["stat-card"],
  { revalidate: 3600 },
);

/* one number + label in the stat card */
function StatItem({
  id,
  value,
  label,
}: {
  id: string;
  value: number | string;
  label: string;
}) {
  return (
    <div id={id} className="grid grid-cols-subgrid gap-0 h-fit ">
      <span className="text-xl font-light text-primary! sm:leading-none leading-none text-nowrap self-baseline ">
        {value}
      </span>
      <span className="text-xs leading-none sm:leading-2.5 ">{label}</span>
    </div>
  );
}

function StatContent({ stats }: { stats: Stats }) {
  if (!stats.github || !stats.leetCode) {
    return (
      <div
        className={cn(
          "w-full",
          "gap-x-1",
          "gap-y-3",
          "grid",
          "grid-rows-auto",
          "grid-cols-2",
          "",
          "",
        )}
      >
        <h3
          className={cn(
            "text-xs",
            "font sm:leading-2.5-normal",
            "col-start-1",
            "col-span-full",
          )}
        >
          MY NUMBERS
        </h3>
      </div>
    );
  }

  return (
    <>
      <h3
        className={cn(
          "text-xs",
          "font sm:leading-2.5-normal",
          "col-start-1",
          "col-span-full",
        )}
      >
        MY NUMBERS
      </h3>

      <StatItem
        id="stat-item-github-contributions"
        value={stats.github.totalContributions}
        label="GitHub contributions"
      />
      <StatItem
        id="stat-item-repositories"
        value={stats.github.totalRepos}
        label="Repositories"
      />

      <StatItem
        id="stat-item-years-experience"
        value={`${stats.github.yearsExp}+`}
        label="Years experience"
      />
      <StatItem
        id="stat-item-years-professional"
        value={`${stats.github.yearsExpProf}+`}
        label="Years as professional"
      />
      <StatItem
        id="stat-item-leetcode-submissions"
        value={stats.leetCode.allSubmissions}
        label="Leetcode submissions"
      />

      <div className="grid grid-cols-subgrid gap-0 h-fit ">
        <span className="text-xs items-baseline leading-none sm:leading-2.5 text-nowrap self-baseline">
          Beats{" "}
          <span className="text-xl text-wrapfont-light text-primary! sm:leading-none leading-none text-nowrap self-baseline">
            {/* rounded below 430px, exact above; CSS because this renders on the server (no window) */}
            <span className="min-[430px]:hidden">
              {Math.round(stats.leetCode.beatsPercentage)}
            </span>
            <span className="max-[429px]:hidden">
              {stats.leetCode.beatsPercentage}
            </span>
            %
          </span>
        </span>
        <span className="text-xs leading-none sm:leading-2.5 ">
          of other participants
        </span>
      </div>

      {stats.honeypot && (
        <>
          <StatItem
            id="stat-item-honeypot-baits"
            value={stats.honeypot.issued}
            label="Bait emails planted"
          />
          <StatItem
            id="stat-item-honeypot-caught"
            value={stats.honeypot.caught}
            label="Scrapers caught"
          />
        </>
      )}
    </>
  );
}

export default async function StatCard({ className }: ComponentBaseProps) {
  // Fetched on the server, so the browser never fetches or shows a loading
  // state. A failed fetch throws, is not cached, and is retried next visit.
  const stats: Stats = await getStats().catch(() => ({
    github: null,
    leetCode: null,
    honeypot: null,
  }));
  return (
    <>
      <Card
        id="stats-card"
        className={cn(
          /* * style */
          "bg-transparent",
          "text-secondary",
          "font-light",
          "p-0",
          "py-2", // bottom room too: the last row of labels sits on the clipped card edge
          "shadow-none",
          "rounded-none",
          "font-light",
          "overflow-clip",
          "h-fit",
          "w-full",
          "h-full",
          "min-h-0",
          "min-h-45",

          /* * grid */
          "grid",
          "grid-rows-auto",
          "grid-rows-1",
          "grid-cols-2",
          "grid-cols-[2fr_1fr]",
          "bg-cover",
          // top-right sits in the parent card's corner: inner corner (card corner - card padding)
          "rounded-tr-card-inset",
          "text-primary",
          "sm:text-secondary",
          className,
          "",
          "",
        )}
      >
        <StylizedCircle
          className={cn(
            /* * placement */
            "blur-xs",
            "aspect-square",
            "rounded-full",
            "bg-linear-to-br",
            "opacity-90",

            /* * size */
            "h-3/5",
            "w-fit",

            /* * placement */
            "col-start-2",
            "row-start-1",
            "justify-self-end",
            "self-start",
            "absolute",
            "right-0",
            "-right-5",
            "sm:-right-5",
            "md:-right-5",
            "-top-2",
            "max-h-20",
            "sm:max-h-18",
            "lg:max-h-none",
            "",
            "",
          )}
        />

        <Image
          src="/assets/images/ab_logo_demo.png"
          width={427}
          height={387}
          alt="Borgerod logo"
          className={cn(
            "bg-linear-to-br opacity-90",
            "h-full max-h-15 max-w-15",
            "bg-linear-to-br opacity-90 object-contain aspect-427/387",
            "col-start-2 row-start-1",
            "justify-self-center self-start",
            "absolute right-2 sm:right-5 -top-2",
            "",
            "",
          )}
        />

        <div
          className={cn(
            "w-full",
            "h-full",
            "gap-x-1",
            "gap-y-3",
            "grid",
            "grid-rows-auto",
            "grid-cols-2",
            "grid-rows-auto",
            "row-span-full",
            "col-span-full",
            "",
            "",
          )}
        >
          <StatContent stats={stats} />
        </div>
      </Card>
    </>
  );
}

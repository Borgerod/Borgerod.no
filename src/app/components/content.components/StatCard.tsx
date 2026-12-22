import { cn } from "@heroui/react";
import { Card } from "@heroui/react";
import { ComponentBaseProps, Stats } from "@/lib/types";
import { getGithubStats, getLeetCodeStats } from "@/lib/stats";
import { getHoneypotStats } from "@/lib/honeypot";
import { getSecurityStats } from "@/lib/security";
import StylizedCircle from "../design.components/StylizedCircle";
import Image from "next/image";
import { unstable_cache } from "next/cache";
import { ReactNode } from "react";
import { InfoIcon } from "../base.components/Icons";
import GithubAuditInfo from "./GithubAuditInfo";
import SecurityInfo from "./SecurityInfo";
import StatInfoModal from "./StatInfoModal";
import Carousel from "../base.components/PagedStrip";

// The page is rendered per request (layout reads the CSP nonce header), so the
// stats are cached here instead: one upstream fetch per hour (3600 s), since
// the numbers change slowly and GitHub/LeetCode calls are slow.
const getStats = unstable_cache(
  async () => {
    const [github, leetCode, honeypot, security] = await Promise.all([
      getGithubStats(),
      getLeetCodeStats(),
      getHoneypotStats().catch(() => null), // the security counters must never hide the other stats
      getSecurityStats().catch(() => null),
    ]);
    return { github, leetCode, honeypot, security };
  },
  ["stat-card", "contribution-breakdown", "security"], // key names the cached data: a new field needs a new key
  { revalidate: 3600 },
);

/* one number + label in the stat card; with `info` the stat opens a dialog explaining the number */
function StatItem({
  id,
  value,
  label,
  note,
  info,
}: {
  id: string;
  value: number | string;
  label: string;
  note?: string; // small text after the number, e.g. the period it covers
  info?: ReactNode; // dialog body
}) {
  const classes = "grid grid-cols-subgrid gap-0 h-fit ";
  const content = (
    <>
      <span className="text-xl font-light text-primary! sm:leading-none leading-none text-nowrap self-baseline ">
        {value}
        {note && (
          <span id="stat-item-note" className="text-xs text-secondary">
            {" "}
            {note}
          </span>
        )}
      </span>
      <span className="text-xs leading-none sm:leading-2.5 ">
        {label}
        {info && <InfoIcon size={12} className="inline align-[-2px] ml-0.5" />}
      </span>
    </>
  );

  if (info)
    return (
      <StatInfoModal
        id={id}
        title={label}
        trigger={content}
        className={classes}
      >
        {info}
      </StatInfoModal>
    );
  return (
    <div id={id} className={classes}>
      {content}
    </div>
  );
}

/* one page of the stat card carousel: a title and its numbers, two per row */
function StatPage({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div
      id={id}
      className="relative max-sm:overflow-clip max-sm:rounded-tr-card-inset w-full h-full gap-x-1 gap-y-2.5 grid grid-rows-auto grid-cols-2 content-start"
    >
      {logo(true)}
      <h3 className="text-xs font sm:leading-2.5-normal col-start-1 col-span-full uppercase">
        {title}
      </h3>
      {children}
    </div>
  );
}

/* the logo with its glow. Desktop: once, on the card. Mobile: inside every page, so it slides with
   the page and no page's text passes under it; the page's top-right corner cuts the glow off. */
function logo(mobile: boolean) {
  return (
    <>
      <StylizedCircle
        className={cn(
          "pointer-events-none", // decoration: must not take clicks from the stats under it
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
          mobile
            ? "sm:hidden -right-5 -top-4"
            : cn(
                "max-sm:hidden",
                "right-0",
                "max-sm:mask-radial-from-40% max-sm:mask-radial-to-70%",
                "sm:-right-5",
                "-top-2",
              ),
          "md:-right-5",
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
          "pointer-events-none", // decoration: must not take clicks from the stats under it
          "bg-linear-to-br opacity-90",
          "h-full max-h-15 max-w-15",
          "bg-linear-to-br opacity-90 object-contain aspect-427/387",
          "col-start-2 row-start-1",
          "justify-self-center self-start",
          "absolute right-2 sm:right-5 -top-2",
          mobile ? "sm:hidden" : "max-sm:hidden",
          "",
          "",
        )}
      />
    </>
  );
}

/* the pages of the carousel; a page without data is left out */
function statPages(stats: Stats) {
  return [
    <StatPage key="numbers" id="stat-page-numbers" title="My numbers">
      {stats.github && stats.leetCode && (
        <>
          <StatItem
            id="stat-item-github-contributions"
            value={stats.github.totalContributions}
            label="GitHub contributions"
            note="past year"
            info={<GithubAuditInfo github={stats.github} />}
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
          <div
            id="stat-item-leetcode-beats"
            className="grid grid-cols-subgrid gap-0 h-fit "
          >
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
        </>
      )}
    </StatPage>,
    (stats.honeypot || stats.security) && (
      <StatPage key="security" id="stat-page-security" title="Security">
        {stats.honeypot && (
          <StatItem
            id="stat-item-honeypot-caught"
            value={stats.honeypot.caught}
            label="Scrapers caught"
          />
        )}
        {stats.security && (
          <>
            <StatItem
              id="stat-item-security-layers"
              value={stats.security.layers}
              label="Security layers"
              info={<SecurityInfo />}
            />
            <StatItem
              id="stat-item-bots-stopped"
              value={stats.security.botsStopped}
              label="Bots stopped"
            />
            <StatItem
              id="stat-item-phone-reveals"
              value={stats.security.phoneReveals}
              label="Phone number reveals"
            />
          </>
        )}
      </StatPage>
    ),
  ].filter(Boolean);
}

export default async function StatCard({ className }: ComponentBaseProps) {
  // Fetched on the server, so the browser never fetches or shows a loading
  // state. A failed fetch throws, is not cached, and is retried next visit.
  const stats: Stats = await getStats().catch(() => ({
    github: null,
    leetCode: null,
    honeypot: null,
    security: null,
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
        {logo(false)}
        <Carousel
          id="stats-carousel"
          label="My numbers page"
          className="row-span-full col-span-full h-full"
          dotsClassName="pt-2"
        >
          {statPages(stats)}
        </Carousel>
      </Card>
    </>
  );
}

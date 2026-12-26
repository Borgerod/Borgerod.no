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
import { TbInfoCircle } from "react-icons/tb";
import GithubAuditInfo from "./GithubAuditInfo";
import RepoRef from "./RepoRef";
import project from "@/data/this_project.json";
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
          <span id="stat-item-note" className="text-xs leading-none text-secondary" /* leading-none: the small text must not make the number's line taller, else this stat's number and label sit lower than its neighbour's */>
            {" "}
            {note}
          </span>
        )}
        {info && (
          <TbInfoCircle id="stat-item-info-icon" aria-hidden strokeWidth={1.25} className="inline size-4 align-[-1px] ml-1 text-secondary" /* sits on the number's line, after it. size-4 and 1px down: as tall as the digits and level with them. Thin line and label colour, to match the light text */ />
        )}
      </span>
      <span className="text-xs leading-none sm:leading-2.5 ">
        {label}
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

/* the logo on its blurred circle, in the top right corner of a page. Decoration: must not take clicks from the stats under it */
function StatLogo() {
  return (
    <>
      <StylizedCircle
        className={cn(
          "pointer-events-none blur-xs aspect-square rounded-full bg-linear-to-br opacity-90",
          "h-5/7 w-fit max-h-20 sm:max-h-18 lg:max-h-none", // 5/7 of the page = the size it had as 3/5 of the whole card
          "absolute -right-5 top-0",
        )}
      />
      <Image
        id="stat-logo"
        src="/assets/images/ab_logo_demo.png"
        width={427}
        height={387}
        alt="Borgerod logo"
        className={cn(
          "pointer-events-none opacity-90 object-contain aspect-427/387",
          "h-full max-h-15 max-w-15",
          "absolute right-2 sm:right-5 top-0",
        )}
      />
    </>
  );
}

/* one page of the stat card carousel: its own logo, a title and its numbers, two per row */
function StatPage({ id, title, className, children }: { id: string; title: string; className?: string; children?: ReactNode }) {
  return (
    // relative + overflow-clip: the logo is placed in this page and cut at its edge, so it slides with the page
    <div id={id} className={cn("relative overflow-clip max-sm:rounded-tr-card-inset pt-2 w-full h-full gap-x-3 gap-y-2.5 grid grid-rows-auto grid-cols-[max-content_1fr] content-start", className)} /* max-content: the left column is only as wide as its text, so the right column starts early and stays clear of the logo */>
      <StatLogo />
      <h3 className="text-xs font sm:leading-2.5-normal col-start-1 col-span-full uppercase">
        {title}
      </h3>
      {children}
    </div>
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
    <StatPage key="project" id="stat-page-this-project" title="This project" className="max-sm:grid-rows-[auto_auto_1fr]" /* phone: the last row takes the free height, so the buttons (RepoRef) sit at the bottom of the page */>
      <p id="stat-page-this-project-description" className="text-xs col-span-full pr-24" /* pr-24 = the logo's room (max-w-15 + right-5) plus a gap, so the text never touches it */>
        {project.description}
      </p>
      <RepoRef />
    </StatPage>,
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
          "sm:pb-2", // bottom room: the last row of labels sits on the clipped card edge. Top room is on each page (StatPage). Phone: none, so the gap under the card equals the other section gaps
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
        <Carousel
          id="stats-carousel"
          label="My numbers page"
          className="row-span-full col-span-full h-full"
          dotsClassName="pt-10 sm:pt-2" // phone: the room above the dots equals the gap between sections (gap-y-10 in page.tsx), so the dots sit centered between the text and the line under the card
        >
          {statPages(stats)}
        </Carousel>
      </Card>
    </>
  );
}

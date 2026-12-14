import { JobProject } from "@/lib/types";
import { Card, cn } from "@heroui/react";
import { ArrowUpRightFromSquare } from "@gravity-ui/icons";
import { TbBrandGithubFilled } from "react-icons/tb";
import Link from "next/link";

/* Project tabs for a job with several projects, shown as big tiles under the job header.
   The picked tab lives in the URL (?project=<id>), so page.tsx can swap the
   job, achievements, responsibilities and photo sections on the server. No tab = whole job.
   The tile's name is a stretched link (covers the tile); the GitHub / project page
   icons sit on top of it in the corner. */

// one look for the tile's corner icon links
const TILE_ICON_LINK =
  "grid place-items-center size-9 rounded-full text-secondary hover:text-foreground hover:bg-glass-white transition-colors";

export default function ProjectTabs({
  projects,
  selected,
}: {
  projects: JobProject[];
  selected?: JobProject;
}) {
  const tabs = [
    { id: "", name: "Overview", tag: "All work", title: "The whole role across every project", repo: "", page: "" },
    ...projects.map((p) => ({ id: p.id, name: p.name, tag: "Project", title: p.title, repo: p.repo, page: p.page })),
  ];

  return (
    <nav
      id="project-tabs"
      aria-label="Projects"
      className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === (selected?.id ?? "");
        return (
          <Card
            key={tab.id}
            id="project-tab"
            className={cn(
              "relative h-full min-h-28 gap-1.5 border shadow-none backdrop-blur-xl",
              "transition hover:scale-105",
              isActive
                ? "bg-green-light border-green-light text-green-dark"
                : "bg-glass-white border-glass-gray-2 hover:bg-glass-green-light-2",
            )}
          >
            <span className="font-mono text-xs uppercase text-secondary">{tab.tag}</span>
            <Link
              id="project-tab-link"
              href={tab.id ? `?project=${tab.id}` : "?"}
              scroll={false}
              aria-current={isActive ? "page" : undefined}
              className="text-xl font-semibold tracking-tight after:absolute after:inset-0"
            >
              {tab.name}
            </Link>
            <span className="text-sm text-secondary">{tab.title}</span>
            {(tab.repo || tab.page) && (
              <span id="project-tab-icon-links" className="absolute top-3 right-3 z-10 flex gap-1">
                {tab.page && (
                  <Link href={tab.page} aria-label={`${tab.name} project page`} className={TILE_ICON_LINK}>
                    <ArrowUpRightFromSquare />
                  </Link>
                )}
                {tab.repo && (
                  <a
                    href={tab.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${tab.name} on GitHub`}
                    className={TILE_ICON_LINK}
                  >
                    <TbBrandGithubFilled className="size-5" />
                  </a>
                )}
              </span>
            )}
          </Card>
        );
      })}
    </nav>
  );
}

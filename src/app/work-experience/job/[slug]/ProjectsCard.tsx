import { JobProject } from "@/lib/types";
import { Link as Redirect, cn } from "@heroui/react";
import Link from "next/link";

/* Project tabs for a job with several projects, shown at the bottom of EmployerCard.
   The picked tab lives in the URL (?project=<id>), so page.tsx can swap the
   job, achievements, responsibilities and photo cards on the server. No tab = whole job. */
export default function ProjectTabs({
  projects,
  selected,
}: {
  projects: JobProject[];
  selected?: JobProject;
}) {
  const tabs = [{ id: "", name: "Overview" }, ...projects];

  return (
    <nav
      id="project-tabs"
      aria-label="Projects"
      className="flex flex-wrap items-center gap-2 pt-3"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === (selected?.id ?? "");
        return (
          <Link
            key={tab.id}
            href={tab.id ? `?project=${tab.id}` : "?"}
            scroll={false}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-1 text-sm",
              isActive
                ? "bg-glass-green-base font-medium"
                : "bg-glass-white-muted text-secondary",
            )}
          >
            {tab.name}
          </Link>
        );
      })}
      {selected && (
        <span className="ml-auto flex gap-4 text-sm">
          {selected.page && <Link href={selected.page}>Project page</Link>}
          <Redirect href={selected.repo} target="_blank">
            GitHub
          </Redirect>
        </span>
      )}
    </nav>
  );
}

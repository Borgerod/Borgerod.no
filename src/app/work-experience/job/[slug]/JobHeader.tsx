import { JobItem } from "@/lib/types";
import { Avatar, Chip } from "@heroui/react";
import StatTile from "@/app/components/base.components/StatTile";

// work_history.json marks a job that has not ended with this period end
const ONGOING_PERIOD_END = "DD";

/* Top of the job page: employer, job title, positions and period (no card),
   plus stat tiles counted from the shown job or project. */
export default function JobHeader({ job, view }: { job: JobItem; view: JobItem }) {
  const isCurrent = job.period.end === ONGOING_PERIOD_END;
  const stats = [
    // href: the section the stat counts (jump link)
    { value: job.projects?.length ?? 0, label: "Projects", href: "#project-tabs" },
    { value: view.achievements.length, label: "Achievements", href: "#achievements-section" },
    { value: view.languages.length, label: "Core languages", href: "#stack-card" },
    { value: view.tools.length, label: "Tools used", href: "#stack-card" },
  ].filter((stat) => stat.value > 0);

  return (
    <div id="job-header-row" className="flex flex-wrap gap-4 items-stretch">
      <header
        id="job-header"
        className="flex-[2_1_520px] min-w-0 py-4 flex flex-col gap-7 justify-between"
      >
        <div id="job-header-employer" className="flex items-center gap-3.5">
          <Avatar
            id="job-header-employer-avatar"
            variant="soft"
            className="size-14"
          >
            <Avatar.Image
              alt={`${job.employer} avatar`}
              src={job.employer_profile.avatar}
              className="object-contain"
            />
            <Avatar.Fallback>{job.employer.charAt(0)}</Avatar.Fallback>
          </Avatar>
          <div>
            <p className="font-semibold">{job.employer}</p>
            <p className="text-sm text-secondary">
              {job.employer_profile.industry} · {job.location}
            </p>
          </div>
          {isCurrent && (
            <Chip
              id="job-header-current-role-chip"
              size="sm"
              variant="soft"
              className="ml-auto bg-green-light/45 text-green-dark font-medium gap-2 px-3 py-1.5"
            >
              <span aria-hidden className="size-2 rounded-full bg-green-base" />
              Current role
            </Chip>
          )}
        </div>
        <div>
          <h1
            id="job-header-title"
            className="text-5xl md:text-7xl font-bold tracking-tighter leading-[.95]"
          >
            {view.title}
          </h1>
          <p id="job-header-meta" className="mt-4 text-lg text-secondary">
            {job.position.join(" · ")} · {job.period.start} – {job.period.end}
            {view.time_spent && ` · ${view.time_spent}`}
          </p>
        </div>
      </header>
      <div
        id="job-header-stats"
        className="flex-[1_1_280px] grid grid-cols-2 gap-3.5"
      >
        {stats.map((stat) => (
          <StatTile
            key={stat.label}
            id="job-header-stat-tile"
            // big corner like every card here; smaller than the tab buttons below, so they look different
            // odd count: the last tile fills its row
            className="rounded-5xl p-3 gap-1 [&_.portfolio-stat-value]:text-3xl last:odd:col-span-2"
            value={stat.value}
            label={stat.label}
            href={stat.href}
          />
        ))}
      </div>
    </div>
  );
}

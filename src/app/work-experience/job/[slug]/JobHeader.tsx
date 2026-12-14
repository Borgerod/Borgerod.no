import { JobItem } from "@/lib/types";
import { Avatar, Card, Chip, cn } from "@heroui/react";

// work_history.json marks a job that has not ended with this period end
const ONGOING_PERIOD_END = "DD";

/* Top of the job page: employer, job title, positions and period (no card),
   plus stat tiles counted from the shown job or project. */
export default function JobHeader({ job, view }: { job: JobItem; view: JobItem }) {
  const isCurrent = job.period.end === ONGOING_PERIOD_END;
  const stats = [
    { value: job.projects?.length ?? 0, label: "Projects" },
    { value: view.achievements.length, label: "Achievements" },
    { value: view.languages.length, label: "Core languages" },
    { value: view.tools.length, label: "Tools used" },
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
          </p>
        </div>
      </header>
      <div
        id="job-header-stats"
        className="flex-[1_1_280px] grid grid-cols-2 gap-3.5"
      >
        {stats.map((stat) => (
          <Card
            key={stat.label}
            id="job-header-stat-tile"
            className={cn(
              "bg-glass-white border border-glass-gray-2 shadow-none",
              "justify-between gap-4",
            )}
          >
            <span className="text-4xl md:text-5xl font-bold tracking-tight text-green-base leading-none">
              {stat.value}
            </span>
            <span className="text-sm text-secondary">{stat.label}</span>
          </Card>
        ))}
      </div>
    </div>
  );
}

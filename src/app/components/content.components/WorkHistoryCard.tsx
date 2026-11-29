import { ComponentBaseProps } from "@/lib/types";
import { cn } from "@heroui/react";
import { Card, Chip, Separator } from "@heroui/react";
import workHistory from "@data/work_history.json";
import Link from "next/link";
import {
  ChevronsCollapseUpRight,
  ChevronsExpandUpRight,
  Link as LinkIcon,
} from "@gravity-ui/icons";
type jobItem = {
  id: string;
  period: { start: string; end: string };
  title: string;
  employer: string;
  location: string;
  isProject: boolean;
  description: string;
};

export default function WorkHistoryCard({ className }: ComponentBaseProps) {
  return (
    <>
      <Card
        id="word-history"
        className={cn(
          // collapsed: 3 jobs. The "see more" checkbox below expands it to all jobs.
          "group/wh",
          "relative",
          "h-45",
          "has-[#work-history-toggle:checked]:h-60",
          "unset-glass",
          "unset-card",
          "bg-none",
          "bg-transparent",
          "backdrop-saturate-100",
          "md:backdrop-saturate-80",
          "md:bg-radial",
          "md:bg-green-base/20",
          "md:bg-radial-[at_30%_10%] from-green-light-2/50 to-green-dark-2/50 to-75%",
          "md:bg-glass-green-base",
          "md:bg-radial-[at_30%_10%] from-glass-green-light-2 to-glass-green-dark-2 to-75%",
          "md:glass",
          "md:glass-green",
          "md:glass-green",
          "border-none!",
          "border-none!",
          "border-transparent!",
          "shadow-none",
          "backdrop-filter-none",
          "border-none",
          "outline-none",
          "outline-transparent!",
          "outline-offset-0",
          "md:card",
          "",
          "",
          className,
        )}
        variant="secondary"
      >
        <Card.Header>
          <Card.Title className="md:text-accent-foreground text-primary font-light">
            Work Experience
          </Card.Title>
          <Separator
            variant="secondary"
            className="bg-glass-gray-dark md:bg-glass-white-muted hidden sm:flex"
          />

          <Card.Description></Card.Description>
        </Card.Header>
        <Card.Content
          className={cn(
            "text-xs font-light",
            "grid md:grid-cols-[auto_auto_auto]",
            "grid-cols-[auto_auto_auto]",
            "justify-items-start",
            "gap-x-0",
            "md:gap-0",
            "items-start",
            "content-between",
            "justify-between",
            "",
            "",
          )}
        >
          {workHistory.map((job: jobItem, index: number) => (
            <div
              key={job.id}
              className={cn(
                "contents",
                // bottom job only shows when expanded
                index === workHistory.length - 1 &&
                  "hidden group-has-[#work-history-toggle:checked]/wh:contents",
              )}
            >
              <div
                id="date-col"
                className="text-normal md:text-[9px] md:text-accent-foreground/90 text-primary  self-start font-normal md:font-thin text-nowrap w-fit sm:mr-2"
              >
                <span className="text-nowrap">{job.period.start}</span>
                <span className="text-nowrap"> -</span>
                <span className="text-nowrap">{job.period.end}</span>
              </div>

              <Card
                id="job-info-col"
                variant="transparent"
                className="text-nowrap overflow-hidden contents gap-0 unset-card w-fit"
              >
                <Link
                  className={cn("contents", "sm:pointer-events-none", "", "")}
                  id={`${job.id} url-route job-profile-route`}
                  key={job.id}
                  aria-labelledby={`${job.id}`}
                  aria-label={`Job profile for ${job.title} at ${job.employer} (${job.period.start}-${job.period.end}) - Read about the job description and accomplishments`}
                  tabIndex={-1}
                  href={`work-experience/job/${job.id}`}
                >
                  <Card.Header>
                    <Card.Title className="md:text-accent-foreground/90 text-primary font-normal text-xs leading-none sm:text-[13px]">
                      {job.title}
                    </Card.Title>

                    <Card.Description className="md:text-accent-foreground-muted text-primary text-xs text-nowrap flex items-start text-[11px]  ">
                      {job.employer}
                      <span
                        className={cn(
                          job.isProject ? "flex gap-0.5" : "hidden",
                        )}
                      >
                        ,{" "}
                        <Chip
                          size="sm"
                          variant="soft"
                          className={cn(
                            "font-light px-2 py-0 h-4 w-fit",
                            "select-none",
                            "self-center",
                            "",
                            "",
                            "font-medium",
                            "md:font-thin",
                            "md:font-thin",
                            "bg-glass-offwhite",
                            "md:bg-glass-green-base",
                            "text-secondary",
                            "md:text-accent-foreground-muted",
                            "",
                            "",
                          )}
                        >
                          <Chip.Label>Project</Chip.Label>
                        </Chip>
                      </span>
                    </Card.Description>
                  </Card.Header>
                </Link>
              </Card>

              <Link
                id={`${job.id} url-route job-profile-route description-url-col read-more`}
                key={job.id}
                aria-label={`Read more about ${job.title} at ${job.employer} (${job.period.start}-${job.period.end})`}
                href={`work-experience/job/${job.id}`}
                className="justify-self-end"
              >
                <Chip
                  size="sm"
                  variant="primary"
                  color="accent"
                  id={`${job.id} chip job-profile-route`}
                  className={cn(
                    "hidden sm:flex items-center justify-center",
                    "h-2 w-fit",
                    "md:px-2 md:py-2.5",
                    "p-2",
                    "py-3",
                    "select-none",
                    "font-light",
                    "md:text-[10px]",
                    "text-center",
                    "items-center",
                    "justify-items-center",
                    "flex",
                    "text-shadow-accent-soft-hover",
                    // dekstop
                    "md:bg-glass-green-base md:hover:bg-glass-green-base-hover",
                    "md:text-accent-foreground-muted md:hover:text-accent-foreground",
                    "w-fit",
                    // "md:px-1 md:py-2",
                    "md:w-5",
                    "lg:w-fit",

                    /* 
                      TODO: get feedback and pick option 1 or 2 
                      */

                    /* OPTION 1, bright text dark chips */
                    // "bg-glass-green-base hover:bg-glass-green-base-hover",
                    // "text-accent-foreground-muted hover:text-accent-foreground",

                    /* OPTION 2, dark text bright chips */
                    "bg-glass-offwhite hover:bg-glass-green-base",
                    "text-secondary hover:text-secondary-hover",

                    "",
                    "",
                  )}
                >
                  <Chip.Label
                    className="flex items-center text-center gap-1 p-0 text-nowrap "
                    aria-label={`Read more about ${job.title} at ${job.employer} (${job.period.start}-${job.period.end})`}
                  >
                    <span className="sr-only ">
                      Read more about {job.title} at {job.employer}.{" "}
                    </span>
                    <span className="flex md:hidden lg:flex">Read more</span>
                    <LinkIcon className="size-2.5" aria-hidden="true" />
                  </Chip.Label>
                </Chip>
              </Link>
            </div>
          ))}
        </Card.Content>
        {/* button-2: CSS-only toggle (checkbox), shown on hover / keyboard focus; always shown on touch screens */}
        <label
          className={cn(
            // size-6 = title line height (leading-6); top/right = card padding (p-0, md:card = p-5)
            "absolute top-0 right-0 md:top-5 md:right-5",
            "size-6 flex items-center justify-center",
            "cursor-pointer select-none",
            "md:text-accent-foreground text-primary",
            "md:hover:text-accent-foreground-muted hover:text-secondary",
            "transition-opacity",
            "[@media(hover:hover)]:opacity-0",
            "group-hover/wh:opacity-100",
            "focus-within:opacity-100",
          )}
        >
          <input
            id="work-history-toggle"
            type="checkbox"
            className="sr-only"
          />
          <span className="sr-only">Show all jobs</span>
          <ChevronsExpandUpRight
            className="size-4 group-has-[#work-history-toggle:checked]/wh:hidden"
            aria-hidden="true"
          />
          <ChevronsCollapseUpRight
            className="size-4 hidden group-has-[#work-history-toggle:checked]/wh:block"
            aria-hidden="true"
          />
        </label>
      </Card>
    </>
  );
}

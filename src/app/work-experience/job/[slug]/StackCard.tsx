import { JobItem } from "@/lib/types";
import { Card, Chip, cn } from "@heroui/react";

/* Stack (bento): white card with core languages and every tool as box chips. */
export default function StackCard({ job }: { job: JobItem }) {
  const groups = [
    { label: "Core languages", items: job.languages, chip: "bg-green-light text-green-dark font-medium" },
    { label: "Tools", items: job.tools, chip: "bg-glass-gray-undertone" },
  ].filter((group) => group.items.length);
  if (!groups.length) return null;

  return (
    <Card
      id="stack-card"
      className={cn(
        "bg-glass-white border border-glass-gray-2 shadow-none",
        "flex-[1_1_380px] p-7 gap-6",
      )}
    >
      <h2 className="text-base text-primary font-light">Stack</h2>
      {groups.map((group) => (
        <div key={group.label} id="stack-group" className="flex flex-col gap-2.5">
          <h3 className="text-sm text-secondary">{group.label}</h3>
          <ul className="flex flex-wrap gap-2">
            {group.items.map((item) => (
              <li key={item}>
                <Chip
                  size="sm"
                  variant="soft"
                  id="stack-chip"
                  className={cn("select-none", group.chip)}
                >
                  {item}
                </Chip>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Card>
  );
}

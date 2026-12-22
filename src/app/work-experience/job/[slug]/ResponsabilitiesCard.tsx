import { JobItem } from "@/lib/types";
import { Card, cn } from "@heroui/react";

/* Responsibilities: sage card with an arrow list. */
export default function ResponsibilitiesCard({ job }: { job: JobItem }) {
  if (!job.responsibilities.length) return null;

  return (
    <Card
      id="responsibilities-card"
      className={cn(
        "bg-green-light text-green-dark shadow-none",
        "flex-[1_1_320px] p-7 gap-4",
      )}
    >
      <h2 className="text-base text-primary font-light">
        Responsibilities
      </h2>
      <ul id="responsibilities-list" className="flex flex-col gap-3">
        {job.responsibilities.map((responsibility) => (
          <li key={responsibility} className="flex gap-3 leading-snug">
            <span aria-hidden>→</span>
            {responsibility}
          </li>
        ))}
      </ul>
    </Card>
  );
}

import { JobItem } from "@/lib/types";

/* "About the role": the job (or project) description, no card.
   First sentence is the lead, the rest is body text. */
export default function JobCard({ job }: { job: JobItem }) {
  const [lead, ...rest] = job.description.split(/(?<=\.) /);

  return (
    <section id="job-card about-the-role" className="flex-[2_1_480px] min-w-0 py-2 flex flex-col gap-4">
      <h2 className="text-base text-primary font-light">About the role</h2>
      <p id="about-the-role-lead" className="text-2xl md:text-[26px] leading-snug tracking-tight">
        {lead}
      </p>
      {rest.length > 0 && (
        <p id="about-the-role-body" className="text-secondary leading-relaxed">
          {rest.join(" ")}
        </p>
      )}
    </section>
  );
}

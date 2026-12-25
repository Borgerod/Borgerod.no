import { JobItem } from "@/lib/types";

/* "About the role": the job (or project) description, no card.
   First sentence is the lead, the rest is body text.
   A blank line in the description starts a new body paragraph. */
export default function JobCard({ job }: { job: JobItem }) {
  const [first, ...more] = job.description.split("\n\n");
  const [lead, ...rest] = first.split(/(?<=\.) /);
  const body = [rest.join(" "), ...more].filter(Boolean);

  return (
    <section id="job-card about-the-role" className="flex-[2_1_480px] min-w-0 py-2 flex flex-col gap-4">
      <h2 className="text-base text-primary font-light">About the role</h2>
      <p id="about-the-role-lead" className="text-2xl md:text-[26px] leading-snug tracking-tight">
        {lead}
      </p>
      {body.length > 0 && (
        <div id="about-the-role-body" className="flex flex-col gap-4 text-secondary leading-relaxed">
          {body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      )}
    </section>
  );
}

import { JobItem } from "@/lib/types";
import { Card, cn } from "@heroui/react";
import { QuoteOpen } from "@gravity-ui/icons";
import Image from "next/image";
import { Link as Redirect } from "@heroui/react";

/* Company section (no card): logo, description and the business quote.
   The description line wrapped in quotes renders as the quote. */
export default function EmployerCard({ job }: { job: JobItem }) {
  const website = job.employer_profile.website;

  return (
    <section id="company-card company-section" className="flex-[1_1_380px] min-w-0 py-2 flex flex-col gap-5">
      <h2 className="text-base text-primary font-light">Company</h2>
      <Card
        id="company-logo-large company-banner"
        // p-0 + padding on the image: Safari sizes a 100% high image by the whole card, not the card minus its padding
        className="bg-glass-green-dark-2 shadow-none w-full max-w-sm aspect-16/4 overflow-hidden p-0"
      >
        <Image
          width={500}
          height={500}
          src={job.employer_profile.logo}
          alt={`${job.employer} logo`}
          className="size-full object-contain p-card"
        />
      </Card>
      <div id="company-description" className="flex flex-col gap-3 text-secondary">
        {job.employer_profile.description
          .split("Demonstrates capabilities of:")[0]
          ?.split(/\. |\."/)
          .map((line: string, index: number, array: string[]) =>
            line.includes('"') ? (
              <blockquote
                key={`desc-${index}`}
                id="business-quote"
                className="relative py-4 pl-14 text-xl md:text-[22px] italic leading-snug text-foreground"
              >
                <QuoteOpen aria-hidden className="absolute left-0 top-0 size-12 text-glass-gray-2" />
                {line.slice(1) + "."}
              </blockquote>
            ) : (
              <p key={`desc-${index}`}>
                {line}
                {index < array.length - 1 && "."}
              </p>
            ),
          )}
      </div>
      <Redirect
        id="company-website-link"
        href={website}
        target="_blank"
        className={cn("w-fit font-medium")}
      >
        {website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
      </Redirect>
    </section>
  );
}

import type { Metadata } from "next";
import workHistory from "@/data/work_history.json";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Link as Redirect } from "@heroui/react";
import type { JobItem } from "@/lib/types";
import JobPageLayout from "@/app/work-experience/job/[slug]/JobPageLayout";
import JobDetails from "@/app/work-experience/job/[slug]/JobDetails";

/* Project page: one project from a job (JobItem.projects), on its own URL.
   The data lives in work_history.json; a project gets a page by setting its "page"
   field to "/portfolio/<id>". Reuses the job-page cards, so both pages stay in sync. */

function findProject(slug: string) {
  for (const job of workHistory as JobItem[]) {
    const project = job.projects?.find((p) => p.id === slug);
    if (project) return { job, project };
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const found = findProject(slug);
  if (!found) return {};
  return {
    title: `${found.project.name} - Aleksander Borgerød`,
    description: found.project.description,
    alternates: { canonical: `https://borgerod.no/portfolio/${slug}` },
  };
}

export default async function Project({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const found = findProject(slug);
  if (!found) notFound();
  const { job, project } = found;
  // same merge as the job page's project tab: project fields replace the job's own
  const view: JobItem = { ...job, ...project, id: job.id };
  const jobHref = `/work-experience/job/${job.id}?project=${project.id}`;

  return (
    <JobPageLayout
      crumbs={[
        { label: "portfolio", href: "/portfolio" },
        { label: project.id },
      ]}
    >
      <p id="project-built-at" className="text-secondary">
        Built at{" "}
        <Link href={jobHref} className="underline underline-offset-4">
          {job.employer}
        </Link>
        {" · "}
        <Redirect href={project.repo} target="_blank">
          GitHub
        </Redirect>
      </p>
      <JobDetails job={job} view={view} selectedProject={project} showProjectTabs={false} />
    </JobPageLayout>
  );
}

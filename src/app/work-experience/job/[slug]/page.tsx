import workHistory from "@/data/work_history.json";
import { notFound } from "next/navigation";
import { JobItem } from "@/lib/types";
import JobPageLayout from "./JobPageLayout";
import JobDetails from "./JobDetails";

export default async function Job({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ project?: string }>;
}) {
  const { slug } = await params;
  const { project: projectId } = await searchParams;
  const job = (workHistory as JobItem[]).find((item) => item.id === slug);
  if (!job) notFound();
  // a picked project tab swaps every section below the tabs; no tab shows the whole job
  const project = job.projects?.find((p) => p.id === projectId);
  const view: JobItem = project ? { ...job, ...project, id: job.id } : job;

  return (
    <JobPageLayout
      crumbs={[
        { label: "work-experience" },
        { label: "job" },
        { label: slug },
      ]}
    >
      <JobDetails job={job} view={view} selectedProject={project} />
    </JobPageLayout>
  );
}

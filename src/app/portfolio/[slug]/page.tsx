import type { Metadata } from "next";
import workHistory from "@/data/work_history.json";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumbs, Button, Card, Separator, cn } from "@heroui/react";
import { Link as Redirect } from "@heroui/react";
import type { JobItem, LayoutType } from "@/lib/types";
import LayoutBuilder from "@/app/work-experience/job/[slug]/LayoutBuilder";
import JobCard from "@/app/work-experience/job/[slug]/JobCard";
import AchievementsCard from "@/app/work-experience/job/[slug]/AchievementsCard";
import ResponsabilitiesCard from "@/app/work-experience/job/[slug]/ResponsabilitiesCard";
import PhotoPreview from "@/app/work-experience/job/[slug]/PhotoPreview";
import EmbedPreview from "@/app/work-experience/job/[slug]/EmbedPreview";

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
  const layout: LayoutType = LayoutBuilder(view);
  const jobHref = `/work-experience/job/${job.id}?project=${project.id}`;

  return (
    <main
      className={cn(
        "p-4",
        "md:pb-0",
        "md:p-20",
        "py-20",
        "md:px-1",
        "px-0",
        "pb-40",
        "md:max-w-4xl",
        "max-w-full",
        "md:bg-transparent",
        "bg-glass-white",
        "h-fit",
        "max-h-fit",
        "h-full",
        "w-full max-w-full overflow-x-hidden",
        layout.mainLayout,
      )}
    >
      <Link className="contents" href="/">
        <Button
          variant="ghost"
          className={cn(
            "absolute",
            "top-5 left-5 z-10",
            "h-12 w-12",
            "hover:bg-glass-green-base",
            "p-2",
          )}
        >
          <Image
            src="/assets/images/ab_logo_demo.png"
            width={500}
            height={500}
            alt="Picture of the author"
            className={cn("size-full")}
          />
        </Button>
      </Link>
      <div className="col-start-1 col-span-full row-start-1">
        <Breadcrumbs>
          <Breadcrumbs.Item href="/">Home</Breadcrumbs.Item>
          <Breadcrumbs.Item href="/portfolio">portfolio</Breadcrumbs.Item>
          <Breadcrumbs.Item>{project.id}</Breadcrumbs.Item>
        </Breadcrumbs>
      </div>
      <Card
        id="project-card"
        className={cn(
          "col-start-1 col-span-full row-start-2",
          "bg-transparent md:bg-glass-white shadow-none md:shadow w-full h-full p-4",
          "rounded-none md:rounded-3xl",
          "border-none md:border",
          "m-0",
          "unset-glass",
          "md:glass",
          "md:glass-white",
        )}
      >
        <Card.Header className="gap-1">
          {/* plain h1, not Card.Title: Card.Title renders an h3, and a heading inside a heading is invalid HTML */}
          <h1 className="text-2xl font-semibold">{project.name}</h1>
          <p className="text-secondary">
            Built at{" "}
            <Link href={jobHref} className="underline underline-offset-4">
              {job.employer}
            </Link>
          </p>
        </Card.Header>
        <Redirect href={project.repo} target="_blank" className="w-fit text-sm">
          GitHub
        </Redirect>
        <Separator variant="tertiary" className="md:hidden" />
      </Card>
      <JobCard job={view} JobCardLayout={layout.jobCardLayout} />
      <AchievementsCard job={view} achiCardLayout={layout.achiCardLayout} />
      <ResponsabilitiesCard job={view} respCardLayout={layout.respCardLayout} />
      <PhotoPreview assets={view.assets} caption={view.title} />
      <EmbedPreview embeds={view.embeds} />
    </main>
  );
}

import workHistory from "@/data/work_history.json";
import LayoutBuilder from "./LayoutBuilder";
import Link from "next/link";
import Image from "next/image";
import AchievementsCard from "./AchievementsCard";
import ResponsabilitiesCard from "./ResponsabilitiesCard";
import EmployerCard from "./EmployerCard";
import JobCard from "./JobCard";
import { notFound } from "next/navigation";
import { cn } from "@heroui/react";
import { Breadcrumbs, Button } from "@heroui/react";
import { JobItem, LayoutType } from "@/lib/types";
import PhotoPreview from "./PhotoPreview";
import EmbedPreview from "./EmbedPreview";

export default async function Job({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ project?: string }>;
}) {
  const { slug } = await params;
  const { project: projectId } = await searchParams;
  const job = workHistory.find((item) => item.id === slug);
  if (!job) notFound();
  // a picked project tab swaps every card below the tabs; no tab shows the whole job
  const project = job.projects?.find((p) => p.id === projectId);
  const view = (project ? { ...job, ...project, id: job.id } : job) as JobItem;
  const layout: LayoutType = LayoutBuilder(view);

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
        "",
        "",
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
          <Breadcrumbs.Item>work-experience</Breadcrumbs.Item>
          <Breadcrumbs.Item>job</Breadcrumbs.Item>
          <Breadcrumbs.Item>{slug}</Breadcrumbs.Item>
        </Breadcrumbs>
      </div>
      <EmployerCard job={job} selectedProject={project} />
      <JobCard job={view} JobCardLayout={layout.jobCardLayout} />
      <AchievementsCard job={view} achiCardLayout={layout.achiCardLayout} />
      <ResponsabilitiesCard job={view} respCardLayout={layout.respCardLayout} />
      <PhotoPreview key={view.title} assets={view.assets} caption={view.title} />
      <EmbedPreview key={`${view.title}-embeds`} embeds={view.embeds} />
    </main>
  );
}

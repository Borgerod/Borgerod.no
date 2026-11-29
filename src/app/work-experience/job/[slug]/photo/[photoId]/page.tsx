import type { JobItem } from "@/lib/types";
import workHistory from "@/data/work_history.json";
import { notFound } from "next/navigation";
import Carousel from "@/app/components/content.components/Carousel";

export default async function PhotoPage({
  params,
}: {
  params: Promise<{ slug: string; photoId: string }>;
}) {
  const { slug, photoId } = await params;

  const job = (workHistory as JobItem[]).find((j) => j.id === slug);
  if (!job) notFound();

  // the photo may belong to the job itself or to one of its project tabs
  const assets = [job, ...(job.projects ?? [])]
    .map((owner) => owner.assets)
    .find((list) => list.some((a) => a.endsWith(photoId)));
  const src = assets?.find((a) => a.endsWith(photoId));
  if (!assets || !src) notFound();

  return (
    <main className="mx-auto max-w-490 p-4">
      <Carousel src={src} assets={assets} slug={slug} />
    </main>
  );
}

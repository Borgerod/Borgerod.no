import { JobItem, JobProject } from "@/lib/types";
import JobHeader from "./JobHeader";
import ProjectTabs from "./ProjectsCard";
import JobCard from "./JobCard";
import ResponsibilitiesCard from "./ResponsabilitiesCard";
import AchievementsCard from "./AchievementsCard";
import PhotoPreview from "./PhotoPreview";
import EmbedPreview from "./EmbedPreview";
import StackCard from "./StackCard";
import EmployerCard from "./EmployerCard";

/* Body of the job page, shared with the project (portfolio) page.
   job = the whole job; view = the job or the picked project merged over it.
   Project tabs show only when selectable (the job page passes them). */
export default function JobDetails({
  job,
  view,
  selectedProject,
  showProjectTabs = true,
}: {
  job: JobItem;
  view: JobItem;
  selectedProject?: JobProject;
  showProjectTabs?: boolean;
}) {
  return (
    <>
      <JobHeader job={job} view={view} />
      {showProjectTabs && job.projects && (
        <ProjectTabs projects={job.projects} selected={selectedProject} />
      )}
      <div id="about-row" className="flex flex-wrap gap-6 pt-6 items-start">
        <JobCard job={view} />
        <ResponsibilitiesCard job={view} />
      </div>
      <AchievementsCard job={view} />
      <PhotoPreview key={view.title} assets={view.assets} caption={view.title} />
      <EmbedPreview key={`${view.title}-embeds`} embeds={view.embeds} />
      <div id="stack-company-row" className="flex flex-wrap gap-8 pt-6 items-start">
        <StackCard job={view} />
        <EmployerCard job={job} />
      </div>
    </>
  );
}

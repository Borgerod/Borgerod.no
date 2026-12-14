import Image from "next/image";
import Chip from "@/app/components/base.components/Chip";
import { ArrowUpRightIcon } from "@/app/components/base.components/Icons";
import ProjectChipList from "@/app/components/content.components/ProjectChipList";
import { PortfolioProject } from "@/lib/types";

export default function ProjectTile({ project }: { project: PortfolioProject }) {
  const { who, type, code } = project.labels;
  return (
    <article id="project-tile" className="base-tile portfolio-project-tile">
      <div id="project-tile-head" className="portfolio-project-head">
        <div id="project-tile-icon" className="base-tile portfolio-project-icon">
          <Image
            id="project-tile-icon-image"
            src={project.icon}
            alt={project.alt}
            width={36}
            height={36}
            className="portfolio-project-icon-image"
          />
        </div>
        <div id="project-tile-name-col" className="portfolio-project-name-col">
          <a
            id="project-tile-name"
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="portfolio-project-name"
          >
            {project.name}
          </a>
          <span id="project-tile-sub" className="portfolio-project-sub">
            {project.year} · {project.coretool}
          </span>
        </div>
        <ArrowUpRightIcon size={20} className="portfolio-project-arrow" />
      </div>
      <div id="project-tile-labels" className="portfolio-project-labels">
        <Chip id="project-tile-label project-tile-label-who" variant="label" strong>
          {who}
        </Chip>
        <Chip id="project-tile-label project-tile-label-type" variant="label">
          {type}
        </Chip>
        <Chip id="project-tile-label project-tile-label-code" variant="label">
          {code}
        </Chip>
      </div>
      <p id="project-tile-summary" className="portfolio-project-summary">
        {project.summary}
      </p>
      <div id="project-tile-chips" className="portfolio-project-chips">
        <ProjectChipList
          id="project-tile-capabilities"
          title="Capabilities"
          items={project.capabilities}
        />
        <ProjectChipList
          id="project-tile-tools"
          title="Tools"
          items={project.subtools}
        />
      </div>
    </article>
  );
}

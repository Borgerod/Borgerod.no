import Label from "@/app/components/base.components/Label";
import GithubTile from "@/app/components/content.components/GithubTile";
import PortfolioHeroRow from "@/app/components/content.components/PortfolioHeroRow";
import PortfolioTopbar from "@/app/components/content.components/PortfolioTopbar";
import ProjectTile from "@/app/components/content.components/ProjectTile";
import { portfolioProjects } from "@/lib/portfolio";

export default function PortfolioPage() {
  return (
    <main id="portfolio-page" className="portfolio-page">
      <div id="portfolio-glass" className="portfolio-glass">
        <div id="portfolio-inner" className="portfolio-inner">
          <PortfolioTopbar />
          <PortfolioHeroRow />
          <section
            id="portfolio-projects"
            aria-labelledby="portfolio-projects-label"
            className="portfolio-projects"
          >
            <div id="portfolio-projects-head" className="portfolio-projects-head">
              <Label id="portfolio-projects-label" as="h2">
                Projects
              </Label>
              <Label id="portfolio-projects-order">Newest first</Label>
            </div>
            <div id="portfolio-projects-grid" className="portfolio-projects-grid">
              {portfolioProjects.map((project) => (
                <ProjectTile key={project.id} project={project} />
              ))}
            </div>
          </section>
          <GithubTile />
        </div>
      </div>
    </main>
  );
}

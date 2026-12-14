import {
  ArrowUpRightIcon,
  GithubIcon,
} from "@/app/components/base.components/Icons";

export default function GithubTile() {
  return (
    <a
      id="portfolio-github-tile"
      href="https://github.com/Borgerod"
      target="_blank"
      rel="noopener noreferrer"
      className="base-card portfolio-github-tile"
    >
      <GithubIcon size={32} className="portfolio-github-icon" />
      <div id="portfolio-github-text" className="portfolio-github-text">
        <span id="portfolio-github-kicker" className="portfolio-github-kicker">
          View more
        </span>
        <span id="portfolio-github-title" className="portfolio-github-title">
          Check out my GitHub profile
        </span>
      </div>
      <ArrowUpRightIcon size={24} className="portfolio-github-arrow" />
    </a>
  );
}

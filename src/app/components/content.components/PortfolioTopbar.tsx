import Image from "next/image";
import Link from "next/link";

export default function PortfolioTopbar() {
  return (
    <nav id="portfolio-topbar" aria-label="Breadcrumb" className="portfolio-topbar">
      <Link
        id="portfolio-home-link"
        href="/"
        aria-label="Home"
        className="base-tile portfolio-project-icon portfolio-home-link"
      >
        <Image
          id="portfolio-home-logo"
          src="/assets/images/ab_logo_demo.png"
          width={427}
          height={387}
          alt="Borgerod logo"
          className="portfolio-project-icon-image"
        />
      </Link>
      <span id="portfolio-crumb">
        ~/
        <span id="portfolio-crumb-current" className="portfolio-crumb-current">
          portfolio
        </span>
      </span>
    </nav>
  );
}

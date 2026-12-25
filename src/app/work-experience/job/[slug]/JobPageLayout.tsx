import Link from "next/link";
import Image from "next/image";
import { Card, cn } from "@heroui/react";

/* Page shell shared by the job page and the project (portfolio) page:
   one frosted glass panel covering the whole window (edge to edge) over the dune background,
   content centred inside it, with the home button and breadcrumbs on top. */
export default function JobPageLayout({
  crumbs,
  children,
}: {
  crumbs: { label: string; href?: string }[];
  children: React.ReactNode;
}) {
  return (
    <main
      id="job-page-panel"
      className={cn(
        "glass glass-white rounded-none border-0 outline-0",
        "self-stretch w-full min-h-dvh overflow-x-hidden",
        "[&_*]:normal-case", // no caps anywhere on a work profile page, whatever a component sets
      )}
    >
      <div
        id="job-page-content"
        className="mx-auto max-w-6xl px-4 pt-5 pb-40 md:px-10 md:pt-8 md:pb-16 flex flex-col gap-4"
      >
        <nav id="job-page-topbar" className="flex items-center gap-4 pb-2">
          <Link
            href="/"
            aria-label="Home"
            className="group/home-link shrink-0"
          >
            <Card
              id="job-page-home-button"
              className="size-11 p-1.5 bg-green-light shadow-none transition-colors group-hover/home-link:bg-glass-green-light"
            >
              <Image
                src="/assets/images/ab_logo_demo.png"
                width={500}
                height={500}
                alt="Picture of the author"
                className="size-full"
              />
            </Card>
          </Link>
          {/* breadcrumbs as a terminal path: ~/segment/segment, last segment highlighted */}
          <span id="job-page-breadcrumbs" className="text-sm text-secondary truncate">
            ~
            {crumbs.map((crumb, i) => (
              <span key={crumb.label}>
                /
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-foreground hover:underline">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className={cn(i === crumbs.length - 1 && "text-foreground")}>{crumb.label}</span>
                )}
              </span>
            ))}
          </span>
        </nav>
        {children}
      </div>
    </main>
  );
}

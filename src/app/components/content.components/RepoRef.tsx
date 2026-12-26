"use client";
import { Chip, cn, LinkIcon } from "@heroui/react";
import Link from "next/link";
import project from "@/data/this_project.json";

/* link buttons to this site's own design and code; the links are listed in src/data/this_project.json */
export default function RepoRef() {
  return project.links.map((link) => (
    <Link
      key={link.id}
      id={`project-link project-link-${link.id}`}
      href={link.url}
      className="sm:col-span-full w-fit h-fit max-sm:self-end" // laptop: full row each, stacked. Phone: side by side in one row, at the bottom of the page (StatCard)
    >
      <Chip
        size="lg"
        className={cn(
          // same look as CallMeButton, which sits on the same light card
          "bg-glass-gray-dark hover:bg-glass-gray-dark-hover",
          "text-accent-foreground-muted hover:text-accent-foreground",
          "font-light",
          "transition hover:scale-105",
          "max-sm:min-h-11 max-sm:px-5", // phone: finger-size buttons
        )}
      >
        <Chip.Label className="flex items-center text-center gap-1 max-sm:gap-2 p-0">
          <span className="text-nowrap">{link.name}</span>
          <LinkIcon className="size-2.5 max-sm:size-3.5" />
        </Chip.Label>
      </Chip>
    </Link>
  ));
}
